import React from 'react';

export default function YandexMap(){
  return <div className="map-frame">
    <iframe
      title="NEXORA — расположение на карте"
      src="https://yandex.ru/map-widget/v1/?ll=37.5865%2C55.8004&z=16&pt=37.5865%2C55.8004%2Cpm2rdm"
      width="100%"
      height="100%"
      frameBorder="0"
      allowFullScreen
      loading="lazy"
      referrerPolicy="no-referrer-when-downgrade"
    />
  </div>;
}
