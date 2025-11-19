'use client';

import { Message } from '@/lib/types';
import { MessageCircle, User } from 'lucide-react';
import { SourceCitations } from './SourceCitations';

interface ChatMessageProps {
  message: Message;
}

export const ChatMessage = ({ message }: ChatMessageProps) => {
  if (message.role === 'user') {
    return (
      <article className="animate-fade-in rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-3 flex items-center gap-3 text-sm font-semibold text-slate-500">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-900 text-white">
            <User className="h-4 w-4" />
          </div>
          You
        </div>
        <p className="text-lg text-slate-900">{message.content}</p>
      </article>
    );
  }

  return (
    <article className="animate-fade-in rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-4 flex items-center gap-3 text-sm font-semibold text-slate-500">
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0b7a8f] text-white">
          <MessageCircle className="h-4 w-4" />
        </div>
        Perplexity Pro
      </div>
      <div className="prose prose-slate max-w-none text-base text-slate-900">
        <p className="whitespace-pre-wrap">{message.content}</p>
      </div>
      {message.streamingState?.citations?.length ? (
        <div className="mt-5">
          <SourceCitations sources={message.streamingState.citations} />
        </div>
      ) : null}
    </article>
  );
};
