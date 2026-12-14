import { useEffect, useRef } from "react";

type ToastProps = {
  message: string;
  onDone: () => void;
};

const TOAST_DURATION_MS = 3000;

export default function Toast({ message, onDone }: ToastProps) {
  const onDoneRef = useRef(onDone);

  useEffect(() => {
    onDoneRef.current = onDone;
  });

  useEffect(() => {
    const timer = setTimeout(() => onDoneRef.current(), TOAST_DURATION_MS);
    return () => clearTimeout(timer);
  }, []);

  return (
    <p className="rounded-lg bg-slate-900 px-4 py-2 text-white shadow-lg">
      {message}
    </p>
  );
}
