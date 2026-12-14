export default function PageSkeleton() {
  return (
    <div aria-busy="true" className="page">
      <p className="text-slate-500">A carregar...</p>

      <div aria-hidden="true" className="summary-grid">
        <div className="skeleton h-24" />
        <div className="skeleton h-24" />
        <div className="skeleton h-24" />
      </div>

      <div aria-hidden="true" className="flex flex-col gap-2">
        <div className="skeleton h-16" />
        <div className="skeleton h-16" />
        <div className="skeleton h-16" />
        <div className="skeleton h-16" />
        <div className="skeleton h-16" />
      </div>
    </div>
  );
}
