import React, { useMemo } from "react";
import { Link } from "react-router-dom";
import { Award, BarChart3, CheckCircle2, Clock, Info, Layers } from "lucide-react";
import { usePlatform } from "../../context/PlatformContext";
import {
  computeBlockProgress,
  computeCourseProgress,
  computeSiacProgress,
  PREP_STATUS_LABELS,
} from "../../data/preparation";
import type { PreparationCourse } from "../../types/preparation";

interface PrepPerformancePanelProps {
  course: PreparationCourse;
}

export const PrepPerformancePanel: React.FC<PrepPerformancePanelProps> = ({ course }) => {
  const { data } = usePlatform();

  const summary = useMemo(
    () => computeCourseProgress(course, data.prepSubtopicProgress || {}),
    [course, data.prepSubtopicProgress]
  );

  const siacRows = useMemo(
    () => computeSiacProgress(course, data.prepSubtopicProgress || {}),
    [course, data.prepSubtopicProgress]
  );

  const courseAttempts = useMemo(
    () =>
      (data.prepAttempts || []).filter(
        a => a.examId === course.examId && a.courseId === course.id
      ),
    [course.examId, course.id, data.prepAttempts]
  );

  const averageQuizScore = useMemo(() => {
    const scored = courseAttempts.filter(a => a.kind === "question" || a.kind === "simulado");
    if (scored.length === 0) return null;
    const sum = scored.reduce((acc, item) => acc + item.scorePercent, 0);
    return Math.round(sum / scored.length);
  }, [courseAttempts]);

  const materialCount = useMemo(
    () =>
      (data.prepMaterials || []).filter(
        m => m.examId === course.examId && m.courseId === course.id
      ).length,
    [course.examId, course.id, data.prepMaterials]
  );

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      {/* Resumo numérico real */}
      <div className="ce-prep-kpi-grid">
        <div className="ce-surface ce-prep-kpi-card">
          <span className="ce-muted">Subtópicos estudados</span>
          <strong>
            {summary.studiedSubtopics}/{summary.totalSubtopics} ({summary.percent}%)
          </strong>
        </div>
        <div className="ce-surface ce-prep-kpi-card">
          <span className="ce-muted">Blocos concluídos</span>
          <strong>
            {summary.completedBlocks}/{summary.totalBlocks}
          </strong>
        </div>
        <div className="ce-surface ce-prep-kpi-card">
          <span className="ce-muted">Média em questões/simulados</span>
          <strong>{averageQuizScore !== null ? `${averageQuizScore}%` : "Sem registros"}</strong>
        </div>
        <div className="ce-surface ce-prep-kpi-card">
          <span className="ce-muted">Materiais cadastrados</span>
          <strong>{materialCount}</strong>
        </div>
      </div>

      {/* Cobertura por Competência SIAC (mapeamento temático) */}
      <section className="ce-surface ce-prep-editor">
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
          <h4 style={{ margin: 0, display: "flex", alignItems: "center", gap: 8 }}>
            <Award size={18} />
            Cobertura Temática por Competência SIAC
          </h4>
          <span className="ce-badge">Correspondência temática da matriz</span>
        </div>
        <p className="ce-muted" style={{ fontSize: 12, margin: 0, display: "flex", gap: 6 }}>
          <Info size={14} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>{course.siacDisclaimer}</span>
        </p>

        <div className="ce-prep-siac-grid">
          {siacRows.map(comp => (
            <div key={comp.id} className="ce-prep-card-row">
              <div style={{ display: "flex", justifyContent: "space-between", gap: 8, alignItems: "center" }}>
                <strong style={{ fontSize: 13 }}>{comp.title}</strong>
                <span className="ce-badge">{comp.percent}%</span>
              </div>
              <div className="ce-progress-track" style={{ height: 6 }}>
                <div className="ce-progress-fill" style={{ width: `${comp.percent}%` }} />
              </div>
              <p className="ce-muted" style={{ fontSize: 12, margin: 0 }}>
                {comp.studiedSubtopics}/{comp.totalSubtopics} subtópicos · Blocos{" "}
                {comp.blockNumbers.map(n => String(n).padStart(2, "0")).join(", ")}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Progresso detalhado nos 26 blocos */}
      <section className="ce-surface ce-prep-editor">
        <h4 style={{ margin: 0, display: "flex", alignItems: "center", gap: 8 }}>
          <Layers size={18} />
          Progresso nos 26 Blocos
        </h4>
        <div className="ce-prep-siac-grid">
          {course.blocks.map(block => {
            const bp = computeBlockProgress(block, data.prepSubtopicProgress || {});
            return (
              <Link
                key={block.id}
                to={`/preparacao/${course.examId}/${course.id}/blocos/${block.id}`}
                className="ce-prep-card-row ce-prep-link-card"
              >
                <div style={{ display: "flex", justifyContent: "space-between", gap: 8, alignItems: "center" }}>
                  <strong style={{ fontSize: 13 }}>
                    Bloco {block.code} — {block.title}
                  </strong>
                  <span className="ce-badge">{PREP_STATUS_LABELS[bp.status]}</span>
                </div>
                <div className="ce-progress-track" style={{ height: 6 }}>
                  <div className="ce-progress-fill" style={{ width: `${bp.percent}%` }} />
                </div>
                <span className="ce-muted" style={{ fontSize: 12 }}>
                  {bp.studied}/{bp.totalSubtopics} estudados ({bp.percent}%)
                  {bp.review > 0 ? ` · ${bp.review} em revisão` : ""}
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Histórico real de tentativas */}
      <section className="ce-surface ce-prep-editor">
        <h4 style={{ margin: 0, display: "flex", alignItems: "center", gap: 8 }}>
          <BarChart3 size={18} />
          Histórico de Sessões (Flashcards, Questões e Simulados)
        </h4>
        {courseAttempts.length === 0 ? (
          <p className="ce-muted" style={{ fontSize: 13, margin: 0 }}>
            Nenhuma sessão concluída até o momento. Pratique flashcards, bancos de questões ou um
            simulado para registrar métricas reais aqui.
          </p>
        ) : (
          <div className="ce-table-scroll">
            <table className="ce-prep-table">
              <thead>
                <tr>
                  <th>Tipo</th>
                  <th>Atividade</th>
                  <th>Resultado</th>
                  <th>Duração</th>
                  <th>Data</th>
                </tr>
              </thead>
              <tbody>
                {courseAttempts.map(att => (
                  <tr key={att.id}>
                    <td>
                      <span className="ce-badge">
                        {att.kind === "flashcard"
                          ? "Flashcards"
                          : att.kind === "question"
                          ? "Questões"
                          : "Simulado"}
                      </span>
                    </td>
                    <td>{att.title}</td>
                    <td>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                        <CheckCircle2 size={14} style={{ color: "var(--accent-primary)" }} />
                        {att.correctItems}/{att.totalItems} ({att.scorePercent}%)
                      </span>
                    </td>
                    <td>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                        <Clock size={13} />
                        {att.durationSec}s
                      </span>
                    </td>
                    <td>{new Date(att.createdAt).toLocaleString("pt-BR")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
