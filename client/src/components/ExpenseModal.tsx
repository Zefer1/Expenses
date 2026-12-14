import { useState } from "react";
import type { FormEvent } from "react";
import type { Category, Expense, ExpenseInput } from "../types/types";
import { useModalDialog } from "../hooks/useModalDialog";
import { todayInput, toDateInput } from "../utils/date";
import { isBackdropClick } from "../utils/dialog";
import {
  DESCRIPTION_MAX_LENGTH,
  normalizeAmount,
  validateExpense,
} from "../utils/validateExpense";
import type { ExpenseErrors, ExpenseField } from "../utils/validateExpense";

type ExpenseModalProps = {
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
  const dialogRef = useModalDialog();

  const [description, setDescription] = useState(expense?.description ?? "");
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

  function validateField(field: ExpenseField) {
    const allErrors = validateExpense(description, amount, date, categoryId);
    setErrors((previous) => ({ ...previous, [field]: allErrors[field] }));
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (saving) return;

    const newErrors = validateExpense(description, amount, date, categoryId);
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) {
      const firstInvalid = newErrors.description
        ? "expense-description"
        : newErrors.amount
          ? "expense-amount"
          : newErrors.date
            ? "expense-date"
            : "expense-category";
      document.getElementById(firstInvalid)?.focus();
      return;
    }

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
        console.log(data.error);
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
      className="card modal"
      aria-labelledby="expense-modal-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (isBackdropClick(e)) onClose();
      }}
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <h2 id="expense-modal-title" className="text-base font-semibold">
          {expense ? "Editar despesa" : "Nova despesa"}
        </h2>

        <div>
          <label className="field-label" htmlFor="expense-description">
            Descrição
          </label>
          <input
            className="input-field"
            id="expense-description"
            type="text"
            required
            placeholder="Ex.: Supermercado"
            maxLength={DESCRIPTION_MAX_LENGTH}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            onBlur={() => validateField("description")}
            aria-invalid={!!errors.description}
            aria-describedby={
              errors.description ? "description-error" : undefined
            }
          />
          {errors.description && (
            <p id="description-error" className="error-text">
              {errors.description}
            </p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="field-label" htmlFor="expense-amount">
              Valor (€)
            </label>
            <input
              className="input-field"
              id="expense-amount"
              type="text"
              required
              inputMode="decimal"
              placeholder="0,00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              onBlur={() => validateField("amount")}
              aria-invalid={!!errors.amount}
              aria-describedby={errors.amount ? "amount-error" : undefined}
            />
            {errors.amount && (
              <p id="amount-error" className="error-text">
                {errors.amount}
              </p>
            )}
          </div>

          <div>
            <label className="field-label" htmlFor="expense-date">
              Data
            </label>
            <input
              className="input-field"
              id="expense-date"
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              onBlur={() => validateField("date")}
              aria-invalid={!!errors.date}
              aria-describedby={errors.date ? "date-error" : undefined}
            />
            {errors.date && (
              <p id="date-error" className="error-text">
                {errors.date}
              </p>
            )}
          </div>
        </div>

        <div>
          <label className="field-label" htmlFor="expense-category">
            Categoria
          </label>
          <select
            className="input-field"
            id="expense-category"
            required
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
          {errors.categoryId && (
            <p id="category-error" className="error-text">
              {errors.categoryId}
            </p>
          )}
        </div>

        {submitError && (
          <p role="alert" className="error-text">
            {submitError}
          </p>
        )}

        <div className="flex justify-end gap-2">
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Cancelar
          </button>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            Guardar
          </button>
        </div>
      </form>
    </dialog>
  );
}
