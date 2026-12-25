import {
  Atom,
  Brain,
  ChartLine,
  Code,
  FileText,
  Landmark,
  type LucideIcon,
} from "lucide-react";

/** A sample of stories that were public on aidr.today on December 25, 2026. */

export type Lang = "en" | "vi";
type Both = Record<Lang, string>;

/** Name, icon, and the site's colour for it in light and in dark. */
export const TOPICS = {
  Research: { Icon: Atom, light: "#6d28d9", dark: "#a78bfa" },
  Industry: { Icon: ChartLine, light: "#c2410c", dark: "#fb923c" },
  Regulation: { Icon: Landmark, light: "#b91c1c", dark: "#f87171" },
  Models: { Icon: Brain, light: "#1d4ed8", dark: "#60a5fa" },
  "Open Source": { Icon: Code, light: "#15803d", dark: "#4ade80" },
} satisfies Record<string, { Icon: LucideIcon; light: string; dark: string }>;

export type Topic = keyof typeof TOPICS;
export const PAPERS = { Icon: FileText, light: "#474747", dark: "#a3a3a3" };

export interface Story {
  /** The path of its page on aidr.today. */
  id: string;
  topic: Topic;
  source: string;
  hours: number;
  isPaper?: boolean;
  thumb?: "frames" | "meeting" | "world" | "lines";
  /** `*word*` is a word that the site colours. */
  title: Both;
  summary: Both;
}

