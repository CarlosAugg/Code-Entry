import React, { useEffect, useMemo, useState } from "react";
import {
  BookmarkPlus,
  CheckCircle2,
  Clock,
  Layers,
  Play,
  RotateCcw,
  ShieldAlert,
  Timer,
  Trash2,
  XCircle,
} from "lucide-react";
import { usePlatform } from "../../context/PlatformContext";
import type {
  PreparationCourse,
  QuestionItem,
  StudyMaterialRecord,
} from "../../types/preparation";

interface PrepSimuladosPanelProps {
  course: PreparationCourse;
  onGoToQuestions: () => void;
}

interface SimuladoEntry {
  question: QuestionItem;
  bankId: string;
  bankTitle: string;
  blockId?: string;
}

export const PrepSimuladosPanel: React.FC<PrepSimuladosPanelProps> = ({
  course,
  onGoToQuestions,
}) => {
  const { data, savePrepMaterial, deletePrepMaterial, recordPrepAttempt, pushToast } =
    usePlatform();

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

  const [selectedBankIds, setSelectedBankIds] = useState<string[]>(() =>
    questionBanks.map(b => b.id)
  );
  const [selectedBlockFilter, setSelectedBlockFilter] = useState<string>("ALL");
  const [questionCount, setQuestionCount] = useState<number>(10);
  const [durationMinutes, setDurationMinutes] = useState<number>(20);
  const [presetTitle, setPresetTitle] = useState<string>("");

  // Runner state
  const [runningTitle, setRunningTitle] = useState<string>("");
  const [runningPresetId, setRunningPresetId] = useState<string | undefined>(undefined);
  const [examItems, setExamItems] = useState<SimuladoEntry[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [startedAt, setStartedAt] = useState(0);
  const [submitted, setSubmitted] = useState(false);

  // Sync newly added banks automatically if nothing was deselected yet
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

  // Timer countdown when exam is running
  useEffect(() => {
    if (examItems.length === 0 || submitted || secondsLeft <= 0) return;
    const timer = window.setInterval(() => {
      setSecondsLeft(prev => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [examItems.length, secondsLeft, submitted]);

  const availablePool = useMemo<SimuladoEntry[]>(() => {
    const entries: SimuladoEntry[] = [];
    for (const bank of questionBanks) {
      if (!selectedBankIds.includes(bank.id)) continue;
      if (selectedBlockFilter !== "ALL" && bank.blockId !== selectedBlockFilter) continue;
      if (bank.payload.kind !== "question-bank") continue;
      for (const q of bank.payload.questions) {
        entries.push({
          question: q,
          bankId: bank.id,
          bankTitle: bank.title,
          blockId: bank.blockId,
        });
      }
    }
    return entries;
  }, [questionBanks, selectedBankIds, selectedBlockFilter]);

  const toggleBank = (bankId: string) => {
    setSelectedBankIds(prev =>
      prev.includes(bankId) ? prev.filter(id => id !== bankId) : [...prev, bankId]
    );
  };

  const launchExam = (entries: SimuladoEntry[], title: string, minutes: number, presetId?: string) => {
    if (entries.length === 0) {
      pushToast(
        "Nenhuma questão disponível neste filtro",
        "Selecione ao menos um banco de questões ou ajuste o filtro de bloco.",
        "info"
      );
      return;
    }
    const targetCount = Math.min(Math.max(1, questionCount), entries.length);
    const chosen = entries.slice(0, targetCount);
    setExamItems(chosen);
    setRunningTitle(title);
    setRunningPresetId(presetId);
    setCurrentIdx(0);
    setAnswers({});
    setSecondsLeft(Math.max(60, minutes * 60));
    setStartedAt(Date.now());
    setSubmitted(false);
  };

  const handleStartCustom = () => {
    const title =
      presetTitle.trim() ||
      `Simulado ${course.shortTitle} (${Math.min(questionCount, availablePool.length)} questões)`;
    launchExam(availablePool, title, durationMinutes);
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
    const now = new Date().toISOString();
    await savePrepMaterial({
      id: `sim-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
      kind: "simulado",
      title,
      description: `${questionCount} questões · ${durationMinutes} min · ${selectedBankIds.length} banco(s)`,
      examId: course.examId,
      courseId: course.id,
      blockId: selectedBlockFilter !== "ALL" ? selectedBlockFilter : undefined,
      category: "Simulado Personalizado",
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
      provenanceNote: "Configuração de simulado montada sobre bancos locais do módulo Preparação.",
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
          blockIds: selectedBlockFilter !== "ALL" ? [selectedBlockFilter] : [],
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
    for (const bank of questionBanks) {
      if (!cfg.questionBankIds.includes(bank.id)) continue;
      if (cfg.blockIds.length > 0 && (!bank.blockId || !cfg.blockIds.includes(bank.blockId))) {
        continue;
      }
      if (bank.payload.kind !== "question-bank") continue;
      for (const q of bank.payload.questions) {
        entries.push({ question: q, bankId: bank.id, bankTitle: bank.title, blockId: bank.blockId });
      }
    }
    launchExam(entries, preset.title, cfg.durationMinutes, preset.id);
  };

  const handleFinishSimulado = async () => {
    if (submitted || examItems.length === 0) return;
    let correctItems = 0;
    const breakdown: Record<string, { total: number; correct: number }> = {};

    for (const item of examItems) {
      const isRight = answers[item.question.id] === item.question.correctIndex;
      if (isRight) correctItems += 1;
      const bKey = item.blockId || "geral";
      if (!breakdown[bKey]) breakdown[bKey] = { total: 0, correct: 0 };
      breakdown[bKey].total += 1;
      if (isRight) breakdown[bKey].correct += 1;
    }

    const totalItems = examItems.length;
    const scorePercent = Math.round((correctItems / totalItems) * 100);
    const durationSec = Math.max(1, Math.round((Date.now() - startedAt) / 1000));
    setSubmitted(true);

    await recordPrepAttempt({
      examId: course.examId,
      courseId: course.id,
      materialId: runningPresetId,
      kind: "simulado",
      title: runningTitle,
      totalItems,
      correctItems,
      scorePercent,
      durationSec,
      breakdownByBlock: breakdown,
    });
  };

  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  // Running or submitted exam view
  if (examItems.length > 0) {
    const current = examItems[currentIdx];
    const totalAnswered = examItems.filter(it => answers[it.question.id] !== undefined).length;
    const correctTotal = examItems.filter(
      it => answers[it.question.id] === it.question.correctIndex
    ).length;

    if (submitted) {
      const pct = Math.round((correctTotal / examItems.length) * 100);
      const breakdownRows = Object.entries(
        examItems.reduce<Record<string, { total: number; correct: number }>>((acc, item) => {
          const key = item.blockId || "geral";
          if (!acc[key]) acc[key] = { total: 0, correct: 0 };
          acc[key].total += 1;
          if (answers[item.question.id] === item.question.correctIndex) acc[key].correct += 1;
          return acc;
        }, {})
      );

      return (
        <section className="ce-surface ce-prep-player-shell">
          <div className="ce-prep-session-summary">
            <CheckCircle2 size={36} style={{ color: "var(--accent-primary)" }} />
            <h3 style={{ margin: "4px 0" }}>Resultado do {runningTitle}</h3>
            <p className="ce-muted">
              Pontuação: <strong>{pct}%</strong> ({correctTotal} de {examItems.length} acertos)
            </p>
          </div>

          <div className="ce-prep-subeditor">
            <strong>Desempenho por bloco</strong>
            <div className="ce-prep-breakdown-list">
              {breakdownRows.map(([blockId, stat]) => {
                const blk = course.blocks.find(b => b.id === blockId);
                const label = blk ? `Bloco ${blk.code} — ${blk.title}` : "Geral do curso";
                const bPct = Math.round((stat.correct / stat.total) * 100);
                return (
                  <div key={blockId} className="ce-prep-breakdown-item">
                    <span>{label}</span>
                    <strong>
                      {stat.correct}/{stat.total} ({bPct}%)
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
                const chosen = answers[it.question.id];
                const isOk = chosen === it.question.correctIndex;
                return (
                  <div key={it.question.id} className="ce-prep-card-row">
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      {isOk ? (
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
                          : "Não respondida"}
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

          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", flexWrap: "wrap" }}>
            <button
              type="button"
              className="ce-btn ce-btn-secondary"
              onClick={() => setExamItems([])}
            >
              <RotateCcw size={15} />
              Configurar novo simulado
            </button>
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
            <p className="ce-muted" style={{ fontSize: 12 }}>
              Respondidas: {totalAnswered}/{examItems.length} · Fonte: {current.bankTitle}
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
              {formatTimer(secondsLeft)}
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

        {/* Navegador de questões */}
        <div className="ce-prep-sim-nav" aria-label="Navegação das questões do simulado">
          {examItems.map((it, idx) => {
            const isCurr = idx === currentIdx;
            const hasAns = answers[it.question.id] !== undefined;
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
              const isSelected = answers[current.question.id] === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  className={`ce-prep-option-btn ${isSelected ? "is-selected" : ""}`}
                  onClick={() =>
                    setAnswers(prev => ({ ...prev, [current.question.id]: idx }))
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
      <section className="ce-surface ce-prep-toolbar">
        <div>
          <h3 style={{ margin: 0, display: "flex", alignItems: "center", gap: 8 }}>
            <Timer size={18} />
            Simulados Personalizados ({course.shortTitle})
          </h3>
          <p className="ce-muted" style={{ fontSize: 13, margin: "4px 0 0" }}>
            Monte provas cronometradas combinando seus bancos de questões e visualize o desempenho
            por bloco da matriz SAEP.
          </p>
        </div>
      </section>

      {questionBanks.length === 0 ? (
        <section className="ce-surface ce-prep-empty-state">
          <ShieldAlert size={28} style={{ color: "var(--accent-primary)" }} />
          <h4>Ainda não há questões disponíveis para gerar um simulado</h4>
          <p className="ce-muted">
            Os simulados consomem questões reais dos seus Bancos de Questões (ou arquivos JSON
            importados na Biblioteca). Crie ou importe um banco para liberar a montagem de provas.
          </p>
          <button type="button" className="ce-btn ce-btn-primary" onClick={onGoToQuestions}>
            <Layers size={15} />
            Ir para Bancos de Questões
          </button>
        </section>
      ) : (
        <div className="ce-prep-sim-config-grid">
          <section className="ce-surface ce-prep-editor">
            <h4 style={{ margin: 0 }}>Configurar novo simulado</h4>

            <div className="ce-prep-meta-grid">
              <div className="ce-prep-field ce-prep-field-full">
                <label className="ce-prep-label" htmlFor="sim-title">
                  Nome do simulado / modelo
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
                <label className="ce-prep-label" htmlFor="sim-block">
                  Recorte de bloco
                </label>
                <select
                  id="sim-block"
                  className="ce-input ce-prep-select"
                  value={selectedBlockFilter}
                  onChange={e => setSelectedBlockFilter(e.target.value)}
                >
                  <option value="ALL">Todos os blocos selecionados</option>
                  {course.blocks.map(b => (
                    <option key={b.id} value={b.id}>
                      Bloco {b.code} — {b.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="ce-prep-field">
                <label className="ce-prep-label" htmlFor="sim-qcount">
                  Quantidade máxima de questões (disponíveis: {availablePool.length})
                </label>
                <input
                  id="sim-qcount"
                  type="number"
                  min={1}
                  max={Math.max(1, availablePool.length)}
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
                  return (
                    <label key={b.id} className="ce-prep-checkbox-row">
                      <input
                        type="checkbox"
                        checked={selectedBankIds.includes(b.id)}
                        onChange={() => toggleBank(b.id)}
                      />
                      <span>
                        <strong>{b.title}</strong> ({qLen} questões · {b.category})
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
                Salvar configuração
              </button>
              <button
                type="button"
                className="ce-btn ce-btn-primary"
                onClick={handleStartCustom}
                disabled={availablePool.length === 0}
              >
                <Play size={15} />
                Iniciar simulado ({Math.min(questionCount, availablePool.length)} questões)
              </button>
            </div>
          </section>

          {savedPresets.length > 0 && (
            <section className="ce-surface ce-prep-editor">
              <h4 style={{ margin: 0 }}>Simulados salvos ({savedPresets.length})</h4>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {savedPresets.map(preset => (
                  <div key={preset.id} className="ce-prep-card-row">
                    <div className="ce-prep-card-row-head">
                      <strong>{preset.title}</strong>
                      <div style={{ display: "flex", gap: 6 }}>
                        <button
                          type="button"
                          className="ce-btn ce-btn-primary"
                          onClick={() => launchPreset(preset)}
                        >
                          <Play size={14} />
                          Aplicar
                        </button>
                        <button
                          type="button"
                          className="ce-btn ce-btn-ghost"
                          onClick={() => void deletePrepMaterial(preset.id)}
                          aria-label={`Excluir simulado ${preset.title}`}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                    <p className="ce-muted" style={{ fontSize: 12, margin: 0 }}>
                      {preset.description}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
};
