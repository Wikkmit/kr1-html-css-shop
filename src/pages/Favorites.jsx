import React from 'react';
import {Link} from 'react-router-dom';
import {Heart,ShoppingBag,Trash2} from 'lucide-react';
import {products,formatPrice} from '../data';
import {useStore} from '../context';

export default function Favorites(){
 const {favorites,toggleFavorite,add}=useStore();
 const items=products.filter(p=>favorites.includes(p.id));
 return <section className="section favorites-page">
  <div className="eyebrow dark">ВАШ ВЫБОР</div>
  <h1 className="page-title">Избранное <em>для вас.</em></h1>
  <p className="lead">Сохраняйте понравившиеся товары, чтобы вернуться к ним позже.</p>
  {!items.length?<div className="empty-cart"><Heart size={42}/><h2>Здесь пока пусто</h2><p>Нажмите на сердечко у товара, чтобы добавить его в избранное.</p><Link className="primary-btn" to="/catalog">Перейти в каталог</Link></div>:
  <div className="product-grid">{items.map(p=><article className="product-card" key={p.id}>
   <Link to={'/product/'+p.id}><div className="product-image"><img src={p.image} alt={p.imageAlt}/>{p.tag&&<b className="tag">{p.tag}</b>}</div><div className="product-info"><small>{p.category} · ★ {p.rating} ({p.reviews})</small><h3>{p.name}</h3><p>{p.short}</p><strong>{formatPrice(p.price)}</strong>{p.oldPrice&&<del>{formatPrice(p.oldPrice)}</del>}</div></Link>
   <button className="add-wide" onClick={()=>add(p.id)}><ShoppingBag size={15}/> Добавить в корзину</button>
   <button className="favorite-remove" onClick={()=>toggleFavorite(p.id)} aria-label="Убрать из избранного" title="Убрать из избранного"><Trash2 size={17}/></button>
  </article>)}</div>}
 </section>;
}
