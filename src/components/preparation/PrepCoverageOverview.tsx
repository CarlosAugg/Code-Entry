import React, { useMemo, useState } from "react";
import {
  ArrowRight,
  Award,
  BarChart3,
  ChevronDown,
  ChevronUp,
  Clock,
  Info,
  RotateCcw,
  Sparkles,
  Target,
} from "lucide-react";
import { usePlatform } from "../../context/PlatformContext";
import { computeTechnicalCoverage } from "../../data/preparation";
import type { PreparationCourse } from "../../types/preparation";

export type CourseSectionTarget =
  | "inicio"
  | "flashcards"
  | "simulados"
  | "biblioteca"
  | "revisao";

interface PrepCoverageOverviewProps {
  course: PreparationCourse;
  onNavigate: (section: CourseSectionTarget) => void;
  defaultExpanded?: boolean;
}

export const PrepCoverageOverview: React.FC<PrepCoverageOverviewProps> = ({
  course,
  onNavigate,
  defaultExpanded = false,
}) => {
  const { data } = usePlatform();
  const [expanded, setExpanded] = useState(defaultExpanded);
  const [activeNodeId, setActiveNodeId] = useState<string | null>(null);

  const coverage = useMemo(
    () =>
      computeTechnicalCoverage(
        course,
        data.prepAttempts || [],
        data.prepSubtopicProgress || {},
        data.prepMistakes || []
      ),
    [course, data.prepAttempts, data.prepMistakes, data.prepSubtopicProgress]
  );

  const courseAttempts = useMemo(
    () =>
      (data.prepAttempts || []).filter(
        a => a.examId === course.examId && a.courseId === course.id
      ),
    [course.examId, course.id, data.prepAttempts]
  );

  const hasAccuracyData = coverage.totalAnswered > 0 && coverage.overallAccuracyPercent !== null;
  const competenciesList = coverage.competencies;
  const cx = 92;
  const cy = 92;
  const outerR = 70;

  // Coordenadas dos nós no mapa circular (adaptável a qualquer quantidade de competências)
  const radarNodes = useMemo(() => {
    const count = Math.max(1, competenciesList.length);
    return competenciesList.map((comp, idx) => {
      const angle = (idx / count) * Math.PI * 2 - Math.PI / 2;
      const ratio =
        comp.accuracyPercent !== null ? Math.max(0.22, comp.accuracyPercent / 100) : 0.72 - (idx % 3) * 0.16;
      const r = comp.accuracyPercent !== null ? 24 + ratio * (outerR - 24) : 34 + ratio * 34;
      return {
        comp,
        x: cx + Math.cos(angle) * r,
        y: cy + Math.sin(angle) * r,
        tested: comp.accuracyPercent !== null,
      };
    });
  }, [competenciesList]);

  const testedPolygonPoints = useMemo(() => {
    const tested = radarNodes.filter(n => n.tested);
    if (tested.length < 3) return "";
    return tested.map(n => `${n.x.toFixed(1)},${n.y.toFixed(1)}`).join(" ");
  }, [radarNodes]);

  const activeNode = useMemo(
    () => radarNodes.find(n => n.comp.id === activeNodeId) || null,
    [activeNodeId, radarNodes]
  );

  return (
    <section
      className="ce-surface ce-prep-coverage-shell"
      aria-label="Cobertura técnica e desempenho na preparação"
    >
      <div className="ce-prep-coverage-head">
        <div>
          <span className="ce-badge">
            <BarChart3 size={12} /> Cobertura técnica e desempenho
          </span>
          <h2 style={{ margin: "8px 0 4px", fontSize: 20 }}>
            Leitura real do seu domínio em {course.shortTitle || course.title}
          </h2>
          <p className="ce-muted" style={{ fontSize: 13, margin: 0 }}>
            Acompanhamento separado entre taxa de acerto em questões e avanço nos conteúdos de
            estudo.
          </p>
        </div>

        <button
          type="button"
          className="ce-btn ce-btn-secondary"
          onClick={() => setExpanded(e => !e)}
          aria-expanded={expanded}
        >
          {expanded ? (
            <>
              <ChevronUp size={15} /> Recolher detalhes
            </>
          ) : (
            <>
              <ChevronDown size={15} /> Ver cobertura completa
            </>
          )}
        </button>
      </div>

      {/* Painel visual em poucos segundos: Mapa circular de domínio + Barras comparativas */}
      <div className="ce-prep-coverage-summary-grid">
        <div className="ce-prep-gauge-card">
          <div
            className="ce-prep-radar-wrap"
            onMouseLeave={() => setActiveNodeId(null)}
          >
            <svg viewBox="0 0 184 184" className="ce-prep-radar-svg" role="img" aria-label="Mapa circular de competências">
              <defs>
                <radialGradient id="ce-prep-radar-glow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="var(--accent-primary)" stopOpacity="0.24" />
                  <stop offset="100%" stopColor="var(--accent-primary)" stopOpacity="0" />
                </radialGradient>
              </defs>
              <circle cx={cx} cy={cy} r={outerR + 12} fill="url(#ce-prep-radar-glow)" />
              <circle cx={cx} cy={cy} r={24} fill="none" stroke="var(--border-subtle)" strokeWidth="1" />
              <circle cx={cx} cy={cy} r={47} fill="none" stroke="var(--border-subtle)" strokeWidth="1" />
              <circle
                cx={cx}
                cy={cy}
                r={outerR}
                fill="none"
                stroke="var(--border-subtle)"
                strokeWidth="1.25"
                strokeDasharray={hasAccuracyData ? undefined : "4 4"}
              />
              <line x1={cx - outerR - 8} y1={cy} x2={cx + outerR + 8} y2={cy} stroke="var(--border-subtle)" strokeOpacity="0.5" />
              <line x1={cx} y1={cy - outerR - 8} x2={cx} y2={cy + outerR + 8} stroke="var(--border-subtle)" strokeOpacity="0.5" />

              {testedPolygonPoints && (
                <polygon
                  points={testedPolygonPoints}
                  fill="var(--accent-primary)"
                  fillOpacity="0.16"
                  stroke="var(--accent-tertiary, #22d3ee)"
                  strokeWidth="1.6"
                />
              )}

              {radarNodes.map((node, i) => {
                const isActive = activeNodeId === node.comp.id;
                const fillColor = node.tested
                  ? node.comp.pendingMistakes > 0
                    ? "#fbbf24"
                    : "var(--accent-tertiary, #22d3ee)"
                  : i % 2 === 0
                  ? "var(--accent-tertiary, #22d3ee)"
                  : "var(--accent-secondary)";
                const labelSummary = node.tested
                  ? `${node.comp.title}: ${node.comp.accuracyPercent}% de acerto (${node.comp.correct}/${node.comp.answered})`
                  : `${node.comp.title}: sem questões respondidas`;

                return (
                  <g
                    key={node.comp.id}
                    className={`ce-prep-radar-node ${isActive ? "is-active" : ""}`}
                    tabIndex={0}
                    role="button"
                    aria-label={labelSummary}
                    onMouseEnter={() => setActiveNodeId(node.comp.id)}
                    onFocus={() => setActiveNodeId(node.comp.id)}
                    onBlur={() =>
                      setActiveNodeId(prev => (prev === node.comp.id ? null : prev))
                    }
                    onClick={() =>
                      setActiveNodeId(prev => (prev === node.comp.id ? null : node.comp.id))
                    }
                  >
                    <title>{labelSummary}</title>
                    <circle cx={node.x} cy={node.y} r={11} fill="transparent" />
                    {isActive && (
                      <circle
                        cx={node.x}
                        cy={node.y}
                        r={10}
                        fill={fillColor}
                        fillOpacity="0.22"
                        stroke={fillColor}
                        strokeWidth="1.2"
                      />
                    )}
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r={isActive ? 6.5 : node.tested ? 5 : 3.8}
                      fill={fillColor}
                      opacity={isActive || node.tested ? 1 : 0.52}
                    />
                  </g>
                );
              })}
            </svg>
            <div className="ce-prep-gauge-center">
              {hasAccuracyData ? (
                <>
                  <strong>{coverage.overallAccuracyPercent}%</strong>
                  <span>de acerto</span>
                </>
              ) : (
                <>
                  <strong>—</strong>
                  <span>sem questões</span>
                </>
              )}
            </div>
            {activeNode && (
              <div
                className={`ce-prep-radar-tooltip ${
                  activeNode.y < cy ? "is-below" : "is-above"
                }`}
                style={{
                  left: `${Math.min(82, Math.max(18, (activeNode.x / 184) * 100))}%`,
                  top: `${(activeNode.y / 184) * 100}%`,
                }}
                role="status"
              >
                <strong className="ce-prep-radar-tooltip-title">
                  {activeNode.comp.title}
                </strong>
                <span className="ce-prep-radar-tooltip-meta">
                  {activeNode.tested
                    ? `${activeNode.comp.accuracyPercent}% de acerto (${activeNode.comp.correct}/${activeNode.comp.answered})`
                    : "Ainda sem questões respondidas"}
                  {activeNode.comp.pendingMistakes > 0
                    ? ` · ${activeNode.comp.pendingMistakes} no caderno`
                    : ""}
                </span>
              </div>
            )}
          </div>

          <div className="ce-prep-gauge-copy">
            {hasAccuracyData ? (
              <>
                <h3 style={{ margin: "0 0 6px", fontSize: 17 }}>
                  {coverage.totalCorrect} acertos em {coverage.totalAnswered} respondidas
                </h3>
                <p className="ce-muted" style={{ fontSize: 13, margin: "0 0 12px" }}>
                  {coverage.practiceSessionsCount} prática(s)/simulado(s)
                  {coverage.flashcardSessionsCount > 0
                    ? ` · ${coverage.flashcardSessionsCount} flashcards`
                    : ""}
                  {coverage.reviewSessionsCount > 0
                    ? ` · ${coverage.reviewSessionsCount} revisão(ões)`
                    : ""}
                  {coverage.totalBlank > 0 ? ` · ${coverage.totalBlank} em branco` : ""}
                </p>

                {coverage.focusCompetency && (
                  <div className="ce-prep-focus-strip" style={{ marginTop: 0 }}>
                    <Target size={15} style={{ color: "var(--accent-secondary)", flexShrink: 0 }} />
                    <span style={{ fontSize: 13 }}>
                      <strong>
                        {coverage.focusCompetency.pendingMistakes > 0 ||
                        (coverage.focusCompetency.accuracyPercent !== null &&
                          coverage.focusCompetency.accuracyPercent < 80)
                          ? "Reforçar:"
                          : "Próxima área para explorar:"}
                      </strong>{" "}
                      {coverage.focusCompetency.title}
                      {coverage.focusCompetency.pendingMistakes > 0
                        ? ` (${coverage.focusCompetency.pendingMistakes} no caderno)`
                        : coverage.focusCompetency.accuracyPercent !== null
                        ? ` (${coverage.focusCompetency.accuracyPercent}%)`
                        : " (ainda sem questões)"}
                    </span>
                    <button
                      type="button"
                      className="ce-btn ce-btn-ghost"
                      style={{ padding: "4px 10px", marginLeft: "auto" }}
                      onClick={() =>
                        onNavigate(
                          coverage.pendingMistakesCount > 0 ? "revisao" : "simulados"
                        )
                      }
                    >
                      {coverage.pendingMistakesCount > 0 ? (
                        <>
                          <RotateCcw size={13} /> Revisar
                        </>
                      ) : (
                        <>
                          Praticar <ArrowRight size={13} />
                        </>
                      )}
                    </button>
                  </div>
                )}
              </>
            ) : (
              <>
                <h3 style={{ margin: "0 0 6px", fontSize: 17 }}>
                  Seu mapa ganha forma com as primeiras respostas
                </h3>
                <p className="ce-muted" style={{ fontSize: 13, margin: "0 0 14px", lineHeight: 1.55 }}>
                  Resolva questões ou faça um simulado para enxergar seus pontos fortes e o que
                  vale reforçar por competência.
                </p>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
                  <button
                    type="button"
                    className="ce-btn ce-btn-primary"
                    onClick={() => onNavigate("simulados")}
                  >
                    Fazer primeiro simulado <ArrowRight size={14} />
                  </button>
                  <button
                    type="button"
                    className="ce-btn ce-btn-ghost"
                    onClick={() => onNavigate("biblioteca")}
                  >
                    <Sparkles size={13} /> Importar pacote
                  </button>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Leitura rápida por competências adaptável à preparação ativa */}
        <div className="ce-prep-bars-card">
          <div className="ce-prep-bars-head">
            <strong style={{ fontSize: 14 }}>
              {course.competencySystemLabel || "Competências da preparação"} ({competenciesList.length})
            </strong>
            <span className="ce-muted" style={{ fontSize: 12 }}>
              Taxa de acerto em questões
            </span>
          </div>

          <div className="ce-prep-bars-list ce-prep-bars-scroll">
            {competenciesList.map(comp => {
              const barPct = comp.accuracyPercent ?? 0;
              return (
                <div key={comp.id} className="ce-prep-bar-row">
                  <div className="ce-prep-bar-labels">
                    <span className="ce-prep-bar-title">{comp.title}</span>
                    <div style={{ display: "flex", gap: 6, alignItems: "center", flexShrink: 0 }}>
                      {comp.pendingMistakes > 0 && (
                        <button
                          type="button"
                          className="ce-badge ce-prep-badge-warm"
                          onClick={() => onNavigate("revisao")}
                          title="Abrir estas questões no Caderno de erros"
                          style={{ cursor: "pointer" }}
                        >
                          {comp.pendingMistakes} para rever
                        </button>
                      )}
                      <span className="ce-muted" style={{ fontSize: 12, fontWeight: 600 }}>
                        {comp.accuracyPercent !== null
                          ? `${comp.accuracyPercent}% (${comp.correct}/${comp.answered})`
                          : "Sem questões"}
                      </span>
                    </div>
                  </div>
                  <div className="ce-progress-track" style={{ height: 7 }}>
                    <div
                      className="ce-progress-fill"
                      style={{
                        width: `${barPct}%`,
                        opacity: comp.accuracyPercent === null ? 0.22 : 1,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {coverage.unclassifiedAnswered > 0 && (
            <p className="ce-muted" style={{ fontSize: 12, margin: "4px 0 0" }}>
              Nota: {coverage.unclassifiedAnswered} questão(ões) respondida(s) ainda não possuem
              vínculo temático definido e entram apenas no total geral ({coverage.unclassifiedCorrect}
              /{coverage.unclassifiedAnswered}).
            </p>
          )}
        </div>
      </div>

      {/* Área expandida sob demanda dentro da mesma seção */}
      {expanded && (
        <div className="ce-prep-coverage-expanded">
          <div className="ce-prep-import-notice">
            <Info size={15} style={{ color: "var(--accent-secondary)", flexShrink: 0, marginTop: 2 }} />
            <span>
              <strong>Transparência sobre métricas e competências:</strong> {course.siacDisclaimer} A
              <strong> taxa de acerto</strong> vem exclusivamente das questões respondidas em
              práticas/simulados (excluindo questões em branco e separada do caderno de erros),
              enquanto o <strong>avanço nos conteúdos estudados</strong> reflete os tópicos marcados
              manualmente ({coverage.matrixStudiedSubtopics} de {coverage.matrixTotalSubtopics}{" "}
              assuntos, {coverage.matrixStudyPercent}%).
            </span>
          </div>

          <div className="ce-prep-siac-grid">
            {coverage.competencies.map(comp => (
              <div key={comp.id} className="ce-prep-card-row">
                <div style={{ display: "flex", justifyContent: "space-between", gap: 8, alignItems: "center" }}>
                  <strong style={{ fontSize: 13 }}>{comp.title}</strong>
                  <span className="ce-badge">
                    <Award size={12} />{" "}
                    {comp.accuracyPercent !== null ? `${comp.accuracyPercent}%` : "Sem questões"}
                  </span>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11 }}>
                    <span className="ce-muted">Acerto em questões</span>
                    <span>
                      {comp.answered > 0
                        ? `${comp.correct}/${comp.answered} respondidas`
                        : "Ainda não praticada"}
                    </span>
                  </div>
                  <div className="ce-progress-track" style={{ height: 6 }}>
                    <div
                      className="ce-progress-fill"
                      style={{ width: `${comp.accuracyPercent ?? 0}%` }}
                    />
                  </div>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11 }}>
                    <span className="ce-muted">Conteúdo marcado como estudado</span>
                    <span>
                      {comp.studiedSubtopics}/{comp.totalSubtopics} ({comp.studyPercent}%)
                    </span>
                  </div>
                  <div className="ce-progress-track" style={{ height: 5 }}>
                    <div
                      className="ce-progress-fill"
                      style={{
                        width: `${comp.studyPercent}%`,
                        background: "linear-gradient(90deg, var(--accent-tertiary, #38bdf8), #22c55e)",
                      }}
                    />
                  </div>
                </div>

                {comp.pendingMistakes > 0 && (
                  <button
                    type="button"
                    className="ce-btn ce-btn-ghost"
                    style={{ alignSelf: "flex-start", paddingLeft: 0, fontSize: 12 }}
                    onClick={() => onNavigate("revisao")}
                  >
                    <RotateCcw size={13} /> {comp.pendingMistakes} questão(ões) na revisão de erros
                  </button>
                )}
              </div>
            ))}
          </div>

          {courseAttempts.length > 0 && (
            <div className="ce-prep-subeditor">
              <strong style={{ fontSize: 14 }}>Últimas sessões registradas ({courseAttempts.length})</strong>
              <div className="ce-table-scroll">
                <table className="ce-prep-table">
                  <thead>
                    <tr>
                      <th>Modalidade</th>
                      <th>Atividade</th>
                      <th>Resultado</th>
                      <th>Duração</th>
                      <th>Data</th>
                    </tr>
                  </thead>
                  <tbody>
                    {courseAttempts.slice(0, 12).map(att => (
                      <tr key={att.id}>
                        <td>
                          <span className="ce-badge">
                            {att.kind === "flashcard"
                              ? "Flashcards"
                              : att.kind === "review"
                              ? "Revisão de erros"
                              : att.kind === "simulado"
                              ? "Simulado"
                              : "Prática"}
                          </span>
                        </td>
                        <td>{att.title}</td>
                        <td>
                          {att.correctItems}/{att.answeredItems ?? att.totalItems} ({att.scorePercent}
                          %)
                          {att.blankItems && att.blankItems > 0
                            ? ` · ${att.blankItems} em branco`
                            : ""}
                        </td>
                        <td>
                          <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                            <Clock size={12} /> {att.durationSec}s
                          </span>
                        </td>
                        <td>{new Date(att.createdAt).toLocaleString("pt-BR")}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
