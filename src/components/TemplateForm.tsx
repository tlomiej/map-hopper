import { useEffect, useId, useState, type FormEvent } from "react";

import { t } from "../i18n";
import type { CustomPreset } from "../utils/customPresets";
import { isValidTemplate } from "../utils/urlTemplate";
import { InfoTooltip } from "./InfoTooltip";

export interface TemplateFormProps {
  initial: CustomPreset | null;
  onSave: (name: string, template: string) => void;
  onCancel: () => void;
  onRemove?: () => void;
}

export const TemplateForm = ({
  initial,
  onSave,
  onCancel,
  onRemove,
}: TemplateFormProps) => {
  const [name, setName] = useState(initial?.name ?? "");
  const [template, setTemplate] = useState(initial?.template ?? "");
  const [error, setError] = useState<string | null>(null);
  const [confirmingRemove, setConfirmingRemove] = useState(false);
  const urlId = useId();

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!name.trim()) {
      setError(t.nameRequired);
      return;
    }
    if (!isValidTemplate(template)) {
      setError(t.urlInvalid);
      return;
    }
    onSave(name, template);
  };

  return (
    <form className="map-hopper-panel" onSubmit={handleSubmit}>
      <header className="map-hopper-header">
        <h3>{initial ? t.editTemplateTitle : t.newTemplate}</h3>
        {onRemove && (
          <button
            type="button"
            className="map-hopper-button map-hopper-button-small map-hopper-button-danger"
            onClick={() => setConfirmingRemove(true)}
          >
            {t.remove}
          </button>
        )}
      </header>

      <label className="map-hopper-field">
        <span>{t.name}</span>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={t.namePlaceholder}
          autoFocus
        />
      </label>

      <div className="map-hopper-field">
        <div className="map-hopper-label-row">
          <label htmlFor={urlId}>{t.url}</label>
          <InfoTooltip />
        </div>
        <textarea
          id={urlId}
          value={template}
          onChange={(e) => setTemplate(e.target.value)}
          placeholder="https://www.google.com/maps/@{lat},{lng},{zoomf}z"
          rows={3}
          spellCheck={false}
        />
      </div>

      {error && <div className="map-hopper-error">{error}</div>}

      <div className="map-hopper-actions">
        <button
          type="button"
          className="map-hopper-button map-hopper-button-secondary"
          onClick={onCancel}
        >
          {t.cancel}
        </button>
        <button type="submit" className="map-hopper-button">
          {initial ? t.save : t.add}
        </button>
      </div>

      {onRemove && confirmingRemove && (
        <ConfirmDialog
          message={t.confirmRemove(initial?.name ?? "")}
          confirmLabel={t.remove}
          onCancel={() => setConfirmingRemove(false)}
          onConfirm={onRemove}
        />
      )}
    </form>
  );
};

interface ConfirmDialogProps {
  message: string;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
}

const ConfirmDialog = ({
  message,
  confirmLabel,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) => {
  const messageId = useId();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancel();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onCancel]);

  return (
    <div
      className="map-hopper-modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <div
        className="map-hopper-modal"
        role="alertdialog"
        aria-modal="true"
        aria-describedby={messageId}
      >
        <p id={messageId}>{message}</p>
        <div className="map-hopper-actions">
          <button
            type="button"
            className="map-hopper-button map-hopper-button-secondary"
            onClick={onCancel}
            autoFocus
          >
            {t.cancel}
          </button>
          <button
            type="button"
            className="map-hopper-button map-hopper-button-danger"
            onClick={onConfirm}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
