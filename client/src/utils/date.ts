export function toDateInput(date: string): string {
  return date.slice(0, 10);
}

// Today as "YYYY-MM-DD" in the user's local time.
// (toISOString() uses UTC and can return yesterday or tomorrow near midnight.)
export function todayInput(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}
