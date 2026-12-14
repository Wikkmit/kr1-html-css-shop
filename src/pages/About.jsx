import React from 'react';
import {ArrowUpRight, ShieldCheck, Truck, Headphones, Cpu, HeartHandshake} from 'lucide-react';
import {Link} from 'react-router-dom';
import {usePageTitle} from '../a11y';

export default function About(){
  usePageTitle('О нас');
  return <section className="section about-page">
    <div className="eyebrow dark">ЗНАКОМЬТЕСЬ С NEXORA</div>
    <h1 className="page-title">Технологии для <em>ваших идей.</em></h1>
    <p className="lead">Мы помогаем находить технику, которая подходит именно под ваши задачи: от повседневной работы до мощных игровых и творческих проектов.</p>
    <div className="about-story">
      <div className="about-story-copy">
        <div className="eyebrow dark">НАША ИСТОРИЯ</div>
        <h2>Начинали с интереса к технологиям. <em>Выросли в магазин.</em></h2>
        <p>NEXORA появилась из простой идеи: выбирать технику должно быть понятно и спокойно. Когда-то всё начиналось с небольшого круга людей, которые любили собирать компьютеры, разбираться в комплектующих и помогать друзьям подобрать устройства под конкретные задачи.</p>
        <p>Со временем увлечение переросло в полноценный магазин. Мы собрали ассортимент компьютеров, ноутбуков, комплектующих и периферии, чтобы в одном месте можно было найти всё необходимое для работы, учёбы, игр и собственных проектов.</p>
        <p>Сегодня для нас важно не просто предложить товар, а помочь сделать удачный выбор. Поэтому мы уделяем внимание характеристикам, совместимости компонентов, качеству обслуживания и поддержке после покупки.</p>
      </div>
      <div className="about-story-visual"><img src="https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=1200&q=85" alt="Рабочее место: монитор и компьютер на столе"/><span>NEXORA / TECHNOLOGY & PEOPLE</span></div>
    </div>
    <div className="about-values">
      <div><Cpu/><h3>Разбираемся в технике</h3><p>Помогаем ориентироваться в характеристиках и подбирать устройства под реальные задачи.</p></div>
      <div><ShieldCheck/><h3>Ценим надёжность</h3><p>Внимательно относимся к качеству товаров, гарантии и условиям покупки.</p></div>
      <div><Headphones/><h3>Остаёмся на связи</h3><p>Готовы ответить на вопросы и помочь с выбором до и после оформления заказа.</p></div>
      <div><Truck/><h3>Делаем покупку удобной</h3><p>Стремимся, чтобы заказ, получение и дальнейшее использование техники проходили без лишних сложностей.</p></div>
    </div>
    <div className="about-bottom"><div><div className="eyebrow">NEXORA</div><h2>Подберём технику<br/><em>под ваши планы.</em></h2><p>Посмотрите каталог или свяжитесь с нами, если нужна помощь с выбором.</p></div><Link to="/catalog" className="primary-btn">Перейти в каталог <ArrowUpRight/></Link></div>
  </section>;
}
