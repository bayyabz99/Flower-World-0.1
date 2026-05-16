require('dotenv').config();
const bcrypt = require('bcryptjs');
const { getDb } = require('./database');
const config = require('../config');

const db = getDb();

console.log('FlowerWorld veritabanı seed işlemi başlıyor...');

const username = config.adminUsername;
const existingUser =
  db.prepare('SELECT id FROM users WHERE username = ?').get(username) ||
  db.prepare('SELECT id FROM users LIMIT 1').get();

if (!existingUser) {
  const hash = bcrypt.hashSync(config.adminPassword, 12);
  const cols = db.prepare('PRAGMA table_info(users)').all().map((c) => c.name);
  if (cols.includes('username')) {
    db.prepare(
      'INSERT INTO users (username, email, password_hash, name, role) VALUES (?, ?, ?, ?, ?)'
    ).run(username, null, hash, 'Admin', 'admin');
  } else {
    db.prepare('INSERT INTO users (email, password_hash, name, role) VALUES (?, ?, ?, ?)').run(
      `${username}@local`,
      hash,
      'Admin',
      'admin'
    );
  }
  console.log(`Admin oluşturuldu: ${username} / ${config.adminPassword}`);
} else if (!existingUser.username) {
  db.prepare('UPDATE users SET username = ? WHERE id = ?').run(username, existingUser.id);
}

const productCategories = [
  { name: 'Güller', slug: 'guller', sort_order: 1 },
  { name: 'Buketler', slug: 'buketler', sort_order: 2 },
  { name: 'Orkide & Saksı', slug: 'orkide-saksi', sort_order: 3 },
  { name: 'Özel Gün', slug: 'ozel-gun', sort_order: 4 },
  { name: 'Çelenk & Taziye', slug: 'celenk-taziye', sort_order: 5 },
];

const insertCat = db.prepare(
  'INSERT OR IGNORE INTO categories (name, slug, sort_order) VALUES (?, ?, ?)'
);
productCategories.forEach((c) => insertCat.run(c.name, c.slug, c.sort_order));

const catMap = Object.fromEntries(
  db.prepare('SELECT slug, id FROM categories').all().map((r) => [r.slug, r.id])
);

const orgCategories = [
  { name: 'Düğün & Nişan', slug: 'dugun-nisan', sort_order: 1 },
  { name: 'Doğum Günü', slug: 'dogum-gunu', sort_order: 2 },
  { name: 'Açılış & Kurumsal', slug: 'acilis-kurumsal', sort_order: 3 },
  { name: 'Taziye & Cenaze', slug: 'taziye-cenaze', sort_order: 4 },
  { name: 'Özel Tasarım', slug: 'ozel-tasarim', sort_order: 5 },
];

const insertOrgCat = db.prepare(
  'INSERT OR IGNORE INTO organization_categories (name, slug, sort_order) VALUES (?, ?, ?)'
);
orgCategories.forEach((c) => insertOrgCat.run(c.name, c.slug, c.sort_order));

const orgCatMap = Object.fromEntries(
  db.prepare('SELECT slug, id FROM organization_categories').all().map((r) => [r.slug, r.id])
);

const products = [
  {
    title: '25 Kırmızı Gül Buketi',
    slug: '25-kirmizi-gul-buketi',
    description:
      'Taze kırmızı güllerden hazırlanan romantik buket. Sevgililer Günü ve özel anlar için ideal.',
    price: 1299,
    sale_price: 1099,
    stock: 40,
    category_id: catMap['guller'],
    is_featured: 1,
    discount_percent: 15,
  },
  {
    title: 'Pastel Karışık Çiçek Buketi',
    slug: 'pastel-karisik-cicek-buketi',
    description: 'Güller, lisyantus ve mevsim çiçekleriyle hazırlanan zarif pastel buket.',
    price: 749,
    sale_price: null,
    stock: 35,
    category_id: catMap['buketler'],
    is_featured: 1,
  },
  {
    title: 'Beyaz Orkide (Çift Dal)',
    slug: 'beyaz-orkide-cift-dal',
    description: 'Seramik saksıda çift dallı beyaz orkide. Uzun ömürlü ve şık hediye.',
    price: 899,
    sale_price: 799,
    stock: 20,
    category_id: catMap['orkide-saksi'],
    is_featured: 1,
    discount_percent: 11,
    free_shipping: 1,
  },
  {
    title: 'Hoş Geldin Bebek Aranjmanı',
    slug: 'hos-geldin-bebek-aranjmani',
    description: 'Mavi-beyaz tonlarda bebek temalı çiçek aranjmanı. Hastane ve ev teslimatına uygun.',
    price: 650,
    sale_price: null,
    stock: 25,
    category_id: catMap['ozel-gun'],
    is_featured: 1,
  },
  {
    title: 'Kutuda Gül & Çikolata Seti',
    slug: 'kutuda-gul-cikolata-seti',
    description: '12 adet kırmızı gül ve premium çikolata kutusu. Hediye paketi dahil.',
    price: 550,
    sale_price: 475,
    stock: 30,
    category_id: catMap['ozel-gun'],
    discount_percent: 14,
  },
  {
    title: 'Cenaze Çelengi (Orta Boy)',
    slug: 'cenaze-celengi-orta',
    description: 'Taziye çiçeği olarak gönderilebilir standart boy çelenk. Aynı gün teslimat seçeneği.',
    price: 1200,
    sale_price: null,
    stock: 15,
    category_id: catMap['celenk-taziye'],
    free_shipping: 1,
  },
];

