import React from 'react';
import {MapPin,Phone,Clock,Mail,Send} from 'lucide-react';
import YandexMap from '../components/YandexMap';

export default function Contacts(){
  return <section className="section contacts-page">
    <div className="eyebrow dark">МЫ НА СВЯЗИ</div>
    <h1 className="page-title">Контакты <em>NEXORA.</em></h1>
    <p className="lead">Поможем с выбором, ответим на вопросы по заказам и доставке.</p>
    <div className="contact-layout">
      <div className="contact-list">
        <div><MapPin/><span><small>АДРЕС</small><b>Москва, ул. Новодмитровская, 2к1</b></span></div>
        <a href="tel:+74951286432"><Phone/><span><small>ТЕЛЕФОН</small><b>+7 (495) 128-64-32</b></span></a>
        <div><Clock/><span><small>ВРЕМЯ РАБОТЫ</small><b>Ежедневно, 10:00–20:00</b></span></div>
        <a href="mailto:info@nexora-shop.ru"><Mail/><span><small>ПОЧТА</small><b>info@nexora-shop.ru</b></span></a>
        <a href="https://vk.com/nexora_shop" target="_blank" rel="noreferrer"><b className="social-icon">vk</b><span><small>ВКОНТАКТЕ</small><b>vk.com/nexora_shop</b></span></a>
        <a href="https://t.me/nexora_shop" target="_blank" rel="noreferrer"><Send/><span><small>TELEGRAM</small><b>@nexora_shop</b></span></a>
      </div>
      <YandexMap/>
    </div>
  </section>;
}
