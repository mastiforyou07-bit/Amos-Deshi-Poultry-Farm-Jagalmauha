import {useCallback, useEffect, useMemo, useState} from 'react';
import {
  BarChart3,
  DatabaseBackup,
  History,
  Home,
  Package,
  PlusCircle,
} from 'lucide-react';
import {BackupModal} from './components/BackupModal';
import {DashboardView} from './components/DashboardView';
import {EntriesHubView} from './components/EntriesHubView';
import {EntryFormModal} from './components/EntryFormModal';
import {HistoryView} from './components/HistoryView';
import {RoosterIcon} from './components/PoultryIcons';
import {PWAInstallButton} from './components/PWAInstallButton';
import {ReportsView} from './components/ReportsView';
import {StockManagementView} from './components/StockManagementView';
import {
  deleteRecordFromStore,
  EMPTY_DATASET,
  loadAllFarmData,
  replaceAllFarmData,
  saveRecordToStore,
} from './db/poultryDb';
import {
  AppTab,
  ChickPurchase,
  ChickenSale,
  DeadChicken,
  EntryFormType,
  FarmDataset,
  FeedPurchase,
  OtherExpense,
  RecordType,
  UnifiedTransaction,
} from './types/poultry';
import {buildUnifiedTransactions, computeFarmSummary} from './utils/calculations';

const NAV_ITEMS: Array<{id: AppTab; label: string; icon: typeof Home}> = [
  {id: 'dashboard', label: 'होम', icon: Home},
  {id: 'entries', label: 'खरीद/बिक्री', icon: PlusCircle},
  {id: 'stock', label: 'स्टॉक', icon: Package},
  {id: 'reports', label: 'रिपोर्ट', icon: BarChart3},
  {id: 'history', label: 'इतिहास', icon: History},
];

