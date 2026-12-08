import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  FileUp,
  GraduationCap,
  Layers,
} from "lucide-react";
import { AmbientAurora } from "../components/motion/AmbientAurora";
import { ShinyText } from "../components/motion/ShinyText";
import { SpotlightCard } from "../components/motion/SpotlightCard";
import { PrepPackImportPanel } from "../components/preparation/PrepPackImportPanel";
import { HeroIllustration } from "../components/shared/HeroIllustration";
import { usePlatform } from "../context/PlatformContext";
import {
  computeExamCountdown,
  computeTechnicalCoverage,
  getCourseMetaWorkspaceKey,
  getExamDateWorkspaceKey,
  resolveCourseOrImportedFallback,
  sanitizePackCardImage,
  sanitizePackCardSvg,
} from "../data/preparation";

export const PreparationHubPage: React.FC = () => {
  const { data } = usePlatform();
  const [importOpen, setImportOpen] = useState(false);

  const materials = data.prepMaterials || [];
  const attempts = data.prepAttempts || [];
  const mistakes = data.prepMistakes || [];

  const activeCourses = useMemo(() => {
    const seen = new Set<string>();
    const list: NonNullable<ReturnType<typeof resolveCourseOrImportedFallback>>[] = [];

    for (const mat of materials) {
      const key = `${mat.examId}::${mat.courseId}`;
      if (seen.has(key)) continue;
      seen.add(key);
      const resolved = resolveCourseOrImportedFallback(
        mat.examId,
        mat.courseId,
        materials,
        data.workspaces
      );
      if (resolved) list.push(resolved);
    }
    return list;
  }, [data.workspaces, materials]);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
      {/* Hero do Módulo Preparação */}
      <section className="ce-hero-banner ce-tracks-hero ce-prep-hub-hero">
        <AmbientAurora />
        <div className="ce-tracks-hero-copy">
          <span
            className="ce-badge"
            style={{ borderColor: "var(--border-accent)", color: "var(--accent-secondary)" }}
          >
            <GraduationCap size={13} />
            <ShinyText text="Módulo Preparação" />
          </span>
          <h1 className="ce-hero-title" style={{ marginTop: 10 }}>
            Preparação prática para provas e certificações
          </h1>
          <p className="ce-hero-sub" style={{ marginBottom: 0 }}>
            Estude com flashcards, resolva simulados, guarde seus próprios materiais ou importe
            arquivos de estudo e revise erros no seu tempo.
            <span style={{ display: "block", marginTop: 6, fontStyle: "italic", opacity: 0.9 }}>
              Tudo offline neste dispositivo.
            </span>
          </p>
        </div>

        <div className="ce-tracks-hero-right">
          <div className="ce-tracks-hero-art-wrap" aria-hidden="true">
            <HeroIllustration variant="preparation" />
          </div>

          <div className="ce-tracks-hero-metrics ce-prep-hero-metrics-compact">
            <div className="ce-metric-tile">
              <span>Materiais locais</span>
              <strong>{materials.length}</strong>
            </div>
            <div className="ce-metric-tile">
              <span>Para revisar</span>
              <strong>{mistakes.length}</strong>
            </div>
          </div>
        </div>
      </section>

      {/* Provas e Cursos Ativos (somente a partir de materiais importados/salvos) */}
      <section style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
            flexWrap: "wrap",
          }}
        >
          <div>
            <h2 style={{ margin: 0, fontSize: 20 }}>Suas preparações</h2>
            <p className="ce-muted" style={{ fontSize: 13, margin: "4px 0 0" }}>
              {activeCourses.length > 0
                ? "Entre no painel da preparação para acessar flashcards, simulados, biblioteca e revisão de erros."
                : "Importe um pacote de estudo para iniciar sua preparação neste dispositivo."}
            </p>
          </div>

          {activeCourses.length > 0 && (
            <button
              type="button"
              className={`ce-btn ${importOpen ? "ce-btn-secondary" : "ce-btn-primary"}`}
              onClick={() => setImportOpen(o => !o)}
            >
              <FileUp size={15} />
              {importOpen ? "Fechar importador" : "Importar pacote"}
            </button>
          )}
        </div>

        {importOpen && (
          <PrepPackImportPanel
            compact
            onImportComplete={() => setImportOpen(false)}
          />
        )}

        {activeCourses.length === 0 ? (
          <section className="ce-surface ce-prep-empty-state">
            <Layers size={28} style={{ color: "var(--accent-secondary)" }} />
            <h3 style={{ margin: "4px 0 0" }}>Nenhuma preparação carregada ainda</h3>
            <p className="ce-muted" style={{ maxWidth: 480, margin: 0 }}>
              Como em um baralho portátil, suas preparações aparecem aqui somente quando você
              importa um arquivo de estudo para este dispositivo.
            </p>
            {!importOpen && (
              <button
                type="button"
                className="ce-btn ce-btn-primary"
                onClick={() => setImportOpen(true)}
              >
                <FileUp size={15} />
                Importar pacote
              </button>
            )}
          </section>
        ) : (
          <div className="ce-prep-hub-grid">
            {activeCourses.map(({ exam, course }) => {
              const courseCoverage = computeTechnicalCoverage(
                course,
                attempts,
                data.prepSubtopicProgress || {},
                mistakes
              );
              const dateWs = data.workspaces?.[getExamDateWorkspaceKey(exam.id, course.id)] as
                | Record<string, unknown>
                | undefined;
              const savedDate =
                typeof dateWs?.examDate === "string" ? dateWs.examDate : undefined;
              const countdown = computeExamCountdown(savedDate);

              const courseMeta = data.workspaces?.[
                getCourseMetaWorkspaceKey(exam.id, course.id)
              ] as Record<string, unknown> | undefined;
              const customSvg = sanitizePackCardSvg(courseMeta?.cardSvg);
              const customImage = sanitizePackCardImage(courseMeta?.cardImage);

              return (
                <SpotlightCard
                  key={`${exam.id}-${course.id}`}
                  className="ce-surface ce-prep-exam-card ce-prep-exam-card-compact"
                >
                  <div className="ce-prep-exam-head">
                    <span
                      className="ce-badge"
                      style={{
                        background: exam.accentSoft,
                        borderColor: exam.accentBorder,
                        color: exam.accentSecondary,
                      }}
                    >
                      {exam.shortName} · {exam.category}
                    </span>
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
                      {countdown.status !== "unset" && (
                        <span className="ce-badge ce-prep-badge-countdown">
                          <Calendar size={12} /> {countdown.label}
                        </span>
                      )}
                      <span className="ce-badge">
                        <CheckCircle2 size={12} />{" "}
                        {courseCoverage.overallAccuracyPercent !== null
                          ? `${courseCoverage.overallAccuracyPercent}% de acerto`
                          : "Pronto para iniciar"}
                      </span>
                    </div>
                  </div>

                  {/* Emblema SVG ou imagem definida dentro do próprio pacote importado */}
                  <div className="ce-prep-card-emblem" aria-hidden="true">
                    {customImage ? (
                      <img
                        src={customImage}
                        alt=""
                        className="ce-prep-card-custom-img"
                      />
                    ) : customSvg ? (
                      <div
                        className="ce-prep-card-custom-svg"
                        dangerouslySetInnerHTML={{ __html: customSvg }}
                      />
                    ) : (
                      <svg viewBox="0 0 260 72" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <defs>
                          <linearGradient
                            id={`ce-card-bg-${exam.id}-${course.id}`}
                            x1="0"
                            y1="0"
                            x2="260"
                            y2="72"
                            gradientUnits="userSpaceOnUse"
                          >
                            <stop offset="0%" stopColor={course.accentColor} stopOpacity="0.16" />
                            <stop offset="100%" stopColor={course.accentSecondary} stopOpacity="0.06" />
                          </linearGradient>
                        </defs>
                        <rect
                          width="260"
                          height="72"
                          rx="12"
                          fill={`url(#ce-card-bg-${exam.id}-${course.id})`}
                          stroke="var(--border-subtle)"
                        />
                        <path
                          d="M18 36H242"
                          stroke={course.accentSecondary}
                          strokeOpacity="0.22"
                          strokeDasharray="4 4"
                        />
                        <ellipse
                          cx="130"
                          cy="36"
                          rx="74"
                          ry="26"
                          stroke={course.accentColor}
                          strokeOpacity="0.28"
                        />
                        <circle
                          cx="58"
                          cy="36"
                          r="10"
                          fill="var(--bg-surface-elevated)"
                          stroke={course.accentColor}
                          strokeOpacity="0.65"
                        />
                        <circle cx="58" cy="36" r="3.5" fill={course.accentSecondary} />
                        <rect
                          x="110"
                          y="16"
                          width="40"
                          height="40"
                          rx="12"
                          fill="var(--bg-surface-elevated)"
                          stroke={course.accentSecondary}
                          strokeOpacity="0.7"
                        />
                        <path
                          d="M122 41L127 32L133 38L138 29"
                          stroke={course.accentSecondary}
                          strokeWidth="2.1"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <circle cx="122" cy="41" r="2" fill={course.accentColor} />
                        <circle cx="138" cy="29" r="2" fill={course.accentSecondary} />
                        <circle
                          cx="202"
                          cy="36"
                          r="10"
                          fill="var(--bg-surface-elevated)"
                          stroke={course.accentSecondary}
                          strokeOpacity="0.55"
                        />
                        <rect
                          x="197.5"
                          y="31.5"
                          width="9"
                          height="9"
                          rx="2.5"
                          stroke={course.accentSecondary}
                          strokeWidth="1.5"
                        />
                        <circle cx="84" cy="20" r="2" fill={course.accentSecondary} opacity="0.6" />
                        <circle cx="176" cy="52" r="2" fill={course.accentColor} opacity="0.7" />
                      </svg>
                    )}
                  </div>

                  <h3 style={{ margin: "2px 0 0", fontSize: 18, lineHeight: 1.35, flex: 1 }}>
                    {course.title}
                  </h3>

                  <div style={{ marginTop: 4 }}>
                    <Link
                      to={`/preparacao/${exam.id}/${course.id}`}
                      className="ce-btn ce-btn-primary"
                    >
                      Abrir painel {exam.shortName}
                      <ArrowRight size={15} />
                    </Link>
                  </div>
                </SpotlightCard>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
