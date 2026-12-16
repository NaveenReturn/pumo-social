import { Request, Response, NextFunction } from 'express';
import { PlatformType } from '@prisma/client';
import { sendSuccess } from '../../utils/response';
import { generateCsv } from '../../utils/csv';
import { generateAnalyticsPdfBuffer } from '../../utils/pdf';
import { enqueueAnalyticsSync } from '../../queues';
import * as service from './analytics.service';

function resolveDateRange(query: Record<string, unknown>): { from: Date; to: Date } {
  const to = typeof query.to === 'string' && query.to ? new Date(query.to) : new Date();
  const from =
    typeof query.from === 'string' && query.from
      ? new Date(query.from)
      : new Date(to.getTime() - 30 * 24 * 60 * 60 * 1000);
  return { from, to };
}

export async function getClientAnalytics(req: Request, res: Response, next: NextFunction) {
  try {
    const { from, to } = resolveDateRange(req.query as Record<string, unknown>);
    const platformType =
      typeof req.query.platformType === 'string'
        ? (req.query.platformType.toUpperCase() as PlatformType)
        : undefined;

    const report = await service.getClientAnalyticsReport({
      clientId: String(req.params.clientId),
      from,
      to,
      platformType,
    });
    sendSuccess(res, report);
  } catch (err) {
    next(err);
  }
}

export async function triggerSync(req: Request, res: Response, next: NextFunction) {
  try {
    const clientId = String(req.params.clientId);
    const daysBack = Number(req.body?.daysBack) || 7;
    const job = await enqueueAnalyticsSync({ clientId, daysBack });
    sendSuccess(res, { jobId: job.id, clientId, daysBack }, 'Analytics sync queued', 202);
  } catch (err) {
    next(err);
  }
}

export async function exportCsv(req: Request, res: Response, next: NextFunction) {
  try {
    const { from, to } = resolveDateRange(req.query as Record<string, unknown>);
    const report = await service.getClientAnalyticsReport({
      clientId: String(req.params.clientId),
      from,
      to,
    });

    const headers = [
      'Platform',
      'Posts Published',
      'Reach',
      'Impressions',
      'Likes',
      'Comments',
      'Shares',
      'Saves',
      'Clicks',
      'Engagement',
      'Unavailable Metrics',
    ];
    const rows = report.platformBreakdown.map((p) => [
      p.platform,
      p.postsPublished,
      p.reach,
      p.impressions,
      p.likes,
      p.comments,
      p.shares,
      p.saves,
      p.clicks,
      p.engagement,
      p.unavailableMetrics.join('; '),
    ]);

    const csv = generateCsv(headers, rows);
    const filename = `analytics-${report.client.clientCode}-${report.range.from}-to-${report.range.to}.csv`;
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.status(200).send(csv);
  } catch (err) {
    next(err);
  }
}

export async function exportPdf(req: Request, res: Response, next: NextFunction) {
  try {
    const { from, to } = resolveDateRange(req.query as Record<string, unknown>);
    const report = await service.getClientAnalyticsReport({
      clientId: String(req.params.clientId),
      from,
      to,
    });

    const buffer = await generateAnalyticsPdfBuffer({
      clientName: report.client.name,
      clientCode: report.client.clientCode,
      dateFrom: report.range.from,
      dateTo: report.range.to,
      generatedAt: new Date().toISOString(),
      summary: report.summary,
      platformBreakdown: report.platformBreakdown,
      unavailableNotes: report.unavailableNotes,
    });

    const filename = `analytics-${report.client.clientCode}-${report.range.from}-to-${report.range.to}.pdf`;
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.status(200).send(buffer);
  } catch (err) {
    next(err);
  }
}
