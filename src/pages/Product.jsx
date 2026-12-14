import React,{useState} from 'react';
import {Link,useParams} from 'react-router-dom';
import {ArrowLeft,ShoppingBag,Star,Check,Heart,Scale,Send} from 'lucide-react';
import {products,formatPrice,reviewCount} from '../data';
import {useStore} from '../context';
import {usePageTitle} from '../a11y';
import Stars from '../components/Stars';
import Installment from '../components/Installment';

export default function Product(){
 const {id}=useParams(),p=products.find(x=>x.id===Number(id));
 usePageTitle(p?p.name:'Товар не найден');
 const {add,reviews,setReviews,toggleFavorite,isFavorite,toggleCompare,isCompared}=useStore();
 const [form,setForm]=useState({name:'',rating:'5',text:''});
 if(!p)return <section className="section"><h1>Товар не найден</h1><Link to="/catalog">Вернуться в каталог</Link></section>;
 const own=reviews.filter(r=>r.productId===p.id&&r.status==='published');
 const submit=e=>{e.preventDefault();setReviews(rs=>[{id:Date.now(),productId:p.id,name:form.name.trim(),rating:Number(form.rating),text:form.text.trim(),date:new Date().toLocaleDateString('ru-RU'),status:'published'},...rs]);setForm({name:'',rating:'5',text:''})};
 return <section className="section product-detail">
  <Link className="back-link" to="/catalog"><ArrowLeft/> Назад в каталог</Link>
  <div className="detail-grid">
   <div className="detail-photo"><img src={p.image} alt={p.imageAlt}/></div>
   <div className="detail-copy">
    <div className="eyebrow dark">{p.category.toUpperCase()} / NEXORA</div>
    <h1>{p.name}</h1>
    <div className="detail-rating"><Star fill="currentColor"/> <span>{p.rating}<span className="sr-only"> из 5</span> · {reviewCount(p,reviews)} отзывов</span></div>
    <p className="detail-description">{p.description}</p>
    <div className="detail-price">{formatPrice(p.price)} {p.oldPrice&&<del>{formatPrice(p.oldPrice)}</del>}</div>
    <button type="button" className="primary-btn" onClick={()=>add(p.id)}><ShoppingBag/> Добавить в корзину</button>
    <button type="button" className={isFavorite(p.id)?'favorite-detail active':'favorite-detail'} onClick={()=>toggleFavorite(p.id)} aria-pressed={isFavorite(p.id)} aria-label="Избранное"><Heart size={17} fill={isFavorite(p.id)?'currentColor':'none'}/></button>
    <button type="button" className={isCompared(p.id)?'favorite-detail active':'favorite-detail'} onClick={()=>toggleCompare(p.id)} aria-pressed={isCompared(p.id)} aria-label="Сравнить"><Scale size={17}/></button>
    <div className="stock"><Check/> В наличии · гарантия производителя</div>
    <Installment price={p.price} title="Купить в рассрочку"/>
   </div>
  </div>
  <div className="spec-section">
   <div><div className="eyebrow dark">ПОДРОБНЫЕ ХАРАКТЕРИСТИКИ</div><h2>Всё, что важно <em>знать.</em></h2></div>
   <dl className="spec-table">{Object.entries(p.specs).map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
  </div>
  <div className="detail-reviews">
   <h2>Отзывы покупателей · {reviewCount(p,reviews)}</h2>
   {own.length?own.map(r=><article className="review-card" key={r.id}><div><b>{r.name}</b><Stars value={r.rating}/></div><small>{r.date}{r.sample?' · пример отзыва':''}</small><p>{r.text}</p></article>):<p>Пока нет отзывов об этом товаре.</p>}
   <form className="review-form product-review-form" onSubmit={submit}>
    <h3>Оставить отзыв об этом товаре</h3>
    <label>Ваше имя<input required maxLength="50" autoComplete="given-name" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Как к вам обращаться?"/></label>
    <label>Оценка<select value={form.rating} onChange={e=>setForm({...form,rating:e.target.value})}>{[5,4,3,2,1].map(n=><option value={n} key={n}>{n} из 5</option>)}</select></label>
    <label>Ваш отзыв<textarea required minLength="10" maxLength="1200" value={form.text} onChange={e=>setForm({...form,text:e.target.value})} placeholder="Расскажите о товаре и впечатлениях..."/></label>
    <button type="submit" className="primary-btn"><Send/> Опубликовать отзыв</button>
    <small>После публикации отзыв сразу появится на странице товара, а счётчик обновится автоматически.</small>
   </form>
   <Link to="/reviews">Все отзывы →</Link>
  </div>
 </section>;
}
