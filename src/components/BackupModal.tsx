import React, {useRef, useState} from 'react';
import {AlertTriangle, CheckCircle2, Download, HardDrive, Trash2, Upload, X} from 'lucide-react';
import {createBackupPayload, EMPTY_DATASET, validateBackupPayload} from '../db/poultryDb';
import {FarmDataset} from '../types/poultry';
import {getTodayISO} from '../utils/calculations';

interface BackupModalProps {
  isOpen: boolean;
  dataset: FarmDataset;
  onClose: () => void;
  onRestoreDataset: (dataset: FarmDataset) => Promise<void>;
}

export const BackupModal: React.FC<BackupModalProps> = ({
  isOpen,
  dataset,
  onClose,
  onRestoreDataset,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [statusMessage, setStatusMessage] = useState<{type: 'success' | 'error'; text: string} | null>(
    null,
  );
  const [confirmClear, setConfirmClear] = useState(false);
  const [busy, setBusy] = useState(false);

  if (!isOpen) return null;

  const totalRecords =
    dataset.chickPurchases.length +
    dataset.feedPurchases.length +
    dataset.chickenSales.length +
    dataset.otherExpenses.length +
    dataset.deadChickens.length;

  const handleExportBackup = () => {
    const payload = createBackupPayload(dataset);
    const blob = new Blob([JSON.stringify(payload, null, 2)], {type: 'application/json'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Amos-Deshi-Poultry-Backup-${getTodayISO()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setStatusMessage({
      type: 'success',
      text: 'बैकअप फ़ाइल सफलतापूर्वक डाउनलोड हो गई है। इसे सुरक्षित स्थान पर रखें।',
    });
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setStatusMessage(null);
    setBusy(true);

    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const validData = validateBackupPayload(parsed);
      if (!validData) {
        setStatusMessage({
          type: 'error',
          text: 'यह मान्य बैकअप फ़ाइल नहीं है। कृपया सही JSON बैकअप चुनें।',
        });
        setBusy(false);
        return;
      }

      await onRestoreDataset(validData);
      setStatusMessage({
        type: 'success',
        text: 'बैकअप से पूरा डेटा सफलतापूर्वक रीस्टोर हो गया है।',
      });
    } catch {
      setStatusMessage({
        type: 'error',
        text: 'फ़ाइल पढ़ने में समस्या आई। कृपया सही बैकअप फ़ाइल चुनें।',
      });
    } finally {
      setBusy(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleClearAll = async () => {
    setBusy(true);
    try {
      await onRestoreDataset(structuredClone(EMPTY_DATASET));
      setConfirmClear(false);
      setStatusMessage({
        type: 'success',
        text: 'सभी रिकॉर्ड साफ़ कर दिए गए हैं।',
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 backdrop-blur-xs p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="backup-modal-title"
    >
      <div className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-2xl border border-slate-200 shadow-2xl overflow-hidden">
        <div className="sm:hidden flex justify-center pt-3 pb-1">
          <div className="w-10 h-1.5 rounded-full bg-slate-300" />
        </div>

        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200">
          <h2 id="backup-modal-title" className="text-lg font-bold text-slate-900">
            डेटा बैकअप और रीस्टोर
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100"
            aria-label="बंद करें"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="flex items-center gap-3 p-4 rounded-xl bg-green-50 border border-green-200">
            <HardDrive className="w-6 h-6 text-green-800 shrink-0" />
            <div>
              <div className="text-sm font-bold text-green-950">ऑफ़लाइन फ़ोन स्टोरेज सक्रिय</div>
              <div className="text-xs text-green-800 mt-0.5">
                कुल सहेजे गए रिकॉर्ड: <span className="font-num font-bold">{totalRecords}</span> · ऐप बंद
                करने पर भी डेटा सुरक्षित रहता है।
              </div>
            </div>
          </div>

          {statusMessage && (
            <div
              className={`flex items-start gap-2.5 p-3.5 rounded-xl border text-sm ${
                statusMessage.type === 'success'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-red-50 border-red-200 text-red-800'
              }`}
            >
              {statusMessage.type === 'success' ? (
                <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-700 mt-0.5" />
              ) : (
                <AlertTriangle className="w-5 h-5 shrink-0 text-red-600 mt-0.5" />
              )}
              <span>{statusMessage.text}</span>
            </div>
          )}

          <div className="space-y-3">
            <button
              type="button"
              onClick={handleExportBackup}
              disabled={busy}
              className="w-full min-h-[52px] flex items-center justify-center gap-2.5 px-4 rounded-xl bg-green-800 text-white font-semibold text-base hover:bg-green-900 transition-colors"
            >
              <Download className="w-5 h-5" />
              <span>बैकअप डाउनलोड करें (JSON)</span>
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={busy}
              className="w-full min-h-[52px] flex items-center justify-center gap-2.5 px-4 rounded-xl border border-green-800 bg-white text-green-800 font-semibold text-base hover:bg-green-50 transition-colors"
            >
              <Upload className="w-5 h-5" />
              <span>बैकअप फ़ाइल से रीस्टोर करें</span>
            </button>
          </div>

          <div className="pt-3 border-t border-slate-200">
            {!confirmClear ? (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                disabled={busy || totalRecords === 0}
                className="w-full min-h-[44px] flex items-center justify-center gap-2 px-4 rounded-xl text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-40 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
                <span>सभी डेटा साफ़ करें</span>
              </button>
            ) : (
              <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 space-y-3">
                <p className="text-sm font-medium text-red-900">
                  क्या आप वाकई सारा डेटा हमेशा के लिए हटाना चाहते हैं? पहले बैकअप डाउनलोड करना सुरक्षित रहेगा।
                </p>
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="flex-1 min-h-[44px] rounded-xl bg-white border border-slate-300 text-slate-700 font-semibold text-sm"
                  >
                    नहीं, रखें
                  </button>
                  <button
                    type="button"
                    onClick={handleClearAll}
                    disabled={busy}
                    className="flex-1 min-h-[44px] rounded-xl bg-red-700 text-white font-semibold text-sm hover:bg-red-800"
                  >
                    हाँ, हटाएं
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
