import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  ClipboardCheck,
  Download,
  Edit3,
  HelpCircle,
  Play,
  Plus,
  Trash2,
  X,
  XCircle,
} from "lucide-react";
import { usePlatform } from "../../context/PlatformContext";
import {
  exportMaterialBundle,
  MATERIAL_DIFFICULTIES,
  MATERIAL_LICENSE_LABELS,
  resolveCurriculumContext,
  validateQuestionItems,
} from "../../data/preparation";
import type {
  MaterialDifficulty,
  PrepMistakeInput,
  PreparationCourse,
  QuestionItem,
  StudyMaterialRecord,
} from "../../types/preparation";
import {
  PrepMaterialMetaFields,
  type MaterialMetaFormState,
} from "./PrepMaterialMetaFields";

interface PrepQuestionsPanelProps {
  course: PreparationCourse;
  defaultBlockId?: string;
  onGoToBiblioteca?: () => void;
}

const createEmptyMeta = (authorName: string, blockId = ""): MaterialMetaFormState => ({
  title: "",
  description: "",
  blockId,
  subjectId: "",
  difficulty: "Intermediário",
  tagsText: "",
  authorName: authorName || "Estudante",
  origin: "user-authorial",
  visibility: "private",
  license: "CC-BY-4.0",
  provenanceNote: "",
  rightsConfirmed: true,
  versionSummary: "",
});

function createBlankQuestion(index = 0): QuestionItem {
  return {
    id: `q-${Date.now().toString(36)}-${index}-${Math.random().toString(36).slice(2, 5)}`,
    stem: "",
    options: ["", "", "", ""],
    correctIndex: 0,
    explanation: "",
    difficulty: "Intermediário",
    sourceNote: "",
  };
}

