/**
 * Age group computation utility for Grenada Track
 *
 * Implements CARIFTA-standard age group calculation:
 * - Age is computed as of January 1st of the competition year
 * - Null/undefined DOB defaults to 'Open'
 */

export type AgeGroup = 'U13' | 'U15' | 'U17' | 'U20' | 'Open';

/**
 * Calculate the age group based on date of birth and competition date.
 * Uses CARIFTA standard: age is computed as of January 1st of the competition year.
 *
 * @param dateOfBirth - Athlete's date of birth (null/undefined returns 'Open')
 * @param competitionDate - Date of the competition
 * @returns The age group (U13, U15, U17, U20, or Open)
 *
 * @example
 * // Athlete born Jan 15, 2007, competing Dec 15, 2024
 * // Age as of Jan 1, 2024 = 16 (birthday not yet reached)
 * getAgeGroup(new Date('2007-01-15'), new Date('2024-12-15')) // 'U17'
 */
export function getAgeGroup(
  dateOfBirth: Date | null | undefined,
  competitionDate: Date
): AgeGroup {
  // Null-safety: return 'Open' for missing DOB
  if (!dateOfBirth) {
    return 'Open';
  }

  const dob = new Date(dateOfBirth);
  const compDate = new Date(competitionDate);

  // CARIFTA standard: use January 1st of the competition year as cutoff
  // Use UTC to avoid timezone issues
  const cutoffYear = compDate.getUTCFullYear();
  const cutoffDate = new Date(Date.UTC(cutoffYear, 0, 1));

  // Calculate age as of January 1st of competition year
  let age = cutoffDate.getUTCFullYear() - dob.getUTCFullYear();
  const monthDiff = cutoffDate.getUTCMonth() - dob.getUTCMonth();

  if (
    monthDiff < 0 ||
    (monthDiff === 0 && cutoffDate.getUTCDate() < dob.getUTCDate())
  ) {
    age--;
  }

  // Determine age group based on CARIFTA categories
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

/**
 * Get the date of birth range for a given age group and competition date.
 * Used for Prisma queries to filter athletes by age group.
 *
 * @param ageGroup - The age group to filter by
 * @param competitionDate - The competition date
 * @returns Object with gte (greater than or equal) and lt (less than) DOB bounds
 *
 * @example
 * // Get U17 athletes for a 2024 competition
 * const dobRange = getAgeGroupDobRange('U17', new Date('2024-06-15'));
 * // Returns: { gte: Date('2007-01-02'), lt: Date('2009-01-02') }
 * // (Athletes who turn 15-16 on Jan 1, 2024)
 */
export function getAgeGroupDobRange(
  ageGroup: AgeGroup,
  competitionDate: Date
): { gte: Date; lt: Date } | null {
  if (ageGroup === 'Open') {
    // Open category includes everyone, no DOB filter needed
    return null;
  }

  const compDate = new Date(competitionDate);
  const cutoffYear = compDate.getFullYear();

  let minAge: number;
  let maxAge: number;

  switch (ageGroup) {
    case 'U13':
      minAge = 0;
      maxAge = 12;
      break;
    case 'U15':
      minAge = 13;
      maxAge = 14;
      break;
    case 'U17':
      minAge = 15;
      maxAge = 16;
      break;
    case 'U20':
      minAge = 17;
      maxAge = 19;
      break;
    default:
      return null;
  }

  // Calculate DOB range
  // An athlete is in the age group if their age on Jan 1 of competition year
  // is between minAge and maxAge (inclusive)
  //
  // For age X on Jan 1 of year Y:
  // - Born after Jan 1, (Y - X - 1) → too young (age X-1)
  // - Born on/before Jan 1, (Y - X) → age X
  // - Born on/before Jan 1, (Y - X - 1) → age X+1
  //
  // So for age group [minAge, maxAge]:
  // - DOB >= Jan 2, (cutoffYear - maxAge - 1) (turns maxAge+1 on Jan 1)
  // - DOB < Jan 2, (cutoffYear - minAge) (turns minAge on Jan 1)

  // Use UTC dates to avoid timezone issues
  const gte = new Date(Date.UTC(cutoffYear - maxAge - 1, 0, 2)); // Jan 2 of birth year
  const lt = new Date(Date.UTC(cutoffYear - minAge, 0, 2)); // Jan 2 of birth year

  return { gte, lt };
}

/**
 * Build a Prisma where clause for filtering athletes by age group.
 *
 * @param ageGroup - The age group to filter by
 * @param competitionDate - The competition date
 * @returns Prisma where clause for dateOfBirth field, or undefined for 'Open'
 *
 * @example
 * import { prisma } from '@/lib/prisma';
 *
 * const ageGroupFilter = getAgeGroupWhereClause('U17', new Date('2024-06-15'));
 * const athletes = await prisma.athlete.findMany({
 *   where: {
 *     dateOfBirth: ageGroupFilter,
 *     // ... other filters
 *   }
 * });
 */
export function getAgeGroupWhereClause(
  ageGroup: AgeGroup,
  competitionDate: Date
) {
  const dobRange = getAgeGroupDobRange(ageGroup, competitionDate);

  if (!dobRange) {
    // Open category - no filter needed
    return undefined;
  }

  return {
    gte: dobRange.gte,
    lt: dobRange.lt,
  };
}
