/**
 * Shared work vocabulary: both `jobs` (what a posting offers) and `users`
 * (what a doctor is looking for) speak in these terms, so they live in the
 * shared kernel rather than in one context that the other would have to reach
 * into. Plain enums — no framework imports belong in the domain layer.
 */
export enum EmploymentType {
  FULL_TIME = 'FULL_TIME',
  PART_TIME = 'PART_TIME',
  CONTRACT = 'CONTRACT',
  LOCUM = 'LOCUM',
  INTERNSHIP = 'INTERNSHIP',
}