export const STORIES: Story[] = [
  {
    id: "8431ee4b",
    topic: "Research",
    source: "the-decoder.com",
    hours: 6,
    title: {
      en: "Even top AI agents still miss nearly a third of everyday tasks, new *Google Deepmind* benchmark finds",
      vi: "Benchmark mới của *Google Deepmind* cho thấy các AI agent hàng đầu vẫn bỏ lỡ 1/3 tác vụ hàng ngày",
    },
    summary: {
      en: "AI agents fail nearly 30 percent of everyday tasks because they do not ask users for missing information, according to a new Google Deepmind benchmark.",
      vi: "Benchmark MultiVerse của Google Deepmind thử nghiệm 12 mô hình AI trên Gmail, Slack và 33 dịch vụ khác. GPT-6 Astra dẫn đầu với tỷ lệ thành công 70%, nhưng 30% số lần thử thất bại do agent không hỏi người dùng khi thiếu thông tin.",
    },
  },
  {
    id: "9a5f53fb",
    topic: "Research",
    source: "arxiv.org",
    hours: 9,
    isPaper: true,
    title: {
      en: "Linear-Attention Transformers Are Turing Complete: A Machine-Checked Proof in Lean 4",
      vi: "Linear-Attention Transformers đạt tính đầy đủ Turing qua chứng minh bằng Lean 4",
    },
    summary: {
      en: "A machine-checked Lean 4 proof shows linear-attention Transformers can compute every partial recursive function, with one fixed, single-layer model, for vanilla, normalized and delta-rule variants. At fixed precision, they accept only regular languages.",
      vi: "Chứng minh được kiểm tra bằng máy trong Lean 4 cho thấy Linear-Attention Transformer có thể tính mọi hàm đệ quy bộ phận bằng một model cố định, một lớp, áp dụng cho biến thể vanilla, normalized và delta rule. Ở độ chính xác cố định, chúng chỉ nhận diện ngôn ngữ chính quy.",
    },
  },
  {
    id: "8cae0b49",
    topic: "Industry",
    source: "marketbrief.now",
    hours: 2,
    title: {
      en: "*Amazon* Discusses AI *Agent* Tie-Ins With Meta and *OpenAI*",
      vi: "*Amazon* thảo luận về việc tích hợp AI agent với *Meta* và *OpenAI*",
    },
    summary: {
      en: "The Financial Times reports Amazon is discussing integrating shopping agents from Meta and OpenAI into its platform. The tie-ins would let outside assistants shop within Amazon, though they could divert traffic from its ad business.",
      vi: "Financial Times đưa tin Amazon đang bàn việc tích hợp agent mua sắm của Meta và OpenAI vào nền tảng. Thỏa thuận sẽ cho phép trợ lý bên ngoài mua sắm trong hệ sinh thái Amazon, nhưng có thể kéo lưu lượng khỏi mảng quảng cáo của hãng.",
    },
  },
  {
    id: "413b6b83",
    topic: "Models",
    source: "huggingface.co",
    hours: 14,
    isPaper: true,
    thumb: "frames",
    title: {
      en: "LLaVA-OneVision-2.5: Towards Codec-Native Full-Frame-Rate Streaming Intelligence",
      vi: "LLaVA-OneVision-2.5 hướng tới trí tuệ streaming tốc độ khung hình đầy đủ",
    },
    summary: {
      en: "LLaVA-OneVision-2.5 is a 4B and 9B model family for offline and streaming video, supporting up to 30 fps through codec-based tokenization. OV2.5-9B beats Qwen3.5-9B on 22 of 23 offline video benchmarks.",
      vi: "LLaVA-OneVision-2.5 là model family 4B và 9B dành cho xử lý video ngoại tuyến và streaming, hỗ trợ tối đa 30 fps nhờ tokenization dựa trên codec. OV2.5-9B vượt Qwen3.5-9B ở 22 trong 23 benchmark video ngoại tuyến.",
    },
  },
  {
    id: "318062de",
    topic: "Research",
    source: "the-decoder.com",
    hours: 4,
    thumb: "meeting",
    title: {
      en: "AI agents still struggle to turn meeting videos into finished file edits, study shows",
      vi: "AI agent vẫn gặp khó khi chuyển video họp thành bản chỉnh sửa file",
    },
    summary: {
      en: "Alibaba researchers tested Omni-CoWork on agents that watch meeting videos and edit files as discussed. Even the best models failed almost every time, while humans completed most tasks, suggesting agents are not yet reliable for everyday office work.",
      vi: "Các nhà nghiên cứu Alibaba dùng Omni-CoWork để thử agent xem video họp rồi sửa file theo nội dung thảo luận. Ngay cả model tốt nhất cũng gần như luôn thất bại, trong khi con người hoàn thành phần lớn tác vụ, cho thấy agent chưa đủ tin cậy cho công việc văn phòng hằng ngày.",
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
    summary: {
      en: "Japan is drafting a roadmap to migrate government systems to quantum-resistant cryptography to protect against data leaks following AI-driven security warnings.",
      vi: "Nhật Bản đang soạn thảo lộ trình chuyển đổi các hệ thống chính phủ sang mật mã kháng lượng tử nhằm bảo vệ dữ liệu trước các cảnh báo bảo mật AI-driven.",
    },
  },
  {
    id: "67add4cb",
    topic: "Research",
    source: "huggingface.co",
    hours: 14,
    isPaper: true,
    thumb: "world",
    title: {
      en: "WorldVerse: Any Views To Compose, One World To Traverse",
      vi: "WorldVerse: Tổng hợp mọi góc nhìn thành một thế giới duy nhất để khám phá",
    },
    summary: {
      en: "WorldVerse is a video-diffusion world model that combines camera control, flexible view layouts and consistent cross-view synthesis. Its RankRoPE and 3D rendering guidance aim to smooth trajectories, preserve spatial memory on revisits and fill unseen or corrupted regions.",
      vi: "WorldVerse là một video-diffusion world model đa năng giúp hợp nhất việc kiểm soát camera chính xác và tổng hợp đa góc nhìn nhất quán.",
    },
  },
  {
    id: "1e12594f",
    topic: "Open Source",
    source: "arxiv.org",
    hours: 9,
    isPaper: true,
    title: {
      en: "PeerEval: An Open Toolkit and Leaderboard for Ranking LLMs by Peer Review",
      vi: "PeerEval: bộ công cụ mã nguồn mở và bảng xếp hạng LLMs bằng Peer review",
    },
    summary: {
      en: "PeerEval is an open toolkit and leaderboard that ranks LLMs using peer review. It uses PRD Peer Rank to aggregate verdicts and mitigate judge self-preference.",
      vi: "PeerEval là bộ công cụ và bảng xếp hạng công khai giúp xếp hạng LLMs qua Peer review. Hệ thống dùng PRD Peer Rank để trọng số hóa các giám khảo dựa trên kết quả đánh giá của chính họ.",
    },
  },
  {
    id: "27227c84",
    topic: "Models",
    source: "the-decoder.com",
    hours: 5,
    thumb: "lines",
    title: {
      en: "New text models aim to fool AI detectors into thinking a human wrote the text",
      vi: "Các mô hình văn bản mới nhằm đánh lừa bộ dò tìm AI",
    },
    summary: {
      en: "Slashy Labs and EcoGPT have released three new models designed to rewrite AI text to sound human or detect AI-generated content. Success rates remain unconfirmed.",
      vi: "Slashy Labs và EcoGPT đang thúc đẩy cuộc chạy đua viết lách bằng ba mô hình mới. Hai mô hình viết lại văn bản AI-generated để giống người viết, trong khi mô hình thứ ba cố gắng phát hiện chúng.",
    },
  },
  {
    id: "aabc998a",
    topic: "Models",
    source: "marketbrief.now",
    hours: 1,
    title: {
      en: "Ant Ling Releases Ling-3.3-flash Open-Weight Model With *560B* Parameters",
      vi: "Ant Ling ra mắt mô hình open-weight Ling-3.3-flash với *560B* tham số",
    },
    summary: {
      en: "Ant Ling released Ling-3.3-flash, a multimodal open-weight model with 560B parameters. It supports text, image, and video inputs with a 1M token context window.",
      vi: "Ant Ling phát hành Ling-3.3-flash, mô hình Mixture-of-Experts đa phương thức với 560B tham số và context window 1M token.",
    },
  },
  {
    id: "6c667c33",
    topic: "Open Source",
    source: "huggingface.co",
    hours: 14,
    isPaper: true,
    thumb: "frames",
    title: {
      en: "Omni-*Agent*: Harnessing Agents for Any Modality",
      vi: "Omni-*Agent*: Sử dụng agent cho mọi loại dữ liệu",
    },
    summary: {
      en: "Omni-Agent is an open-source agent harness that allows LLMs to perceive and reason over arbitrary modalities without training. It improves answer accuracy by 8.8 points on average.",
      vi: "Omni-Agent là một agent harness mã nguồn mở giúp LLM hiểu và suy luận trên mọi loại dữ liệu mà không cần huấn luyện. Hệ thống này giúp cải thiện độ chính xác của câu trả lời trung bình thêm 8,8 điểm.",
    },
  },
  {
    id: "6e570f0e",
    topic: "Research",
    source: "huggingface.co",
    hours: 14,
    isPaper: true,
    title: {
      en: "ReSink: Why Retaining Recurrent State Breaks Attention Sinks in Hybrid *LLM*",
      vi: "ReSink: Tại sao giữ trạng thái lặp lại làm hỏng attention sinks trong hybrid *LLM*",
    },
    summary: {
      en: "Retaining recurrent state in hybrid LLMs causes repetition loops during KV-cache eviction. ReSink is a training-free rule that fixes this with under 0.7% latency overhead.",
      vi: "Nghiên cứu cho thấy việc giữ trạng thái lặp lại trong hybrid LLM gây ra lỗi lặp từ nghiêm trọng. ReSink là giải pháp không cần huấn luyện giúp khắc phục lỗi này.",
    },
  },
];

/** The site's own words, in both of its languages. */
export const TEXT = {
  en: {
    today: "Today",
    weeks: "Weeks",
    calendar: "Calendar",
    search: "Search AI news...",
    searchShort: "Search",
    language: "Language",
    date: "Friday, December 25",
    inBrief: (count: number) =>
      `${count} ${count === 1 ? "story" : "stories"} in the brief`,
    previousDay: "Previous day",
    allTopics: "All topics",
    topics: "Topics",
    all: "All",
    papers: "Papers",
    ago: (hours: number) => `${hours}h ago`,
    more: "Show more",
    less: "Show less",
    total: "54 stories",
    shortcuts: "Shortcuts",
    updated: "Updated 4m ago",
    empty: "No stories in this sample.",
  },
  vi: {
    today: "Hôm nay",
    weeks: "Tuần",
    calendar: "Lịch",
    search: "Tìm kiếm...",
    searchShort: "Tìm kiếm",
    language: "Ngôn ngữ",
    date: "Thứ Sáu, 25 tháng 12",
    inBrief: (count: number) => `${count} tin trong bản tóm tắt`,
    previousDay: "Ngày trước",
    allTopics: "Mọi chủ đề",
    topics: "Chủ đề",
    all: "Tất cả",
    papers: "Bài báo",
    ago: (hours: number) => `${hours} giờ trước`,
    more: "Xem thêm",
    less: "Thu gọn",
    total: "54 tin",
    shortcuts: "Phím tắt",
    updated: "Cập nhật 4 phút trước",
    empty: "Không có tin nào trong mẫu này.",
  },
} satisfies Record<Lang, unknown>;
