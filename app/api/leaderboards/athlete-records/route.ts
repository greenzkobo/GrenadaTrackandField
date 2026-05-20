import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAgeGroup, isValidAgeGroup, type AgeGroup } from '@/lib/ageGroupUtils';

interface AthleteRecord {
  rank: number;
  eventId: string;
  eventName: string;
  result: number;
  resultUnit: string;
  performanceDate: string;
  competitionName?: string;
  ageGroup: AgeGroup;
}

interface AthleteRecordsResponse {
  athleteId: string;
  athleteName: string;
  dateOfBirth: string | null;
  ageGroup?: AgeGroup;
  records: AthleteRecord[];
}

export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    // Get query parameters
    const { searchParams } = new URL(request.url);
    const athleteId = searchParams.get('athleteId');
    const athleteName = searchParams.get('athleteName');
    const ageGroupParam = searchParams.get('ageGroup');

    // Validate input
    if (!athleteId && !athleteName) {
      return NextResponse.json(
        { error: 'Either athleteId or athleteName query parameter is required' },
        { status: 400 }
      );
    }

    if (ageGroupParam && !isValidAgeGroup(ageGroupParam)) {
      return NextResponse.json(
        { error: `Invalid ageGroup. Must be one of: U13, U15, U17, U20, Open` },
        { status: 400 }
      );
    }

    // Find athlete
    let athlete;
    if (athleteId) {
      athlete = await prisma.athlete.findUnique({
        where: { id: athleteId },
      });
    } else {
      // Parse name (assumes "FirstName LastName" format)
      const nameParts = athleteName!.trim().split(/\s+/);
      const firstName = nameParts[0];
      const lastName = nameParts.slice(1).join(' ') || '';

      // Fetch all athletes and do case-insensitive matching in code
      // (SQLite doesn't support case-insensitive string filters like PostgreSQL)
      const allAthletes = await prisma.athlete.findMany();
      athlete = allAthletes.find(a => {
        const firstNameMatch = a.firstName.toLowerCase() === firstName.toLowerCase();
        const lastNameMatch =
          lastName === ''
            ? a.lastName === ''
            : a.lastName.toLowerCase() === lastName.toLowerCase();
        return firstNameMatch && lastNameMatch;
      });
    }

    if (!athlete) {
      return NextResponse.json(
        { error: 'Athlete not found' },
        { status: 404 }
      );
    }

    // Get all performances for this athlete with event data
    const performances = await prisma.performance.findMany({
      where: { athleteId: athlete.id },
      include: {
        event: true,
      },
      orderBy: { performanceDate: 'desc' },
    });

    // Calculate age group for each performance and filter
    const filteredPerformances = performances
      .map(perf => ({
        ...perf,
        calculatedAgeGroup: getAgeGroup(
          athlete.dateOfBirth,
          perf.performanceDate
        ),
      }))
      .filter(perf => {
        if (!ageGroupParam) return true;
        return perf.calculatedAgeGroup === ageGroupParam;
      });

    // Group by event and get the best performance in each event
    const bestByEvent = new Map<string, (typeof filteredPerformances)[0]>();

    for (const perf of filteredPerformances) {
      const existing = bestByEvent.get(perf.eventId);

      if (!existing) {
        bestByEvent.set(perf.eventId, perf);
      } else {
        // Compare results: lower is better for times, higher is better for distances
        const isBetterResult =
          perf.event.eventType === 'field'
            ? perf.result > existing.result // Higher is better for field events
            : perf.result < existing.result; // Lower is better for timed events

        if (isBetterResult) {
          bestByEvent.set(perf.eventId, perf);
        }
      }
    }

    // Sort records by event (alphabetically by name for consistency)
    const sorted = Array.from(bestByEvent.values()).sort((a, b) =>
      a.event.name.localeCompare(b.event.name)
    );

    // Format response
    const records: AthleteRecord[] = sorted.map((perf, index) => ({
      rank: index + 1,
      eventId: perf.eventId,
      eventName: perf.event.name,
      result: perf.result,
      resultUnit: perf.resultUnit,
      performanceDate: perf.performanceDate.toISOString(),
      competitionName: perf.competitionName ?? undefined,
      ageGroup: perf.calculatedAgeGroup,
    }));

    const response: AthleteRecordsResponse = {
      athleteId: athlete.id,
      athleteName: `${athlete.firstName} ${athlete.lastName}`.trim(),
      dateOfBirth: athlete.dateOfBirth ? athlete.dateOfBirth.toISOString() : null,
      ...(ageGroupParam && { ageGroup: ageGroupParam as AgeGroup }),
      records,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error fetching athlete records:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
