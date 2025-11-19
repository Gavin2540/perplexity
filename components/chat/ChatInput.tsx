'use client';

import {
  Globe,
  Mic,
  Paperclip,
  Send,
  Settings2,
  Sparkles,
} from 'lucide-react';
import { FormEvent, useState } from 'react';

interface ChatInputProps {
  onSubmit: (message: string) => Promise<void> | void;
  isLoading: boolean;
}

export const ChatInput = ({ onSubmit, isLoading }: ChatInputProps) => {
  const [input, setInput] = useState('');

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!input.trim() || isLoading) return;
    await onSubmit(input.trim());
    setInput('');
  };

  const iconButtonClass =
    'flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-500 transition hover:text-slate-900 disabled:opacity-50';

  return (
    <form onSubmit={handleSubmit} className="relative">
      <div className="flex flex-col gap-3 rounded-[32px] border border-slate-200 bg-white px-4 py-3 shadow-[0_15px_35px_rgba(15,23,42,0.08)]">
        <div className="flex items-center gap-2">
          <button type="button" className={iconButtonClass} aria-label="Mode">
            <Sparkles className="h-4 w-4" />
          </button>
          <input
            type="text"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Ask a follow-up"
            className="flex-1 border-none bg-transparent text-base text-slate-900 outline-none placeholder:text-slate-400"
            disabled={isLoading}
          />
          <div className="flex items-center gap-2">
            <button type="button" className={iconButtonClass} aria-label="Region" disabled={isLoading}>
              <Globe className="h-4 w-4" />
            </button>
            <button type="button" className={iconButtonClass} aria-label="Settings" disabled={isLoading}>
              <Settings2 className="h-4 w-4" />
            </button>
            <button type="button" className={iconButtonClass} aria-label="Attach" disabled={isLoading}>
              <Paperclip className="h-4 w-4" />
            </button>
            <button type="button" className={iconButtonClass} aria-label="Voice" disabled={isLoading}>
              <Mic className="h-4 w-4" />
            </button>
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="flex h-10 items-center rounded-full bg-[#0b7a8f] px-5 text-sm font-semibold text-white shadow hover:bg-[#096170] disabled:opacity-40"
              aria-label="Send message"
            >
              <Send className="mr-2 h-4 w-4" />
              Ask
            </button>
          </div>
        </div>
      </div>
    </form>
  );
};

