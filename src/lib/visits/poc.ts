// Rules for renaming a trip's primary contact (POC). A contact is a lead, and leads are
// keyed by phone number, so one lead can be the contact on several trips.

import { formatDate } from "./time";

/** Same name ignoring case and extra spaces ("anshul " = "Anshul"). */
export function sameName(a: string | null | undefined, b: string | null | undefined): boolean {
  const clean = (s: string | null | undefined) => (s ?? "").trim().replace(/\s+/g, " ").toLowerCase();
  return clean(a) === clean(b);
}

/**
 * Why a typed name can't be saved: the phone number already belongs to a differently named
 * contact who is on other trips, and renaming them here would rename them there too.
 */
export function sharedContactMessage(input: {
  phone: string;
  savedName: string;
  otherTrips: { visit_date: string | null; visit_type: string }[];
  totalOther: number;
}): string {
  const first = input.otherTrips[0];
  const where = first ? ` (${formatDate(first.visit_date)}, ${first.visit_type}${input.totalOther > 1 ? `, and ${input.totalOther - 1} more` : ""})` : "";
  const trips = input.totalOther === 1 ? "1 other trip" : `${input.totalOther} other trips`;
  return (
    `${input.phone} is already saved as “${input.savedName}”, the contact on ${trips}${where}. ` +
    `For a different person, enter their own phone number. To rename ${input.savedName} on every trip, edit them in Leads.`
  );
}
