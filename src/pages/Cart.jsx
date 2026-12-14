import React from 'react';
import {Link} from 'react-router-dom';
import {Minus,Plus,Trash2,ArrowRight,ShoppingBag} from 'lucide-react';
import {products,formatPrice} from '../data';
import {useStore} from '../context';
import {useCartTotals} from '../api';
import {usePageTitle} from '../a11y';
import Installment from '../components/Installment';

export default function Cart(){
 usePageTitle('Корзина');
 const {cart,change}=useStore();
 const items=products.filter(p=>cart[p.id]);
 
 const {totals,source}=useCartTotals(cart,'courier');
 return <section className="section cart-page">
  <div className="eyebrow dark">ВАШ ВЫБОР</div>
  <h1 className="page-title">Корзина <em>покупок.</em></h1>
  {!items.length?<div className="empty-cart"><ShoppingBag size={42}/><h2>Корзина пока пуста</h2><p>Добавьте товары из каталога, чтобы продолжить.</p><Link className="primary-btn" to="/catalog">Перейти в каталог <ArrowRight/></Link></div>:
  <div className="cart-layout">
   <ul className="cart-list" aria-label="Товары в корзине">{items.map(p=><li key={p.id}><article className="cart-row">
    <img src={p.image} alt={p.imageAlt}/>
    <div className="cart-row-info">
     <Link to={'/product/'+p.id}><b>{p.name}</b></Link>
     <span>{formatPrice(p.price)}</span>
     <div className="quantity" role="group" aria-label={'Количество: '+p.name}>
      <button type="button" onClick={()=>change(p.id,-1)} aria-label={'Уменьшить количество: '+p.name}><Minus/></button>
      <b>{cart[p.id]}<span className="sr-only"> шт.</span></b>
      <button type="button" onClick={()=>change(p.id,1)} aria-label={'Увеличить количество: '+p.name}><Plus/></button>
      <button type="button" className="remove" onClick={()=>change(p.id,-cart[p.id])} aria-label={'Удалить из корзины: '+p.name}><Trash2/></button>
     </div>
    </div>
    <strong><span className="sr-only">Сумма: </span>{formatPrice(p.price*cart[p.id])}</strong>
   </article></li>)}</ul>
   <aside className="summary" aria-labelledby="summary-title">
    <h2 id="summary-title">Ваш заказ</h2>
    <div><span>Товары ({totals.itemsCount})</span><b>{formatPrice(totals.subtotal)}</b></div>
    {totals.discount>0&&<div><span>Выгода по акциям</span><b>{formatPrice(totals.discount)}</b></div>}
    <div><span>Доставка</span><b>{totals.shipping===0?'Бесплатно':formatPrice(totals.shipping)}</b></div>
    <small className="shipping-hint">{totals.shipping===0?'Ваш заказ больше 50 000 ₽ — доставка бесплатная.':'Добавьте товаров ещё на '+formatPrice(totals.freeShippingLeft)+' — и доставка будет бесплатной.'}</small>
    <hr/>
    <div className="summary-total"><span>Итого</span><strong>{formatPrice(totals.total)}</strong></div>
    <Link className="primary-btn full" to="/checkout">Оформить заказ <ArrowRight/></Link>
    <small>Для подтверждения заказа заполните контактные данные.</small>
    {source==='local'&&<small className="calc-source">Расчёт выполнен в браузере: сервер расчётов недоступен.</small>}
    <Installment price={totals.subtotal} title="Рассрочка на корзину"/>
   </aside>
  </div>}
 </section>;
}
