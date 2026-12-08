import React, { useMemo, useState } from "react";
import { Link, Navigate, useNavigate, useParams, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  BookCopy,
  Calendar,
  Edit3,
  GraduationCap,
  Layers,
  Library,
  RotateCcw,
  Search,
  Sparkles,
  Timer,
  Trash2,
} from "lucide-react";
import { AmbientAurora } from "../components/motion/AmbientAurora";
import { ShinyText } from "../components/motion/ShinyText";
import {
  PrepCoverageOverview,
  type CourseSectionTarget,
} from "../components/preparation/PrepCoverageOverview";
import { PrepFlashcardsPanel } from "../components/preparation/PrepFlashcardsPanel";
import { PrepLibraryPanel } from "../components/preparation/PrepLibraryPanel";
import { PrepMistakesPanel } from "../components/preparation/PrepMistakesPanel";
import { PrepSimuladosHub } from "../components/preparation/PrepSimuladosHub";
import { HeroIllustration } from "../components/shared/HeroIllustration";
import { usePlatform } from "../context/PlatformContext";
import {
  computeBlockProgress,
  computeExamCountdown,
  getExamDateWorkspaceKey,
  PREP_STATUS_LABELS,
  resolveCourseOrImportedFallback,
} from "../data/preparation";
import type { PrepStudyStatus } from "../types/preparation";

type RouteSection =
  | "inicio"
  | "flashcards"
  | "simulados"
  | "questoes"
  | "biblioteca"
  | "revisao"
  | "desempenho"
  | "blocos";

const VALID_SECTIONS: RouteSection[] = [
  "inicio",
  "flashcards",
  "simulados",
  "questoes",
  "biblioteca",
  "revisao",
  "desempenho",
  "blocos",
];

