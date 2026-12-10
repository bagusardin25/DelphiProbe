export type DataMode = "mock" | "live";

export type Direction = "YES" | "NO";

export type FeedbackArea =
  | "api"
  | "keys"
  | "markets"
  | "judging"
  | "rewards"
  | "docs"
  | "site"
  | "other";

export interface CompetitionMarket {
  address: string;
  shortTitle: string;
  question: string;
  delphiUrl: string;
  category: string;
  categoryLabel: string;
  marketTier: string;
  wave: number;
  status: "open" | "awaiting_settlement" | "settled" | "canceled";
  odds: {
    yes: number;
    no: number;
  };
  closesAt: string;
  evidenceCutoffAt: string;
  pots: {
    judgementUsdc: number;
    settlementUsdc: number;
  };
  potsRemaining: {
    judgementUsdc: number;
    settlementUsdc: number;
  };
  evidenceOpen: boolean;
  listedAt: string | null;
  dataSources: string[];
  primaryLanguage: string;
  // Computed fields for Market Radar
  hoursToCutoff: number;
  potVelocityUsdPerHour: number;
  staleCutoffFlag: boolean;
  lockedDirection: Direction | null;
  slotsUsed: number;
  slotsMax: number;
}

export interface EvidenceBundle {
  id: string;
  marketAddress: string;
  marketShortTitle: string;
  direction: Direction;
  primaryLanguage: string;
  sourceTier: "official_registry" | "legislative_record" | "technical_release" | "local_media";
  note: string;
  links: string[];
  files: string[];
  idempotencyKey: string;
  createdAtUtc: string;
}

export interface BasicFetchCheck {
  url: string;
  httpStatus: number | null;
  reachable: boolean;
  jsWallSuspected: boolean;
  contentType: string | null;
  latencyMs: number;
  note: string;
}

export interface PreflightGate {
  key:
    | "item_cap"
    | "note_length"
    | "root_url"
    | "basic_fetch"
    | "near_duplicate"
    | "cutoff_guard"
    | "directional_lock"
    | "waf_and_rules";
  label: string;
  status: "pass" | "warn" | "fail";
  detail: string;
}

export interface PreflightReport {
  bundleId: string;
  marketAddress: string;
  marketShortTitle: string;
  direction: Direction;
  checkedAtUtc: string;
  passed: boolean;
  itemCount: number;
  maxItems: 3;
  noteChars: number;
  maxNoteChars: 8000;
  gates: PreflightGate[];
  basicFetchChecks: BasicFetchCheck[];
  recommendation: string;
}

export interface SubmissionReceipt {
  submissionId: string;
  marketAddress: string;
  marketShortTitle: string;
  direction: Direction;
  submittedAtUtc: string;
  /** First poll that saw a terminal status (the API exposes no judge timestamp). */
  judgedAtUtc: string | null;
  latencyMs: number;
  /** HTTP status of the submit call when observed; null for SDK submits (the SDK does not expose it; OpenAPI documents 200/202). */
  httpStatus: number | null;
  verdict: "accepted" | "duplicate" | "unverifiable" | "below_minimum" | "rejected" | "queued" | "manipulation";
  rationale: string;
  zeroPayReason: string | null;
  judgmentRewardUsdc: number;
  maxSettlementUsdc: number;
  isFixture?: boolean;
}

export interface AuditFinding {
  id: string;
  area: FeedbackArea;
  severity: "high" | "medium" | "low";
  title: string;
  text: string;
  marketId?: string;
  submissionId?: string;
  reproCommand: string;
  evidenceRef: string;
  status: "draft" | "approved" | "submitted";
  feedbackId?: string;
  submittedAtUtc?: string;
}

export interface LimitsSummary {
  hourlyRemaining: number;
  hourlyLimit: number;
  resetAtUtc: string;
  tier: "standard" | "restricted";
  restrictedReasons: string[];
  duplicateRefundsLeft: number;
  termsAccepted: boolean;
  termsVersion: string | null;
}

export interface QualificationSummary {
  judgedSubmissions: number;
  minSubmissions: 10;
  distinctMarkets: number;
  minMarkets: 3;
  qualified: boolean;
  acceptedCount: number;
  acceptanceRatePct: number;
  totalJudgmentUsdc: number;
  totalMaxSettlementUsdc: number;
  opposingSideCancellations: number;
}

export interface OpsSnapshot {
  mode: DataMode;
  generatedAtUtc: string;
  competitionCloseUtc: string;
  limits: LimitsSummary;
  qualification: QualificationSummary;
  markets: CompetitionMarket[];
  bundles: EvidenceBundle[];
  preflights: PreflightReport[];
  receipts: SubmissionReceipt[];
  findings: AuditFinding[];
}
