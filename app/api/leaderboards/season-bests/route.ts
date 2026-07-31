import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAgeGroup, isValidAgeGroup, type AgeGroup } from '@/lib/ageGroupUtils';

interface SeasonBestRecord {
  rank: number;
  eventId: string;
  eventName: string;
  athleteId: string;
  athleteName: string;
  result: number;
  resultUnit: string;
  performanceDate: string;
  competitionName?: string;
  ageGroup: AgeGroup;
}

interface SeasonBestsResponse {
  season: number;
  ageGroup?: AgeGroup;
  records: Array<{
    eventId: string;
    eventName: string;
    bestPerformances: SeasonBestRecord[];
  }>;
}

export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    // Get query parameters
    const { searchParams } = new URL(request.url);
    const seasonParam = searchParams.get('season');
    const ageGroupParam = searchParams.get('ageGroup');

    // Validate season parameter
    if (!seasonParam) {
      return NextResponse.json(
        { error: 'season query parameter is required (e.g., 2024)' },
        { status: 400 }
      );
    }

    const season = parseInt(seasonParam, 10);
    if (isNaN(season) || season < 1900 || season > 2100) {
      return NextResponse.json(
        { error: 'season must be a valid year (e.g., 2024)' },
        { status: 400 }
      );
    }

    // Validate ageGroup parameter if provided
    if (ageGroupParam && !isValidAgeGroup(ageGroupParam)) {
      return NextResponse.json(
        { error: `Invalid ageGroup. Must be one of: U13, U15, U17, U20, Open` },
        { status: 400 }
      );
    }

    // Define season boundaries: January 1 - December 31
    const seasonStart = new Date(Date.UTC(season, 0, 1));
    const seasonEnd = new Date(Date.UTC(season, 11, 31, 23, 59, 59, 999));

    // Get all performances in the season
    const performances = await prisma.performance.findMany({
      where: {
        performanceDate: {
          gte: seasonStart,
          lte: seasonEnd,
        },
      },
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

    // Group by event and get the top performances for each event
    const byEvent = new Map<
      string,
      {
        event: typeof filteredPerformances[0]['event'];
        performances: typeof filteredPerformances;
      }
    >();

    for (const perf of filteredPerformances) {
      if (!byEvent.has(perf.eventId)) {
        byEvent.set(perf.eventId, {
          event: perf.event,
          performances: [],
        });
      }
      byEvent.get(perf.eventId)!.performances.push(perf);
    }

    // Format response
    const records = Array.from(byEvent.entries())
      .map(([eventId, { event, performances: eventPerfs }]) => {
        // Sort by result: ascending for times (lower is better), descending for distances
        const sorted = eventPerfs.sort((a, b) => {
          if (event.eventType === 'field') {
            return b.result - a.result; // Descending for field events
          }
          return a.result - b.result; // Ascending for timed events
        });

        // Return top 10 per event (or all if fewer)
        const topPerfs = sorted.slice(0, 10);

        const bestPerformances: SeasonBestRecord[] = topPerfs.map(
          (perf, index) => ({
            rank: index + 1,
            eventId: perf.eventId,
            eventName: perf.event.name,
            athleteId: perf.athleteId,
            athleteName: `${perf.athlete.firstName} ${perf.athlete.lastName}`,
            result: perf.result,
            resultUnit: perf.resultUnit,
            performanceDate: perf.performanceDate.toISOString(),
            competitionName: perf.competitionName ?? undefined,
            ageGroup: perf.calculatedAgeGroup,
          })
        );

        return {
          eventId,
          eventName: event.name,
          bestPerformances,
        };
      })
      .sort((a, b) => a.eventName.localeCompare(b.eventName));

    const response: SeasonBestsResponse = {
      season,
      ...(ageGroupParam && { ageGroup: ageGroupParam as AgeGroup }),
      records,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error fetching season bests:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
