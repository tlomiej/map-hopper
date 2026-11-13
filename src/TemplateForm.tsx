import { useEffect, useId, useState, type FormEvent } from "react";
import type { CustomPreset } from "./customPresets";
import { InfoTooltip } from "./InfoTooltip";
import { isValidTemplate } from "./viewport";

export interface TemplateFormProps {
  /** Preset being edited, or `null` when adding a new one. */
  initial: CustomPreset | null;
  onSave: (name: string, template: string) => void;
  onCancel: () => void;
  /** Present only in edit mode. */
  onRemove?: () => void;
}

/**
 * Full-panel form for adding or editing a custom template. Deletion is
 * confirmed with {@link ConfirmDialog} drawn over the panel.
 */
export const TemplateForm = ({ initial, onSave, onCancel, onRemove }: TemplateFormProps) => {
  const [name, setName] = useState(initial?.name ?? "");
  const [template, setTemplate] = useState(initial?.template ?? "");
  const [error, setError] = useState<string | null>(null);
  const [confirmingRemove, setConfirmingRemove] = useState(false);
  const urlId = useId();

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Podaj nazwę aplikacji.");
      return;
    }
    if (!isValidTemplate(template)) {
      setError("URL musi zaczynać się od http:// lub https:// i nie zawierać spacji.");
      return;
    }
    onSave(name, template);
  };

  return (
    <form className="map-hopper-panel" onSubmit={handleSubmit}>
      <header className="map-hopper-header">
        <h3>{initial ? "Edytuj szablon" : "Nowy szablon"}</h3>
        {onRemove && (
          <button
            type="button"
            className="map-hopper-button map-hopper-button-small map-hopper-button-danger"
            onClick={() => setConfirmingRemove(true)}
          >
            Usuń
          </button>
        )}
      </header>

      <label className="map-hopper-field">
        <span>Nazwa</span>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="np. Google Maps"
          autoFocus
        />
      </label>

      <div className="map-hopper-field">
        <div className="map-hopper-label-row">
          <label htmlFor={urlId}>URL</label>
          <InfoTooltip />
        </div>
        <textarea
          id={urlId}
          value={template}
          onChange={(e) => setTemplate(e.target.value)}
          placeholder="https://www.google.com/maps/@{lat},{lng},{zoom}z"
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
          Anuluj
        </button>
        <button type="submit" className="map-hopper-button">
          {initial ? "Zapisz" : "Dodaj"}
        </button>
      </div>

      {onRemove && confirmingRemove && (
        <ConfirmDialog
          message={`Usunąć szablon „${initial?.name}”?`}
          confirmLabel="Usuń"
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

/**
 * Modal confirmation drawn over the panel (dimmed backdrop). Replaces
 * `window.confirm`, which desktop webviews may not block on. Escape or a click
 * on the backdrop cancels.
 */
const ConfirmDialog = ({ message, confirmLabel, onConfirm, onCancel }: ConfirmDialogProps) => {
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
            Anuluj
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
