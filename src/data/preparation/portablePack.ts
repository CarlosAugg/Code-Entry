import { SAEP_REDES_COURSE } from "./saepRedesMatrix";
import type {
  FlashcardItem,
  MaterialDifficulty,
  MaterialLicense,
  MaterialOrigin,
  PortablePrepPack,
  PrepImportConflictStrategy,
  PrepPackImportAnalysis,
  PrepPackImportResult,
  PrepPackPreviewItem,
  QuestionItem,
  StudyMaterialKind,
  StudyMaterialRecord,
} from "../../types/preparation";

export const PREP_PACK_FORMAT = "code-entry-prep-pack" as const;
export const PREP_PACK_SCHEMA_VERSION = 2 as const;
export const LEGACY_MATERIAL_FORMAT = "code-entry-prep-material" as const;
export const SAMPLE_SAEP_PACK_FILENAME = "saep-redes-essencial-v1.ceprep.json";
export const MAX_PREP_PACK_BYTES = 5 * 1024 * 1024;
export const MAX_PACK_MATERIALS = 200;
const MAX_CARD_SVG_CHARS = 32_768;
const MAX_CARD_IMAGE_CHARS = 524_288;

const UNSAFE_SVG_PATTERN =
  /<\s*(script|foreignObject|iframe|object|embed|link|meta)\b|\bon[a-z]+\s*=|javascript:|vbscript:|data:text\/html|(href|xlink:href|src)\s*=\s*["']\s*https?:/i;

export function sanitizePackCardSvg(raw: unknown): string | undefined {
  if (typeof raw !== "string") return undefined;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > MAX_CARD_SVG_CHARS) return undefined;
  if (!/^<svg[\s>]/i.test(trimmed) || !/<\/svg>\s*$/i.test(trimmed)) return undefined;
  if (UNSAFE_SVG_PATTERN.test(trimmed)) return undefined;
  return trimmed;
}

export function sanitizePackCardImage(raw: unknown): string | undefined {
  if (typeof raw !== "string") return undefined;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > MAX_CARD_IMAGE_CHARS) return undefined;
  if (/^data:image\/(png|jpeg|jpg|webp|gif|avif);base64,[a-z0-9+/=\s]+$/i.test(trimmed)) {
    return trimmed;
  }
  const svgBase64 = /^data:image\/svg\+xml;base64,([a-z0-9+/=\s]+)$/i.exec(trimmed);
  if (svgBase64) {
    try {
      const decoded = atob(svgBase64[1].replace(/\s+/g, ""));
      if (UNSAFE_SVG_PATTERN.test(decoded)) return undefined;
      return trimmed;
    } catch {
      return undefined;
    }
  }
  return undefined;
}

const VALID_KINDS: Set<StudyMaterialKind> = new Set([
  "flashcard-deck",
  "question-bank",
  "summary",
  "simulado",
  "collection",
]);

const VALID_LICENSES: Set<MaterialLicense> = new Set([
  "CC-BY-4.0",
  "CC-BY-SA-4.0",
  "CC0-1.0",
  "MIT",
  "ALL-RIGHTS-RESERVED",
]);

const VALID_DIFFICULTIES: Set<MaterialDifficulty> = new Set([
  "Básico",
  "Intermediário",
  "Avançado",
]);

function fnv1aHex(input: string, seed = 0x811c9dc5): string {
  let h1 = seed >>> 0;
  let h2 = (seed ^ 0x9e3779b9) >>> 0;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 0x01000193) >>> 0;
    h2 ^= (ch + i) & 0xffff;
    h2 = Math.imul(h2, 0x85ebca6b) >>> 0;
  }
  return h1.toString(16).padStart(8, "0") + h2.toString(16).padStart(8, "0");
}

function stableSortValue(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(stableSortValue);
  }
  if (value && typeof value === "object") {
    const obj = value as Record<string, unknown>;
    const sorted: Record<string, unknown> = {};
    for (const key of Object.keys(obj).sort()) {
      sorted[key] = stableSortValue(obj[key]);
    }
    return sorted;
  }
  return value;
}

