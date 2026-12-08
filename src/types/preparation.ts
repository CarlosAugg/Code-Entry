import type { TrackId } from "./curriculum";

export type PrepStudyStatus = "not_started" | "in_progress" | "studied" | "review";

export type CurriculumContentTier = "core" | "deepening";

export interface PreparationSubtopic {
  id: string;
  label: string;
  tier?: CurriculumContentTier;
  note?: string;
}

export interface PreparationPortEntry {
  id: string;
  port: string;
  service: string;
}

export interface PreparationSubject {
  id: string;
  code: string;
  title: string;
  subtopics: PreparationSubtopic[];
  portTable?: PreparationPortEntry[];
}

export interface PreparationBlock {
  id: string;
  number: number;
  code: string;
  title: string;
  partId: string;
  partTitle: string;
  siacCompetencyIds: string[];
  relatedTrackIds?: TrackId[];
  hasLabSupport?: boolean;
  deepeningTopicsNote?: string;
  subjects: PreparationSubject[];
}

export interface PreparationPart {
  id: string;
  code: string;
  title: string;
  blockIds: string[];
}

export interface SiacCompetencyMapping {
  id: string;
  title: string;
  blockNumbers: number[];
  blockIds: string[];
  mappingNote: string;
}

export interface BlockStudyDimension {
  id: string;
  order: number;
  title: string;
  description: string;
}

export interface CurriculumReference {
  id: string;
  title: string;
  url: string;
}

export interface PreparationCourse {
  id: string;
  examId: string;
  title: string;
  shortTitle: string;
  description: string;
  status: "active" | "coming-soon";
  accentColor: string;
  accentSecondary: string;
  accentSoft: string;
  accentBorder: string;
  matrixVersion: string;
  siacDisclaimer: string;
  coverageDisclaimer: string;
  heroHeadline?: string;
  heroSubheadline?: string;
  competencySystemLabel?: string;
  orbitalBadges?: string[];
  parts: PreparationPart[];
  blocks: PreparationBlock[];
  siacCompetencies: SiacCompetencyMapping[];
  studyDimensions: BlockStudyDimension[];
  references: CurriculumReference[];
}

export interface PreparationExam {
  id: string;
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  category: "Prova Nacional" | "Certificação" | "Concurso / Vestibular";
  accentColor: string;
  accentSecondary: string;
  accentSoft: string;
  accentBorder: string;
  status: "active" | "planned";
  courses: PreparationCourse[];
}

/* --------------------------------------------------------------------------
 * ESTRUTURA COLABORATIVA (Criação · Publicação · Distribuição)
 * -------------------------------------------------------------------------- */

export type StudyMaterialKind =
  | "flashcard-deck"
  | "question-bank"
  | "summary"
  | "simulado"
  | "collection";

export type MaterialVisibility = "private" | "shared" | "public";

export type MaterialOrigin =
  | "code-entry"
  | "user-authorial"
  | "community-shared"
  | "adapted-reference";

export type MaterialLicense =
  | "CC-BY-4.0"
  | "CC-BY-SA-4.0"
  | "CC0-1.0"
  | "MIT"
  | "ALL-RIGHTS-RESERVED";

export type MaterialDifficulty = "Básico" | "Intermediário" | "Avançado";

export type MaterialModerationStatus = "clean" | "pending_review" | "reported";

export interface MaterialAuthor {
  id: string;
  name: string;
  role: "student" | "instructor" | "code-entry";
}

export interface MaterialVersionEntry {
  version: number;
  updatedAt: string;
  summary: string;
  authorName: string;
}

export interface MaterialReport {
  id: string;
  reason:
    | "incorrect-content"
    | "copyright-concern"
    | "off-topic"
    | "inappropriate";
  details: string;
  createdAt: string;
}

export interface FlashcardItem {
  id: string;
  front: string;
  back: string;
  hint?: string;
  subtopicId?: string;
}

export interface QuestionItem {
  id: string;
  stem: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  difficulty: MaterialDifficulty;
  subtopicId?: string;
  sourceNote?: string;
}

export interface SummaryPayload {
  markdown: string;
  keyTakeaways: string[];
  studyDimensionId?: string;
}

export interface SimuladoConfigPayload {
  blockIds: string[];
  questionBankIds: string[];
  questionCount: number;
  durationMinutes: number;
}

export interface CollectionPayload {
  itemIds: string[];
  goalNote: string;
}

export type MaterialPayload =
  | { kind: "flashcard-deck"; cards: FlashcardItem[] }
  | { kind: "question-bank"; questions: QuestionItem[] }
  | { kind: "summary"; summary: SummaryPayload }
  | { kind: "simulado"; simulado: SimuladoConfigPayload }
  | { kind: "collection"; collection: CollectionPayload };

export interface MaterialImportMeta {
  sourcePackId?: string;
  sourcePackTitle?: string;
  sourceMaterialId: string;
  sourceVersion: number;
  contentFingerprint: string;
  importedAt: string;
}

export interface StudyMaterialRecord {
  id: string;
  kind: StudyMaterialKind;
  title: string;
  description: string;
  examId: string;
  courseId: string;
  blockId?: string;
  subjectId?: string;
  subtopicId?: string;
  category: string;
  difficulty: MaterialDifficulty;
  tags: string[];
  author: MaterialAuthor;
  origin: MaterialOrigin;
  visibility: MaterialVisibility;
  license: MaterialLicense;
  provenanceNote: string;
  rightsConfirmed: boolean;
  version: number;
  versionHistory: MaterialVersionEntry[];
  moderationStatus: MaterialModerationStatus;
  reports: MaterialReport[];
  verifiedByCurator: boolean;
  importMeta?: MaterialImportMeta;
  createdAt: string;
  updatedAt: string;
  payload: MaterialPayload;
}

