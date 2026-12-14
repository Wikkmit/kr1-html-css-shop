import {useEffect,useMemo,useState} from 'react';
import {products} from './data';




const FREE_SHIPPING_THRESHOLD=50000,COURIER_SHIPPING=4000;

async function request(url,{body,signal}={}){
  const res=await fetch(url,{method:body?'POST':'GET',headers:body?{'Content-Type':'application/json'}:undefined,body:body?JSON.stringify(body):undefined,signal});
  const data=await res.json().catch(()=>null);
  if(!res.ok)throw new Error((data&&data.error)||'Ошибка сервера ('+res.status+')');
  return data;
}

export const fetchCartTotals=(items,delivery,signal)=>request('/api/cart/total',{body:{items,delivery},signal});
export const fetchInstallment=(params,signal)=>request('/api/installment',{body:params,signal});
export const fetchInstallmentPlans=signal=>request('/api/installment/plans',{signal});



export function localCartTotals(cart,delivery='courier'){
  let subtotal=0,discount=0,itemsCount=0;
  for(const p of products){
    const qty=cart[p.id];
    if(!qty)continue;
    subtotal+=p.price*qty;itemsCount+=qty;
    if(p.oldPrice&&p.oldPrice>p.price)discount+=(p.oldPrice-p.price)*qty;
  }
  const free=itemsCount===0||delivery==='pickup'||subtotal>FREE_SHIPPING_THRESHOLD;
  const shipping=free?0:COURIER_SHIPPING;
  return {itemsCount,subtotal,discount,shipping,total:subtotal+shipping,freeShippingLeft:free?0:FREE_SHIPPING_THRESHOLD-subtotal+1};
}


export function useCartTotals(cart,delivery='courier'){
  const items=useMemo(()=>Object.entries(cart).map(([id,qty])=>({id:Number(id),qty})).filter(i=>products.some(p=>p.id===i.id)),[cart]);
  const [state,setState]=useState({totals:localCartTotals(cart,delivery),source:'local'});
  useEffect(()=>{
    const local=localCartTotals(cart,delivery);
    setState({totals:local,source:'local'});
    if(!items.length)return;
    const ctrl=new AbortController();
    fetchCartTotals(items,delivery,ctrl.signal).then(t=>setState({totals:t,source:'server'})).catch(()=>{});
    return ()=>ctrl.abort();
  },[items,delivery]);
  return state;
}
