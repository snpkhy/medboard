export const EMPLOYER_DIRECTORY_READER = Symbol('EmployerDirectoryReader');

export interface EmployerDirectoryReader {
  /** Map of employerId → company name, for the ids that have a profile. */
  getCompanyNames(employerIds: string[]): Promise<Map<string, string>>;
}