export function computeMaterialFingerprint(
  material: Pick<
    StudyMaterialRecord,
    "kind" | "examId" | "courseId" | "blockId" | "subjectId" | "title" | "payload"
  >
): string {
  const canonical = stableSortValue({
    kind: material.kind,
    examId: material.examId,
    courseId: material.courseId,
    blockId: material.blockId || "",
    subjectId: material.subjectId || "",
    title: material.title.trim().toLowerCase(),
    payload: material.payload,
  });
  return fnv1aHex(JSON.stringify(canonical));
}

function validateCourseCurriculumLinks(
  examId: string,
  courseId: string,
  blockId?: string,
  subjectId?: string
): string | null {
  if (examId !== "saep" || courseId !== "redes") return null;
  if (!blockId) return null;
  const blk = SAEP_REDES_COURSE.blocks.find(b => b.id === blockId);
  if (!blk) {
    return `Bloco curricular desconhecido na matriz SAEP: "${blockId}".`;
  }
  if (subjectId && !blk.subjects.some(s => s.id === subjectId)) {
    return `Assunto "${subjectId}" não pertence ao bloco "${blockId}".`;
  }
  return null;
}

function normalizeAndValidateMaterial(
  raw: unknown,
  index: number,
  options: {
    isLegacyV1: boolean;
    packAuthorName?: string;
    packLicense?: MaterialLicense;
    packProvenance?: string;
    packId?: string;
    packTitle?: string;
    fallbackAuthorName: string;
    now: string;
  }
): StudyMaterialRecord {
  if (!raw || typeof raw !== "object") {
    throw new Error(`Material #${index + 1} no pacote não é um objeto válido.`);
  }
  const cand = raw as Record<string, unknown>;
  const rawTitle = typeof cand.title === "string" ? cand.title.trim() : "";
  if (!rawTitle) {
    throw new Error(`Material #${index + 1} está sem título obrigatório.`);
  }

  const rawPayload = cand.payload as Record<string, unknown> | undefined;
  if (!rawPayload || typeof rawPayload !== "object" || typeof rawPayload.kind !== "string") {
    throw new Error(`Material "${rawTitle}" não possui payload válido.`);
  }

  const kind = (typeof cand.kind === "string" ? cand.kind : rawPayload.kind) as StudyMaterialKind;
  if (!VALID_KINDS.has(kind) || rawPayload.kind !== kind) {
    throw new Error(`Material "${rawTitle}" possui tipo não suportado ("${String(cand.kind)}").`);
  }

  const examId = typeof cand.examId === "string" && cand.examId.trim() ? cand.examId.trim() : "saep";
  const courseId =
    typeof cand.courseId === "string" && cand.courseId.trim() ? cand.courseId.trim() : "redes";
  const blockId =
    typeof cand.blockId === "string" && cand.blockId.trim() ? cand.blockId.trim() : undefined;
  const subjectId =
    typeof cand.subjectId === "string" && cand.subjectId.trim() ? cand.subjectId.trim() : undefined;
  const subtopicId =
    typeof cand.subtopicId === "string" && cand.subtopicId.trim()
      ? cand.subtopicId.trim()
      : undefined;

  const curriculumError = validateCourseCurriculumLinks(examId, courseId, blockId, subjectId);
  if (curriculumError) {
    throw new Error(`Material "${rawTitle}": ${curriculumError}`);
  }

  const rawAuthor = cand.author as Record<string, unknown> | undefined;
  const authorName =
    rawAuthor && typeof rawAuthor.name === "string" && rawAuthor.name.trim()
      ? rawAuthor.name.trim().slice(0, 80)
      : options.packAuthorName || (options.isLegacyV1 ? options.fallbackAuthorName || "Importado" : "");

  if (!authorName) {
    throw new Error(`Material "${rawTitle}" deve informar autoria válida.`);
  }

  const licenseCandidate = cand.license ?? options.packLicense;
  const license: MaterialLicense =
    typeof licenseCandidate === "string" && VALID_LICENSES.has(licenseCandidate as MaterialLicense)
      ? (licenseCandidate as MaterialLicense)
      : options.isLegacyV1
      ? "CC-BY-4.0"
      : (() => {
          throw new Error(`Material "${rawTitle}" informa licença desconhecida ou ausente.`);
        })();

  const provenanceNote =
    typeof cand.provenanceNote === "string" && cand.provenanceNote.trim()
      ? cand.provenanceNote.trim().slice(0, 400)
      : options.packProvenance || "Importado localmente via arquivo do estudante.";

  // Validação rigorosa do payload por tipo
  let normalizedPayload: StudyMaterialRecord["payload"];

  if (kind === "flashcard-deck") {
    const rawCards = Array.isArray(rawPayload.cards) ? rawPayload.cards : [];
    const cards: FlashcardItem[] = rawCards
      .filter((c): c is Record<string, unknown> => Boolean(c && typeof c === "object"))
      .map((c, cIdx) => ({
        id:
          typeof c.id === "string" && c.id.trim()
            ? c.id.trim()
            : `fc-${index}-${cIdx}-${Math.random().toString(36).slice(2, 5)}`,
        front: typeof c.front === "string" ? c.front.trim() : "",
        back: typeof c.back === "string" ? c.back.trim() : "",
        hint: typeof c.hint === "string" && c.hint.trim() ? c.hint.trim() : undefined,
        subtopicId:
          typeof c.subtopicId === "string" && c.subtopicId.trim() ? c.subtopicId.trim() : undefined,
      }))
      .filter(c => c.front && c.back);
    if (cards.length === 0) {
      throw new Error(`Baralho "${rawTitle}" não contém cartões válidos (Frente e Verso).`);
    }
    normalizedPayload = { kind: "flashcard-deck", cards };
  } else if (kind === "question-bank") {
    const rawQuestions = Array.isArray(rawPayload.questions) ? rawPayload.questions : [];
    if (rawQuestions.length === 0) {
      throw new Error(`Banco de questões "${rawTitle}" não contém questões.`);
    }
    const questions: QuestionItem[] = rawQuestions.map((qRaw, qIdx) => {
      if (!qRaw || typeof qRaw !== "object") {
        throw new Error(`Questão ${qIdx + 1} de "${rawTitle}" é inválida.`);
      }
      const q = qRaw as Record<string, unknown>;
      const stem = typeof q.stem === "string" ? q.stem.trim() : "";
      if (!stem) {
        throw new Error(`Questão ${qIdx + 1} de "${rawTitle}" está sem enunciado.`);
      }
      const rawOpts = Array.isArray(q.options) ? q.options : [];
      const compactOpts: string[] = [];
      const idxMap: number[] = [];
      rawOpts.forEach((opt, oIdx) => {
        if (typeof opt === "string" && opt.trim()) {
          idxMap.push(oIdx);
          compactOpts.push(opt.trim());
        }
      });
      if (compactOpts.length < 2) {
        throw new Error(
          `Questão ${qIdx + 1} de "${rawTitle}" precisa de pelo menos 2 alternativas válidas.`
        );
      }
      const rawCorrect = Number(q.correctIndex);
      if (
        !Number.isInteger(rawCorrect) ||
        rawCorrect < 0 ||
        rawCorrect >= rawOpts.length ||
        !idxMap.includes(rawCorrect)
      ) {
        throw new Error(`Questão ${qIdx + 1} de "${rawTitle}" possui gabarito inválido.`);
      }
      const diff =
        typeof q.difficulty === "string" &&
        VALID_DIFFICULTIES.has(q.difficulty as MaterialDifficulty)
          ? (q.difficulty as MaterialDifficulty)
          : "Intermediário";

      return {
        id:
          typeof q.id === "string" && q.id.trim()
            ? q.id.trim()
            : `q-${index}-${qIdx}-${Math.random().toString(36).slice(2, 5)}`,
        stem,
        options: compactOpts,
        correctIndex: idxMap.indexOf(rawCorrect),
        explanation: typeof q.explanation === "string" ? q.explanation.trim() : "",
        difficulty: diff,
        subtopicId:
          typeof q.subtopicId === "string" && q.subtopicId.trim() ? q.subtopicId.trim() : undefined,
        sourceNote:
          typeof q.sourceNote === "string" && q.sourceNote.trim() ? q.sourceNote.trim() : undefined,
      };
    });
    normalizedPayload = { kind: "question-bank", questions };
  } else if (kind === "summary") {
    const rawSum = rawPayload.summary as Record<string, unknown> | undefined;
    const markdown = rawSum && typeof rawSum.markdown === "string" ? rawSum.markdown.trim() : "";
    if (!markdown) {
      throw new Error(`Resumo "${rawTitle}" não possui conteúdo textual.`);
    }
    const keyTakeaways =
      rawSum && Array.isArray(rawSum.keyTakeaways)
        ? rawSum.keyTakeaways
            .filter((t): t is string => typeof t === "string" && Boolean(t.trim()))
            .map(t => t.trim())
        : [];
    normalizedPayload = {
      kind: "summary",
      summary: {
        markdown,
        keyTakeaways,
        studyDimensionId:
          rawSum && typeof rawSum.studyDimensionId === "string" && rawSum.studyDimensionId.trim()
            ? rawSum.studyDimensionId.trim()
            : undefined,
      },
    };
  } else if (kind === "simulado") {
    const rawSim = rawPayload.simulado as Record<string, unknown> | undefined;
    if (!rawSim || typeof rawSim !== "object") {
      throw new Error(`Simulado "${rawTitle}" não possui configuração válida.`);
    }
    const questionCount = Math.max(1, Math.round(Number(rawSim.questionCount) || 0));
    const durationMinutes = Math.max(1, Math.round(Number(rawSim.durationMinutes) || 0));
    const blockIds = Array.isArray(rawSim.blockIds)
      ? rawSim.blockIds.filter((x): x is string => typeof x === "string" && Boolean(x.trim()))
      : [];
    const questionBankIds = Array.isArray(rawSim.questionBankIds)
      ? rawSim.questionBankIds.filter((x): x is string => typeof x === "string" && Boolean(x.trim()))
      : [];
    if (questionBankIds.length === 0) {
      throw new Error(`Simulado "${rawTitle}" não referencia nenhum banco de questões.`);
    }
    normalizedPayload = {
      kind: "simulado",
      simulado: { blockIds, questionBankIds, questionCount, durationMinutes },
    };
  } else {
    const rawCol = rawPayload.collection as Record<string, unknown> | undefined;
    const itemIds =
      rawCol && Array.isArray(rawCol.itemIds)
        ? rawCol.itemIds.filter((x): x is string => typeof x === "string" && Boolean(x.trim()))
        : [];
    if (itemIds.length === 0) {
      throw new Error(`Coleção "${rawTitle}" não referencia nenhum item.`);
    }
    normalizedPayload = {
      kind: "collection",
      collection: {
        itemIds,
        goalNote:
          rawCol && typeof rawCol.goalNote === "string" ? rawCol.goalNote.trim() : "",
      },
    };
  }

  const sourceMaterialId =
    typeof cand.id === "string" && cand.id.trim()
      ? cand.id.trim()
      : `imported-${index}-${fnv1aHex(rawTitle + kind).slice(0, 8)}`;

  const sourceVersion =
    typeof cand.version === "number" && Number.isFinite(cand.version) && cand.version >= 1
      ? Math.round(cand.version)
      : 1;

  const targetBlock =
    examId === "saep" && courseId === "redes" && blockId
      ? SAEP_REDES_COURSE.blocks.find(b => b.id === blockId)
      : undefined;

  const difficulty: MaterialDifficulty =
    typeof cand.difficulty === "string" &&
    VALID_DIFFICULTIES.has(cand.difficulty as MaterialDifficulty)
      ? (cand.difficulty as MaterialDifficulty)
      : "Intermediário";

  // Garantia de segurança offline: pacotes externos nunca forjam "code-entry", "public" ou curadoria oficial.
  const clampedOrigin: MaterialOrigin =
    cand.origin === "adapted-reference" ? "adapted-reference" : "community-shared";

  const versionHistory = Array.isArray(cand.versionHistory) && cand.versionHistory.length > 0
    ? cand.versionHistory
        .filter((v): v is Record<string, unknown> => Boolean(v && typeof v === "object"))
        .map((v, vIdx) => ({
          version: Number(v.version) >= 1 ? Math.round(Number(v.version)) : vIdx + 1,
          updatedAt: typeof v.updatedAt === "string" && v.updatedAt ? v.updatedAt : options.now,
          summary:
            typeof v.summary === "string" && v.summary.trim()
              ? v.summary.trim()
              : "Revisão do arquivo importado",
          authorName:
            typeof v.authorName === "string" && v.authorName.trim()
              ? v.authorName.trim()
              : authorName,
        }))
    : [
        {
          version: sourceVersion,
          updatedAt: options.now,
          summary: "Importado localmente a partir de arquivo portátil",
          authorName,
        },
      ];

  const record: StudyMaterialRecord = {
    id: sourceMaterialId,
    kind,
    title: rawTitle.slice(0, 120),
    description: typeof cand.description === "string" ? cand.description.trim() : "",
    examId,
    courseId,
    blockId,
    subjectId,
    subtopicId,
    category:
      typeof cand.category === "string" && cand.category.trim()
        ? cand.category.trim()
        : targetBlock
        ? `Bloco ${targetBlock.code} — ${targetBlock.title}`
        : "SAEP · Redes de Computadores",
    difficulty,
    tags: Array.isArray(cand.tags)
      ? cand.tags.filter((t): t is string => typeof t === "string" && Boolean(t.trim()))
      : [],
    author: {
      id:
        rawAuthor && typeof rawAuthor.id === "string" && rawAuthor.id.trim()
          ? rawAuthor.id.trim()
          : `author-${fnv1aHex(authorName).slice(0, 8)}`,
      name: authorName,
      role: rawAuthor?.role === "instructor" ? "instructor" : "student",
    },
    origin: clampedOrigin,
    visibility: "private",
    license,
    provenanceNote,
    rightsConfirmed: Boolean(cand.rightsConfirmed ?? true),
    version: sourceVersion,
    versionHistory,
    moderationStatus: "clean",
    reports: [],
    verifiedByCurator: false,
    createdAt:
      typeof cand.createdAt === "string" && cand.createdAt.trim() ? cand.createdAt : options.now,
    updatedAt: options.now,
    payload: normalizedPayload,
  };

  const fingerprint = computeMaterialFingerprint(record);
  record.importMeta = {
    sourcePackId: options.packId,
    sourcePackTitle: options.packTitle,
    sourceMaterialId,
    sourceVersion,
    contentFingerprint: fingerprint,
    importedAt: options.now,
  };

  return record;
}

