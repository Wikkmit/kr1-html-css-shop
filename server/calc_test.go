package main

import (
	"bytes"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"
)

func testCatalog() Catalog {
	return Catalog{
		1: {ID: 1, Name: "ПК", Price: 189990, OldPrice: 209990},
		4: {ID: 4, Name: "Клавиатура", Price: 12990, OldPrice: 14990},
		6: {ID: 6, Name: "Мышь", Price: 11990},
		9: {ID: 9, Name: "Кабель", Price: 500},
	}
}

func TestCalcCart(t *testing.T) {
	type want struct {
		subtotal, discount, shipping, total, left int64
		count                                     int
	}
	tests := []struct {
		name string
		req  CartRequest
		want want
	}{
		{"пустая корзина", CartRequest{}, want{}},
		{"дорогой заказ — доставка бесплатна",
			CartRequest{Items: []CartItemInput{{1, 1}}},
			want{subtotal: 189990, discount: 20000, total: 189990, count: 1}},
		{"дешёвый заказ — доставка 4000",
			CartRequest{Items: []CartItemInput{{6, 1}}},
			want{subtotal: 11990, shipping: 4000, total: 15990, left: 38011, count: 1}},
		{"49 500 ₽ — ещё платная доставка",
			CartRequest{Items: []CartItemInput{{9, 99}}},
			want{subtotal: 49500, shipping: 4000, total: 53500, left: 501, count: 99}},
		{"самовывоз бесплатно",
			CartRequest{Items: []CartItemInput{{6, 1}}, Delivery: "pickup"},
			want{subtotal: 11990, total: 11990, count: 1}},
		{"дубли объединяются",
			CartRequest{Items: []CartItemInput{{4, 1}, {4, 2}}},
			want{subtotal: 38970, discount: 6000, shipping: 4000, total: 42970, left: 11031, count: 3}},
	}
	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			got, err := CalcCart(testCatalog(), tc.req)
			if err != nil {
				t.Fatalf("неожиданная ошибка: %v", err)
			}
			have := want{got.Subtotal, got.Discount, got.Shipping, got.Total, got.FreeShippingLeft, got.ItemsCount}
			if have != tc.want {
				t.Errorf("получили %+v, ожидали %+v", have, tc.want)
			}
		})
	}
}

func TestCalcCartThresholdIsStrict(t *testing.T) {
	cat := Catalog{1: {ID: 1, Name: "X", Price: 50000}, 2: {ID: 2, Name: "Y", Price: 50001}}
	at, _ := CalcCart(cat, CartRequest{Items: []CartItemInput{{1, 1}}})
	if at.Shipping != CourierShipping || at.FreeShippingLeft != 1 {
		t.Errorf("ровно 50 000 ₽: доставка должна быть платной, получили %+v", at)
	}
	above, _ := CalcCart(cat, CartRequest{Items: []CartItemInput{{2, 1}}})
	if above.Shipping != 0 {
		t.Errorf("50 001 ₽: доставка должна быть бесплатной, получили %+v", above)
	}
}

func TestCalcCartErrors(t *testing.T) {
	bad := []CartRequest{
		{Items: []CartItemInput{{999, 1}}},
		{Items: []CartItemInput{{1, 0}}},
		{Items: []CartItemInput{{1, -3}}},
		{Items: []CartItemInput{{1, MaxQtyPerItem + 1}}},
		{Items: []CartItemInput{{1, 60}, {1, 60}}},
		{Items: []CartItemInput{{1, 1}}, Delivery: "drone"},
	}
	for i, req := range bad {
		if _, err := CalcCart(testCatalog(), req); err == nil {
			t.Errorf("кейс %d: ожидали ошибку", i)
		}
	}
}

