import React, {useEffect, useState} from 'react';
import {AlertCircle, X} from 'lucide-react';
import {
  ChickPurchase,
  ChickenSale,
  DeadChicken,
  EntryFormType,
  FeedPurchase,
  OtherExpense,
  RecordType,
  UnifiedTransaction,
} from '../types/poultry';
import {formatINR, formatNumber, generateId, getTodayISO} from '../utils/calculations';

interface EntryFormModalProps {
  isOpen: boolean;
  formType: EntryFormType;
  editingTransaction: UnifiedTransaction | null;
  remainingChickens: number;
  onClose: () => void;
  onSaveChick: (record: ChickPurchase) => Promise<void>;
  onSaveFeed: (record: FeedPurchase) => Promise<void>;
  onSaveSale: (record: ChickenSale) => Promise<void>;
  onSaveExpense: (record: OtherExpense) => Promise<void>;
  onSaveMortality: (record: DeadChicken) => Promise<void>;
}

const FORM_TITLES: Record<EntryFormType, string> = {
  chick: 'चूजा खरीद दर्ज करें',
  feed: 'दाना खरीद दर्ज करें',
  sale: 'मुर्गा बिक्री दर्ज करें',
  expense: 'अन्य खर्च दर्ज करें',
  mortality: 'मरे हुए मुर्गे दर्ज करें',
};

const EDIT_TITLES: Record<EntryFormType, string> = {
  chick: 'चूजा खरीद संपादित करें',
  feed: 'दाना खरीद संपादित करें',
  sale: 'मुर्गा बिक्री संपादित करें',
  expense: 'अन्य खर्च संपादित करें',
  mortality: 'मृत मुर्गे रिकॉर्ड संपादित करें',
};

