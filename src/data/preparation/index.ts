import { SAEP_REDES_COURSE } from "./saepRedesMatrix";
import {
  exportPrepPack,
  parsePrepPackJson,
} from "./portablePack";
import type {
  FlashcardItem,
  MaterialDifficulty,
  MaterialLicense,
  MaterialOrigin,
  MaterialVisibility,
  PrepAttemptRecord,
  PrepBlockProgressSummary,
  PrepCompetencyCoverage,
  PrepCourseProgressSummary,
  PrepExamDateStatus,
  PrepMistakeRecord,
  PrepStudyStatus,
  PrepSubtopicProgressEntry,
  PrepTechnicalCoverageSummary,
  PreparationBlock,
  PreparationCourse,
  PreparationExam,
  PreparationSubject,
  PreparationSubtopic,
  QuestionItem,
  StudyMaterialKind,
  StudyMaterialRecord,
} from "../../types/preparation";

export { SAEP_REDES_COURSE };
export {
  PREP_PACK_FORMAT,
  PREP_PACK_SCHEMA_VERSION,
  LEGACY_MATERIAL_FORMAT,
  SAMPLE_SAEP_PACK_FILENAME,
  MAX_PREP_PACK_BYTES,
  MAX_PACK_MATERIALS,
  computeMaterialFingerprint,
  exportPrepPack,
  parsePrepPackJson,
  sanitizePackCardSvg,
  sanitizePackCardImage,
  analyzePrepPackImport,
  buildPrepPackImportPlan,
} from "./portablePack";

export const PREPARATION_EXAMS: PreparationExam[] = [
  {
    id: "saep",
    name: "SAEP — Sistema de Avaliação da Educação Profissional e Tecnológica",
    shortName: "SAEP",
    tagline: "Preparação estruturada por matriz curricular, blocos, questões e simulados.",
    description:
      "Ambiente modular para organizar estudos orientados a competências do SAEP, começando pela matriz completa de Técnico em Redes de Computadores.",
    category: "Prova Nacional",
    accentColor: "#06B6D4",
    accentSecondary: "#22D3EE",
    accentSoft: "rgba(6, 182, 212, 0.14)",
    accentBorder: "rgba(6, 182, 212, 0.44)",
    status: "active",
    courses: [SAEP_REDES_COURSE],
  },
];

export const EXAM_MAP: Record<string, PreparationExam> = Object.fromEntries(
  PREPARATION_EXAMS.map(ex => [ex.id, ex])
);

export function getExamById(examId?: string): PreparationExam | undefined {
  if (!examId) return undefined;
  return EXAM_MAP[examId];
}

export function getCourseByIds(
  examId?: string,
  courseId?: string
): { exam: PreparationExam; course: PreparationCourse } | undefined {
  const exam = getExamById(examId);
  if (!exam || !courseId) return undefined;
  const course = exam.courses.find(c => c.id === courseId);
  if (!course) return undefined;
  return { exam, course };
}

export function getBlockById(
  course: PreparationCourse,
  blockId?: string
): PreparationBlock | undefined {
  if (!blockId) return undefined;
  return course.blocks.find(b => b.id === blockId || b.code === blockId);
}

export function getBlockSubtopicIds(block: PreparationBlock): string[] {
  const ids: string[] = [];
  for (const subj of block.subjects) {
    for (const st of subj.subtopics) {
      ids.push(st.id);
    }
  }
  return ids;
}

export function computeBlockProgress(
  block: PreparationBlock,
  progressMap: Record<string, PrepSubtopicProgressEntry>
): PrepBlockProgressSummary {
  const ids = getBlockSubtopicIds(block);
  let studied = 0;
  let inProgress = 0;
  let review = 0;
  let pending = 0;

  for (const id of ids) {
    const st = progressMap[id]?.status || "not_started";
    if (st === "studied") studied += 1;
    else if (st === "in_progress") inProgress += 1;
    else if (st === "review") review += 1;
    else pending += 1;
  }

  const totalSubtopics = ids.length;
  const percent = totalSubtopics > 0 ? Math.round((studied / totalSubtopics) * 100) : 0;

  let status: PrepStudyStatus = "not_started";
  if (totalSubtopics > 0 && studied === totalSubtopics) status = "studied";
  else if (review > 0) status = "review";
  else if (studied > 0 || inProgress > 0) status = "in_progress";

  return {
    blockId: block.id,
    totalSubtopics,
    studied,
    inProgress,
    review,
    pending,
    percent,
    status,
  };
}