func TestCalcInstallment(t *testing.T) {
	t.Run("0% — без переплаты", func(t *testing.T) {
		got, err := CalcInstallment(InstallmentRequest{Price: 100000, Months: 6})
		if err != nil {
			t.Fatal(err)
		}
		
		if got.MonthlyPayment != 16667 || got.LastPayment != 16665 || got.TotalPayment != 100000 || got.Overpayment != 0 {
			t.Errorf("получили %+v", got)
		}
	})
	t.Run("аннуитет 12 мес., 9.9%", func(t *testing.T) {
		got, err := CalcInstallment(InstallmentRequest{Price: 120000, Months: 12})
		if err != nil {
			t.Fatal(err)
		}
		
		if got.MonthlyPayment < 10500 || got.MonthlyPayment > 10600 {
			t.Errorf("платёж вне ожидаемого диапазона: %+v", got)
		}
		if got.Overpayment <= 0 || got.TotalPayment != got.Principal+got.Overpayment {
			t.Errorf("несогласованные суммы: %+v", got)
		}
		if diff := got.TotalPayment - (got.MonthlyPayment*11 + got.LastPayment); diff != 0 {
			t.Errorf("сумма платежей не сходится на %d ₽", diff)
		}
	})
	t.Run("первоначальный взнос уменьшает сумму", func(t *testing.T) {
		got, err := CalcInstallment(InstallmentRequest{Price: 100000, DownPayment: 40000, Months: 3})
		if err != nil {
			t.Fatal(err)
		}
		if got.Principal != 60000 || got.MonthlyPayment != 20000 {
			t.Errorf("получили %+v", got)
		}
	})
	t.Run("чем дольше срок, тем меньше платёж и больше переплата", func(t *testing.T) {
		a, _ := CalcInstallment(InstallmentRequest{Price: 200000, Months: 12})
		b, _ := CalcInstallment(InstallmentRequest{Price: 200000, Months: 24})
		if !(b.MonthlyPayment < a.MonthlyPayment && b.Overpayment > a.Overpayment) {
			t.Errorf("12 мес.: %+v, 24 мес.: %+v", a, b)
		}
	})
}

func TestCalcInstallmentErrors(t *testing.T) {
	bad := []InstallmentRequest{
		{Price: 100000, Months: 5},
		{Price: 0, Months: 6},
		{Price: MaxPrice + 1, Months: 6},
		{Price: 100000, DownPayment: 100000, Months: 6},
		{Price: 100000, DownPayment: -1, Months: 6},
		{Price: 5000, DownPayment: 3000, Months: 3}, 
	}
	for i, req := range bad {
		if _, err := CalcInstallment(req); err == nil {
			t.Errorf("кейс %d: ожидали ошибку", i)
		}
	}
}

func post(t *testing.T, h http.Handler, path, body string) *httptest.ResponseRecorder {
	t.Helper()
	req := httptest.NewRequest(http.MethodPost, path, bytes.NewBufferString(body))
	rec := httptest.NewRecorder()
	h.ServeHTTP(rec, req)
	return rec
}

func TestHTTP(t *testing.T) {
	cat, err := loadCatalog()
	if err != nil {
		t.Fatal(err)
	}
	h := (&server{catalog: cat}).routes()

	rec := post(t, h, "/api/cart/total", `{"items":[{"id":6,"qty":2}],"delivery":"courier"}`)
	if rec.Code != http.StatusOK {
		t.Fatalf("статус %d: %s", rec.Code, rec.Body)
	}
	var totals CartTotals
	if err := json.Unmarshal(rec.Body.Bytes(), &totals); err != nil {
		t.Fatal(err)
	}
	if totals.Subtotal != 23980 || totals.Shipping != 4000 || totals.Total != 27980 {
		t.Errorf("получили %+v", totals)
	}

	for name, body := range map[string]string{
		"неизвестное поле": `{"items":[],"price":1}`,
		"не JSON":          `{{{`,
		"лишние данные":    `{"items":[]} {"items":[]}`,
		"неверный товар":   `{"items":[{"id":404,"qty":1}]}`,
	} {
		if rec := post(t, h, "/api/cart/total", body); rec.Code != http.StatusBadRequest {
			t.Errorf("%s: ожидали 400, получили %d", name, rec.Code)
		}
	}

	if rec := post(t, h, "/api/installment", `{"price":84990,"months":12}`); rec.Code != http.StatusOK {
		t.Errorf("рассрочка: статус %d: %s", rec.Code, rec.Body)
	}
	if rec := post(t, h, "/api/installment", `{"price":84990,"months":7}`); rec.Code != http.StatusBadRequest {
		t.Errorf("рассрочка с неверным сроком: статус %d", rec.Code)
	}

	get := httptest.NewRecorder()
	h.ServeHTTP(get, httptest.NewRequest(http.MethodGet, "/api/installment/plans", nil))
	var plans []InstallmentPlan
	if err := json.Unmarshal(get.Body.Bytes(), &plans); err != nil || len(plans) != 4 || plans[0].Months != 3 {
		t.Errorf("планы: %v, %+v", err, plans)
	}

	wrong := httptest.NewRecorder()
	h.ServeHTTP(wrong, httptest.NewRequest(http.MethodGet, "/api/cart/total", nil))
	if wrong.Code != http.StatusMethodNotAllowed {
		t.Errorf("GET на POST-маршрут: ожидали 405, получили %d", wrong.Code)
	}
}
