export type CategoryField = "name" | "color";
// One error message per field, e.g. { name: "O nome é obrigatório." }.
// Partial makes every key optional: a missing key means that field is valid.
export type CategoryErrors = Partial<Record<CategoryField, string>>;

export const NAME_MAX_LENGTH = 50;
// Same rule as the server: #RRGGBB.
const COLOR_REGEX = /^#[0-9A-Fa-f]{6}$/;

export function validateCategory(name: string, color: string): CategoryErrors {
  const errors: CategoryErrors = {};

  const trimmedName = name.trim();
  if (!trimmedName) {
    errors.name = "O nome é obrigatório.";
  } else if (trimmedName.length > NAME_MAX_LENGTH) {
    errors.name = `O nome pode ter no máximo ${NAME_MAX_LENGTH} caracteres.`;
  }

  if (!COLOR_REGEX.test(color)) {
    errors.color = "Escolhe uma cor.";
  }

  return errors;
}
