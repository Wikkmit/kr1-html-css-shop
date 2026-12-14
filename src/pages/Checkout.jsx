import React,{useEffect,useRef,useState} from 'react';
import {Link} from 'react-router-dom';
import {CheckCircle2,ArrowLeft} from 'lucide-react';
import {products,formatPrice} from '../data';
import {useStore} from '../context';
import {useCartTotals} from '../api';
import {usePageTitle} from '../a11y';

const FIELD_ORDER=['name','phone','email','address'];

function validate(f){
 const e={};
 if(!f.name.trim())e.name='Введите имя.';
 if(f.phone.replace(/\D/g,'').length<10)e.phone='Введите телефон полностью, не меньше 10 цифр.';
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim()))e.email='Введите корректный e-mail, например mail@example.com.';
 if(f.address.trim().length<8)e.address='Укажите адрес: город, улицу, дом.';
 return e;
}

export default function Checkout(){
 const {cart,setCart}=useStore();
 const [done,setDone]=useState(false),[form,setForm]=useState({name:'',phone:'',email:'',address:'',delivery:'courier',payment:'card',comment:''}),[errors,setErrors]=useState({});
 const doneRef=useRef(null),formRef=useRef(null);
 usePageTitle(done?'Заказ оформлен':'Оформление заказа');
 const items=products.filter(p=>cart[p.id]);
 const {totals,source}=useCartTotals(cart,form.delivery);
 const update=e=>{
  const {name,value}=e.target;
  setForm(f=>({...f,[name]:value}));
  if(errors[name])setErrors(er=>{const n={...er};delete n[name];return n}); 
 };
 const submit=e=>{
  e.preventDefault();
  const found=validate(form);
  setErrors(found);
  const first=FIELD_ORDER.find(k=>found[k]);
  if(first){formRef.current.elements[first].focus();return}
  setDone(true);setCart({});
 };
 useEffect(()=>{if(done)doneRef.current?.focus()},[done]);

 if(done)return <section className="section success-page"><CheckCircle2 aria-hidden="true"/><h1 ref={doneRef} tabIndex={-1}>Заказ оформлен!</h1><p>Заказ сформирован. Для подтверждения и уточнения доставки свяжитесь с магазином.</p><Link className="primary-btn" to="/">Вернуться на главную</Link></section>;

 const field=(name,label,props)=>{
  const err=errors[name],id='checkout-'+name;
  return <div className={props.wide?'field wide':'field'}>
   <label htmlFor={id}>{label}<span aria-hidden="true"> *</span></label>
   <input id={id} name={name} required value={form[name]} onChange={update} aria-invalid={err?'true':undefined} aria-describedby={err?id+'-error':undefined} {...props.input}/>
   {err&&<p id={id+'-error'} className="form-error" role="alert">{err}</p>}
  </div>;
 };

 return <section className="section checkout-page">
  <Link to="/cart" className="back-link"><ArrowLeft/> Вернуться в корзину</Link>
  <div className="eyebrow dark">ПОСЛЕДНИЙ ШАГ</div>
  <h1 className="page-title">Оформление <em>заказа.</em></h1>
  {!items.length?<div className="empty-cart"><p>В корзине нет товаров.</p><Link to="/catalog" className="primary-btn">Перейти в каталог</Link></div>:
  <div className="checkout-layout">
   <form className="checkout-form" onSubmit={submit} noValidate ref={formRef}>
    <p className="form-note">Поля, отмеченные звёздочкой (<span aria-hidden="true">*</span><span className="sr-only">«звёздочка»</span>), обязательны для заполнения.</p>
    <h2>Контактные данные</h2>
    <div className="form-grid">
     {field('name','Ваше имя',{input:{autoComplete:'name',placeholder:'Иван Иванов'}})}
     {field('phone','Телефон',{input:{type:'tel',autoComplete:'tel',placeholder:'+7 (___) ___-__-__'}})}
     {field('email','Электронная почта',{wide:true,input:{type:'email',autoComplete:'email',placeholder:'mail@example.com'}})}
     {field('address','Адрес доставки',{wide:true,input:{autoComplete:'street-address',placeholder:'Город, улица, дом, квартира'}})}
    </div>
    <h2 id="delivery-title">Доставка</h2>
    <div className="choice-list" role="radiogroup" aria-labelledby="delivery-title">
     <label><input type="radio" name="delivery" value="courier" checked={form.delivery==='courier'} onChange={update}/> Курьером до двери</label>
     <label><input type="radio" name="delivery" value="pickup" checked={form.delivery==='pickup'} onChange={update}/> Самовывоз из магазина</label>
    </div>
    <h2 id="payment-title">Способ оплаты</h2>
    <div className="choice-list" role="radiogroup" aria-labelledby="payment-title">
     <label><input type="radio" name="payment" value="card" checked={form.payment==='card'} onChange={update}/> Банковской картой при получении</label>
     <label><input type="radio" name="payment" value="cash" checked={form.payment==='cash'} onChange={update}/> Наличными при получении</label>
    </div>
    <label className="comment-label">Комментарий к заказу<textarea name="comment" value={form.comment} onChange={update} placeholder="Дополнительная информация"/></label>
    <button type="submit" className="primary-btn full">Подтвердить заказ</button>
    <small className="privacy-note">После заполнения формы заказ будет подготовлен к подтверждению менеджером.</small>
   </form>
   <aside className="summary" aria-labelledby="checkout-summary-title">
    <h2 id="checkout-summary-title">Ваш заказ</h2>
    {items.map(p=><div key={p.id}><span>{p.name} × {cart[p.id]}</span><b>{formatPrice(p.price*cart[p.id])}</b></div>)}
    <div><span>Доставка</span><b>{totals.shipping===0?'Бесплатно':formatPrice(totals.shipping)}</b></div>
    <small className="shipping-hint">{form.delivery==='pickup'?'Самовывоз — бесплатно.':totals.shipping===0?'Заказ свыше 50 000 ₽ — доставка бесплатно.':'Бесплатная доставка при заказе свыше 50 000 ₽.'}</small>
    <hr/>
    <div className="summary-total"><span>Итого</span><strong>{formatPrice(totals.total)}</strong></div>
    {source==='local'&&<small className="calc-source">Расчёт выполнен в браузере: сервер расчётов недоступен.</small>}
   </aside>
  </div>}
 </section>;
}
