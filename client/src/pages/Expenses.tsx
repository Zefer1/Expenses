import { useEffect, useState } from "react";
import type { Category, Expense, Summary } from "../types/types";
import { formatCurrency, formatDate } from "../utils/format";

export default function Expenses() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [categoryFilter, setCategoryFilter] = useState("");
  const [expensesError, setExpensesError] = useState("");
  const [categoriesError, setCategoriesError] = useState("");
  const [loadingExpenses, setLoadingExpenses] = useState(true);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [summaryError, setSummaryError] = useState("");
  const [loadingSummary, setLoadingSummary] = useState(true);

  useEffect(() => {
    async function fetchCategories() {
      try {
        const response = await fetch("/api/categories");
        if (response.ok) {
          const data = await response.json();
          setCategories(data);
        } else {
          const data = await response.json();
          console.log(data.error);
          setCategoriesError("Não foi possível carregar as categorias.");
        }
      } catch (error) {
        console.log(error);
        setCategoriesError(
          "Não foi possível ligar ao servidor. Verifica a tua ligação.",
        );
      } finally {
        setLoadingCategories(false);
      }
    }
    fetchCategories();
  }, []);

  useEffect(() => {
    async function fetchSummary() {
      try {
        const response = await fetch("/api/summary");
        if (response.ok) {
          const data = await response.json();
          setSummary(data);
        } else {
          const data = await response.json();
          console.log(data.error);
          setSummaryError("Não foi possível carregar o resumo.");
        }
      } catch (error) {
        console.log(error);
        setSummaryError(
          "Não foi possível ligar ao servidor. Verifica a tua ligação.",
        );
      } finally {
        setLoadingSummary(false);
      }
    }
    fetchSummary();
  }, []);

  useEffect(() => {
    let ignore = false;

    async function fetchExpenses() {
      const url = categoryFilter
        ? `/api/expenses?categoryId=${categoryFilter}`
        : "/api/expenses";

      try {
        const response = await fetch(url);
        if (response.ok) {
          const data = await response.json();
          if (!ignore) {
            setExpenses(data);
            setExpensesError("");
          }
        } else {
          const data = await response.json();
          console.log(data.error);
          if (!ignore)
            setExpensesError("Não foi possível carregar as despesas.");
        }
      } catch (error) {
        console.log(error);
        if (!ignore)
          setExpensesError(
            "Não foi possível ligar ao servidor. Verifica a tua ligação.",
          );
      } finally {
        if (!ignore) setLoadingExpenses(false);
      }
    }
    fetchExpenses();

    return () => {
      ignore = true;
    };
  }, [categoryFilter]);

  function getCategoryName(categoryId: number) {
    const category = categories.find((c) => c.id === categoryId);
    return category ? category.name : "—";
  }

  if (loadingExpenses || loadingCategories || loadingSummary)
    return <p>A carregar...</p>;

  return (
    <div>
      <h1>As minhas despesas</h1>

      {summaryError && <p>{summaryError}</p>}

      {summary && (
        <div>
          <div>
            <p>Total gasto</p>
            <p>{formatCurrency(summary.total)}</p>
            <p>
              {summary.count} {summary.count === 1 ? "despesa" : "despesas"}
            </p>
          </div>

          {summary.byCategory.map((category) => (
            <div key={category.id}>
              <p>{category.name}</p>
              <p>{formatCurrency(category.total)}</p>
              {Number(summary.total) > 0 && (
                <progress
                  value={Number(category.total)}
                  max={Number(summary.total)}
                />
              )}
            </div>
          ))}
        </div>
      )}

      <select
        value={categoryFilter}
        onChange={(e) => setCategoryFilter(e.target.value)}
      >
        <option value="">Todas as categorias</option>
        {categories.map((category) => (
          <option key={category.id} value={category.id}>
            {category.name}
          </option>
        ))}
      </select>

      {categoriesError && <p>{categoriesError}</p>}
      {expensesError && <p>{expensesError}</p>}

      {expenses.length === 0 && !expensesError && (
        <p>
          {categoryFilter
            ? "Sem despesas nesta categoria."
            : "Ainda não tens despesas."}
        </p>
      )}

      <ul>
        {expenses.map((expense) => (
          <li key={expense.id}>
            <span>{expense.description}</span>
            <span>{getCategoryName(expense.category_id)}</span>
            <span>{formatDate(expense.date)}</span>
            <span>{formatCurrency(expense.amount)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
