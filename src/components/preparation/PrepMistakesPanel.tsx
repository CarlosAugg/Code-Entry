import React, { useMemo, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Eye,
  EyeOff,
  Play,
  RotateCcw,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { usePlatform } from "../../context/PlatformContext";
import type {
  PrepMistakeRecord,
  PreparationCourse,
} from "../../types/preparation";

interface PrepMistakesPanelProps {
  course: PreparationCourse;
  onGoToSimulados: () => void;
  onReturnHome: () => void;
}

type MistakeFilter = "all" | "recurring" | "mastered_in_review";

export const PrepMistakesPanel: React.FC<PrepMistakesPanelProps> = ({
  course,
  onGoToSimulados,
  onReturnHome,
}) => {
  const {
    data,
    recordPrepMistakeReview,
    removePrepMistake,
    recordPrepAttempt,
  } = usePlatform();

  const allMistakes = useMemo(
    () =>
      (data.prepMistakes || []).filter(
        m => m.examId === course.examId && m.courseId === course.id
      ),
    [course.examId, course.id, data.prepMistakes]
  );

  const [filter, setFilter] = useState<MistakeFilter>("all");
  const [search, setSearch] = useState("");
  const [expandedExplanationIds, setExpandedExplanationIds] = useState<Record<string, boolean>>({});

  // Review session state
  const [sessionQueue, setSessionQueue] = useState<PrepMistakeRecord[]>([]);
  const [sessionIdx, setSessionIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | undefined>(undefined);
  const [confirmed, setConfirmed] = useState(false);
  const [sessionStats, setSessionStats] = useState({ total: 0, correct: 0 });
  const [sessionFinished, setSessionFinished] = useState(false);
  const [sessionStartedAt, setSessionStartedAt] = useState(0);

  const recurringCount = useMemo(
    () => allMistakes.filter(m => m.wrongCount > 1).length,
    [allMistakes]
  );
  const retriedRightCount = useMemo(
    () => allMistakes.filter(m => m.lastOutcome === "correct").length,
    [allMistakes]
  );

  const filteredMistakes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allMistakes.filter(m => {
      if (filter === "recurring" && m.wrongCount <= 1) return false;
      if (filter === "mastered_in_review" && m.lastOutcome !== "correct") return false;
      if (q) {
        const hay = `${m.stem} ${m.topicLabel} ${m.materialTitle}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allMistakes, filter, search]);

  const startSession = (items: PrepMistakeRecord[]) => {
    if (items.length === 0) return;
    setSessionQueue(items);
    setSessionIdx(0);
    setSelectedOption(undefined);
    setConfirmed(false);
    setSessionStats({ total: items.length, correct: 0 });
    setSessionFinished(false);
    setSessionStartedAt(Date.now());
  };

  const activeSessionItem = useMemo(() => {
    const queued = sessionQueue[sessionIdx];
    if (!queued) return undefined;
    // Lê versão atualizada dos dados para refletir reviewCorrectCount/lastOutcome em tempo real
    return allMistakes.find(m => m.id === queued.id) || queued;
  }, [allMistakes, sessionIdx, sessionQueue]);

  const handleConfirmAnswer = async () => {
    if (!activeSessionItem || selectedOption === undefined || confirmed) return;
    const isCorrect = selectedOption === activeSessionItem.correctIndex;
    setConfirmed(true);
    setSessionStats(prev => ({
      ...prev,
      correct: isCorrect ? prev.correct + 1 : prev.correct,
    }));
    await recordPrepMistakeReview({
      mistakeId: activeSessionItem.id,
      chosenIndex: selectedOption,
      isCorrect,
    });
  };

  const handleNextOrFinish = async () => {
    if (sessionIdx + 1 < sessionQueue.length) {
      setSessionIdx(i => i + 1);
      setSelectedOption(undefined);
      setConfirmed(false);
      return;
    }

    setSessionFinished(true);
    const totalItems = sessionQueue.length;
    const correctItems = sessionStats.correct;
    const durationSec = Math.max(1, Math.round((Date.now() - sessionStartedAt) / 1000));
    await recordPrepAttempt({
      examId: course.examId,
      courseId: course.id,
      kind: "review",
      title: `Revisão de erros (${totalItems} questão${totalItems === 1 ? "" : "ões"})`,
      totalItems,
      answeredItems: totalItems,
      blankItems: 0,
      correctItems,
      scorePercent: totalItems > 0 ? Math.round((correctItems / totalItems) * 100) : 0,
      durationSec,
    });
  };

  const handleRemoveFromSession = async (mistakeId: string) => {
    await removePrepMistake(mistakeId);
    const nextQueue = sessionQueue.filter(m => m.id !== mistakeId);
    if (nextQueue.length === 0) {
      setSessionQueue([]);
      setSessionFinished(false);
      return;
    }
    setSessionQueue(nextQueue);
    if (sessionIdx >= nextQueue.length) {
      setSessionFinished(true);
    } else {
      setSelectedOption(undefined);
      setConfirmed(false);
    }
  };

  // Modo de sessão de revisão ativa
  if (sessionQueue.length > 0) {
    if (sessionFinished) {
      return (
        <section className="ce-surface ce-prep-player-shell">
          <div className="ce-prep-session-summary">
            <Sparkles size={34} style={{ color: "var(--accent-secondary)" }} />
            <h3 style={{ margin: "4px 0" }}>Sessão de revisão concluída</h3>
            <p className="ce-muted">
              Você acertou <strong>{sessionStats.correct}</strong> de{" "}
              <strong>{sessionStats.total}</strong> nesta rodada de revisão. As questões seguem no
              seu caderno até você decidir retirá-las.
            </p>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center" }}>
              {allMistakes.length > 0 && (
                <button
                  type="button"
                  className="ce-btn ce-btn-primary"
                  onClick={() => startSession(filteredMistakes.length > 0 ? filteredMistakes : allMistakes)}
                >
                  <RotateCcw size={15} />
                  Refazer mais uma vez
                </button>
              )}
              <button
                type="button"
                className="ce-btn ce-btn-secondary"
                onClick={() => {
                  setSessionQueue([]);
                  setSessionFinished(false);
                }}
              >
                Voltar à lista de revisão
              </button>
              <button
                type="button"
                className="ce-btn ce-btn-ghost"
                onClick={onReturnHome}
              >
                Voltar ao início SAEP
              </button>
            </div>
          </div>
        </section>
      );
    }

    if (activeSessionItem) {
      const isRight = selectedOption === activeSessionItem.correctIndex;
      return (
        <section className="ce-surface ce-prep-player-shell">
          <div className="ce-prep-player-head">
            <div>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
                <span className="ce-badge">Revisão guiada</span>
                <span className="ce-badge">{activeSessionItem.topicLabel}</span>
                <span className="ce-badge ce-prep-badge-warm">
                  Errada {activeSessionItem.wrongCount}x
                  {activeSessionItem.reviewCorrectCount > 0
                    ? ` · Acertou ${activeSessionItem.reviewCorrectCount}x na revisão`
                    : ""}
                </span>
              </div>
              <h3 style={{ margin: "8px 0 2px" }}>
                Questão {sessionIdx + 1} de {sessionQueue.length}
              </h3>
              <p className="ce-muted" style={{ fontSize: 12, margin: 0 }}>
                Origem: {activeSessionItem.materialTitle} (
                {activeSessionItem.materialOrigin === "user-authorial"
                  ? "Criado aqui"
                  : "Importado por arquivo"}
                )
              </p>
            </div>

            <button
              type="button"
              className="ce-btn ce-btn-ghost"
              onClick={() => setSessionQueue([])}
            >
              <X size={15} />
              Pausar revisão
            </button>
          </div>

          <div className="ce-prep-question-stage">
            <p className="ce-prep-question-stem">{activeSessionItem.stem}</p>

            <div className="ce-prep-options-list">
              {activeSessionItem.options.map((opt, idx) => {
                const letter = String.fromCharCode(65 + idx);
                const isSelected = selectedOption === idx;
                const isCorrectOpt = idx === activeSessionItem.correctIndex;
                let cls = "";
                if (confirmed) {
                  if (isCorrectOpt) cls = "is-correct";
                  else if (isSelected) cls = "is-wrong";
                } else if (isSelected) {
                  cls = "is-selected";
                }
                return (
                  <button
                    key={idx}
                    type="button"
                    className={`ce-prep-option-btn ${cls}`}
                    disabled={confirmed}
                    onClick={() => setSelectedOption(idx)}
                  >
                    <span className="ce-prep-option-letter">{letter}</span>
                    <span>{opt}</span>
                  </button>
                );
              })}
            </div>

            {confirmed && (
              <div className={`ce-prep-feedback ${isRight ? "is-correct" : "is-review-retry"}`}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: 600 }}>
                  {isRight ? (
                    <>
                      <CheckCircle2 size={16} /> Excelente! Você acertou na revisão.
                    </>
                  ) : (
                    <>
                      <RotateCcw size={16} /> Ainda vale atenção — alternativa correta:{" "}
                      {String.fromCharCode(65 + activeSessionItem.correctIndex)}
                    </>
                  )}
                </div>
                {activeSessionItem.explanation && (
                  <p style={{ margin: "6px 0 0", fontSize: 13 }}>{activeSessionItem.explanation}</p>
                )}
                <p className="ce-muted" style={{ margin: "6px 0 0", fontSize: 12 }}>
                  {isRight
                    ? "Ela continua na lista para você revisar quantas vezes quiser, ou retire-a agora se já consolidou."
                    : "A contagem de reincidência foi atualizada para priorizar este assunto nas próximas revisões."}
                </p>
              </div>
            )}

            <div className="ce-prep-question-nav">
              {!confirmed ? (
                <button
                  type="button"
                  className="ce-btn ce-btn-primary"
                  disabled={selectedOption === undefined}
                  onClick={() => void handleConfirmAnswer()}
                >
                  <ClipboardCheck size={15} />
                  Conferir resposta
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    className="ce-btn ce-btn-primary"
                    onClick={() => void handleNextOrFinish()}
                  >
                    {sessionIdx + 1 < sessionQueue.length ? "Próxima questão" : "Concluir revisão"}
                  </button>
                  <button
                    type="button"
                    className="ce-btn ce-btn-secondary"
                    onClick={() => void handleRemoveFromSession(activeSessionItem.id)}
                  >
                    <Trash2 size={14} />
                    Já dominei — retirar da revisão
                  </button>
                </>
              )}
            </div>
          </div>
        </section>
      );
    }
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {/* Cabeçalho sereno e convidativo */}
      <section className="ce-surface ce-prep-toolbar">
        <div>
          <span className="ce-badge">
            <RotateCcw size={12} /> Caderno de retomada
          </span>
          <h2 style={{ margin: "6px 0 4px", fontSize: 20 }}>
            Revisão de erros ({allMistakes.length})
          </h2>
          <p className="ce-muted" style={{ fontSize: 13, margin: 0 }}>
            Toda questão respondida incorretamente em práticas ou simulados aparece aqui com o
            gabarito comentado. Acertar uma vez registra o avanço, e você decide quando retirá-la da
            lista.
          </p>
        </div>

        <div className="ce-prep-toolbar-actions">
          {filteredMistakes.length > 0 && (
            <button
              type="button"
              className="ce-btn ce-btn-primary"
              onClick={() => startSession(filteredMistakes)}
            >
              <Play size={15} />
              Iniciar sessão de revisão ({filteredMistakes.length})
            </button>
          )}
        </div>
      </section>

      {allMistakes.length === 0 ? (
        <section className="ce-surface ce-prep-empty-state">
          <Sparkles size={30} style={{ color: "var(--accent-secondary)" }} />
          <h3>Nenhuma questão pendente de revisão</h3>
          <p className="ce-muted" style={{ maxWidth: 520 }}>
            Seu caderno está limpo. Quando você responder questões em <strong>Simulados</strong> ou{" "}
            <strong>Prática livre</strong>, as questões que errar ficam reunidas aqui para retomar
            com calma (questões deixadas em branco não entram como erro).
          </p>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center" }}>
            <button type="button" className="ce-btn ce-btn-primary" onClick={onGoToSimulados}>
              Praticar questões e simulados <ArrowRight size={15} />
            </button>
            <button type="button" className="ce-btn ce-btn-ghost" onClick={onReturnHome}>
              Voltar ao início SAEP
            </button>
          </div>
        </section>
      ) : (
        <>
          <section className="ce-surface ce-prep-filters-bar">
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }} role="group" aria-label="Filtrar questões da revisão">
              <button
                type="button"
                className={`ce-prep-status-pill ${filter === "all" ? "is-active" : ""}`}
                onClick={() => setFilter("all")}
              >
                Todas ({allMistakes.length})
              </button>
              <button
                type="button"
                className={`ce-prep-status-pill ${filter === "recurring" ? "is-active" : ""}`}
                onClick={() => setFilter("recurring")}
              >
                Reincidentes ({recurringCount})
              </button>
              <button
                type="button"
                className={`ce-prep-status-pill ${filter === "mastered_in_review" ? "is-active" : ""}`}
                onClick={() => setFilter("mastered_in_review")}
              >
                Já acertei na revisão ({retriedRightCount})
              </button>
            </div>

            <input
              className="ce-input"
              style={{ flex: "1 1 220px", maxWidth: 320 }}
              placeholder="Buscar por assunto ou enunciado..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              aria-label="Buscar na revisão de erros"
            />
          </section>

          {filteredMistakes.length === 0 ? (
            <section className="ce-surface ce-prep-empty-state">
              <BookOpen size={24} style={{ color: "var(--accent-secondary)" }} />
              <h4>Nenhuma questão encontrada neste recorte</h4>
              <button
                type="button"
                className="ce-btn ce-btn-secondary"
                onClick={() => {
                  setFilter("all");
                  setSearch("");
                }}
              >
                Ver todas da revisão
              </button>
            </section>
          ) : (
            <section className="ce-surface ce-prep-mistake-groups">
              <div className="ce-prep-mistake-groups-head">
                <div className="ce-prep-mistake-groups-icon" aria-hidden="true">
                  <svg
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <circle
                      cx="12"
                      cy="12"
                      r="8.5"
                      stroke="currentColor"
                      strokeWidth="1.75"
                      strokeOpacity="0.45"
                    />
                    <circle
                      cx="12"
                      cy="12"
                      r="4.5"
                      stroke="currentColor"
                      strokeWidth="1.75"
                    />
                    <path
                      d="M12 2.5V5.5M12 18.5V21.5M2.5 12H5.5M18.5 12H21.5"
                      stroke="currentColor"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                    />
                    <circle cx="12" cy="12" r="1.5" fill="currentColor" />
                  </svg>
                </div>
                <div>
                  <h4 style={{ margin: 0, fontSize: 16 }}>
                    Comece pelos assuntos com mais erros.
                  </h4>
                  <span className="ce-muted" style={{ fontSize: 13 }}>
                    {filteredMistakes.length}{" "}
                    {filteredMistakes.length === 1
                      ? "questão na fila de revisão"
                      : "questões na fila de revisão"}
                  </span>
                </div>
              </div>

              <div className="ce-prep-mistake-groups-list">
                {(() => {
                  const grouped = new Map<string, typeof filteredMistakes>();
                  for (const item of filteredMistakes) {
                    const key = item.topicLabel?.trim() || "Assunto geral";
                    const bucket = grouped.get(key);
                    if (bucket) {
                      bucket.push(item);
                    } else {
                      grouped.set(key, [item]);
                    }
                  }

                  const groups = Array.from(grouped.entries())
                    .map(([topicLabel, items]) => ({
                      topicLabel,
                      items,
                      totalWrongs: items.reduce((acc, it) => acc + it.wrongCount, 0),
                      reviewedCount: items.filter(it => it.reviewCorrectCount > 0).length,
                    }))
                    .sort((a, b) => {
                      if (b.items.length !== a.items.length) {
                        return b.items.length - a.items.length;
                      }
                      if (b.totalWrongs !== a.totalWrongs) {
                        return b.totalWrongs - a.totalWrongs;
                      }
                      return a.topicLabel.localeCompare(b.topicLabel, "pt-BR");
                    });

                  return groups.map(group => {
                    const topicKey = `topic::${group.topicLabel}`;
                    const showTopicItems = Boolean(expandedExplanationIds[topicKey]);

                    return (
                      <div key={group.topicLabel} className="ce-prep-mistake-topic-block">
                        <div className="ce-prep-mistake-topic-row">
                          <div className="ce-prep-mistake-topic-info">
                            <strong className="ce-prep-mistake-topic-title">
                              {group.topicLabel}
                            </strong>
                            {(group.totalWrongs > group.items.length || group.reviewedCount > 0) && (
                              <span className="ce-muted ce-prep-mistake-topic-meta">
                                {group.totalWrongs > group.items.length
                                  ? `${group.totalWrongs} erros registrados`
                                  : null}
                                {group.totalWrongs > group.items.length && group.reviewedCount > 0
                                  ? " · "
                                  : null}
                                {group.reviewedCount > 0
                                  ? `${group.reviewedCount} já acertada(s) na revisão`
                                  : null}
                              </span>
                            )}
                          </div>

                          <div className="ce-prep-mistake-topic-actions">
                            <span className="ce-prep-mistake-topic-count">
                              {group.items.length}{" "}
                              {group.items.length === 1 ? "questão" : "questões"}
                            </span>
                            <button
                              type="button"
                              className="ce-btn ce-btn-ghost ce-prep-mistake-expand-btn"
                              onClick={() =>
                                setExpandedExplanationIds(prev => ({
                                  ...prev,
                                  [topicKey]: !prev[topicKey],
                                }))
                              }
                              aria-expanded={showTopicItems}
                            >
                              {showTopicItems ? <EyeOff size={14} /> : <Eye size={14} />}
                              {showTopicItems ? "Ocultar" : "Ver"}
                            </button>
                            <button
                              type="button"
                              className="ce-btn ce-prep-mistake-review-btn"
                              onClick={() => startSession(group.items)}
                            >
                              Revisar →
                            </button>
                          </div>
                        </div>

                        {showTopicItems && (
                          <div className="ce-prep-mistake-topic-sublist">
                            {group.items.map(item => {
                              const showDetails = Boolean(expandedExplanationIds[item.id]);

                              return (
                                <article key={item.id} className="ce-prep-mistake-subitem">
                                  <div className="ce-prep-mistake-subitem-head">
                                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
                                      <span className="ce-badge ce-prep-badge-warm">
                                        Errada {item.wrongCount}x
                                      </span>
                                      {item.reviewCorrectCount > 0 && (
                                        <span className="ce-badge ce-prep-match-badge is-new">
                                          Acertou {item.reviewCorrectCount}x na revisão
                                        </span>
                                      )}
                                    </div>
                                    <span className="ce-muted" style={{ fontSize: 12 }}>
                                      {item.materialTitle}
                                    </span>
                                  </div>

                                  <p style={{ margin: "6px 0 8px", fontSize: 14, fontWeight: 600, lineHeight: 1.45 }}>
                                    {item.stem}
                                  </p>

                                  {showDetails && (
                                    <div className="ce-prep-subeditor" style={{ marginBottom: 8 }}>
                                      <p style={{ margin: 0, fontSize: 13 }}>
                                        <strong>Última resposta marcada:</strong>{" "}
                                        {String.fromCharCode(65 + item.lastChosenIndex)}){" "}
                                        {item.options[item.lastChosenIndex] || "—"}
                                      </p>
                                      <p style={{ margin: 0, fontSize: 13 }}>
                                        <strong>Alternativa correta:</strong>{" "}
                                        {String.fromCharCode(65 + item.correctIndex)}){" "}
                                        {item.options[item.correctIndex]}
                                      </p>
                                      {item.explanation && (
                                        <p className="ce-muted" style={{ margin: 0, fontSize: 13 }}>
                                          <strong>Comentário:</strong> {item.explanation}
                                        </p>
                                      )}
                                    </div>
                                  )}

                                  <div className="ce-prep-material-actions">
                                    <button
                                      type="button"
                                      className="ce-btn ce-btn-primary"
                                      onClick={() => startSession([item])}
                                    >
                                      <Play size={14} />
                                      Refazer agora
                                    </button>
                                    <button
                                      type="button"
                                      className="ce-btn ce-btn-secondary"
                                      onClick={() =>
                                        setExpandedExplanationIds(prev => ({
                                          ...prev,
                                          [item.id]: !prev[item.id],
                                        }))
                                      }
                                    >
                                      {showDetails ? <EyeOff size={14} /> : <Eye size={14} />}
                                      {showDetails ? "Ocultar gabarito" : "Ver explicação"}
                                    </button>
                                    <button
                                      type="button"
                                      className="ce-btn ce-btn-ghost"
                                      onClick={() => void removePrepMistake(item.id)}
                                      title="Remove apenas da fila de revisão; a questão continua salva no banco original."
                                    >
                                      <Trash2 size={14} />
                                      Retirar da revisão
                                    </button>
                                  </div>
                                </article>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  });
                })()}
              </div>

              <div className="ce-prep-mistake-groups-foot">
                <button
                  type="button"
                  className="ce-prep-mistake-explore-link"
                  onClick={onGoToSimulados}
                >
                  Explorar questões e simulados →
                </button>
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
};
