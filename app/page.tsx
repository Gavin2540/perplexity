import { HeroSection } from '@/components/landing/HeroSection';
import { AppShell } from '@/components/layout/AppShell';

export default function Home() {
  return (
    <AppShell showBanner>
      <HeroSection />
    </AppShell>
  );
}
