import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAgeGroup, isValidAgeGroup, type AgeGroup } from '@/lib/ageGroupUtils';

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

export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    // Get query parameters
    const { searchParams } = new URL(request.url);
    const ageGroupParam = searchParams.get('ageGroup');
    const page = Math.max(1, parseInt(searchParams.get('page') || '1'));
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') || '20')));

    // Validate ageGroup parameter if provided
    if (ageGroupParam && !isValidAgeGroup(ageGroupParam)) {
      return NextResponse.json(
        { error: `Invalid ageGroup. Must be one of: U13, U15, U17, U20, Open` },
        { status: 400 }
      );
    }

    // Get all performances with related athlete and event data
    const performances = await prisma.performance.findMany({
      include: {
        athlete: true,
        event: true,
      },
      orderBy: { performanceDate: 'desc' },
    });

    // Calculate age group for each performance and filter
    const filteredPerformances = performances
      .map(perf => ({
        ...perf,
        calculatedAgeGroup: getAgeGroup(
          perf.athlete.dateOfBirth,
          perf.performanceDate
        ),
      }))
      .filter(perf => {
        if (!ageGroupParam) return true;
        return perf.calculatedAgeGroup === ageGroupParam;
      });

    // Get total count before pagination
    const total = filteredPerformances.length;
    const offset = (page - 1) * limit;
    const pages = Math.ceil(total / limit);

    // Apply pagination
    const paginatedPerformances = filteredPerformances.slice(offset, offset + limit);

    // Format response
    const records: Record[] = paginatedPerformances.map(perf => ({
      id: perf.id,
      athleteId: perf.athleteId,
      athleteName: `${perf.athlete.firstName} ${perf.athlete.lastName}`.trim(),
      eventId: perf.eventId,
      eventName: perf.event.name,
      result: perf.result,
      resultUnit: perf.resultUnit,
      performanceDate: perf.performanceDate.toISOString(),
      competitionName: perf.competitionName ?? undefined,
      ageGroup: perf.calculatedAgeGroup,
    }));

    const response: RecordsResponse = {
      ...(ageGroupParam && { ageGroup: ageGroupParam as AgeGroup }),
      records,
      pagination: {
        total,
        page,
        limit,
        pages,
      },
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error fetching records:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