/* --------------------------------------------------------------------------
 * COMPARTILHAMENTO OFFLINE POR ARQUIVO (.ceprep.json v2 + v1 legado)
 * -------------------------------------------------------------------------- */

export type PrepImportConflictStrategy = "skip" | "update" | "duplicate";

export interface PortablePrepPack {
  format: "code-entry-prep-pack";
  schemaVersion: 2;
  packId: string;
  title: string;
  description: string;
  examId: string;
  courseId: string;
  author: MaterialAuthor;
  license: MaterialLicense;
  provenanceNote: string;
  isOfficialMaterial: boolean;
  createdAt: string;
  exportedAt: string;
  sourceFormatVersion: 1 | 2;
  cardSvg?: string;
  cardImage?: string;
  materials: StudyMaterialRecord[];
}

export type PrepImportMatchStatus =
  | "new"
  | "duplicate_identical"
  | "duplicate_updated";

export interface PrepPackPreviewItem {
  sourceMaterial: StudyMaterialRecord;
  matchStatus: PrepImportMatchStatus;
  matchedLocalId?: string;
  matchedLocalTitle?: string;
  matchedLocalVersion?: number;
}

export interface PrepPackImportAnalysis {
  pack: PortablePrepPack;
  items: PrepPackPreviewItem[];
  counts: {
    total: number;
    newCount: number;
    identicalCount: number;
    updatedCount: number;
  };
}

export interface PrepPackImportResult {
  createdCount: number;
  updatedCount: number;
  skippedCount: number;
  createdIds: string[];
  updatedIds: string[];
  skippedTitles: string[];
  totalProcessed: number;
}

/* --------------------------------------------------------------------------
 * PROGRESSO, REVISÃO DE ERROS & COBERTURA TÉCNICA (SQLite v8)
 * -------------------------------------------------------------------------- */

export interface PrepSubtopicProgressEntry {
  subtopicId: string;
  examId: string;
  courseId: string;
  blockId: string;
  subjectId: string;
  status: PrepStudyStatus;
  updatedAt: string;
}

export type PrepAttemptKind = "flashcard" | "question" | "simulado" | "review";

export interface PrepAttemptRecord {
  id: string;
  examId: string;
  courseId: string;
  blockId?: string;
  materialId?: string;
  kind: PrepAttemptKind;
  title: string;
  totalItems: number;
  answeredItems?: number;
  blankItems?: number;
  correctItems: number;
  scorePercent: number;
  durationSec: number;
  breakdownByBlock?: Record<string, { total: number; correct: number }>;
  unclassifiedTotal?: number;
  unclassifiedCorrect?: number;
  createdAt: string;
}

export interface PrepMistakeInput {
  examId: string;
  courseId: string;
  materialId: string;
  materialTitle: string;
  materialOrigin: MaterialOrigin;
  materialAuthorName: string;
  questionId: string;
  stem: string;
  options: string[];
  correctIndex: number;
  lastChosenIndex: number;
  explanation: string;
  difficulty: MaterialDifficulty;
  blockId?: string;
  subjectId?: string;
  subtopicId?: string;
  topicLabel: string;
  sourceNote?: string;
}

export interface PrepMistakeRecord extends PrepMistakeInput {
  id: string;
  wrongCount: number;
  reviewAttemptsCount: number;
  reviewCorrectCount: number;
  lastOutcome: "wrong" | "correct";
  firstWrongAt: string;
  lastWrongAt: string;
  lastReviewedAt?: string;
  updatedAt: string;
}

export type PrepExamDateStatus =
  | { status: "unset" }
  | { status: "today"; isoDate: string; formattedDate: string; label: string }
  | { status: "upcoming"; isoDate: string; formattedDate: string; daysRemaining: number; label: string }
  | { status: "past"; isoDate: string; formattedDate: string; daysElapsed: number; label: string };

export interface PrepCompetencyCoverage {
  id: string;
  title: string;
  mappingNote: string;
  answered: number;
  correct: number;
  accuracyPercent: number | null;
  pendingMistakes: number;
  studiedSubtopics: number;
  totalSubtopics: number;
  studyPercent: number;
}

export interface PrepTechnicalCoverageSummary {
  totalAnswered: number;
  totalCorrect: number;
  totalBlank: number;
  overallAccuracyPercent: number | null;
  unclassifiedAnswered: number;
  unclassifiedCorrect: number;
  practiceSessionsCount: number;
  flashcardSessionsCount: number;
  reviewSessionsCount: number;
  pendingMistakesCount: number;
  matrixStudiedSubtopics: number;
  matrixTotalSubtopics: number;
  matrixStudyPercent: number;
  competencies: PrepCompetencyCoverage[];
  focusCompetency: PrepCompetencyCoverage | null;
}

export interface PrepCourseProgressSummary {
  totalBlocks: number;
  completedBlocks: number;
  inProgressBlocks: number;
  totalSubtopics: number;
  studiedSubtopics: number;
  inProgressSubtopics: number;
  reviewSubtopics: number;
  pendingSubtopics: number;
  percent: number;
}

export interface PrepBlockProgressSummary {
  blockId: string;
  totalSubtopics: number;
  studied: number;
  inProgress: number;
  review: number;
  pending: number;
  percent: number;
  status: PrepStudyStatus;
}
