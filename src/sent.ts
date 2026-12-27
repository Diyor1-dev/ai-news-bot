import fs from "fs";

const FILE = "sent.json";

// Oldin yuborilgan yangiliklar havolalari
export function getSent(): string[] {
  if (!fs.existsSync(FILE)) return [];
  return JSON.parse(fs.readFileSync(FILE, "utf8"));
}

export function saveSent(link: string): void {
  const links = [...getSent(), link].slice(-200); // oxirgi 200 tasi yetadi
  fs.writeFileSync(FILE, JSON.stringify(links, null, 2));
}
