import { useEffect, useRef } from "react";

export function useModalDialog() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const previouslyFocused = useRef<Element | null>(document.activeElement);

  useEffect(() => {
    const dialog = dialogRef.current;
    const elementToRestore = previouslyFocused.current;
    if (dialog && !dialog.open) dialog.showModal();

    return () => {
      if (elementToRestore instanceof HTMLElement) elementToRestore.focus();
    };
  }, []);

  return dialogRef;
}
