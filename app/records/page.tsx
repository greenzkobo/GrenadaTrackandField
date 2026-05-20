'use client';

import dynamic from 'next/dynamic';
import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import type { AgeGroup } from '@/components/filters/AgeGroupFilter';

// Dynamically import AgeGroupFilter to avoid server-side issues
const AgeGroupFilter = dynamic(() =>
  import('@/components/filters/AgeGroupFilter').then(mod => ({ default: mod.AgeGroupFilter })),
  { ssr: false }
);

interface Record {
  id: string;
  athleteId: string;
  athleteName: string;
  eventId: string;
  eventName: string;
  result: number;
  resultUnit: string;
  performanceDate: string;
  competitionName?: string;
  ageGroup: AgeGroup;
}

interface RecordsResponse {
  ageGroup?: AgeGroup;
  records: Record[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    pages: number;
  };
}

function RecordsContent() {
  const searchParams = useSearchParams();
  const [data, setData] = useState<RecordsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchRecords = async (ageGroup: AgeGroup) => {
    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams();
      if (ageGroup !== 'Open') {
        params.append('ageGroup', ageGroup);
      }

      const response = await fetch(`/api/records?${params.toString()}`);

      if (!response.ok) {
        throw new Error(`Failed to fetch records: ${response.statusText}`);
      }

      const result: RecordsResponse = await response.json();
      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  // Fetch records on component mount and when age group changes via URL params
  useEffect(() => {
    const param = searchParams.get('ageGroup');
    const current = (param as AgeGroup) || 'Open';
    fetchRecords(current);
  }, [searchParams]);

  const handleAgeGroupChange = (ageGroup: AgeGroup) => {
    fetchRecords(ageGroup);
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-white p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Performance Records</h1>
          <p className="text-neutral-400">
            Browse all recorded athletic performances by age group
          </p>
        </div>

        {/* Age Group Filter */}
        <div className="mb-8">
          <AgeGroupFilter
            onAgeGroupChange={handleAgeGroupChange}
            disabled={loading}
            className="justify-start"
          />
        </div>

        {/* Error State */}
        {error && (
          <div className="bg-red-900 border border-red-700 rounded-lg p-4 mb-8">
            <p className="text-red-100">{error}</p>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="text-center py-16">
            <div className="inline-block">
              <div className="animate-spin rounded-full h-8 w-8 border border-brand-500 border-t-transparent"></div>
            </div>
            <p className="text-neutral-400 mt-4">Loading records...</p>
          </div>
        )}

        {/* Records Table */}
        {!loading && data && (
          <>
            {data.records.length === 0 ? (
              <div className="text-center py-16 bg-neutral-900 rounded-lg border border-neutral-800">
                <p className="text-neutral-400">No records found for this age group.</p>
              </div>
            ) : (
              <>
                <div className="mb-4 text-sm text-neutral-400">
                  Showing {data.records.length} of {data.pagination.total} records
                </div>

                <div className="overflow-x-auto rounded-lg border border-neutral-800">
                  <table className="w-full text-sm">
                    <thead className="bg-neutral-900 border-b border-neutral-800">
                      <tr>
                        <th className="px-4 py-3 text-left font-semibold">Athlete</th>
                        <th className="px-4 py-3 text-left font-semibold">Event</th>
                        <th className="px-4 py-3 text-right font-semibold">Result</th>
                        <th className="px-4 py-3 text-left font-semibold">Competition</th>
                        <th className="px-4 py-3 text-left font-semibold">Date</th>
                        <th className="px-4 py-3 text-left font-semibold">Age Group</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.records.map((record, index) => (
                        <tr
                          key={record.id}
                          className={`border-b border-neutral-800 hover:bg-neutral-900 transition-colors ${
                            index % 2 === 0 ? 'bg-neutral-950' : 'bg-neutral-900/50'
                          }`}
                        >
                          <td className="px-4 py-3 font-medium">{record.athleteName}</td>
                          <td className="px-4 py-3">{record.eventName}</td>
                          <td className="px-4 py-3 text-right">
                            {record.result.toFixed(2)} {record.resultUnit}
                          </td>
                          <td className="px-4 py-3 text-neutral-400">
                            {record.competitionName || '—'}
                          </td>
                          <td className="px-4 py-3 text-neutral-400">
                            {new Date(record.performanceDate).toLocaleDateString()}
                          </td>
                          <td className="px-4 py-3">
                            <span className="inline-block px-2 py-1 rounded bg-brand-900 text-brand-200 text-xs font-semibold">
                              {record.ageGroup}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Pagination Info */}
                <div className="mt-4 text-sm text-neutral-400 text-center">
                  Page {data.pagination.page} of {data.pagination.pages}
                </div>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default function RecordsPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-neutral-950" />}>
      <RecordsContent />
    </Suspense>
  );
}
