"use client";
import { useState } from "react";

export function useInquiryValidation() {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const onInvalidCapture = (event: React.FormEvent<HTMLFormElement>) => {
    const target = event.target;
    if (!(target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement || target instanceof HTMLSelectElement)) return;
    setErrors((previous) => ({ ...previous, [target.name]: target.validationMessage }));
  };
  const onInputCapture = (event: React.FormEvent<HTMLFormElement>) => {
    const target = event.target;
    if (!(target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement || target instanceof HTMLSelectElement)) return;
    if (!target.validity.valid) return;
    setErrors((previous) => {
      if (!previous[target.name]) return previous;
      const next = { ...previous };
      delete next[target.name];
      return next;
    });
  };
  const errorFor = (name: string) => errors[name]
    ? <p className="inquiry-field-error" role="alert">{errors[name]}</p> : null;
  return { onInvalidCapture, onInputCapture, errorFor, clearErrors: () => setErrors({}) };
}