export function computeCourseProgress(
  course: PreparationCourse,
  progressMap: Record<string, PrepSubtopicProgressEntry>
): PrepCourseProgressSummary {
  let completedBlocks = 0;
  let inProgressBlocks = 0;
  let totalSubtopics = 0;
  let studiedSubtopics = 0;
  let inProgressSubtopics = 0;
  let reviewSubtopics = 0;
  let pendingSubtopics = 0;

  for (const block of course.blocks) {
    const bp = computeBlockProgress(block, progressMap);
    totalSubtopics += bp.totalSubtopics;
    studiedSubtopics += bp.studied;
    inProgressSubtopics += bp.inProgress;
    reviewSubtopics += bp.review;
    pendingSubtopics += bp.pending;
    if (bp.status === "studied") completedBlocks += 1;
    else if (bp.status === "in_progress" || bp.status === "review") inProgressBlocks += 1;
  }

  const percent =
    totalSubtopics > 0 ? Math.round((studiedSubtopics / totalSubtopics) * 100) : 0;

  return {
    totalBlocks: course.blocks.length,
    completedBlocks,
    inProgressBlocks,
    totalSubtopics,
    studiedSubtopics,
    inProgressSubtopics,
    reviewSubtopics,
    pendingSubtopics,
    percent,
  };
}

export function computeSiacProgress(
  course: PreparationCourse,
  progressMap: Record<string, PrepSubtopicProgressEntry>
) {
  return course.siacCompetencies.map(comp => {
    const relatedBlocks = course.blocks.filter(b => comp.blockIds.includes(b.id));
    let totalSubtopics = 0;
    let studiedSubtopics = 0;
    for (const blk of relatedBlocks) {
      const bp = computeBlockProgress(blk, progressMap);
      totalSubtopics += bp.totalSubtopics;
      studiedSubtopics += bp.studied;
    }
    const percent =
      totalSubtopics > 0 ? Math.round((studiedSubtopics / totalSubtopics) * 100) : 0;
    return {
      ...comp,
      totalBlocks: relatedBlocks.length,
      totalSubtopics,
      studiedSubtopics,
      percent,
    };
  });
}

/* --------------------------------------------------------------------------
 * METADADOS COLABORATIVOS & IMPORTAÇÃO / EXPORTAÇÃO
 * -------------------------------------------------------------------------- */

export const PREP_STATUS_LABELS: Record<PrepStudyStatus, string> = {
  not_started: "Pendente",
  in_progress: "Em estudo",
  studied: "Estudado",
  review: "Revisar",
};

export const MATERIAL_KIND_LABELS: Record<StudyMaterialKind, string> = {
  "flashcard-deck": "Baralho de Flashcards",
  "question-bank": "Banco de Questões",
  summary: "Resumo de Estudo",
  simulado: "Simulado",
  collection: "Coleção de Estudo",
};

