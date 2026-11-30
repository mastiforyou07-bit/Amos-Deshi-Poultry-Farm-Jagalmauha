import {
  BackupPayload,
  ChickPurchase,
  ChickenSale,
  DeadChicken,
  FarmDataset,
  FeedPurchase,
  OtherExpense,
  RecordType,
} from '../types/poultry';

const DB_NAME = 'AmosDeshiPoultryDB';
const DB_VERSION = 1;
const FALLBACK_STORAGE_KEY = 'amos_deshi_poultry_dataset_v1';

const STORES = {
  [RecordType.CHICK_PURCHASE]: 'chick_purchases',
  [RecordType.FEED_PURCHASE]: 'feed_purchases',
  [RecordType.CHICKEN_SALE]: 'chicken_sales',
  [RecordType.OTHER_EXPENSE]: 'other_expenses',
  [RecordType.DEAD_CHICKEN]: 'dead_chickens',
} as const;

export const EMPTY_DATASET: FarmDataset = {
  chickPurchases: [],
  feedPurchases: [],
  chickenSales: [],
  otherExpenses: [],
  deadChickens: [],
};

function canUseIndexedDB(): boolean {
  return typeof window !== 'undefined' && 'indexedDB' in window;
}

function readLocalFallback(): FarmDataset {
  try {
    const raw = window.localStorage.getItem(FALLBACK_STORAGE_KEY);
    if (!raw) return structuredClone(EMPTY_DATASET);
    const parsed = JSON.parse(raw) as Partial<FarmDataset>;
    return {
      chickPurchases: Array.isArray(parsed.chickPurchases) ? parsed.chickPurchases : [],
      feedPurchases: Array.isArray(parsed.feedPurchases) ? parsed.feedPurchases : [],
      chickenSales: Array.isArray(parsed.chickenSales) ? parsed.chickenSales : [],
      otherExpenses: Array.isArray(parsed.otherExpenses) ? parsed.otherExpenses : [],
      deadChickens: Array.isArray(parsed.deadChickens) ? parsed.deadChickens : [],
    };
  } catch {
    return structuredClone(EMPTY_DATASET);
  }
}

function writeLocalFallback(dataset: FarmDataset): void {
  try {
    window.localStorage.setItem(FALLBACK_STORAGE_KEY, JSON.stringify(dataset));
  } catch {
    // Ignore storage quota errors in fallback mirror
  }
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = window.indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      Object.values(STORES).forEach((storeName) => {
        if (!db.objectStoreNames.contains(storeName)) {
          const store = db.createObjectStore(storeName, {keyPath: 'id'});
          store.createIndex('date', 'date', {unique: false});
        }
      });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function readAllFromStore<T>(db: IDBDatabase, storeName: string): Promise<T[]> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readonly');
    const store = tx.objectStore(storeName);
    const req = store.getAll();
    req.onsuccess = () => resolve((req.result as T[]) || []);
    req.onerror = () => reject(req.error);
  });
}

export async function loadAllFarmData(): Promise<FarmDataset> {
  if (!canUseIndexedDB()) {
    return readLocalFallback();
  }
  try {
    const db = await openDatabase();
    const [chickPurchases, feedPurchases, chickenSales, otherExpenses, deadChickens] =
      await Promise.all([
        readAllFromStore<ChickPurchase>(db, STORES[RecordType.CHICK_PURCHASE]),
        readAllFromStore<FeedPurchase>(db, STORES[RecordType.FEED_PURCHASE]),
        readAllFromStore<ChickenSale>(db, STORES[RecordType.CHICKEN_SALE]),
        readAllFromStore<OtherExpense>(db, STORES[RecordType.OTHER_EXPENSE]),
        readAllFromStore<DeadChicken>(db, STORES[RecordType.DEAD_CHICKEN]),
      ]);
    db.close();

    const dataset: FarmDataset = {
      chickPurchases,
      feedPurchases,
      chickenSales,
      otherExpenses,
      deadChickens,
    };

    const isEmptyDB =
      chickPurchases.length === 0 &&
      feedPurchases.length === 0 &&
      chickenSales.length === 0 &&
      otherExpenses.length === 0 &&
      deadChickens.length === 0;

    if (isEmptyDB) {
      const fallback = readLocalFallback();
      const hasFallback =
        fallback.chickPurchases.length > 0 ||
        fallback.feedPurchases.length > 0 ||
        fallback.chickenSales.length > 0 ||
        fallback.otherExpenses.length > 0 ||
        fallback.deadChickens.length > 0;
      if (hasFallback) {
        await replaceAllFarmData(fallback);
        return fallback;
      }
    } else {
      writeLocalFallback(dataset);
    }

    return dataset;
  } catch {
    return readLocalFallback();
  }
}

