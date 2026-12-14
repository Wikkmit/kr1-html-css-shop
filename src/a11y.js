import {useEffect} from 'react';

const DEFAULT_TITLE='NEXORA — магазин компьютерной техники';



export function usePageTitle(title){
  useEffect(()=>{document.title=title?title+' — NEXORA':DEFAULT_TITLE},[title]);
}

export const prefersReducedMotion=()=>typeof window!=='undefined'&&window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;


export function plural(n,forms){
  const a=Math.abs(n)%100,b=a%10;
  if(a>10&&a<20)return forms[2];
  if(b>1&&b<5)return forms[1];
  if(b===1)return forms[0];
  return forms[2];
}
