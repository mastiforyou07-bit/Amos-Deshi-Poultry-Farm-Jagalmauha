import React from 'react';
import {Plus, Receipt, Skull} from 'lucide-react';
import {EntryFormType, FarmDataset, FarmSummary} from '../types/poultry';
import {formatINR, formatNumber} from '../utils/calculations';
import {ChickIcon, FeedBagIcon, RoosterIcon} from './PoultryIcons';

interface EntriesHubViewProps {
  dataset: FarmDataset;
  summary: FarmSummary;
  onOpenForm: (type: EntryFormType) => void;
}

export const EntriesHubView: React.FC<EntriesHubViewProps> = ({
  dataset,
  summary,
  onOpenForm,
}) => {
  const cards = [
    {
      type: 'chick' as EntryFormType,
      title: 'चूजा खरीद (Chick Purchase)',
      desc: 'तारीख, चूजों की संख्या, प्रति चूजा कीमत, दुकानदार का नाम और नोट्स दर्ज करें।',
      statLabel: 'कुल खर्च',
      statValue: formatINR(summary.totalChickCost),
      subStat: `${dataset.chickPurchases.length} प्रविष्टियाँ · ${formatNumber(summary.totalChicksPurchased)} चूजे`,
      icon: ChickIcon,
      accent: 'bg-green-100 text-green-800',
    },
    {
      type: 'feed' as EntryFormType,
      title: 'दाना खरीद (Feed Purchase)',
      desc: 'बोरी की संख्या, प्रति बोरी किलो, प्रति बोरी कीमत और दुकानदार का हिसाब जोड़ें।',
      statLabel: 'कुल दाना खर्च',
      statValue: formatINR(summary.totalFeedCost),
      subStat: `${dataset.feedPurchases.length} प्रविष्टियाँ · ${formatNumber(summary.totalFeedKg)} KG`,
      icon: FeedBagIcon,
      accent: 'bg-green-100 text-green-800',
    },
    {
      type: 'sale' as EntryFormType,
      title: 'मुर्गा बिक्री (Chicken Sales)',
      desc: 'बेचे गए मुर्गे, कुल वजन (KG), प्रति किलो रेट और ग्राहक का नाम दर्ज करें।',
      statLabel: 'कुल बिक्री कमाई',
      statValue: formatINR(summary.totalSalesIncome),
      subStat: `${dataset.chickenSales.length} बिक्री · ${formatNumber(summary.totalChickensSold)} मुर्गे`,
      icon: RoosterIcon,
      accent: 'bg-green-800 text-white',
    },
    {
      type: 'expense' as EntryFormType,
      title: 'अन्य खर्च (Other Expenses)',
      desc: 'दवाई, वैक्सीन, बिजली, पानी, मजदूरी और बिछावन आदि खर्च लिखें।',
      statLabel: 'कुल अन्य खर्च',
      statValue: formatINR(summary.totalOtherExpenses),
      subStat: `${dataset.otherExpenses.length} खर्च दर्ज`,
      icon: Receipt,
      accent: 'bg-slate-100 text-slate-800',
    },
    {
      type: 'mortality' as EntryFormType,
      title: 'मरे हुए मुर्गे दर्ज करें',
      desc: 'फार्म स्टॉक को सटीक रखने के लिए मरे हुए मुर्गों की संख्या व कारण दर्ज करें।',
      statLabel: 'कुल मरे हुए मुर्गे',
      statValue: formatNumber(summary.totalDeadChickens),
      subStat: `बचा हुआ स्टॉक: ${formatNumber(summary.remainingChickens)} मुर्गे`,
      icon: Skull,
      accent: 'bg-red-50 text-red-700',
    },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900">खरीद, बिक्री और खर्च जोड़ें</h1>
        <p className="text-sm text-slate-600 mt-1">
          नीचे दिए किसी भी विकल्प पर टैप करें। सभी गणनाएँ अपने आप होती हैं और फ़ोन में सुरक्षित रहती हैं।
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.type}
              className="flex flex-col justify-between p-5 rounded-2xl bg-white border border-slate-200"
            >
              <div className="flex items-start gap-3.5">
                <div
                  className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${card.accent}`}
                >
                  <Icon className="w-6 h-6" />
                </div>
                <div className="min-w-0 flex-1">
                  <h2 className="text-base font-bold text-slate-900">{card.title}</h2>
                  <p className="text-sm text-slate-600 mt-1 leading-relaxed">{card.desc}</p>
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                <div>
                  <div className="text-xs text-slate-500">{card.statLabel}</div>
                  <div className="text-lg font-bold text-slate-900 font-num">{card.statValue}</div>
                  <div className="text-xs text-slate-500 font-num">{card.subStat}</div>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenForm(card.type)}
                  className="min-h-[48px] px-4 rounded-xl bg-green-800 text-white font-semibold text-sm flex items-center gap-1.5 hover:bg-green-900 active:scale-[0.98] transition-all shrink-0"
                >
                  <Plus className="w-4 h-4" />
                  <span>दर्ज करें</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
