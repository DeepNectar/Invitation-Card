import type { Rsvp } from "./types";

const row = (n: number, name: string, status: Rsvp["status"], guests: number, meal: string | null, message: string | null): Rsvp => ({
  id: `demo-${n}`,
  user_id: null,
  name,
  email: `${name.split(" ")[0].toLowerCase()}@example.com`,
  status,
  guests,
  meal,
  message,
  updated_at: `2026-12-${String(10 + n).padStart(2, "0")}T10:00:00Z`,
});

export const demoRsvps: Rsvp[] = [
  row(1, "Amara Okafor", "confirmed", 2, "Lake fish", "We would not miss it for anything."),
  row(2, "Julian Moreau", "confirmed", 1, "Beef fillet", null),
  row(3, "Priya Raman", "confirmed", 3, "Garden vegetarian", "Saving you both a dance."),
  row(4, "Theo Lindqvist", "declined", 0, null, "Sending all our love from Stockholm."),
  row(5, "Sofia Bianchi", "pending", 1, null, null),
  row(6, "Omar Haddad", "confirmed", 2, "Vegan", "Mabrouk!"),
  row(7, "Hana Sato", "pending", 2, null, null),
];
