import { PlatformType, Prisma } from '@prisma/client';
import { prisma } from '../../config/prisma';
import { NotFoundError } from '../../utils/errors';

/**
 * Sums nullable numeric values ONLY if at least one non-null value exists.
 * Never coerces unavailable (null) metrics into 0.
 */
function sumNullable(values: Array<number | null | undefined>): number | null {
  const present = values.filter((v): v is number => typeof v === 'number');
  if (present.length === 0) return null;
  return present.reduce((acc, n) => acc + n, 0);
}

export async function getClientAnalyticsReport(params: {
  clientId: string;
  from: Date;
  to: Date;
  platformType?: PlatformType;
}) {
  const client = await prisma.client.findUnique({
    where: { id: params.clientId },
    select: { id: true, clientCode: true, name: true, timezone: true },
  });
  if (!client) throw new NotFoundError('Client not found');

  const where: Prisma.AnalyticsWhereInput = {
    clientId: params.clientId,
    metricDate: { gte: params.from, lte: params.to },
    ...(params.platformType ? { platformType: params.platformType } : {}),
  };

  const [rows, publishedDestinationsCount] = await Promise.all([
    prisma.analytics.findMany({
      where,
      orderBy: { metricDate: 'asc' },
      include: {
        socialAccount: { select: { id: true, accountName: true, platformType: true } },
      },
    }),
    prisma.postDestination.count({
      where: {
        post: { clientId: params.clientId },
        status: 'PUBLISHED',
        publishedAt: { gte: params.from, lte: params.to },
        ...(params.platformType ? { platformType: params.platformType } : {}),
      },
    }),
  ]);

  const summary = {
    postsPublished: publishedDestinationsCount,
    reach: sumNullable(rows.map((r) => r.reach)),
    impressions: sumNullable(rows.map((r) => r.impressions)),
    likes: sumNullable(rows.map((r) => r.likes)),
    comments: sumNullable(rows.map((r) => r.comments)),
    shares: sumNullable(rows.map((r) => r.shares)),
    saves: sumNullable(rows.map((r) => r.saves)),
    clicks: sumNullable(rows.map((r) => r.clicks)),
    engagement: sumNullable(rows.map((r) => r.engagement)),
  };

  // Platform-wise breakdown
  const byPlatformMap = new Map<PlatformType, typeof rows>();
  for (const row of rows) {
    const arr = byPlatformMap.get(row.platformType) || [];
    arr.push(row);
    byPlatformMap.set(row.platformType, arr);
  }

  const platformBreakdown = Array.from(byPlatformMap.entries()).map(([platform, pRows]) => {
    const unavailableSet = new Set<string>();
    for (const r of pRows) {
      if (Array.isArray(r.unavailableMetrics)) {
        for (const m of r.unavailableMetrics) unavailableSet.add(String(m));
      }
    }
    return {
      platform,
      postsPublished: sumNullable(pRows.map((r) => r.postsPublished)),
      reach: sumNullable(pRows.map((r) => r.reach)),
      impressions: sumNullable(pRows.map((r) => r.impressions)),
      likes: sumNullable(pRows.map((r) => r.likes)),
      comments: sumNullable(pRows.map((r) => r.comments)),
      shares: sumNullable(pRows.map((r) => r.shares)),
      saves: sumNullable(pRows.map((r) => r.saves)),
      clicks: sumNullable(pRows.map((r) => r.clicks)),
      engagement: sumNullable(pRows.map((r) => r.engagement)),
      unavailableMetrics: Array.from(unavailableSet),
    };
  });

  // Date-wise trend
  const byDateMap = new Map<string, typeof rows>();
  for (const row of rows) {
    const key = row.metricDate.toISOString().slice(0, 10);
    const arr = byDateMap.get(key) || [];
    arr.push(row);
    byDateMap.set(key, arr);
  }

  const dateWise = Array.from(byDateMap.entries()).map(([date, dRows]) => ({
    date,
    postsPublished: sumNullable(dRows.map((r) => r.postsPublished)),
    reach: sumNullable(dRows.map((r) => r.reach)),
    impressions: sumNullable(dRows.map((r) => r.impressions)),
    likes: sumNullable(dRows.map((r) => r.likes)),
    comments: sumNullable(dRows.map((r) => r.comments)),
    engagement: sumNullable(dRows.map((r) => r.engagement)),
  }));

  const unavailableSummaryFields = Object.entries(summary)
    .filter(([, value]) => value === null)
    .map(([key]) => key);

  return {
    client,
    range: {
      from: params.from.toISOString().slice(0, 10),
      to: params.to.toISOString().slice(0, 10),
    },
    summary,
    unavailableSummaryFields,
    platformBreakdown,
    dateWise,
    recordsSynced: rows.length,
    unavailableNotes:
      unavailableSummaryFields.length > 0
        ? [
            `Metrics marked null/Unavailable (${unavailableSummaryFields.join(', ')}) were not returned by the connected platform APIs or have not been synced for this period. Unavailable metrics are never assumed to be zero.`,
          ]
        : [],
  };
}
