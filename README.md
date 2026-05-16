# FlowerWorld Çiçekçi

Konya merkezli çiçekçi e-ticaret sitesi. Taze çiçek ve buket satışı, çiçek galerisi, sepet, ödeme ve yönetim paneli.

## Özellikler

### Müşteri sitesi
- İnteraktif ana sayfa (özel gün chip'leri, güven bandı, animasyonlar)
- Çiçek kataloğu (filtre, arama, sıralama)
- Ürün detay (galeri, miktar, WhatsApp)
- Sepet (localStorage)
- Ödeme: teslimat tarihi/saati, kart mesajı, alıcı adı
- Ödeme yöntemleri: kredi kartı (demo), kapıda nakit/kart
- Çiçek galerisi (portfolyo)
- WhatsApp floating buton

### Yönetim paneli (`/admin`)
- Ürün ekleme/düzenleme/silme + görsel yükleme
- Kategori yönetimi
- Galeri / düzenleme içerikleri
- Sipariş takibi
- Site ve ödeme ayarları

## Kurulum

```bash
npm install
npm run db:seed
npm run dev
```

- Site: http://localhost:3000
- Admin: http://localhost:3000/admin
- Varsayılan giriş: `admin` / `admin123`

## Ortam değişkenleri

| Değişken | Açıklama |
|----------|----------|
| `PORT` | Sunucu portu (varsayılan 3000) |
| `SESSION_SECRET` | Oturum gizli anahtarı |
| `ADMIN_USERNAME` | Admin kullanıcı adı |
| `ADMIN_PASSWORD` | Admin şifresi |
| `PAYMENT_DEMO` | `0` = demo kart ödemesini kapat |

## Teknoloji

Node.js 22.5+, Express, EJS, SQLite, Sharp, bcrypt
