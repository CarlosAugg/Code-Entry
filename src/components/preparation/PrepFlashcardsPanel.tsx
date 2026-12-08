import React, { useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookCopy,
  CheckCircle2,
  Download,
  Edit3,
  Eye,
  FileUp,
  HelpCircle,
  Layers,
  Play,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { usePlatform } from "../../context/PlatformContext";
import {
  exportFlashcardsToTsv,
  exportMaterialBundle,
  MATERIAL_LICENSE_LABELS,
  parseFlashcardsFromTsv,
  resolveCurriculumContext,
} from "../../data/preparation";
import type {
  FlashcardItem,
  PreparationCourse,
  StudyMaterialRecord,
} from "../../types/preparation";
import {
  PrepMaterialMetaFields,
  type MaterialMetaFormState,
} from "./PrepMaterialMetaFields";

interface PrepFlashcardsPanelProps {
  course: PreparationCourse;
  defaultBlockId?: string;
  onGoToBiblioteca?: () => void;
  onReturnHome?: () => void;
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

function createBlankCard(index = 0): FlashcardItem {
  return {
    id: `fc-${Date.now().toString(36)}-${index}-${Math.random().toString(36).slice(2, 5)}`,
    front: "",
    back: "",
    hint: "",
  };
}

export const PrepFlashcardsPanel: React.FC<PrepFlashcardsPanelProps> = ({
  course,
  defaultBlockId = "",
  onGoToBiblioteca,
  onReturnHome,
}) => {
  const {
    data,
    savePrepMaterial,
    deletePrepMaterial,
    recordPrepAttempt,
    pushToast,
  } = usePlatform();

  const decks = useMemo(
    () =>
      (data.prepMaterials || []).filter(
        m =>
          m.kind === "flashcard-deck" &&
          m.examId === course.examId &&
          m.courseId === course.id &&
          (!defaultBlockId || m.blockId === defaultBlockId)
      ),
    [course.examId, course.id, data.prepMaterials, defaultBlockId]
  );

  const blockFilter = defaultBlockId || "ALL";
  const [search, setSearch] = useState("");
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingDeckId, setEditingDeckId] = useState<string | null>(null);
  const [meta, setMeta] = useState<MaterialMetaFormState>(() =>
    createEmptyMeta(data.settings.displayName, defaultBlockId)
  );
  const [cards, setCards] = useState<FlashcardItem[]>([createBlankCard(0)]);
  const [tsvImportText, setTsvImportText] = useState("");
  const [showTsvBox, setShowTsvBox] = useState(false);
  const [saving, setSaving] = useState(false);

  // Study player state
  const [studyingDeck, setStudyingDeck] = useState<StudyMaterialRecord | null>(null);
  const [activeCards, setActiveCards] = useState<FlashcardItem[]>([]);
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [hintRevealed, setHintRevealed] = useState(false);
  const [ratings, setRatings] = useState<Record<string, "review" | "remembered">>({});
  const [sessionFinished, setSessionFinished] = useState(false);
  const [sessionStartedAt, setSessionStartedAt] = useState<number>(0);

  const filteredDecks = useMemo(() => {
    const q = search.trim().toLowerCase();
    return decks.filter(d => {
      if (blockFilter !== "ALL" && d.blockId !== blockFilter) return false;
      if (q) {
        const hay = `${d.title} ${d.description} ${d.tags.join(" ")} ${d.author.name}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [blockFilter, decks, search]);

  const openCreateEditor = () => {
    setEditingDeckId(null);
    setMeta(createEmptyMeta(data.settings.displayName, defaultBlockId));
    setCards([createBlankCard(0)]);
    setShowTsvBox(false);
    setTsvImportText("");
    setEditorOpen(true);
  };

  const openEditEditor = (deck: StudyMaterialRecord) => {
    if (deck.payload.kind !== "flashcard-deck") return;
    setEditingDeckId(deck.id);
    setMeta({
      title: deck.title,
      description: deck.description,
      blockId: deck.blockId || "",
      subjectId: deck.subjectId || "",
      difficulty: deck.difficulty,
      tagsText: deck.tags.join(", "),
      authorName: deck.author.name,
      origin: deck.origin,
      visibility: deck.visibility,
      license: deck.license,
      provenanceNote: deck.provenanceNote,
      rightsConfirmed: deck.rightsConfirmed,
      versionSummary: "",
    });
    setCards(deck.payload.cards.length > 0 ? deck.payload.cards.map(c => ({ ...c })) : [createBlankCard(0)]);
    setShowTsvBox(false);
    setTsvImportText("");
    setEditorOpen(true);
  };

  const handleSaveDeck = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!meta.title.trim()) {
      pushToast("Informe o título do baralho", "Dê um nome identificador ao baralho.", "info");
      return;
    }
    const validCards = cards
      .map(c => ({
        ...c,
        front: c.front.trim(),
        back: c.back.trim(),
        hint: c.hint?.trim() || undefined,
      }))
      .filter(c => c.front && c.back);

    if (validCards.length === 0) {
      pushToast(
        "Baralho vazio",
        "Adicione ao menos 1 cartão com Frente e Verso preenchidos.",
        "info"
      );
      return;
    }

    setSaving(true);
    try {
      const existing = editingDeckId ? decks.find(d => d.id === editingDeckId) : undefined;
      const now = new Date().toISOString();
      const targetBlock = course.blocks.find(b => b.id === meta.blockId);
      const record: StudyMaterialRecord & { _versionSummary?: string } = {
        id:
          existing?.id ||
          `deck-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
        kind: "flashcard-deck",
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
        provenanceNote: meta.provenanceNote.trim() || "Material criado no módulo Preparação.",
        rightsConfirmed: meta.rightsConfirmed,
        version: existing?.version || 1,
        versionHistory: existing?.versionHistory || [],
        moderationStatus: existing?.moderationStatus || "clean",
        reports: existing?.reports || [],
        verifiedByCurator: existing?.verifiedByCurator || false,
        createdAt: existing?.createdAt || now,
        updatedAt: now,
        payload: {
          kind: "flashcard-deck",
          cards: validCards,
        },
        _versionSummary: meta.versionSummary.trim() || undefined,
      };

      await savePrepMaterial(record);
      setEditorOpen(false);
    } finally {
      setSaving(false);
    }
  };

  const handleImportTsv = () => {
    const parsed = parseFlashcardsFromTsv(tsvImportText);
    if (parsed.length === 0) {
      pushToast(
        "Nenhum cartão reconhecido",
        "Use o formato Frente[TAB]Verso ou Frente;Verso por linha.",
        "info"
      );
      return;
    }
    setCards(prev => {
      const nonEmpty = prev.filter(c => c.front.trim() || c.back.trim());
      return [...nonEmpty, ...parsed];
    });
    setTsvImportText("");
    setShowTsvBox(false);
    pushToast(
      `${parsed.length} cartões adicionados`,
      "Revise os cartões abaixo e salve o baralho.",
      "success"
    );
  };

  const handleExportDeckTsv = (deck: StudyMaterialRecord) => {
    if (deck.payload.kind !== "flashcard-deck") return;
    const tsv = exportFlashcardsToTsv(deck.payload.cards);
    const blob = new Blob([tsv], { type: "text/tab-separated-values;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${deck.id}-flashcards.tsv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportDeckJson = (deck: StudyMaterialRecord) => {
    const json = exportMaterialBundle(deck);
    const blob = new Blob([json], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${deck.id}.ceprep.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const startStudying = (deck: StudyMaterialRecord, subset?: FlashcardItem[]) => {
    if (deck.payload.kind !== "flashcard-deck") return;
    const cardsToStudy = subset && subset.length > 0 ? subset : deck.payload.cards;
    if (cardsToStudy.length === 0) return;
    setStudyingDeck(deck);
    setActiveCards(cardsToStudy);
    setCardIndex(0);
    setFlipped(false);
    setHintRevealed(false);
    setRatings({});
    setSessionFinished(false);
    setSessionStartedAt(Date.now());
  };

  const rateCard = async (rating: "review" | "remembered") => {
    if (!studyingDeck || activeCards.length === 0) return;
    const currentCard = activeCards[cardIndex];
    const nextRatings = { ...ratings, [currentCard.id]: rating };
    setRatings(nextRatings);

    if (cardIndex + 1 < activeCards.length) {
      setCardIndex(prev => prev + 1);
      setFlipped(false);
      setHintRevealed(false);
      return;
    }

    setSessionFinished(true);
    const totalItems = activeCards.length;
    const correctItems = Object.values(nextRatings).filter(r => r === "remembered").length;
    const scorePercent = totalItems > 0 ? Math.round((correctItems / totalItems) * 100) : 0;
    const durationSec = Math.max(1, Math.round((Date.now() - sessionStartedAt) / 1000));

    await recordPrepAttempt({
      examId: course.examId,
      courseId: course.id,
      blockId: studyingDeck.blockId,
      materialId: studyingDeck.id,
      kind: "flashcard",
      title: studyingDeck.title,
      totalItems,
      correctItems,
      scorePercent,
      durationSec,
    });
  };

  if (studyingDeck && studyingDeck.payload.kind === "flashcard-deck" && activeCards.length > 0) {
    const currentCard = activeCards[cardIndex];
    const rememberedCount = Object.values(ratings).filter(r => r === "remembered").length;
    const reviewCards = activeCards.filter(c => ratings[c.id] === "review");
    const reviewCount = reviewCards.length;
    const progressPct = Math.round(((cardIndex + (sessionFinished ? 1 : 0)) / activeCards.length) * 100);
    const cardTopicLabel = resolveCurriculumContext(course, {
      subtopicId: currentCard.subtopicId,
      subjectId: studyingDeck.subjectId,
      blockId: studyingDeck.blockId,
    }).topicLabel;

    return (
      <section className="ce-surface ce-prep-player-shell">
        <div className="ce-prep-player-head">
          <div>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
              <span className="ce-badge">{cardTopicLabel}</span>
              <span className="ce-badge">
                Cartão {Math.min(cardIndex + 1, activeCards.length)} de {activeCards.length}
              </span>
            </div>
            <h3 style={{ margin: "6px 0 2px" }}>{studyingDeck.title}</h3>
            <p className="ce-muted" style={{ fontSize: 12, margin: 0 }}>
              {studyingDeck.importMeta || studyingDeck.origin === "community-shared"
                ? "Importado por arquivo"
                : "Criado aqui"}{" "}
              · Autoria: {studyingDeck.author.name}
            </p>
          </div>
          <button
            type="button"
            className="ce-btn ce-btn-ghost"
            onClick={() => setStudyingDeck(null)}
          >
            <X size={15} />
            Encerrar sessão
          </button>
        </div>

        <div className="ce-progress-track" style={{ height: 6 }}>
          <div className="ce-progress-fill" style={{ width: `${progressPct}%` }} />
        </div>

        {!sessionFinished ? (
          <div className="ce-prep-flashcard-stage">
            <div
              className={`ce-prep-flashcard ${flipped ? "is-flipped" : ""}`}
              onClick={() => setFlipped(f => !f)}
              role="button"
              tabIndex={0}
              onKeyDown={e => {
                if (e.key === " " || e.key === "Enter") {
                  e.preventDefault();
                  setFlipped(f => !f);
                } else if (e.key === "ArrowLeft" && cardIndex > 0) {
                  e.preventDefault();
                  setCardIndex(i => i - 1);
                  setFlipped(false);
                  setHintRevealed(false);
                } else if (e.key === "ArrowRight" && cardIndex + 1 < activeCards.length) {
                  e.preventDefault();
                  setCardIndex(i => i + 1);
                  setFlipped(false);
                  setHintRevealed(false);
                }
              }}
              aria-label="Virar flashcard"
            >
              <div className="ce-prep-flashcard-side">
                <span className="ce-badge">
                  {flipped ? "Resposta (Verso)" : "Pergunta / Conceito (Frente)"}
                </span>
                <p className="ce-prep-flashcard-text">
                  {flipped ? currentCard.back : currentCard.front}
                </p>
                {!flipped && currentCard.hint && hintRevealed && (
                  <p className="ce-prep-flashcard-hint">Dica: {currentCard.hint}</p>
                )}
                <span className="ce-prep-flashcard-tap">
                  Clique no cartão ou use Espaço para virar · Setas para navegar
                </span>
              </div>
            </div>

            <div className="ce-prep-fc-controls">
              <button
                type="button"
                className="ce-btn ce-btn-ghost"
                disabled={cardIndex === 0}
                onClick={() => {
                  setCardIndex(i => Math.max(0, i - 1));
                  setFlipped(false);
                  setHintRevealed(false);
                }}
                aria-label="Cartão anterior"
              >
                <ArrowLeft size={15} />
                Anterior
              </button>

              {!flipped ? (
                <div className="ce-prep-rate-row">
                  {currentCard.hint && !hintRevealed && (
                    <button
                      type="button"
                      className="ce-btn ce-btn-secondary"
                      onClick={() => setHintRevealed(true)}
                    >
                      <HelpCircle size={15} />
                      Ver dica
                    </button>
                  )}
                  <button
                    type="button"
                    className="ce-btn ce-btn-primary"
                    onClick={() => setFlipped(true)}
                  >
                    <Eye size={15} />
                    Mostrar resposta
                  </button>
                </div>
              ) : (
                <div className="ce-prep-rate-row">
                  <button
                    type="button"
                    className="ce-btn ce-prep-rate-review"
                    onClick={() => void rateCard("review")}
                  >
                    <RotateCcw size={15} />
                    Preciso rever
                  </button>
                  <button
                    type="button"
                    className="ce-btn ce-btn-primary"
                    onClick={() => void rateCard("remembered")}
                  >
                    <CheckCircle2 size={15} />
                    Lembrei
                  </button>
                </div>
              )}

              <button
                type="button"
                className="ce-btn ce-btn-ghost"
                disabled={cardIndex + 1 >= activeCards.length}
                onClick={() => {
                  setCardIndex(i => Math.min(activeCards.length - 1, i + 1));
                  setFlipped(false);
                  setHintRevealed(false);
                }}
                aria-label="Próximo cartão"
              >
                Avançar
                <ArrowRight size={15} />
              </button>
            </div>
          </div>
        ) : (
          <div className="ce-prep-session-summary">
            <Sparkles size={32} style={{ color: "var(--accent-primary)" }} />
            <h4 style={{ margin: 0 }}>Sessão concluída e registrada</h4>
            <p className="ce-muted" style={{ margin: 0 }}>
              Lembrei: <strong>{rememberedCount}</strong> · Preciso rever:{" "}
              <strong>{reviewCount}</strong>
            </p>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center" }}>
              {reviewCards.length > 0 && (
                <button
                  type="button"
                  className="ce-btn ce-btn-primary"
                  onClick={() => startStudying(studyingDeck, reviewCards)}
                >
                  <RotateCcw size={15} />
                  Rever só os {reviewCards.length} marcado(s)
                </button>
              )}
              <button
                type="button"
                className={`ce-btn ${reviewCards.length > 0 ? "ce-btn-secondary" : "ce-btn-primary"}`}
                onClick={() => startStudying(studyingDeck)}
              >
                <RotateCcw size={15} />
                Estudar tudo novamente
              </button>
              <button
                type="button"
                className="ce-btn ce-btn-secondary"
                onClick={() => setStudyingDeck(null)}
              >
                Voltar aos baralhos
              </button>
              {onReturnHome && (
                <button
                  type="button"
                  className="ce-btn ce-btn-ghost"
                  onClick={onReturnHome}
                >
                  Voltar ao início SAEP
                </button>
              )}
            </div>
          </div>
        )}
      </section>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <section className="ce-surface ce-prep-toolbar">
        <div className="ce-prep-toolbar-left">
          <div>
            <h3 style={{ margin: 0, display: "flex", alignItems: "center", gap: 8 }}>
              <BookCopy size={18} />
              Flashcards do curso ({decks.length})
            </h3>
            <p className="ce-muted" style={{ fontSize: 13, margin: "4px 0 0" }}>
              Revise conceitos em cartões e acompanhe seu domínio por assunto.
            </p>
          </div>
        </div>
        <div className="ce-prep-toolbar-actions">
          <button
            type="button"
            className="ce-btn ce-btn-primary"
            onClick={onGoToBiblioteca ?? openCreateEditor}
          >
            <Plus size={15} />
            Novo baralho
          </button>
        </div>
      </section>

      {editorOpen && (
        <form className="ce-surface ce-prep-editor" onSubmit={handleSaveDeck}>
          <div className="ce-prep-editor-head">
            <h4 style={{ margin: 0 }}>
              {editingDeckId ? "Editar baralho de flashcards" : "Criar baralho de flashcards"}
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
            isEditing={Boolean(editingDeckId)}
            hideBlockSelector={Boolean(defaultBlockId)}
          />

          <div className="ce-prep-subeditor">
            <div className="ce-prep-subeditor-head">
              <strong>Cartões ({cards.length})</strong>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <button
                  type="button"
                  className="ce-btn ce-btn-secondary"
                  onClick={() => setShowTsvBox(s => !s)}
                >
                  <FileUp size={14} />
                  Colar TSV / Anki
                </button>
                <button
                  type="button"
                  className="ce-btn ce-btn-secondary"
                  onClick={() => setCards(prev => [...prev, createBlankCard(prev.length)])}
                >
                  <Plus size={14} />
                  Adicionar cartão
                </button>
              </div>
            </div>

            {showTsvBox && (
              <div className="ce-prep-import-box">
                <p className="ce-muted" style={{ fontSize: 12, margin: "0 0 8px" }}>
                  Cole linhas no formato <code>Frente[TAB]Verso</code> ou{" "}
                  <code>Frente;Verso;Dica</code>:
                </p>
                <textarea
                  className="ce-input ce-prep-textarea"
                  rows={4}
                  value={tsvImportText}
                  onChange={e => setTsvImportText(e.target.value)}
                  placeholder={"Qual a porta padrão do SSH?;22/TCP;Acesso remoto seguro\nMáscara de /26?;255.255.255.192;64 endereços"}
                />
                <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
                  <button
                    type="button"
                    className="ce-btn ce-btn-primary"
                    onClick={handleImportTsv}
                  >
                    Processar linhas
                  </button>
                  <button
                    type="button"
                    className="ce-btn ce-btn-ghost"
                    onClick={() => setShowTsvBox(false)}
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            )}

            <div className="ce-prep-cards-editor-list">
              {cards.map((card, idx) => (
                <div key={card.id} className="ce-prep-card-row">
                  <div className="ce-prep-card-row-head">
                    <span className="ce-badge">Cartão #{idx + 1}</span>
                    {cards.length > 1 && (
                      <button
                        type="button"
                        className="ce-btn ce-btn-ghost"
                        onClick={() => setCards(prev => prev.filter(c => c.id !== card.id))}
                        aria-label={`Remover cartão ${idx + 1}`}
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                  <div className="ce-prep-meta-grid">
                    <div className="ce-prep-field">
                      <label className="ce-prep-label">Frente (pergunta) *</label>
                      <textarea
                        className="ce-input ce-prep-textarea"
                        rows={2}
                        value={card.front}
                        onChange={e =>
                          setCards(prev =>
                            prev.map(c => (c.id === card.id ? { ...c, front: e.target.value } : c))
                          )
                        }
                        placeholder="Ex.: O que diferencia VLAN de acesso e trunk?"
                      />
                    </div>
                    <div className="ce-prep-field">
                      <label className="ce-prep-label">Verso (resposta) *</label>
                      <textarea
                        className="ce-input ce-prep-textarea"
                        rows={2}
                        value={card.back}
                        onChange={e =>
                          setCards(prev =>
                            prev.map(c => (c.id === card.id ? { ...c, back: e.target.value } : c))
                          )
                        }
                        placeholder="Ex.: Acesso pertence a 1 VLAN (sem tag externa); Trunk transporta múltiplas VLANs com 802.1Q."
                      />
                    </div>
                    <div className="ce-prep-field ce-prep-field-full">
                      <label className="ce-prep-label">Dica opcional</label>
                      <input
                        className="ce-input"
                        value={card.hint || ""}
                        onChange={e =>
                          setCards(prev =>
                            prev.map(c => (c.id === card.id ? { ...c, hint: e.target.value } : c))
                          )
                        }
                        placeholder="Ex.: Pense no padrão IEEE 802.1Q"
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
              {saving ? "Salvando..." : editingDeckId ? "Salvar nova versão" : "Criar baralho"}
            </button>
          </div>
        </form>
      )}

      {/* Busca simples sem expor filtros técnicos de código por padrão */}
      {decks.length > 0 && (
        <div className="ce-prep-filters-bar">
          <input
            className="ce-input"
            style={{ flex: "1 1 240px" }}
            placeholder="Buscar baralho por assunto, título ou autor..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            aria-label="Buscar baralhos"
          />
        </div>
      )}

      {filteredDecks.length === 0 ? (
        <section className="ce-surface ce-prep-empty-state">
          <Layers size={28} style={{ color: "var(--accent-primary)" }} />
          <h4>Nenhum baralho disponível ainda</h4>
          <p className="ce-muted" style={{ maxWidth: 480 }}>
            Importe um pacote na Biblioteca para começar a revisar.
          </p>
          {onReturnHome && (
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center" }}>
              <button type="button" className="ce-btn ce-btn-ghost" onClick={onReturnHome}>
                Voltar ao início
              </button>
            </div>
          )}
        </section>
      ) : (
        <div className="ce-prep-cards-grid">
          {filteredDecks.map(deck => {
            const count = deck.payload.kind === "flashcard-deck" ? deck.payload.cards.length : 0;
            const naturalTopic = resolveCurriculumContext(course, {
              subjectId: deck.subjectId,
              blockId: deck.blockId,
            }).topicLabel;
            const isImported = Boolean(deck.importMeta || deck.origin === "community-shared");

            return (
              <article key={deck.id} className="ce-surface ce-prep-material-card">
                <div className="ce-prep-material-top">
                  <span className="ce-badge">{naturalTopic}</span>
                  <span className="ce-badge">
                    {count} {count === 1 ? "cartão" : "cartões"}
                  </span>
                </div>
                <h4 style={{ margin: "8px 0 4px" }}>{deck.title}</h4>
                <p className="ce-muted" style={{ fontSize: 13, margin: 0, flex: 1 }}>
                  {deck.description || "Baralho pronto para revisão rápida."}
                </p>
                <div className="ce-prep-material-meta">
                  <span>{isImported ? "Importado por arquivo" : "Criado aqui"}</span>
                  <span>Autor: {deck.author.name}</span>
                  <span>{deck.difficulty}</span>
                  <span>{MATERIAL_LICENSE_LABELS[deck.license].split(" ")[0]}</span>
                </div>
                <div className="ce-prep-material-actions">
                  <button
                    type="button"
                    className="ce-btn ce-btn-primary"
                    onClick={() => startStudying(deck)}
                    disabled={count === 0}
                  >
                    <Play size={14} />
                    Estudar
                  </button>
                  <button
                    type="button"
                    className="ce-btn ce-btn-secondary"
                    onClick={() => openEditEditor(deck)}
                    title="Editar baralho"
                  >
                    <Edit3 size={14} />
                    Editar
                  </button>
                  <button
                    type="button"
                    className="ce-btn ce-btn-ghost"
                    onClick={() => handleExportDeckTsv(deck)}
                    title="Exportar TSV (Anki)"
                  >
                    <Download size={14} />
                    TSV
                  </button>
                  <button
                    type="button"
                    className="ce-btn ce-btn-ghost"
                    onClick={() => handleExportDeckJson(deck)}
                    title="Exportar pacote JSON"
                  >
                    JSON
                  </button>
                  <button
                    type="button"
                    className="ce-btn ce-btn-ghost"
                    onClick={() => void deletePrepMaterial(deck.id)}
                    title="Excluir baralho"
                    aria-label={`Excluir ${deck.title}`}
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
