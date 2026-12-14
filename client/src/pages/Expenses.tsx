import { useEffect, useState } from "react";
import type { Category, Expense, Summary } from "../types/types";
import { formatCurrency, formatDate } from "../utils/format";
import ExpenseModal from "../components/ExpenseModal";
import ConfirmDialog from "../components/ConfirmDialog";
import CategoriesModal from "../components/CategoriesModal";
import PageSkeleton from "../components/PageSkeleton";
import ErrorBanner from "../components/ErrorBanner";
import Toast from "../components/Toast";

export default function Expenses() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [categoryFilter, setCategoryFilter] = useState("");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [expensesError, setExpensesError] = useState("");
  const [categoriesError, setCategoriesError] = useState("");
  const [loadingExpenses, setLoadingExpenses] = useState(true);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [summaryError, setSummaryError] = useState("");
  const [loadingSummary, setLoadingSummary] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [expenseToEdit, setExpenseToEdit] = useState<Expense | null>(null);
  const [expenseToDelete, setExpenseToDelete] = useState<Expense | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const [showCategories, setShowCategories] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState<Category | null>(
    null,
  );
  const [deletingCategory, setDeletingCategory] = useState(false);
  const [deleteCategoryError, setDeleteCategoryError] = useState("");
  const [toast, setToast] = useState<{ message: string; id: number } | null>(
    null,
  );
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    async function fetchCategories() {
      const url = "/api/categories";

      try {
        const response = await fetch(url);
        if (response.ok) {
          const data = await response.json();
          setCategories(data);
          setCategoriesError("");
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
  }, [reloadKey]);

  useEffect(() => {
    async function fetchSummary() {
      const url = "/api/summary";

      try {
        const response = await fetch(url);
        if (response.ok) {
          const data = await response.json();
          setSummary(data);
          setSummaryError("");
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
  }, [reloadKey]);

  // Wait until the user stops typing before asking the server.
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search.trim()), 300);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    let ignore = false;

    async function fetchExpenses() {
      const params = new URLSearchParams();
      if (categoryFilter) params.set("categoryId", categoryFilter);
      if (debouncedSearch) params.set("search", debouncedSearch);
      const query = params.toString();
      const url = query ? `/api/expenses?${query}` : "/api/expenses";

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
  }, [categoryFilter, debouncedSearch, reloadKey]);

  function openModal(expense: Expense | null) {
    setExpenseToEdit(expense);
    setShowModal(true);
  }

  function closeModal() {
    setShowModal(false);
    setExpenseToEdit(null);
  }

  // A new id restarts the 3 s timer even if the message is the same.
  function showToast(message: string) {
    setToast({ message, id: Date.now() });
  }

  function closeDeleteDialog() {
    setExpenseToDelete(null);
    setDeleteError("");
  }

  async function handleDelete() {
    if (!expenseToDelete || deleting) return;

    const url = `/api/expenses/${expenseToDelete.id}`;

    setDeleting(true);
    setDeleteError("");

    try {
      const response = await fetch(url, { method: "DELETE" });
      if (response.ok) {
        closeDeleteDialog();
        showToast("Despesa apagada");
        setReloadKey((key) => key + 1);
      } else {
        const data = await response.json();
        console.log(data.error);
        setDeleteError("Não foi possível apagar a despesa.");
      }
    } catch (error) {
      console.log(error);
      setDeleteError(
        "Não foi possível ligar ao servidor. Verifica a tua ligação.",
      );
    } finally {
      setDeleting(false);
    }
  }

  function closeDeleteCategoryDialog() {
    setCategoryToDelete(null);
    setDeleteCategoryError("");
  }

  async function handleDeleteCategory() {
    if (!categoryToDelete || deletingCategory) return;

    const url = `/api/categories/${categoryToDelete.id}`;

    setDeletingCategory(true);
    setDeleteCategoryError("");

    try {
      const response = await fetch(url, { method: "DELETE" });
      if (response.ok) {
        // The filter would point to a category that no longer exists....
        if (categoryFilter === String(categoryToDelete.id)) {
          setCategoryFilter("");
        }
        closeDeleteCategoryDialog();
        showToast("Categoria apagada");
        setReloadKey((key) => key + 1);
      } else if (response.status === 409) {
        const count = summary?.byCategory.find(
          (c) => c.id === categoryToDelete.id,
        )?.count;
        setDeleteCategoryError(
          count === undefined
            ? `“${categoryToDelete.name}” tem despesas associadas. Muda-as de categoria antes de a apagar.`
            : `“${categoryToDelete.name}” tem ${count} ${count === 1 ? "despesa associada" : "despesas associadas"}. Muda-${count === 1 ? "a" : "as"} de categoria antes de a apagar.`,
        );
      } else {
        const data = await response.json();
        console.log(data.error);
        setDeleteCategoryError("Não foi possível apagar a categoria.");
      }
    } catch (error) {
      console.log(error);
      setDeleteCategoryError(
        "Não foi possível ligar ao servidor. Verifica a tua ligação.",
      );
    } finally {
      setDeletingCategory(false);
    }
  }

  function getCategory(categoryId: number) {
    return categories.find((c) => c.id === categoryId);
  }

  if (loadingExpenses || loadingCategories || loadingSummary)
    return <PageSkeleton />;

  const loadError = expensesError || categoriesError || summaryError;

  const listExpenses = expenses.map((expense) => {
    const category = getCategory(expense.category_id);
    return (
      <li
        key={expense.id}
        className="card grid grid-cols-2 items-center gap-2 sm:flex sm:gap-4"
      >
        <span className="font-medium sm:flex-1">{expense.description}</span>
        <span className="justify-self-end sm:w-40">
          <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-2 text-xs">
            {category && (
              <span
                className="color-dot"
                style={{ backgroundColor: category.color }}
              />
            )}
            {category?.name ?? "—"}
          </span>
        </span>
        <time
          dateTime={expense.date}
          className="text-slate-500 sm:order-first sm:w-28"
        >
          {formatDate(expense.date)}
        </time>
        <span className="text-right font-semibold tabular-nums sm:w-28">
          {formatCurrency(expense.amount)}
        </span>
        <div className="col-span-2 flex justify-end gap-4 sm:w-32">
          <button
            type="button"
            className="btn-link text-blue-600"
            aria-label={`Editar ${expense.description}`}
            onClick={() => openModal(expense)}
          >
            Editar
          </button>
          <button
            type="button"
            className="btn-link text-red-600"
            aria-label={`Apagar ${expense.description}`}
            onClick={() => setExpenseToDelete(expense)}
          >
            Apagar
          </button>
        </div>
      </li>
    );
  });

  return (
    <main className="page">
      {loadError && (
        <ErrorBanner
          message={loadError}
          onRetry={() => setReloadKey((key) => key + 1)}
        />
      )}

      <header className="flex flex-wrap items-center gap-2">
        <h1 className="mr-auto text-xl font-semibold">As minhas despesas</h1>

        <button
          type="button"
          className="btn btn-primary"
          onClick={() => openModal(null)}
        >
          <span aria-hidden="true">+</span> Nova despesa
        </button>

        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => setShowCategories(true)}
        >
          Categorias
        </button>
      </header>

      {showCategories && (
        <CategoriesModal
          categories={categories}
          summary={summary}
          onClose={() => setShowCategories(false)}
          onChanged={() => {
            showToast("Categoria criada");
            setReloadKey((key) => key + 1);
          }}
          onDelete={setCategoryToDelete}
        />
      )}

      {categoryToDelete && (
        <ConfirmDialog
          title="Apagar categoria?"
          message={`“${categoryToDelete.name}”. Esta ação não pode ser desfeita.`}
          confirmLabel="Apagar"
          onConfirm={handleDeleteCategory}
          onCancel={closeDeleteCategoryDialog}
          loading={deletingCategory}
          error={deleteCategoryError}
        />
      )}

      {showModal && (
        <ExpenseModal
          expense={expenseToEdit ?? undefined}
          categories={categories}
          onClose={closeModal}
          onSaved={() => {
            closeModal();
            showToast("Despesa guardada");
            setReloadKey((key) => key + 1);
          }}
        />
      )}

      {expenseToDelete && (
        <ConfirmDialog
          title="Apagar despesa?"
          message={`“${expenseToDelete.description}” · ${formatCurrency(expenseToDelete.amount)}. Esta ação não pode ser desfeita.`}
          confirmLabel="Apagar"
          onConfirm={handleDelete}
          onCancel={closeDeleteDialog}
          loading={deleting}
          error={deleteError}
        />
      )}

      {summary && (
        <section aria-label="Resumo" className="summary-grid">
          <div className="card border-blue-600 bg-blue-50">
            <p className="text-xs text-slate-500">Total gasto</p>
            <p className="text-xl font-semibold tabular-nums">
              {formatCurrency(summary.total)}
            </p>
            <p className="text-xs text-slate-500">
              {summary.count} {summary.count === 1 ? "despesa" : "despesas"}
            </p>
          </div>

          {summary.byCategory.map((category) => (
            <div key={category.id} className="card">
              <p className="flex items-center gap-2 text-xs text-slate-500">
                <span
                  className="color-dot"
                  style={{ backgroundColor: category.color }}
                />
                {category.name}
              </p>
              <p className="text-base font-semibold tabular-nums">
                {formatCurrency(category.total)}
              </p>
              {Number(summary.total) > 0 && (
                <progress
                  className="mt-2 h-2 w-full"
                  style={{ accentColor: category.color }}
                  aria-label={`Peso de ${category.name} no total`}
                  value={Number(category.total)}
                  max={Number(summary.total)}
                />
              )}
            </div>
          ))}
        </section>
      )}

      <section aria-label="Filtros" className="flex flex-col gap-4 sm:flex-row">
        <div className="sm:w-64">
          <label htmlFor="expense-category-filter" className="field-label">
            Categoria
          </label>
          <select
            id="expense-category-filter"
            className="input-field"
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
        </div>

        <div className="sm:flex-1">
          <label htmlFor="expense-search" className="field-label">
            Pesquisar
          </label>
          <input
            id="expense-search"
            type="search"
            className="input-field"
            placeholder="Pesquisar descrição…"
            maxLength={50}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </section>

      <section aria-label="Despesas" className="flex flex-col gap-2">
        {/* Column titles, only on desktop; same widths as the row cells. */}
        <div
          aria-hidden="true"
          className="hidden px-4 text-xs font-medium text-slate-500 sm:flex sm:gap-4"
        >
          <span className="w-28">Data</span>
          <span className="flex-1">Descrição</span>
          <span className="w-40">Categoria</span>
          <span className="w-28 text-right">Valor</span>
          <span className="w-32 text-right">Ações</span>
        </div>

        {expenses.length === 0 && !expensesError && (
          <div className="card flex flex-col items-center gap-2 text-center">
            {categoryFilter || debouncedSearch ? (
              <p className="text-slate-500">Sem despesas para estes filtros.</p>
            ) : (
              <>
                <p className="text-base font-semibold">
                  Ainda não tens despesas.
                </p>
                <p className="text-slate-500">
                  Regista a primeira para começares a ver o resumo por
                  categoria.
                </p>
                <button
                  type="button"
                  className="btn btn-primary mt-2"
                  onClick={() => openModal(null)}
                >
                  Adicionar a primeira
                </button>
              </>
            )}
          </div>
        )}

        <ul className="flex flex-col gap-2">{listExpenses}</ul>

        {summary && (
          <p role="status" className="text-xs text-slate-500">
            A mostrar {expenses.length} de {summary.count}{" "}
            {summary.count === 1 ? "despesa" : "despesas"}
          </p>
        )}
      </section>

      <div role="status" className="fixed right-4 bottom-4">
        {toast && (
          <Toast
            key={toast.id}
            message={toast.message}
            onDone={() => setToast(null)}
          />
        )}
      </div>
    </main>
  );
}
