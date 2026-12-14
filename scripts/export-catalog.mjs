

import { writeFileSync } from 'node:fs';
import { products } from '../src/data.js';

const catalog = products.map(({ id, name, price, oldPrice }) => ({
  id,
  name,
  price,
  oldPrice: oldPrice ?? 0,
}));

writeFileSync(new URL('../server/catalog.json', import.meta.url), JSON.stringify(catalog, null, 2) + '\n');
console.log(`Выгружено товаров: ${catalog.length} → server/catalog.json`);
