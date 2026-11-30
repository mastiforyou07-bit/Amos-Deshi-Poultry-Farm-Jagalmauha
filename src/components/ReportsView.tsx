import React, {useMemo, useState} from 'react';
import {Calendar, FileDown} from 'lucide-react';
import {FarmDataset} from '../types/poultry';
import {
  buildUnifiedTransactions,
  computeFarmSummary,
  filterDatasetByDateRange,
  formatHindiDate,
  formatINR,
  formatNumber,
  getLastMonthRange,
  getThisMonthRange,
  getThisYearRange,
  getTodayISO,
  getYesterdayISO,
} from '../utils/calculations';
import {downloadHindiReportPDF} from '../utils/pdfReport';

interface ReportsViewProps {
  dataset: FarmDataset;
}

type ReportPeriod = 'today' | 'yesterday' | 'this_month' | 'last_month' | 'this_year' | 'custom';

const PERIOD_OPTIONS: Array<{id: ReportPeriod; label: string}> = [
  {id: 'today', label: 'आज का हिसाब'},
  {id: 'yesterday', label: 'कल का हिसाब'},
  {id: 'this_month', label: 'इस महीने का हिसाब'},
  {id: 'last_month', label: 'पिछले महीने का हिसाब'},
  {id: 'this_year', label: 'पूरे साल का हिसाब'},
  {id: 'custom', label: 'तारीख के अनुसार रिपोर्ट'},
];