export function parsePrepPackJson(
  rawJson: string,
  fallbackAuthorName = "Estudante"
): PortablePrepPack {
  if (typeof rawJson !== "string" || !rawJson.trim()) {
    throw new Error("O arquivo selecionado está vazio.");
  }
  if (rawJson.length > MAX_PREP_PACK_BYTES) {
    throw new Error("Arquivo excede o limite de 5 MB para pacotes locais.");
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    throw new Error("Não foi possível ler o arquivo JSON (sintaxe inválida).");
  }

  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("Estrutura inválida: esperado objeto JSON de pacote de estudos.");
  }

  const obj = parsed as Record<string, unknown>;
  const now = new Date().toISOString();

  // Pacote v2 (multimaterial)
  if (obj.format === PREP_PACK_FORMAT) {
    if (obj.schemaVersion !== PREP_PACK_SCHEMA_VERSION) {
      throw new Error(
        `Versão de pacote incompatível (${String(obj.schemaVersion)}). Esta instalação suporta até a versão ${PREP_PACK_SCHEMA_VERSION}.`
      );
    }

    const packTitle = typeof obj.title === "string" ? obj.title.trim() : "";
    if (!packTitle) {
      throw new Error("Pacote inválido: campo obrigatório 'title' ausente.");
    }

    const rawMaterials = Array.isArray(obj.materials) ? obj.materials : null;
    if (!rawMaterials || rawMaterials.length === 0) {
      throw new Error("O pacote não contém nenhum material em 'materials'.");
    }
    if (rawMaterials.length > MAX_PACK_MATERIALS) {
      throw new Error(`Pacote excede o máximo de ${MAX_PACK_MATERIALS} materiais por arquivo.`);
    }

    const rawPackAuthor = obj.author as Record<string, unknown> | undefined;
    const packAuthorName =
      rawPackAuthor && typeof rawPackAuthor.name === "string" && rawPackAuthor.name.trim()
        ? rawPackAuthor.name.trim().slice(0, 80)
        : "";
    if (!packAuthorName) {
      throw new Error("Pacote inválido: o campo 'author.name' é obrigatório.");
    }

    const packLicense =
      typeof obj.license === "string" && VALID_LICENSES.has(obj.license as MaterialLicense)
        ? (obj.license as MaterialLicense)
        : (() => {
            throw new Error("Pacote inválido: licença ausente ou não suportada.");
          })();

    const packProvenance =
      typeof obj.provenanceNote === "string" && obj.provenanceNote.trim()
        ? obj.provenanceNote.trim().slice(0, 400)
        : "";
    if (!packProvenance) {
      throw new Error("Pacote inválido: informe a procedência em 'provenanceNote'.");
    }

    const packId =
      typeof obj.packId === "string" && obj.packId.trim()
        ? obj.packId.trim()
        : `pack-${fnv1aHex(packTitle + packAuthorName).slice(0, 10)}`;

    const examId = typeof obj.examId === "string" && obj.examId.trim() ? obj.examId.trim() : "saep";
    const courseId =
      typeof obj.courseId === "string" && obj.courseId.trim() ? obj.courseId.trim() : "redes";

    const cardSvg =
      sanitizePackCardSvg(obj.cardSvg) ?? sanitizePackCardSvg(obj.cardVisual);
    const cardImage =
      sanitizePackCardImage(obj.cardImage) ?? sanitizePackCardImage(obj.cardVisual);

    const normalizedMaterials = rawMaterials.map((item, idx) =>
      normalizeAndValidateMaterial(item, idx, {
        isLegacyV1: false,
        packAuthorName,
        packLicense,
        packProvenance,
        packId,
        packTitle,
        fallbackAuthorName,
        now,
      })
    );

    return {
      format: PREP_PACK_FORMAT,
      schemaVersion: PREP_PACK_SCHEMA_VERSION,
      packId,
      title: packTitle,
      description: typeof obj.description === "string" ? obj.description.trim() : "",
      examId,
      courseId,
      author: {
        id:
          rawPackAuthor && typeof rawPackAuthor.id === "string" && rawPackAuthor.id.trim()
            ? rawPackAuthor.id.trim()
            : `author-${fnv1aHex(packAuthorName).slice(0, 8)}`,
        name: packAuthorName,
        role: rawPackAuthor?.role === "instructor" ? "instructor" : "student",
      },
      license: packLicense,
      provenanceNote: packProvenance,
      isOfficialMaterial: false,
      createdAt: typeof obj.createdAt === "string" && obj.createdAt ? obj.createdAt : now,
      exportedAt: typeof obj.exportedAt === "string" && obj.exportedAt ? obj.exportedAt : now,
      sourceFormatVersion: 2,
      ...(cardSvg ? { cardSvg } : {}),
      ...(cardImage ? { cardImage } : {}),
      materials: normalizedMaterials,
    };
  }

  // Formato legado v1 (material único)
  if (obj.format === LEGACY_MATERIAL_FORMAT) {
    if (obj.schemaVersion !== 1 && obj.schemaVersion !== undefined) {
      throw new Error(
        `Versão legada incompatível (${String(obj.schemaVersion)}) para material único.`
      );
    }
    if (!obj.material || typeof obj.material !== "object") {
      throw new Error("Arquivo v1 inválido: propriedade 'material' ausente.");
    }
    const single = normalizeAndValidateMaterial(obj.material, 0, {
      isLegacyV1: true,
      fallbackAuthorName,
      now,
    });
    return {
      format: PREP_PACK_FORMAT,
      schemaVersion: PREP_PACK_SCHEMA_VERSION,
      packId: `legacy-${single.id}`,
      title: single.title,
      description: single.description,
      examId: single.examId,
      courseId: single.courseId,
      author: single.author,
      license: single.license,
      provenanceNote: single.provenanceNote,
      isOfficialMaterial: false,
      createdAt: single.createdAt,
      exportedAt: typeof obj.exportedAt === "string" && obj.exportedAt ? obj.exportedAt : now,
      sourceFormatVersion: 1,
      materials: [single],
    };
  }

  throw new Error(
    "Arquivo não reconhecido como pacote de preparação do Code Entry (.ceprep.json v2 ou .json v1)."
  );
}

