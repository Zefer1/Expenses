export type ExpenseField = "description" | "amount" | "date" | "categoryId";
export type ExpenseErrors = Partial<Record<ExpenseField, string>>;

export const DESCRIPTION_MAX_LENGTH = 50;
// Same rule as the server: up to 8 digits, at most 2 decimals.
const AMOUNT_REGEX = /^\d{1,8}(\.\d{1,2})?$/;
const DATE_REGEX = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;

// "12,5" -> "12.5" (the user may type a comma)
export function normalizeAmount(amount: string) {
  return amount.trim().replace(",", ".");
}

export function validateExpense(
  description: string,
  amount: string,
  date: string,
  categoryId: string,
): ExpenseErrors {
  const errors: ExpenseErrors = {};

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
