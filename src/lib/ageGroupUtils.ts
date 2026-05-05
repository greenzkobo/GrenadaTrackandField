/**
 * Age group computation utility for Grenada Track
 *
 * Determines which age group an athlete competed in based on
 * their date of birth and the date of the competition.
 */

type AgeGroup = 'U13' | 'U15' | 'U17' | 'U20' | 'Open';

/**
 * Calculate the age group based on date of birth and performance date
 * @param dateOfBirth - Athlete's date of birth
 * @param performanceDate - Date of the performance/competition
 * @returns The age group (U13, U15, U17, U20, or Open)
 */
export function getAgeGroup(
  dateOfBirth: Date,
  performanceDate: Date
): AgeGroup {
  const dob = new Date(dateOfBirth);
  const perfDate = new Date(performanceDate);

  // Calculate age as of the performance date
  let age = perfDate.getFullYear() - dob.getFullYear();
  const monthDiff = perfDate.getMonth() - dob.getMonth();

  if (
    monthDiff < 0 ||
    (monthDiff === 0 && perfDate.getDate() < dob.getDate())
  ) {
    age--;
  }

  // Determine age group
  if (age < 13) {
    return 'U13';
  } else if (age < 15) {
    return 'U15';
  } else if (age < 17) {
    return 'U17';
  } else if (age < 20) {
    return 'U20';
  } else {
    return 'Open';
  }
}

/**
 * Get all age groups in order
 */
export const AGE_GROUPS: AgeGroup[] = ['U13', 'U15', 'U17', 'U20', 'Open'];

/**
 * Check if a valid age group
 */
export function isValidAgeGroup(value: string): value is AgeGroup {
  return AGE_GROUPS.includes(value as AgeGroup);
}
