'use client';

import {
  Command,
  Globe,
  Mic,
  Paperclip,
  Search,
  Settings2,
  Sparkles,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { FormEvent, useState } from 'react';

export const SearchBar = () => {
  const [query, setQuery] = useState('');
  const router = useRouter();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!query.trim()) return;
    router.push(`/chat?q=${encodeURIComponent(query.trim())}`);
  };

  const iconClass =
    'flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-500 transition hover:text-slate-900';

  return (
    <form
      onSubmit={handleSubmit}
      className="relative w-full max-w-3xl rounded-[32px] border border-slate-200 bg-white px-4 py-2 shadow-[0_20px_50px_rgba(15,23,42,0.08)]"
    >
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <button type="button" className={iconClass} aria-label="Search">
            <Search className="h-4 w-4" />
          </button>
          <button type="button" className={iconClass} aria-label="Multi search">
            <Command className="h-4 w-4" />
          </button>
          <button type="button" className={iconClass} aria-label="Inspiration">
            <Sparkles className="h-4 w-4" />
          </button>
        </div>

        <input
          type="text"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Ask anything. Type @ for mentions."
          autoFocus
          className="flex-1 border-none bg-transparent text-lg text-slate-900 outline-none placeholder:text-slate-400"
        />

        <div className="flex items-center gap-2 text-slate-500">
          <button type="button" className={iconClass} aria-label="Global search">
            <Globe className="h-4 w-4" />
          </button>
          <button type="button" className={iconClass} aria-label="Settings">
            <Settings2 className="h-4 w-4" />
          </button>
          <button type="button" className={iconClass} aria-label="Attach file">
            <Paperclip className="h-4 w-4" />
          </button>
          <button type="button" className={iconClass} aria-label="Voice input">
            <Mic className="h-4 w-4" />
          </button>
          <button
            type="submit"
            className="flex h-10 items-center rounded-full bg-[#0b7a8f] px-5 text-sm font-semibold text-white shadow-md hover:bg-[#096170]"
          >
            Ask
          </button>
        </div>
      </div>
    </form>
  );
};
