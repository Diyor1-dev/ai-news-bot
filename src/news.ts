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

export interface NewsItem {
  title: string;
  text: string;
  link: string;
}

// count: nechta kerak, sent: oldin yuborilgan havolalar
export async function getNews(count: number, sent: string[]): Promise<NewsItem[]> {
  let opened = false;
  for (const url of FEEDS) {
    try {
      const feed = await parser.parseURL(url);
      opened = true;

      const fresh = feed.items.filter((item) => item.link && !sent.includes(item.link));
      if (fresh.length === 0) continue;

      return fresh.slice(0, count).map((item) => ({
        title: item.title ?? "",
        text: (item.contentSnippet ?? "").slice(0, 500),
        link: item.link ?? "",
      }));
    } catch (err) {
      console.log("RSS ochilmadi:", url, (err as Error).message);
    }
  }
  if (opened) return []; // manbalar ochildi, lekin yangi xabar yo'q
  throw new Error("Hech bir RSS manba ochilmadi");
}
