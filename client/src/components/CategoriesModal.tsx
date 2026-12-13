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
      aria-labelledby="categories-modal-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (isBackdropClick(e)) onClose();
      }}
    >
      <h2 id="categories-modal-title">Categorias</h2>

      {categories.length === 0 && <p>Ainda não tens categorias.</p>}

      <ul>
        {categories.map((category) => {
          const count = getExpenseCount(category.id);
          return (
            <li key={category.id}>
              <span>{category.color}</span>
              <span>{category.name}</span>
              {count !== undefined && (
                <span>
                  {count} {count === 1 ? "despesa" : "despesas"}
                </span>
              )}
              <button
                type="button"
                aria-label={`Apagar ${category.name}`}
                onClick={() => onDelete(category)}
              >
                Apagar
              </button>
            </li>
          );
        })}
      </ul>

      <form onSubmit={handleSubmit} noValidate>
        <h3>Nova categoria</h3>

        <div>
          <label htmlFor="category-name">Nome</label>
          <input
            id="category-name"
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
          {errors.name && <p id="category-name-error">{errors.name}</p>}
        </div>

        <div>
          <label htmlFor="category-color">Cor</label>
          <input
            id="category-color"
            type="color"
            value={color}
            onChange={(e) => setColor(e.target.value)}
            onBlur={() => validateField("color")}
            aria-invalid={!!errors.color}
            aria-describedby={errors.color ? "category-color-error" : undefined}
          />
          {errors.color && <p id="category-color-error">{errors.color}</p>}
        </div>

        {submitError && <p role="alert">{submitError}</p>}

        <button type="submit" disabled={saving}>
          Criar categoria
        </button>
      </form>

      <button type="button" onClick={onClose}>
        Fechar
      </button>
    </dialog>
  );
}
