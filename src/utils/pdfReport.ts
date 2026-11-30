import {jsPDF} from 'jspdf';
import {FarmSummary, UnifiedTransaction} from '../types/poultry';
import {formatHindiDate, formatINR, formatNumber} from './calculations';

interface ReportPDFOptions {
  periodLabel: string;
  dateRangeText: string;
  summary: FarmSummary;
  transactions: UnifiedTransaction[];
  fileName: string;
}

const PAGE_W = 1240;
const PAGE_H = 1754;
const MARGIN = 72;
const CONTENT_W = PAGE_W - MARGIN * 2;
const FONT_STACK = '"Noto Sans Devanagari", "Plus Jakarta Sans", sans-serif';

function createPageCanvas(): {canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D} {
  const canvas = document.createElement('canvas');
  canvas.width = PAGE_W;
  canvas.height = PAGE_H;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas context unavailable');
  }
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, PAGE_W, PAGE_H);
  return {canvas, ctx};
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  fill: string,
  stroke?: string,
) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

function drawTruncatedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  align: CanvasTextAlign = 'left',
) {
  ctx.textAlign = align;
  let output = text;
  if (ctx.measureText(output).width > maxWidth) {
    while (output.length > 1 && ctx.measureText(`${output}…`).width > maxWidth) {
      output = output.slice(0, -1);
    }
    output = `${output}…`;
  }
  ctx.fillText(output, x, y);
}

