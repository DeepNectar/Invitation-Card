import type { Rsvp } from "./types";

/** Guests type these values, so neutralise spreadsheet formulas before quoting. */
function cell(value: unknown) {
  let text = String(value ?? "");
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}

export function toCsv(rows: Rsvp[]) {
  const header = ["Name", "Email", "Status", "Guests", "Meal", "Message", "Updated"];
  const body = rows.map((r) =>
    [r.name, r.email, r.status, r.status === "confirmed" ? r.guests : 0, r.meal, r.message, r.updated_at]
      .map(cell)
      .join(","),
  );
  return [header.map(cell).join(","), ...body].join("\r\n");
}
