import { describe, it, expect } from 'vitest';
import {
  getAgeGroup,
  AGE_GROUPS,
  isValidAgeGroup,
  getAgeGroupDobRange,
  getAgeGroupWhereClause,
  type AgeGroup,
} from '../src/lib/ageGroupUtils';

describe('ageGroupUtils', () => {
  describe('getAgeGroup', () => {
    describe('CARIFTA standard (age as of Jan 1)', () => {
      it('should return U13 for athletes under 13 on Jan 1', () => {
        // Born Jan 15, 2012 → age 12 on Jan 1, 2024
        const dob = new Date('2012-01-15');
        const compDate = new Date('2024-06-15');
        expect(getAgeGroup(dob, compDate)).toBe('U13');
      });

      it('should return U15 for athletes 13-14 on Jan 1', () => {
        // Born Jan 15, 2010 → age 14 on Jan 1, 2024
        const dob = new Date('2010-01-15');
        const compDate = new Date('2024-06-15');
        expect(getAgeGroup(dob, compDate)).toBe('U15');
      });

      it('should return U17 for athletes 15-16 on Jan 1', () => {
        // Born Jan 15, 2008 → age 16 on Jan 1, 2024
        const dob = new Date('2008-01-15');
        const compDate = new Date('2024-06-15');
        expect(getAgeGroup(dob, compDate)).toBe('U17');
      });

      it('should return U20 for athletes 17-19 on Jan 1', () => {
        // Born Jan 15, 2005 → age 19 on Jan 1, 2024
        const dob = new Date('2005-01-15');
        const compDate = new Date('2024-06-15');
        expect(getAgeGroup(dob, compDate)).toBe('U20');
      });

      it('should return Open for athletes 20+ on Jan 1', () => {
        // Born Jan 15, 2002 → age 22 on Jan 1, 2024
        const dob = new Date('2002-01-15');
        const compDate = new Date('2024-06-15');
        expect(getAgeGroup(dob, compDate)).toBe('Open');
      });

      it('should use Jan 1 cutoff even for late-year competitions', () => {
        // Born Jan 15, 2007 → age 16 on Jan 1, 2024 (turns 17 on Jan 15)
        // Should be U17 because age is calculated as of Jan 1, not competition date
        const dob = new Date('2007-01-15');
        const compDate = new Date('2024-12-31');
        expect(getAgeGroup(dob, compDate)).toBe('U17');
      });

      it('should use Jan 1 cutoff even for early-year competitions', () => {
        // Born Dec 15, 2006 → age 17 on Jan 1, 2024
        const dob = new Date('2006-12-15');
        const compDate = new Date('2024-01-05');
        expect(getAgeGroup(dob, compDate)).toBe('U20');
      });
    });

    describe('boundary cases', () => {
      it('should handle exact birthday on Jan 1 (U13/U15 boundary)', () => {
        // Born Jan 1, 2011 → turns 13 on Jan 1, 2024
        const dob = new Date('2011-01-01');
        const compDate = new Date('2024-06-15');
        expect(getAgeGroup(dob, compDate)).toBe('U15');
      });

      it('should handle exact birthday on Jan 1 (U15/U17 boundary)', () => {
        // Born Jan 1, 2009 → turns 15 on Jan 1, 2024
        const dob = new Date('2009-01-01');
        const compDate = new Date('2024-06-15');
        expect(getAgeGroup(dob, compDate)).toBe('U17');
      });

      it('should handle exact birthday on Jan 1 (U17/U20 boundary)', () => {
        // Born Jan 1, 2007 → turns 17 on Jan 1, 2024
        const dob = new Date('2007-01-01');
        const compDate = new Date('2024-06-15');
        expect(getAgeGroup(dob, compDate)).toBe('U20');
      });

      it('should handle exact birthday on Jan 1 (U20/Open boundary)', () => {
        // Born Jan 1, 2004 → turns 20 on Jan 1, 2024
        const dob = new Date('2004-01-01');
        const compDate = new Date('2024-06-15');
        expect(getAgeGroup(dob, compDate)).toBe('Open');
      });

      it('should handle one day before Jan 1 birthday', () => {
        // Born Dec 31, 2010 → turns 13 on Dec 31, 2023, age 13 on Jan 1, 2024
        const dob = new Date('2010-12-31');
        const compDate = new Date('2024-06-15');
        expect(getAgeGroup(dob, compDate)).toBe('U15');
      });

      it('should handle one day after Jan 1 birthday', () => {
        // Born Jan 2, 2011 → turns 13 on Jan 2, 2024, age 12 on Jan 1, 2024
        const dob = new Date('2011-01-02');
        const compDate = new Date('2024-06-15');
        expect(getAgeGroup(dob, compDate)).toBe('U13');
      });

      it('should handle leap year DOB (Feb 29)', () => {
        // Born Feb 29, 2008 → age 16 on Jan 1, 2024
        const dob = new Date('2008-02-29');
        const compDate = new Date('2024-06-15');
        expect(getAgeGroup(dob, compDate)).toBe('U17');
      });

      it('should handle leap year DOB in non-leap competition year', () => {
        // Born Feb 29, 2008 → age 14 on Jan 1, 2023 (turns 15 on Feb 28/29)
        const dob = new Date('2008-02-29');
        const compDate = new Date('2023-06-15');
        expect(getAgeGroup(dob, compDate)).toBe('U15');
      });
    });

    describe('null-safety', () => {
      it('should return Open for null DOB', () => {
        const compDate = new Date('2024-06-15');
        expect(getAgeGroup(null, compDate)).toBe('Open');
      });

      it('should return Open for undefined DOB', () => {
        const compDate = new Date('2024-06-15');
        expect(getAgeGroup(undefined, compDate)).toBe('Open');
      });
    });
  });

  describe('AGE_GROUPS', () => {
    it('should contain all expected age groups in order', () => {
      expect(AGE_GROUPS).toEqual(['U13', 'U15', 'U17', 'U20', 'Open']);
    });
  });

  describe('isValidAgeGroup', () => {
    it('should return true for valid age groups', () => {
      expect(isValidAgeGroup('U13')).toBe(true);
      expect(isValidAgeGroup('U15')).toBe(true);
      expect(isValidAgeGroup('U17')).toBe(true);
      expect(isValidAgeGroup('U20')).toBe(true);
      expect(isValidAgeGroup('Open')).toBe(true);
    });

    it('should return false for invalid age groups', () => {
      expect(isValidAgeGroup('Invalid')).toBe(false);
      expect(isValidAgeGroup('U12')).toBe(false);
      expect(isValidAgeGroup('')).toBe(false);
      expect(isValidAgeGroup('u17')).toBe(false); // case sensitive
    });
  });

  describe('getAgeGroupDobRange', () => {
    const compDate = new Date('2024-06-15');

    it('should return null for Open category', () => {
      expect(getAgeGroupDobRange('Open', compDate)).toBeNull();
    });

    it('should return correct DOB range for U13', () => {
      const range = getAgeGroupDobRange('U13', compDate);
      expect(range).not.toBeNull();
      // Athletes who are 0-12 on Jan 1, 2024
      // Born between Jan 2, 2011 (turns 13) and Jan 2, 2024 (turns 0)
      expect(range!.gte).toEqual(new Date(Date.UTC(2011, 0, 2)));
      expect(range!.lt).toEqual(new Date(Date.UTC(2024, 0, 2)));
    });

    it('should return correct DOB range for U15', () => {
      const range = getAgeGroupDobRange('U15', compDate);
      expect(range).not.toBeNull();
      // Athletes who are 13-14 on Jan 1, 2024
      // Born between Jan 2, 2009 (turns 15) and Jan 2, 2011 (turns 13)
      expect(range!.gte).toEqual(new Date(Date.UTC(2009, 0, 2)));
      expect(range!.lt).toEqual(new Date(Date.UTC(2011, 0, 2)));
    });

    it('should return correct DOB range for U17', () => {
      const range = getAgeGroupDobRange('U17', compDate);
      expect(range).not.toBeNull();
      // Athletes who are 15-16 on Jan 1, 2024
      // Born between Jan 2, 2007 (turns 17) and Jan 2, 2009 (turns 15)
      expect(range!.gte).toEqual(new Date(Date.UTC(2007, 0, 2)));
      expect(range!.lt).toEqual(new Date(Date.UTC(2009, 0, 2)));
    });

    it('should return correct DOB range for U20', () => {
      const range = getAgeGroupDobRange('U20', compDate);
      expect(range).not.toBeNull();
      // Athletes who are 17-19 on Jan 1, 2024
      // Born between Jan 2, 2004 (turns 20) and Jan 2, 2007 (turns 17)
      expect(range!.gte).toEqual(new Date(Date.UTC(2004, 0, 2)));
      expect(range!.lt).toEqual(new Date(Date.UTC(2007, 0, 2)));
    });

    it('should work correctly across different competition years', () => {
      const compDate2025 = new Date('2025-08-15');
      const range = getAgeGroupDobRange('U17', compDate2025);
      expect(range).not.toBeNull();
      // Athletes who are 15-16 on Jan 1, 2025
      expect(range!.gte).toEqual(new Date(Date.UTC(2008, 0, 2)));
      expect(range!.lt).toEqual(new Date(Date.UTC(2010, 0, 2)));
    });
  });

  describe('getAgeGroupWhereClause', () => {
    const compDate = new Date('2024-06-15');

    it('should return undefined for Open category', () => {
      expect(getAgeGroupWhereClause('Open', compDate)).toBeUndefined();
    });

    it('should return Prisma where clause for U13', () => {
      const clause = getAgeGroupWhereClause('U13', compDate);
      expect(clause).toEqual({
        gte: new Date(Date.UTC(2011, 0, 2)),
        lt: new Date(Date.UTC(2024, 0, 2)),
      });
    });

    it('should return Prisma where clause for U15', () => {
      const clause = getAgeGroupWhereClause('U15', compDate);
      expect(clause).toEqual({
        gte: new Date(Date.UTC(2009, 0, 2)),
        lt: new Date(Date.UTC(2011, 0, 2)),
      });
    });

    it('should return Prisma where clause for U17', () => {
      const clause = getAgeGroupWhereClause('U17', compDate);
      expect(clause).toEqual({
        gte: new Date(Date.UTC(2007, 0, 2)),
        lt: new Date(Date.UTC(2009, 0, 2)),
      });
    });

    it('should return Prisma where clause for U20', () => {
      const clause = getAgeGroupWhereClause('U20', compDate);
      expect(clause).toEqual({
        gte: new Date(Date.UTC(2004, 0, 2)),
        lt: new Date(Date.UTC(2007, 0, 2)),
      });
    });
  });

  describe('integration: getAgeGroup matches getAgeGroupDobRange', () => {
    const compDate = new Date('2024-06-15');
    const ageGroups: AgeGroup[] = ['U15', 'U17', 'U20']; // Skip U13 to avoid edge case with negative ages

    ageGroups.forEach((ageGroup) => {
      it(`should correctly classify athletes in ${ageGroup} range`, () => {
        const range = getAgeGroupDobRange(ageGroup, compDate);
        if (!range) return;

        // Test DOB at the start of the range (should be included)
        const dobAtStart = new Date(range.gte);
        dobAtStart.setUTCDate(dobAtStart.getUTCDate() + 1); // One day after gte
        expect(getAgeGroup(dobAtStart, compDate)).toBe(ageGroup);

        // Test DOB just before the end of the range (should be included)
        const dobBeforeEnd = new Date(range.lt);
        dobBeforeEnd.setUTCDate(dobBeforeEnd.getUTCDate() - 1); // One day before lt
        expect(getAgeGroup(dobBeforeEnd, compDate)).toBe(ageGroup);

        // Test DOB at the end of the range (should NOT be included - moves to next age group)
        const dobAtEnd = new Date(range.lt);
        expect(getAgeGroup(dobAtEnd, compDate)).not.toBe(ageGroup);
      });
    });

    // Special test for U13 edge cases
    it('should correctly classify athletes in U13 range', () => {
      const range = getAgeGroupDobRange('U13', compDate);
      if (!range) return;

      // Test middle of range (should be U13)
      const dobMiddle = new Date(Date.UTC(2015, 5, 15)); // Born mid-2015, age ~8 on Jan 1, 2024
      expect(getAgeGroup(dobMiddle, compDate)).toBe('U13');

      // Test at start of range (should be included)
      const dobAtStart = new Date(range.gte);
      dobAtStart.setUTCDate(dobAtStart.getUTCDate() + 1);
      expect(getAgeGroup(dobAtStart, compDate)).toBe('U13');
    });
  });
});
