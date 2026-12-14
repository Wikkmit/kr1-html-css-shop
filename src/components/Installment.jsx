import React,{useEffect,useId,useState} from 'react';
import {fetchInstallment,fetchInstallmentPlans} from '../api';
import {formatPrice} from '../data';


export default function Installment({price,title='Рассрочка'}){
  const uid=useId();
  const [plans,setPlans]=useState([]),[months,setMonths]=useState(12),[down,setDown]=useState('0');
  const [result,setResult]=useState(null),[error,setError]=useState('');

  useEffect(()=>{
    const ctrl=new AbortController();
    fetchInstallmentPlans(ctrl.signal).then(p=>{setPlans(p);setError('')}).catch(e=>{if(e.name!=='AbortError')setError('Калькулятор недоступен: не удалось связаться с сервером расчётов.')});
    return ()=>ctrl.abort();
  },[]);

  useEffect(()=>{
    if(!plans.length)return;
    const downValue=Math.max(0,Math.floor(Number(down)||0));
    const ctrl=new AbortController();
    const timer=setTimeout(()=>{
      fetchInstallment({price,downPayment:downValue,months},ctrl.signal)
        .then(r=>{setResult(r);setError('')})
        .catch(e=>{if(e.name!=='AbortError'){setResult(null);setError(e.message)}});
    },250);
    return ()=>{clearTimeout(timer);ctrl.abort()};
  },[plans,price,months,down]);

  return <section className="installment" aria-labelledby={uid+'-title'}>
    <h2 id={uid+'-title'}>{title}</h2>
    {!plans.length?(error&&<p className="installment-note">{error}</p>):<>
      <div className="installment-fields">
        <label htmlFor={uid+'-months'}>Срок
          <select id={uid+'-months'} value={months} onChange={e=>setMonths(Number(e.target.value))}>
            {plans.map(p=><option key={p.months} value={p.months}>{p.months} мес. · {p.annualRatePercent===0?'без процентов':p.annualRatePercent+'% годовых'}</option>)}
          </select>
        </label>
        <label htmlFor={uid+'-down'}>Первоначальный взнос, ₽
          <input id={uid+'-down'} type="number" inputMode="numeric" min="0" step="1000" value={down} onChange={e=>setDown(e.target.value)}/>
        </label>
      </div>
      <div className="installment-result" role="status" aria-live="polite" aria-atomic="true">
        {error?<p className="installment-note installment-error">{error}</p>:result&&<>
          <p className="installment-monthly"><strong>{formatPrice(result.monthlyPayment)}</strong> в месяц × {result.months} мес.</p>
          <p className="installment-note">Всего к оплате {formatPrice(result.totalPayment)}, переплата {result.overpayment===0?'отсутствует':formatPrice(result.overpayment)}.</p>
        </>}
      </div>
    </>}
  </section>;
}
