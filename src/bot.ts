import dotenv from "dotenv";
dotenv.config();

import { Bot, InlineKeyboard } from "grammy";
import { getNews } from "./news";
import { toUzbek } from "./ai";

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

bot.command("news", async (ctx) => {
  if (ctx.from?.id !== Number(process.env.OWNER_ID)) {
    return ctx.reply("Bu buyruq faqat egasi uchun.");
  }

  try {
    await ctx.reply("Yangiliklar tayyorlanmoqda... ⏳");
    const items = await getNews();

    // AI ishlamasa, inglizcha sarlavhalar yuboriladi
    let texts = items.map((item) => item.title);
    try {
      texts = await toUzbek(items);
    } catch (err) {
      console.log("Error, tarjima:", (err as Error).message);
    }

    // Har bir yangilik alohida xabar, ostida ikkita tugma
    for (let i = 0; i < items.length; i++) {
      await ctx.reply(`${texts[i]}\n\n${items[i].link}`, {
        reply_markup: newsButtons(),
        link_preview_options: { is_disabled: true },
      });
    }
  } catch (err) {
    console.log("Error, news:", err);
    await ctx.reply("Yangiliklarni olib bo'lmadi, keyinroq urinib ko'ring.");
  }
});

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
