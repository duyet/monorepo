/** A sample of stories that were public on aidr.today on December 25, 2026. */

export type Lang = "en" | "vi";
type Both = Record<Lang, string>;

/** The site's colour for each topic, in light and in dark. */
export const TOPICS = {
  Research: { light: "#6d28d9", dark: "#a78bfa" },
  Industry: { light: "#c2410c", dark: "#fb923c" },
  Regulation: { light: "#b91c1c", dark: "#f87171" },
  Models: { light: "#1d4ed8", dark: "#60a5fa" },
};

export interface Story {
  /** The path of its page on aidr.today. */
  id: string;
  topic: keyof typeof TOPICS;
  source: string;
  hours: number;
  title: Both;
  /** Only the lead story shows one. */
  summary?: Both;
}

export const STORIES: Story[] = [
  {
    id: "8431ee4b",
    topic: "Research",
    source: "the-decoder.com",
    hours: 6,
    title: {
      en: "Even top AI agents still miss nearly a third of everyday tasks, new Google Deepmind benchmark finds",
      vi: "Benchmark mới của Google Deepmind cho thấy các AI agent hàng đầu vẫn bỏ lỡ 1/3 tác vụ hàng ngày",
    },
    summary: {
      en: "AI agents fail nearly 30 percent of everyday tasks because they do not ask users for missing information, according to a new Google Deepmind benchmark.",
      vi: "Benchmark MultiVerse của Google Deepmind thử nghiệm 12 mô hình AI trên Gmail, Slack và 33 dịch vụ khác. GPT-6 Astra dẫn đầu với tỷ lệ thành công 70%, nhưng 30% số lần thử thất bại do agent không hỏi người dùng khi thiếu thông tin.",
    },
  },
  {
    id: "8cae0b49",
    topic: "Industry",
    source: "marketbrief.now",
    hours: 2,
    title: {
      en: "Amazon Discusses AI Agent Tie-Ins With Meta and OpenAI",
      vi: "Amazon thảo luận về việc tích hợp AI agent với Meta và OpenAI",
    },
  },
  {
    id: "c8fc741a",
    topic: "Regulation",
    source: "huggingnews.com",
    hours: 20,
    title: {
      en: "Japan to Move Government Systems to Post-Quantum Encryption After AI-Driven Security Warnings",
      vi: "Nhật Bản chuyển hệ thống chính phủ sang mã hóa hậu lượng tử",
    },
  },
  {
    id: "27227c84",
    topic: "Models",
    source: "the-decoder.com",
    hours: 5,
    title: {
      en: "New text models aim to fool AI detectors into thinking a human wrote the text",
      vi: "Các mô hình văn bản mới nhằm đánh lừa bộ dò tìm AI",
    },
  },
];

export const TEXT = {
  en: {
    language: "Language",
    date: "Friday, December 25",
    ago: (hours: number) => `${hours}h ago`,
    more: "Read the full brief on aidr.today",
  },
  vi: {
    language: "Ngôn ngữ",
    date: "Thứ Sáu, 25 tháng 12",
    ago: (hours: number) => `${hours} giờ trước`,
    more: "Đọc toàn bộ bản tin trên aidr.today",
  },
} satisfies Record<Lang, unknown>;
