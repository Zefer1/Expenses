import { useEffect, useRef } from "react";

type ToastProps = {
  message: string;
  onDone: () => void;
};

const TOAST_DURATION_MS = 3000;

export default function Toast({ message, onDone }: ToastProps) {
  // Keep the latest onDone in a ref: the page passes a new function on every
  // render, and listing it as a dependency would restart the timer each time.
  const onDoneRef = useRef(onDone);

  useEffect(() => {
    onDoneRef.current = onDone;
  });

  useEffect(() => {
    const timer = setTimeout(() => onDoneRef.current(), TOAST_DURATION_MS);
    return () => clearTimeout(timer);
  }, []);

  return <p>{message}</p>;
}
