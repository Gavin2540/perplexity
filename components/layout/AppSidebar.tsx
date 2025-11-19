'use client';

import {
  Bookmark,
  Compass,
  Home,
  LineChart,
  MessageCircle,
  Plus,
  Sparkles,
  UserCircle2,
} from 'lucide-react';
import Link from 'next/link';

interface NavItem {
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  href?: string;
  isActive?: boolean;
}

const primaryNav: NavItem[] = [
  { label: 'Home', icon: Home, isActive: true },
  { label: 'Discover', icon: Compass },
  { label: 'Spaces', icon: MessageCircle },
  { label: 'Finance', icon: LineChart },
];

export const AppSidebar = () => {
  return (
    <aside className="hidden md:flex w-20 shrink-0 flex-col items-center border-r border-slate-200 bg-[#fbfaf7] pb-8 pt-6 text-slate-600">
      <div className="flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-white text-sm font-semibold text-[#0b7a8f] shadow-sm">
        <Sparkles className="h-4 w-4" />
      </div>

      <button className="mt-6 flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition hover:border-slate-300 hover:text-slate-900">
        <Plus className="h-5 w-5" />
      </button>

      <nav className="mt-8 flex w-full flex-col items-center gap-6">
        {primaryNav.map((item) => (
          <Link
            key={item.label}
            href={item.href || '#'}
            className={`group flex h-10 w-10 items-center justify-center rounded-full border transition ${
              item.isActive
                ? 'border-[#0b7a8f]/30 bg-[#0b7a8f]/10 text-[#0b7a8f]'
                : 'border-transparent bg-transparent text-slate-500 hover:border-slate-200 hover:bg-white'
            }`}
            aria-label={item.label}
          >
            <item.icon className="h-5 w-5" />
          </Link>
        ))}
      </nav>

      <div className="mt-auto flex flex-col items-center gap-5 text-slate-400">
        <button
          className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white transition hover:text-slate-700"
          aria-label="Notifications"
        >
          <Bookmark className="h-4 w-4" />
        </button>
        <div className="flex h-12 w-12 items-center justify-center rounded-full border border-slate-200 bg-white text-[#0b7a8f]">
          <UserCircle2 className="h-6 w-6" />
        </div>
        <button className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 transition hover:text-slate-800">
          <Sparkles className="h-4 w-4" />
        </button>
      </div>
    </aside>
  );
};