export const ReportsView: React.FC<ReportsViewProps> = ({dataset}) => {
  const [period, setPeriod] = useState<ReportPeriod>('this_month');
  const [customStart, setCustomStart] = useState(getThisMonthRange().start);
  const [customEnd, setCustomEnd] = useState(getTodayISO());
  const [generatingPdf, setGeneratingPdf] = useState(false);

  const {start, end, periodLabel, dateRangeText} = useMemo(() => {
    const today = getTodayISO();
    const yesterday = getYesterdayISO();

    if (period === 'today') {
      return {
        start: today,
        end: today,
        periodLabel: 'आज का हिसाब',
        dateRangeText: formatHindiDate(today),
      };
    }
    if (period === 'yesterday') {
      return {
        start: yesterday,
        end: yesterday,
        periodLabel: 'कल का हिसाब',
        dateRangeText: formatHindiDate(yesterday),
      };
    }
    if (period === 'this_month') {
      const r = getThisMonthRange();
      return {
        start: r.start,
        end: r.end,
        periodLabel: 'इस महीने का हिसाब',
        dateRangeText: `${formatHindiDate(r.start)} – ${formatHindiDate(r.end)}`,
      };
    }
    if (period === 'last_month') {
      const r = getLastMonthRange();
      return {
        start: r.start,
        end: r.end,
        periodLabel: 'पिछले महीने का हिसाब',
        dateRangeText: `${formatHindiDate(r.start)} – ${formatHindiDate(r.end)}`,
      };
    }
    if (period === 'this_year') {
      const r = getThisYearRange();
      return {
        start: r.start,
        end: r.end,
        periodLabel: 'पूरे साल का हिसाब',
        dateRangeText: `${formatHindiDate(r.start)} – ${formatHindiDate(r.end)}`,
      };
    }
    return {
      start: customStart,
      end: customEnd,
      periodLabel: 'तारीख के अनुसार रिपोर्ट',
      dateRangeText: `${formatHindiDate(customStart)} – ${formatHindiDate(customEnd)}`,
    };
  }, [period, customStart, customEnd]);

  const filteredData = useMemo(
    () => filterDatasetByDateRange(dataset, start, end),
    [dataset, start, end],
  );
  const summary = useMemo(() => computeFarmSummary(filteredData), [filteredData]);
  const transactions = useMemo(() => buildUnifiedTransactions(filteredData), [filteredData]);

  const isProfit = summary.netProfitOrLoss >= 0;

  const handleDownloadPDF = async () => {
    try {
      setGeneratingPdf(true);
      await downloadHindiReportPDF({
        periodLabel,
        dateRangeText,
        summary,
        transactions,
        fileName: `Amos-Deshi-Poultry-Report-${start}-to-${end}.pdf`,
      });
    } finally {
      setGeneratingPdf(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">रिपोर्ट और PDF डाउनलोड</h1>
          <p className="text-sm text-slate-600 mt-0.5">
            अवधि चुनें, पूरा हिसाब देखें और सीधे PDF रिपोर्ट डाउनलोड करें।
          </p>
        </div>

        <button
          type="button"
          onClick={handleDownloadPDF}
          disabled={generatingPdf}
          className="min-h-[48px] px-5 rounded-xl bg-green-800 text-white font-semibold text-sm flex items-center justify-center gap-2 hover:bg-green-900 active:scale-[0.98] transition-all shrink-0 disabled:opacity-60"
        >
          <FileDown className="w-5 h-5" />
          <span>{generatingPdf ? 'PDF बन रही है...' : 'PDF रिपोर्ट डाउनलोड करें'}</span>
        </button>
      </div>

      {/* Period Selector Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
        {PERIOD_OPTIONS.map((opt) => (
          <button
            key={opt.id}
            type="button"
            onClick={() => setPeriod(opt.id)}
            className={`min-h-[46px] px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-colors whitespace-nowrap truncate ${
              period === opt.id
                ? 'bg-green-800 text-white border-green-800'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {/* Custom Date Range Pickers */}
      {period === 'custom' && (
        <div className="p-4 rounded-2xl bg-white border border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              शुरुआती तारीख
            </label>
            <input
              type="date"
              value={customStart}
              onChange={(e) => setCustomStart(e.target.value)}
              className="w-full min-h-[46px] px-3 rounded-xl border border-slate-300 bg-white text-slate-900 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              अंतिम तारीख
            </label>
            <input
              type="date"
              value={customEnd}
              onChange={(e) => setCustomEnd(e.target.value)}
              className="w-full min-h-[46px] px-3 rounded-xl border border-slate-300 bg-white text-slate-900 text-sm"
            />
          </div>
        </div>
      )}

      {/* Selected Period Header Strip */}
      <div className="flex items-center gap-2 text-sm font-medium text-slate-600">
        <Calendar className="w-4 h-4 text-green-800" />
        <span>
          {periodLabel} · {dateRangeText}
        </span>
      </div>

      {/* Profit & Loss Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 p-5 rounded-2xl bg-white border border-slate-200 space-y-4">
          <h2 className="text-base font-bold text-slate-900">कमाई और खर्च का विवरण</h2>
          <div className="divide-y divide-slate-100 text-sm">
            <div className="py-2.5 flex items-center justify-between">
              <span className="text-slate-600">
                चूजा खरीद खर्च ({formatNumber(summary.totalChicksPurchased)} चूजे)
              </span>
              <span className="font-bold text-slate-900 font-num">
                {formatINR(summary.totalChickCost)}
              </span>
            </div>
            <div className="py-2.5 flex items-center justify-between">
              <span className="text-slate-600">
                दाना खरीद खर्च ({formatNumber(summary.totalFeedBags)} बोरी ·{' '}
                {formatNumber(summary.totalFeedKg)} KG)
              </span>
              <span className="font-bold text-slate-900 font-num">
                {formatINR(summary.totalFeedCost)}
              </span>
            </div>
            <div className="py-2.5 flex items-center justify-between">
              <span className="text-slate-600">अन्य खर्च</span>
              <span className="font-bold text-slate-900 font-num">
                {formatINR(summary.totalOtherExpenses)}
              </span>
            </div>
            <div className="py-2.5 flex items-center justify-between font-semibold">
              <span className="text-slate-800">कुल खर्च (Total Expenses)</span>
              <span className="text-red-700 font-num">{formatINR(summary.totalExpenses)}</span>
            </div>
            <div className="py-2.5 flex items-center justify-between font-semibold">
              <span className="text-slate-800">
                मुर्गा बिक्री से कुल कमाई ({formatNumber(summary.totalChickensSold)} मुर्गे ·{' '}
                {formatNumber(summary.totalSoldWeightKg)} KG)
              </span>
              <span className="text-green-800 font-num">
                {formatINR(summary.totalSalesIncome)}
              </span>
            </div>
          </div>
        </div>

        <div
          className={`p-5 rounded-2xl border flex flex-col justify-between ${
            isProfit ? 'bg-emerald-50 border-emerald-200' : 'bg-red-50 border-red-200'
          }`}
        >
          <div>
            <div className="text-sm font-semibold text-slate-700">
              {isProfit ? 'शुद्ध मुनाफा (Net Profit)' : 'कुल नुकसान (Net Loss)'}
            </div>
            <div
              className={`mt-2 text-3xl font-bold font-num ${
                isProfit ? 'text-green-800' : 'text-red-700'
              }`}
            >
              {formatINR(summary.netProfitOrLoss)}
            </div>
            <p className="mt-2 text-xs text-slate-600">
              सूत्र: कुल बिक्री − कुल खर्च
            </p>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-200/70 space-y-1.5 text-xs text-slate-700">
            <div className="flex justify-between">
              <span>इस अवधि में खरीदे चूजे:</span>
              <span className="font-bold font-num">{formatNumber(summary.totalChicksPurchased)}</span>
            </div>
            <div className="flex justify-between">
              <span>इस अवधि में बिके मुर्गे:</span>
              <span className="font-bold font-num">{formatNumber(summary.totalChickensSold)}</span>
            </div>
            <div className="flex justify-between">
              <span>इस अवधि में मरे मुर्गे:</span>
              <span className="font-bold font-num">{formatNumber(summary.totalDeadChickens)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Period Transactions Table */}
      <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100">
          <h2 className="text-base font-bold text-slate-900">
            इस अवधि के लेन-देन ({transactions.length})
          </h2>
        </div>

        {transactions.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            चुनी गई अवधि में कोई लेन-देन दर्ज नहीं है।
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {transactions.map((tx) => (
              <div
                key={tx.id}
                className="px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-slate-50/70"
              >
                <div className="min-w-0">
                  <div className="text-sm font-bold text-slate-900 truncate">
                    {tx.title} · <span className="font-medium text-slate-700">{tx.partyName}</span>
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5 truncate">
                    {formatHindiDate(tx.date)} · {tx.detailText}
                  </div>
                </div>
                <div
                  className={`text-sm font-bold font-num shrink-0 ${
                    tx.amount === 0
                      ? 'text-slate-600'
                      : tx.isIncome
                        ? 'text-green-800'
                        : 'text-red-700'
                  }`}
                >
                  {tx.amount === 0
                    ? 'स्टॉक'
                    : `${tx.isIncome ? '+' : '-'}${formatINR(tx.amount)}`}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
