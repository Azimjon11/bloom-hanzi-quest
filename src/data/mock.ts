export type Tone = 1 | 2 | 3 | 4 | 5;

export interface Word {
  id: string;
  simplified: string;
  traditional: string;
  pinyin: string;
  tones: Tone[];
  english: string;
  pos: string;
  measure?: string;
  hsk: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
  examples: { zh: string; py: string; en: string }[];
  favorite?: boolean;
}

export const WORDS: Word[] = [
  {
    id: "1",
    simplified: "你好",
    traditional: "你好",
    pinyin: "nǐ hǎo",
    tones: [3, 3],
    english: "hello",
    pos: "interjection",
    hsk: 1,
    examples: [
      { zh: "你好,很高兴认识你。", py: "Nǐ hǎo, hěn gāoxìng rènshi nǐ.", en: "Hello, nice to meet you." },
    ],
  },
  {
    id: "2",
    simplified: "谢谢",
    traditional: "謝謝",
    pinyin: "xiè xie",
    tones: [4, 5],
    english: "thank you",
    pos: "verb",
    hsk: 1,
    examples: [{ zh: "谢谢你的帮助。", py: "Xièxie nǐ de bāngzhù.", en: "Thanks for your help." }],
  },
  {
    id: "3",
    simplified: "学习",
    traditional: "學習",
    pinyin: "xué xí",
    tones: [2, 2],
    english: "to study, to learn",
    pos: "verb",
    hsk: 1,
    examples: [{ zh: "我在学习中文。", py: "Wǒ zài xuéxí Zhōngwén.", en: "I am studying Chinese." }],
  },
  {
    id: "4",
    simplified: "朋友",
    traditional: "朋友",
    pinyin: "péng you",
    tones: [2, 5],
    english: "friend",
    pos: "noun",
    measure: "个 (gè)",
    hsk: 1,
    examples: [{ zh: "他是我的好朋友。", py: "Tā shì wǒ de hǎo péngyou.", en: "He is my good friend." }],
  },
  {
    id: "5",
    simplified: "喜欢",
    traditional: "喜歡",
    pinyin: "xǐ huan",
    tones: [3, 5],
    english: "to like",
    pos: "verb",
    hsk: 1,
    examples: [{ zh: "我喜欢喝茶。", py: "Wǒ xǐhuan hē chá.", en: "I like drinking tea." }],
  },
  {
    id: "6",
    simplified: "咖啡",
    traditional: "咖啡",
    pinyin: "kā fēi",
    tones: [1, 1],
    english: "coffee",
    pos: "noun",
    measure: "杯 (bēi)",
    hsk: 2,
    examples: [{ zh: "我要一杯咖啡。", py: "Wǒ yào yì bēi kāfēi.", en: "I'd like a cup of coffee." }],
  },
  {
    id: "7",
    simplified: "旅行",
    traditional: "旅行",
    pinyin: "lǚ xíng",
    tones: [3, 2],
    english: "to travel; trip",
    pos: "verb / noun",
    hsk: 2,
    examples: [{ zh: "我喜欢一个人旅行。", py: "Wǒ xǐhuan yí ge rén lǚxíng.", en: "I like traveling alone." }],
  },
  {
    id: "8",
    simplified: "重要",
    traditional: "重要",
    pinyin: "zhòng yào",
    tones: [4, 4],
    english: "important",
    pos: "adjective",
    hsk: 3,
    examples: [{ zh: "这件事很重要。", py: "Zhè jiàn shì hěn zhòngyào.", en: "This matter is very important." }],
  },
  {
    id: "9",
    simplified: "机会",
    traditional: "機會",
    pinyin: "jī huì",
    tones: [1, 4],
    english: "opportunity, chance",
    pos: "noun",
    measure: "个 (gè)",
    hsk: 3,
    examples: [{ zh: "这是一个好机会。", py: "Zhè shì yí ge hǎo jīhuì.", en: "This is a good opportunity." }],
  },
  {
    id: "10",
    simplified: "文化",
    traditional: "文化",
    pinyin: "wén huà",
    tones: [2, 4],
    english: "culture",
    pos: "noun",
    hsk: 3,
    examples: [{ zh: "中国文化很丰富。", py: "Zhōngguó wénhuà hěn fēngfù.", en: "Chinese culture is very rich." }],
  },
  {
    id: "11",
    simplified: "经济",
    traditional: "經濟",
    pinyin: "jīng jì",
    tones: [1, 4],
    english: "economy",
    pos: "noun",
    hsk: 4,
    examples: [{ zh: "全球经济正在变化。", py: "Quánqiú jīngjì zhèngzài biànhuà.", en: "The global economy is changing." }],
  },
  {
    id: "12",
    simplified: "环境",
    traditional: "環境",
    pinyin: "huán jìng",
    tones: [2, 4],
    english: "environment",
    pos: "noun",
    hsk: 4,
    examples: [{ zh: "保护环境人人有责。", py: "Bǎohù huánjìng rénrén yǒu zé.", en: "Protecting the environment is everyone's responsibility." }],
  },
];

export interface VocabList {
  id: string;
  name: string;
  description: string;
  count: number;
  progress: number;
  category: "hsk" | "topic" | "custom";
  tag?: string;
}

export const LISTS: VocabList[] = [
  { id: "hsk1", name: "HSK 1", description: "150 essential beginner words", count: 150, progress: 82, category: "hsk", tag: "Beginner" },
  { id: "hsk2", name: "HSK 2", description: "300 common words for daily use", count: 300, progress: 54, category: "hsk", tag: "Elementary" },
  { id: "hsk3", name: "HSK 3", description: "600 words for everyday topics", count: 600, progress: 31, category: "hsk", tag: "Intermediate" },
  { id: "hsk4", name: "HSK 4", description: "1200 words for broader conversation", count: 1200, progress: 12, category: "hsk", tag: "Intermediate" },
  { id: "hsk5", name: "HSK 5", description: "2500 words toward fluency", count: 2500, progress: 4, category: "hsk", tag: "Advanced" },
  { id: "hsk6", name: "HSK 6", description: "5000+ words, near-native", count: 5000, progress: 0, category: "hsk", tag: "Advanced" },
  { id: "hsk7", name: "HSK 7-9", description: "Mastery tier vocabulary", count: 5636, progress: 0, category: "hsk", tag: "Mastery" },
  { id: "business", name: "Business Chinese", description: "Meetings, negotiations, email", count: 420, progress: 22, category: "topic" },
  { id: "travel", name: "Travel", description: "Airports, hotels, ordering food", count: 260, progress: 68, category: "topic" },
  { id: "daily", name: "Daily Conversation", description: "Small talk & useful phrases", count: 340, progress: 47, category: "topic" },
  { id: "custom-1", name: "My Notes", description: "Words I saved from articles", count: 42, progress: 60, category: "custom" },
];

export const TONE_LABELS = ["", "high flat", "rising", "dipping", "falling", "neutral"];

// Simple heatmap: last 20 weeks × 7 days
export function generateHeatmap() {
  const days: { date: string; count: number }[] = [];
  const today = new Date();
  for (let i = 139; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    // seeded pseudo-random
    const seed = d.getDate() * 31 + d.getMonth() * 7;
    const count = ((seed * 9301 + 49297) % 233280) / 233280;
    days.push({
      date: d.toISOString().slice(0, 10),
      count: count > 0.75 ? 4 : count > 0.55 ? 3 : count > 0.35 ? 2 : count > 0.15 ? 1 : 0,
    });
  }
  return days;
}
