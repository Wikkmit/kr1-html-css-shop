import React from 'react';
import {Link} from 'react-router-dom';
import {Home, Phone, Clock, Mail, Send} from 'lucide-react';

export default function Footer(){
  return <footer className="footer">
    <div className="footer-grid">
      <div>
        <Link to="/" className="logo"><span className="logo-mark">N</span>NEXORA<span className="logo-dot">.</span></Link>
        <p>Техника для тех,<br/>кто не стоит на месте.</p>
      </div>
      <div>
        <h4>НАВИГАЦИЯ</h4>
        <Link to="/">Главная</Link><Link to="/catalog">Каталог</Link>
        <Link to="/about">О нас</Link><Link to="/contacts">Контакты</Link>
      </div>
      <div className="footer-contact">
        <h4>ЕСТЬ ВОПРОСЫ?</h4>
        <span><Home aria-hidden="true"/>Адрес: Москва, ул. Новодмитровская, 2к1</span>
        <a href="tel:+74951286432"><Phone aria-hidden="true"/>Телефон: +7 (495) 128-64-32</a>
        <span><Clock aria-hidden="true"/>Время работы: ежедневно, 10:00–20:00</span>
        <a href="mailto:info@nexora-shop.ru"><Mail aria-hidden="true"/>Почта: info@nexora-shop.ru</a>
        <a href="https://vk.com/nexora_shop" target="_blank" rel="noreferrer"><span className="footer-social-icon">vk</span>VK: vk.com/nexora_shop</a>
        <a href="https://t.me/nexora_shop" target="_blank" rel="noreferrer"><Send aria-hidden="true"/>Telegram: @nexora_shop</a>
      </div>
    </div>
    <div className="footer-bottom"><span>© 2026 NEXORA. Все права защищены.</span><span>nexora-shop.ru</span></div>
  </footer>;
}
