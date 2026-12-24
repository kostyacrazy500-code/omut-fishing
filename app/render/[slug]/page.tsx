import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getProduct } from '@/lib/products';
import { RenderStage } from './RenderStage';

export const metadata: Metadata = {
  title: 'Студия рендера OMUT',
  robots: { index: false, follow: false },
};

export const dynamic = 'force-dynamic';

export default async function RenderPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ view?: string }>;
}) {
  const { slug } = await params;
  const { view } = await searchParams;
  const product = getProduct(slug);
  if (!product) notFound();
  const colorway = product.colorways[0];
  const v = view === 'b' ? 'b' : 'a';

  return (
    <main className="packshot" aria-label={`Студийный рендер: ${product.name}`}>
      <div className="packshot-bg" aria-hidden="true">
        <div className="packshot-glow" />
        <svg className="packshot-rings" viewBox="0 0 900 1125" fill="none" preserveAspectRatio="xMidYMid slice">
          <circle cx="450" cy="600" r="170" stroke="rgba(159,219,201,0.16)" />
          <circle cx="450" cy="600" r="290" stroke="rgba(159,219,201,0.12)" />
          <circle cx="450" cy="600" r="410" stroke="rgba(159,219,201,0.085)" />
          <circle cx="450" cy="600" r="540" stroke="rgba(159,219,201,0.06)" />
          <path d="M0 868 C 180 840, 300 880, 450 862 S 720 836, 900 866" stroke="rgba(159,219,201,0.16)" />
          <path d="M0 900 C 200 876, 320 912, 470 892 S 730 872, 900 898" stroke="rgba(159,219,201,0.09)" />
          <path d="M0 930 C 220 908, 340 942, 500 922 S 740 904, 900 928" stroke="rgba(159,219,201,0.055)" />
        </svg>
        <span className="packshot-coord">60°02′N · 31°18′E</span>
        <span className="packshot-depth">DEPTH 04.2</span>
      </div>
      <RenderStage model={product.model} colorway={colorway} view={v} />
    </main>
  );
}
