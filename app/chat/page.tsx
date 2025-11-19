import { Suspense } from 'react';
import ChatPageContent from './ChatPageContent';
import { AppShell } from '@/components/layout/AppShell';

export default function ChatPage() {
  return (
    <AppShell showBanner={false}>
      <Suspense fallback={<div className="p-10 text-slate-500">Loading chat...</div>}>
        <ChatPageContent />
      </Suspense>
    </AppShell>
  );
}
