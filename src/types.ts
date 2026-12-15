export interface Env {
  DB: D1Database;
  ASSETS: Fetcher;
  ENVIRONMENT: string; // "production" unless overridden by `npm run dev`
  PRIVATE_READ?: string; // "true": every page needs login (Small problems)
  SESSION_NAME?: string;
  DEV_EDITOR_EMAIL?: string; // local development only
  EDITOR_PASSWORD?: string; // secret: `npx wrangler secret put EDITOR_PASSWORD` (at least 16 characters)
  EDITOR_NAME?: string; // name recorded as the author in the history (default "admin")
  EDITORS?: string; // secret JSON object mapping nicknames to individual passwords
}

export const RESULT_TYPES = [
  "definition", "lemma", "proposition", "theorem", "corollary", "conjecture", "remark", "example", "motivation",
] as const;
export type ResultType = (typeof RESULT_TYPES)[number];

export const PROOF_STATUSES = ["ai_generated", "polishing", "polished"] as const;
export type ProofStatus = (typeof PROOF_STATUSES)[number];
export const STATUS_BADGES: Record<ProofStatus, string> = {
  ai_generated: "🤖 AI-generated",
  polishing: "🛠 Under polishing",
  polished: "✅ Polished",
};

export const GENERATORS = ["human", "claude", "gpt"] as const;
export type Generator = (typeof GENERATORS)[number];

export const REMARK_FIELDS = ["statement", "proof", "intro", "general"] as const;
export const REMARK_STATUSES = ["open", "done", "wontfix", "closed"] as const;
export type RemarkField = (typeof REMARK_FIELDS)[number];
export type RemarkStatus = (typeof REMARK_STATUSES)[number];
export const REMARK_STATUS_LABELS: Record<RemarkStatus, string> = {
  open: "Waiting for AI",
  done: "AI fixed — please review",
  wontfix: "AI suggests no change",
  closed: "Closed",
};

export interface RemarkMessage {
  id: number;
  author: "editor" | "ai";
  body: string;
  created_at: string;
  created_by: string | null;
}

export interface RemarkRow {
  id: number;
  target_tag: string;
  field: RemarkField;
  proof_id: number | null;
  quote: string;
  start_off: number | null;
  end_off: number | null;
  note: string;
  status: RemarkStatus;
  parked: 0 | 1;
  ai_reply: string | null;
  created_at: string;
  updated_at: string;
  created_by: string | null;
  updated_by: string | null;
}

export interface Remark extends RemarkRow {
  source: string;
  anchor_ok: boolean;
  messages: RemarkMessage[];
}

export interface RenderedRemark extends Remark {
  target_label: string;
  target_href: string;
  target_anchor: string;
  messages: (RemarkMessage & { body_html: string })[];
}

export const UNDERSTANDING_LEVELS = ["unclear", "partial", "clear"] as const;
export type UnderstandingLevel = (typeof UNDERSTANDING_LEVELS)[number];
export const UNDERSTANDING_LABELS: Record<UnderstandingLevel, string> = {
  unclear: "Not yet understood",
  partial: "Partly understood",
  clear: "Understood",
};

export type Role = "editor" | "reviewer" | "admin";
export interface User {
  email: string;
  role: Role;
}

export interface PartRow {
  id: number;
  tag: string;
  title: string;
  short_title: string;
  description: string;
  intro_tex: string;
  intro_html_cache: string | null;
  position: number;
  revision: number;
  created_at: string;
  updated_at: string;
  updated_by: string | null;
}

export interface SectionRow {
  id: number;
  tag: string;
  parent_id: number | null;
  kind: "chapter" | "section";
  appendix: number;
  part_id: number | null;
  title: string;
  intro_tex: string;
  intro_html_cache: string | null;
  position: number;
  revision: number;
  updated_at: string;
  updated_by: string | null;
}

export interface ResultRow {
  id: number;
  tag: string;
  type: ResultType;
  title: string;
  statement_tex: string;
  statement_html_cache: string | null;
  section_id: number;
  position: number;
  visibility: "published" | "draft";
  state: "active" | "retired";
  listed: number; // 1 = numbered and listed in its section; 0 = reachable only through links
  understanding: UnderstandingLevel;
  replaced_by_id: number | null;
  revision: number;
  updated_at: string;
  updated_by: string | null;
}

export interface ProofRow {
  id: number;
  result_id: number;
  position: number;
  body_tex: string;
  body_html_cache: string | null;
  status: ProofStatus;
  understanding: UnderstandingLevel;
  generated_by: Generator;
  generator_detail: string | null;
  reviewed_by: string | null;
  review_notes: string | null;
  visibility: "published" | "draft";
  revision: number;
  updated_at: string;
}
