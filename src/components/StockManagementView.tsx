import React from 'react';
import {Edit3, Plus, Skull, Trash2} from 'lucide-react';
import {
  DeadChicken,
  EntryFormType,
  FarmSummary,
  RecordType,
  UnifiedTransaction,
} from '../types/poultry';
import {formatHindiDate, formatNumber} from '../utils/calculations';
import {ChickIcon, RoosterIcon} from './PoultryIcons';

interface StockManagementViewProps {
  summary: FarmSummary;
  deadChickens: DeadChicken[];
  onOpenForm: (type: EntryFormType) => void;
  onEditMortality: (tx: UnifiedTransaction) => void;
  onDeleteMortality: (tx: UnifiedTransaction) => void;
}

export const StockManagementView: React.FC<StockManagementViewProps> = ({
  summary,
  deadChickens,
  onOpenForm,
  onEditMortality,
  onDeleteMortality,
}) => {
  const survivalRate =
    summary.totalChicksPurchased > 0
      ? (
          ((summary.totalChicksPurchased - summary.totalDeadChickens) /
            summary.totalChicksPurchased) *
          100
        ).toFixed(1)
      : '0.0';

  const sortedDead = [...deadChickens].sort((a, b) => b.date.localeCompare(a.date));

  const toUnified = (r: DeadChicken): UnifiedTransaction => ({
    id: r.id,
    type: RecordType.DEAD_CHICKEN,
    date: r.date,
    createdAt: r.createdAt,
    title: 'मरे हुए मुर्गे',
    partyName: r.reason || 'स्टॉक हानि दर्ज',
    detailText: `${formatNumber(r.quantity)} मुर्गे मरे`,
    amount: 0,
    isIncome: false,
    raw: r,
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">मुर्गा स्टॉक प्रबंधन</h1>
          <p className="text-sm text-slate-600 mt-0.5">
            बचे हुए मुर्गे = खरीदे गए चूजे − बिके हुए मुर्गे − मरे हुए मुर्गे
          </p>
        </div>
        <button
          type="button"
          onClick={() => onOpenForm('mortality')}
          className="min-h-[48px] px-5 rounded-xl bg-red-700 text-white font-semibold text-sm flex items-center justify-center gap-2 hover:bg-red-800 active:scale-[0.98] transition-all shrink-0"
        >
          <Skull className="w-4 h-4" />
          <span>मरे हुए मुर्गे दर्ज करें</span>
        </button>
      </div>

      {/* Stock Overview Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>खरीदे गए चूजे</span>
            <ChickIcon className="w-4 h-4 text-green-700" />
          </div>
          <div className="mt-2 text-2xl sm:text-3xl font-bold text-slate-900 font-num">
            {formatNumber(summary.totalChicksPurchased)}
          </div>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>बिके हुए मुर्गे</span>
            <RoosterIcon className="w-4 h-4 text-green-700" />
          </div>
          <div className="mt-2 text-2xl sm:text-3xl font-bold text-slate-900 font-num">
            {formatNumber(summary.totalChickensSold)}
          </div>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>मरे हुए मुर्गे</span>
            <Skull className="w-4 h-4 text-red-700" />
          </div>
          <div className="mt-2 text-2xl sm:text-3xl font-bold text-red-700 font-num">
            {formatNumber(summary.totalDeadChickens)}
          </div>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl bg-green-800 text-white border border-green-900">
          <div className="flex items-center justify-between text-xs font-medium text-green-100">
            <span>वर्तमान बचे मुर्गे</span>
            <RoosterIcon className="w-4 h-4 text-green-100" />
          </div>
          <div className="mt-2 text-2xl sm:text-3xl font-bold font-num">
            {formatNumber(summary.remainingChickens)}
          </div>
          <div className="mt-1 text-xs text-green-100 font-num">
            जीवित दर: {survivalRate}%
          </div>
        </div>
      </div>

      {/* Formula Bar */}
      <div className="p-4 rounded-2xl bg-white border border-slate-200 flex flex-wrap items-center justify-between gap-3 text-sm">
        <span className="font-semibold text-slate-700">स्टॉक गणना सूत्र:</span>
        <div className="font-num text-slate-900 font-semibold">
          {formatNumber(summary.totalChicksPurchased)} (खरीदे) −{' '}
          {formatNumber(summary.totalChickensSold)} (बिके) −{' '}
          {formatNumber(summary.totalDeadChickens)} (मरे) ={' '}
          <span className="text-green-800 font-bold">
            {formatNumber(summary.remainingChickens)} बचे मुर्गे
          </span>
        </div>
      </div>

      {/* Mortality Log List */}
      <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900">
            मरे हुए मुर्गों का रिकॉर्ड ({sortedDead.length})
          </h2>
          <button
            type="button"
            onClick={() => onOpenForm('mortality')}
            className="min-h-[40px] px-3 rounded-xl bg-slate-100 text-slate-800 font-semibold text-xs flex items-center gap-1 hover:bg-slate-200"
          >
            <Plus className="w-4 h-4" />
            <span>जोड़ें</span>
          </button>
        </div>

        {sortedDead.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            अभी तक मरे हुए मुर्गों की कोई प्रविष्टि दर्ज नहीं की गई है।
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {sortedDead.map((item) => {
              const unified = toUnified(item);
              return (
                <div
                  key={item.id}
                  className="px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-slate-50/70"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-slate-900 font-num">
                      {formatNumber(item.quantity)} मुर्गे मरे
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5 truncate">
                      {formatHindiDate(item.date)} · {item.reason || 'कोई कारण नहीं लिखा गया'}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => onEditMortality(unified)}
                      className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-600 hover:text-green-800 hover:bg-green-50"
                      aria-label="संपादित करें"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteMortality(unified)}
                      className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-600 hover:text-red-700 hover:bg-red-50"
                      aria-label="हटाएं"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
