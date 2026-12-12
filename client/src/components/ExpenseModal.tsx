import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import type { Category, Expense, ExpenseInput } from "../types/types";
import { todayInput, toDateInput } from "../utils/date";
import {
  DESCRIPTION_MAX_LENGTH,
  normalizeAmount,
  validateExpense,
} from "../utils/validateExpense";
import type { ExpenseErrors, ExpenseField } from "../utils/validateExpense";

type ExpenseModalProps = {
  // When given, the modal edits this expense; otherwise it creates a new one.
  expense?: Expense;
  categories: Category[];
  onClose: () => void;
  onSaved: () => void;
};

export default function ExpenseModal({
  expense,
  categories,
  onClose,
  onSaved,
}: ExpenseModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  const [description, setDescription] = useState(expense?.description ?? "");
  // "850.00" -> "850,00", the way the user types it in pt-PT
  const [amount, setAmount] = useState(expense?.amount.replace(".", ",") ?? "");
  const [date, setDate] = useState(
    expense ? toDateInput(expense.date) : todayInput(),
  );
  const [categoryId, setCategoryId] = useState(
    expense ? String(expense.category_id) : "",
  );
  const [errors, setErrors] = useState<ExpenseErrors>({});
  const [submitError, setSubmitError] = useState("");
  const [saving, setSaving] = useState(false);

  // showModal() gives us Esc, focus trapping and an inert background for free.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  function validateField(field: ExpenseField) {
    const allErrors = validateExpense(description, amount, date, categoryId);
    setErrors((previous) => ({ ...previous, [field]: allErrors[field] }));
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (saving) return;

    const newErrors = validateExpense(description, amount, date, categoryId);
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    const expenseInput: ExpenseInput = {
      description: description.trim(),
      amount: normalizeAmount(amount),
      date,
      category_id: Number(categoryId),
    };

    const url = expense ? `/api/expenses/${expense.id}` : "/api/expenses";

    setSaving(true);
    setSubmitError("");

    try {
      const response = await fetch(url, {
        method: expense ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(expenseInput),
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
        <h2 id="expense-modal-title">
          {expense ? "Editar despesa" : "Nova despesa"}
        </h2>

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
