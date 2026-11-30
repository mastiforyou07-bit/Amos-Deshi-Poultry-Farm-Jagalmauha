export enum RecordType {
  CHICK_PURCHASE = 'CHICK_PURCHASE',
  FEED_PURCHASE = 'FEED_PURCHASE',
  CHICKEN_SALE = 'CHICKEN_SALE',
  OTHER_EXPENSE = 'OTHER_EXPENSE',
  DEAD_CHICKEN = 'DEAD_CHICKEN',
}

export interface ChickPurchase {
  id: string;
  date: string; // YYYY-MM-DD
  quantity: number;
  pricePerChick: number;
  totalCost: number;
  supplierName: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface FeedPurchase {
  id: string;
  date: string;
  bags: number;
  kgPerBag: number;
  totalKg: number;
  pricePerBag: number;
  totalCost: number;
  supplierName: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface ChickenSale {
  id: string;
  date: string;
  quantity: number;
  totalWeightKg: number;
  pricePerKg: number;
  totalAmount: number;
  customerName: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface OtherExpense {
  id: string;
  date: string;
  title: string;
  amount: number;
  description: string;
  createdAt: string;
  updatedAt: string;
}

export interface DeadChicken {
  id: string;
  date: string;
  quantity: number;
  reason: string;
  createdAt: string;
  updatedAt: string;
}

export interface FarmDataset {
  chickPurchases: ChickPurchase[];
  feedPurchases: FeedPurchase[];
  chickenSales: ChickenSale[];
  otherExpenses: OtherExpense[];
  deadChickens: DeadChicken[];
}

export interface FarmSummary {
  totalChicksPurchased: number;
  totalChickensSold: number;
  totalDeadChickens: number;
  remainingChickens: number;
  totalChickCost: number;
  totalFeedCost: number;
  totalFeedBags: number;
  totalFeedKg: number;
  totalOtherExpenses: number;
  totalExpenses: number;
  totalSalesIncome: number;
  totalSoldWeightKg: number;
  netProfitOrLoss: number;
}

export type UnifiedTransaction =
  | {
      id: string;
      type: RecordType.CHICK_PURCHASE;
      date: string;
      createdAt: string;
      title: string;
      partyName: string;
      detailText: string;
      amount: number;
      isIncome: false;
      raw: ChickPurchase;
    }
  | {
      id: string;
      type: RecordType.FEED_PURCHASE;
      date: string;
      createdAt: string;
      title: string;
      partyName: string;
      detailText: string;
      amount: number;
      isIncome: false;
      raw: FeedPurchase;
    }
  | {
      id: string;
      type: RecordType.CHICKEN_SALE;
      date: string;
      createdAt: string;
      title: string;
      partyName: string;
      detailText: string;
      amount: number;
      isIncome: true;
      raw: ChickenSale;
    }
  | {
      id: string;
      type: RecordType.OTHER_EXPENSE;
      date: string;
      createdAt: string;
      title: string;
      partyName: string;
      detailText: string;
      amount: number;
      isIncome: false;
      raw: OtherExpense;
    }
  | {
      id: string;
      type: RecordType.DEAD_CHICKEN;
      date: string;
      createdAt: string;
      title: string;
      partyName: string;
      detailText: string;
      amount: number;
      isIncome: false;
      raw: DeadChicken;
    };

export interface BackupPayload {
  appName: 'Amos Deshi Poultry Farms';
  schemaVersion: number;
  exportedAt: string;
  data: FarmDataset;
}

export type AppTab = 'dashboard' | 'entries' | 'stock' | 'reports' | 'history';

export type EntryFormType =
  | 'chick'
  | 'feed'
  | 'sale'
  | 'expense'
  | 'mortality';