const LOGO_URL = '/src/assets/images/amos_poultry_logo_1796014032631.jpg';

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('dashboard');
  const [dataset, setDataset] = useState<FarmDataset>(EMPTY_DATASET);
  const [isLoaded, setIsLoaded] = useState(false);

  const [formOpen, setFormOpen] = useState(false);
  const [formType, setFormType] = useState<EntryFormType>('chick');
  const [editingTx, setEditingTx] = useState<UnifiedTransaction | null>(null);
  const [backupOpen, setBackupOpen] = useState(false);

  const [logoError, setLogoError] = useState(false);

  useEffect(() => {
    let active = true;
    loadAllFarmData().then((loaded) => {
      if (active) {
        setDataset(loaded);
        setIsLoaded(true);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const summary = useMemo(() => computeFarmSummary(dataset), [dataset]);
  const transactions = useMemo(() => buildUnifiedTransactions(dataset), [dataset]);

  const openNewForm = useCallback((type: EntryFormType) => {
    setEditingTx(null);
    setFormType(type);
    setFormOpen(true);
  }, []);

  const openEditForm = useCallback((tx: UnifiedTransaction) => {
    const typeMap: Record<RecordType, EntryFormType> = {
      [RecordType.CHICK_PURCHASE]: 'chick',
      [RecordType.FEED_PURCHASE]: 'feed',
      [RecordType.CHICKEN_SALE]: 'sale',
      [RecordType.OTHER_EXPENSE]: 'expense',
      [RecordType.DEAD_CHICKEN]: 'mortality',
    };
    setEditingTx(tx);
    setFormType(typeMap[tx.type]);
    setFormOpen(true);
  }, []);

  const handleSaveChick = async (record: ChickPurchase) => {
    await saveRecordToStore(RecordType.CHICK_PURCHASE, record);
    setDataset((prev) => {
      const exists = prev.chickPurchases.some((i) => i.id === record.id);
      return {
        ...prev,
        chickPurchases: exists
          ? prev.chickPurchases.map((i) => (i.id === record.id ? record : i))
          : [...prev.chickPurchases, record],
      };
    });
  };

  const handleSaveFeed = async (record: FeedPurchase) => {
    await saveRecordToStore(RecordType.FEED_PURCHASE, record);
    setDataset((prev) => {
      const exists = prev.feedPurchases.some((i) => i.id === record.id);
      return {
        ...prev,
        feedPurchases: exists
          ? prev.feedPurchases.map((i) => (i.id === record.id ? record : i))
          : [...prev.feedPurchases, record],
      };
    });
  };

  const handleSaveSale = async (record: ChickenSale) => {
    await saveRecordToStore(RecordType.CHICKEN_SALE, record);
    setDataset((prev) => {
      const exists = prev.chickenSales.some((i) => i.id === record.id);
      return {
        ...prev,
        chickenSales: exists
          ? prev.chickenSales.map((i) => (i.id === record.id ? record : i))
          : [...prev.chickenSales, record],
      };
    });
  };

  const handleSaveExpense = async (record: OtherExpense) => {
    await saveRecordToStore(RecordType.OTHER_EXPENSE, record);
    setDataset((prev) => {
      const exists = prev.otherExpenses.some((i) => i.id === record.id);
      return {
        ...prev,
        otherExpenses: exists
          ? prev.otherExpenses.map((i) => (i.id === record.id ? record : i))
          : [...prev.otherExpenses, record],
      };
    });
  };

  const handleSaveMortality = async (record: DeadChicken) => {
    await saveRecordToStore(RecordType.DEAD_CHICKEN, record);
    setDataset((prev) => {
      const exists = prev.deadChickens.some((i) => i.id === record.id);
      return {
        ...prev,
        deadChickens: exists
          ? prev.deadChickens.map((i) => (i.id === record.id ? record : i))
          : [...prev.deadChickens, record],
      };
    });
  };

  const handleDeleteTransaction = async (tx: UnifiedTransaction) => {
    await deleteRecordFromStore(tx.type, tx.id);
    setDataset((prev) => {
      if (tx.type === RecordType.CHICK_PURCHASE) {
        return {...prev, chickPurchases: prev.chickPurchases.filter((i) => i.id !== tx.id)};
      }
      if (tx.type === RecordType.FEED_PURCHASE) {
        return {...prev, feedPurchases: prev.feedPurchases.filter((i) => i.id !== tx.id)};
      }
      if (tx.type === RecordType.CHICKEN_SALE) {
        return {...prev, chickenSales: prev.chickenSales.filter((i) => i.id !== tx.id)};
      }
      if (tx.type === RecordType.OTHER_EXPENSE) {
        return {...prev, otherExpenses: prev.otherExpenses.filter((i) => i.id !== tx.id)};
      }
      return {...prev, deadChickens: prev.deadChickens.filter((i) => i.id !== tx.id)};
    });
  };

  const handleRestoreDataset = async (nextData: FarmDataset) => {
    await replaceAllFarmData(nextData);
    setDataset(nextData);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col lg:flex-row">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-white border-r border-slate-200 z-30">
        <div className="px-5 py-5 border-b border-slate-200 flex items-center gap-3">
          {!logoError ? (
            <img
              src={LOGO_URL}
              alt="Amos Deshi Poultry Farms Logo"
              referrerPolicy="no-referrer"
              onError={() => setLogoError(true)}
              className="w-11 h-11 rounded-xl object-cover border border-slate-200 shrink-0"
            />
          ) : (
            <div className="w-11 h-11 rounded-xl bg-green-800 text-white flex items-center justify-center shrink-0">
              <RoosterIcon className="w-6 h-6" />
            </div>
          )}
          <div className="min-w-0">
            <div className="font-display font-bold text-sm text-slate-900 leading-tight">
              Amos Deshi Poultry Farms
            </div>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1" aria-label="मुख्य नेविगेशन">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full min-h-[48px] px-3.5 rounded-xl flex items-center gap-3 text-sm font-semibold transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-green-800 text-white'
                    : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className="w-5 h-5 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-slate-200 space-y-2">
          <button
            type="button"
            onClick={() => setBackupOpen(true)}
            className="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-200 bg-white text-slate-800 font-semibold text-sm flex items-center gap-2.5 hover:bg-slate-50 transition-colors"
          >
            <DatabaseBackup className="w-5 h-5 text-green-800 shrink-0" />
            <span>बैकअप और रीस्टोर</span>
          </button>
        </div>
      </aside>

      {/* Main Content Shell */}
      <div className="flex-1 lg:pl-64 flex flex-col min-h-screen">
        {/* Top App Bar */}
        <header className="sticky top-0 z-30 h-14 bg-white/95 backdrop-blur-md border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0 lg:hidden">
            {!logoError ? (
              <img
                src={LOGO_URL}
                alt="Amos Deshi Poultry Farms Logo"
                referrerPolicy="no-referrer"
                onError={() => setLogoError(true)}
                className="w-9 h-9 rounded-lg object-cover border border-slate-200 shrink-0"
              />
            ) : (
              <div className="w-9 h-9 rounded-lg bg-green-800 text-white flex items-center justify-center shrink-0">
                <RoosterIcon className="w-5 h-5" />
              </div>
            )}
            <span className="font-display font-bold text-sm sm:text-base text-slate-900 truncate">
              Amos Deshi Poultry Farms
            </span>
          </div>

          <div className="hidden lg:block font-bold text-base text-slate-900">
            {NAV_ITEMS.find((i) => i.id === activeTab)?.label}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <PWAInstallButton />
            <button
              type="button"
              onClick={() => setBackupOpen(true)}
              className="lg:hidden min-h-[40px] px-3 rounded-xl border border-slate-200 bg-white text-slate-800 text-xs font-semibold flex items-center gap-1.5 hover:bg-slate-50 whitespace-nowrap shrink-0"
              aria-label="बैकअप और रीस्टोर"
            >
              <DatabaseBackup className="w-4 h-4 text-green-800" />
              <span>बैकअप</span>
            </button>
          </div>
        </header>

        {/* Scrollable Content */}
        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-5 pb-24 lg:pb-8">
          {!isLoaded ? (
            <div className="space-y-4">
              <div className="h-36 rounded-2xl bg-slate-200 animate-pulse" />
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                {[1, 2, 3, 4].map((n) => (
                  <div key={n} className="h-28 rounded-2xl bg-slate-200 animate-pulse" />
                ))}
              </div>
            </div>
          ) : (
            <>
              {activeTab === 'dashboard' && (
                <DashboardView
                  summary={summary}
                  recentTransactions={transactions}
                  onOpenForm={openNewForm}
                  onNavigateTab={setActiveTab}
                />
              )}

              {activeTab === 'entries' && (
                <EntriesHubView
                  dataset={dataset}
                  summary={summary}
                  onOpenForm={openNewForm}
                />
              )}

              {activeTab === 'stock' && (
                <StockManagementView
                  summary={summary}
                  deadChickens={dataset.deadChickens}
                  onOpenForm={openNewForm}
                  onEditMortality={openEditForm}
                  onDeleteMortality={handleDeleteTransaction}
                />
              )}

              {activeTab === 'reports' && <ReportsView dataset={dataset} />}

              {activeTab === 'history' && (
                <HistoryView
                  transactions={transactions}
                  onEdit={openEditForm}
                  onDelete={handleDeleteTransaction}
                />
              )}
            </>
          )}
        </main>
      </div>

      {/* Fixed Mobile Bottom Tab Bar */}
      <nav
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 pb-safe"
        aria-label="मोबाइल नेविगेशन"
      >
        <div className="grid grid-cols-5 h-16">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex flex-col items-center justify-center min-h-[44px] px-1 transition-colors ${
                  active ? 'text-green-800' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Icon className={`w-5 h-5 ${active ? 'stroke-[2.4]' : 'stroke-[1.9]'}`} />
                <span className="text-[11px] font-semibold mt-1 whitespace-nowrap truncate max-w-full">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Entry / Edit Modal */}
      <EntryFormModal
        isOpen={formOpen}
        formType={formType}
        editingTransaction={editingTx}
        remainingChickens={summary.remainingChickens}
        onClose={() => {
          setFormOpen(false);
          setEditingTx(null);
        }}
        onSaveChick={handleSaveChick}
        onSaveFeed={handleSaveFeed}
        onSaveSale={handleSaveSale}
        onSaveExpense={handleSaveExpense}
        onSaveMortality={handleSaveMortality}
      />

      {/* Backup & Restore Modal */}
      <BackupModal
        isOpen={backupOpen}
        dataset={dataset}
        onClose={() => setBackupOpen(false)}
        onRestoreDataset={handleRestoreDataset}
      />
    </div>
  );
}