export async function saveRecordToStore<
  T extends ChickPurchase | FeedPurchase | ChickenSale | OtherExpense | DeadChicken,
>(type: RecordType, record: T): Promise<void> {
  if (canUseIndexedDB()) {
    try {
      const db = await openDatabase();
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORES[type], 'readwrite');
        tx.objectStore(STORES[type]).put(record);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
      db.close();
    } catch {
      // Proceed to update fallback mirror
    }
  }

  const current = readLocalFallback();
  const keyMap = {
    [RecordType.CHICK_PURCHASE]: 'chickPurchases',
    [RecordType.FEED_PURCHASE]: 'feedPurchases',
    [RecordType.CHICKEN_SALE]: 'chickenSales',
    [RecordType.OTHER_EXPENSE]: 'otherExpenses',
    [RecordType.DEAD_CHICKEN]: 'deadChickens',
  } as const;
  const list = current[keyMap[type]] as T[];
  const idx = list.findIndex((item) => item.id === record.id);
  if (idx >= 0) {
    list[idx] = record;
  } else {
    list.push(record);
  }
  writeLocalFallback(current);
}

export async function deleteRecordFromStore(type: RecordType, id: string): Promise<void> {
  if (canUseIndexedDB()) {
    try {
      const db = await openDatabase();
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORES[type], 'readwrite');
        tx.objectStore(STORES[type]).delete(id);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
      db.close();
    } catch {
      // Proceed to update fallback mirror
    }
  }

  const current = readLocalFallback();
  const keyMap = {
    [RecordType.CHICK_PURCHASE]: 'chickPurchases',
    [RecordType.FEED_PURCHASE]: 'feedPurchases',
    [RecordType.CHICKEN_SALE]: 'chickenSales',
    [RecordType.OTHER_EXPENSE]: 'otherExpenses',
    [RecordType.DEAD_CHICKEN]: 'deadChickens',
  } as const;
  const key = keyMap[type];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (current[key] as any[]) = (current[key] as Array<{id: string}>).filter((item) => item.id !== id);
  writeLocalFallback(current);
}

export async function replaceAllFarmData(dataset: FarmDataset): Promise<void> {
  writeLocalFallback(dataset);
  if (!canUseIndexedDB()) return;

  try {
    const db = await openDatabase();
    const storeNames = Object.values(STORES);
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(storeNames, 'readwrite');
      for (const storeName of storeNames) {
        tx.objectStore(storeName).clear();
      }
      dataset.chickPurchases.forEach((item) =>
        tx.objectStore(STORES[RecordType.CHICK_PURCHASE]).put(item),
      );
      dataset.feedPurchases.forEach((item) =>
        tx.objectStore(STORES[RecordType.FEED_PURCHASE]).put(item),
      );
      dataset.chickenSales.forEach((item) =>
        tx.objectStore(STORES[RecordType.CHICKEN_SALE]).put(item),
      );
      dataset.otherExpenses.forEach((item) =>
        tx.objectStore(STORES[RecordType.OTHER_EXPENSE]).put(item),
      );
      dataset.deadChickens.forEach((item) =>
        tx.objectStore(STORES[RecordType.DEAD_CHICKEN]).put(item),
      );
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Fallback already written
  }
}

export function createBackupPayload(dataset: FarmDataset): BackupPayload {
  return {
    appName: 'Amos Deshi Poultry Farms',
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    data: dataset,
  };
}

export function validateBackupPayload(raw: unknown): FarmDataset | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const data = (obj.data && typeof obj.data === 'object' ? obj.data : obj) as Record<
    string,
    unknown
  >;

  if (
    !Array.isArray(data.chickPurchases) &&
    !Array.isArray(data.feedPurchases) &&
    !Array.isArray(data.chickenSales) &&
    !Array.isArray(data.otherExpenses) &&
    !Array.isArray(data.deadChickens)
  ) {
    return null;
  }

  return {
    chickPurchases: Array.isArray(data.chickPurchases)
      ? (data.chickPurchases as ChickPurchase[])
      : [],
    feedPurchases: Array.isArray(data.feedPurchases)
      ? (data.feedPurchases as FeedPurchase[])
      : [],
    chickenSales: Array.isArray(data.chickenSales) ? (data.chickenSales as ChickenSale[]) : [],
    otherExpenses: Array.isArray(data.otherExpenses)
      ? (data.otherExpenses as OtherExpense[])
      : [],
    deadChickens: Array.isArray(data.deadChickens) ? (data.deadChickens as DeadChicken[]) : [],
  };
}
