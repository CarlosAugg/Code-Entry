import React, { useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  Download,
  Edit3,
  FileArchive,
  FileText,
  Flag,
  History,
  Layers,
  Play,
  Trash2,
  X,
} from "lucide-react";
import { usePlatform } from "../../context/PlatformContext";
import {
  exportMaterialBundle,
  exportPrepPack,
  MATERIAL_KIND_LABELS,
  MATERIAL_LICENSE_LABELS,
  MATERIAL_ORIGIN_LABELS,
  resolveCurriculumContext,
} from "../../data/preparation";
import type {
  MaterialReport,
  PreparationCourse,
  StudyMaterialKind,
  StudyMaterialRecord,
} from "../../types/preparation";
import {
  PrepMaterialMetaFields,
  type MaterialMetaFormState,
} from "./PrepMaterialMetaFields";
import { PrepPackImportPanel } from "./PrepPackImportPanel";

interface PrepLibraryPanelProps {
  course: PreparationCourse;
  initialImportOpen?: boolean;
  onJumpToSection?: (section: "flashcards" | "questoes" | "simulados" | "biblioteca") => void;
}

const createMeta = (authorName: string): MaterialMetaFormState => ({
  title: "",
  description: "",
  blockId: "",
  subjectId: "",
  difficulty: "Intermediário",
  tagsText: "",
  authorName: authorName || "Estudante",
  origin: "user-authorial",
  visibility: "shared",
  license: "CC-BY-4.0",
  provenanceNote: "",
  rightsConfirmed: true,
  versionSummary: "",
});

