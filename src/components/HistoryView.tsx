import React, {useMemo, useState} from 'react';
import {Edit3, RotateCcw, Search, Trash2} from 'lucide-react';
import {RecordType, UnifiedTransaction} from '../types/poultry';
import {formatHindiDate, formatINR} from '../utils/calculations';

interface HistoryViewProps {
  transactions: UnifiedTransaction[];
  onEdit: (tx: UnifiedTransaction) => void;
  onDelete: (tx: UnifiedTransaction) => void;
}

const FILTER_TABS: Array<{id: 'ALL' | RecordType; label: string}> = [
  {id: 'ALL', label: 'सभी'},
  {id: RecordType.CHICK_PURCHASE, label: 'चूजा खरीद'},
  {id: RecordType.FEED_PURCHASE, label: 'दाना खरीद'},
  {id: RecordType.CHICKEN_SALE, label: 'मुर्गा बिक्री'},
  {id: RecordType.OTHER_EXPENSE, label: 'अन्य खर्च'},
  {id: RecordType.DEAD_CHICKEN, label: 'मरे मुर्गे'},
];

export const HistoryView: React.FC<HistoryViewProps> = ({transactions, onEdit, onDelete}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'ALL' | RecordType>('ALL');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [confirmDeleteTx, setConfirmDeleteTx] = useState<UnifiedTransaction | null>(null);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return transactions.filter((tx) => {
      if (typeFilter !== 'ALL' && tx.type !== typeFilter) return false;
      if (startDate && tx.date < startDate) return false;
      if (endDate && tx.date > endDate) return false;
      if (q) {
        const hay = `${tx.title} ${tx.partyName} ${tx.detailText} ${tx.date}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [transactions, typeFilter, startDate, endDate, searchQuery]);

  const hasFilters = searchQuery !== '' || typeFilter !== 'ALL' || startDate !== '' || endDate !== '';

  const resetFilters = () => {
    setSearchQuery('');
    setTypeFilter('ALL');
    setStartDate('');
    setEndDate('');
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900">लेन-देन इतिहास</h1>
        <p className="text-sm text-slate-600 mt-0.5">
          सभी खरीद, बिक्री, खर्च और मृत मुर्गों का रिकॉर्ड खोजें, संपादित करें या हटाएं।
        </p>
      </div>

      {/* Search & Date Filter Bar */}
      <div className="p-4 rounded-2xl bg-white border border-slate-200 space-y-3.5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
          <div className="lg:col-span-6 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ग्राहक, दुकानदार, खर्च नाम या नोट्स से खोजें..."
              className="w-full min-h-[46px] pl-10 pr-3.5 rounded-xl border border-slate-300 bg-white text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-green-700"
            />
          </div>
          <div className="lg:col-span-3">
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              aria-label="शुरुआती तारीख"
              className="w-full min-h-[46px] px-3 rounded-xl border border-slate-300 bg-white text-slate-900 text-sm"
            />
          </div>
          <div className="lg:col-span-3 flex gap-2">
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              aria-label="अंतिम तारीख"
              className="flex-1 min-h-[46px] px-3 rounded-xl border border-slate-300 bg-white text-slate-900 text-sm"
            />
            {hasFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="min-h-[46px] min-w-[46px] flex items-center justify-center rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-100"
                title="फ़िल्टर रीसेट करें"
                aria-label="फ़िल्टर रीसेट करें"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {FILTER_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setTypeFilter(tab.id)}
              className={`min-h-[40px] px-3.5 rounded-xl text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
                typeFilter === tab.id
                  ? 'bg-green-800 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Results List */}
      <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between text-sm">
          <span className="font-bold text-slate-900">कुल रिकॉर्ड: {filtered.length}</span>
        </div>

        {filtered.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            {transactions.length === 0
              ? 'अभी कोई लेन-देन दर्ज नहीं किया गया है।'
              : 'आपकी खोज या तारीख फ़िल्टर से कोई रिकॉर्ड नहीं मिला।'}
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filtered.map((tx) => (
              <div
                key={tx.id}
                className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                    <span>{tx.title}</span>
                    <span className="text-slate-300" aria-hidden="true">
                      ·
                    </span>
                    <span className="font-medium text-slate-700 truncate">{tx.partyName}</span>
                  </div>
                  <div className="text-xs text-slate-500 mt-1">
                    {formatHindiDate(tx.date)} · {tx.detailText}
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                  <div
                    className={`text-base font-bold font-num ${
                      tx.amount === 0
                        ? 'text-slate-600'
                        : tx.isIncome
                          ? 'text-green-800'
                          : 'text-red-700'
                    }`}
                  >
                    {tx.amount === 0
                      ? 'स्टॉक हानि'
                      : `${tx.isIncome ? '+' : '-'}${formatINR(tx.amount)}`}
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onEdit(tx)}
                      className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-600 hover:text-green-800 hover:bg-green-50"
                      aria-label="संपादित करें"
                      title="संपादित करें"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteTx(tx)}
                      className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-600 hover:text-red-700 hover:bg-red-50"
                      aria-label="हटाएं"
                      title="हटाएं"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Delete Confirmation Dialog */}
      {confirmDeleteTx && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-sm rounded-2xl bg-white border border-slate-200 p-5 shadow-xl space-y-4">
            <h3 className="text-lg font-bold text-slate-900">रिकॉर्ड हटाएं?</h3>
            <p className="text-sm text-slate-600">
              क्या आप वाकई <strong>{confirmDeleteTx.title}</strong> ({confirmDeleteTx.partyName} ·{' '}
              {formatHindiDate(confirmDeleteTx.date)}) को हटाना चाहते हैं?
            </p>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setConfirmDeleteTx(null)}
                className="flex-1 min-h-[46px] rounded-xl border border-slate-300 bg-white text-slate-700 font-semibold text-sm hover:bg-slate-50"
              >
                रद्द करें
              </button>
              <button
                type="button"
                onClick={() => {
                  onDelete(confirmDeleteTx);
                  setConfirmDeleteTx(null);
                }}
                className="flex-1 min-h-[46px] rounded-xl bg-red-700 text-white font-semibold text-sm hover:bg-red-800"
              >
                हाँ, हटाएं
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
