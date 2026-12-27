import dotenv from "dotenv";
dotenv.config();

import { Bot } from "grammy";
import { getNews } from "./news";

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

bot.command("news", async (ctx) => {
  try {
    const text = await getNews();
    await ctx.reply(text || "Yangilik topilmadi.");
  } catch (err) {
    console.log("Error, news:", err);
    await ctx.reply("Yangiliklarni olib bo'lmadi, keyinroq urinib ko'ring.");
  }
});

bot.catch((err) => console.log("Bot xatosi:", err.error));

bot.start();
console.log("Bot ishga tushdi");
