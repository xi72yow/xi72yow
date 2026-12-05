const MARKUP = Symbol("markup");

const ENTITIES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

export const escape = (value) => String(value).replace(/[&<>"']/g, (char) => ENTITIES[char]);

export const raw = (markup) => ({ [MARKUP]: String(markup) });

export function render(value) {
  if (value == null || value === false) return "";
  if (Array.isArray(value)) return value.map(render).join("");
  if (typeof value === "object" && MARKUP in value) return value[MARKUP];
  return escape(value);
}

export const html = (strings, ...values) =>
  raw(strings.reduce((markup, string, i) => markup + string + (i < values.length ? render(values[i]) : ""), ""));
