import React,{useMemo,useState} from 'react';
import {Link} from 'react-router-dom';
import {Search,SlidersHorizontal,Heart,Scale} from 'lucide-react';
import {products,formatPrice} from '../data';
import {useStore} from '../context';
import {usePageTitle,plural} from '../a11y';

const cats=['Все товары','Компьютеры','Ноутбуки','Комплектующие','Периферия'];

export default function Catalog(){
 usePageTitle('Каталог');
 const [cat,setCat]=useState('Все товары'),[q,setQ]=useState(''),[sort,setSort]=useState('popular');
 const {add,toggleFavorite,isFavorite,reviews,toggleCompare,isCompared}=useStore();
 const list=useMemo(()=>{
  let a=products.filter(p=>(cat==='Все товары'||p.category===cat)&&(p.name+' '+p.short).toLowerCase().includes(q.toLowerCase()));
  if(sort==='cheap')a.sort((x,y)=>x.price-y.price);
  if(sort==='expensive')a.sort((x,y)=>y.price-x.price);
  return a;
 },[cat,q,sort]);
 return <section className="section catalog-page">
  <div className="eyebrow dark">МАГАЗИН NEXORA</div>
  <h1 className="page-title">Каталог <em>техники.</em></h1>
  <p className="lead">Выбирай устройства и комплектующие для своих задач.</p>
  <div className="catalog-controls">
   <div className="category-tabs" role="group" aria-label="Категории товаров">
    {cats.map(c=><button type="button" className={cat===c?'active':''} aria-pressed={cat===c} onClick={()=>setCat(c)} key={c}>{c}</button>)}
   </div>
   <div className="catalog-filters">
    <label><Search/><input type="search" value={q} onChange={e=>setQ(e.target.value)} placeholder="Поиск товаров" aria-label="Поиск товаров"/></label>
    <label><SlidersHorizontal/><select value={sort} onChange={e=>setSort(e.target.value)} aria-label="Сортировка"><option value="popular">По популярности</option><option value="cheap">Сначала дешевле</option><option value="expensive">Сначала дороже</option></select></label>
   </div>
  </div>
  <p className="sr-only" role="status">{list.length?'Найдено: '+list.length+' '+plural(list.length,['товар','товара','товаров']):'Ничего не найдено'}</p>
  <h2 className="sr-only">Список товаров</h2>
  <div className="product-grid">{list.map(p=>{
   const count=p.reviews+reviews.filter(r=>r.productId===p.id&&!r.sample&&r.status==='published').length;
   return <article className="product-card" key={p.id}>
    <Link to={'/product/'+p.id}>
     <div className="product-image"><img src={p.image} alt={p.imageAlt}/>{p.tag&&<b className="tag">{p.tag}</b>}</div>
     <div className="product-info">
      <small>{p.category} · <span aria-hidden="true">★ {p.rating} ({count})</span><span className="sr-only">рейтинг {p.rating} из 5, отзывов: {count}</span></small>
      <h3>{p.name}</h3><p>{p.short}</p>
      <strong>{formatPrice(p.price)}</strong>{p.oldPrice&&<del>{formatPrice(p.oldPrice)}</del>}
     </div>
    </Link>
    <button type="button" className={isFavorite(p.id)?'favorite-toggle active':'favorite-toggle'} onClick={()=>toggleFavorite(p.id)} aria-pressed={isFavorite(p.id)} aria-label={'В избранное: '+p.name} title={isFavorite(p.id)?'Убрать из избранного':'В избранное'}><Heart size={18} fill={isFavorite(p.id)?'currentColor':'none'}/></button>
    <div className="product-card-actions">
     <button type="button" className="compare-toggle" aria-pressed={isCompared(p.id)} onClick={()=>toggleCompare(p.id)}><Scale size={14}/>{isCompared(p.id)?' В сравнении':' Сравнить'}<span className="sr-only">: {p.name}</span></button>
     <button type="button" className="add-wide" onClick={()=>add(p.id)}>Добавить в корзину<span className="sr-only">: {p.name}</span></button>
    </div>
   </article>;
  })}</div>
  {!list.length&&<p className="empty-state">По вашему запросу ничего не найдено.</p>}
 </section>;
}
