import type { Metadata } from 'next';
import { JournalIndex } from '@/components/journal/JournalIndex';

export const metadata: Metadata = {
  title: 'Журнал о ловле и снастях',
  description:
    'Статьи OMUT о спиннинге, фидере и поплавочной ловле: как читать рельеф и течение, подбирать вес кормушки, огружать поплавок и ухаживать за снастями.',
  alternates: { canonical: '/journal' },
  openGraph: {
    url: '/journal',
    title: 'Журнал о ловле и снастях — ОМУТ',
    description: 'Практические разборы техники ловли и снастей от редакции концепт-проекта OMUT.',
  },
};

export default function JournalPage() {
  return <JournalIndex />;
}
