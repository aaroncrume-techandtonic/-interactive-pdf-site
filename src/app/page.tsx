import sectionsConfig from '../../sections.config.json';
import { SectionsConfig } from '@/lib/types';
import PDFScrollyteller from '@/components/PDFScrollyteller';

export default function Home() {
  const config = sectionsConfig as SectionsConfig;

  return (
    <main>
      <PDFScrollyteller config={config} />
    </main>
  );
}
