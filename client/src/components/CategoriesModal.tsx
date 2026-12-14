import { useState } from "react";
import type { FormEvent } from "react";
import type { Category, NewCategory, Summary } from "../types/types";
import { useModalDialog } from "../hooks/useModalDialog";
import { isBackdropClick } from "../utils/dialog";
import { NAME_MAX_LENGTH, validateCategory } from "../utils/validateCategory";
import type { CategoryErrors, CategoryField } from "../utils/validateCategory";

type CategoriesModalProps = {
  categories: Category[];
  summary: Summary | null;
  onClose: () => void;
  onChanged: () => void;
  onDelete: (category: Category) => void;
};

const DEFAULT_COLOR = "#2563EB";

export default function CategoriesModal({
  categories,
  summary,
  onClose,
  onChanged,
  onDelete,
}: CategoriesModalProps) {
  const dialogRef = useModalDialog();

  const [name, setName] = useState("");
  const [color, setColor] = useState(DEFAULT_COLOR);
  const [errors, setErrors] = useState<CategoryErrors>({});
  const [submitError, setSubmitError] = useState("");
  const [saving, setSaving] = useState(false);

  function getExpenseCount(categoryId: number) {
    return summary?.byCategory.find((c) => c.id === categoryId)?.count;
  }

  function validateField(field: CategoryField) {
    const allErrors = validateCategory(name, color);
    setErrors((previous) => ({ ...previous, [field]: allErrors[field] }));
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (saving) return;

    const newErrors = validateCategory(name, color);
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) {
      const firstInvalid = newErrors.name ? "category-name" : "category-color";
      document.getElementById(firstInvalid)?.focus();
      return;
    }

    const category: NewCategory = { name: name.trim(), color };
    const url = "/api/categories";

    setSaving(true);
    setSubmitError("");

    try {
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(category),
      });
      if (response.ok) {
        setName("");
        setColor(DEFAULT_COLOR);
        setErrors({});
        onChanged();
      } else if (response.status === 409) {
        setSubmitError("Já existe uma categoria com esse nome.");
      } else {
        const data = await response.json();
        console.log(data.error);
        setSubmitError("Não foi possível criar a categoria.");
      }
    } catch (error) {
      console.log(error);
      setSubmitError(
        "Não foi possível ligar ao servidor. Verifica a tua ligação.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className="card modal"
      aria-labelledby="categories-modal-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (isBackdropClick(e)) onClose();
      }}
    >
      <h2 id="categories-modal-title" className="text-base font-semibold">
        Categorias
      </h2>

      {categories.length === 0 && (
        <p className="mt-4 text-slate-500">Ainda não tens categorias.</p>
      )}

      <ul className="mt-4 flex flex-col gap-2">
        {categories.map((category) => {
          const count = getExpenseCount(category.id);
          return (
            <li key={category.id} className="flex items-center gap-2">
              <span
                className="color-dot"
                style={{ backgroundColor: category.color }}
              />
              <span className="flex-1">{category.name}</span>
              {count !== undefined && (
                <span className="text-xs text-slate-500">
                  {count} {count === 1 ? "despesa" : "despesas"}
                </span>
              )}
              <button
                type="button"
                className="btn-link text-red-600"
                aria-label={`Apagar ${category.name}`}
                onClick={() => onDelete(category)}
              >
                Apagar
              </button>
            </li>
          );
        })}
      </ul>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="mt-6 flex flex-col gap-4 border-t border-slate-200 pt-6"
      >
        <h3 className="text-base font-semibold">Nova categoria</h3>

        <div>
          <label className="field-label" htmlFor="category-name">
            Nome
          </label>
          <input
            id="category-name"
            className="input-field"
            type="text"
            required
            placeholder="Ex.: Alimentação"
            maxLength={NAME_MAX_LENGTH}
            value={name}
            onChange={(e) => setName(e.target.value)}
            onBlur={() => validateField("name")}
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? "category-name-error" : undefined}
          />
          {errors.name && (
            <p id="category-name-error" className="error-text">
              {errors.name}
            </p>
          )}
        </div>

        <div>
          <label className="field-label" htmlFor="category-color">
            Cor
          </label>
          <input
            id="category-color"
            className="input-field h-10"
            type="color"
            value={color}
            onChange={(e) => setColor(e.target.value)}
            onBlur={() => validateField("color")}
            aria-invalid={!!errors.color}
            aria-describedby={errors.color ? "category-color-error" : undefined}
          />
          {errors.color && (
            <p id="category-color-error" className="error-text">
              {errors.color}
            </p>
          )}
        </div>

        {submitError && (
          <p role="alert" className="error-text">
            {submitError}
          </p>
        )}

        <button
          type="submit"
          className="btn btn-primary self-end"
          disabled={saving}
        >
          Criar categoria
        </button>
      </form>

      <button
        type="button"
        className="btn btn-secondary mt-6 w-full"
        onClick={onClose}
      >
        Fechar
      </button>
    </dialog>
  );
}
