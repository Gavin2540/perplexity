'use client';

import { StreamingState } from '@/lib/types';
import { Loader } from 'lucide-react';

interface LoadingStatesProps {
  streamingState: StreamingState;
  isStreaming: boolean;
}

const phaseStatusMap: Record<StreamingState['phase'], string> = {
  idle: 'Waiting for a question',
  plan: 'Thinking through your request...',
  urls: 'Searching trusted sources...',
  answer: 'Generating answer...',
  citations: 'Compiling citations...',
};

export const LoadingStates = ({ streamingState, isStreaming }: LoadingStatesProps) => {
  if (
    !isStreaming &&
    !streamingState.planText &&
    streamingState.phase === 'idle' &&
    !streamingState.error
  ) {
    return null;
  }

  const planSteps =
    streamingState.planText?.match(/.{1,80}(?:\s|$)/g)?.map((step) => step.trim()) ?? [];

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 text-sm font-medium text-slate-500">
        {isStreaming && <Loader size={16} className="animate-spin text-[#0b7a8f]" />}
        <span>{phaseStatusMap[streamingState.phase]}</span>
      </div>

      {planSteps.length > 0 && (
        <div className="rounded-2xl border border-slate-100 bg-slate-50/80 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Plan
          </p>
          <ul className="mt-3 space-y-2 text-sm text-slate-600">
            {planSteps.map((step, index) => (
              <li key={`${step}-${index}`} className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[#0b7a8f]" />
                {step}
              </li>
            ))}
          </ul>
        </div>
      )}

      {streamingState.error && (
        <div className="flex gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {streamingState.error}
        </div>
      )}
    </div>
  );
};
