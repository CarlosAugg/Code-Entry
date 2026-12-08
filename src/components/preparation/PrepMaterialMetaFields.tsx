import React from "react";
import { AlertTriangle, FileCheck2 } from "lucide-react";
import {
  MATERIAL_DIFFICULTIES,
  MATERIAL_LICENSE_LABELS,
  MATERIAL_ORIGIN_LABELS,
  MATERIAL_VISIBILITY_LABELS,
} from "../../data/preparation";
import type {
  MaterialDifficulty,
  MaterialLicense,
  MaterialOrigin,
  MaterialVisibility,
  PreparationCourse,
} from "../../types/preparation";

export interface MaterialMetaFormState {
  title: string;
  description: string;
  blockId: string;
  subjectId: string;
  difficulty: MaterialDifficulty;
  tagsText: string;
  authorName: string;
  origin: MaterialOrigin;
  visibility: MaterialVisibility;
  license: MaterialLicense;
  provenanceNote: string;
  rightsConfirmed: boolean;
  versionSummary: string;
}

interface PrepMaterialMetaFieldsProps {
  course: PreparationCourse;
  value: MaterialMetaFormState;
  onChange: (next: MaterialMetaFormState) => void;
  isEditing?: boolean;
  hideBlockSelector?: boolean;
}

