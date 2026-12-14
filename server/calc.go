package main

import (
	"errors"
	"fmt"
	"math"
	"sort"
)



const (
	
	FreeShippingThreshold int64 = 50_000
	
	CourierShipping int64 = 4_000
	
	MaxQtyPerItem = 99
)

type Product struct {
	ID       int    `json:"id"`
	Name     string `json:"name"`
	Price    int64  `json:"price"`
	OldPrice int64  `json:"oldPrice"`
}

type Catalog map[int]Product

type CartItemInput struct {
	ID  int `json:"id"`
	Qty int `json:"qty"`
}

type CartRequest struct {
	Items    []CartItemInput `json:"items"`
	Delivery string          `json:"delivery"` 
}

type CartLine struct {
	ID        int    `json:"id"`
	Name      string `json:"name"`
	Qty       int    `json:"qty"`
	UnitPrice int64  `json:"unitPrice"`
	LineTotal int64  `json:"lineTotal"`
}

type CartTotals struct {
	Lines      []CartLine `json:"lines"`
	ItemsCount int        `json:"itemsCount"`
	Subtotal   int64      `json:"subtotal"` 
	Discount   int64      `json:"discount"` 
	Shipping   int64      `json:"shipping"`
	Total      int64      `json:"total"` 
	
	FreeShippingLeft int64 `json:"freeShippingLeft"`
}



func CalcCart(cat Catalog, req CartRequest) (CartTotals, error) {
	delivery := req.Delivery
	if delivery == "" {
		delivery = "courier"
	}
	if delivery != "courier" && delivery != "pickup" {
		return CartTotals{}, fmt.Errorf("неизвестный способ доставки %q", req.Delivery)
	}

	
	qtyByID := make(map[int]int, len(req.Items))
	for _, it := range req.Items {
		if it.Qty < 1 || it.Qty > MaxQtyPerItem {
			return CartTotals{}, fmt.Errorf("товар %d: количество должно быть от 1 до %d", it.ID, MaxQtyPerItem)
		}
		qtyByID[it.ID] += it.Qty
		if qtyByID[it.ID] > MaxQtyPerItem {
			return CartTotals{}, fmt.Errorf("товар %d: количество должно быть от 1 до %d", it.ID, MaxQtyPerItem)
		}
	}

	ids := make([]int, 0, len(qtyByID))
	for id := range qtyByID {
		ids = append(ids, id)
	}
	sort.Ints(ids) 

	res := CartTotals{Lines: make([]CartLine, 0, len(ids))}
	for _, id := range ids {
		p, ok := cat[id]
		if !ok {
			return CartTotals{}, fmt.Errorf("товар %d не найден в каталоге", id)
		}
		qty := qtyByID[id]
		line := p.Price * int64(qty)
		res.Lines = append(res.Lines, CartLine{ID: id, Name: p.Name, Qty: qty, UnitPrice: p.Price, LineTotal: line})
		res.ItemsCount += qty
		res.Subtotal += line
		if p.OldPrice > p.Price {
			res.Discount += (p.OldPrice - p.Price) * int64(qty)
		}
	}

	switch {
	case res.ItemsCount == 0, delivery == "pickup", res.Subtotal > FreeShippingThreshold:
		res.Shipping = 0
	default:
		res.Shipping = CourierShipping
		res.FreeShippingLeft = FreeShippingThreshold - res.Subtotal + 1 
	}
	res.Total = res.Subtotal + res.Shipping
	return res, nil
}




var installmentRates = map[int]float64{
	3:  0,
	6:  0,
	12: 9.9,
	24: 14.9,
}

const (
	MinInstallmentPrincipal int64 = 3_000
	MaxPrice                int64 = 10_000_000
)

type InstallmentRequest struct {
	Price       int64 `json:"price"`       
	DownPayment int64 `json:"downPayment"` 
	Months      int   `json:"months"`
}

type InstallmentResult struct {
	Principal         int64   `json:"principal"` 
	Months            int     `json:"months"`
	AnnualRatePercent float64 `json:"annualRatePercent"`
	MonthlyPayment    int64   `json:"monthlyPayment"` 
	LastPayment       int64   `json:"lastPayment"`    
	TotalPayment      int64   `json:"totalPayment"`   
	Overpayment       int64   `json:"overpayment"`    
}

type InstallmentPlan struct {
	Months            int     `json:"months"`
	AnnualRatePercent float64 `json:"annualRatePercent"`
}


func InstallmentPlans() []InstallmentPlan {
	plans := make([]InstallmentPlan, 0, len(installmentRates))
	for m, r := range installmentRates {
		plans = append(plans, InstallmentPlan{Months: m, AnnualRatePercent: r})
	}
	sort.Slice(plans, func(i, j int) bool { return plans[i].Months < plans[j].Months })
	return plans
}

var ErrBadInstallment = errors.New("некорректные параметры рассрочки")







func CalcInstallment(req InstallmentRequest) (InstallmentResult, error) {
	rate, ok := installmentRates[req.Months]
	if !ok {
		return InstallmentResult{}, fmt.Errorf("%w: срок %d мес. недоступен", ErrBadInstallment, req.Months)
	}
	if req.Price <= 0 || req.Price > MaxPrice {
		return InstallmentResult{}, fmt.Errorf("%w: цена должна быть от 1 до %d ₽", ErrBadInstallment, MaxPrice)
	}
	if req.DownPayment < 0 || req.DownPayment >= req.Price {
		return InstallmentResult{}, fmt.Errorf("%w: первоначальный взнос должен быть меньше цены", ErrBadInstallment)
	}
	principal := req.Price - req.DownPayment
	if principal < MinInstallmentPrincipal {
		return InstallmentResult{}, fmt.Errorf("%w: сумма в рассрочку не меньше %d ₽", ErrBadInstallment, MinInstallmentPrincipal)
	}

	n := float64(req.Months)
	s := float64(principal)
	var exactMonthly, exactTotal float64
	if rate == 0 {
		exactMonthly = s / n
		exactTotal = s
	} else {
		r := rate / 12 / 100
		exactMonthly = s * r / (1 - math.Pow(1+r, -n))
		exactTotal = exactMonthly * n
	}

	monthly := int64(math.Round(exactMonthly))
	total := int64(math.Round(exactTotal))
	last := total - monthly*int64(req.Months-1)

	return InstallmentResult{
		Principal:         principal,
		Months:            req.Months,
		AnnualRatePercent: rate,
		MonthlyPayment:    monthly,
		LastPayment:       last,
		TotalPayment:      total,
		Overpayment:       total - principal,
	}, nil
}