export function exportPrepPack(
  materials: StudyMaterialRecord[],
  meta?: {
    packId?: string;
    title?: string;
    description?: string;
    examId?: string;
    courseId?: string;
    author?: StudyMaterialRecord["author"];
    license?: MaterialLicense;
    provenanceNote?: string;
  }
): string {
  if (!Array.isArray(materials) || materials.length === 0) {
    throw new Error("Selecione ao menos 1 material para exportar como pacote.");
  }

  const now = new Date().toISOString();
  const primary = materials[0];
  const packTitle =
    meta?.title?.trim() ||
    (materials.length === 1
      ? primary.title
      : `Pacote SAEP (${materials.length} materiais)`);

  const exportedMaterials = materials.map(m => ({
    ...m,
    // Ao exportar para arquivo compartilhável, removemos flags locais exclusivas de moderação local
    moderationStatus: "clean" as const,
    reports: [],
    verifiedByCurator: false,
  }));

  const payload = {
    format: PREP_PACK_FORMAT,
    schemaVersion: PREP_PACK_SCHEMA_VERSION,
    packId: meta?.packId || `pack-${Date.now().toString(36)}`,
    title: packTitle,
    description:
      meta?.description?.trim() ||
      primary.description ||
      "Pacote portátil de estudos exportado localmente do Code Entry.",
    examId: meta?.examId || primary.examId,
    courseId: meta?.courseId || primary.courseId,
    author: meta?.author || primary.author,
    license: meta?.license || primary.license,
    provenanceNote:
      meta?.provenanceNote?.trim() ||
      primary.provenanceNote ||
      "Material de estudo autoral/adaptado compartilhado por arquivo.",
    isOfficialMaterial: false,
    createdAt: primary.createdAt || now,
    exportedAt: now,
    materials: exportedMaterials,
  };

  return JSON.stringify(payload, null, 2);
}

