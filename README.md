# AI Yangiliklar Bot 🤖

AI sohasidagi so'nggi yangiliklarni o'zbek tilida qisqa xulosa qilib,
Telegram kanalga joylaydigan bot.

## Texnologiyalar

- Node.js, TypeScript
- grammY (Telegram Bot API)
- dotenv
- rss-parser (RSS yangiliklar)
- Gemini API (o'zbekcha xulosa)
- node-cron (kunlik jadval)

## Hozirgi imkoniyatlar

- `/start` — botni ishga tushirish
- `/post <matn>` — kanalga post joylash (faqat egasi uchun)
- `/news` — AI yangiliklarini o'zbekcha xulosa bilan ko'rsatadi, tugma orqali kanalga joylaydi (faqat egasi uchun)

## Reja

- [x] 1-bosqich: bot va kanalga post joylash
- [x] 2-bosqich: RSS'dan yangiliklarni olish
- [x] 3-bosqich: tasdiqlash tugmalari
- [x] 4-bosqich: har kuni 09:00 da avtomatik yuborish
- [x] 5-bosqich: Gemini API bilan o'zbekcha xulosa
- [ ] 6-bosqich: serverga joylash

## Ishga tushirish

1. `npm install`
2. `.env` fayl yarating: `BOT_TOKEN`, `CHANNEL_ID`, `OWNER_ID`, `GEMINI_API_KEY`
3. `npm run dev`
