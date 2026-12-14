type ErrorBannerProps = {
  message: string;
  onRetry: () => void;
};

export default function ErrorBanner({ message, onRetry }: ErrorBannerProps) {
  return (
    <div
      role="alert"
      className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-red-600 bg-red-50 p-4 text-red-600"
    >
      <p>{message}</p>
      <button type="button" className="btn btn-secondary" onClick={onRetry}>
        Tentar novamente
      </button>
    </div>
  );
}