export async function downloadHindiReportPDF(options: ReportPDFOptions): Promise<void> {
  if (typeof document !== 'undefined' && 'fonts' in document) {
    await document.fonts.ready;
  }

  const pages: HTMLCanvasElement[] = [];
  let current = createPageCanvas();
  pages.push(current.canvas);
  let {ctx} = current;
  let y = MARGIN;

  // Header Banner
  drawRoundedRect(ctx, MARGIN, y, CONTENT_W, 132, 16, '#166534');
  ctx.fillStyle = '#ffffff';
  ctx.font = `700 34px ${FONT_STACK}`;
  ctx.textAlign = 'left';
  ctx.fillText('Amos Deshi Poultry Farms', MARGIN + 32, y + 54);

  ctx.fillStyle = '#dcfce7';
  ctx.font = `500 22px ${FONT_STACK}`;
  ctx.fillText(`वित्तीय एवं स्टॉक रिपोर्ट — ${options.periodLabel}`, MARGIN + 32, y + 96);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffffff';
  ctx.font = `500 20px ${FONT_STACK}`;
  ctx.fillText(options.dateRangeText, MARGIN + CONTENT_W - 32, y + 96);

  y += 164;

  // Financial Summary Section Title
  ctx.textAlign = 'left';
  ctx.fillStyle = '#0f172a';
  ctx.font = `700 26px ${FONT_STACK}`;
  ctx.fillText('लाभ-हानि एवं खर्च सारांश', MARGIN, y);
  y += 22;

  const boxW = (CONTENT_W - 24) / 2;
  const boxH = 96;

  const financialCards = [
    {
      label: 'चूजा खरीद खर्च',
      value: formatINR(options.summary.totalChickCost),
      sub: `${formatNumber(options.summary.totalChicksPurchased)} चूजे`,
      bg: '#f8fafc',
      border: '#e2e8f0',
      valColor: '#0f172a',
    },
    {
      label: 'दाना खरीद खर्च',
      value: formatINR(options.summary.totalFeedCost),
      sub: `${formatNumber(options.summary.totalFeedBags)} बोरी (${formatNumber(options.summary.totalFeedKg)} KG)`,
      bg: '#f8fafc',
      border: '#e2e8f0',
      valColor: '#0f172a',
    },
    {
      label: 'अन्य खर्च',
      value: formatINR(options.summary.totalOtherExpenses),
      sub: `कुल खर्च: ${formatINR(options.summary.totalExpenses)}`,
      bg: '#f8fafc',
      border: '#e2e8f0',
      valColor: '#0f172a',
    },
    {
      label: 'मुर्गा बिक्री से कुल कमाई',
      value: formatINR(options.summary.totalSalesIncome),
      sub: `${formatNumber(options.summary.totalChickensSold)} मुर्गे (${formatNumber(options.summary.totalSoldWeightKg)} KG)`,
      bg: '#f0fdf4',
      border: '#bbf7d0',
      valColor: '#166534',
    },
  ];

  financialCards.forEach((card, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const cx = MARGIN + col * (boxW + 24);
    const cy = y + row * (boxH + 16);
    drawRoundedRect(ctx, cx, cy, boxW, boxH, 12, card.bg, card.border);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#475569';
    ctx.font = `500 18px ${FONT_STACK}`;
    ctx.fillText(card.label, cx + 20, cy + 32);

    ctx.fillStyle = card.valColor;
    ctx.font = `700 26px ${FONT_STACK}`;
    ctx.fillText(card.value, cx + 20, cy + 66);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#64748b';
    ctx.font = `500 16px ${FONT_STACK}`;
    ctx.fillText(card.sub, cx + boxW - 20, cy + 66);
  });

  y += boxH * 2 + 32;

  // Net Profit / Loss Banner
  const isProfit = options.summary.netProfitOrLoss >= 0;
  drawRoundedRect(
    ctx,
    MARGIN,
    y,
    CONTENT_W,
    92,
    14,
    isProfit ? '#ecfdf5' : '#fef2f2',
    isProfit ? '#86efac' : '#fecaca',
  );
  ctx.textAlign = 'left';
  ctx.fillStyle = isProfit ? '#14532d' : '#991b1b';
  ctx.font = `700 24px ${FONT_STACK}`;
  ctx.fillText(
    isProfit ? 'शुद्ध मुनाफा (Net Profit)' : 'कुल नुकसान (Net Loss)',
    MARGIN + 24,
    y + 42,
  );
  ctx.fillStyle = '#475569';
  ctx.font = `500 17px ${FONT_STACK}`;
  ctx.fillText(
    `कुल बिक्री (${formatINR(options.summary.totalSalesIncome)}) − कुल खर्च (${formatINR(options.summary.totalExpenses)})`,
    MARGIN + 24,
    y + 72,
  );

  ctx.textAlign = 'right';
  ctx.fillStyle = isProfit ? '#15803d' : '#dc2626';
  ctx.font = `700 32px ${FONT_STACK}`;
  ctx.fillText(formatINR(options.summary.netProfitOrLoss), MARGIN + CONTENT_W - 24, y + 58);

  y += 126;

  // Stock Summary Strip
  ctx.textAlign = 'left';
  ctx.fillStyle = '#0f172a';
  ctx.font = `700 24px ${FONT_STACK}`;
  ctx.fillText('मुर्गा स्टॉक स्थिति (इस अवधि में)', MARGIN, y);
  y += 20;

  const stockW = (CONTENT_W - 36) / 4;
  const stockCards = [
    {label: 'खरीदे गए चूजे', value: formatNumber(options.summary.totalChicksPurchased)},
    {label: 'बिके हुए मुर्गे', value: formatNumber(options.summary.totalChickensSold)},
    {label: 'मरे हुए मुर्गे', value: formatNumber(options.summary.totalDeadChickens)},
    {label: 'अवधि का शेष अंतर', value: formatNumber(options.summary.remainingChickens)},
  ];

  stockCards.forEach((sc, idx) => {
    const sx = MARGIN + idx * (stockW + 12);
    drawRoundedRect(ctx, sx, y, stockW, 84, 12, '#f8fafc', '#e2e8f0');
    ctx.textAlign = 'left';
    ctx.fillStyle = '#475569';
    ctx.font = `500 17px ${FONT_STACK}`;
    ctx.fillText(sc.label, sx + 16, y + 32);
    ctx.fillStyle = '#0f172a';
    ctx.font = `700 26px ${FONT_STACK}`;
    ctx.fillText(sc.value, sx + 16, y + 66);
  });

  y += 122;

  // Transactions Table
  const drawTableHeader = () => {
    ctx.textAlign = 'left';
    ctx.fillStyle = '#0f172a';
    ctx.font = `700 24px ${FONT_STACK}`;
    ctx.fillText(`लेन-देन विवरण (${options.transactions.length})`, MARGIN, y);
    y += 18;

    drawRoundedRect(ctx, MARGIN, y, CONTENT_W, 48, 8, '#166534');
    ctx.fillStyle = '#ffffff';
    ctx.font = `600 18px ${FONT_STACK}`;
    ctx.textAlign = 'left';
    ctx.fillText('तारीख', MARGIN + 16, y + 31);
    ctx.fillText('प्रकार', MARGIN + 190, y + 31);
    ctx.fillText('व्यक्ति / विवरण', MARGIN + 380, y + 31);
    ctx.textAlign = 'right';
    ctx.fillText('राशि', MARGIN + CONTENT_W - 16, y + 31);
    y += 56;
  };

  drawTableHeader();

  if (options.transactions.length === 0) {
    drawRoundedRect(ctx, MARGIN, y, CONTENT_W, 74, 10, '#f8fafc', '#e2e8f0');
    ctx.textAlign = 'center';
    ctx.fillStyle = '#64748b';
    ctx.font = `500 20px ${FONT_STACK}`;
    ctx.fillText('इस अवधि में कोई लेन-देन दर्ज नहीं है।', MARGIN + CONTENT_W / 2, y + 45);
  } else {
    options.transactions.forEach((tx, index) => {
      if (y > PAGE_H - MARGIN - 90) {
        current = createPageCanvas();
        pages.push(current.canvas);
        ctx = current.canvas.getContext('2d')!;
        y = MARGIN;
        drawTableHeader();
      }

      const rowBg = index % 2 === 0 ? '#ffffff' : '#f8fafc';
      drawRoundedRect(ctx, MARGIN, y, CONTENT_W, 64, 6, rowBg, '#e2e8f0');

      ctx.textAlign = 'left';
      ctx.fillStyle = '#334155';
      ctx.font = `500 17px ${FONT_STACK}`;
      drawTruncatedText(ctx, formatHindiDate(tx.date), MARGIN + 16, y + 38, 160);

      ctx.fillStyle = '#0f172a';
      ctx.font = `600 18px ${FONT_STACK}`;
      drawTruncatedText(ctx, tx.title, MARGIN + 190, y + 38, 175);

      ctx.fillStyle = '#334155';
      ctx.font = `500 17px ${FONT_STACK}`;
      drawTruncatedText(
        ctx,
        `${tx.partyName} — ${tx.detailText}`,
        MARGIN + 380,
        y + 38,
        CONTENT_W - 550,
      );

      ctx.textAlign = 'right';
      ctx.fillStyle = tx.amount === 0 ? '#64748b' : tx.isIncome ? '#15803d' : '#b91c1c';
      ctx.font = `700 19px ${FONT_STACK}`;
      const amountLabel =
        tx.amount === 0 ? '-' : `${tx.isIncome ? '+' : '-'}${formatINR(tx.amount)}`;
      ctx.fillText(amountLabel, MARGIN + CONTENT_W - 16, y + 38);

      y += 70;
    });
  }

  // Page Footers
  pages.forEach((pageCanvas, idx) => {
    const pCtx = pageCanvas.getContext('2d')!;
    pCtx.fillStyle = '#94a3b8';
    pCtx.font = `500 16px ${FONT_STACK}`;
    pCtx.textAlign = 'left';
    pCtx.fillText('Amos Deshi Poultry Farms · ऑफ़लाइन रिपोर्ट', MARGIN, PAGE_H - 36);
    pCtx.textAlign = 'right';
    pCtx.fillText(`पृष्ठ ${idx + 1} / ${pages.length}`, PAGE_W - MARGIN, PAGE_H - 36);
  });

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  pages.forEach((pageCanvas, idx) => {
    if (idx > 0) pdf.addPage();
    const imgData = pageCanvas.toDataURL('image/png');
    pdf.addImage(imgData, 'PNG', 0, 0, 210, 297);
  });

  pdf.save(options.fileName);
}