export function analyzePrepPackImport(
  pack: PortablePrepPack,
  existingMaterials: StudyMaterialRecord[]
): PrepPackImportAnalysis {
  let newCount = 0;
  let identicalCount = 0;
  let updatedCount = 0;

  const items: PrepPackPreviewItem[] = pack.materials.map(sourceMaterial => {
    const srcFp =
      sourceMaterial.importMeta?.contentFingerprint || computeMaterialFingerprint(sourceMaterial);
    const srcId = sourceMaterial.importMeta?.sourceMaterialId || sourceMaterial.id;

    // 1. Correspondência por ID local exato ou ID de origem
    const bySourceId =
      existingMaterials.find(
        m =>
          m.examId === sourceMaterial.examId &&
          m.courseId === sourceMaterial.courseId &&
          m.id === sourceMaterial.id
      ) ||
      existingMaterials.find(
        m =>
          m.examId === sourceMaterial.examId &&
          m.courseId === sourceMaterial.courseId &&
          m.importMeta?.sourceMaterialId === srcId
      );

    if (bySourceId) {
      const localFp =
        bySourceId.importMeta?.contentFingerprint || computeMaterialFingerprint(bySourceId);
      if (localFp === srcFp) {
        identicalCount += 1;
        return {
          sourceMaterial,
          matchStatus: "duplicate_identical",
          matchedLocalId: bySourceId.id,
          matchedLocalTitle: bySourceId.title,
          matchedLocalVersion: bySourceId.version,
        };
      }
      updatedCount += 1;
      return {
        sourceMaterial,
        matchStatus: "duplicate_updated",
        matchedLocalId: bySourceId.id,
        matchedLocalTitle: bySourceId.title,
        matchedLocalVersion: bySourceId.version,
      };
    }

    // 2. Correspondência por impressão digital idêntica (mesmo conteúdo importado de outro arquivo)
    const byFingerprint = existingMaterials.find(
      m =>
        m.examId === sourceMaterial.examId &&
        m.courseId === sourceMaterial.courseId &&
        (m.importMeta?.contentFingerprint || computeMaterialFingerprint(m)) === srcFp
    );

    if (byFingerprint) {
      identicalCount += 1;
      return {
        sourceMaterial,
        matchStatus: "duplicate_identical",
        matchedLocalId: byFingerprint.id,
        matchedLocalTitle: byFingerprint.title,
        matchedLocalVersion: byFingerprint.version,
      };
    }

    newCount += 1;
    return {
      sourceMaterial,
      matchStatus: "new",
    };
  });

  return {
    pack,
    items,
    counts: {
      total: items.length,
      newCount,
      identicalCount,
      updatedCount,
    },
  };
}

