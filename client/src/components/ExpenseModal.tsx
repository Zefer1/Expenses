import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import type { Category, ExpenseInput } from "../types/types";
import { todayInput } from "../utils/date";

type ExpenseModalProps = {
  categories: Category[];
  onClose: () => void;
  onSaved: () => void;
};

type Field = "description" | "amount" | "date" | "categoryId";
type Errors = Partial<Record<Field, string>>;

const DESCRIPTION_MAX_LENGTH = 50;

const AMOUNT_REGEX = /^\d{1,8}(\.\d{1,2})?$/;
const DATE_REGEX = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;

// "12,5" -> "12.5" (the user may type a comma)
function normalizeAmount(amount: string) {
  return amount.trim().replace(",", ".");
}

function validate(
  description: string,
  amount: string,
  date: string,
  categoryId: string,
): Errors {
  const errors: Errors = {};

  const trimmedDescription = description.trim();
  if (!trimmedDescription) {
    errors.description = "A descrição é obrigatória.";
  } else if (trimmedDescription.length > DESCRIPTION_MAX_LENGTH) {
    errors.description = `A descrição pode ter no máximo ${DESCRIPTION_MAX_LENGTH} caracteres.`;
  }

  const normalizedAmount = normalizeAmount(amount);
  if (!AMOUNT_REGEX.test(normalizedAmount) || Number(normalizedAmount) <= 0) {
    errors.amount = "O valor tem de ser maior que 0.";
  }

  if (!DATE_REGEX.test(date)) {
    errors.date = "Data inválida.";
  }

  if (!categoryId) {
    errors.categoryId = "Escolhe uma categoria.";
  }

  return errors;
}

export default function ExpenseModal({
  categories,
  onClose,
  onSaved,
}: ExpenseModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(todayInput());
  const [categoryId, setCategoryId] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [submitError, setSubmitError] = useState("");
  const [saving, setSaving] = useState(false);

  // showModal() gives us Esc, focus trapping and an inert background for free.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  function validateField(field: Field) {
    const allErrors = validate(description, amount, date, categoryId);
    setErrors((previous) => ({ ...previous, [field]: allErrors[field] }));
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (saving) return;

    const newErrors = validate(description, amount, date, categoryId);
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    const expense: ExpenseInput = {
      description: description.trim(),
      amount: normalizeAmount(amount),
      date,
      category_id: Number(categoryId),
    };

    setSaving(true);
    setSubmitError("");

    try {
      const response = await fetch("/api/expenses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(expense),
      });
      if (response.ok) {
        onSaved();
      } else {
        const data = await response.json();
        console.log(data.error); // English message from the server, for developers
        setSubmitError("Não foi possível guardar a despesa.");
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
      aria-labelledby="expense-modal-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        // Only a click on the backdrop has the dialog itself as target
        // and coordinates outside of its box.
        if (e.target !== e.currentTarget) return;
        const rect = e.currentTarget.getBoundingClientRect();
        const outside =
          e.clientX < rect.left ||
          e.clientX > rect.right ||
          e.clientY < rect.top ||
          e.clientY > rect.bottom;
        if (outside) onClose();
      }}
    >
      <form onSubmit={handleSubmit} noValidate>
        <h2 id="expense-modal-title">Nova despesa</h2>

        <div>
          <label htmlFor="expense-description">Descrição</label>
          <input
            id="expense-description"
            type="text"
            placeholder="Ex.: Supermercado"
            maxLength={DESCRIPTION_MAX_LENGTH}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            onBlur={() => validateField("description")}
            aria-invalid={!!errors.description}
            aria-describedby={errors.description ? "description-error" : undefined}
          />
          {errors.description && <p id="description-error">{errors.description}</p>}
        </div>

        <div>
          <label htmlFor="expense-amount">Valor (€)</label>
          <input
            id="expense-amount"
            type="text"
            inputMode="decimal"
            placeholder="0,00"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            onBlur={() => validateField("amount")}
            aria-invalid={!!errors.amount}
            aria-describedby={errors.amount ? "amount-error" : undefined}
          />
          {errors.amount && <p id="amount-error">{errors.amount}</p>}
        </div>

        <div>
          <label htmlFor="expense-date">Data</label>
          <input
            id="expense-date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            onBlur={() => validateField("date")}
            aria-invalid={!!errors.date}
            aria-describedby={errors.date ? "date-error" : undefined}
          />
          {errors.date && <p id="date-error">{errors.date}</p>}
        </div>

        <div>
          <label htmlFor="expense-category">Categoria</label>
          <select
            id="expense-category"
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            onBlur={() => validateField("categoryId")}
            aria-invalid={!!errors.categoryId}
            aria-describedby={errors.categoryId ? "category-error" : undefined}
          >
            <option value="">Escolher categoria</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
          {errors.categoryId && <p id="category-error">{errors.categoryId}</p>}
        </div>

        {submitError && <p role="alert">{submitError}</p>}

        <div>
          <button type="button" onClick={onClose}>
            Cancelar
          </button>
          <button type="submit" disabled={saving}>
            Guardar
          </button>
        </div>
      </form>
    </dialog>
  );
}
