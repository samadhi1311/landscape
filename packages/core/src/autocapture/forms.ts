import type { EventProperties } from "../types.js";

export function startForms(
  emit: (name: string, properties: EventProperties) => void,
): () => void {
  const onSubmit = (event: Event): void => {
    const form =
      event.target instanceof HTMLFormElement
        ? event.target
        : event.target instanceof Element
          ? event.target.closest("form")
          : null;
    if (!form) return;

    const fieldNames: string[] = [];
    for (const el of Array.from(form.elements)) {
      const named = el as HTMLInputElement;
      if (named.name) fieldNames.push(named.name);
    }

    const properties: EventProperties = { fieldNames };
    if (form.id) properties.formId = form.id;
    if (form.getAttribute("name")) properties.formName = form.getAttribute("name") ?? "";
    const action = form.getAttribute("action");
    if (action) properties.action = action;
    emit("$form_submit", properties);
  };

  document.addEventListener("submit", onSubmit, true);
  return () => document.removeEventListener("submit", onSubmit, true);
}
