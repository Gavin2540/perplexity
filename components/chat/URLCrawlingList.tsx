'use client';

import { URLStatus } from '@/lib/types';
import { CheckCircle2, Loader } from 'lucide-react';

interface URLCrawlingListProps {
  urls: URLStatus[];
}

export const URLCrawlingList = ({ urls }: URLCrawlingListProps) => {
  return (
    <div className="space-y-3">
      <p className="text-sm font-semibold text-slate-700">Searching sources</p>
      <div className="space-y-2">
        {urls.map((urlStatus, index) => (
          <div
            key={`${urlStatus.url}-${index}`}
            className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/80 p-3"
          >
            {urlStatus.status === 'crawling' ? (
              <Loader className="h-4 w-4 animate-spin text-[#0b7a8f]" />
            ) : (
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-slate-900">{urlStatus.title || urlStatus.url}</p>
              <p className="truncate text-xs text-slate-500">{urlStatus.url}</p>
            </div>
            <span className="text-xs font-medium text-slate-500">
              {urlStatus.status === 'crawling' ? 'Crawling' : 'Added'}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