export function resolveCurriculumContext(
  course: PreparationCourse,
  refs?: { blockId?: string; subjectId?: string; subtopicId?: string }
): {
  block?: PreparationBlock;
  subject?: PreparationSubject;
  subtopic?: PreparationSubtopic;
  topicLabel: string;
  competencyIds: string[];
} {
  if (refs?.subtopicId) {
    for (const blk of course.blocks) {
      for (const subj of blk.subjects) {
        const subtopic = subj.subtopics.find(st => st.id === refs.subtopicId);
        if (subtopic) {
          return {
            block: blk,
            subject: subj,
            subtopic,
            topicLabel: `${subj.title} — ${subtopic.label}`,
            competencyIds: blk.siacCompetencyIds,
          };
        }
      }
    }
  }

  if (refs?.subjectId) {
    for (const blk of course.blocks) {
      const subj = blk.subjects.find(s => s.id === refs.subjectId);
      if (subj) {
        return {
          block: blk,
          subject: subj,
          topicLabel: subj.title,
          competencyIds: blk.siacCompetencyIds,
        };
      }
    }
  }

  if (refs?.blockId) {
    const blk = course.blocks.find(b => b.id === refs.blockId || b.code === refs.blockId);
    if (blk) {
      return {
        block: blk,
        topicLabel: blk.title,
        competencyIds: blk.siacCompetencyIds,
      };
    }
  }

  return {
    topicLabel: "Assunto geral",
    competencyIds: [],
  };
}

export function computeTechnicalCoverage(
  course: PreparationCourse,
  attempts: PrepAttemptRecord[],
  progressMap: Record<string, PrepSubtopicProgressEntry>,
  mistakes: PrepMistakeRecord[]
): PrepTechnicalCoverageSummary {
  const courseAttempts = attempts.filter(
    a => a.examId === course.examId && a.courseId === course.id
  );
  const courseMistakes = mistakes.filter(
    m => m.examId === course.examId && m.courseId === course.id
  );

  const blockMap = new Map(course.blocks.map(b => [b.id, b]));
  const compAccuracyMap = new Map<string, { answered: number; correct: number }>();
  const compMistakesMap = new Map<string, number>();

  for (const comp of course.siacCompetencies) {
    compAccuracyMap.set(comp.id, { answered: 0, correct: 0 });
    compMistakesMap.set(comp.id, 0);
  }

  for (const mistake of courseMistakes) {
    const ctx = resolveCurriculumContext(course, {
      subtopicId: mistake.subtopicId,
      subjectId: mistake.subjectId,
      blockId: mistake.blockId,
    });
    for (const cId of ctx.competencyIds) {
      compMistakesMap.set(cId, (compMistakesMap.get(cId) || 0) + 1);
    }
  }

  let totalAnswered = 0;
  let totalCorrect = 0;
  let totalBlank = 0;
  let unclassifiedAnswered = 0;
  let unclassifiedCorrect = 0;
  let practiceSessionsCount = 0;
  let flashcardSessionsCount = 0;
  let reviewSessionsCount = 0;

  for (const att of courseAttempts) {
    if (att.kind === "flashcard") {
      flashcardSessionsCount += 1;
      continue;
    }
    if (att.kind === "review") {
      reviewSessionsCount += 1;
      continue;
    }

    // Somente sessões de questões avulsas e simulados alimentam taxa de acerto
    practiceSessionsCount += 1;
    const answered =
      typeof att.answeredItems === "number"
        ? Math.max(0, att.answeredItems)
        : Math.max(0, att.totalItems);
    const blank =
      typeof att.blankItems === "number"
        ? Math.max(0, att.blankItems)
        : Math.max(0, att.totalItems - answered);

    totalAnswered += answered;
    totalCorrect += Math.max(0, att.correctItems);
    totalBlank += blank;

    if (att.breakdownByBlock && Object.keys(att.breakdownByBlock).length > 0) {
      let distributedTotal = 0;
      let distributedCorrect = 0;
      for (const [bId, stat] of Object.entries(att.breakdownByBlock)) {
        const blk = blockMap.get(bId);
        if (blk && stat.total > 0) {
          distributedTotal += stat.total;
          distributedCorrect += stat.correct;
          for (const cId of blk.siacCompetencyIds) {
            const cur = compAccuracyMap.get(cId);
            if (cur) {
              cur.answered += stat.total;
              cur.correct += stat.correct;
            }
          }
        } else if (stat.total > 0) {
          unclassifiedAnswered += stat.total;
          unclassifiedCorrect += stat.correct;
          distributedTotal += stat.total;
          distributedCorrect += stat.correct;
        }
      }
      const residualTotal = Math.max(0, answered - distributedTotal);
      const residualCorrect = Math.max(0, att.correctItems - distributedCorrect);
      if (residualTotal > 0) {
        unclassifiedAnswered += residualTotal;
        unclassifiedCorrect += residualCorrect;
      }
    } else if (att.blockId && blockMap.has(att.blockId)) {
      const blk = blockMap.get(att.blockId)!;
      for (const cId of blk.siacCompetencyIds) {
        const cur = compAccuracyMap.get(cId);
        if (cur) {
          cur.answered += answered;
          cur.correct += att.correctItems;
        }
      }
    } else {
      unclassifiedAnswered += answered;
      unclassifiedCorrect += att.correctItems;
    }
  }

  const siacStudy = computeSiacProgress(course, progressMap);
  const courseStudy = computeCourseProgress(course, progressMap);

  const competencies: PrepCompetencyCoverage[] = siacStudy.map(s => {
    const acc = compAccuracyMap.get(s.id) || { answered: 0, correct: 0 };
    return {
      id: s.id,
      title: s.title,
      mappingNote: s.mappingNote,
      answered: acc.answered,
      correct: acc.correct,
      accuracyPercent: acc.answered > 0 ? Math.round((acc.correct / acc.answered) * 100) : null,
      pendingMistakes: compMistakesMap.get(s.id) || 0,
      studiedSubtopics: s.studiedSubtopics,
      totalSubtopics: s.totalSubtopics,
      studyPercent: s.percent,
    };
  });

  // Escolhe área prioritária sem inventar dados: primeiro erros pendentes, depois menor taxa real < 80%, depois área ainda não praticada
  const withMistakes = [...competencies]
    .filter(c => c.pendingMistakes > 0)
    .sort((a, b) => b.pendingMistakes - a.pendingMistakes);
  const lowestTested = [...competencies]
    .filter(c => c.accuracyPercent !== null && c.accuracyPercent < 80)
    .sort((a, b) => (a.accuracyPercent ?? 100) - (b.accuracyPercent ?? 100));
  const untested = competencies.find(c => c.accuracyPercent === null) || null;

  const focusCompetency = withMistakes[0] || lowestTested[0] || untested;

  return {
    totalAnswered,
    totalCorrect,
    totalBlank,
    overallAccuracyPercent:
      totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : null,
    unclassifiedAnswered,
    unclassifiedCorrect,
    practiceSessionsCount,
    flashcardSessionsCount,
    reviewSessionsCount,
    pendingMistakesCount: courseMistakes.length,
    matrixStudiedSubtopics: courseStudy.studiedSubtopics,
    matrixTotalSubtopics: courseStudy.totalSubtopics,
    matrixStudyPercent: courseStudy.percent,
    competencies,
    focusCompetency,
  };
}

