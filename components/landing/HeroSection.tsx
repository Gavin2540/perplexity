'use client';

import { SearchBar } from './SearchBar';

export const HeroSection = () => {
  return (
    <section className="flex h-full flex-1 flex-col items-center justify-center px-4 py-12">
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-8 text-center">
        <div className="space-y-4">
          <p className="text-xs font-semibold uppercase tracking-[0.45em] text-[#0b7a8f]">
            Ask anything
          </p>
          <h1 className="text-4xl font-semibold tracking-tight text-slate-900 md:text-5xl">
            perplexity{' '}
            <span className="rounded-full border border-[#0b7a8f]/30 px-3 py-1 text-base font-semibold text-[#0b7a8f]">
              pro
            </span>
          </h1>
          <p className="text-lg text-slate-500">
            Ask anything. Type <span className="font-semibold text-slate-700">@</span> for mentions.
          </p>
        </div>

        <SearchBar />

        <div className="flex flex-wrap items-center justify-center gap-3 text-sm text-slate-500">
          <span className="rounded-full border border-slate-200 px-3 py-1 text-slate-600">
            Trending topics
          </span>
          <span className="rounded-full border border-slate-200 px-3 py-1">
            Research
          </span>
          <span className="rounded-full border border-slate-200 px-3 py-1">
            Current events
          </span>
          <span className="rounded-full border border-slate-200 px-3 py-1">
            Coding help
          </span>
        </div>
      </div>
    </section>
  );
};
