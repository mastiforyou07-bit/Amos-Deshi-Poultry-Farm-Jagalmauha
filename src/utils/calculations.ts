import {FarmDataset, FarmSummary, RecordType, UnifiedTransaction} from '../types/poultry';

export function generateId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

export function toLocalISODate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getTodayISO(): string {
  return toLocalISODate(new Date());
}

export function getYesterdayISO(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return toLocalISODate(d);
}

export function getThisMonthRange(): {start: string; end: string} {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), 1);
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  return {start: toLocalISODate(start), end: toLocalISODate(end)};
}

export function getLastMonthRange(): {start: string; end: string} {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const end = new Date(now.getFullYear(), now.getMonth(), 0);
  return {start: toLocalISODate(start), end: toLocalISODate(end)};
}

export function getThisYearRange(): {start: string; end: string} {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 1);
  const end = new Date(now.getFullYear(), 11, 31);
  return {start: toLocalISODate(start), end: toLocalISODate(end)};
}

const HINDI_MONTHS = [
  'जनवरी',
  'फ़रवरी',
  'मार्च',
  'अप्रैल',
  'मई',
  'जून',
  'जुलाई',
  'अगस्त',
  'सितंबर',
  'अक्टूबर',
  'नवंबर',
  'दिसंबर',
];

export function formatHindiDate(isoDate: string): string {
  if (!isoDate) return '-';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const year = Number(parts[0]);
  const monthIdx = Number(parts[1]) - 1;
  const day = Number(parts[2]);
  if (Number.isNaN(year) || monthIdx < 0 || monthIdx > 11 || Number.isNaN(day)) {
    return isoDate;
  }
  return `${day} ${HINDI_MONTHS[monthIdx]} ${year}`;
}

export function formatINR(value: number): string {
  const abs = Math.abs(value);
  const formatted = new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: abs % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(abs);
  return value < 0 ? `-₹${formatted}` : `₹${formatted}`;
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 2,
  }).format(value);
}

export function filterDatasetByDateRange(
  dataset: FarmDataset,
  startDate?: string,
  endDate?: string,
): FarmDataset {
  const inRange = (d: string) => {
    if (startDate && d < startDate) return false;
    if (endDate && d > endDate) return false;
    return true;
  };
  return {
    chickPurchases: dataset.chickPurchases.filter((r) => inRange(r.date)),
    feedPurchases: dataset.feedPurchases.filter((r) => inRange(r.date)),
    chickenSales: dataset.chickenSales.filter((r) => inRange(r.date)),
    otherExpenses: dataset.otherExpenses.filter((r) => inRange(r.date)),
    deadChickens: dataset.deadChickens.filter((r) => inRange(r.date)),
  };
}

export function computeFarmSummary(dataset: FarmDataset): FarmSummary {
  const totalChicksPurchased = dataset.chickPurchases.reduce((sum, r) => sum + r.quantity, 0);
  const totalChickCost = dataset.chickPurchases.reduce((sum, r) => sum + r.totalCost, 0);

  const totalFeedCost = dataset.feedPurchases.reduce((sum, r) => sum + r.totalCost, 0);
  const totalFeedBags = dataset.feedPurchases.reduce((sum, r) => sum + r.bags, 0);
  const totalFeedKg = dataset.feedPurchases.reduce((sum, r) => sum + r.totalKg, 0);

  const totalChickensSold = dataset.chickenSales.reduce((sum, r) => sum + r.quantity, 0);
  const totalSoldWeightKg = dataset.chickenSales.reduce((sum, r) => sum + r.totalWeightKg, 0);
  const totalSalesIncome = dataset.chickenSales.reduce((sum, r) => sum + r.totalAmount, 0);

  const totalOtherExpenses = dataset.otherExpenses.reduce((sum, r) => sum + r.amount, 0);
  const totalDeadChickens = dataset.deadChickens.reduce((sum, r) => sum + r.quantity, 0);

  const remainingChickens = totalChicksPurchased - totalChickensSold - totalDeadChickens;
  const totalExpenses = totalChickCost + totalFeedCost + totalOtherExpenses;
  const netProfitOrLoss = totalSalesIncome - totalExpenses;

  return {
    totalChicksPurchased,
    totalChickensSold,
    totalDeadChickens,
    remainingChickens,
    totalChickCost,
    totalFeedCost,
    totalFeedBags,
    totalFeedKg,
    totalOtherExpenses,
    totalExpenses,
    totalSalesIncome,
    totalSoldWeightKg,
    netProfitOrLoss,
  };
}

export function buildUnifiedTransactions(dataset: FarmDataset): UnifiedTransaction[] {
  const items: UnifiedTransaction[] = [];

  for (const r of dataset.chickPurchases) {
    items.push({
      id: r.id,
      type: RecordType.CHICK_PURCHASE,
      date: r.date,
      createdAt: r.createdAt,
      title: 'चूजा खरीद',
      partyName: r.supplierName,
      detailText: `${formatNumber(r.quantity)} चूजे · ${formatINR(r.pricePerChick)}/चूजा`,
      amount: r.totalCost,
      isIncome: false,
      raw: r,
    });
  }

  for (const r of dataset.feedPurchases) {
    items.push({
      id: r.id,
      type: RecordType.FEED_PURCHASE,
      date: r.date,
      createdAt: r.createdAt,
      title: 'दाना खरीद',
      partyName: r.supplierName,
      detailText: `${formatNumber(r.bags)} बोरी (${formatNumber(r.totalKg)} KG) · ${formatINR(r.pricePerBag)}/बोरी`,
      amount: r.totalCost,
      isIncome: false,
      raw: r,
    });
  }

  for (const r of dataset.chickenSales) {
    items.push({
      id: r.id,
      type: RecordType.CHICKEN_SALE,
      date: r.date,
      createdAt: r.createdAt,
      title: 'मुर्गा बिक्री',
      partyName: r.customerName,
      detailText: `${formatNumber(r.quantity)} मुर्गे · ${formatNumber(r.totalWeightKg)} KG · ${formatINR(r.pricePerKg)}/KG`,
      amount: r.totalAmount,
      isIncome: true,
      raw: r,
    });
  }

  for (const r of dataset.otherExpenses) {
    items.push({
      id: r.id,
      type: RecordType.OTHER_EXPENSE,
      date: r.date,
      createdAt: r.createdAt,
      title: r.title,
      partyName: r.description ? r.description : 'अन्य खर्च',
      detailText: 'फार्म खर्च',
      amount: r.amount,
      isIncome: false,
      raw: r,
    });
  }

  for (const r of dataset.deadChickens) {
    items.push({
      id: r.id,
      type: RecordType.DEAD_CHICKEN,
      date: r.date,
      createdAt: r.createdAt,
      title: 'मरे हुए मुर्गे',
      partyName: r.reason ? r.reason : 'स्टॉक हानि दर्ज',
      detailText: `${formatNumber(r.quantity)} मुर्गे मरे`,
      amount: 0,
      isIncome: false,
      raw: r,
    });
  }

  return items.sort((a, b) => {
    if (a.date !== b.date) return b.date.localeCompare(a.date);
    return b.createdAt.localeCompare(a.createdAt);
  });
}