export const MATERIAL_VISIBILITY_LABELS: Record<MaterialVisibility, string> = {
  private: "Somente neste dispositivo",
  shared: "Pronto para exportar por arquivo",
  public: "Acervo local exportável por arquivo",
};

export const MATERIAL_ORIGIN_LABELS: Record<MaterialOrigin, string> = {
  "code-entry": "Code Entry",
  "user-authorial": "Criado aqui",
  "community-shared": "Importado por arquivo",
  "adapted-reference": "Adaptado de referência técnica",
};

export const MATERIAL_LICENSE_LABELS: Record<MaterialLicense, string> = {
  "CC-BY-4.0": "CC BY 4.0 (Atribuição)",
  "CC-BY-SA-4.0": "CC BY-SA 4.0 (CompartilhaIgual)",
  "CC0-1.0": "CC0 1.0 (Domínio Público)",
  MIT: "MIT (Código/Dados abertos)",
  "ALL-RIGHTS-RESERVED": "Uso privado (Todos os direitos reservados)",
};

export const MATERIAL_DIFFICULTIES: MaterialDifficulty[] = [
  "Básico",
  "Intermediário",
  "Avançado",
];

export function exportFlashcardsToTsv(cards: FlashcardItem[]): string {
  return cards
    .map(c => {
      const clean = (v?: string) => (v || "").replace(/[\t\r\n]+/g, " ").trim();
      return [clean(c.front), clean(c.back), clean(c.hint)].filter(Boolean).join("\t");
    })
    .join("\n");
}

