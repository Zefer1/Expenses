import { useEffect, useState } from "react";
import type { Category, Expense } from "../types/types";

export default function Expenses() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const expensesResponse = await fetch("/api/expenses");
        if (!expensesResponse.ok) {
          const data = await expensesResponse.json();
          console.log(data.error); 
          setError("Não foi possível carregar as despesas.");
          return;
        }

        const categoriesResponse = await fetch("/api/categories");
        if (!categoriesResponse.ok) {
          const data = await categoriesResponse.json();
          console.log(data.error);
          setError("Não foi possível carregar as categorias.");
          return;
        }

        setExpenses(await expensesResponse.json());
        setCategories(await categoriesResponse.json());
      } catch (err) {
        console.log(err);
        setError("Não foi possível ligar ao servidor. Verifica a tua ligação.");
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  function getCategoryName(categoryId: number) {
    const category = categories.find((c) => c.id === categoryId);
    return category ? category.name : "—";
  }

  if (loading) return <p>A carregar...</p>;

  if (error) return <p>{error}</p>;

  return (
    <div>
      <h1>As minhas despesas</h1>

      {expenses.length === 0 && <p>Ainda não tens despesas.</p>}

      <ul>
        {expenses.map((expense) => (
          <li key={expense.id}>
            <span>{expense.description}</span>
            <span>{getCategoryName(expense.category_id)}</span>
            <span>{expense.date}</span>
            <span>{expense.amount} €</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
