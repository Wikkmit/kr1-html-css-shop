import React from 'react';



export default function Stars({value}){
  return <span className="stars" role="img" aria-label={'Оценка: '+value+' из 5'}>{'★'.repeat(value)}{'☆'.repeat(5-value)}</span>;
}