export function parseFlashcardsFromTsv(raw: string): FlashcardItem[] {
  const lines = raw
    .split(/\r?\n/)
    .map(l => l.trim())
    .filter(l => l && !l.startsWith("#"));
  const cards: FlashcardItem[] = [];
  for (let i = 0; i < lines.length; i++) {
    const sep = lines[i].includes("\t") ? "\t" : lines[i].includes(";") ? ";" : null;
    if (!sep) continue;
    const parts = lines[i].split(sep).map(p => p.trim());
    if (parts[0] && parts[1]) {
      cards.push({
        id: `fc-${Date.now().toString(36)}-${i}`,
        front: parts[0],
        back: parts[1],
        hint: parts[2] || undefined,
      });
    }
  }
  return cards;
}

export function exportMaterialBundle(material: StudyMaterialRecord): string {
  return exportPrepPack([material], {
    title: material.title,
    description: material.description,
    examId: material.examId,
    courseId: material.courseId,
    author: material.author,
    license: material.license,
    provenanceNote: material.provenanceNote,
  });
}

export function parseImportedMaterialBundle(
  rawJson: string,
  fallbackAuthorName: string
): StudyMaterialRecord {
  const pack = parsePrepPackJson(rawJson, fallbackAuthorName);
  return pack.materials[0];
}

export function getExamDateWorkspaceKey(examId: string, courseId: string): string {
  return `prep-exam-date:${examId}:${courseId}`;
}

export function getCourseMetaWorkspaceKey(examId: string, courseId: string): string {
  return `prep-course-meta:${examId}:${courseId}`;
}

function humanizeSlug(slug: string): string {
  return slug
    .replace(/[-_]+/g, " ")
    .trim()
    .replace(/\b\w/g, ch => ch.toUpperCase());
}

export function resolveCourseOrImportedFallback(
  examId?: string,
  courseId?: string,
  materials: StudyMaterialRecord[] = [],
  workspaces?: Record<string, unknown>
): { exam: PreparationExam; course: PreparationCourse } | undefined {
  const builtIn = getCourseByIds(examId, courseId);
  if (builtIn) return builtIn;
  if (!examId || !courseId) return undefined;

  const matching = materials.filter(m => m.examId === examId && m.courseId === courseId);
  const rawMeta = workspaces?.[getCourseMetaWorkspaceKey(examId, courseId)] as
    | Record<string, unknown>
    | undefined;
  if (matching.length === 0 && !rawMeta) return undefined;

  const packTitle =
    typeof rawMeta?.title === "string" && rawMeta.title.trim()
      ? rawMeta.title.trim()
      : humanizeSlug(courseId);
  const examShort = humanizeSlug(examId).toUpperCase();
  const categories = Array.from(
    new Set(matching.map(m => m.category?.trim()).filter((c): c is string => Boolean(c)))
  );
  const blocks: PreparationBlock[] = categories.map((cat, idx) => ({
    id: `custom-block-${idx + 1}`,
    number: idx + 1,
    code: String(idx + 1).padStart(2, "0"),
    title: cat,
    partId: "part-custom",
    partTitle: "Conteúdo importado",
    siacCompetencyIds: [`custom-comp-${idx + 1}`],
    subjects: [],
  }));
  const competencies = blocks.map(blk => ({
    id: `custom-comp-${blk.number}`,
    title: blk.title,
    blockNumbers: [blk.number],
    blockIds: [blk.id],
    mappingNote: "Competência derivada das categorias do pacote importado.",
  }));

  const course: PreparationCourse = {
    id: courseId,
    examId,
    title: packTitle,
    shortTitle: `${examShort} · ${packTitle}`,
    description:
      typeof rawMeta?.description === "string" && rawMeta.description.trim()
        ? rawMeta.description.trim()
        : "Preparação importada por arquivo local.",
    status: "active",
    accentColor: "#06B6D4",
    accentSecondary: "#22D3EE",
    accentSoft: "rgba(6, 182, 212, 0.14)",
    accentBorder: "rgba(6, 182, 212, 0.44)",
    matrixVersion: "custom-1.0",
    siacDisclaimer: "Áreas derivadas diretamente dos materiais importados.",
    coverageDisclaimer: "Taxa de acerto calculada sobre as questões respondidas.",
    competencySystemLabel: "Assuntos da preparação",
    parts: blocks.length
      ? [{ id: "part-custom", code: "PACOTE", title: "Conteúdo importado", blockIds: blocks.map(b => b.id) }]
      : [],
    blocks,
    siacCompetencies: competencies,
    studyDimensions: [],
    references: [],
  };

  const exam: PreparationExam = {
    id: examId,
    name: examShort,
    shortName: examShort,
    tagline: course.description,
    description: course.description,
    category: "Prova Nacional",
    accentColor: "#06B6D4",
    accentSecondary: "#22D3EE",
    accentSoft: "rgba(6, 182, 212, 0.14)",
    accentBorder: "rgba(6, 182, 212, 0.44)",
    status: "active",
    courses: [course],
  };

  return { exam, course };
}

