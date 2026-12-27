import Parser from "rss-parser";

const parser = new Parser({
  timeout: 10000,
  headers: { "User-Agent": "ai-news-bot/1.0 (github.com/Diyor1-dev/ai-news-bot)" },
});

// Birinchisi ochilmasa, keyingisiga o'tadi
const FEEDS = [
  "https://techcrunch.com/category/artificial-intelligence/feed/",
  "https://www.theverge.com/rss/ai-artificial-intelligence/index.xml",
  "https://news.mit.edu/rss/topic/artificial-intelligence2",
];

export async function getNews(): Promise<string> {
  for (const url of FEEDS) {
    try {
      const feed = await parser.parseURL(url);
      if (feed.items.length === 0) continue;

      return feed.items
        .slice(0, 5)
        .map((item, i) => `${i + 1}. ${item.title}\n${item.link}`)
        .join("\n\n");
    } catch (err) {
      console.log("RSS ochilmadi:", url, (err as Error).message);
    }
  }
  throw new Error("Hech bir RSS manba ochilmadi");
}
