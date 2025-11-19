import { ReactNode } from 'react';
import { AppSidebar } from './AppSidebar';

interface AppShellProps {
  children: ReactNode;
  showBanner?: boolean;
}

export const AppShell = ({ children, showBanner = true }: AppShellProps) => {
  return (
    <div className="flex min-h-screen bg-[#f8f9f7] text-slate-900">
      <AppSidebar />
      <div className="flex min-h-screen flex-1 flex-col overflow-hidden">
        {showBanner && (
          <div className="bg-[#0b7a8f] px-4 py-2 text-center text-sm font-medium text-white">
            Finish work faster with Perplexity&apos;s AI browser{' '}
            <a
              href="https://www.perplexity.ai/download"
              target="_blank"
              rel="noreferrer"
              className="underline decoration-white/60 decoration-dashed underline-offset-4 transition hover:decoration-white"
            >
              Download Comet
            </a>
          </div>
        )}
        <div className="flex-1 overflow-hidden">{children}</div>
      </div>
    </div>
  );
};

