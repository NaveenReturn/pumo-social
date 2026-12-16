import PDFDocument from 'pdfkit';

export interface AnalyticsPdfReportData {
  clientName: string;
  clientCode: string;
  dateFrom: string;
  dateTo: string;
  generatedAt: string;
  summary: {
    postsPublished: number | null;
    reach: number | null;
    impressions: number | null;
    likes: number | null;
    comments: number | null;
    engagement: number | null;
  };
  platformBreakdown: Array<{
    platform: string;
    postsPublished: number | null;
    reach: number | null;
    impressions: number | null;
    likes: number | null;
    comments: number | null;
    engagement: number | null;
    unavailableMetrics: string[];
  }>;
  unavailableNotes: string[];
}

function fmtMetric(val: number | null): string {
  return val === null || val === undefined ? 'Unavailable' : val.toLocaleString('en-US');
}

export function generateAnalyticsPdfBuffer(report: AnalyticsPdfReportData): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 48, size: 'A4' });
    const chunks: Buffer[] = [];

    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    // Header
    doc.fontSize(20).fillColor('#111827').text('Client Social Media Analytics Report');
    doc.moveDown(0.3);
    doc
      .fontSize(11)
      .fillColor('#4B5563')
      .text(`Client: ${report.clientName} (${report.clientCode})`)
      .text(`Reporting Period: ${report.dateFrom} to ${report.dateTo}`)
      .text(`Generated At: ${report.generatedAt}`);

    doc.moveDown(1);
    doc.strokeColor('#E5E7EB').moveTo(48, doc.y).lineTo(547, doc.y).stroke();
    doc.moveDown(1);

    // Summary Section
    doc.fontSize(14).fillColor('#111827').text('Executive Summary');
    doc.moveDown(0.5);
    doc.fontSize(11).fillColor('#1F2937');
    doc.text(`Total Posts Published: ${fmtMetric(report.summary.postsPublished)}`);
    doc.text(`Total Reach: ${fmtMetric(report.summary.reach)}`);
    doc.text(`Total Impressions: ${fmtMetric(report.summary.impressions)}`);
    doc.text(`Total Likes: ${fmtMetric(report.summary.likes)}`);
    doc.text(`Total Comments: ${fmtMetric(report.summary.comments)}`);
    doc.text(`Total Engagement: ${fmtMetric(report.summary.engagement)}`);

    doc.moveDown(1);

    // Platform Breakdown
    doc.fontSize(14).fillColor('#111827').text('Platform-wise Performance');
    doc.moveDown(0.5);

    if (report.platformBreakdown.length === 0) {
      doc.fontSize(11).fillColor('#6B7280').text('No synced analytics data available for the selected range.');
    } else {
      for (const item of report.platformBreakdown) {
        doc.fontSize(12).fillColor('#111827').text(item.platform);
        doc
          .fontSize(10)
          .fillColor('#374151')
          .text(
            `  Posts: ${fmtMetric(item.postsPublished)} | Reach: ${fmtMetric(item.reach)} | Impressions: ${fmtMetric(item.impressions)} | Likes: ${fmtMetric(item.likes)} | Comments: ${fmtMetric(item.comments)} | Engagement: ${fmtMetric(item.engagement)}`
          );
        if (item.unavailableMetrics.length > 0) {
          doc
            .fontSize(9)
            .fillColor('#92400E')
            .text(`  Unavailable from platform API: ${item.unavailableMetrics.join(', ')}`);
        }
        doc.moveDown(0.5);
      }
    }

    if (report.unavailableNotes.length > 0) {
      doc.moveDown(0.8);
      doc.fontSize(12).fillColor('#111827').text('Data Availability Notice');
      doc.moveDown(0.3);
      doc.fontSize(9).fillColor('#4B5563');
      for (const note of report.unavailableNotes) {
        doc.text(`• ${note}`);
      }
    }

    doc.end();
  });
}
