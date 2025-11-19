'use client';

import { ChatContainer } from '@/components/chat/ChatContainer';
import { ChatInput } from '@/components/chat/ChatInput';
import { useStreamingChat } from '@/hooks/useStreamingChat';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useRef } from 'react';
import { Download, Share2, Sparkles } from 'lucide-react';

const autoRunRegistry = new Set<string>();

export default function ChatPageContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { messages, isStreaming, streamingState, sendMessage, newChat } = useStreamingChat();

  const autoRunRegistryRef = useRef(autoRunRegistry);

  const latestQuestion = useMemo(() => {
    const lastUserMessage = [...messages].reverse().find((message) => message.role === 'user');
    return lastUserMessage?.content || searchParams.get('q') || 'Ask anything';
  }, [messages, searchParams]);

  useEffect(() => {
    const initialQuery = searchParams.get('q');
    if (!initialQuery || messages.length > 0) return;

    const registry = autoRunRegistryRef.current;
    if (!registry) return;

    const normalizedKey = initialQuery.trim().toLowerCase();
    if (registry.has(normalizedKey)) {
      return;
    }

    registry.add(normalizedKey);
    sendMessage(initialQuery);
  }, [messages.length, searchParams, sendMessage]);

  const handleShare = () => {
    if (typeof window === 'undefined' || typeof navigator === 'undefined') return;
    navigator.clipboard.writeText(window.location.href).catch(() => undefined);
  };

  const handleDownload = () => {
    if (typeof window === 'undefined') return;
    window.open('https://www.perplexity.ai/download', '_blank', 'noopener,noreferrer');
  };

  const handleNewChat = () => {
    newChat();
    router.push('/');
  };

  const statusLabel = isStreaming
    ? 'Working...'
    : streamingState.isComplete
      ? 'Completed'
      : 'Ready';

  return (
    <div className="flex h-full flex-col bg-[#f8f9f7]">
      <header className="border-b border-slate-200 px-6 py-10">
        <div className="flex flex-col gap-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-3xl font-semibold tracking-tight text-slate-900 md:text-5xl">
                {latestQuestion}
              </p>
              <div className="mt-6 flex items-center gap-6 text-sm text-slate-500">
                <button
                  type="button"
                  className="relative pb-2 text-slate-900 after:absolute after:bottom-0 after:left-0 after:h-[2px] after:w-full after:bg-slate-900"
                >
                  Answer
                </button>
                <span className="flex items-center gap-2 text-[#0b7a8f]">
                  <Sparkles className="h-4 w-4" />
                  {statusLabel}
                </span>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={handleNewChat}
                className="flex items-center gap-2 rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-slate-300"
              >
                New chat
              </button>
              <button
                onClick={handleShare}
                className="flex items-center gap-2 rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-slate-300"
              >
                <Share2 className="h-4 w-4" />
                Share
              </button>
              <button
                onClick={handleDownload}
                className="flex items-center gap-2 rounded-full border border-transparent bg-[#0b7a8f] px-4 py-2 text-sm font-semibold text-white shadow hover:bg-[#096170]"
              >
                <Download className="h-4 w-4" />
                Download Comet
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="flex-1 overflow-hidden">
        <ChatContainer messages={messages} streamingState={streamingState} isStreaming={isStreaming} />
      </div>

      <div className="border-t border-slate-200 bg-[#f8f9f7] px-4 py-6 sm:px-10">
        <ChatInput onSubmit={sendMessage} isLoading={isStreaming} />
      </div>
    </div>
  );
}