export const PreparationCoursePage: React.FC = () => {
  const { examId = "saep", courseId = "redes", section } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { data, saveWorkspace } = usePlatform();

  const resolved = resolveCourseOrImportedFallback(
    examId,
    courseId,
    data.prepMaterials || [],
    data.workspaces
  );
  if (!resolved) {
    return <Navigate to="/preparacao" replace />;
  }

  const { exam, course } = resolved;
  const activeSection: RouteSection =
    section && VALID_SECTIONS.includes(section as RouteSection)
      ? (section as RouteSection)
      : "inicio";

  const openImportParam = searchParams.get("importar") === "1";

  const courseMaterials = useMemo(
    () =>
      (data.prepMaterials || []).filter(
        m => m.examId === exam.id && m.courseId === course.id
      ),
    [course.id, data.prepMaterials, exam.id]
  );

  const courseAttempts = useMemo(
    () =>
      (data.prepAttempts || []).filter(
        a => a.examId === exam.id && a.courseId === course.id
      ),
    [course.id, data.prepAttempts, exam.id]
  );

  const courseMistakes = useMemo(
    () =>
      (data.prepMistakes || []).filter(
        m => m.examId === exam.id && m.courseId === course.id
      ),
    [course.id, data.prepMistakes, exam.id]
  );

  const deckCount = courseMaterials.filter(m => m.kind === "flashcard-deck").length;
  const bankCount = courseMaterials.filter(m => m.kind === "question-bank").length;
  const simuladoPresetCount = courseMaterials.filter(m => m.kind === "simulado").length;

  // Backwards-compatible internal catalog view (only when accessing /blocos directly)
  const [blockSearch, setBlockSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<PrepStudyStatus | "ALL">("ALL");
  const progressMap = data.prepSubtopicProgress || {};

  // Data da prova e contagem regressiva local por preparação
  const examDateKey = getExamDateWorkspaceKey(exam.id, course.id);
  const rawWs = data.workspaces?.[examDateKey] as Record<string, unknown> | undefined;
  const rawSavedDate = rawWs?.examDate;
  const savedExamDate = typeof rawSavedDate === "string" ? rawSavedDate : "";
  const countdown = useMemo(() => computeExamCountdown(savedExamDate), [savedExamDate]);
  const [editingDate, setEditingDate] = useState(false);
  const [dateDraft, setDateDraft] = useState(savedExamDate);

  const openDateEditor = () => {
    setDateDraft(savedExamDate);
    setEditingDate(true);
  };

  const handleSaveExamDate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dateDraft.trim()) return;
    await saveWorkspace(examDateKey, { examDate: dateDraft.trim() });
    setEditingDate(false);
  };

  const handleClearExamDate = async () => {
    await saveWorkspace(examDateKey, {});
    setDateDraft("");
    setEditingDate(false);
  };

  const filteredBlocks = useMemo(() => {
    const q = blockSearch.trim().toLowerCase();
    return course.blocks.filter(b => {
      const bp = computeBlockProgress(b, progressMap);
      if (statusFilter !== "ALL" && bp.status !== statusFilter) return false;
      if (q) {
        const hay = `${b.title} ${b.partTitle} ${b.subjects
          .map(s => `${s.title} ${s.subtopics.map(st => st.label).join(" ")}`)
          .join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [blockSearch, course.blocks, progressMap, statusFilter]);

  const goToSection = (sec: CourseSectionTarget | "questoes") => {
    navigate(
      sec === "inicio"
        ? `/preparacao/${exam.id}/${course.id}`
        : `/preparacao/${exam.id}/${course.id}/${sec}`
    );
  };

  const isHomeView = activeSection === "inicio" || activeSection === "desempenho";

  // Subnavegação enxuta dentro dos 4 fluxos principais (sem parede de abas)
  const workspacePills: {
    id: CourseSectionTarget;
    label: string;
    icon: React.FC<{ size?: number }>;
    badge?: number;
  }[] = [
    { id: "flashcards", label: "Flashcards", icon: BookCopy },
    { id: "simulados", label: "Simulados", icon: Timer },
    { id: "biblioteca", label: "Biblioteca", icon: Library },
    {
      id: "revisao",
      label: "Caderno de erros",
      icon: RotateCcw,
      badge: courseMistakes.length > 0 ? courseMistakes.length : undefined,
    },
  ];

  const isWorkspaceActive = (id: CourseSectionTarget) =>
    activeSection === id || (id === "simulados" && activeSection === "questoes");

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {/* Barra superior contextual */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
          flexWrap: "wrap",
        }}
      >
        {isHomeView ? (
          <>
            <Link to="/preparacao" className="ce-btn ce-btn-ghost" style={{ paddingLeft: 6 }}>
              <ArrowLeft size={15} />
              Voltar para Preparação
            </Link>
            <button
              type="button"
              className="ce-btn ce-btn-ghost ce-prep-library-utility-btn"
              onClick={() => goToSection("biblioteca")}
              title="Gerenciar materiais locais, importar e exportar pacotes .ceprep.json"
            >
              <Library size={14} />
              <span>Biblioteca e arquivos ({courseMaterials.length})</span>
            </button>
          </>
        ) : (
          <button
            type="button"
            className="ce-btn ce-btn-ghost"
            style={{ paddingLeft: 6 }}
            onClick={() => goToSection("inicio")}
          >
            <ArrowLeft size={15} />
            Início · {course.shortTitle}
          </button>
        )}

        {!isHomeView && (
          <nav className="ce-prep-workspace-pills" aria-label="Áreas principais de estudo SAEP">
            {workspacePills.map(pill => {
              const Icon = pill.icon;
              const active = isWorkspaceActive(pill.id);
              return (
                <button
                  key={pill.id}
                  type="button"
                  className={`ce-prep-tab-btn ${active ? "is-active" : ""}`}
                  onClick={() => goToSection(pill.id)}
                >
                  <Icon size={14} />
                  <span>{pill.label}</span>
                  {pill.badge !== undefined && (
                    <span className="ce-prep-pill-counter">{pill.badge}</span>
                  )}
                </button>
              );
            })}
          </nav>
        )}
      </div>

      {/* Tela Inicial SAEP — Redes de Computadores */}
      {isHomeView && (
        <>
          <section className="ce-hero-banner ce-tracks-hero ce-prep-home-hero">
            <AmbientAurora />
            <div className="ce-tracks-hero-copy">
              <span
                className="ce-badge"
                style={{
                  background: course.accentSoft,
                  borderColor: course.accentBorder,
                  color: course.accentSecondary,
                }}
              >
                <GraduationCap size={13} />
                <ShinyText text={`${exam.shortName} · Preparação Offline`} />
              </span>
              <h1 className="ce-hero-title" style={{ marginTop: 10 }}>
                {course.heroHeadline || course.title}
              </h1>
              <p className="ce-hero-sub" style={{ marginBottom: 14 }}>
                {course.heroSubheadline ||
                  "Estude no seu ritmo com flashcards, questões comentadas, simulados cronometrados e revisão contínua dos pontos que merecem reforço — tudo salvo localmente neste dispositivo."}
              </p>

              {/* Data da prova e contagem regressiva local */}
              <div className="ce-prep-countdown-bar">
                {editingDate ? (
                  <form className="ce-prep-countdown-form" onSubmit={handleSaveExamDate}>
                    <label htmlFor="prep-exam-date-input" className="ce-prep-label" style={{ margin: 0 }}>
                      Data da prova
                    </label>
                    <input
                      id="prep-exam-date-input"
                      type="date"
                      className="ce-input ce-prep-date-input"
                      value={dateDraft}
                      onChange={e => setDateDraft(e.target.value)}
                      required
                    />
                    <button type="submit" className="ce-btn ce-btn-primary">
                      Salvar
                    </button>
                    {savedExamDate && (
                      <button
                        type="button"
                        className="ce-btn ce-btn-ghost"
                        onClick={() => void handleClearExamDate()}
                        title="Remover data da prova"
                      >
                        <Trash2 size={14} /> Remover
                      </button>
                    )}
                    <button
                      type="button"
                      className="ce-btn ce-btn-ghost"
                      onClick={() => setEditingDate(false)}
                    >
                      Cancelar
                    </button>
                  </form>
                ) : countdown.status === "unset" ? (
                  <button
                    type="button"
                    className="ce-btn ce-btn-secondary ce-prep-countdown-trigger"
                    onClick={openDateEditor}
                  >
                    <Calendar size={14} />
                    Definir data da prova
                  </button>
                ) : (
                  <div className={`ce-prep-countdown-pill is-${countdown.status}`}>
                    <Calendar size={14} />
                    <strong>{countdown.label}</strong>
                    {countdown.status !== "past" && (
                      <span className="ce-muted">· {countdown.formattedDate}</span>
                    )}
                    <button
                      type="button"
                      className="ce-btn ce-btn-ghost"
                      style={{ padding: "2px 8px", fontSize: 12 }}
                      onClick={openDateEditor}
                    >
                      <Edit3 size={12} /> Alterar
                    </button>
                    <button
                      type="button"
                      className="ce-btn ce-btn-ghost"
                      style={{ padding: "2px 6px", fontSize: 12 }}
                      onClick={() => void handleClearExamDate()}
                      aria-label="Remover data da prova"
                      title="Remover data da prova"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="ce-tracks-hero-right">
              <div className="ce-tracks-hero-art-wrap" aria-hidden="true">
                <HeroIllustration variant="preparation" />
              </div>

              <div className="ce-tracks-hero-metrics ce-prep-hero-metrics-compact">
                <div className="ce-metric-tile">
                  <span>Materiais locais</span>
                  <strong>{courseMaterials.length}</strong>
                </div>
                <div className="ce-metric-tile">
                  <span>Para revisar</span>
                  <strong>{courseMistakes.length}</strong>
                </div>
              </div>
            </div>
          </section>

          {/* 3 Acessos Principais de Estudo */}
          <section aria-label="Acessos principais de estudo">
            <div className="ce-prep-bento-grid ce-prep-bento-grid-3">
              {/* 1. Simulados e Questões */}
              <button
                type="button"
                className="ce-surface ce-prep-bento-card is-trio is-cyan"
                onClick={() => goToSection("simulados")}
              >
                <div className="ce-prep-bento-top">
                  <span className="ce-prep-bento-icon is-cyan">
                    <Timer size={22} />
                  </span>
                  <span className="ce-badge">
                    {bankCount > 0
                      ? `${bankCount} banco(s) · ${simuladoPresetCount} simulado(s)`
                      : "Prática livre ou prova"}
                  </span>
                </div>
                <div className="ce-prep-bento-body">
                  <h3>Simulados e Questões</h3>
                  <p className="ce-muted">
                    Resolva questões com comentário imediato no modo prática livre ou monte um
                    simulado cronometrado completo para testar seu ritmo.
                  </p>
                </div>
                <span className="ce-prep-bento-cta">
                  Praticar ou iniciar simulado <ArrowRight size={15} />
                </span>
              </button>

              {/* 2. Flashcards */}
              <button
                type="button"
                className="ce-surface ce-prep-bento-card is-trio is-violet"
                onClick={() => goToSection("flashcards")}
              >
                <div className="ce-prep-bento-top">
                  <span className="ce-prep-bento-icon is-violet">
                    <BookCopy size={22} />
                  </span>
                  <span className="ce-badge">
                    {deckCount > 0 ? `${deckCount} baralho(s)` : "Frente e verso"}
                  </span>
                </div>
                <div className="ce-prep-bento-body">
                  <h3>Flashcards</h3>
                  <p className="ce-muted">
                    Vire cartões rapidamente para fixar conceitos, comandos e definições e separe o
                    que precisa rever.
                  </p>
                </div>
                <span className="ce-prep-bento-cta">
                  Abrir baralhos <ArrowRight size={15} />
                </span>
              </button>

              {/* 3. Caderno de erros (convite sereno e encorajador) */}
              <button
                type="button"
                className="ce-surface ce-prep-bento-card is-trio is-warm"
                onClick={() => goToSection("revisao")}
              >
                <div className="ce-prep-bento-top">
                  <span className="ce-prep-bento-icon is-warm">
                    <RotateCcw size={22} />
                  </span>
                  <span className={`ce-badge ${courseMistakes.length > 0 ? "ce-prep-badge-warm" : ""}`}>
                    {courseMistakes.length > 0
                      ? `${courseMistakes.length} questão(ões) aguardando`
                      : "Caderno em dia"}
                  </span>
                </div>
                <div className="ce-prep-bento-body">
                  <h3>Caderno de erros</h3>
                  <p className="ce-muted">
                    {courseMistakes.length > 0
                      ? "Retome com calma as questões que você errou antes, confira o comentário e decida quando tirar da lista."
                      : "Errou em uma prática ou simulado? A questão fica guardada aqui para você tentar de novo no seu ritmo."}
                  </p>
                </div>
                <span className="ce-prep-bento-cta">
                  {courseMistakes.length > 0 ? "Retomar no caderno" : "Conhecer minha revisão"}{" "}
                  <ArrowRight size={15} />
                </span>
              </button>
            </div>
          </section>

          {/* Cobertura técnica e desempenho visível direto na tela inicial */}
          <PrepCoverageOverview
            course={course}
            onNavigate={target => goToSection(target)}
            defaultExpanded={activeSection === "desempenho"}
          />

          {/* Convite sutil se ainda não houver nenhuma tentativa e biblioteca estiver vazia */}
          {courseMaterials.length === 0 && courseAttempts.length === 0 && (
            <section className="ce-surface ce-prep-integration-strip">
              <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13 }}>
                <Sparkles size={15} style={{ color: "var(--accent-secondary)", flexShrink: 0 }} />
                <span>
                  Quer começar rapidamente em <strong>{course.shortTitle}</strong>? Na{" "}
                  <strong>Biblioteca</strong> você pode criar seus materiais ou importar um pacote{" "}
                  <code>.ceprep.json</code> quando quiser.
                </span>
              </div>
              <button
                type="button"
                className="ce-btn ce-btn-secondary"
                onClick={() => navigate(`/preparacao/${exam.id}/${course.id}/biblioteca?importar=1`)}
              >
                Importar pacote na Biblioteca <ArrowRight size={14} />
              </button>
            </section>
          )}
        </>
      )}

      {/* Fluxo 1: Flashcards */}
      {activeSection === "flashcards" && (
        <PrepFlashcardsPanel
          course={course}
          onGoToBiblioteca={() =>
            navigate(`/preparacao/${exam.id}/${course.id}/biblioteca?importar=1`)
          }
          onReturnHome={() => goToSection("inicio")}
        />
      )}

      {/* Fluxo 2: Simulados e Questões unificados */}
      {(activeSection === "simulados" || activeSection === "questoes") && (
        <PrepSimuladosHub
          course={course}
          initialMode={activeSection === "questoes" ? "practice" : "simulado"}
          onGoToBiblioteca={() =>
            navigate(`/preparacao/${exam.id}/${course.id}/biblioteca?importar=1`)
          }
          onGoToMistakes={() => goToSection("revisao")}
        />
      )}

      {/* Fluxo 3: Biblioteca local */}
      {activeSection === "biblioteca" && (
        <PrepLibraryPanel
          course={course}
          initialImportOpen={openImportParam}
          onJumpToSection={sec => goToSection(sec)}
        />
      )}

      {/* Fluxo 4: Revisão de erros */}
      {activeSection === "revisao" && (
        <PrepMistakesPanel
          course={course}
          onGoToSimulados={() => goToSection("simulados")}
          onReturnHome={() => goToSection("inicio")}
        />
      )}

      {/* Rota legada /blocos mantida funcional para compatibilidade direta */}
      {activeSection === "blocos" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <section className="ce-surface ce-prep-toolbar">
            <div>
              <h2 style={{ margin: 0, fontSize: 20, display: "flex", alignItems: "center", gap: 8 }}>
                <Layers size={18} /> Índice de tópicos da matriz
              </h2>
              <p className="ce-muted" style={{ fontSize: 13, margin: "4px 0 0" }}>
                Consulta direta dos assuntos do currículo SAEP.
              </p>
            </div>
            <button
              type="button"
              className="ce-btn ce-btn-secondary"
              onClick={() => goToSection("inicio")}
            >
              Voltar ao painel inicial
            </button>
          </section>

          <section className="ce-surface ce-prep-filters-bar">
            <div style={{ position: "relative", flex: "1 1 240px" }}>
              <Search
                size={14}
                style={{ position: "absolute", left: 12, top: 12, color: "var(--text-muted)" }}
              />
              <input
                className="ce-input"
                style={{ paddingLeft: 34 }}
                placeholder="Buscar assunto (ex.: VLAN, BGP, SSH)..."
                value={blockSearch}
                onChange={e => setBlockSearch(e.target.value)}
                aria-label="Buscar assunto"
              />
            </div>
            <select
              className="ce-input ce-prep-select"
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value as PrepStudyStatus | "ALL")}
              aria-label="Filtrar por status de estudo"
            >
              <option value="ALL">Todos os status</option>
              {(Object.keys(PREP_STATUS_LABELS) as PrepStudyStatus[]).map(st => (
                <option key={st} value={st}>
                  {PREP_STATUS_LABELS[st]}
                </option>
              ))}
            </select>
          </section>

          <div className="ce-prep-blocks-grid">
            {filteredBlocks.map(block => {
              const bp = computeBlockProgress(block, progressMap);
              return (
                <article key={block.id} className="ce-surface ce-prep-block-card">
                  <div className="ce-prep-material-top">
                    <span className="ce-badge">{block.partTitle}</span>
                    <span className="ce-badge">{PREP_STATUS_LABELS[bp.status]}</span>
                  </div>
                  <h4 style={{ margin: "8px 0 4px", fontSize: 16 }}>{block.title}</h4>
                  <p className="ce-muted" style={{ fontSize: 12, margin: 0 }}>
                    {block.subjects.map(s => s.title).slice(0, 3).join(" · ")}
                  </p>
                  <div className="ce-progress-track" style={{ height: 6, marginTop: "auto" }}>
                    <div className="ce-progress-fill" style={{ width: `${bp.percent}%` }} />
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                    <span className="ce-muted" style={{ fontSize: 12 }}>
                      {bp.studied}/{bp.totalSubtopics} tópicos
                    </span>
                    <Link
                      to={`/preparacao/${exam.id}/${course.id}/blocos/${block.id}`}
                      className="ce-btn ce-btn-primary"
                    >
                      Abrir tópico <ArrowRight size={14} />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
