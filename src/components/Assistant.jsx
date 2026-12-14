import React,{useEffect,useRef,useState} from 'react';
import {MessageCircle,X,Send,Bot} from 'lucide-react';

export default function Assistant(){
 const [open,setOpen]=useState(false),[text,setText]=useState(''),[messages,setMessages]=useState([{from:'bot',text:'Привет! Я виртуальный консультант NEXORA. Помогу с выбором техники. Что ищем?'}]);
 const fabRef=useRef(null),inputRef=useRef(null),logRef=useRef(null),wasOpen=useRef(false);
 useEffect(()=>{
  if(open)inputRef.current?.focus();
  else if(wasOpen.current)fabRef.current?.focus(); 
  wasOpen.current=open;
 },[open]);
 useEffect(()=>{if(logRef.current)logRef.current.scrollTop=logRef.current.scrollHeight},[messages,open]);
 const send=()=>{if(!text.trim())return;const q=text.trim();setMessages(m=>[...m,{from:'user',text:q},{from:'bot',text:'Спасибо за вопрос! Для точного подбора уточните бюджет и задачи: игры, работа, учёба или творчество. Также можете посмотреть характеристики в каталоге.'}]);setText('')};
 return <>
  <button type="button" ref={fabRef} className="assistant-fab" onClick={()=>setOpen(!open)} aria-label={open?'Закрыть консультанта':'Открыть виртуального консультанта'} aria-expanded={open} aria-controls="assistant-panel">{open?<X/>:<MessageCircle/>}</button>
  {open&&<section id="assistant-panel" className="assistant-panel" role="dialog" aria-label="Консультант NEXORA" onKeyDown={e=>{if(e.key==='Escape')setOpen(false)}}>
   <header><span><Bot/> Консультант NEXORA</span><button type="button" onClick={()=>setOpen(false)} aria-label="Закрыть чат"><X/></button></header>
   <div className="assistant-messages" ref={logRef} role="log" aria-live="polite" aria-label="История сообщений">{messages.map((m,i)=><p key={i} className={'chat-bubble '+m.from}><span className="sr-only">{m.from==='bot'?'Консультант: ':'Вы: '}</span>{m.text}</p>)}</div>
   <form onSubmit={e=>{e.preventDefault();send()}}><input ref={inputRef} value={text} onChange={e=>setText(e.target.value)} placeholder="Напишите вопрос..." aria-label="Ваш вопрос консультанту" autoComplete="off"/><button type="submit" aria-label="Отправить сообщение"><Send size={17}/></button></form>
  </section>}
 </>
}
