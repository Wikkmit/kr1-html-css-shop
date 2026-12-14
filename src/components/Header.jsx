import React,{useState} from 'react';
import {Link,NavLink} from 'react-router-dom';
import {ShoppingBag,Sun,Moon,Menu,X,Heart,Scale} from 'lucide-react';
import {useStore} from '../context';
import {plural} from '../a11y';

const count=(n)=>n+' '+plural(n,['товар','товара','товаров']);

export default function Header(){
 const {cart,theme,setTheme,favorites,compare}=useStore();
 const [open,setOpen]=useState(false);
 const cartCount=Object.values(cart).reduce((a,b)=>a+b,0);
 const close=()=>setOpen(false);
 return <header className="header">
  <Link to="/" className="logo" onClick={close} aria-label="NEXORA — на главную"><span className="logo-mark" aria-hidden="true">N</span>NEXORA<span className="logo-dot" aria-hidden="true">.</span></Link>
  <button type="button" className="mobile-menu" onClick={()=>setOpen(!open)} aria-expanded={open} aria-controls="main-nav" aria-label={open?'Закрыть меню':'Открыть меню'}>{open?<X/>:<Menu/>}</button>
  <nav id="main-nav" className={open?'nav nav-open':'nav'} aria-label="Основная навигация">
   {[['/','Главная'],['/catalog','Каталог'],['/about','О нас'],['/contacts','Контакты']].map(([to,t])=><NavLink key={to} to={to} end={to==='/'} onClick={close}>{t}</NavLink>)}
  </nav>
  <div className="head-actions">
   <button type="button" className="theme-toggle" onClick={()=>setTheme(theme==='light'?'dark':'light')} aria-label={theme==='light'?'Включить тёмную тему':'Включить светлую тему'} title="Сменить тему">{theme==='light'?<Moon size={18}/>:<Sun size={18}/>}</button>
   <Link to="/compare" className="compare-link" title="Сравнение" aria-label={'Сравнение, '+count(compare.length)}><Scale size={18}/><b aria-hidden="true">{compare.length}</b></Link>
   <Link to="/favorites" className="favorites-link" title="Избранное" aria-label={'Избранное, '+count(favorites.length)}><Heart size={18}/><b aria-hidden="true">{favorites.length}</b></Link>
   <Link to="/cart" className="cart-link" aria-label={'Корзина, '+count(cartCount)}><ShoppingBag size={18}/><span aria-hidden="true">Корзина</span><b aria-hidden="true">{cartCount}</b></Link>
  </div>
 </header>
}
