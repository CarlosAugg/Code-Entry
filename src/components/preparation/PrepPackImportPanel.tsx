import React, { useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  FileArchive,
  FileUp,
  Info,
  PackageCheck,
  ShieldAlert,
  X,
} from "lucide-react";
import { usePlatform } from "../../context/PlatformContext";
import {
  analyzePrepPackImport,
  MATERIAL_KIND_LABELS,
  MATERIAL_LICENSE_LABELS,
  parsePrepPackJson,
} from "../../data/preparation";
import type {
  PortablePrepPack,
  PrepImportConflictStrategy,
  PrepPackImportResult,
} from "../../types/preparation";

interface PrepPackImportPanelProps {
  onImportComplete?: (result: PrepPackImportResult) => void;
  onJumpToSection?: (section: "flashcards" | "questoes" | "simulados" | "biblioteca") => void;
  compact?: boolean;
}

const MATCH_STATUS_LABELS: Record<
  "new" | "duplicate_identical" | "duplicate_updated",
  { label: string; className: string }
> = {
  new: { label: "Novo na biblioteca", className: "is-new" },
  duplicate_identical: { label: "Já existe (idêntico)", className: "is-identical" },
  duplicate_updated: { label: "Atualização disponível", className: "is-updated" },
};

export const PrepPackImportPanel: React.FC<PrepPackImportPanelProps> = ({
  onImportComplete,
  onJumpToSection,
  compact = false,
}) => {
  const { data, importPrepPack, pushToast } = usePlatform();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [dragOver, setDragOver] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [parsedPack, setParsedPack] = useState<PortablePrepPack | null>(null);
  const [sourceLabel, setSourceLabel] = useState<string>("");
  const [strategy, setStrategy] = useState<PrepImportConflictStrategy>("skip");
  const [importing, setImporting] = useState(false);
  const [lastResult, setLastResult] = useState<PrepPackImportResult | null>(null);

  const analysis = useMemo(() => {
    if (!parsedPack) return null;
    return analyzePrepPackImport(parsedPack, data.prepMaterials || []);
  }, [data.prepMaterials, parsedPack]);

  const loadRawPackText = (rawText: string, label: string) => {
    setErrorMessage(null);
    setLastResult(null);
    try {
      const pack = parsePrepPackJson(rawText, data.settings.displayName);
      setParsedPack(pack);
      setSourceLabel(label);
    } catch (err) {
      setParsedPack(null);
      setSourceLabel("");
      const msg =
        err instanceof Error ? err.message : "Não foi possível validar este arquivo de estudo.";
      setErrorMessage(msg);
      pushToast("Arquivo incompatível", msg, "error");
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const text = await file.text();
    loadRawPackText(text, file.name);
  };

  const handleDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (!file) return;
    const text = await file.text();
    loadRawPackText(text, file.name);
  };

  const handleConfirmImport = async () => {
    if (!parsedPack || importing) return;
    setImporting(true);
    try {
      const result = await importPrepPack(parsedPack, strategy);
      setLastResult(result);
      setParsedPack(null);
      setSourceLabel("");
      onImportComplete?.(result);
    } finally {
      setImporting(false);
    }
  };

  return (
    <section
      className={`ce-surface ce-prep-import-shell ${compact ? "is-compact" : ""}`}
      aria-label="Importar pacote offline de estudos"
    >
      <div className="ce-prep-editor-head">
        <div>
          <span className="ce-badge">
            <FileArchive size={12} /> Compartilhamento offline por arquivo (.ceprep.json)
          </span>
          <h4 style={{ margin: "6px 0 2px" }}>
            Importar materiais portáteis para sua biblioteca local
          </h4>
          <p className="ce-muted" style={{ fontSize: 13, margin: 0 }}>
            Recebeu um pacote ou exportou de outro dispositivo? Selecione o arquivo abaixo para
            validar formato, autoria, licença e conflitos antes de gravar — tudo 100% local, sem
            conta ou servidor.
          </p>
        </div>
      </div>

      {/* Área de seleção por arquivo */}
      <div
        className={`ce-prep-dropzone ${dragOver ? "is-dragover" : ""}`}
        onDragOver={e => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".json,.ceprep.json,application/json"
          style={{ display: "none" }}
          onChange={handleFileChange}
          aria-label="Selecionar arquivo de pacote .ceprep.json"
        />

        <div className="ce-prep-dropzone-copy">
          <FileUp size={20} style={{ color: "var(--accent-primary)", flexShrink: 0 }} />
          <div>
            <strong>Selecione ou arraste um pacote (.ceprep.json / .json)</strong>
            <p className="ce-muted" style={{ fontSize: 12, margin: "2px 0 0" }}>
              Compatível com pacotes v2 (multimaterial) e exportações individuais v1.
            </p>
          </div>
        </div>

        <div className="ce-prep-dropzone-actions">
          <button
            type="button"
            className="ce-btn ce-btn-primary"
            onClick={() => fileInputRef.current?.click()}
          >
            <FileUp size={15} />
            Escolher arquivo
          </button>
        </div>
      </div>

      {/* Erro de validação */}
      {errorMessage && (
        <div className="ce-prep-feedback is-wrong" role="alert">
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
            <strong style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <ShieldAlert size={16} /> Importação bloqueada — arquivo inválido ou incompatível
            </strong>
            <button
              type="button"
              className="ce-btn ce-btn-ghost"
              style={{ padding: "2px 6px" }}
              onClick={() => setErrorMessage(null)}
              aria-label="Fechar aviso de erro"
            >
              <X size={14} />
            </button>
          </div>
          <p style={{ margin: "6px 0 0", fontSize: 13 }}>{errorMessage}</p>
          <p className="ce-muted" style={{ margin: "4px 0 0", fontSize: 12 }}>
            Nenhum dado foi alterado na sua biblioteca local.
          </p>
        </div>
      )}

      {/* Pré-visualização antes de gravar */}
      {analysis && (
        <div className="ce-prep-preview-card">
          <div className="ce-prep-editor-head">
            <div>
              <span className="ce-badge">
                <PackageCheck size={12} /> Pré-visualização · {sourceLabel}
              </span>
              <h4 style={{ margin: "6px 0 2px" }}>{analysis.pack.title}</h4>
              <p className="ce-muted" style={{ fontSize: 12, margin: 0 }}>
                Autoria: <strong>{analysis.pack.author.name}</strong> · Licença:{" "}
                <strong>{MATERIAL_LICENSE_LABELS[analysis.pack.license]}</strong> · Formato v
                {analysis.pack.sourceFormatVersion}
              </p>
            </div>
            <button
              type="button"
              className="ce-btn ce-btn-ghost"
              onClick={() => {
                setParsedPack(null);
                setSourceLabel("");
              }}
              aria-label="Cancelar pré-visualização"
            >
              <X size={15} />
              Cancelar
            </button>
          </div>

          <p className="ce-muted" style={{ fontSize: 13, margin: 0 }}>
            <strong>Procedência informada:</strong> {analysis.pack.provenanceNote}
          </p>

          <div className="ce-prep-import-notice">
            <Info size={15} style={{ color: "var(--accent-secondary)", flexShrink: 0, marginTop: 2 }} />
            <span>
              Os materiais importados serão salvos exclusivamente como <strong>privados</strong> na
              sua instalação local, preservando autoria e procedência originais e sem reivindicar
              curadoria oficial.
            </span>
          </div>

          {/* Lista de itens detectados */}
          <div className="ce-prep-preview-list">
            {analysis.items.map(item => {
              const badge = MATCH_STATUS_LABELS[item.matchStatus];
              return (
                <div key={item.sourceMaterial.id} className="ce-prep-preview-row">
                  <div style={{ minWidth: 0 }}>
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
                      <span className="ce-badge">
                        {MATERIAL_KIND_LABELS[item.sourceMaterial.kind]}
                      </span>
                      <span className={`ce-badge ce-prep-match-badge ${badge.className}`}>
                        {badge.label}
                      </span>
                    </div>
                    <strong style={{ display: "block", marginTop: 4, fontSize: 14 }}>
                      {item.sourceMaterial.title}
                    </strong>
                    <span className="ce-muted" style={{ fontSize: 12 }}>
                      {item.sourceMaterial.category}
                      {item.matchedLocalTitle
                        ? ` · Corresponde ao item local "${item.matchedLocalTitle}" (v${item.matchedLocalVersion})`
                        : ""}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Estratégia para arquivos duplicados / já existentes */}
          {(analysis.counts.identicalCount > 0 || analysis.counts.updatedCount > 0) && (
            <div className="ce-prep-conflict-box">
              <strong style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13 }}>
                <AlertTriangle size={15} style={{ color: "#fbbf24" }} />
                {analysis.counts.identicalCount + analysis.counts.updatedCount} item(ns) já
                existem na biblioteca local. Como proceder com duplicatas?
              </strong>
              <div className="ce-prep-conflict-options">
                <label className="ce-prep-checkbox-row">
                  <input
                    type="radio"
                    name="prep-import-strategy"
                    checked={strategy === "skip"}
                    onChange={() => setStrategy("skip")}
                  />
                  <span>
                    <strong>Ignorar existentes (recomendado):</strong> importa apenas os itens inéditos
                    e mantém os locais intactos.
                  </span>
                </label>
                <label className="ce-prep-checkbox-row">
                  <input
                    type="radio"
                    name="prep-import-strategy"
                    checked={strategy === "update"}
                    onChange={() => setStrategy("update")}
                  />
                  <span>
                    <strong>Atualizar correspondentes:</strong> gera nova versão local nos itens já
                    importados mantendo seu ID.
                  </span>
                </label>
                <label className="ce-prep-checkbox-row">
                  <input
                    type="radio"
                    name="prep-import-strategy"
                    checked={strategy === "duplicate"}
                    onChange={() => setStrategy("duplicate")}
                  />
                  <span>
                    <strong>Importar como cópias separadas:</strong> cria novos IDs locais sem
                    sobrescrever nada.
                  </span>
                </label>
              </div>
            </div>
          )}

          <div className="ce-prep-editor-foot">
            <span className="ce-muted" style={{ fontSize: 12, marginRight: "auto" }}>
              Resumo: {analysis.counts.newCount} novo(s) · {analysis.counts.updatedCount}{" "}
              atualização(ões) · {analysis.counts.identicalCount} idêntico(s)
            </span>
            <button
              type="button"
              className="ce-btn ce-btn-ghost"
              onClick={() => {
                setParsedPack(null);
                setSourceLabel("");
              }}
            >
              Cancelar
            </button>
            <button
              type="button"
              className="ce-btn ce-btn-primary"
              onClick={() => void handleConfirmImport()}
              disabled={importing}
            >
              <CheckCircle2 size={15} />
              {importing ? "Gravando..." : "Confirmar importação na biblioteca"}
            </button>
          </div>
        </div>
      )}

      {/* Confirmação pós-importação */}
      {lastResult && (
        <div className="ce-prep-feedback is-correct" role="status">
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
            <strong style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <CheckCircle2 size={16} /> Importação concluída ({lastResult.totalProcessed} item(ns)
              analisado(s))
            </strong>
            <button
              type="button"
              className="ce-btn ce-btn-ghost"
              style={{ padding: "2px 6px" }}
              onClick={() => setLastResult(null)}
              aria-label="Fechar resumo da importação"
            >
              <X size={14} />
            </button>
          </div>
          <p style={{ margin: "6px 0 8px", fontSize: 13 }}>
            Adicionados: <strong>{lastResult.createdCount}</strong> · Atualizados:{" "}
            <strong>{lastResult.updatedCount}</strong> · Ignorados (já existentes):{" "}
            <strong>{lastResult.skippedCount}</strong>.
          </p>
          {onJumpToSection && (
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <button
                type="button"
                className="ce-btn ce-btn-secondary"
                onClick={() => onJumpToSection("biblioteca")}
              >
                Ver na Biblioteca
              </button>
              <button
                type="button"
                className="ce-btn ce-btn-secondary"
                onClick={() => onJumpToSection("flashcards")}
              >
                Abrir Flashcards
              </button>
              <button
                type="button"
                className="ce-btn ce-btn-secondary"
                onClick={() => onJumpToSection("questoes")}
              >
                Abrir Questões
              </button>
              <button
                type="button"
                className="ce-btn ce-btn-secondary"
                onClick={() => onJumpToSection("simulados")}
              >
                Abrir Simulados
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
