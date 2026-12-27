import dotenv from "dotenv";
dotenv.config();

import { Bot, InlineKeyboard } from "grammy";
import { getNews } from "./news";
import { toUzbek } from "./ai";
import { getSent, saveSent } from "./sent";
import cron from "node-cron";

const NEWS_COUNT = 2; // bir martada nechta yangilik
const NEWS_TIME = "0 9 * * *"; // har kuni 09:00 (Koreya vaqti)

const bot = new Bot(process.env.BOT_TOKEN as string);

bot.on("channel_post", (ctx) => {
  console.log("Kanal ID:", ctx.chat.id);
});

bot.command("start", (ctx) => {
  console.log("Mening ID:", ctx.from?.id);
  ctx.reply("Salom! Men AI yangiliklar botiman 🤖");
});

bot.command("post", async (ctx) => {
  if (ctx.from?.id !== Number(process.env.OWNER_ID)) {
    return ctx.reply("Bu buyruq faqat egasi uchun.");
  }

  const text = ctx.match;
  if (!text) {
    return ctx.reply("Matn yozing: /post Salom kanal!");
  }

  await ctx.api.sendMessage(process.env.CHANNEL_ID as string, text);
  ctx.reply("✅ Kanalga joylandi");
});

function newsButtons() {
  return new InlineKeyboard().text("✅ Joylash", "post").text("❌ Bekor", "cancel");
}

let busy = false; // ikki so'rov ustma-ust tushmasin

// Yangiliklarni egasiga yuboradi, nechta yuborganini qaytaradi
async function sendNews(): Promise<number> {
  if (busy) return 0;
  busy = true;
  try {
    return await prepareAndSend();
  } finally {
    busy = false;
  }
}

async function prepareAndSend(): Promise<number> {
  const items = await getNews(NEWS_COUNT, getSent());
  if (items.length === 0) return 0;

  // AI ishlamasa, inglizcha sarlavhalar yuboriladi
  let texts = items.map((item) => item.title);
  try {
    texts = await toUzbek(items);
  } catch (err) {
    console.log("Error, tarjima:", (err as Error).message);
  }

  for (let i = 0; i < items.length; i++) {
    await bot.api.sendMessage(process.env.OWNER_ID as string, `${texts[i]}\n\n${items[i].link}`, {
      reply_markup: newsButtons(),
      link_preview_options: { is_disabled: true },
    });
    saveSent(items[i].link);
  }
  return items.length;
}

bot.command("news", async (ctx) => {
  if (ctx.from?.id !== Number(process.env.OWNER_ID)) {
    return ctx.reply("Bu buyruq faqat egasi uchun.");
  }

  try {
    await ctx.reply("Yangiliklar tayyorlanmoqda... ⏳");
    const count = await sendNews();
    if (count === 0) await ctx.reply("Hozircha yangi xabar yo'q.");
  } catch (err) {
    console.log("Error, news:", err);
    await ctx.reply("Yangiliklarni olib bo'lmadi, keyinroq urinib ko'ring.");
  }
});

// Har kuni o'zi yuboradi
cron.schedule(
  NEWS_TIME,
  async () => {
    try {
      console.log("Kunlik yangiliklar:", await sendNews(), "ta");
    } catch (err) {
      console.log("Error, kunlik:", err);
    }
  },
  { timezone: "Asia/Seoul" },
);

// "✅ Joylash" bosilganda
bot.callbackQuery("post", async (ctx) => {
  const text = ctx.msg?.text;
  if (ctx.from.id !== Number(process.env.OWNER_ID) || !text) {
    return ctx.answerCallbackQuery("Joylab bo'lmadi");
  }

  // Tugmalarni oldin olamiz: ikki marta bosilsa, ikki marta joylanmasin
  await ctx.editMessageReplyMarkup();
  try {
    await ctx.api.sendMessage(process.env.CHANNEL_ID as string, text);
    await ctx.answerCallbackQuery("Kanalga joylandi ✅");
    await ctx.editMessageText(`✅ JOYLANDI\n\n${text}`, {
      link_preview_options: { is_disabled: true },
    });
  } catch (err) {
    console.log("Error, post tugmasi:", err);
    await ctx.editMessageReplyMarkup({ reply_markup: newsButtons() });
    await ctx.answerCallbackQuery("Xato chiqdi, terminalni tekshiring");
  }
});

// "❌ Bekor" bosilganda
bot.callbackQuery("cancel", async (ctx) => {
  if (ctx.from.id !== Number(process.env.OWNER_ID)) return ctx.answerCallbackQuery();
  await ctx.answerCallbackQuery("Bekor qilindi");
  await ctx.deleteMessage();
});

bot.catch((err) => console.log("Bot xatosi:", err.error));

bot.start();
console.log("Bot ishga tushdi");
