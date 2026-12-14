import React,{createContext,useCallback,useContext,useEffect,useMemo,useRef,useState} from 'react';
import {sampleReviews} from './reviewsData';
import {products} from './data';
const Store=createContext(null);
const nameOf=id=>products.find(p=>p.id===id)?.name||'Товар';
export function StoreProvider({children}){
 const [cart,setCart]=useState(()=>JSON.parse(localStorage.getItem('nx-cart')||'{}'));
 const [favorites,setFavorites]=useState(()=>JSON.parse(localStorage.getItem('nx-favorites')||'[]'));
 const [compare,setCompare]=useState(()=>JSON.parse(localStorage.getItem('nx-compare')||'[]'));
 const [theme,setTheme]=useState(()=>localStorage.getItem('nx-theme')||'light');
 const [reviews,setReviews]=useState(()=>{const saved=localStorage.getItem('nx-reviews');return saved?[...sampleReviews,...JSON.parse(saved).filter(r=>!r.sample)]:sampleReviews});
 
 const [message,setMessage]=useState('');
 const flip=useRef(false);
 const announce=useCallback(text=>{flip.current=!flip.current;setMessage(text+(flip.current?'\u00a0':''))},[]);
 useEffect(()=>{localStorage.setItem('nx-cart',JSON.stringify(cart))},[cart]);
 useEffect(()=>{localStorage.setItem('nx-favorites',JSON.stringify(favorites))},[favorites]);
 useEffect(()=>{localStorage.setItem('nx-compare',JSON.stringify(compare))},[compare]);
 useEffect(()=>{localStorage.setItem('nx-theme',theme);document.documentElement.dataset.theme=theme;document.documentElement.classList.add('theme-animating');const timer=setTimeout(()=>document.documentElement.classList.remove('theme-animating'),520);return ()=>clearTimeout(timer)},[theme]);
 useEffect(()=>localStorage.setItem('nx-reviews',JSON.stringify(reviews)),[reviews]);
 const add=(id)=>{setCart(c=>({...c,[id]:(c[id]||0)+1}));announce(nameOf(id)+' добавлен в корзину')};
 const change=(id,n)=>{
  const next=(cart[id]||0)+n;
  setCart(c=>{const x={...c};x[id]=(x[id]||0)+n;if(x[id]<=0)delete x[id];return x});
  announce(next<=0?nameOf(id)+' удалён из корзины':nameOf(id)+': количество '+next);
 };
 const toggleFavorite=(id)=>{
  announce(favorites.includes(id)?nameOf(id)+' убран из избранного':nameOf(id)+' добавлен в избранное');
  setFavorites(items=>items.includes(id)?items.filter(x=>x!==id):[...items,id]);
 };
 const isFavorite=(id)=>favorites.includes(id);
 const toggleCompare=(id)=>{
  if(compare.includes(id))announce(nameOf(id)+' убран из сравнения');
  else if(compare.length>=4)announce('В сравнение можно добавить не более четырёх товаров');
  else announce(nameOf(id)+' добавлен в сравнение');
  setCompare(items=>items.includes(id)?items.filter(x=>x!==id):items.length<4?[...items,id]:items);
 };
 const isCompared=(id)=>compare.includes(id);
 const value=useMemo(()=>({cart,setCart,add,change,favorites,setFavorites,toggleFavorite,isFavorite,compare,setCompare,toggleCompare,isCompared,theme,setTheme,reviews,setReviews,message,announce}),[cart,favorites,compare,theme,reviews,message]);
 return <Store.Provider value={value}>{children}</Store.Provider>
}
export const useStore=()=>useContext(Store);
