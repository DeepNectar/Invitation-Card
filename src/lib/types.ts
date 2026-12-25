export type Role = "guest" | "admin";
export type RsvpStatus = "confirmed" | "declined" | "pending";

export interface InvitationContent {
  couple: { first: string; second: string };
  date: string;
  dateLabel: string;
  city: string;
  rsvpBy: string;
  maxGuests: number;
  hero: { image: string; imageAlt: string; videoUrl?: string; line: string };
  story: { when: string; title: string; body: string; image: string; alt: string }[];
  venue: { name: string; address: string; description: string; image: string; alt: string; mapQuery: string };
  dressCode: { title: string; body: string; palette: string[] };
  schedule: { time: string; title: string; detail: string }[];
  meals: string[];
  gallery: { src: string; alt: string; ratio: string }[];
}

export interface Rsvp {
  id: string;
  user_id: string | null;
  name: string;
  email: string | null;
  status: RsvpStatus;
  guests: number;
  meal: string | null;
  message: string | null;
  updated_at: string;
}

/** none = signed out or not invited; visitor = view-only with a code. */
export type Access = "none" | "visitor" | "member" | "admin";

export interface Viewer {
  access: Access;
  userId: string | null;
  email: string | null;
  name: string | null;
  invitationId: string | null;
}
