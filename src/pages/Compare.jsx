import React from 'react';
import {Link} from 'react-router-dom';
import {Scale,Trash2,ShoppingBag,Star} from 'lucide-react';
import {products,formatPrice} from '../data';
import {useStore} from '../context';

export default function Compare(){
 const {compare,setCompare,add}=useStore();
 const items=products.filter(p=>compare.includes(p.id));
 const keys=[...new Set(items.flatMap(p=>Object.keys(p.specs)))];
 const remove=id=>setCompare(current=>current.filter(itemId=>itemId!==id));
 return <section className="section compare-page">
  <div className="eyebrow dark">СРАВНЕНИЕ ХАРАКТЕРИСТИК</div>
  <h1 className="page-title">Сравнение <em>товаров.</em></h1>
  <p className="lead">Сопоставьте цены и характеристики товаров рядом. Можно выбрать до четырёх позиций.</p>
  {!items.length ? <div className="empty-cart"><Scale size={38}/><h2>Пока нечего сравнивать</h2><p>Добавьте товары в сравнение из каталога.</p><Link className="primary-btn" to="/catalog">Перейти в каталог</Link></div> : <>
   <div className="compare-toolbar"><span>Выбрано товаров: <b>{items.length}</b> из 4</span><button onClick={()=>setCompare([])}>Очистить сравнение</button></div>
   <div className="compare-mobile-list">
    {items.map(p=><article className="compare-mobile-card" key={p.id}>
     <button className="compare-remove" onClick={()=>remove(p.id)} aria-label={'Убрать '+p.name} title="Убрать из сравнения"><Trash2 size={16}/></button>
     <div className="compare-mobile-info">
      <span className="compare-product-category">{p.category}</span>
      <Link className="compare-product-name" to={'/product/'+p.id}>{p.name}</Link>
      <strong className="compare-mobile-price">{formatPrice(p.price)}</strong>
      {p.oldPrice&&<del className="compare-mobile-old-price">{formatPrice(p.oldPrice)}</del>}
      <span className="compare-rating"><Star size={14} fill="currentColor"/>{p.rating} <small>{p.reviews} отзывов</small></span>
      <button className="compare-buy" onClick={()=>add(p.id)}><ShoppingBag size={15}/> В корзину</button>
     </div>
     <div className="compare-mobile-specs">
      <h3>Характеристики</h3>
      {keys.map(key=><div className="compare-mobile-spec" key={key}><span>{key}</span><b>{p.specs[key]||<i className="compare-missing">Не указано</i>}</b></div>)}
     </div>
    </article>)}
   </div>
   <div className="compare-table-wrap">
    <table className="compare-table">
     <thead><tr><th className="compare-sticky-col">Характеристика</th>{items.map(p=><th key={p.id} className="compare-product-head"><div className="compare-product-card"><button className="compare-remove" onClick={()=>remove(p.id)} aria-label={'Убрать '+p.name} title="Убрать из сравнения"><Trash2 size={16}/></button><Link className="compare-product-name" to={'/product/'+p.id}>{p.name}</Link><span className="compare-product-category">{p.category}</span><button className="compare-buy" onClick={()=>add(p.id)}><ShoppingBag size={15}/> В корзину</button></div></th>)}</tr></thead>
     <tbody>
      <tr className="compare-price-row"><th className="compare-sticky-col">Цена</th>{items.map(p=><td key={p.id}><strong>{formatPrice(p.price)}</strong>{p.oldPrice&&<del>{formatPrice(p.oldPrice)}</del>}</td>)}</tr>
      <tr><th className="compare-sticky-col">Рейтинг</th>{items.map(p=><td key={p.id}><span className="compare-rating"><Star size={14} fill="currentColor"/>{p.rating}</span><small>{p.reviews} отзывов</small></td>)}</tr>
      {keys.map((key,index)=><tr key={key} className={index%2===1?'compare-alt-row':''}><th className="compare-sticky-col">{key}</th>{items.map(p=><td key={p.id}>{p.specs[key]||<span className="compare-missing">Не указано</span>}</td>)}</tr>)}
     </tbody>
    </table>
   </div>
   <p className="compare-footnote">Характеристики, которых нет в описании товара, отмечены как «Не указано».</p>
  </>}
 </section>
}
