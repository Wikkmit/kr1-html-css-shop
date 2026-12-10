import React,{createContext,useContext,useEffect,useMemo,useState} from 'react';
import {sampleReviews} from './reviewsData';
const Store=createContext(null);
export function StoreProvider({children}){
 const [cart,setCart]=useState(()=>JSON.parse(localStorage.getItem('nx-cart')||'{}'));
 const [favorites,setFavorites]=useState(()=>JSON.parse(localStorage.getItem('nx-favorites')||'[]'));
 const [compare,setCompare]=useState(()=>JSON.parse(localStorage.getItem('nx-compare')||'[]'));
 const [theme,setTheme]=useState(()=>localStorage.getItem('nx-theme')||'light');
 const [reviews,setReviews]=useState(()=>{const saved=localStorage.getItem('nx-reviews');return saved?[...sampleReviews,...JSON.parse(saved).filter(r=>!r.sample)]:sampleReviews});
 useEffect(()=>{localStorage.setItem('nx-cart',JSON.stringify(cart))},[cart]);
 useEffect(()=>{localStorage.setItem('nx-favorites',JSON.stringify(favorites))},[favorites]);
 useEffect(()=>{localStorage.setItem('nx-compare',JSON.stringify(compare))},[compare]);
 useEffect(()=>{localStorage.setItem('nx-theme',theme);document.documentElement.dataset.theme=theme;document.documentElement.classList.add('theme-animating');const timer=setTimeout(()=>document.documentElement.classList.remove('theme-animating'),520);return ()=>clearTimeout(timer)},[theme]);
 useEffect(()=>localStorage.setItem('nx-reviews',JSON.stringify(reviews)),[reviews]);
 const add=(id)=>setCart(c=>({...c,[id]:(c[id]||0)+1}));
 const change=(id,n)=>setCart(c=>{const x={...c};x[id]=(x[id]||0)+n;if(x[id]<=0)delete x[id];return x});
 const toggleFavorite=(id)=>setFavorites(items=>items.includes(id)?items.filter(x=>x!==id):[...items,id]);
 const isFavorite=(id)=>favorites.includes(id);
 const toggleCompare=(id)=>setCompare(items=>items.includes(id)?items.filter(x=>x!==id):items.length<4?[...items,id]:items);
 const isCompared=(id)=>compare.includes(id);
 const value=useMemo(()=>({cart,add,change,favorites,setFavorites,toggleFavorite,isFavorite,compare,setCompare,toggleCompare,isCompared,theme,setTheme,reviews,setReviews}),[cart,favorites,compare,theme,reviews]);
 return <Store.Provider value={value}>{children}</Store.Provider>
}
export const useStore=()=>useContext(Store);
