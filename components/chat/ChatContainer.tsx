'use client';

import { Message, StreamingState } from '@/lib/types';
import { useEffect, useRef } from 'react';
import { ChatMessage } from './ChatMessage';
import { StreamingResponse } from './StreamingResponse';

interface ChatContainerProps {
  messages: Message[];
  streamingState: StreamingState;
  isStreaming: boolean;
}

export const ChatContainer = ({
  messages,
  streamingState,
  isStreaming,
}: ChatContainerProps) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, streamingState, isStreaming]);

  return (
    <div className="h-full overflow-y-auto pb-24 scroll-smooth">
      <div className="mx-auto flex max-w-3xl flex-col gap-6 px-2 py-8 sm:px-6">
        {messages.length === 0 && !isStreaming ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
            <h2 className="text-2xl font-semibold text-slate-900">Start a conversation</h2>
            <p className="mt-2 text-slate-500">
              Ask anything and we&apos;ll search the web, reason over sources, and stream an answer with
              citations.
            </p>
          </div>
        ) : (
          <>
            {messages.map((message) => (
              <ChatMessage key={message.id} message={message} />
            ))}
            {isStreaming && (
              <StreamingResponse
                streamingState={streamingState}
                isStreaming={isStreaming}
              />
            )}
          </>
        )}
        <div ref={messagesEndRef} />
      </div>
    </div>
  );
};
