'use client';

import { Citation } from '@/lib/types';

interface SourceCitationsProps {
  sources: Citation[];
}

export const SourceCitations = ({ sources }: SourceCitationsProps) => {
  if (!sources.length) return null;

  return (
    <div className="space-y-3">
      <p className="text-sm font-semibold text-slate-800">Sources</p>
      <div className="grid gap-3 md:grid-cols-2">
        {sources.map((source, index) => (
          <a
            key={source.url}
            href={source.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3 transition hover:border-slate-300 hover:bg-white"
          >
            <span className="mt-1 flex h-6 w-6 items-center justify-center rounded-full bg-white text-xs font-semibold text-[#0b7a8f] ring-1 ring-[#0b7a8f]/30">
              {index + 1}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-slate-900">{source.title}</p>
              <p className="truncate text-xs text-slate-500">{source.domain}</p>
            </div>
          </a>
        ))}
      </div>
    </div>
  );
};

