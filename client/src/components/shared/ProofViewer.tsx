import { useState } from 'react';
import { X, Download, Calendar, PenLine } from 'lucide-react';
import { Dialog, DialogContent } from '@/components/ui/dialog';

export interface ProofImage {
  url: string;
  label: string;
  timestamp?: string | null;
  signedBy?: string | null;
  notes?: string | null;
}

interface ProofViewerProps {
  images: ProofImage[];
}

function safeDate(ts?: string | null): string {
  if (!ts) return '';
  try {
    return new Date(ts).toLocaleString();
  } catch {
    return ts;
  }
}

export function ProofViewer({ images }: ProofViewerProps) {
  const [selected, setSelected] = useState<ProofImage | null>(null);

  const valid = images.filter(img => !!img.url);
  if (valid.length === 0) return null;

  return (
    <>
      <div className="flex flex-wrap gap-4">
        {valid.map((img, idx) => (
          <button
            key={idx}
            onClick={() => setSelected(img)}
            className="group flex flex-col gap-1.5 focus:outline-none text-left"
            type="button"
          >
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              {img.label}
            </span>
            <div className="relative w-28 h-20 rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700 hover:border-[#00C9B1] transition-colors cursor-pointer">
              <img
                src={img.url}
                alt={img.label}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                loading="lazy"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = 'none';
                }}
              />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors" />
              <div className="absolute bottom-1 right-1 bg-black/50 rounded px-1 py-0.5">
                <span className="text-white text-[9px] font-medium">View</span>
              </div>
            </div>
            {img.timestamp && (
              <span className="text-[10px] text-slate-500 dark:text-slate-400">
                {safeDate(img.timestamp)}
              </span>
            )}
            {img.signedBy && (
              <span className="text-[10px] text-slate-600 dark:text-slate-300 font-medium">
                Signed: {img.signedBy}
              </span>
            )}
          </button>
        ))}
      </div>

      <Dialog open={!!selected} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="max-w-3xl w-[95vw] max-h-[90vh] p-0 overflow-hidden">
          {selected && (
            <div className="flex flex-col bg-white dark:bg-[#0B1629]">
              <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 dark:border-slate-700">
                <div>
                  <h3 className="font-bold text-[#0B1629] dark:text-white text-sm">
                    {selected.label}
                  </h3>
                  <div className="flex items-center gap-3 mt-0.5 text-xs text-slate-500">
                    {selected.timestamp && (
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {safeDate(selected.timestamp)}
                      </span>
                    )}
                    {selected.signedBy && (
                      <span className="flex items-center gap-1">
                        <PenLine className="w-3 h-3" />
                        {selected.signedBy}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <a
                    href={selected.url}
                    download
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-slate-600 dark:text-slate-300"
                    title="Download"
                  >
                    <Download className="w-4 h-4" />
                  </a>
                  <button
                    onClick={() => setSelected(null)}
                    className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-slate-600 dark:text-slate-300"
                    title="Close"
                    type="button"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-auto bg-slate-50 dark:bg-slate-900 p-4 flex items-center justify-center min-h-[300px]">
                <img
                  src={selected.url}
                  alt={selected.label}
                  className="max-w-full max-h-[65vh] mx-auto rounded-lg shadow-lg object-contain"
                />
              </div>

              {selected.notes && (
                <div className="px-4 py-3 border-t border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900">
                  <p className="text-xs text-slate-500 dark:text-slate-400 uppercase font-semibold mb-1">Notes</p>
                  <p className="text-sm text-slate-700 dark:text-slate-300">{selected.notes}</p>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
