'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

export type AgeGroup = 'U13' | 'U15' | 'U17' | 'U20' | 'Open';

interface AgeGroupFilterProps {
  /**
   * Callback fired when age group selection changes.
   * Receives the selected age group and should trigger data refetch.
   */
  onAgeGroupChange?: (ageGroup: AgeGroup) => void;

  /**
   * Whether the filter is disabled (e.g., while loading data).
   */
  disabled?: boolean;

  /**
   * CSS class for additional styling.
   */
  className?: string;
}

const AGE_GROUPS: AgeGroup[] = ['U13', 'U15', 'U17', 'U20', 'Open'];

/**
 * AgeGroupFilter — Reusable age group filter component
 *
 * Displays age group options as buttons and manages state via URL query params.
 * Integrates with Next.js router to persist selection across navigation.
 *
 * Usage:
 * ```tsx
 * <AgeGroupFilter
 *   onAgeGroupChange={(group) => invalidateQueries(['leaderboard', group])}
 * />
 * ```
 */
export function AgeGroupFilter({
  onAgeGroupChange,
  disabled = false,
  className = '',
}: AgeGroupFilterProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [selectedAgeGroup, setSelectedAgeGroup] = useState<AgeGroup>(() => {
    const param = searchParams.get('ageGroup');
    return (param as AgeGroup) || 'Open';
  });

  // Sync URL params with internal state
  useEffect(() => {
    const param = searchParams.get('ageGroup');
    const current = (param as AgeGroup) || 'Open';

    if (current !== selectedAgeGroup) {
      setSelectedAgeGroup(current);
    }
  }, [searchParams, selectedAgeGroup]);

  const handleAgeGroupSelect = (ageGroup: AgeGroup) => {
    setSelectedAgeGroup(ageGroup);

    // Update URL search params
    const params = new URLSearchParams(searchParams);
    if (ageGroup === 'Open') {
      params.delete('ageGroup');
    } else {
      params.set('ageGroup', ageGroup);
    }

    const newPath = `${window.location.pathname}?${params.toString()}`;
    router.push(newPath);

    // Trigger callback for data refetch
    onAgeGroupChange?.(ageGroup);
  };

  return (
    <div className={`flex gap-2 flex-wrap ${className}`}>
      {AGE_GROUPS.map((ageGroup) => (
        <button
          key={ageGroup}
          onClick={() => handleAgeGroupSelect(ageGroup)}
          disabled={disabled}
          aria-label={`Filter by age group: ${ageGroup}`}
          aria-pressed={selectedAgeGroup === ageGroup}
          className={`
            px-4 py-2 rounded font-medium transition-colors
            ${
              selectedAgeGroup === ageGroup
                ? 'bg-brand-500 text-white'
                : 'bg-neutral-900 text-neutral-300 border border-neutral-700 hover:bg-neutral-800'
            }
            ${disabled ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'}
          `}
        >
          {ageGroup}
        </button>
      ))}
    </div>
  );
}