export const PrepQuestionsPanel: React.FC<PrepQuestionsPanelProps> = ({
  course,
  defaultBlockId = "",
  onGoToBiblioteca,
}) => {
  const {
    data,
    savePrepMaterial,
    deletePrepMaterial,
    recordPrepAttempt,
    recordPrepMistakes,
    pushToast,
  } = usePlatform();

  const banks = useMemo(
    () =>
      (data.prepMaterials || []).filter(
        m =>
          m.kind === "question-bank" &&
          m.examId === course.examId &&
          m.courseId === course.id &&
          (!defaultBlockId || m.blockId === defaultBlockId)
      ),
    [course.examId, course.id, data.prepMaterials, defaultBlockId]
  );

  const [blockFilter, setBlockFilter] = useState<string>(defaultBlockId || "ALL");
  const [search, setSearch] = useState("");
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingBankId, setEditingBankId] = useState<string | null>(null);
  const [meta, setMeta] = useState<MaterialMetaFormState>(() =>
    createEmptyMeta(data.settings.displayName, defaultBlockId)
  );
  const [questions, setQuestions] = useState<QuestionItem[]>([createBlankQuestion(0)]);
  const [saving, setSaving] = useState(false);

  // Interactive practice state
  const [activeBank, setActiveBank] = useState<StudyMaterialRecord | null>(null);
  const [qIndex, setQIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [confirmedMap, setConfirmedMap] = useState<Record<string, boolean>>({});
  const [finished, setFinished] = useState(false);
  const [startedAt, setStartedAt] = useState(0);

  const filteredBanks = useMemo(() => {
    const q = search.trim().toLowerCase();
    return banks.filter(b => {
      if (blockFilter !== "ALL" && b.blockId !== blockFilter) return false;
      if (q) {
        const hay = `${b.title} ${b.description} ${b.tags.join(" ")} ${b.author.name}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [banks, blockFilter, search]);

  const openCreateEditor = () => {
    setEditingBankId(null);
    setMeta(createEmptyMeta(data.settings.displayName, defaultBlockId));
    setQuestions([createBlankQuestion(0)]);
    setEditorOpen(true);
  };

  const openEditEditor = (bank: StudyMaterialRecord) => {
    if (bank.payload.kind !== "question-bank") return;
    setEditingBankId(bank.id);
    setMeta({
      title: bank.title,
      description: bank.description,
      blockId: bank.blockId || "",
      subjectId: bank.subjectId || "",
      difficulty: bank.difficulty,
      tagsText: bank.tags.join(", "),
      authorName: bank.author.name,
      origin: bank.origin,
      visibility: bank.visibility,
      license: bank.license,
      provenanceNote: bank.provenanceNote,
      rightsConfirmed: bank.rightsConfirmed,
      versionSummary: "",
    });
    setQuestions(
      bank.payload.questions.length > 0
        ? bank.payload.questions.map(q => ({ ...q, options: [...q.options] }))
        : [createBlankQuestion(0)]
    );
    setEditorOpen(true);
  };

  const handleSaveBank = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!meta.title.trim()) {
      pushToast("Informe o título do banco de questões", "Defina um título para o banco.", "info");
      return;
    }

    const cleanedQuestions: QuestionItem[] = questions.map(q => ({
      ...q,
      stem: q.stem.trim(),
      options: q.options.map(o => o.trim()),
      explanation: q.explanation.trim(),
      sourceNote: q.sourceNote?.trim() || undefined,
    }));

    const validationError = validateQuestionItems(cleanedQuestions);
    if (validationError) {
      pushToast("Verifique as questões", validationError, "info");
      return;
    }

    const normalizedQuestions = cleanedQuestions.map(q => {
      const nonEmptyIndices: number[] = [];
      const compactOptions: string[] = [];
      q.options.forEach((opt, idx) => {
        if (opt) {
          nonEmptyIndices.push(idx);
          compactOptions.push(opt);
        }
      });
      const mappedCorrect = Math.max(0, nonEmptyIndices.indexOf(q.correctIndex));
      return {
        ...q,
        options: compactOptions,
        correctIndex: mappedCorrect,
      };
    });

    setSaving(true);
    try {
      const existing = editingBankId ? banks.find(b => b.id === editingBankId) : undefined;
      const now = new Date().toISOString();
      const targetBlock = course.blocks.find(b => b.id === meta.blockId);

      const record: StudyMaterialRecord & { _versionSummary?: string } = {
        id:
          existing?.id ||
          `qbank-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
        kind: "question-bank",
        title: meta.title.trim(),
        description: meta.description.trim(),
        examId: course.examId,
        courseId: course.id,
        blockId: meta.blockId || undefined,
        subjectId: meta.subjectId || undefined,
        category: targetBlock ? `Bloco ${targetBlock.code} — ${targetBlock.title}` : course.shortTitle,
        difficulty: meta.difficulty,
        tags: meta.tagsText
          .split(",")
          .map(t => t.trim())
          .filter(Boolean),
        author: {
          id: existing?.author.id || "local-user",
          name: meta.authorName.trim() || "Estudante",
          role: "student",
        },
        origin: meta.origin,
        visibility: meta.visibility,
        license: meta.license,
        provenanceNote: meta.provenanceNote.trim() || "Banco autoral criado no módulo Preparação.",
        rightsConfirmed: meta.rightsConfirmed,
        version: existing?.version || 1,
        versionHistory: existing?.versionHistory || [],
        moderationStatus: existing?.moderationStatus || "clean",
        reports: existing?.reports || [],
        verifiedByCurator: existing?.verifiedByCurator || false,
        createdAt: existing?.createdAt || now,
        updatedAt: now,
        payload: {
          kind: "question-bank",
          questions: normalizedQuestions,
        },
        _versionSummary: meta.versionSummary.trim() || undefined,
      };

      await savePrepMaterial(record);
      setEditorOpen(false);
    } finally {
      setSaving(false);
    }
  };

  const handleExportJson = (bank: StudyMaterialRecord) => {
    const json = exportMaterialBundle(bank);
    const blob = new Blob([json], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${bank.id}.ceprep.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const startPractice = (bank: StudyMaterialRecord) => {
    if (bank.payload.kind !== "question-bank" || bank.payload.questions.length === 0) return;
    setActiveBank(bank);
    setQIndex(0);
    setAnswers({});
    setConfirmedMap({});
    setFinished(false);
    setStartedAt(Date.now());
  };

  const finishPractice = async () => {
    if (!activeBank || activeBank.payload.kind !== "question-bank") return;
    const items = activeBank.payload.questions;
    let answeredItems = 0;
    let correctItems = 0;
    let unclassifiedTotal = 0;
    let unclassifiedCorrect = 0;
    const breakdownByBlock: Record<string, { total: number; correct: number }> = {};
    const wrongEntries: PrepMistakeInput[] = [];

    for (const q of items) {
      const chosen = answers[q.id];
      if (chosen === undefined) continue;
      answeredItems += 1;
      const isRight = chosen === q.correctIndex;
      if (isRight) correctItems += 1;
      const ctx = resolveCurriculumContext(course, {
        subtopicId: q.subtopicId,
        subjectId: activeBank.subjectId,
        blockId: activeBank.blockId,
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

      if (!isRight && chosen >= 0 && chosen < q.options.length) {
        wrongEntries.push({
          examId: course.examId,
          courseId: course.id,
          materialId: activeBank.id,
          materialTitle: activeBank.title,
          materialOrigin: activeBank.origin,
          materialAuthorName: activeBank.author.name,
          questionId: q.id,
          stem: q.stem,
          options: q.options,
          correctIndex: q.correctIndex,
          lastChosenIndex: chosen,
          explanation: q.explanation,
          difficulty: q.difficulty,
          blockId: ctx.block?.id,
          subjectId: ctx.subject?.id,
          subtopicId: ctx.subtopic?.id,
          topicLabel: ctx.topicLabel,
          sourceNote: q.sourceNote,
        });
      }
    }

    const totalItems = items.length;
    const blankItems = Math.max(0, totalItems - answeredItems);
    const scorePercent =
      answeredItems > 0 ? Math.round((correctItems / answeredItems) * 100) : 0;
    const durationSec = Math.max(1, Math.round((Date.now() - startedAt) / 1000));
    setFinished(true);

    if (wrongEntries.length > 0) {
      await recordPrepMistakes(wrongEntries);
    }

    await recordPrepAttempt({
      examId: course.examId,
      courseId: course.id,
      blockId: activeBank.blockId,
      materialId: activeBank.id,
      kind: "question",
      title: activeBank.title,
      totalItems,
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

  if (activeBank && activeBank.payload.kind === "question-bank") {
    const qList = activeBank.payload.questions;
    const currentQ = qList[qIndex];
    const selectedOption = answers[currentQ.id];
    const isConfirmed = Boolean(confirmedMap[currentQ.id]);
    const correctCount = qList.filter(q => answers[q.id] === q.correctIndex).length;

    return (
      <section className="ce-surface ce-prep-player-shell">
        <div className="ce-prep-player-head">
          <div>
            <span className="ce-badge">{activeBank.category}</span>
            <h3 style={{ margin: "6px 0 2px" }}>{activeBank.title}</h3>
            <p className="ce-muted" style={{ fontSize: 13 }}>
              Questão {qIndex + 1} de {qList.length} · Dificuldade: {currentQ.difficulty}
            </p>
          </div>
          <button
            type="button"
            className="ce-btn ce-btn-ghost"
            onClick={() => setActiveBank(null)}
          >
            <X size={15} />
            Sair
          </button>
        </div>

        {!finished ? (
          <div className="ce-prep-question-stage">
            <p className="ce-prep-question-stem">{currentQ.stem}</p>
            <div className="ce-prep-options-list">
              {currentQ.options.map((opt, idx) => {
                const letter = String.fromCharCode(65 + idx);
                const isSelected = selectedOption === idx;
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
                    onClick={() => setAnswers(prev => ({ ...prev, [currentQ.id]: idx }))}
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
                  selectedOption === currentQ.correctIndex ? "is-correct" : "is-wrong"
                }`}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: 600 }}>
                  {selectedOption === currentQ.correctIndex ? (
                    <>
                      <CheckCircle2 size={16} /> Resposta correta!
                    </>
                  ) : (
                    <>
                      <XCircle size={16} /> Resposta incorreta. Gabarito:{" "}
                      {String.fromCharCode(65 + currentQ.correctIndex)}
                    </>
                  )}
                </div>
                {currentQ.explanation && (
                  <p style={{ margin: "6px 0 0", fontSize: 13 }}>{currentQ.explanation}</p>
                )}
                {currentQ.sourceNote && (
                  <p className="ce-muted" style={{ margin: "4px 0 0", fontSize: 12 }}>
                    Fonte/referência: {currentQ.sourceNote}
                  </p>
                )}
              </div>
            )}

            <div className="ce-prep-question-nav">
              {!isConfirmed ? (
                <button
                  type="button"
                  className="ce-btn ce-btn-primary"
                  disabled={selectedOption === undefined}
                  onClick={() => setConfirmedMap(prev => ({ ...prev, [currentQ.id]: true }))}
                >
                  <ClipboardCheck size={15} />
                  Responder questão
                </button>
              ) : qIndex + 1 < qList.length ? (
                <button
                  type="button"
                  className="ce-btn ce-btn-primary"
                  onClick={() => setQIndex(i => i + 1)}
                >
                  Próxima questão
                </button>
              ) : (
                <button
                  type="button"
                  className="ce-btn ce-btn-primary"
                  onClick={() => void finishPractice()}
                >
                  Finalizar e registrar nota
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="ce-prep-session-summary">
            <CheckCircle2 size={32} style={{ color: "var(--accent-primary)" }} />
            <h4>Prática concluída e salva no histórico</h4>
            <p className="ce-muted">
              Acertos: <strong>{correctCount}</strong> de <strong>{qList.length}</strong> (
              {Math.round((correctCount / qList.length) * 100)}%)
            </p>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center" }}>
              <button
                type="button"
                className="ce-btn ce-btn-primary"
                onClick={() => startPractice(activeBank)}
              >
                Refazer banco
              </button>
              <button
                type="button"
                className="ce-btn ce-btn-secondary"
                onClick={() => setActiveBank(null)}
              >
                Voltar aos bancos
              </button>
            </div>
          </div>
        )}
      </section>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <section className="ce-surface ce-prep-toolbar">
        <div>
          <h3 style={{ margin: 0, display: "flex", alignItems: "center", gap: 8 }}>
            <HelpCircle size={18} />
            Bancos de Questões ({banks.length})
          </h3>
          <p className="ce-muted" style={{ fontSize: 13, margin: "4px 0 0" }}>
            Organize seus bancos de questões comentadas para prática livre e simulados.
          </p>
        </div>
        <div className="ce-prep-toolbar-actions">
          <button
            type="button"
            className="ce-btn ce-btn-primary"
            onClick={onGoToBiblioteca ?? openCreateEditor}
          >
            <Plus size={15} />
            Novo banco
          </button>
        </div>
      </section>

      {editorOpen && (
        <form className="ce-surface ce-prep-editor" onSubmit={handleSaveBank}>
          <div className="ce-prep-editor-head">
            <h4 style={{ margin: 0 }}>
              {editingBankId ? "Editar banco de questões" : "Criar banco de questões"}
            </h4>
            <button
              type="button"
              className="ce-btn ce-btn-ghost"
              onClick={() => setEditorOpen(false)}
              aria-label="Fechar editor"
            >
              <X size={16} />
            </button>
          </div>

          <PrepMaterialMetaFields
            course={course}
            value={meta}
            onChange={setMeta}
            isEditing={Boolean(editingBankId)}
            hideBlockSelector={Boolean(defaultBlockId)}
          />

          <div className="ce-prep-subeditor">
            <div className="ce-prep-subeditor-head">
              <strong>Questões ({questions.length})</strong>
              <button
                type="button"
                className="ce-btn ce-btn-secondary"
                onClick={() => setQuestions(prev => [...prev, createBlankQuestion(prev.length)])}
              >
                <Plus size={14} />
                Adicionar questão
              </button>
            </div>

            <div className="ce-prep-cards-editor-list">
              {questions.map((q, qIdx) => (
                <div key={q.id} className="ce-prep-card-row">
                  <div className="ce-prep-card-row-head">
                    <span className="ce-badge">Questão #{qIdx + 1}</span>
                    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                      <select
                        className="ce-input ce-prep-select"
                        style={{ padding: "4px 8px", fontSize: 12 }}
                        value={q.difficulty}
                        onChange={e =>
                          setQuestions(prev =>
                            prev.map(item =>
                              item.id === q.id
                                ? { ...item, difficulty: e.target.value as MaterialDifficulty }
                                : item
                            )
                          )
                        }
                        aria-label={`Dificuldade da questão ${qIdx + 1}`}
                      >
                        {MATERIAL_DIFFICULTIES.map(d => (
                          <option key={d} value={d}>
                            {d}
                          </option>
                        ))}
                      </select>
                      {questions.length > 1 && (
                        <button
                          type="button"
                          className="ce-btn ce-btn-ghost"
                          onClick={() =>
                            setQuestions(prev => prev.filter(item => item.id !== q.id))
                          }
                          aria-label={`Remover questão ${qIdx + 1}`}
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="ce-prep-field">
                    <label className="ce-prep-label">Enunciado *</label>
                    <textarea
                      className="ce-input ce-prep-textarea"
                      rows={3}
                      value={q.stem}
                      onChange={e =>
                        setQuestions(prev =>
                          prev.map(item =>
                            item.id === q.id ? { ...item, stem: e.target.value } : item
                          )
                        )
                      }
                      placeholder="Descreva a situação-problema ou pergunta técnica..."
                    />
                  </div>

                  <div className="ce-prep-options-editor">
                    <label className="ce-prep-label">
                      Alternativas * (selecione o botão à esquerda da correta)
                    </label>
                    {q.options.map((opt, oIdx) => (
                      <div key={oIdx} className="ce-prep-option-editor-row">
                        <input
                          type="radio"
                          name={`correct-${q.id}`}
                          checked={q.correctIndex === oIdx}
                          onChange={() =>
                            setQuestions(prev =>
                              prev.map(item =>
                                item.id === q.id ? { ...item, correctIndex: oIdx } : item
                              )
                            )
                          }
                          aria-label={`Marcar alternativa ${String.fromCharCode(
                            65 + oIdx
                          )} como correta`}
                        />
                        <span className="ce-prep-option-letter">
                          {String.fromCharCode(65 + oIdx)}
                        </span>
                        <input
                          className="ce-input"
                          value={opt}
                          onChange={e =>
                            setQuestions(prev =>
                              prev.map(item => {
                                if (item.id !== q.id) return item;
                                const nextOpts = [...item.options];
                                nextOpts[oIdx] = e.target.value;
                                return { ...item, options: nextOpts };
                              })
                            )
                          }
                          placeholder={`Texto da alternativa ${String.fromCharCode(65 + oIdx)}`}
                        />
                      </div>
                    ))}
                    {q.options.length < 5 && (
                      <button
                        type="button"
                        className="ce-btn ce-btn-ghost"
                        style={{ alignSelf: "flex-start", fontSize: 12 }}
                        onClick={() =>
                          setQuestions(prev =>
                            prev.map(item =>
                              item.id === q.id ? { ...item, options: [...item.options, ""] } : item
                            )
                          )
                        }
                      >
                        <Plus size={13} />
                        Adicionar 5ª alternativa (E)
                      </button>
                    )}
                  </div>

                  <div className="ce-prep-meta-grid">
                    <div className="ce-prep-field">
                      <label className="ce-prep-label">Comentário / resolução</label>
                      <input
                        className="ce-input"
                        value={q.explanation}
                        onChange={e =>
                          setQuestions(prev =>
                            prev.map(item =>
                              item.id === q.id ? { ...item, explanation: e.target.value } : item
                            )
                          )
                        }
                        placeholder="Explique por que a alternativa correta resolve o cenário..."
                      />
                    </div>
                    <div className="ce-prep-field">
                      <label className="ce-prep-label">Referência (opcional)</label>
                      <input
                        className="ce-input"
                        value={q.sourceNote || ""}
                        onChange={e =>
                          setQuestions(prev =>
                            prev.map(item =>
                              item.id === q.id ? { ...item, sourceNote: e.target.value } : item
                            )
                          )
                        }
                        placeholder="Ex.: RFC 1918 / Lista autoral"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="ce-prep-editor-foot">
            <button
              type="button"
              className="ce-btn ce-btn-ghost"
              onClick={() => setEditorOpen(false)}
            >
              Cancelar
            </button>
            <button type="submit" className="ce-btn ce-btn-primary" disabled={saving}>
              {saving ? "Salvando..." : editingBankId ? "Salvar nova versão" : "Criar banco"}
            </button>
          </div>
        </form>
      )}

      {banks.length > 0 && (
        <div className="ce-prep-filters-bar">
          <input
            className="ce-input"
            style={{ flex: "1 1 220px" }}
            placeholder="Buscar banco de questões..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            aria-label="Buscar bancos de questões"
          />
          {!defaultBlockId && (
            <select
              className="ce-input ce-prep-select"
              style={{ flex: "0 1 280px" }}
              value={blockFilter}
              onChange={e => setBlockFilter(e.target.value)}
              aria-label="Filtrar bancos por bloco"
            >
              <option value="ALL">Todos os blocos</option>
              {course.blocks.map(b => (
                <option key={b.id} value={b.id}>
                  Bloco {b.code} — {b.title}
                </option>
              ))}
            </select>
          )}
        </div>
      )}

      {filteredBanks.length === 0 ? (
        <section className="ce-surface ce-prep-empty-state">
          <HelpCircle size={28} style={{ color: "var(--accent-primary)" }} />
          <h4>Nenhum banco de questões disponível ainda</h4>
          <p className="ce-muted">
            Importe seus bancos na Biblioteca para começar a praticar.
          </p>
        </section>
      ) : (
        <div className="ce-prep-cards-grid">
          {filteredBanks.map(bank => {
            const count =
              bank.payload.kind === "question-bank" ? bank.payload.questions.length : 0;
            return (
              <article key={bank.id} className="ce-surface ce-prep-material-card">
                <div className="ce-prep-material-top">
                  <span className="ce-badge">{bank.category}</span>
                  <span className="ce-badge">
                    {count} {count === 1 ? "questão" : "questões"}
                  </span>
                </div>
                <h4 style={{ margin: "8px 0 4px" }}>{bank.title}</h4>
                <p className="ce-muted" style={{ fontSize: 13, margin: 0, flex: 1 }}>
                  {bank.description || "Sem descrição adicional."}
                </p>
                <div className="ce-prep-material-meta">
                  <span>Autor: {bank.author.name}</span>
                  <span>v{bank.version}</span>
                  <span>{bank.difficulty}</span>
                  <span>{MATERIAL_LICENSE_LABELS[bank.license].split(" ")[0]}</span>
                </div>
                <div className="ce-prep-material-actions">
                  <button
                    type="button"
                    className="ce-btn ce-btn-primary"
                    onClick={() => startPractice(bank)}
                    disabled={count === 0}
                  >
                    <Play size={14} />
                    Praticar
                  </button>
                  <button
                    type="button"
                    className="ce-btn ce-btn-secondary"
                    onClick={() => openEditEditor(bank)}
                  >
                    <Edit3 size={14} />
                    Editar
                  </button>
                  <button
                    type="button"
                    className="ce-btn ce-btn-ghost"
                    onClick={() => handleExportJson(bank)}
                    title="Exportar pacote JSON"
                  >
                    <Download size={14} />
                    JSON
                  </button>
                  <button
                    type="button"
                    className="ce-btn ce-btn-ghost"
                    onClick={() => void deletePrepMaterial(bank.id)}
                    aria-label={`Excluir ${bank.title}`}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
