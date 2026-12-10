import React,{useEffect,useState} from 'react';
import {ArrowUp} from 'lucide-react';
import Header from './Header';
import Footer from './Footer';
import Assistant from './Assistant';

function ScrollTopButton(){
 const [visible,setVisible]=useState(false);
 useEffect(()=>{
  const onScroll=()=>setVisible(window.scrollY>320);
  onScroll();
  window.addEventListener('scroll',onScroll,{passive:true});
  return ()=>window.removeEventListener('scroll',onScroll);
 },[]);
 return visible?<button className="scroll-top-button" onClick={()=>window.scrollTo({top:0,behavior:'smooth'})} aria-label="Наверх" title="Наверх"><ArrowUp size={21} strokeWidth={2.4}/></button>:null;
}

export default function Layout({children}){return <><Header/><main className="page-wrap">{children}</main><Footer/><Assistant/><ScrollTopButton/></>}