export function buildPrepPackImportPlan(
  analysis: PrepPackImportAnalysis,
  existingMaterials: StudyMaterialRecord[],
  strategy: PrepImportConflictStrategy
): {
  toUpsert: (StudyMaterialRecord & { _versionSummary?: string })[];
  result: PrepPackImportResult;
} {
  const existingIds = new Set(existingMaterials.map(m => m.id));
  const idMap = new Map<string, string>();

  const createdIds: string[] = [];
  const updatedIds: string[] = [];
  const skippedTitles: string[] = [];

  const plannedRecords: {
    action: "create" | "update";
    sourceId: string;
    record: StudyMaterialRecord & { _versionSummary?: string };
  }[] = [];

  const makeUniqueLocalId = (baseId: string): string => {
    let candidate = baseId.replace(/[^a-zA-Z0-9_-]/g, "-").slice(0, 64) || "imp";
    if (!existingIds.has(candidate) && ![...idMap.values()].includes(candidate)) {
      existingIds.add(candidate);
      return candidate;
    }
    let counter = 2;
    while (counter < 1000) {
      const next = `${candidate}-${counter}`;
      if (!existingIds.has(next) && ![...idMap.values()].includes(next)) {
        existingIds.add(next);
        return next;
      }
      counter += 1;
    }
    const fallback = `imp-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
    existingIds.add(fallback);
    return fallback;
  };

  // Passo 1: resolver IDs locais finais e decisões (pular / atualizar / duplicar)
  for (const item of analysis.items) {
    const src = item.sourceMaterial;
    const srcId = src.importMeta?.sourceMaterialId || src.id;

    if (
      (item.matchStatus !== "new" && strategy === "skip") ||
      (item.matchStatus === "duplicate_identical" && strategy === "update")
    ) {
      if (item.matchedLocalId) {
        idMap.set(srcId, item.matchedLocalId);
      }
      skippedTitles.push(src.title);
      continue;
    }

    if (item.matchStatus === "duplicate_updated" && strategy === "update" && item.matchedLocalId) {
      const existing = existingMaterials.find(m => m.id === item.matchedLocalId);
      idMap.set(srcId, item.matchedLocalId);
      updatedIds.push(item.matchedLocalId);
      plannedRecords.push({
        action: "update",
        sourceId: srcId,
        record: {
          ...src,
          id: item.matchedLocalId,
          createdAt: existing?.createdAt || src.createdAt,
          version: existing ? existing.version + 1 : Math.max(2, src.version),
          versionHistory: existing ? [...existing.versionHistory] : [...src.versionHistory],
          _versionSummary: `Atualizado via arquivo "${analysis.pack.title}" (v${src.version})`,
        },
      });
      continue;
    }

    // Novo ou estratégia "duplicate"
    const isDupCopy = item.matchStatus !== "new" && strategy === "duplicate";
    const finalId = makeUniqueLocalId(isDupCopy ? `${src.id}-copia` : src.id);
    idMap.set(srcId, finalId);
    createdIds.push(finalId);

    const dupLabel = isDupCopy ? `${src.title} (Cópia importada)`.slice(0, 120) : src.title;

    plannedRecords.push({
      action: "create",
      sourceId: srcId,
      record: {
        ...src,
        id: finalId,
        title: dupLabel,
      },
    });
  }

  // Passo 2: remapear referências internas (simulados e coleções) para os IDs locais finais
  const toUpsert = plannedRecords.map(({ record }) => {
    if (record.payload.kind === "simulado") {
      return {
        ...record,
        payload: {
          kind: "simulado" as const,
          simulado: {
            ...record.payload.simulado,
            questionBankIds: record.payload.simulado.questionBankIds.map(
              id => idMap.get(id) || id
            ),
          },
        },
      };
    }
    if (record.payload.kind === "collection") {
      return {
        ...record,
        payload: {
          kind: "collection" as const,
          collection: {
            ...record.payload.collection,
            itemIds: record.payload.collection.itemIds.map(id => idMap.get(id) || id),
          },
        },
      };
    }
    return record;
  });

  return {
    toUpsert,
    result: {
      createdCount: createdIds.length,
      updatedCount: updatedIds.length,
      skippedCount: skippedTitles.length,
      createdIds,
      updatedIds,
      skippedTitles,
      totalProcessed: analysis.items.length,
    },
  };
}
