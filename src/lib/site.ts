/** The marketing landing page at "/". Off by default; set LANDING_PAGE=on (Vercel env var) to publish it. */
export const LANDING_PAGE_ON = process.env.LANDING_PAGE === "on";

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://petfrankie.com").replace(/\/$/, "");

export const SITE = {
  name: "Frankie",
  title: "Frankie: the earnings tracker for pet sitters, dog walkers and cat sitters",
  description:
    "Frankie tracks every pet sitting, dog sitting, cat sitting and dog walking booking across Rover, Wag and private clients, and shows what you keep after platform fees and taxes. Join the waitlist.",
  keywords: [
    "pet sitting",
    "pet sitter",
    "pet sitters",
    "dog sitting",
    "dog sitter",
    "cat sitting",
    "cat sitter",
    "dog walking",
    "dog walker",
    "pet care",
    "pet care business",
    "pet sitting business",
    "pet sitting app",
    "pet sitter income tracker",
    "pet sitting earnings",
    "dog boarding",
    "house sitting",
    "drop-in visits",
  ],
};

export const NAV = [
  { href: "/#features", label: "Features" },
  { href: "/#how-it-works", label: "How it works" },
  { href: "/#faq", label: "FAQ" },
];

export const FAQS: { q: string; a: string }[] = [
  {
    q: "What is Frankie?",
    a: "Frankie is an earnings tracker built for pet sitters. Log your dog sitting, cat sitting, dog walking, boarding and drop-in visits in one place and see what you actually keep after platform fees, plus how much to set aside for taxes.",
  },
  {
    q: "Who is Frankie for?",
    a: "Independent pet sitters, dog walkers and cat sitters, whether you book through Rover, Wag, your own private clients or a mix of all three. If you've ever tried to add up a month of pet care income from different apps, Frankie is for you.",
  },
  {
    q: "Does Frankie connect to my Rover or Wag account?",
    a: "No. You add bookings yourself, which takes seconds because your rates and fees fill in automatically, or you import a spreadsheet or CSV of past bookings. Frankie isn't affiliated with Rover or Wag and never asks for your login to either.",
  },
  {
    q: "How does Frankie work out what I keep?",
    a: "For each booking Frankie takes the service price, subtracts the platform fee you set for that platform (for example 20% on Rover, 40% on Wag, nothing for private clients) and shows your net profit. It also suggests how much to set aside for taxes. That figure is an estimate, not tax advice.",
  },
  {
    q: "Is my clients' information private?",
    a: "Yes. You sign in with Google, and your clients, pets and bookings are only visible to your account. You can export everything or delete your account and data at any time.",
  },
  {
    q: "Can I use Frankie on my phone?",
    a: "Yes. Frankie works in your phone's browser, so you can log a walk or a drop-in visit between appointments. The layout is built for small screens, not shrunk down from desktop.",
  },
  {
    q: "How much will Frankie cost?",
    a: "Pricing isn't set yet. Everyone on the waitlist will hear about it first, before anything changes.",
  },
  {
    q: "When can I start using Frankie?",
    a: "We're opening Frankie to pet sitters from the waitlist in small groups so we can listen closely to feedback. Join the waitlist and we'll email you when your spot opens.",
  },
];
