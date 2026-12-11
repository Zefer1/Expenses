export type Category = {
  id: number;
  name: string;
  color: string;
  created_at: string;
};

export type NewCategory = {
  name: string;
  color: string;
};

export type Expense = {
  id: number;
  description: string;
  amount: string;
  date: string;
  category_id: number;
  created_at: string;
};


export type ExpenseInput = {
  description: string;/** Server accepts number or string; use string to avoid float surprises. */

  amount: string;
  date: string;
  category_id: number;
};


export type CategoryTotal = {
  id: number;
  name: string;
  color: string;
  total: string;
  count: number;
};


export type Summary = {
  /* Text, "0" when there are no expenses. */
  total: string;
  count: number;
  byCategory: CategoryTotal[];
};

/* Shape of every error response: { "error": "..." } */
export type ApiErrorBody = {
  error: string;
};
