import React, { useMemo, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCheck,
  ChevronRight,
  ExternalLink,
  FlaskConical,
  Info,
  Layers,
  RotateCcw,
  Search,
  Sparkles,
} from "lucide-react";
import { PrepFlashcardsPanel } from "../components/preparation/PrepFlashcardsPanel";
import { PrepQuestionsPanel } from "../components/preparation/PrepQuestionsPanel";
import { usePlatform } from "../context/PlatformContext";
import {
  computeBlockProgress,
  getBlockById,
  getBlockSubtopicIds,
  getCourseByIds,
  MATERIAL_KIND_LABELS,
  PREP_STATUS_LABELS,
} from "../data/preparation";
import { TRACKS } from "../data/tracks";
import type { PrepStudyStatus } from "../types/preparation";

const STATUS_OPTIONS: PrepStudyStatus[] = ["not_started", "in_progress", "studied", "review"];

export const PreparationBlockPage: React.FC = () => {
  const { examId = "saep", courseId = "redes", blockId } = useParams();
  const { data, setPrepSubtopicStatus, setPrepBlockBulkStatus, pushToast } = usePlatform();

  const resolved = getCourseByIds(examId, courseId);
  if (!resolved) {
    return <Navigate to="/preparacao" replace />;
  }

  const { exam, course } = resolved;
  const block = getBlockById(course, blockId);
  if (!block) {
    return <Navigate to={`/preparacao/${exam.id}/${course.id}/blocos`} replace />;
  }

  const [subSearch, setSubSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<PrepStudyStatus | "ALL">("ALL");
  const [practiceTab, setPracticeTab] = useState<"flashcards" | "questoes" | null>(null);

  const progressMap = data.prepSubtopicProgress || {};
  const blockProgress = computeBlockProgress(block, progressMap);

  const blockIndex = course.blocks.findIndex(b => b.id === block.id);
  const prevBlock = blockIndex > 0 ? course.blocks[blockIndex - 1] : undefined;
  const nextBlock =
    blockIndex >= 0 && blockIndex + 1 < course.blocks.length
      ? course.blocks[blockIndex + 1]
      : undefined;

  const siacList = useMemo(
    () => course.siacCompetencies.filter(c => block.siacCompetencyIds.includes(c.id)),
    [block.siacCompetencyIds, course.siacCompetencies]
  );

  const relatedTracks = useMemo(
    () =>
      (block.relatedTrackIds || [])
        .map(id => TRACKS.find(t => t.id === id))
        .filter((t): t is NonNullable<typeof t> => Boolean(t)),
    [block.relatedTrackIds]
  );

  const blockMaterials = useMemo(
    () =>
      (data.prepMaterials || []).filter(
        m => m.examId === exam.id && m.courseId === course.id && m.blockId === block.id
      ),
    [block.id, course.id, data.prepMaterials, exam.id]
  );

  const filteredSubjects = useMemo(() => {
    const q = subSearch.trim().toLowerCase();
    return block.subjects
      .map(subj => {
        const subjectMatches = q
          ? `${subj.code} ${subj.title}`.toLowerCase().includes(q)
          : false;
        const subtopics = subj.subtopics.filter(st => {
          const stStatus = progressMap[st.id]?.status || "not_started";
          if (statusFilter !== "ALL" && stStatus !== statusFilter) return false;
          if (q && !subjectMatches) {
            return `${st.label} ${st.note || ""}`.toLowerCase().includes(q);
          }
          return true;
        });
        return { ...subj, subtopics };
      })
      .filter(subj => subj.subtopics.length > 0 || (subj.portTable && !q && statusFilter === "ALL"));
  }, [block.subjects, progressMap, statusFilter, subSearch]);

  const handleBulkStatus = async (status: PrepStudyStatus) => {
    const entries: { subtopicId: string; subjectId: string }[] = [];
    for (const subj of block.subjects) {
      for (const st of subj.subtopics) {
        entries.push({ subtopicId: st.id, subjectId: subj.id });
      }
    }
    await setPrepBlockBulkStatus({
      examId: exam.id,
      courseId: course.id,
      blockId: block.id,
      entries,
      status,
    });
    pushToast(
      `Bloco ${block.code} atualizado`,
      `${entries.length} subtópicos marcados como "${PREP_STATUS_LABELS[status]}".`,
      "success"
    );
  };

  const totalSubCount = getBlockSubtopicIds(block).length;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {/* Breadcrumb */}
      <nav className="ce-prep-breadcrumb" aria-label="Navegação estrutural">
        <Link to="/preparacao">Preparação</Link>
        <ChevronRight size={14} />
        <Link to={`/preparacao/${exam.id}/${course.id}/blocos`}>
          {exam.shortName} · {course.shortTitle}
        </Link>
        <ChevronRight size={14} />
        <span>Bloco {block.code}</span>
      </nav>

      {/* Seletor rápido de blocos 01..26 (navegação ágil inspirada no ENEM Wiki) */}
      <div className="ce-surface ce-prep-block-rail-wrap">
        <span className="ce-muted" style={{ fontSize: 12, fontWeight: 600, flexShrink: 0 }}>
          Saltar bloco:
        </span>
        <nav className="ce-prep-block-rail" aria-label="Seletor rápido de blocos SAEP">
          {course.blocks.map(b => {
            const bp = computeBlockProgress(b, progressMap);
            const isCurr = b.id === block.id;
            return (
              <Link
                key={b.id}
                to={`/preparacao/${exam.id}/${course.id}/blocos/${b.id}`}
                className={`ce-prep-rail-pill ${isCurr ? "is-current" : ""} is-${bp.status}`}
                title={`Bloco ${b.code} — ${b.title} (${PREP_STATUS_LABELS[bp.status]})`}
              >
                {b.code}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Cabeçalho do Bloco */}
      <section className="ce-surface ce-prep-block-header">
        <div className="ce-prep-block-header-top">
          <div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
              <span className="ce-badge">Bloco {block.code} de 26</span>
              <span className="ce-badge">{block.partTitle}</span>
              <span className="ce-badge">{PREP_STATUS_LABELS[blockProgress.status]}</span>
            </div>
            <h1 style={{ margin: "10px 0 6px", fontSize: "clamp(1.35rem, 2.5vw, 1.85rem)" }}>
              {block.title}
            </h1>
            <p className="ce-muted" style={{ margin: 0, fontSize: 13 }}>
              {block.subjects.length} assuntos · {totalSubCount} subtópicos ·{" "}
              {blockProgress.studied} estudados · {blockProgress.review} em revisão
            </p>
          </div>

          <div className="ce-prep-block-bulk-actions">
            <button
              type="button"
              className="ce-btn ce-btn-primary"
              onClick={() => void handleBulkStatus("studied")}
            >
              <CheckCheck size={15} />
              Concluir bloco
            </button>
            <button
              type="button"
              className="ce-btn ce-btn-secondary"
              onClick={() => void handleBulkStatus("review")}
            >
              Marcar revisão
            </button>
            <button
              type="button"
              className="ce-btn ce-btn-ghost"
              onClick={() => void handleBulkStatus("not_started")}
              title="Resetar status do bloco"
            >
              <RotateCcw size={15} />
              Resetar
            </button>
          </div>
        </div>

        <div className="ce-progress-track" style={{ height: 8 }}>
          <div className="ce-progress-fill" style={{ width: `${blockProgress.percent}%` }} />
        </div>

        {/* SIAC Competencies */}
        {siacList.length > 0 && (
          <div className="ce-prep-siac-pills">
            <span className="ce-muted" style={{ fontSize: 12, display: "inline-flex", alignItems: "center", gap: 5 }}>
              <Award size={14} /> Competências SIAC relacionadas (mapeamento temático):
            </span>
            {siacList.map(c => (
              <span key={c.id} className="ce-badge" title={c.mappingNote}>
                {c.title}
              </span>
            ))}
          </div>
        )}
      </section>

      {/* Nota explícita de aprofundamento quando presente no bloco */}
      {block.deepeningTopicsNote && (
        <section className="ce-surface ce-prep-deep-banner">
          <Sparkles size={18} style={{ color: "var(--accent-primary)", flexShrink: 0 }} />
          <div>
            <strong>Distinção curricular — Tópicos de aprofundamento:</strong>{" "}
            <span className="ce-muted">{block.deepeningTopicsNote}</span>
          </div>
        </section>
      )}

      {/* Integração com Trilhas, Labs e Materiais do Bloco */}
      <section className="ce-surface ce-prep-integration-strip">
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
          <span style={{ fontSize: 13, fontWeight: 600 }}>
            Prática integrada neste bloco:
          </span>
          {relatedTracks.map(track => (
            <Link
              key={track.id}
              to={`/trilhas/${track.id}`}
              className="ce-btn ce-btn-secondary"
            >
              <BookOpen size={14} />
              Trilha {track.shortName} <ExternalLink size={12} />
            </Link>
          ))}
          {block.hasLabSupport && (
            <Link to="/laboratorios" className="ce-btn ce-btn-secondary">
              <FlaskConical size={14} />
              Laboratórios <ExternalLink size={12} />
            </Link>
          )}
          <span className="ce-badge">{blockMaterials.length} material(is) no bloco</span>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button
            type="button"
            className={`ce-btn ${practiceTab === "flashcards" ? "ce-btn-primary" : "ce-btn-secondary"}`}
            onClick={() => setPracticeTab(t => (t === "flashcards" ? null : "flashcards"))}
          >
            Flashcards do bloco
          </button>
          <button
            type="button"
            className={`ce-btn ${practiceTab === "questoes" ? "ce-btn-primary" : "ce-btn-secondary"}`}
            onClick={() => setPracticeTab(t => (t === "questoes" ? null : "questoes"))}
          >
            Questões do bloco
          </button>
        </div>
      </section>

      {practiceTab === "flashcards" && (
        <PrepFlashcardsPanel course={course} defaultBlockId={block.id} />
      )}
      {practiceTab === "questoes" && (
        <PrepQuestionsPanel course={course} defaultBlockId={block.id} />
      )}

      {blockMaterials.length > 0 && (
        <section className="ce-surface ce-prep-editor">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <strong style={{ fontSize: 14 }}>
              Materiais na biblioteca vinculados ao Bloco {block.code} ({blockMaterials.length})
            </strong>
            <Link
              to={`/preparacao/${exam.id}/${course.id}/biblioteca`}
              className="ce-btn ce-btn-ghost"
            >
              Ver na Biblioteca <ExternalLink size={13} />
            </Link>
          </div>
          <div className="ce-prep-siac-grid">
            {blockMaterials.map(mat => {
              const targetSection =
                mat.kind === "flashcard-deck"
                  ? "flashcards"
                  : mat.kind === "question-bank"
                  ? "questoes"
                  : mat.kind === "simulado"
                  ? "simulados"
                  : "biblioteca";
              return (
                <div key={mat.id} className="ce-prep-card-row">
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                    <span className="ce-badge">{MATERIAL_KIND_LABELS[mat.kind]}</span>
                    {mat.importMeta && (
                      <span className="ce-badge ce-prep-badge-imported">Importado</span>
                    )}
                  </div>
                  <strong style={{ fontSize: 13 }}>{mat.title}</strong>
                  <span className="ce-muted" style={{ fontSize: 12 }}>
                    Autor: {mat.author.name} · {mat.license}
                  </span>
                  <Link
                    to={`/preparacao/${exam.id}/${course.id}/${targetSection}`}
                    className="ce-btn ce-btn-secondary"
                    style={{ alignSelf: "flex-start" }}
                  >
                    Abrir em {targetSection}
                  </Link>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Filtros internos dos assuntos e subtópicos */}
      <section className="ce-surface ce-prep-filters-bar">
        <div style={{ position: "relative", flex: "1 1 240px" }}>
          <Search
            size={14}
            style={{ position: "absolute", left: 12, top: 12, color: "var(--text-muted)" }}
          />
          <input
            className="ce-input"
            style={{ paddingLeft: 34 }}
            placeholder="Filtrar assuntos e subtópicos deste bloco..."
            value={subSearch}
            onChange={e => setSubSearch(e.target.value)}
            aria-label="Buscar subtópicos do bloco"
          />
        </div>
        <select
          className="ce-input ce-prep-select"
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value as PrepStudyStatus | "ALL")}
          aria-label="Filtrar subtópicos por status"
        >
          <option value="ALL">Todos os status</option>
          {STATUS_OPTIONS.map(st => (
            <option key={st} value={st}>
              {PREP_STATUS_LABELS[st]}
            </option>
          ))}
        </select>
      </section>

      {/* Assuntos e Subtópicos completos do bloco */}
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {filteredSubjects.length === 0 ? (
          <section className="ce-surface ce-prep-empty-state">
            <Info size={24} style={{ color: "var(--accent-primary)" }} />
            <h4>Nenhum subtópico encontrado neste filtro</h4>
          </section>
        ) : (
          filteredSubjects.map(subj => (
            <section key={subj.id} className="ce-surface ce-prep-subject-card">
              <div className="ce-prep-subject-head">
                <span className="ce-badge">{subj.code}</span>
                <h2 style={{ margin: 0, fontSize: 17 }}>{subj.title}</h2>
              </div>

              {subj.subtopics.length > 0 && (
                <ul className="ce-prep-subtopics-list">
                  {subj.subtopics.map(st => {
                    const currentStatus = progressMap[st.id]?.status || "not_started";
                    return (
                      <li key={st.id} className={`ce-prep-subtopic-item is-${currentStatus}`}>
                        <div className="ce-prep-subtopic-text">
                          <span>{st.label}</span>
                          {st.tier === "deepening" && (
                            <span className="ce-badge ce-prep-badge-deep">Aprofundamento</span>
                          )}
                          {st.note && (
                            <span className="ce-muted" style={{ fontSize: 12 }}>
                              ({st.note})
                            </span>
                          )}
                        </div>
                        <div className="ce-prep-status-group" role="group" aria-label={`Status de ${st.label}`}>
                          {STATUS_OPTIONS.map(opt => (
                            <button
                              key={opt}
                              type="button"
                              className={`ce-prep-status-pill ${
                                currentStatus === opt ? `is-active is-${opt}` : ""
                              }`}
                              onClick={() =>
                                void setPrepSubtopicStatus({
                                  subtopicId: st.id,
                                  examId: exam.id,
                                  courseId: course.id,
                                  blockId: block.id,
                                  subjectId: subj.id,
                                  status: opt,
                                })
                              }
                            >
                              {PREP_STATUS_LABELS[opt]}
                            </button>
                          ))}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}

              {/* Tabela de 21 Portas Essenciais (Bloco 09 · Assunto 9.3) */}
              {subj.portTable && subj.portTable.length > 0 && (
                <div className="ce-prep-ports-box">
                  <strong style={{ display: "block", marginBottom: 8, fontSize: 14 }}>
                    Tabela de {subj.portTable.length} portas TCP/UDP essenciais para o SAEP
                  </strong>
                  <div className="ce-table-scroll">
                    <table className="ce-prep-table">
                      <thead>
                        <tr>
                          <th>Porta / Protocolo</th>
                          <th>Serviço / Uso principal</th>
                        </tr>
                      </thead>
                      <tbody>
                        {subj.portTable.map(row => (
                          <tr key={row.id}>
                            <td>
                              <code>{row.port}</code>
                            </td>
                            <td>{row.service}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </section>
          ))
        )}
      </div>

      {/* 8 Dimensões de estudo aplicadas ao bloco */}
      <section className="ce-surface ce-prep-editor">
        <h3 style={{ margin: 0, fontSize: 17, display: "flex", alignItems: "center", gap: 8 }}>
          <Layers size={17} /> Checklist das 8 Dimensões de Estudo para este Bloco
        </h3>
        <div className="ce-prep-siac-grid">
          {course.studyDimensions.map(dim => (
            <div key={dim.id} className="ce-prep-card-row">
              <strong style={{ fontSize: 13 }}>
                {dim.order}. {dim.title}
              </strong>
              <p className="ce-muted" style={{ fontSize: 12, margin: 0 }}>
                {dim.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Navegação Bloco Anterior / Próximo Bloco */}
      <div className="ce-prep-block-pager">
        {prevBlock ? (
          <Link
            to={`/preparacao/${exam.id}/${course.id}/blocos/${prevBlock.id}`}
            className="ce-btn ce-btn-secondary"
          >
            <ArrowLeft size={15} />
            Bloco {prevBlock.code} — {prevBlock.title}
          </Link>
        ) : (
          <span />
        )}
        {nextBlock && (
          <Link
            to={`/preparacao/${exam.id}/${course.id}/blocos/${nextBlock.id}`}
            className="ce-btn ce-btn-primary"
          >
            Bloco {nextBlock.code} — {nextBlock.title}
            <ArrowRight size={15} />
          </Link>
        )}
      </div>
    </div>
  );
};