export const EntryFormModal: React.FC<EntryFormModalProps> = ({
  isOpen,
  formType,
  editingTransaction,
  remainingChickens,
  onClose,
  onSaveChick,
  onSaveFeed,
  onSaveSale,
  onSaveExpense,
  onSaveMortality,
}) => {
  const [date, setDate] = useState(getTodayISO());
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  // Chick fields
  const [chickQty, setChickQty] = useState('');
  const [pricePerChick, setPricePerChick] = useState('');
  const [chickSupplier, setChickSupplier] = useState('');
  const [chickNotes, setChickNotes] = useState('');

  // Feed fields
  const [feedBags, setFeedBags] = useState('');
  const [kgPerBag, setKgPerBag] = useState('50');
  const [pricePerBag, setPricePerBag] = useState('');
  const [feedSupplier, setFeedSupplier] = useState('');
  const [feedNotes, setFeedNotes] = useState('');

  // Sale fields
  const [saleQty, setSaleQty] = useState('');
  const [totalWeightKg, setTotalWeightKg] = useState('');
  const [pricePerKg, setPricePerKg] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [saleNotes, setSaleNotes] = useState('');

  // Expense fields
  const [expenseTitle, setExpenseTitle] = useState('');
  const [expenseAmount, setExpenseAmount] = useState('');
  const [expenseDesc, setExpenseDesc] = useState('');

  // Mortality fields
  const [deadQty, setDeadQty] = useState('');
  const [deadReason, setDeadReason] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    setSaving(false);

    if (editingTransaction) {
      setDate(editingTransaction.date);
      if (editingTransaction.type === RecordType.CHICK_PURCHASE) {
        const r = editingTransaction.raw;
        setChickQty(String(r.quantity));
        setPricePerChick(String(r.pricePerChick));
        setChickSupplier(r.supplierName);
        setChickNotes(r.notes);
      } else if (editingTransaction.type === RecordType.FEED_PURCHASE) {
        const r = editingTransaction.raw;
        setFeedBags(String(r.bags));
        setKgPerBag(String(r.kgPerBag));
        setPricePerBag(String(r.pricePerBag));
        setFeedSupplier(r.supplierName);
        setFeedNotes(r.notes);
      } else if (editingTransaction.type === RecordType.CHICKEN_SALE) {
        const r = editingTransaction.raw;
        setSaleQty(String(r.quantity));
        setTotalWeightKg(String(r.totalWeightKg));
        setPricePerKg(String(r.pricePerKg));
        setCustomerName(r.customerName);
        setSaleNotes(r.notes);
      } else if (editingTransaction.type === RecordType.OTHER_EXPENSE) {
        const r = editingTransaction.raw;
        setExpenseTitle(r.title);
        setExpenseAmount(String(r.amount));
        setExpenseDesc(r.description);
      } else if (editingTransaction.type === RecordType.DEAD_CHICKEN) {
        const r = editingTransaction.raw;
        setDeadQty(String(r.quantity));
        setDeadReason(r.reason);
      }
      return;
    }

    // Reset fresh form
    setDate(getTodayISO());
    setChickQty('');
    setPricePerChick('');
    setChickSupplier('');
    setChickNotes('');

    setFeedBags('');
    setKgPerBag('50');
    setPricePerBag('');
    setFeedSupplier('');
    setFeedNotes('');

    setSaleQty('');
    setTotalWeightKg('');
    setPricePerKg('');
    setCustomerName('');
    setSaleNotes('');

    setExpenseTitle('');
    setExpenseAmount('');
    setExpenseDesc('');

    setDeadQty('');
    setDeadReason('');
  }, [isOpen, formType, editingTransaction]);

  if (!isOpen) return null;

  // Automatic calculations
  const calcChickTotal = (Number(chickQty) || 0) * (Number(pricePerChick) || 0);
  const calcFeedTotalKg = (Number(feedBags) || 0) * (Number(kgPerBag) || 0);
  const calcFeedTotalCost = (Number(feedBags) || 0) * (Number(pricePerBag) || 0);
  const calcSaleTotal = (Number(totalWeightKg) || 0) * (Number(pricePerKg) || 0);

  const maxAllowedForSale =
    editingTransaction && editingTransaction.type === RecordType.CHICKEN_SALE
      ? remainingChickens + editingTransaction.raw.quantity
      : remainingChickens;

  const maxAllowedForMortality =
    editingTransaction && editingTransaction.type === RecordType.DEAD_CHICKEN
      ? remainingChickens + editingTransaction.raw.quantity
      : remainingChickens;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!date) {
      setError('कृपया सही तारीख चुनें।');
      return;
    }

    const nowISO = new Date().toISOString();

    try {
      setSaving(true);

      if (formType === 'chick') {
        const qty = Number(chickQty);
        const price = Number(pricePerChick);
        if (!Number.isInteger(qty) || qty <= 0) {
          setError('कृपया चूजों की सही संख्या (1 या अधिक) दर्ज करें।');
          setSaving(false);
          return;
        }
        if (Number.isNaN(price) || price <= 0) {
          setError('कृपया एक चूजे की सही कीमत दर्ज करें।');
          setSaving(false);
          return;
        }
        if (!chickSupplier.trim()) {
          setError('कृपया व्यक्ति या दुकान का नाम दर्ज करें।');
          setSaving(false);
          return;
        }
        const existing =
          editingTransaction?.type === RecordType.CHICK_PURCHASE ? editingTransaction.raw : null;
        await onSaveChick({
          id: existing?.id ?? generateId('chick'),
          date,
          quantity: qty,
          pricePerChick: price,
          totalCost: Number((qty * price).toFixed(2)),
          supplierName: chickSupplier.trim(),
          notes: chickNotes.trim(),
          createdAt: existing?.createdAt ?? nowISO,
          updatedAt: nowISO,
        });
      } else if (formType === 'feed') {
        const bags = Number(feedBags);
        const perBagKg = Number(kgPerBag);
        const bagPrice = Number(pricePerBag);
        if (Number.isNaN(bags) || bags <= 0) {
          setError('कृपया दाने की बोरियों की सही संख्या दर्ज करें।');
          setSaving(false);
          return;
        }
        if (Number.isNaN(perBagKg) || perBagKg <= 0) {
          setError('कृपया एक बोरी का वजन (किलो में) दर्ज करें।');
          setSaving(false);
          return;
        }
        if (Number.isNaN(bagPrice) || bagPrice <= 0) {
          setError('कृपया एक बोरी की सही कीमत दर्ज करें।');
          setSaving(false);
          return;
        }
        if (!feedSupplier.trim()) {
          setError('कृपया दुकानदार का नाम दर्ज करें।');
          setSaving(false);
          return;
        }
        const existing =
          editingTransaction?.type === RecordType.FEED_PURCHASE ? editingTransaction.raw : null;
        await onSaveFeed({
          id: existing?.id ?? generateId('feed'),
          date,
          bags,
          kgPerBag: perBagKg,
          totalKg: Number((bags * perBagKg).toFixed(2)),
          pricePerBag: bagPrice,
          totalCost: Number((bags * bagPrice).toFixed(2)),
          supplierName: feedSupplier.trim(),
          notes: feedNotes.trim(),
          createdAt: existing?.createdAt ?? nowISO,
          updatedAt: nowISO,
        });
      } else if (formType === 'sale') {
        const qty = Number(saleQty);
        const weight = Number(totalWeightKg);
        const rate = Number(pricePerKg);
        if (!Number.isInteger(qty) || qty <= 0) {
          setError('कृपया बेचे गए मुर्गों की सही संख्या दर्ज करें।');
          setSaving(false);
          return;
        }
        if (qty > maxAllowedForSale) {
          setError(
            `स्टॉक में केवल ${formatNumber(maxAllowedForSale)} मुर्गे उपलब्ध हैं। इससे अधिक बिक्री दर्ज नहीं हो सकती।`,
          );
          setSaving(false);
          return;
        }
        if (Number.isNaN(weight) || weight <= 0) {
          setError('कृपया कुल वजन (KG) दर्ज करें।');
          setSaving(false);
          return;
        }
        if (Number.isNaN(rate) || rate <= 0) {
          setError('कृपया प्रति किलो कीमत दर्ज करें।');
          setSaving(false);
          return;
        }
        if (!customerName.trim()) {
          setError('कृपया ग्राहक का नाम दर्ज करें।');
          setSaving(false);
          return;
        }
        const existing =
          editingTransaction?.type === RecordType.CHICKEN_SALE ? editingTransaction.raw : null;
        await onSaveSale({
          id: existing?.id ?? generateId('sale'),
          date,
          quantity: qty,
          totalWeightKg: weight,
          pricePerKg: rate,
          totalAmount: Number((weight * rate).toFixed(2)),
          customerName: customerName.trim(),
          notes: saleNotes.trim(),
          createdAt: existing?.createdAt ?? nowISO,
          updatedAt: nowISO,
        });
      } else if (formType === 'expense') {
        const amt = Number(expenseAmount);
        if (!expenseTitle.trim()) {
          setError('कृपया खर्च का नाम दर्ज करें।');
          setSaving(false);
          return;
        }
        if (Number.isNaN(amt) || amt <= 0) {
          setError('कृपया खर्च की सही रकम दर्ज करें।');
          setSaving(false);
          return;
        }
        const existing =
          editingTransaction?.type === RecordType.OTHER_EXPENSE ? editingTransaction.raw : null;
        await onSaveExpense({
          id: existing?.id ?? generateId('exp'),
          date,
          title: expenseTitle.trim(),
          amount: Number(amt.toFixed(2)),
          description: expenseDesc.trim(),
          createdAt: existing?.createdAt ?? nowISO,
          updatedAt: nowISO,
        });
      } else if (formType === 'mortality') {
        const qty = Number(deadQty);
        if (!Number.isInteger(qty) || qty <= 0) {
          setError('कृपया मरे हुए मुर्गों की सही संख्या दर्ज करें।');
          setSaving(false);
          return;
        }
        if (qty > maxAllowedForMortality) {
          setError(
            `स्टॉक में केवल ${formatNumber(maxAllowedForMortality)} मुर्गे उपलब्ध हैं। इससे अधिक संख्या दर्ज नहीं हो सकती।`,
          );
          setSaving(false);
          return;
        }
        const existing =
          editingTransaction?.type === RecordType.DEAD_CHICKEN ? editingTransaction.raw : null;
        await onSaveMortality({
          id: existing?.id ?? generateId('dead'),
          date,
          quantity: qty,
          reason: deadReason.trim(),
          createdAt: existing?.createdAt ?? nowISO,
          updatedAt: nowISO,
        });
      }

      onClose();
    } catch {
      setError('डेटा सहेजने में त्रुटि हुई। कृपया दोबारा प्रयास करें।');
      setSaving(false);
    }
  };

  const title = editingTransaction ? EDIT_TITLES[formType] : FORM_TITLES[formType];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 backdrop-blur-xs p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="entry-modal-title"
    >
      <div className="w-full sm:max-w-lg max-h-[92vh] flex flex-col bg-white rounded-t-3xl sm:rounded-2xl border border-slate-200 shadow-2xl overflow-hidden">
        {/* Grab handle on mobile */}
        <div className="sm:hidden flex justify-center pt-3 pb-1">
          <div className="w-10 h-1.5 rounded-full bg-slate-300" />
        </div>

        {/* Modal Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200">
          <h2 id="entry-modal-title" className="text-lg font-bold text-slate-900">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
            aria-label="बंद करें"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {error && (
            <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-red-600" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              {formType === 'sale' ? 'बिक्री की तारीख *' : formType === 'chick' || formType === 'feed' ? 'खरीदने की तारीख *' : 'तारीख *'}
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
              className="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 bg-white text-slate-900 text-base focus:outline-none focus:ring-2 focus:ring-green-700 focus:border-green-700"
            />
          </div>

          {formType === 'chick' && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                    चूजों की संख्या *
                  </label>
                  <input
                    type="number"
                    inputMode="numeric"
                    min="1"
                    step="1"
                    placeholder="उदा. 200"
                    value={chickQty}
                    onChange={(e) => setChickQty(e.target.value)}
                    required
                    className="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 bg-white text-slate-900 text-base font-num focus:outline-none focus:ring-2 focus:ring-green-700 focus:border-green-700"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                    एक चूजे की कीमत (₹) *
                  </label>
                  <input
                    type="number"
                    inputMode="decimal"
                    min="0.01"
                    step="0.01"
                    placeholder="उदा. 45"
                    value={pricePerChick}
                    onChange={(e) => setPricePerChick(e.target.value)}
                    required
                    className="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 bg-white text-slate-900 text-base font-num focus:outline-none focus:ring-2 focus:ring-green-700 focus:border-green-700"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between p-4 rounded-xl bg-green-50 border border-green-200">
                <span className="text-sm font-semibold text-green-900">कुल कीमत (स्वतः गणना)</span>
                <span className="text-xl font-bold text-green-800 font-num">
                  {formatINR(calcChickTotal)}
                </span>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                  किस व्यक्ति या दुकान से खरीदा *
                </label>
                <input
                  type="text"
                  placeholder="दुकान या हैचरी का नाम"
                  value={chickSupplier}
                  onChange={(e) => setChickSupplier(e.target.value)}
                  required
                  className="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 bg-white text-slate-900 text-base focus:outline-none focus:ring-2 focus:ring-green-700 focus:border-green-700"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">नोट्स</label>
                <textarea
                  rows={2}
                  placeholder="अतिरिक्त जानकारी (वैकल्पिक)"
                  value={chickNotes}
                  onChange={(e) => setChickNotes(e.target.value)}
                  className="w-full p-3.5 rounded-xl border border-slate-300 bg-white text-slate-900 text-base focus:outline-none focus:ring-2 focus:ring-green-700 focus:border-green-700"
                />
              </div>
            </>
          )}

          {formType === 'feed' && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                    कितनी बोरी *
                  </label>
                  <input
                    type="number"
                    inputMode="decimal"
                    min="0.1"
                    step="0.1"
                    placeholder="उदा. 5"
                    value={feedBags}
                    onChange={(e) => setFeedBags(e.target.value)}
                    required
                    className="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 bg-white text-slate-900 text-base font-num focus:outline-none focus:ring-2 focus:ring-green-700 focus:border-green-700"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                    1 बोरी में किलो *
                  </label>
                  <input
                    type="number"
                    inputMode="decimal"
                    min="1"
                    step="0.5"
                    placeholder="उदा. 50"
                    value={kgPerBag}
                    onChange={(e) => setKgPerBag(e.target.value)}
                    required
                    className="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 bg-white text-slate-900 text-base font-num focus:outline-none focus:ring-2 focus:ring-green-700 focus:border-green-700"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                    1 बोरी कीमत (₹) *
                  </label>
                  <input
                    type="number"
                    inputMode="decimal"
                    min="1"
                    step="0.01"
                    placeholder="उदा. 1650"
                    value={pricePerBag}
                    onChange={(e) => setPricePerBag(e.target.value)}
                    required
                    className="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 bg-white text-slate-900 text-base font-num focus:outline-none focus:ring-2 focus:ring-green-700 focus:border-green-700"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 p-4 rounded-xl bg-green-50 border border-green-200">
                <div>
                  <div className="text-xs font-medium text-green-800">कुल किलो</div>
                  <div className="text-lg font-bold text-green-900 font-num mt-0.5">
                    {formatNumber(calcFeedTotalKg)} KG
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs font-medium text-green-800">कुल खर्च (स्वतः)</div>
                  <div className="text-lg font-bold text-green-900 font-num mt-0.5">
                    {formatINR(calcFeedTotalCost)}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                  दुकानदार का नाम *
                </label>
                <input
                  type="text"
                  placeholder="दाना दुकान का नाम"
                  value={feedSupplier}
                  onChange={(e) => setFeedSupplier(e.target.value)}
                  required
                  className="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 bg-white text-slate-900 text-base focus:outline-none focus:ring-2 focus:ring-green-700 focus:border-green-700"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">नोट्स</label>
                <textarea
                  rows={2}
                  placeholder="प्री-स्टार्टर / स्टार्टर / फिनिशर आदि"
                  value={feedNotes}
                  onChange={(e) => setFeedNotes(e.target.value)}
                  className="w-full p-3.5 rounded-xl border border-slate-300 bg-white text-slate-900 text-base focus:outline-none focus:ring-2 focus:ring-green-700 focus:border-green-700"
                />
              </div>
            </>
          )}

          {formType === 'sale' && (
            <>
              <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-slate-100 text-sm text-slate-700">
                <span>बिक्री के लिए उपलब्ध मुर्गे:</span>
                <span className="font-bold text-slate-900 font-num">
                  {formatNumber(maxAllowedForSale)} मुर्गे
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                    कितने मुर्गे बेचे *
                  </label>
                  <input
                    type="number"
                    inputMode="numeric"
                    min="1"
                    step="1"
                    placeholder="उदा. 25"
                    value={saleQty}
                    onChange={(e) => setSaleQty(e.target.value)}
                    required
                    className="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 bg-white text-slate-900 text-base font-num focus:outline-none focus:ring-2 focus:ring-green-700 focus:border-green-700"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                    कुल वजन (KG) *
                  </label>
                  <input
                    type="number"
                    inputMode="decimal"
                    min="0.1"
                    step="0.01"
                    placeholder="उदा. 38.5"
                    value={totalWeightKg}
                    onChange={(e) => setTotalWeightKg(e.target.value)}
                    required
                    className="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 bg-white text-slate-900 text-base font-num focus:outline-none focus:ring-2 focus:ring-green-700 focus:border-green-700"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                    प्रति किलो कीमत (₹) *
                  </label>
                  <input
                    type="number"
                    inputMode="decimal"
                    min="1"
                    step="0.01"
                    placeholder="उदा. 260"
                    value={pricePerKg}
                    onChange={(e) => setPricePerKg(e.target.value)}
                    required
                    className="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 bg-white text-slate-900 text-base font-num focus:outline-none focus:ring-2 focus:ring-green-700 focus:border-green-700"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between p-4 rounded-xl bg-green-50 border border-green-200">
                <span className="text-sm font-semibold text-green-900">
                  कुल बिक्री रकम (स्वतः गणना)
                </span>
                <span className="text-xl font-bold text-green-800 font-num">
                  {formatINR(calcSaleTotal)}
                </span>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                  ग्राहक का नाम *
                </label>
                <input
                  type="text"
                  placeholder="ग्राहक या व्यापारी का नाम"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  required
                  className="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 bg-white text-slate-900 text-base focus:outline-none focus:ring-2 focus:ring-green-700 focus:border-green-700"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">नोट्स</label>
                <textarea
                  rows={2}
                  placeholder="नकद / UPI / उधार आदि जानकारी"
                  value={saleNotes}
                  onChange={(e) => setSaleNotes(e.target.value)}
                  className="w-full p-3.5 rounded-xl border border-slate-300 bg-white text-slate-900 text-base focus:outline-none focus:ring-2 focus:ring-green-700 focus:border-green-700"
                />
              </div>
            </>
          )}

          {formType === 'expense' && (
            <>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                  खर्च का नाम *
                </label>
                <input
                  type="text"
                  placeholder="उदा. दवाई, बिजली बिल, मजदूरी, भूसा"
                  value={expenseTitle}
                  onChange={(e) => setExpenseTitle(e.target.value)}
                  required
                  className="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 bg-white text-slate-900 text-base focus:outline-none focus:ring-2 focus:ring-green-700 focus:border-green-700"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                  खर्च की रकम (₹) *
                </label>
                <input
                  type="number"
                  inputMode="decimal"
                  min="1"
                  step="0.01"
                  placeholder="उदा. 850"
                  value={expenseAmount}
                  onChange={(e) => setExpenseAmount(e.target.value)}
                  required
                  className="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 bg-white text-slate-900 text-base font-num focus:outline-none focus:ring-2 focus:ring-green-700 focus:border-green-700"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">विवरण</label>
                <textarea
                  rows={3}
                  placeholder="खर्च का संक्षिप्त विवरण (वैकल्पिक)"
                  value={expenseDesc}
                  onChange={(e) => setExpenseDesc(e.target.value)}
                  className="w-full p-3.5 rounded-xl border border-slate-300 bg-white text-slate-900 text-base focus:outline-none focus:ring-2 focus:ring-green-700 focus:border-green-700"
                />
              </div>
            </>
          )}

          {formType === 'mortality' && (
            <>
              <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-slate-100 text-sm text-slate-700">
                <span>वर्तमान उपलब्ध मुर्गे:</span>
                <span className="font-bold text-slate-900 font-num">
                  {formatNumber(maxAllowedForMortality)} मुर्गे
                </span>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                  मरे हुए मुर्गों की संख्या *
                </label>
                <input
                  type="number"
                  inputMode="numeric"
                  min="1"
                  step="1"
                  placeholder="उदा. 2"
                  value={deadQty}
                  onChange={(e) => setDeadQty(e.target.value)}
                  required
                  className="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 bg-white text-slate-900 text-base font-num focus:outline-none focus:ring-2 focus:ring-green-700 focus:border-green-700"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                  कारण / नोट्स
                </label>
                <textarea
                  rows={2}
                  placeholder="उदा. मौसम बदलाव, बीमारी आदि (वैकल्पिक)"
                  value={deadReason}
                  onChange={(e) => setDeadReason(e.target.value)}
                  className="w-full p-3.5 rounded-xl border border-slate-300 bg-white text-slate-900 text-base focus:outline-none focus:ring-2 focus:ring-green-700 focus:border-green-700"
                />
              </div>
            </>
          )}

          <div className="flex items-center gap-3 pt-2 pb-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 min-h-[48px] px-4 rounded-xl border border-slate-300 bg-white text-slate-700 font-semibold text-base hover:bg-slate-50 transition-colors"
            >
              रद्द करें
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 min-h-[48px] px-4 rounded-xl bg-green-800 text-white font-semibold text-base hover:bg-green-900 active:scale-[0.99] transition-all disabled:opacity-60"
            >
              {saving ? 'सहेजा जा रहा है...' : editingTransaction ? 'अपडेट करें' : 'सहेजें'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
