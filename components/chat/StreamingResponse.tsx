'use client';

import { StreamingState } from '@/lib/types';
import { LoadingStates } from './LoadingStates';
import { SourceCitations } from './SourceCitations';
import { URLCrawlingList } from './URLCrawlingList';

interface StreamingResponseProps {
  streamingState: StreamingState;
  isStreaming: boolean;
}

export const StreamingResponse = ({
  streamingState,
  isStreaming,
}: StreamingResponseProps) => {
  const nothingToShow =
    !isStreaming &&
    streamingState.phase === 'idle' &&
    !streamingState.answer &&
    streamingState.urls.length === 0;

  if (nothingToShow) return null;

  return (
    <section className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm animate-fade-in">
      <LoadingStates streamingState={streamingState} isStreaming={isStreaming} />

      {streamingState.urls.length > 0 && (
        <URLCrawlingList urls={streamingState.urls} />
      )}

      {streamingState.answer && (
        <div className="prose prose-slate max-w-none text-slate-900">
          <p className="whitespace-pre-wrap">
            {streamingState.answer}
            {isStreaming && (
              <span className="ml-1 inline-block text-[#0b7a8f]">▍</span>
            )}
          </p>
        </div>
      )}

      {streamingState.citations.length > 0 && (
        <SourceCitations sources={streamingState.citations} />
      )}
    </section>
  );
};