/**
 * Calcula a contagem regressiva da data da prova em dias de calendário local,
 * evitando deslocamentos de fuso horário ou horário de verão.
 */
export function computeExamCountdown(
  isoDate?: string | null,
  referenceDate: Date = new Date()
): PrepExamDateStatus {
  if (!isoDate || typeof isoDate !== "string") {
    return { status: "unset" };
  }
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (!match) {
    return { status: "unset" };
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const parsedCheck = new Date(year, month - 1, day);
  if (
    parsedCheck.getFullYear() !== year ||
    parsedCheck.getMonth() !== month - 1 ||
    parsedCheck.getDate() !== day
  ) {
    return { status: "unset" };
  }

  const targetMidnightUtc = Date.UTC(year, month - 1, day);
  const todayMidnightUtc = Date.UTC(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate()
  );
  const diffDays = Math.round((targetMidnightUtc - todayMidnightUtc) / 86_400_000);
  const formattedDate = `${String(day).padStart(2, "0")}/${String(month).padStart(2, "0")}/${year}`;

  if (diffDays === 0) {
    return {
      status: "today",
      isoDate: match[0],
      formattedDate,
      label: "A prova é hoje",
    };
  }
  if (diffDays > 0) {
    return {
      status: "upcoming",
      isoDate: match[0],
      formattedDate,
      daysRemaining: diffDays,
      label: diffDays === 1 ? "Falta 1 dia" : `Faltam ${diffDays} dias`,
    };
  }
  const daysElapsed = Math.abs(diffDays);
  return {
    status: "past",
    isoDate: match[0],
    formattedDate,
    daysElapsed,
    label: `Data já passou (${formattedDate})`,
  };
}

export function validateQuestionItems(questions: QuestionItem[]): string | null {
  if (!questions.length) return "Adicione ao menos 1 questão ao banco.";
  for (let i = 0; i < questions.length; i++) {
    const q = questions[i];
    if (!q.stem.trim()) return `A questão ${i + 1} precisa de um enunciado.`;
    const validOpts = q.options.filter(o => o.trim().length > 0);
    if (validOpts.length < 2) return `A questão ${i + 1} precisa de pelo menos 2 alternativas.`;
    if (q.correctIndex < 0 || q.correctIndex >= q.options.length || !q.options[q.correctIndex]?.trim()) {
      return `Selecione a alternativa correta da questão ${i + 1}.`;
    }
  }
  return null;
}
