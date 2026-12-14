import React,{useEffect,useState} from 'react';
import {ArrowUp} from 'lucide-react';
import Header from './Header';
import Footer from './Footer';
import Assistant from './Assistant';
import {useStore} from '../context';
import {prefersReducedMotion} from '../a11y';

function ScrollTopButton(){
 const [visible,setVisible]=useState(false);
 useEffect(()=>{
  const onScroll=()=>setVisible(window.scrollY>320);
  onScroll();
  window.addEventListener('scroll',onScroll,{passive:true});
  return ()=>window.removeEventListener('scroll',onScroll);
 },[]);
 return visible?<button type="button" className="scroll-top-button" onClick={()=>window.scrollTo({top:0,behavior:prefersReducedMotion()?'auto':'smooth'})} aria-label="Наверх" title="Наверх"><ArrowUp size={21} strokeWidth={2.4}/></button>:null;
}

export default function Layout({children}){
 const {message}=useStore();
 return <>
  <a className="skip-link" href="#main">Перейти к основному содержимому</a>
  <Header/>
  <main id="main" className="page-wrap" tabIndex={-1}>{children}</main>
  <Footer/>
  <Assistant/>
  <ScrollTopButton/>
  <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">{message}</div>
 </>
}
