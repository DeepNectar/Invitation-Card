/**
 * EDIT ME. All names, copy and photos for the invitation live here.
 *
 * Demo mode renders this file directly. With Supabase connected, the site reads
 * the database instead: run `npm run seed:sql` after editing, then run
 * supabase/seed.sql again.
 *
 * Import this from server code only. A client import would ship the private
 * invitation to every visitor.
 */
import type { InvitationContent } from "../lib/types";

export const photo = (id: string, w = 1600) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&q=75&w=${w}`;

export const invitationContent: InvitationContent = {
  couple: { first: "Layla", second: "Adrian" },
  date: "2027-04-17T16:00:00+02:00",
  dateLabel: "Saturday, the seventeenth of April 2027",
  city: "Lake Como, Italy",
  rsvpBy: "1 March 2027",
  maxGuests: 4,
  hero: {
    image: photo("1532712938310-34cb3982ef74", 2400),
    imageAlt: "A bride and groom walking across a hillside",
    videoUrl: "", // optional .mp4; the image is used as its poster
    line: "request the pleasure of your company",
  },
  story: [
    { when: "Autumn 2019", title: "A borrowed umbrella", body: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. A sudden downpour, one umbrella between two strangers, and a walk that went twelve streets too far.", image: photo("1520854221256-17451cc331bf", 1200), alt: "Two people holding hands" },
    { when: "Summer 2021", title: "The first long summer", body: "Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ferries at dusk, peaches from the market, and no plan to go home.", image: photo("1537633552985-df8429e8048b", 1200), alt: "A couple standing on the shore" },
    { when: "Winter 2023", title: "Keys to one door", body: "Ut enim ad minim veniam, quis nostrud exercitation. A small flat, a very large table, and Sunday dinners that never ended on time.", image: photo("1629687465588-894090aea629", 1200), alt: "A woman in a white dress beside a man in a black suit" },
    { when: "Spring 2026", title: "The question", body: "Duis aute irure dolor in reprehenderit in voluptate velit. A quiet terrace above the water, a ring kept secret for a month, and one very quick yes.", image: photo("1533091090875-1ff4acc497dd", 1200), alt: "Two hands wearing rings" },
  ],
  venue: {
    name: "Villa Serafina",
    address: "Via del Lago 12, 22016 Tremezzina, Como",
    description: "A terraced garden above the water. Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor.",
    image: photo("1670529776180-60e4132ab90c", 1600),
    alt: "A white floral archway over a path lined with gold chairs",
    mapQuery: "Tremezzina, Lake Como",
  },
  dressCode: {
    title: "Black tie",
    body: "Floor-length gowns and dinner jackets. The ceremony is on grass, so block heels will serve you well.",
    palette: ["#0F1B2D", "#3B4A3A", "#7A2E3A", "#D4AF37", "#F5E6C8"],
  },
  schedule: [
    { time: "15:30", title: "Arrival", detail: "Welcome drinks on the lower terrace" },
    { time: "16:00", title: "Ceremony", detail: "In the garden, facing the lake" },
    { time: "17:00", title: "Aperitivo", detail: "Strings, spritz and small plates" },
    { time: "19:30", title: "Dinner", detail: "Four courses in the loggia" },
    { time: "22:00", title: "Dancing", detail: "Until the last boat at 02:00" },
  ],
  meals: ["Lake fish", "Beef fillet", "Garden vegetarian", "Vegan"],
  gallery: [
    { src: photo("1469371670807-013ccf25f16a"), alt: "White and pink aisle flowers", ratio: "4 / 5" },
    { src: photo("1591604466107-ec97de577aff"), alt: "A man in a grey suit with a bride", ratio: "3 / 2" },
    { src: photo("1591604442449-ecc9943efabf"), alt: "A bride holding her bouquet", ratio: "2 / 3" },
    { src: photo("1494955870715-979ca4f13bf0"), alt: "A couple standing in the aisle", ratio: "1 / 1" },
    { src: photo("1622023115060-8ba23e0d0e1c"), alt: "A couple kissing under blue lights", ratio: "3 / 4" },
    { src: photo("1783579084824-8eebb7a7f116"), alt: "A couple walking through a floral archway", ratio: "4 / 5" },
    { src: photo("1460978812857-470ed1c77af0"), alt: "Black and white portrait of a couple", ratio: "3 / 2" },
    { src: photo("1735052712464-9d24b69be5f5"), alt: "A couple on a woodland path", ratio: "2 / 3" },
    { src: photo("1617724975854-70b5d0cedb0a"), alt: "A couple walking on the beach", ratio: "1 / 1" },
  ],
};

/** Public: shown on the login screen to anyone. Keep private details out. */
export const gateContent = {
  image: photo("1620315472787-52921e5f88a0", 1800),
  imageAlt: "A groom kissing his bride",
  quote: "Whatever our souls are made of, his and mine are the same.",
  attribution: "Emily Brontë, Wuthering Heights",
};
