# AI Yangiliklar Bot 🤖

AI sohasidagi so'nggi yangiliklarni o'zbek tilida qisqa xulosa qilib,
Telegram kanalga joylaydigan bot.

## Texnologiyalar

- Node.js, TypeScript
- grammY (Telegram Bot API)
- dotenv

## Hozirgi imkoniyatlar

- `/start` — botni ishga tushirish
- `/post <matn>` — kanalga post joylash (faqat egasi uchun)

## Reja

- [x] 1-bosqich: bot va kanalga post joylash
- [ ] 2-bosqich: RSS'dan yangiliklarni olish
- [ ] 3-bosqich: tasdiqlash tugmalari
- [ ] 4-bosqich: har kuni avtomatik ishga tushirish
- [ ] 5-bosqich: Claude API bilan o'zbekcha xulosa
- [ ] 6-bosqich: serverga joylash

## Ishga tushirish

1. `npm install`
2. `.env` fayl yarating: `BOT_TOKEN`, `CHANNEL_ID`, `OWNER_ID`
3. `npm run dev`
