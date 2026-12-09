// Fill these in before publishing. They appear on the Privacy Policy and Terms pages.
export const LEGAL = {
  /** The person or company that runs Frankie, e.g. "Jane Doe" or "Frankie LLC". */
  operator: "TODO: legal name",
  /** Where people send privacy and account requests. */
  contactEmail: "TODO: contact email",
  /** US state whose laws govern the Terms, e.g. "California". */
  governingState: "TODO: state",
  lastUpdated: "December 10, 2026",
};

export const legalReady = !Object.values(LEGAL).some((v) => v.startsWith("TODO"));
