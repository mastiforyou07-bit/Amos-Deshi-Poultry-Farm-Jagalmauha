import React from 'react';
import {
  ArrowDownRight,
  ArrowUpRight,
  ChevronRight,
  IndianRupee,
  Plus,
  Receipt,
  Skull,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import {
  AppTab,
  EntryFormType,
  FarmSummary,
  UnifiedTransaction,
} from '../types/poultry';
import {formatHindiDate, formatINR, formatNumber} from '../utils/calculations';
import {ChickIcon, FeedBagIcon, RoosterIcon} from './PoultryIcons';

interface DashboardViewProps {
  summary: FarmSummary;
  recentTransactions: UnifiedTransaction[];
  onOpenForm: (type: EntryFormType) => void;
  onNavigateTab: (tab: AppTab) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  summary,
  recentTransactions,
  onOpenForm,
  onNavigateTab,
}) => {
  const isProfit = summary.netProfitOrLoss >= 0;

  return (
    <div className="space-y-6">
      {/* Hero Financial & Stock Focal Anchor */}
      <section className="rounded-2xl bg-green-800 text-white p-5 sm:p-7 border border-green-900">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-green-100 text-sm font-medium">
              {isProfit ? (
                <TrendingUp className="w-4 h-4 text-green-200" />
              ) : (
                <TrendingDown className="w-4 h-4 text-red-200" />
              )}
              <span>
                {isProfit ? 'कुल शुद्ध मुनाफा (Net Profit)' : 'कुल नुकसान (Net Loss)'}
              </span>
            </div>
            <div className="text-3xl sm:text-4xl font-bold font-num tracking-tight">
              {formatINR(summary.netProfitOrLoss)}
            </div>
            <p className="text-sm text-green-100">
              कुल कमाई {formatINR(summary.totalSalesIncome)} · कुल खर्च{' '}
              {formatINR(summary.totalExpenses)}
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4 pt-4 lg:pt-0 border-t lg:border-t-0 lg:border-l border-green-700/70 lg:pl-6">
            <div>
              <div className="text-xs text-green-200 font-medium">वर्तमान में बचे मुर्गे</div>
              <div className="text-2xl font-bold font-num mt-1">
                {formatNumber(summary.remainingChickens)}
              </div>
            </div>
            <div>
              <div className="text-xs text-green-200 font-medium">कुल खरीदे गए चूजे</div>
              <div className="text-2xl font-bold font-num mt-1">
                {formatNumber(summary.totalChicksPurchased)}
              </div>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <div className="text-xs text-green-200 font-medium">कुल बिके हुए मुर्गे</div>
              <div className="text-2xl font-bold font-num mt-1">
                {formatNumber(summary.totalChickensSold)}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Large Action Buttons */}
      <section aria-labelledby="quick-actions-heading">
        <div className="flex items-center justify-between mb-3">
          <h2 id="quick-actions-heading" className="text-base sm:text-lg font-bold text-slate-900">
            नया हिसाब दर्ज करें
          </h2>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          <button
            type="button"
            onClick={() => onOpenForm('chick')}
            className="min-h-[84px] flex flex-col items-start justify-between p-4 rounded-2xl bg-white border border-slate-200 hover:border-green-700 hover:bg-green-50/40 active:scale-[0.98] transition-all text-left"
          >
            <div className="w-10 h-10 rounded-xl bg-green-100 text-green-800 flex items-center justify-center">
              <ChickIcon className="w-5 h-5" />
            </div>
            <div className="mt-3 flex items-center justify-between w-full">
              <span className="text-sm font-bold text-slate-900">चूजा खरीद</span>
              <Plus className="w-4 h-4 text-green-800 shrink-0" />
            </div>
          </button>

          <button
            type="button"
            onClick={() => onOpenForm('feed')}
            className="min-h-[84px] flex flex-col items-start justify-between p-4 rounded-2xl bg-white border border-slate-200 hover:border-green-700 hover:bg-green-50/40 active:scale-[0.98] transition-all text-left"
          >
            <div className="w-10 h-10 rounded-xl bg-green-100 text-green-800 flex items-center justify-center">
              <FeedBagIcon className="w-5 h-5" />
            </div>
            <div className="mt-3 flex items-center justify-between w-full">
              <span className="text-sm font-bold text-slate-900">दाना खरीद</span>
              <Plus className="w-4 h-4 text-green-800 shrink-0" />
            </div>
          </button>

          <button
            type="button"
            onClick={() => onOpenForm('sale')}
            className="min-h-[84px] flex flex-col items-start justify-between p-4 rounded-2xl bg-green-800 text-white hover:bg-green-900 active:scale-[0.98] transition-all text-left"
          >
            <div className="w-10 h-10 rounded-xl bg-white/15 text-white flex items-center justify-center">
              <RoosterIcon className="w-5 h-5" />
            </div>
            <div className="mt-3 flex items-center justify-between w-full">
              <span className="text-sm font-bold">मुर्गा बिक्री</span>
              <Plus className="w-4 h-4 text-green-100 shrink-0" />
            </div>
          </button>

          <button
            type="button"
            onClick={() => onOpenForm('expense')}
            className="min-h-[84px] flex flex-col items-start justify-between p-4 rounded-2xl bg-white border border-slate-200 hover:border-green-700 hover:bg-green-50/40 active:scale-[0.98] transition-all text-left"
          >
            <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center">
              <Receipt className="w-5 h-5" />
            </div>
            <div className="mt-3 flex items-center justify-between w-full">
              <span className="text-sm font-bold text-slate-900">अन्य खर्च</span>
              <Plus className="w-4 h-4 text-green-800 shrink-0" />
            </div>
          </button>

          <button
            type="button"
            onClick={() => onOpenForm('mortality')}
            className="col-span-2 sm:col-span-1 min-h-[84px] flex flex-col items-start justify-between p-4 rounded-2xl bg-white border border-slate-200 hover:border-red-400 hover:bg-red-50/40 active:scale-[0.98] transition-all text-left"
          >
            <div className="w-10 h-10 rounded-xl bg-red-50 text-red-700 flex items-center justify-center">
              <Skull className="w-5 h-5" />
            </div>
            <div className="mt-3 flex items-center justify-between w-full">
              <span className="text-sm font-bold text-slate-900">मरे मुर्गे दर्ज</span>
              <Plus className="w-4 h-4 text-red-700 shrink-0" />
            </div>
          </button>
        </div>
      </section>

      {/* Complete 8-Card Financial & Stock Breakdown */}
      <section aria-labelledby="summary-grid-heading">
        <div className="flex items-center justify-between mb-3">
          <h2 id="summary-grid-heading" className="text-base sm:text-lg font-bold text-slate-900">
            फार्म का पूरा विवरण
          </h2>
          <button
            type="button"
            onClick={() => onNavigateTab('reports')}
            className="min-h-[40px] px-2 flex items-center gap-1 text-sm font-semibold text-green-800 hover:underline whitespace-nowrap"
          >
            <span>रिपोर्ट देखें</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
          {/* 1. कुल खरीदे गए चूजे */}
          <div className="p-4 rounded-2xl bg-white border border-slate-200">
            <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
              <span>कुल खरीदे गए चूजे</span>
              <ChickIcon className="w-4 h-4 text-green-700" />
            </div>
            <div className="mt-2 text-2xl font-bold text-slate-900 font-num">
              {formatNumber(summary.totalChicksPurchased)}
            </div>
            <div className="mt-1 text-xs text-slate-500">सभी बैच मिलाकर</div>
          </div>

          {/* 2. कुल बिके हुए मुर्गे */}
          <div className="p-4 rounded-2xl bg-white border border-slate-200">
            <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
              <span>कुल बिके हुए मुर्गे</span>
              <RoosterIcon className="w-4 h-4 text-green-700" />
            </div>
            <div className="mt-2 text-2xl font-bold text-slate-900 font-num">
              {formatNumber(summary.totalChickensSold)}
            </div>
            <div className="mt-1 text-xs text-slate-500 font-num">
              कुल वजन: {formatNumber(summary.totalSoldWeightKg)} KG
            </div>
          </div>

          {/* 3. वर्तमान में बचे हुए मुर्गे */}
          <div className="p-4 rounded-2xl bg-white border border-slate-200">
            <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
              <span>वर्तमान में बचे हुए मुर्गे</span>
              <RoosterIcon className="w-4 h-4 text-green-800" />
            </div>
            <div className="mt-2 text-2xl font-bold text-green-800 font-num">
              {formatNumber(summary.remainingChickens)}
            </div>
            <div className="mt-1 text-xs text-slate-500 font-num">
              मरे हुए: {formatNumber(summary.totalDeadChickens)}
            </div>
          </div>

          {/* 4. चूजा खरीदने का कुल खर्च */}
          <div className="p-4 rounded-2xl bg-white border border-slate-200">
            <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
              <span>चूजा खरीदने का कुल खर्च</span>
              <ArrowDownRight className="w-4 h-4 text-slate-500" />
            </div>
            <div className="mt-2 text-2xl font-bold text-slate-900 font-num">
              {formatINR(summary.totalChickCost)}
            </div>
            <div className="mt-1 text-xs text-slate-500">चूजा खरीद लागत</div>
          </div>

          {/* 5. दाना खरीदने का कुल खर्च */}
          <div className="p-4 rounded-2xl bg-white border border-slate-200">
            <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
              <span>दाना खरीदने का कुल खर्च</span>
              <FeedBagIcon className="w-4 h-4 text-slate-500" />
            </div>
            <div className="mt-2 text-2xl font-bold text-slate-900 font-num">
              {formatINR(summary.totalFeedCost)}
            </div>
            <div className="mt-1 text-xs text-slate-500 font-num">
              {formatNumber(summary.totalFeedBags)} बोरी · {formatNumber(summary.totalFeedKg)} KG
            </div>
          </div>

          {/* 6. अन्य खर्च */}
          <div className="p-4 rounded-2xl bg-white border border-slate-200">
            <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
              <span>अन्य खर्च</span>
              <Receipt className="w-4 h-4 text-slate-500" />
            </div>
            <div className="mt-2 text-2xl font-bold text-slate-900 font-num">
              {formatINR(summary.totalOtherExpenses)}
            </div>
            <div className="mt-1 text-xs text-slate-500">दवाई, बिजली, मजदूरी आदि</div>
          </div>

          {/* 7. मुर्गा बेचने से कुल कमाई */}
          <div className="p-4 rounded-2xl bg-white border border-slate-200">
            <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
              <span>मुर्गा बेचने से कुल कमाई</span>
              <ArrowUpRight className="w-4 h-4 text-green-700" />
            </div>
            <div className="mt-2 text-2xl font-bold text-green-800 font-num">
              {formatINR(summary.totalSalesIncome)}
            </div>
            <div className="mt-1 text-xs text-slate-500">कुल बिक्री आय</div>
          </div>

          {/* 8. कुल मुनाफा या नुकसान */}
          <div
            className={`p-4 rounded-2xl border ${
              isProfit ? 'bg-emerald-50/70 border-emerald-200' : 'bg-red-50/70 border-red-200'
            }`}
          >
            <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
              <span>कुल मुनाफा या नुकसान</span>
              <IndianRupee
                className={`w-4 h-4 ${isProfit ? 'text-green-800' : 'text-red-700'}`}
              />
            </div>
            <div
              className={`mt-2 text-2xl font-bold font-num ${
                isProfit ? 'text-green-800' : 'text-red-700'
              }`}
            >
              {formatINR(summary.netProfitOrLoss)}
            </div>
            <div className="mt-1 text-xs font-medium text-slate-600">
              {isProfit ? 'फार्म मुनाफे में है' : 'कुल खर्च कमाई से अधिक है'}
            </div>
          </div>
        </div>
      </section>

      {/* Recent Transactions Preview */}
      <section aria-labelledby="recent-heading" className="rounded-2xl bg-white border border-slate-200">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <h2 id="recent-heading" className="text-base font-bold text-slate-900">
            हाल के लेन-देन
          </h2>
          {recentTransactions.length > 0 && (
            <button
              type="button"
              onClick={() => onNavigateTab('history')}
              className="min-h-[40px] px-2 flex items-center gap-1 text-sm font-semibold text-green-800 hover:underline whitespace-nowrap"
            >
              <span>सभी देखें</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>

        {recentTransactions.length === 0 ? (
          <div className="p-8 text-center space-y-3">
            <p className="text-base font-semibold text-slate-800">
              अभी कोई लेन-देन दर्ज नहीं है
            </p>
            <p className="text-sm text-slate-500 max-w-md mx-auto">
              अपने फार्म की शुरुआत करने के लिए ऊपर दिए गए बटनों से पहली चूजा खरीद, दाना खरीद या मुर्गा बिक्री दर्ज करें।
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => onOpenForm('chick')}
                className="min-h-[48px] px-6 rounded-xl bg-green-800 text-white font-semibold text-sm hover:bg-green-900 transition-colors"
              >
                पहली चूजा खरीद दर्ज करें
              </button>
            </div>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {recentTransactions.slice(0, 5).map((tx) => (
              <div
                key={tx.id}
                className="px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-sm font-bold text-slate-900 truncate">
                    <span>{tx.title}</span>
                    <span className="text-slate-300" aria-hidden="true">
                      ·
                    </span>
                    <span className="font-medium text-slate-700 truncate">{tx.partyName}</span>
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5 truncate">
                    {formatHindiDate(tx.date)} · {tx.detailText}
                  </div>
                </div>
                <div
                  className={`text-sm sm:text-base font-bold font-num shrink-0 ${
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
      </section>
    </div>
  );
};
