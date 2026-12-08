import React, { useEffect, useMemo, useState } from "react";
import {
  BookmarkPlus,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  HelpCircle,
  Library,
  Play,
  RotateCcw,
  Settings2,
  Sparkles,
  Timer,
  Trash2,
  X,
  XCircle,
} from "lucide-react";
import { usePlatform } from "../../context/PlatformContext";
import { resolveCurriculumContext } from "../../data/preparation";
import type {
  PrepMistakeInput,
  PreparationCourse,
  QuestionItem,
  StudyMaterialRecord,
} from "../../types/preparation";
import { PrepQuestionsPanel } from "./PrepQuestionsPanel";

interface PrepSimuladosHubProps {
  course: PreparationCourse;
  initialMode?: "practice" | "simulado";
  onGoToBiblioteca: () => void;
  onGoToMistakes: () => void;
}

interface SimuladoEntry {
  question: QuestionItem;
  bank: StudyMaterialRecord;
  blockId?: string;
  topicLabel: string;
}

export const PrepSimuladosHub: React.FC<PrepSimuladosHubProps> = ({
  course,
  initialMode = "practice",
  onGoToBiblioteca,
  onGoToMistakes,
}) => {
  const {
    data,
    savePrepMaterial,
    deletePrepMaterial,
    recordPrepAttempt,
    recordPrepMistakes,
    pushToast,
  } = usePlatform();

  const [mode, setMode] = useState<"practice" | "simulado" | "manage">(
    initialMode === "simulado" ? "simulado" : "practice"
  );

  useEffect(() => {
    setMode(initialMode === "simulado" ? "simulado" : "practice");
  }, [initialMode]);

  const questionBanks = useMemo(
    () =>
      (data.prepMaterials || []).filter(
        m =>
          m.kind === "question-bank" &&
          m.examId === course.examId &&
          m.courseId === course.id &&
          m.payload.kind === "question-bank" &&
          m.payload.questions.length > 0
      ),
    [course.examId, course.id, data.prepMaterials]
  );

  const savedPresets = useMemo(
    () =>
      (data.prepMaterials || []).filter(
        m => m.kind === "simulado" && m.examId === course.examId && m.courseId === course.id
      ),
    [course.examId, course.id, data.prepMaterials]
  );

  // ----- Practice free state -----
  const [practiceBank, setPracticeBank] = useState<StudyMaterialRecord | null>(null);
  const [pqIndex, setPqIndex] = useState(0);
  const [pAnswers, setPAnswers] = useState<Record<string, number>>({});
  const [pConfirmed, setPConfirmed] = useState<Record<string, boolean>>({});
  const [pFinished, setPFinished] = useState(false);
  const [pStartedAt, setPStartedAt] = useState(0);
  const [pLastWrongCount, setPLastWrongCount] = useState(0);

  // ----- Simulado config + runner state -----
  const [selectedBankIds, setSelectedBankIds] = useState<string[]>(() =>
    questionBanks.map(b => b.id)
  );
  const [selectedCompFilter, setSelectedCompFilter] = useState<string>("ALL");
  const [questionCount, setQuestionCount] = useState<number>(10);
  const [durationMinutes, setDurationMinutes] = useState<number>(20);
  const [presetTitle, setPresetTitle] = useState<string>("");

  const [runningTitle, setRunningTitle] = useState<string>("");
  const [runningPresetId, setRunningPresetId] = useState<string | undefined>(undefined);
  const [examItems, setExamItems] = useState<SimuladoEntry[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [sAnswers, setSAnswers] = useState<Record<string, number>>({});
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [sStartedAt, setSStartedAt] = useState(0);
  const [sSubmitted, setSSubmitted] = useState(false);
  const [sLastWrongCount, setSLastWrongCount] = useState(0);

  useEffect(() => {
    setSelectedBankIds(prev => {
      const validSet = new Set(questionBanks.map(b => b.id));
      const kept = prev.filter(id => validSet.has(id));
      if (kept.length === 0 && questionBanks.length > 0) {
        return questionBanks.map(b => b.id);
      }
      return kept;
    });
  }, [questionBanks]);

  useEffect(() => {
    if (examItems.length === 0 || sSubmitted || secondsLeft <= 0) return;
    const timer = window.setInterval(() => {
      setSecondsLeft(prev => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [examItems.length, sSubmitted, secondsLeft]);

  const availableSimuladoPool = useMemo<SimuladoEntry[]>(() => {
    const comp =
      selectedCompFilter === "ALL"
        ? null
        : course.siacCompetencies.find(c => c.id === selectedCompFilter) || null;
    const compBlockSet = comp ? new Set(comp.blockIds) : null;

    const entries: SimuladoEntry[] = [];
    for (const bank of questionBanks) {
      if (!selectedBankIds.includes(bank.id)) continue;
      if (bank.payload.kind !== "question-bank") continue;
      for (const q of bank.payload.questions) {
        const ctx = resolveCurriculumContext(course, {
          subtopicId: q.subtopicId,
          subjectId: bank.subjectId,
          blockId: bank.blockId,
        });
        if (compBlockSet && (!ctx.block || !compBlockSet.has(ctx.block.id))) {
          continue;
        }
        entries.push({
          question: q,
          bank,
          blockId: ctx.block?.id,
          topicLabel: ctx.topicLabel,
        });
      }
    }
    return entries;
  }, [course, questionBanks, selectedBankIds, selectedCompFilter]);

  const buildMistakeInputs = (
    items: { question: QuestionItem; bank: StudyMaterialRecord; chosenIndex?: number }[]
  ): PrepMistakeInput[] => {
    const out: PrepMistakeInput[] = [];
    for (const { question, bank, chosenIndex } of items) {
      if (
        chosenIndex === undefined ||
        !Number.isInteger(chosenIndex) ||
        chosenIndex < 0 ||
        chosenIndex >= question.options.length ||
        chosenIndex === question.correctIndex
      ) {
        continue;
      }
      const ctx = resolveCurriculumContext(course, {
        subtopicId: question.subtopicId,
        subjectId: bank.subjectId,
        blockId: bank.blockId,
      });
      out.push({
        examId: course.examId,
        courseId: course.id,
        materialId: bank.id,
        materialTitle: bank.title,
        materialOrigin: bank.origin,
        materialAuthorName: bank.author.name,
        questionId: question.id,
        stem: question.stem,
        options: question.options,
        correctIndex: question.correctIndex,
        lastChosenIndex: chosenIndex,
        explanation: question.explanation,
        difficulty: question.difficulty,
        blockId: ctx.block?.id,
        subjectId: ctx.subject?.id,
        subtopicId: ctx.subtopic?.id,
        topicLabel: ctx.topicLabel,
        sourceNote: question.sourceNote,
      });
    }
    return out;
  };

  // ----- Practice handlers -----
  const startPractice = (bank: StudyMaterialRecord) => {
    if (bank.payload.kind !== "question-bank" || bank.payload.questions.length === 0) return;
    setPracticeBank(bank);
    setPqIndex(0);
    setPAnswers({});
    setPConfirmed({});
    setPFinished(false);
    setPStartedAt(Date.now());
    setPLastWrongCount(0);
  };

  const finishPractice = async () => {
    if (!practiceBank || practiceBank.payload.kind !== "question-bank") return;
    const items = practiceBank.payload.questions;
    let answeredItems = 0;
    let correctItems = 0;
    let unclassifiedTotal = 0;
    let unclassifiedCorrect = 0;
    const breakdownByBlock: Record<string, { total: number; correct: number }> = {};

    for (const q of items) {
      const chosen = pAnswers[q.id];
      if (chosen === undefined) continue;
      answeredItems += 1;
      const isRight = chosen === q.correctIndex;
      if (isRight) correctItems += 1;
      const ctx = resolveCurriculumContext(course, {
        subtopicId: q.subtopicId,
        subjectId: practiceBank.subjectId,
        blockId: practiceBank.blockId,
      });
      if (ctx.block) {
        if (!breakdownByBlock[ctx.block.id]) {
          breakdownByBlock[ctx.block.id] = { total: 0, correct: 0 };
        }
        breakdownByBlock[ctx.block.id].total += 1;
        if (isRight) breakdownByBlock[ctx.block.id].correct += 1;
      } else {
        unclassifiedTotal += 1;
        if (isRight) unclassifiedCorrect += 1;
      }
    }

    const blankItems = Math.max(0, items.length - answeredItems);
    const scorePercent =
      answeredItems > 0 ? Math.round((correctItems / answeredItems) * 100) : 0;
    const durationSec = Math.max(1, Math.round((Date.now() - pStartedAt) / 1000));

    const wrongEntries = buildMistakeInputs(
      items.map(q => ({ question: q, bank: practiceBank, chosenIndex: pAnswers[q.id] }))
    );
    setPLastWrongCount(wrongEntries.length);
    setPFinished(true);

    if (wrongEntries.length > 0) {
      await recordPrepMistakes(wrongEntries);
    }

    await recordPrepAttempt({
      examId: course.examId,
      courseId: course.id,
      blockId: practiceBank.blockId,
      materialId: practiceBank.id,
      kind: "question",
      title: practiceBank.title,
      totalItems: items.length,
      answeredItems,
      blankItems,
      correctItems,
      scorePercent,
      durationSec,
      breakdownByBlock: Object.keys(breakdownByBlock).length > 0 ? breakdownByBlock : undefined,
      unclassifiedTotal,
      unclassifiedCorrect,
    });
  };

  const [simConfigOpen, setSimConfigOpen] = useState(false);

  // ----- Simulado handlers -----
  const launchExam = (
    entries: SimuladoEntry[],
    title: string,
    minutes: number,
    presetId?: string,
    targetCountOverride?: number
  ) => {
    if (entries.length === 0) {
      pushToast(
        "Nenhuma questão disponível neste filtro",
        "Selecione ao menos um banco de questões ou ajuste o filtro.",
        "info"
      );
      return;
    }
    const desiredCount = targetCountOverride ?? questionCount;
    const targetCount = Math.min(Math.max(1, desiredCount), entries.length);
    const chosen = entries.slice(0, targetCount);
    setExamItems(chosen);
    setRunningTitle(title);
    setRunningPresetId(presetId);
    setCurrentIdx(0);
    setSAnswers({});
    setSecondsLeft(Math.max(60, minutes * 60));
    setSStartedAt(Date.now());
    setSSubmitted(false);
    setSLastWrongCount(0);
  };

  const handleStartCustomSimulado = () => {
    const title =
      presetTitle.trim() ||
      `Simulado SAEP (${Math.min(questionCount, availableSimuladoPool.length)} questões)`;
    launchExam(availableSimuladoPool, title, durationMinutes);
  };

  const handleSavePreset = async () => {
    const title = presetTitle.trim();
    if (!title) {
      pushToast("Dê um nome ao modelo de simulado", "Informe um nome para salvar.", "info");
      return;
    }
    if (selectedBankIds.length === 0) {
      pushToast("Selecione ao menos um banco de questões", "Marque 1 ou mais bancos.", "info");
      return;
    }
    const comp =
      selectedCompFilter !== "ALL"
        ? course.siacCompetencies.find(c => c.id === selectedCompFilter)
        : undefined;
    const now = new Date().toISOString();
    await savePrepMaterial({
      id: `sim-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
      kind: "simulado",
      title,
      description: `${questionCount} questões · ${durationMinutes} min · ${selectedBankIds.length} banco(s)`,
      examId: course.examId,
      courseId: course.id,
      category: comp ? comp.title : "Simulado Geral",
      difficulty: "Intermediário",
      tags: ["simulado", course.id],
      author: {
        id: "local-user",
        name: data.settings.displayName || "Estudante",
        role: "student",
      },
      origin: "user-authorial",
      visibility: "private",
      license: "CC-BY-4.0",
      provenanceNote: "Configuração de simulado montada sobre bancos locais do Code Entry.",
      rightsConfirmed: true,
      version: 1,
      versionHistory: [],
      moderationStatus: "clean",
      reports: [],
      verifiedByCurator: false,
      createdAt: now,
      updatedAt: now,
      payload: {
        kind: "simulado",
        simulado: {
          blockIds: comp ? [...comp.blockIds] : [],
          questionBankIds: selectedBankIds,
          questionCount,
          durationMinutes,
        },
      },
    });
    setPresetTitle("");
  };

  const launchPreset = (preset: StudyMaterialRecord) => {
    if (preset.payload.kind !== "simulado") return;
    const cfg = preset.payload.simulado;
    const entries: SimuladoEntry[] = [];
    const allowedBlocks = cfg.blockIds.length > 0 ? new Set(cfg.blockIds) : null;
    for (const bank of questionBanks) {
      if (!cfg.questionBankIds.includes(bank.id)) continue;
      if (bank.payload.kind !== "question-bank") continue;
      for (const q of bank.payload.questions) {
        const ctx = resolveCurriculumContext(course, {
          subtopicId: q.subtopicId,
          subjectId: bank.subjectId,
          blockId: bank.blockId,
        });
        if (allowedBlocks && (!ctx.block || !allowedBlocks.has(ctx.block.id))) continue;
        entries.push({
          question: q,
          bank,
          blockId: ctx.block?.id,
          topicLabel: ctx.topicLabel,
        });
      }
    }
    launchExam(entries, preset.title, cfg.durationMinutes, preset.id, cfg.questionCount);
  };

  const handleFinishSimulado = async () => {
    if (sSubmitted || examItems.length === 0) return;
    let answeredItems = 0;
    let correctItems = 0;
    let unclassifiedTotal = 0;
    let unclassifiedCorrect = 0;
    const breakdown: Record<string, { total: number; correct: number }> = {};

    for (const item of examItems) {
      const chosen = sAnswers[item.question.id];
      if (chosen === undefined) continue;
      answeredItems += 1;
      const isRight = chosen === item.question.correctIndex;
      if (isRight) correctItems += 1;
      if (item.blockId) {
        if (!breakdown[item.blockId]) breakdown[item.blockId] = { total: 0, correct: 0 };
        breakdown[item.blockId].total += 1;
        if (isRight) breakdown[item.blockId].correct += 1;
      } else {
        unclassifiedTotal += 1;
        if (isRight) unclassifiedCorrect += 1;
      }
    }

    const totalItems = examItems.length;
    const blankItems = Math.max(0, totalItems - answeredItems);
    const scorePercent =
      answeredItems > 0 ? Math.round((correctItems / answeredItems) * 100) : 0;
    const durationSec = Math.max(1, Math.round((Date.now() - sStartedAt) / 1000));

    const wrongEntries = buildMistakeInputs(
      examItems.map(it => ({
        question: it.question,
        bank: it.bank,
        chosenIndex: sAnswers[it.question.id],
      }))
    );

    setSLastWrongCount(wrongEntries.length);
    setSSubmitted(true);

    if (wrongEntries.length > 0) {
      await recordPrepMistakes(wrongEntries);
    }

    await recordPrepAttempt({
      examId: course.examId,
      courseId: course.id,
      materialId: runningPresetId,
      kind: "simulado",
      title: runningTitle,
      totalItems,
      answeredItems,
      blankItems,
      correctItems,
      scorePercent,
      durationSec,
      breakdownByBlock: Object.keys(breakdown).length > 0 ? breakdown : undefined,
      unclassifiedTotal,
      unclassifiedCorrect,
    });
  };

  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  // --- Render Active Practice Runner ---
  if (practiceBank && practiceBank.payload.kind === "question-bank") {
    const qList = practiceBank.payload.questions;
    const currentQ = qList[pqIndex];
    const selectedOpt = pAnswers[currentQ.id];
    const isConfirmed = Boolean(pConfirmed[currentQ.id]);
    const answeredList = qList.filter(q => pAnswers[q.id] !== undefined);
    const correctCount = answeredList.filter(q => pAnswers[q.id] === q.correctIndex).length;
    const blankCount = qList.length - answeredList.length;
    const qCtx = resolveCurriculumContext(course, {
      subtopicId: currentQ.subtopicId,
      subjectId: practiceBank.subjectId,
      blockId: practiceBank.blockId,
    });

    return (
      <section className="ce-surface ce-prep-player-shell">
        <div className="ce-prep-player-head">
          <div>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              <span className="ce-badge">Prática livre</span>
              <span className="ce-badge">{qCtx.topicLabel}</span>
            </div>
            <h3 style={{ margin: "6px 0 2px" }}>{practiceBank.title}</h3>
            <p className="ce-muted" style={{ fontSize: 13, margin: 0 }}>
              Questão {pqIndex + 1} de {qList.length} · Dificuldade: {currentQ.difficulty}
            </p>
          </div>
          <button
            type="button"
            className="ce-btn ce-btn-ghost"
            onClick={() => setPracticeBank(null)}
          >
            <X size={15} />
            Sair da prática
          </button>
        </div>

        {!pFinished ? (
          <div className="ce-prep-question-stage">
            <p className="ce-prep-question-stem">{currentQ.stem}</p>
            <div className="ce-prep-options-list">
              {currentQ.options.map((opt, idx) => {
                const letter = String.fromCharCode(65 + idx);
                const isSelected = selectedOpt === idx;
                const isRight = idx === currentQ.correctIndex;
                let stateClass = "";
                if (isConfirmed) {
                  if (isRight) stateClass = "is-correct";
                  else if (isSelected) stateClass = "is-wrong";
                } else if (isSelected) {
                  stateClass = "is-selected";
                }
                return (
                  <button
                    key={idx}
                    type="button"
                    className={`ce-prep-option-btn ${stateClass}`}
                    disabled={isConfirmed}
                    onClick={() => setPAnswers(prev => ({ ...prev, [currentQ.id]: idx }))}
                  >
                    <span className="ce-prep-option-letter">{letter}</span>
                    <span>{opt}</span>
                  </button>
                );
              })}
            </div>

            {isConfirmed && (
              <div
                className={`ce-prep-feedback ${
                  selectedOpt === currentQ.correctIndex ? "is-correct" : "is-wrong"
                }`}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: 600 }}>
                  {selectedOpt === currentQ.correctIndex ? (
                    <>
                      <CheckCircle2 size={16} /> Resposta correta!
                    </>
                  ) : (
                    <>
                      <XCircle size={16} /> Gabarito:{" "}
                      {String.fromCharCode(65 + currentQ.correctIndex)} (será adicionada à Revisão de
                      erros ao concluir)
                    </>
                  )}
                </div>
                {currentQ.explanation && (
                  <p style={{ margin: "6px 0 0", fontSize: 13 }}>{currentQ.explanation}</p>
                )}
                {currentQ.sourceNote && (
                  <p className="ce-muted" style={{ margin: "4px 0 0", fontSize: 12 }}>
                    Referência: {currentQ.sourceNote}
                  </p>
                )}
              </div>
            )}

            <div className="ce-prep-question-nav">
              {!isConfirmed ? (
                <>
                  <button
                    type="button"
                    className="ce-btn ce-btn-primary"
                    disabled={selectedOpt === undefined}
                    onClick={() => setPConfirmed(prev => ({ ...prev, [currentQ.id]: true }))}
                  >
                    <ClipboardCheck size={15} />
                    Responder questão
                  </button>
                  {pqIndex + 1 < qList.length && (
                    <button
                      type="button"
                      className="ce-btn ce-btn-ghost"
                      onClick={() => setPqIndex(i => i + 1)}
                    >
                      Pular (deixar em branco)
                    </button>
                  )}
                </>
              ) : pqIndex + 1 < qList.length ? (
                <button
                  type="button"
                  className="ce-btn ce-btn-primary"
                  onClick={() => setPqIndex(i => i + 1)}
                >
                  Próxima questão
                </button>
              ) : (
                <button
                  type="button"
                  className="ce-btn ce-btn-primary"
                  onClick={() => void finishPractice()}
                >
                  Finalizar e ver resultado
                </button>
              )}

              {!isConfirmed && pqIndex + 1 === qList.length && (
                <button
                  type="button"
                  className="ce-btn ce-btn-secondary"
                  onClick={() => void finishPractice()}
                >
                  Finalizar agora
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="ce-prep-session-summary">
            <CheckCircle2 size={32} style={{ color: "var(--accent-primary)" }} />
            <h4 style={{ margin: 0 }}>Prática concluída</h4>
            <p className="ce-muted" style={{ margin: 0 }}>
              Acertos: <strong>{correctCount}</strong> de{" "}
              <strong>{answeredList.length}</strong> respondida(s) (
              {answeredList.length > 0
                ? Math.round((correctCount / answeredList.length) * 100)
                : 0}
              %)
              {blankCount > 0 ? ` · ${blankCount} deixada(s) em branco` : ""}
            </p>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center" }}>
              {pLastWrongCount > 0 && (
                <button
                  type="button"
                  className="ce-btn ce-btn-primary"
                  onClick={onGoToMistakes}
                >
                  <RotateCcw size={15} />
                  Refazer as {pLastWrongCount} errada(s) na Revisão
                </button>
              )}
              <button
                type="button"
                className="ce-btn ce-btn-secondary"
                onClick={() => startPractice(practiceBank)}
              >
                Refazer todas
              </button>
              <button
                type="button"
                className="ce-btn ce-btn-ghost"
                onClick={() => setPracticeBank(null)}
              >
                Voltar aos bancos
              </button>
            </div>
          </div>
        )}
      </section>
    );
  }

  // --- Render Active Simulado Runner ---
  if (examItems.length > 0) {
    const current = examItems[currentIdx];
    const answeredList = examItems.filter(it => sAnswers[it.question.id] !== undefined);
    const blankCount = examItems.length - answeredList.length;
    const correctTotal = answeredList.filter(
      it => sAnswers[it.question.id] === it.question.correctIndex
    ).length;

    if (sSubmitted) {
      const accPct =
        answeredList.length > 0 ? Math.round((correctTotal / answeredList.length) * 100) : 0;

      // Agrupa por assunto natural sem expor códigos de bloco
      const breakdownByTopic = examItems.reduce<Record<string, { total: number; correct: number; blank: number }>>(
        (acc, item) => {
          const label = item.topicLabel;
          if (!acc[label]) acc[label] = { total: 0, correct: 0, blank: 0 };
          const chosen = sAnswers[item.question.id];
          if (chosen === undefined) {
            acc[label].blank += 1;
          } else {
            acc[label].total += 1;
            if (chosen === item.question.correctIndex) acc[label].correct += 1;
          }
          return acc;
        },
        {}
      );

      return (
        <section className="ce-surface ce-prep-player-shell">
          <div className="ce-prep-session-summary">
            <CheckCircle2 size={36} style={{ color: "var(--accent-primary)" }} />
            <h3 style={{ margin: "4px 0" }}>Resultado — {runningTitle}</h3>
            <p className="ce-muted" style={{ margin: 0 }}>
              Acertos: <strong>{correctTotal}</strong> de{" "}
              <strong>{answeredList.length}</strong> respondida(s) (<strong>{accPct}%</strong>)
              {blankCount > 0 ? ` · ${blankCount} em branco (não contam como erro)` : ""}
            </p>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center", marginTop: 8 }}>
              {sLastWrongCount > 0 && (
                <button
                  type="button"
                  className="ce-btn ce-btn-primary"
                  onClick={onGoToMistakes}
                >
                  <RotateCcw size={15} />
                  Refazer as {sLastWrongCount} errada(s) na Revisão
                </button>
              )}
              <button
                type="button"
                className="ce-btn ce-btn-secondary"
                onClick={() => setExamItems([])}
              >
                <RotateCcw size={15} />
                Novo simulado
              </button>
            </div>
          </div>

          <div className="ce-prep-subeditor">
            <strong>Desempenho por assunto</strong>
            <div className="ce-prep-breakdown-list">
              {Object.entries(breakdownByTopic).map(([topicLabel, stat]) => {
                const tPct = stat.total > 0 ? Math.round((stat.correct / stat.total) * 100) : null;
                return (
                  <div key={topicLabel} className="ce-prep-breakdown-item">
                    <span>{topicLabel}</span>
                    <strong>
                      {tPct !== null ? `${stat.correct}/${stat.total} (${tPct}%)` : "Em branco"}
                      {stat.blank > 0 && stat.total > 0 ? ` · ${stat.blank} em branco` : ""}
                    </strong>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="ce-prep-subeditor">
            <strong>Gabarito comentado</strong>
            <div className="ce-prep-cards-editor-list">
              {examItems.map((it, idx) => {
                const chosen = sAnswers[it.question.id];
                const isOk = chosen === it.question.correctIndex;
                return (
                  <div key={it.question.id} className="ce-prep-card-row">
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      {chosen === undefined ? (
                        <HelpCircle size={16} style={{ color: "var(--text-muted)" }} />
                      ) : isOk ? (
                        <CheckCircle2 size={16} style={{ color: "#22c55e" }} />
                      ) : (
                        <XCircle size={16} style={{ color: "#ef4444" }} />
                      )}
                      <strong>
                        Q{idx + 1}. {it.question.stem}
                      </strong>
                    </div>
                    <p className="ce-muted" style={{ fontSize: 13, margin: 0 }}>
                      Sua resposta:{" "}
                      <strong>
                        {chosen !== undefined
                          ? `${String.fromCharCode(65 + chosen)}) ${it.question.options[chosen]}`
                          : "Em branco"}
                      </strong>{" "}
                      · Correta:{" "}
                      <strong>
                        {String.fromCharCode(65 + it.question.correctIndex)}){" "}
                        {it.question.options[it.question.correctIndex]}
                      </strong>
                    </p>
                    {it.question.explanation && (
                      <p style={{ fontSize: 13, margin: 0 }}>{it.question.explanation}</p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      );
    }

    return (
      <section className="ce-surface ce-prep-player-shell">
        <div className="ce-prep-player-head">
          <div>
            <span className="ce-badge">{runningTitle}</span>
            <h3 style={{ margin: "6px 0 2px" }}>
              Questão {currentIdx + 1} de {examItems.length}
            </h3>
            <p className="ce-muted" style={{ fontSize: 12, margin: 0 }}>
              Respondidas: {answeredList.length}/{examItems.length} · {current.topicLabel}
            </p>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <span
              className="ce-badge"
              style={{
                borderColor: secondsLeft <= 60 ? "rgba(239,68,68,0.5)" : "var(--border-accent)",
              }}
            >
              <Clock size={13} />
              {secondsLeft > 0 ? formatTimer(secondsLeft) : "Tempo esgotado"}
            </span>
            <button
              type="button"
              className="ce-btn ce-btn-primary"
              onClick={() => void handleFinishSimulado()}
            >
              Finalizar simulado
            </button>
            <button
              type="button"
              className="ce-btn ce-btn-ghost"
              onClick={() => setExamItems([])}
            >
              Cancelar
            </button>
          </div>
        </div>

        <div className="ce-prep-sim-nav" aria-label="Navegação das questões do simulado">
          {examItems.map((it, idx) => {
            const isCurr = idx === currentIdx;
            const hasAns = sAnswers[it.question.id] !== undefined;
            return (
              <button
                key={it.question.id}
                type="button"
                className={`ce-prep-sim-pill ${isCurr ? "is-current" : ""} ${
                  hasAns ? "is-answered" : ""
                }`}
                onClick={() => setCurrentIdx(idx)}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>

        <div className="ce-prep-question-stage">
          <p className="ce-prep-question-stem">{current.question.stem}</p>
          <div className="ce-prep-options-list">
            {current.question.options.map((opt, idx) => {
              const isSelected = sAnswers[current.question.id] === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  className={`ce-prep-option-btn ${isSelected ? "is-selected" : ""}`}
                  onClick={() =>
                    setSAnswers(prev => {
                      const next = { ...prev };
                      if (isSelected) {
                        delete next[current.question.id];
                      } else {
                        next[current.question.id] = idx;
                      }
                      return next;
                    })
                  }
                >
                  <span className="ce-prep-option-letter">{String.fromCharCode(65 + idx)}</span>
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>
          <div className="ce-prep-question-nav">
            <button
              type="button"
              className="ce-btn ce-btn-secondary"
              disabled={currentIdx === 0}
              onClick={() => setCurrentIdx(i => Math.max(0, i - 1))}
            >
              Anterior
            </button>
            {currentIdx + 1 < examItems.length ? (
              <button
                type="button"
                className="ce-btn ce-btn-primary"
                onClick={() => setCurrentIdx(i => Math.min(examItems.length - 1, i + 1))}
              >
                Próxima
              </button>
            ) : (
              <button
                type="button"
                className="ce-btn ce-btn-primary"
                onClick={() => void handleFinishSimulado()}
              >
                Entregar e corrigir
              </button>
            )}
          </div>
        </div>
      </section>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {/* Cabeçalho visual com seletor claro de modalidade */}
      <section className="ce-surface ce-prep-sim-banner">
        <div className="ce-prep-sim-banner-main">
          <div>
            <span className="ce-badge">
              <Timer size={12} /> Prática & Simulados
            </span>
            <h2 style={{ margin: "6px 0 4px", fontSize: 20 }}>
              Praticar questões ou simular uma prova
            </h2>
            <p className="ce-muted" style={{ fontSize: 13, margin: 0, maxWidth: 680 }}>
              Escolha <strong>Prática livre</strong> para conferir o comentário a cada resposta, ou{" "}
              <strong>Simulado cronometrado</strong> para iniciar uma prova pronta com tempo
              definido. Questões erradas entram automaticamente na{" "}
              <strong>Revisão de erros</strong>.
            </p>
          </div>

          <div className="ce-prep-sim-banner-svg" aria-hidden="true">
            <svg width="112" height="84" viewBox="0 0 112 84" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect x="10" y="14" width="66" height="54" rx="12" fill="rgba(139,92,246,0.12)" stroke="rgba(139,92,246,0.34)" />
              <path d="M22 30H54M22 41H46M22 52H38" stroke="rgba(226,232,240,0.65)" strokeWidth="2.2" strokeLinecap="round" />
              <circle cx="78" cy="46" r="24" fill="rgba(15,23,42,0.9)" stroke="rgba(34,211,238,0.5)" strokeWidth="2" />
              <path d="M78 34V46L86 51" stroke="#22D3EE" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M72 18H84" stroke="rgba(34,211,238,0.6)" strokeWidth="2.4" strokeLinecap="round" />
              <circle cx="96" cy="18" r="3" fill="#A78BFA" fillOpacity="0.8" />
              <circle cx="16" cy="70" r="2.5" fill="#22D3EE" fillOpacity="0.6" />
            </svg>
          </div>
        </div>

        <div className="ce-prep-mode-switch" role="tablist" aria-label="Modalidade de prática">
          <button
            type="button"
            role="tab"
            aria-selected={mode === "practice"}
            className={`ce-prep-mode-pill ${mode === "practice" ? "is-active" : ""}`}
            onClick={() => setMode("practice")}
          >
            <HelpCircle size={15} />
            Prática livre
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "simulado"}
            className={`ce-prep-mode-pill ${mode === "simulado" ? "is-active" : ""}`}
            onClick={() => setMode("simulado")}
          >
            <Timer size={15} />
            Simulado cronometrado
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "manage"}
            className={`ce-prep-mode-pill ${mode === "manage" ? "is-active" : ""}`}
            onClick={() => setMode("manage")}
          >
            <Settings2 size={15} />
            Criar / Editar bancos ({questionBanks.length})
          </button>
        </div>
      </section>

      {mode === "manage" ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <section className="ce-surface ce-prep-integration-strip">
            <div style={{ fontSize: 13 }}>
              <strong>Configurar simulado cronometrado:</strong> monte e salve modelos de prova
              com tempo e bancos específicos para aparecerem na aba de simulados.
            </div>
            <button
              type="button"
              className="ce-btn ce-btn-secondary"
              onClick={() => setSimConfigOpen(prev => !prev)}
            >
              <BookmarkPlus size={15} />
              {simConfigOpen ? "Ocultar configurador" : "Novo simulado cronometrado"}
            </button>
          </section>

          {simConfigOpen && (
            <section className="ce-surface ce-prep-editor">
              <h4 style={{ margin: 0 }}>Configurar simulado cronometrado</h4>

              <div className="ce-prep-meta-grid">
                <div className="ce-prep-field ce-prep-field-full">
                  <label className="ce-prep-label" htmlFor="sim-title">
                    Nome do simulado
                  </label>
                  <input
                    id="sim-title"
                    className="ce-input"
                    value={presetTitle}
                    onChange={e => setPresetTitle(e.target.value)}
                    placeholder="Ex.: Simulado Diagnóstico — Redes & Segurança"
                  />
                </div>

                <div className="ce-prep-field">
                  <label className="ce-prep-label" htmlFor="sim-comp">
                    Área / Competência (opcional)
                  </label>
                  <select
                    id="sim-comp"
                    className="ce-input ce-prep-select"
                    value={selectedCompFilter}
                    onChange={e => setSelectedCompFilter(e.target.value)}
                  >
                    <option value="ALL">Todas as áreas selecionadas</option>
                    {course.siacCompetencies.map(c => (
                      <option key={c.id} value={c.id}>
                        {c.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="ce-prep-field">
                  <label className="ce-prep-label" htmlFor="sim-qcount">
                    Questões (disponíveis: {availableSimuladoPool.length})
                  </label>
                  <input
                    id="sim-qcount"
                    type="number"
                    min={1}
                    max={Math.max(1, availableSimuladoPool.length)}
                    className="ce-input"
                    value={questionCount}
                    onChange={e => setQuestionCount(Math.max(1, Number(e.target.value) || 1))}
                  />
                </div>

                <div className="ce-prep-field">
                  <label className="ce-prep-label" htmlFor="sim-minutes">
                    Tempo limite (minutos)
                  </label>
                  <input
                    id="sim-minutes"
                    type="number"
                    min={1}
                    max={240}
                    className="ce-input"
                    value={durationMinutes}
                    onChange={e => setDurationMinutes(Math.max(1, Number(e.target.value) || 5))}
                  />
                </div>
              </div>

              <div className="ce-prep-subeditor">
                <strong>Bancos incluídos</strong>
                <div style={{ display: "flex", flexDirection: "column", gap: 6, marginTop: 8 }}>
                  {questionBanks.map(b => {
                    const qLen =
                      b.payload.kind === "question-bank" ? b.payload.questions.length : 0;
                    const topic = resolveCurriculumContext(course, {
                      subjectId: b.subjectId,
                      blockId: b.blockId,
                    }).topicLabel;
                    return (
                      <label key={b.id} className="ce-prep-checkbox-row">
                        <input
                          type="checkbox"
                          checked={selectedBankIds.includes(b.id)}
                          onChange={() =>
                            setSelectedBankIds(prev =>
                              prev.includes(b.id)
                                ? prev.filter(id => id !== b.id)
                                : [...prev, b.id]
                            )
                          }
                        />
                        <span>
                          <strong>{b.title}</strong> ({qLen} questões · {topic})
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="ce-prep-editor-foot">
                <button
                  type="button"
                  className="ce-btn ce-btn-secondary"
                  onClick={() => void handleSavePreset()}
                >
                  <BookmarkPlus size={15} />
                  Salvar simulado
                </button>
                <button
                  type="button"
                  className="ce-btn ce-btn-primary"
                  onClick={handleStartCustomSimulado}
                  disabled={availableSimuladoPool.length === 0}
                >
                  <Play size={15} />
                  Testar agora ({Math.min(questionCount, availableSimuladoPool.length)} questões)
                </button>
              </div>
            </section>
          )}

          <PrepQuestionsPanel course={course} onGoToBiblioteca={onGoToBiblioteca} />
        </div>
      ) : questionBanks.length === 0 ? (
        <section className="ce-surface ce-prep-empty-state">
          <Sparkles size={30} style={{ color: "var(--accent-secondary)" }} />
          <h3>Ainda não há bancos de questões neste dispositivo</h3>
          <p className="ce-muted" style={{ maxWidth: 500 }}>
            Importe um pacote de questões na <strong>Biblioteca</strong> para liberar a prática
            livre e os simulados.
          </p>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center" }}>
            <button
              type="button"
              className="ce-btn ce-btn-primary"
              onClick={onGoToBiblioteca}
            >
              <Library size={15} />
              Ir para a Biblioteca
            </button>
          </div>
        </section>
      ) : mode === "practice" ? (
        <>
          <div className="ce-prep-cards-grid">
            {questionBanks.map(bank => {
              const count =
                bank.payload.kind === "question-bank" ? bank.payload.questions.length : 0;
              const topic = resolveCurriculumContext(course, {
                subjectId: bank.subjectId,
                blockId: bank.blockId,
              }).topicLabel;
              const isImported = Boolean(bank.importMeta || bank.origin === "community-shared");
              return (
                <article key={bank.id} className="ce-surface ce-prep-material-card">
                  <div className="ce-prep-material-top">
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span className="ce-prep-card-svg-badge" aria-hidden="true">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                          <rect x="4" y="4" width="16" height="16" rx="4" stroke="currentColor" strokeWidth="1.8" />
                          <path d="M8.5 9.5H15.5M8.5 13.5H13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                        </svg>
                      </span>
                      <span className="ce-badge">{topic}</span>
                    </div>
                    <span className="ce-badge">
                      {count} {count === 1 ? "questão" : "questões"}
                    </span>
                  </div>
                  <h4 style={{ margin: "6px 0 4px" }}>{bank.title}</h4>
                  <p className="ce-muted" style={{ fontSize: 13, margin: 0, flex: 1 }}>
                    {bank.description || "Prática com feedback comentado por questão."}
                  </p>
                  <div className="ce-prep-material-meta">
                    <span>{isImported ? "Importado por arquivo" : "Criado aqui"}</span>
                    <span>Autor: {bank.author.name}</span>
                    <span>{bank.difficulty}</span>
                  </div>
                  <div className="ce-prep-material-actions">
                    <button
                      type="button"
                      className="ce-btn ce-btn-primary"
                      onClick={() => startPractice(bank)}
                    >
                      <Play size={14} />
                      Praticar questões
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {savedPresets.length === 0 ? (
            <section className="ce-surface ce-prep-empty-state">
              <div className="ce-prep-sim-empty-svg" aria-hidden="true">
                <svg width="72" height="72" viewBox="0 0 72 72" fill="none">
                  <circle cx="36" cy="38" r="24" fill="rgba(34,211,238,0.08)" stroke="rgba(34,211,238,0.4)" strokeWidth="2" />
                  <path d="M36 26V38L44 43" stroke="#22D3EE" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M29 10H43" stroke="#A78BFA" strokeWidth="2.5" strokeLinecap="round" />
                </svg>
              </div>
              <h3>Nenhum simulado pronto salvo ainda</h3>
              <p className="ce-muted" style={{ maxWidth: 520 }}>
                Você pode iniciar agora um simulado rápido com as questões disponíveis ou montar
                um modelo personalizado no editor de bancos.
              </p>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center" }}>
                <button
                  type="button"
                  className="ce-btn ce-btn-primary"
                  onClick={handleStartCustomSimulado}
                  disabled={availableSimuladoPool.length === 0}
                >
                  <Play size={15} />
                  Iniciar simulado rápido ({Math.min(questionCount, availableSimuladoPool.length)}{" "}
                  questões)
                </button>
                <button
                  type="button"
                  className="ce-btn ce-btn-secondary"
                  onClick={() => {
                    setSimConfigOpen(true);
                    setMode("manage");
                  }}
                >
                  <Settings2 size={15} />
                  Configurar no editor
                </button>
              </div>
            </section>
          ) : (
            <div className="ce-prep-cards-grid">
              {savedPresets.map(preset => {
                const cfg =
                  preset.payload.kind === "simulado" ? preset.payload.simulado : undefined;
                return (
                  <article key={preset.id} className="ce-surface ce-prep-sim-card">
                    <div className="ce-prep-sim-card-top">
                      <div className="ce-prep-sim-card-svg" aria-hidden="true">
                        <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
                          <circle cx="18" cy="19" r="11" stroke="currentColor" strokeWidth="1.8" />
                          <path d="M18 13V19L22 21.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                          <path d="M14.5 5.5H21.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                        </svg>
                      </div>
                      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                        {cfg && (
                          <>
                            <span className="ce-badge">{cfg.questionCount} questões</span>
                            <span className="ce-badge">{cfg.durationMinutes} min</span>
                          </>
                        )}
                      </div>
                    </div>

                    <h4 style={{ margin: "4px 0" }}>{preset.title}</h4>
                    <p className="ce-muted" style={{ fontSize: 13, margin: 0, flex: 1 }}>
                      {preset.description}
                    </p>

                    <div className="ce-prep-material-actions">
                      <button
                        type="button"
                        className="ce-btn ce-btn-primary"
                        onClick={() => launchPreset(preset)}
                      >
                        <Play size={14} />
                        Iniciar simulado
                      </button>
                      <button
                        type="button"
                        className="ce-btn ce-btn-ghost"
                        onClick={() => void deletePrepMaterial(preset.id)}
                        aria-label={`Excluir simulado ${preset.title}`}
                        title="Excluir simulado"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          <section className="ce-surface ce-prep-integration-strip">
            <div style={{ fontSize: 13 }}>
              <strong>Precisa de um simulado sob medida?</strong> A criação e os ajustes de tempo
              ou bancos ficam organizados no editor.
            </div>
            <button
              type="button"
              className="ce-btn ce-btn-secondary"
              onClick={() => {
                setSimConfigOpen(true);
                setMode("manage");
              }}
            >
              <Settings2 size={14} />
              Configurar no editor de bancos
            </button>
          </section>
        </div>
      )}
    </div>
  );
};