export const PrepMaterialMetaFields: React.FC<PrepMaterialMetaFieldsProps> = ({
  course,
  value,
  onChange,
  isEditing = false,
  hideBlockSelector = false,
}) => {
  const selectedBlock = course.blocks.find(b => b.id === value.blockId);

  const patch = (partial: Partial<MaterialMetaFormState>) => {
    onChange({ ...value, ...partial });
  };

  return (
    <div className="ce-prep-meta-grid">
      <div className="ce-prep-field ce-prep-field-full">
        <label className="ce-prep-label" htmlFor="prep-mat-title">
          Título do material *
        </label>
        <input
          id="prep-mat-title"
          className="ce-input"
          value={value.title}
          onChange={e => patch({ title: e.target.value })}
          placeholder="Ex.: Portas TCP/UDP essenciais — Bloco 09"
          maxLength={120}
        />
      </div>

      <div className="ce-prep-field ce-prep-field-full">
        <label className="ce-prep-label" htmlFor="prep-mat-desc">
          Descrição / objetivo de revisão
        </label>
        <textarea
          id="prep-mat-desc"
          className="ce-input ce-prep-textarea"
          rows={2}
          value={value.description}
          onChange={e => patch({ description: e.target.value })}
          placeholder="Contexto do conteúdo, foco no edital ou escopo técnico..."
        />
      </div>

      {!hideBlockSelector && (
        <>
          <div className="ce-prep-field">
            <label className="ce-prep-label" htmlFor="prep-mat-block">
              Área de conteúdo (matriz)
            </label>
            <select
              id="prep-mat-block"
              className="ce-input ce-prep-select"
              value={value.blockId}
              onChange={e => patch({ blockId: e.target.value, subjectId: "" })}
            >
              <option value="">Geral do curso</option>
              {course.blocks.map(b => (
                <option key={b.id} value={b.id}>
                  {b.title}
                </option>
              ))}
            </select>
          </div>

          <div className="ce-prep-field">
            <label className="ce-prep-label" htmlFor="prep-mat-subject">
              Assunto específico (opcional)
            </label>
            <select
              id="prep-mat-subject"
              className="ce-input ce-prep-select"
              value={value.subjectId}
              onChange={e => patch({ subjectId: e.target.value })}
              disabled={!selectedBlock}
            >
              <option value="">Todo o tema</option>
              {(selectedBlock?.subjects || []).map(subj => (
                <option key={subj.id} value={subj.id}>
                  {subj.title}
                </option>
              ))}
            </select>
          </div>
        </>
      )}

      <div className="ce-prep-field">
        <label className="ce-prep-label" htmlFor="prep-mat-diff">
          Dificuldade
        </label>
        <select
          id="prep-mat-diff"
          className="ce-input ce-prep-select"
          value={value.difficulty}
          onChange={e => patch({ difficulty: e.target.value as MaterialDifficulty })}
        >
          {MATERIAL_DIFFICULTIES.map(d => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
      </div>

      <div className="ce-prep-field">
        <label className="ce-prep-label" htmlFor="prep-mat-tags">
          Tags (separadas por vírgula)
        </label>
        <input
          id="prep-mat-tags"
          className="ce-input"
          value={value.tagsText}
          onChange={e => patch({ tagsText: e.target.value })}
          placeholder="tcp-ip, vlans, revisao-rapida"
        />
      </div>

      <div className="ce-prep-field">
        <label className="ce-prep-label" htmlFor="prep-mat-author">
          Autor / responsável *
        </label>
        <input
          id="prep-mat-author"
          className="ce-input"
          value={value.authorName}
          onChange={e => patch({ authorName: e.target.value })}
          placeholder="Seu nome ou identificação"
        />
      </div>

      <div className="ce-prep-field">
        <label className="ce-prep-label" htmlFor="prep-mat-origin">
          Origem do material
        </label>
        <select
          id="prep-mat-origin"
          className="ce-input ce-prep-select"
          value={value.origin}
          onChange={e => patch({ origin: e.target.value as MaterialOrigin })}
        >
          {Object.entries(MATERIAL_ORIGIN_LABELS).map(([k, label]) => (
            <option key={k} value={k}>
              {label}
            </option>
          ))}
        </select>
      </div>

      <div className="ce-prep-field">
        <label className="ce-prep-label" htmlFor="prep-mat-visibility">
          Visibilidade
        </label>
        <select
          id="prep-mat-visibility"
          className="ce-input ce-prep-select"
          value={value.visibility}
          onChange={e => patch({ visibility: e.target.value as MaterialVisibility })}
        >
          {Object.entries(MATERIAL_VISIBILITY_LABELS).map(([k, label]) => (
            <option key={k} value={k}>
              {label}
            </option>
          ))}
        </select>
      </div>

      <div className="ce-prep-field">
        <label className="ce-prep-label" htmlFor="prep-mat-license">
          Licença de uso / compartilhamento
        </label>
        <select
          id="prep-mat-license"
          className="ce-input ce-prep-select"
          value={value.license}
          onChange={e => patch({ license: e.target.value as MaterialLicense })}
        >
          {Object.entries(MATERIAL_LICENSE_LABELS).map(([k, label]) => (
            <option key={k} value={k}>
              {label}
            </option>
          ))}
        </select>
      </div>

      <div className="ce-prep-field ce-prep-field-full">
        <label className="ce-prep-label" htmlFor="prep-mat-provenance">
          Procedência / referências técnicas
        </label>
        <input
          id="prep-mat-provenance"
          className="ce-input"
          value={value.provenanceNote}
          onChange={e => patch({ provenanceNote: e.target.value })}
          placeholder="Ex.: Elaboração autoral baseada em RFC 793 e Matriz SAEP Bloco 09"
        />
      </div>

      {isEditing && (
        <div className="ce-prep-field ce-prep-field-full">
          <label className="ce-prep-label" htmlFor="prep-mat-versum">
            Resumo desta revisão (histórico de versão)
          </label>
          <input
            id="prep-mat-versum"
            className="ce-input"
            value={value.versionSummary}
            onChange={e => patch({ versionSummary: e.target.value })}
            placeholder="Ex.: Adicionados 3 cartões de BGP e ajustada explicação de ACL"
          />
        </div>
      )}

      <div className="ce-prep-field ce-prep-field-full">
        <label className="ce-prep-checkbox-row">
          <input
            type="checkbox"
            checked={value.rightsConfirmed}
            onChange={e => patch({ rightsConfirmed: e.target.checked })}
          />
          <span>
            <FileCheck2 size={14} style={{ verticalAlign: "text-bottom", marginRight: 6 }} />
            Declaro que este material é autoral, livre de restrições ou possui autorização para
            armazenamento/exportação sob a licença selecionada.
          </span>
        </label>
        {!value.rightsConfirmed && (
          <p className="ce-prep-inline-warn">
            <AlertTriangle size={13} /> Recomenda-se confirmar a procedência antes de marcar como
            compartilhável ou público.
          </p>
        )}
      </div>
    </div>
  );
};