export const PrepLibraryPanel: React.FC<PrepLibraryPanelProps> = ({
  course,
  initialImportOpen = false,
  onJumpToSection,
}) => {
  const { data, savePrepMaterial, deletePrepMaterial, flagPrepMaterial, pushToast } =
    usePlatform();
  const [importOpen, setImportOpen] = useState(initialImportOpen);

  useEffect(() => {
    if (initialImportOpen) setImportOpen(true);
  }, [initialImportOpen]);

  const materials = useMemo(
    () =>
      (data.prepMaterials || []).filter(
        m => m.examId === course.examId && m.courseId === course.id
      ),
    [course.examId, course.id, data.prepMaterials]
  );

  const [search, setSearch] = useState("");
  const [kindFilter, setKindFilter] = useState<StudyMaterialKind | "ALL">("ALL");
  const [sourceFilter, setSourceFilter] = useState<"ALL" | "local" | "imported">("ALL");

  // Summary / Collection editor modal inline
  const [editorMode, setEditorMode] = useState<"summary" | "collection" | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [meta, setMeta] = useState<MaterialMetaFormState>(() =>
    createMeta(data.settings.displayName)
  );
  const [summaryMarkdown, setSummaryMarkdown] = useState("");
  const [summaryTakeaways, setSummaryTakeaways] = useState("");
  const [summaryDimensionId, setSummaryDimensionId] = useState<string>("");
  const [collectionItemIds, setCollectionItemIds] = useState<string[]>([]);
  const [collectionGoalNote, setCollectionGoalNote] = useState("");
  const [saving, setSaving] = useState(false);

  // Inspection / Version history / Moderation modal inline
  const [inspectingId, setInspectingId] = useState<string | null>(null);
  const [reportingId, setReportingId] = useState<string | null>(null);
  const [reportReason, setReportReason] = useState<MaterialReport["reason"]>("incorrect-content");
  const [reportDetails, setReportDetails] = useState("");

  const filteredMaterials = useMemo(() => {
    const q = search.trim().toLowerCase();
    return materials.filter(m => {
      const isImported = Boolean(m.importMeta || m.origin === "community-shared");
      if (kindFilter !== "ALL" && m.kind !== kindFilter) return false;
      if (sourceFilter === "local" && isImported) return false;
      if (sourceFilter === "imported" && !isImported) return false;
      if (q) {
        const topic = resolveCurriculumContext(course, {
          subjectId: m.subjectId,
          blockId: m.blockId,
        }).topicLabel;
        const hay = `${m.title} ${m.description} ${m.author.name} ${topic} ${m.tags.join(
          " "
        )}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [course, kindFilter, materials, search, sourceFilter]);

  const inspectingMaterial = useMemo(
    () => materials.find(m => m.id === inspectingId) || null,
    [inspectingId, materials]
  );

  const openSummaryEditor = (existing?: StudyMaterialRecord) => {
    setEditorMode("summary");
    if (existing && existing.payload.kind === "summary") {
      setEditingId(existing.id);
      setMeta({
        title: existing.title,
        description: existing.description,
        blockId: existing.blockId || "",
        subjectId: existing.subjectId || "",
        difficulty: existing.difficulty,
        tagsText: existing.tags.join(", "),
        authorName: existing.author.name,
        origin: existing.origin,
        visibility: existing.visibility,
        license: existing.license,
        provenanceNote: existing.provenanceNote,
        rightsConfirmed: existing.rightsConfirmed,
        versionSummary: "",
      });
      setSummaryMarkdown(existing.payload.summary.markdown);
      setSummaryTakeaways(existing.payload.summary.keyTakeaways.join("\n"));
      setSummaryDimensionId(existing.payload.summary.studyDimensionId || "");
    } else {
      setEditingId(null);
      setMeta(createMeta(data.settings.displayName));
      setSummaryMarkdown("");
      setSummaryTakeaways("");
      setSummaryDimensionId("");
    }
  };

  const openCollectionEditor = (existing?: StudyMaterialRecord) => {
    setEditorMode("collection");
    if (existing && existing.payload.kind === "collection") {
      setEditingId(existing.id);
      setMeta({
        title: existing.title,
        description: existing.description,
        blockId: existing.blockId || "",
        subjectId: existing.subjectId || "",
        difficulty: existing.difficulty,
        tagsText: existing.tags.join(", "),
        authorName: existing.author.name,
        origin: existing.origin,
        visibility: existing.visibility,
        license: existing.license,
        provenanceNote: existing.provenanceNote,
        rightsConfirmed: existing.rightsConfirmed,
        versionSummary: "",
      });
      setCollectionItemIds(existing.payload.collection.itemIds);
      setCollectionGoalNote(existing.payload.collection.goalNote);
    } else {
      setEditingId(null);
      setMeta(createMeta(data.settings.displayName));
      setCollectionItemIds([]);
      setCollectionGoalNote("");
    }
  };

  const handleSaveEditor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editorMode) return;
    if (!meta.title.trim()) {
      pushToast("Informe o título do material", "Defina um título antes de publicar.", "info");
      return;
    }

    if (editorMode === "summary" && !summaryMarkdown.trim()) {
      pushToast("Escreva o conteúdo do resumo", "O corpo do resumo não pode ficar vazio.", "info");
      return;
    }

    if (editorMode === "collection" && collectionItemIds.length === 0) {
      pushToast(
        "Coleção vazia",
        "Selecione ao menos 1 material existente para compor esta coleção.",
        "info"
      );
      return;
    }

    setSaving(true);
    try {
      const existing = editingId ? materials.find(m => m.id === editingId) : undefined;
      const now = new Date().toISOString();
      const targetBlock = course.blocks.find(b => b.id === meta.blockId);

      const base: Omit<StudyMaterialRecord, "payload"> = {
        id:
          existing?.id ||
          `${editorMode === "summary" ? "sum" : "col"}-${Date.now().toString(36)}-${Math.random()
            .toString(36)
            .slice(2, 5)}`,
        kind: editorMode,
        title: meta.title.trim(),
        description: meta.description.trim(),
        examId: course.examId,
        courseId: course.id,
        blockId: editorMode === "collection" ? undefined : meta.blockId || undefined,
        subjectId: editorMode === "collection" ? undefined : meta.subjectId || undefined,
        category:
          editorMode === "collection"
            ? "Coleção Multiblocos"
            : targetBlock
            ? `Bloco ${targetBlock.code} — ${targetBlock.title}`
            : course.shortTitle,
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
        provenanceNote:
          meta.provenanceNote.trim() || "Material estruturado na Biblioteca de Preparação.",
        rightsConfirmed: meta.rightsConfirmed,
        version: existing?.version || 1,
        versionHistory: existing?.versionHistory || [],
        moderationStatus: existing?.moderationStatus || "clean",
        reports: existing?.reports || [],
        verifiedByCurator: existing?.verifiedByCurator || false,
        createdAt: existing?.createdAt || now,
        updatedAt: now,
      };

      const record: StudyMaterialRecord & { _versionSummary?: string } =
        editorMode === "summary"
          ? {
              ...base,
              payload: {
                kind: "summary",
                summary: {
                  markdown: summaryMarkdown.trim(),
                  keyTakeaways: summaryTakeaways
                    .split(/\r?\n/)
                    .map(l => l.trim())
                    .filter(Boolean),
                  studyDimensionId: summaryDimensionId || undefined,
                },
              },
              _versionSummary: meta.versionSummary.trim() || undefined,
            }
          : {
              ...base,
              payload: {
                kind: "collection",
                collection: {
                  itemIds: collectionItemIds,
                  goalNote: collectionGoalNote.trim(),
                },
              },
              _versionSummary: meta.versionSummary.trim() || undefined,
            };

      await savePrepMaterial(record);
      setEditorMode(null);
    } finally {
      setSaving(false);
    }
  };

  const triggerJsonDownload = (filename: string, content: string) => {
    const blob = new Blob([content], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportJson = (mat: StudyMaterialRecord) => {
    if (mat.payload.kind === "collection") {
      const refSet = new Set(mat.payload.collection.itemIds);
      const bundled = materials.filter(m => refSet.has(m.id));
      const allItems = [...bundled, mat];
      const json = exportPrepPack(allItems, {
        packId: `col-pack-${mat.id}`,
        title: mat.title,
        description: mat.description,
        examId: mat.examId,
        courseId: mat.courseId,
        author: mat.author,
        license: mat.license,
        provenanceNote: mat.provenanceNote,
      });
      triggerJsonDownload(`${mat.id}-colecao.ceprep.json`, json);
      pushToast(
        "Coleção exportada como pacote",
        `${allItems.length} item(ns) empacotados em .ceprep.json.`,
        "success"
      );
      return;
    }

    const json = exportMaterialBundle(mat);
    triggerJsonDownload(`${mat.id}.ceprep.json`, json);
  };

  const handleDownloadCreationGuide = () => {
    const templateJson = JSON.stringify(
      {
        format: "code-entry-prep-pack",
        schemaVersion: 2,
        packId: "meu-pacote-estudo-v1",
        title: "Meu Pacote de Estudo",
        description: "Flashcards, banco de questões e simulado cronometrado.",
        examId: course.examId,
        courseId: course.id,
        author: {
          id: "autor-local",
          name: data.settings.displayName || "Estudante",
          role: "student",
        },
        license: "CC-BY-4.0",
        provenanceNote: "Material criado para estudo offline no Code Entry.",
        isOfficialMaterial: false,
        cardSvg:
          '<svg viewBox="0 0 260 72" fill="none" xmlns="http://www.w3.org/2000/svg"><rect width="260" height="72" rx="12" fill="rgba(6,182,212,0.12)" stroke="rgba(34,211,238,0.3)"/><circle cx="130" cy="36" r="18" stroke="#22D3EE" stroke-width="2"/></svg>',
        materials: [
          {
            id: "fc-exemplo-01",
            kind: "flashcard-deck",
            title: "Portas Essenciais",
            description: "Cartões rápidos para memorização.",
            examId: course.examId,
            courseId: course.id,
            blockId: course.blocks[0]?.id || "saep-redes-b09",
            difficulty: "Básico",
            tags: ["flashcards"],
            rightsConfirmed: true,
            payload: {
              kind: "flashcard-deck",
              cards: [
                {
                  id: "c1",
                  front: "Qual porta padrão usa o SSH?",
                  back: "22/TCP (criptografado).",
                  hint: "Acesso remoto seguro.",
                },
              ],
            },
          },
          {
            id: "qb-exemplo-01",
            kind: "question-bank",
            title: "Questões Comentadas — Exemplo",
            description: "Banco de questões de múltipla escolha.",
            examId: course.examId,
            courseId: course.id,
            blockId: course.blocks[0]?.id || "saep-redes-b02",
            difficulty: "Intermediário",
            tags: ["questoes"],
            rightsConfirmed: true,
            payload: {
              kind: "question-bank",
              questions: [
                {
                  id: "q1",
                  stem: "Qual equipamento encaminha quadros Ethernet com base em endereço MAC?",
                  options: ["Roteador", "Switch", "Hub", "Repeater"],
                  correctIndex: 1,
                  explanation: "O switch opera na camada de Enlace consultando a tabela MAC.",
                  difficulty: "Básico",
                },
              ],
            },
          },
          {
            id: "sim-exemplo-01",
            kind: "simulado",
            title: "Simulado Rápido — Exemplo",
            description: "Simulado cronometrado de 10 minutos.",
            examId: course.examId,
            courseId: course.id,
            difficulty: "Intermediário",
            tags: ["simulado"],
            rightsConfirmed: true,
            payload: {
              kind: "simulado",
              simulado: {
                blockIds: [],
                questionBankIds: ["qb-exemplo-01"],
                questionCount: 1,
                durationMinutes: 10,
              },
            },
          },
        ],
      },
      null,
      2
    );

    const guideMarkdown = [
      `# Guia rápido — Criar pacotes offline no Code Entry (${course.shortTitle || course.title})`,
      "",
      "Você pode montar pacotes manualmente ou enviar este arquivo junto com sua apostila/PDF para uma IA gerar um pacote pronto para importar na Biblioteca.",
      "",
      "## Extensões aceitas na importação",
      "- `.ceprep.json` ou `.json` (UTF-8)",
      "",
      "## Regras essenciais do JSON",
      `- \`format\`: sempre \`"code-entry-prep-pack"\``,
      "- `schemaVersion`: `2`",
      `- \`examId\`: \`"${course.examId}"\` · \`courseId\`: \`"${course.id}"\``,
      "- `cardSvg` (opcional): `<svg ...>...</svg>` inline para ilustrar o card na tela inicial de Preparação",
      "- `cardImage` (opcional): imagem em `data:image/png;base64,...` (ou jpeg/webp/svg+xml) caso prefira usar imagem no card",
      "- Tipos em `materials[]` (`kind`):",
      '  - `"flashcard-deck"` -> `payload.cards[]` (`id`, `front`, `back`, `hint` opcional)',
      '  - `"question-bank"` -> `payload.questions[]` (`id`, `stem`, `options[]` com 2+ itens, `correctIndex` começando em `0`, `explanation`)',
      '  - `"simulado"` -> `payload.simulado` (`questionBankIds[]`, `questionCount`, `durationMinutes`, `blockIds: []`)',
      "",
      "## Blocos disponíveis neste curso (use em `blockId`, opcional)",
      ...course.blocks.map(b => `- \`${b.id}\` — Bloco ${b.code}: ${b.title}`),
      "",
      "## Modelo JSON válido para copiar",
      "```json",
      templateJson,
      "```",
      "",
    ].join("\n");

    const blob = new Blob([guideMarkdown], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "guia-pacotes-code-entry.md";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportingId) return;
    await flagPrepMaterial(reportingId, {
      reason: reportReason,
      details: reportDetails.trim() || "Revisão técnica solicitada pelo usuário.",
    });
    setReportingId(null);
    setReportDetails("");
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <section className="ce-surface ce-prep-toolbar">
        <div>
          <h3 style={{ margin: 0, display: "flex", alignItems: "center", gap: 8 }}>
            <BookOpen size={18} />
            Biblioteca local ({materials.length})
          </h3>
          <p className="ce-muted" style={{ fontSize: 13, margin: "4px 0 0" }}>
            Seus materiais de estudo salvos neste dispositivo. Importe pacotes para começar a
            praticar.
          </p>
        </div>
        <div className="ce-prep-toolbar-actions">
          <button
            type="button"
            className={`ce-btn ${importOpen ? "ce-btn-secondary" : "ce-btn-primary"}`}
            onClick={() => setImportOpen(o => !o)}
          >
            <FileArchive size={15} />
            {importOpen ? "Ocultar importador" : "Importar pacote"}
          </button>
          <button
            type="button"
            className="ce-btn ce-btn-ghost"
            onClick={handleDownloadCreationGuide}
            title="Baixar arquivo com instruções e exemplos para criar seu próprio pacote"
          >
            <Download size={15} />
            Guia e modelo
          </button>
        </div>
      </section>

      {importOpen && (
        <PrepPackImportPanel onJumpToSection={onJumpToSection} />
      )}

      {editorMode && (
        <form className="ce-surface ce-prep-editor" onSubmit={handleSaveEditor}>
          <div className="ce-prep-editor-head">
            <h4 style={{ margin: 0 }}>
              {editingId
                ? editorMode === "summary"
                  ? "Editar resumo de estudo"
                  : "Editar coleção de estudo"
                : editorMode === "summary"
                ? "Criar resumo de estudo"
                : "Criar coleção combinada de materiais"}
            </h4>
            <button
              type="button"
              className="ce-btn ce-btn-ghost"
              onClick={() => setEditorMode(null)}
              aria-label="Fechar editor"
            >
              <X size={16} />
            </button>
          </div>

          <PrepMaterialMetaFields
            course={course}
            value={meta}
            onChange={setMeta}
            isEditing={Boolean(editingId)}
            hideBlockSelector={editorMode === "collection"}
          />

          {editorMode === "summary" ? (
            <div className="ce-prep-subeditor">
              <div className="ce-prep-meta-grid">
                <div className="ce-prep-field ce-prep-field-full">
                  <label className="ce-prep-label" htmlFor="sum-dim">
                    Dimensão de estudo associada (opcional)
                  </label>
                  <select
                    id="sum-dim"
                    className="ce-input ce-prep-select"
                    value={summaryDimensionId}
                    onChange={e => setSummaryDimensionId(e.target.value)}
                  >
                    <option value="">Geral / Múltiplas dimensões</option>
                    {course.studyDimensions.map(d => (
                      <option key={d.id} value={d.id}>
                        {d.order}. {d.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="ce-prep-field ce-prep-field-full">
                  <label className="ce-prep-label" htmlFor="sum-md">
                    Conteúdo do resumo / mapa de comandos *
                  </label>
                  <textarea
                    id="sum-md"
                    className="ce-input ce-prep-textarea"
                    rows={6}
                    value={summaryMarkdown}
                    onChange={e => setSummaryMarkdown(e.target.value)}
                    placeholder="Estruture conceitos-chave, comandos de verificação, portas e erros clássicos..."
                  />
                </div>

                <div className="ce-prep-field ce-prep-field-full">
                  <label className="ce-prep-label" htmlFor="sum-takeaways">
                    Pontos-chave para revisão rápida (um por linha)
                  </label>
                  <textarea
                    id="sum-takeaways"
                    className="ce-input ce-prep-textarea"
                    rows={3}
                    value={summaryTakeaways}
                    onChange={e => setSummaryTakeaways(e.target.value)}
                    placeholder={"Conferir máscara /26 = 255.255.255.192\nDiferenciar TCP 22 (SSH) de TCP 23 (Telnet)"}
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="ce-prep-subeditor">
              <div className="ce-prep-field">
                <label className="ce-prep-label" htmlFor="col-goal">
                  Objetivo da coleção de estudo
                </label>
                <input
                  id="col-goal"
                  className="ce-input"
                  value={collectionGoalNote}
                  onChange={e => setCollectionGoalNote(e.target.value)}
                  placeholder="Ex.: Roteiro semanal combinando flashcards e bancos dos Blocos 06 a 12"
                />
              </div>

              <div style={{ marginTop: 10 }}>
                <label className="ce-prep-label">
                  Selecione materiais existentes para agrupar ({collectionItemIds.length}{" "}
                  selecionados)
                </label>
                {materials.filter(m => m.kind !== "collection" && m.id !== editingId).length ===
                0 ? (
                  <p className="ce-muted" style={{ fontSize: 13 }}>
                    Crie primeiro baralhos, bancos de questões, resumos ou simulados para agrupá-los
                    em uma coleção.
                  </p>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: 6, marginTop: 6 }}>
                    {materials
                      .filter(m => m.kind !== "collection" && m.id !== editingId)
                      .map(m => (
                        <label key={m.id} className="ce-prep-checkbox-row">
                          <input
                            type="checkbox"
                            checked={collectionItemIds.includes(m.id)}
                            onChange={() =>
                              setCollectionItemIds(prev =>
                                prev.includes(m.id)
                                  ? prev.filter(id => id !== m.id)
                                  : [...prev, m.id]
                              )
                            }
                          />
                          <span>
                            <strong>{m.title}</strong> · {MATERIAL_KIND_LABELS[m.kind]} · Autor:{" "}
                            {m.author.name}
                          </span>
                        </label>
                      ))}
                  </div>
                )}
              </div>
            </div>
          )}

          <div className="ce-prep-editor-foot">
            <button
              type="button"
              className="ce-btn ce-btn-ghost"
              onClick={() => setEditorMode(null)}
            >
              Cancelar
            </button>
            <button type="submit" className="ce-btn ce-btn-primary" disabled={saving}>
              {saving ? "Salvando..." : editingId ? "Salvar nova versão" : "Salvar na biblioteca"}
            </button>
          </div>
        </form>
      )}

      {/* Barra de filtros simples e clara */}
      <div className="ce-prep-filters-bar">
        <input
          className="ce-input"
          style={{ flex: "1 1 200px" }}
          placeholder="Buscar por título, assunto ou autor..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          aria-label="Buscar na biblioteca"
        />
        <select
          className="ce-input ce-prep-select"
          value={kindFilter}
          onChange={e => setKindFilter(e.target.value as StudyMaterialKind | "ALL")}
          aria-label="Filtrar por tipo"
        >
          <option value="ALL">Todos os tipos</option>
          {Object.entries(MATERIAL_KIND_LABELS).map(([k, label]) => (
            <option key={k} value={k}>
              {label}
            </option>
          ))}
        </select>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }} role="group" aria-label="Filtrar por origem do material">
          <button
            type="button"
            className={`ce-prep-status-pill ${sourceFilter === "ALL" ? "is-active" : ""}`}
            onClick={() => setSourceFilter("ALL")}
          >
            Todos ({materials.length})
          </button>
          <button
            type="button"
            className={`ce-prep-status-pill ${sourceFilter === "local" ? "is-active" : ""}`}
            onClick={() => setSourceFilter("local")}
          >
            Criados aqui
          </button>
          <button
            type="button"
            className={`ce-prep-status-pill ${sourceFilter === "imported" ? "is-active" : ""}`}
            onClick={() => setSourceFilter("imported")}
          >
            Importados por arquivo
          </button>
        </div>
      </div>

      {/* Modal inline de inspeção / histórico / conteúdo */}
      {inspectingMaterial && (
        <section className="ce-surface ce-prep-editor">
          <div className="ce-prep-editor-head">
            <div>
              <span className="ce-badge">{MATERIAL_KIND_LABELS[inspectingMaterial.kind]}</span>
              <h4 style={{ margin: "6px 0 2px" }}>{inspectingMaterial.title}</h4>
              <p className="ce-muted" style={{ fontSize: 12, margin: 0 }}>
                Autor: {inspectingMaterial.author.name} · Origem:{" "}
                {MATERIAL_ORIGIN_LABELS[inspectingMaterial.origin]} · Licença:{" "}
                {MATERIAL_LICENSE_LABELS[inspectingMaterial.license]} · Versão{" "}
                {inspectingMaterial.version}
              </p>
            </div>
            <button
              type="button"
              className="ce-btn ce-btn-ghost"
              onClick={() => setInspectingId(null)}
              aria-label="Fechar detalhes"
            >
              <X size={16} />
            </button>
          </div>

          <p style={{ fontSize: 13, margin: 0 }}>
            <strong>Procedência:</strong> {inspectingMaterial.provenanceNote}
          </p>

          {inspectingMaterial.payload.kind === "summary" && (
            <div className="ce-prep-subeditor">
              <div style={{ whiteSpace: "pre-wrap", fontSize: 14, lineHeight: 1.6 }}>
                {inspectingMaterial.payload.summary.markdown}
              </div>
              {inspectingMaterial.payload.summary.keyTakeaways.length > 0 && (
                <div style={{ marginTop: 12 }}>
                  <strong>Pontos-chave:</strong>
                  <ul style={{ margin: "6px 0 0", paddingLeft: 20 }}>
                    {inspectingMaterial.payload.summary.keyTakeaways.map((tk, idx) => (
                      <li key={idx} style={{ fontSize: 13 }}>
                        {tk}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {inspectingMaterial.payload.kind === "collection" && (
            <div className="ce-prep-subeditor">
              {inspectingMaterial.payload.collection.goalNote && (
                <p style={{ fontSize: 13, margin: "0 0 8px" }}>
                  <strong>Objetivo:</strong> {inspectingMaterial.payload.collection.goalNote}
                </p>
              )}
              <strong>Itens da coleção:</strong>
              <ul style={{ margin: "6px 0 0", paddingLeft: 20 }}>
                {inspectingMaterial.payload.collection.itemIds.map(id => {
                  const found = materials.find(m => m.id === id);
                  return (
                    <li key={id} style={{ fontSize: 13 }}>
                      {found
                        ? `${found.title} (${MATERIAL_KIND_LABELS[found.kind]} — ${found.author.name})`
                        : `Material removido (${id})`}
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          <div className="ce-prep-subeditor">
            <strong style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <History size={15} />
              Histórico de versões ({inspectingMaterial.versionHistory.length})
            </strong>
            <ul style={{ margin: "8px 0 0", paddingLeft: 18 }}>
              {inspectingMaterial.versionHistory.map(vh => (
                <li key={vh.version} style={{ fontSize: 12, marginBottom: 4 }}>
                  <strong>v{vh.version}</strong> — {vh.summary} ({vh.authorName},{" "}
                  {new Date(vh.updatedAt).toLocaleString("pt-BR")})
                </li>
              ))}
            </ul>
          </div>

          {inspectingMaterial.reports.length > 0 && (
            <div className="ce-prep-subeditor">
              <strong>Sinalizações de revisão ({inspectingMaterial.reports.length})</strong>
              <ul style={{ margin: "6px 0 0", paddingLeft: 18 }}>
                {inspectingMaterial.reports.map(r => (
                  <li key={r.id} style={{ fontSize: 12 }}>
                    <code>{r.reason}</code> — {r.details}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      )}

      {/* Modal inline de sinalização/moderação */}
      {reportingId && (
        <form className="ce-surface ce-prep-editor" onSubmit={handleSubmitReport}>
          <div className="ce-prep-editor-head">
            <h4 style={{ margin: 0 }}>Sinalizar material para revisão técnica / direitos</h4>
            <button
              type="button"
              className="ce-btn ce-btn-ghost"
              onClick={() => setReportingId(null)}
            >
              <X size={16} />
            </button>
          </div>
          <div className="ce-prep-meta-grid">
            <div className="ce-prep-field">
              <label className="ce-prep-label" htmlFor="rep-reason">
                Motivo
              </label>
              <select
                id="rep-reason"
                className="ce-input ce-prep-select"
                value={reportReason}
                onChange={e => setReportReason(e.target.value as MaterialReport["reason"])}
              >
                <option value="incorrect-content">Informação técnica incorreta</option>
                <option value="copyright-concern">Dúvida sobre procedência / licença</option>
                <option value="off-topic">Fora do bloco / escopo</option>
                <option value="inappropriate">Conteúdo inadequado</option>
              </select>
            </div>
            <div className="ce-prep-field">
              <label className="ce-prep-label" htmlFor="rep-details">
                Detalhes da sinalização
              </label>
              <input
                id="rep-details"
                className="ce-input"
                value={reportDetails}
                onChange={e => setReportDetails(e.target.value)}
                placeholder="Explique o ajuste necessário..."
              />
            </div>
          </div>
          <div className="ce-prep-editor-foot">
            <button
              type="button"
              className="ce-btn ce-btn-ghost"
              onClick={() => setReportingId(null)}
            >
              Cancelar
            </button>
            <button type="submit" className="ce-btn ce-btn-primary">
              Registrar sinalização
            </button>
          </div>
        </form>
      )}

      {filteredMaterials.length === 0 ? (
        <section className="ce-surface ce-prep-empty-state">
          <Layers size={28} style={{ color: "var(--accent-primary)" }} />
          <h4>Biblioteca vazia para este filtro</h4>
          <p className="ce-muted">
            Crie resumos, baralhos, bancos de questões, simulados ou coleções — ou importe um
            pacote <code>.json</code> do Code Entry para iniciar sua biblioteca local.
          </p>
        </section>
      ) : (
        <div className="ce-prep-cards-grid">
          {filteredMaterials.map(mat => {
            const isImported = Boolean(mat.importMeta || mat.origin === "community-shared");
            const topic = resolveCurriculumContext(course, {
              subjectId: mat.subjectId,
              blockId: mat.blockId,
            }).topicLabel;

            return (
            <article key={mat.id} className="ce-surface ce-prep-material-card">
              <div className="ce-prep-material-top">
                <span className="ce-badge">{MATERIAL_KIND_LABELS[mat.kind]}</span>
                <span className={`ce-badge ${isImported ? "ce-prep-badge-imported" : ""}`}>
                  {isImported ? "Importado por arquivo" : "Criado aqui"}
                </span>
              </div>
              <h4 style={{ margin: "8px 0 4px" }}>{mat.title}</h4>
              <p className="ce-muted" style={{ fontSize: 13, margin: 0, flex: 1 }}>
                {mat.description || mat.provenanceNote}
              </p>
              <div className="ce-prep-material-meta">
                <span>{topic}</span>
                <span>Autor: {mat.author.name}</span>
              </div>
              {mat.moderationStatus !== "clean" && (
                <p className="ce-prep-inline-warn" style={{ margin: 0 }}>
                  Em revisão ({mat.reports.length} anotação)
                </p>
              )}
              <div className="ce-prep-material-actions">
                {onJumpToSection && mat.kind === "flashcard-deck" && (
                  <button
                    type="button"
                    className="ce-btn ce-btn-primary"
                    onClick={() => onJumpToSection("flashcards")}
                  >
                    <Play size={14} />
                    Estudar
                  </button>
                )}
                {onJumpToSection && mat.kind === "question-bank" && (
                  <button
                    type="button"
                    className="ce-btn ce-btn-primary"
                    onClick={() => onJumpToSection("questoes")}
                  >
                    <Play size={14} />
                    Praticar
                  </button>
                )}
                {onJumpToSection && mat.kind === "simulado" && (
                  <button
                    type="button"
                    className="ce-btn ce-btn-primary"
                    onClick={() => onJumpToSection("simulados")}
                  >
                    <Play size={14} />
                    Simular
                  </button>
                )}
                <button
                  type="button"
                  className="ce-btn ce-btn-secondary"
                  onClick={() => setInspectingId(mat.id)}
                >
                  <FileText size={14} />
                  Detalhes
                </button>
                {mat.kind === "summary" && (
                  <button
                    type="button"
                    className="ce-btn ce-btn-secondary"
                    onClick={() => openSummaryEditor(mat)}
                  >
                    <Edit3 size={14} />
                    Editar
                  </button>
                )}
                {mat.kind === "collection" && (
                  <button
                    type="button"
                    className="ce-btn ce-btn-secondary"
                    onClick={() => openCollectionEditor(mat)}
                  >
                    <Edit3 size={14} />
                    Editar
                  </button>
                )}
                <button
                  type="button"
                  className="ce-btn ce-btn-ghost"
                  onClick={() => handleExportJson(mat)}
                  title="Exportar JSON"
                >
                  <Download size={14} />
                </button>
                <button
                  type="button"
                  className="ce-btn ce-btn-ghost"
                  onClick={() => setReportingId(mat.id)}
                  title="Sinalizar revisão"
                >
                  <Flag size={14} />
                </button>
                <button
                  type="button"
                  className="ce-btn ce-btn-ghost"
                  onClick={() => void deletePrepMaterial(mat.id)}
                  aria-label={`Excluir ${mat.title}`}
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