const insertProduct = db.prepare(`
  INSERT OR IGNORE INTO products (title, slug, description, price, sale_price, stock, category_id,
    discount_percent, is_featured, is_active, free_shipping)
  VALUES (@title, @slug, @description, @price, @sale_price, @stock, @category_id,
    @discount_percent, @is_featured, 1, @free_shipping)
`);

products.forEach((p) => {
  insertProduct.run({
    ...p,
    free_shipping: p.free_shipping ? 1 : 0,
    discount_percent: p.discount_percent || 0,
    is_featured: p.is_featured ? 1 : 0,
  });
});

const organizations = [
  {
    title: 'Düğün Masası Çiçek Dekorasyonu',
    slug: 'dugun-masasi-cicek-dekorasyonu',
    description: 'Beyaz ve pembe güllerle hazırlanan şık düğün masası aranjmanı.',
    category_id: orgCatMap['dugun-nisan'],
    location: 'Konya',
    is_featured: 1,
  },
  {
    title: 'Doğum Günü Çiçek Duvarı',
    slug: 'dogum-gunu-cicek-duvari',
    description: 'Renkli mevsim çiçekleriyle hazırlanan fotoğraf köşesi çiçek duvarı.',
    category_id: orgCatMap['dogum-gunu'],
    location: 'Konya',
    is_featured: 1,
  },
  {
    title: 'Mağaza Açılış Çelenk & Aranjman',
    slug: 'magaza-acilis-celenk',
    description: 'Kurumsal açılış için çelenk ve giriş aranjmanı kombinasyonu.',
    category_id: orgCatMap['acilis-kurumsal'],
    location: 'Konya',
    is_featured: 1,
  },
  {
    title: 'Taziye Çelenk Düzenlemesi',
    slug: 'taziye-celenk-duzenlemesi',
    description: 'Saygı ifadesi için beyaz-lila tonlarda çelenk ve vazo aranjmanı.',
    category_id: orgCatMap['taziye-cenaze'],
    location: 'Konya',
  },
  {
    title: 'Özel Tasarım Gelin Buketi',
    slug: 'ozel-tasarim-gelin-buketi',
    description: 'Müşteri talebiyle hazırlanan özel renk paletli gelin buketi.',
    category_id: orgCatMap['ozel-tasarim'],
    location: 'Konya',
    is_featured: 1,
  },
];

const insertOrg = db.prepare(`
  INSERT OR IGNORE INTO organizations (title, slug, description, category_id, location, is_published, is_featured)
  VALUES (@title, @slug, @description, @category_id, @location, 1, @is_featured)
`);

organizations.forEach((o) => {
  insertOrg.run({ ...o, is_featured: o.is_featured ? 1 : 0 });
});

const flowerSettings = {
  site_name: 'FlowerWorld Çiçekçi',
  site_tagline: 'Sevdiklerinize Taze Çiçekler Gönderin',
  contact_phone: '0532 000 00 00',
  contact_whatsapp: '905320000000',
  contact_email: 'info@flowerworld.com',
  contact_address: 'Meram, Konya, Türkiye',
  instagram_url: 'https://instagram.com/flowerworld',
};

const updateSetting = db.prepare(
  `INSERT INTO settings (key, value, updated_at) VALUES (?, ?, datetime('now'))
   ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = datetime('now')`
);
Object.entries(flowerSettings).forEach(([key, value]) => updateSetting.run(key, value));

console.log('Seed tamamlandı.');
console.log(`\n  Site: http://localhost:${config.port}`);
console.log(`  Admin: http://localhost:${config.port}/admin`);
console.log(`  Giriş: ${username} / ${config.adminPassword}\n`);
