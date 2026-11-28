import { Swords } from 'lucide-react';
import type { ReactNode } from 'react';

import { PageBanner } from '@/components/common/page-banner';

type MatchBannerProps = { title: string; children?: ReactNode; prominent?: boolean };

export function MatchBanner({ title, children, prominent = false }: MatchBannerProps) {
  return (
    <PageBanner title={title} Icon={Swords} prominent={prominent}>
      {children}
    </PageBanner>
  );
}
