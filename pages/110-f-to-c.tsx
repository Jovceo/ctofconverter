import fs from 'fs';
import path from 'path';
import { useMemo } from 'react';
import type { GetStaticProps } from 'next';
import Link from 'next/link';

import { FahrenheitToCelsiusPage } from '../components/FahrenheitToCelsiusPage';
import pageStyles from '../styles/TemperatureTemplate.module.css';
import { getLatestModifiedDate } from '../utils/dateHelpers';

const FAHRENHEIT = 110;
const CANONICAL_URL = 'https://ctofconverter.com/110-f-to-c';
const DISCLAIMER = 'This information is not a substitute for professional medical advice. In emergencies, call 911 immediately.';

interface SrcRow { source: string; line: string; meaning: string }
interface Step { step: string; calculation: string }

interface PageTranslation {
  page: {
    metaTitle: string; metaDescription: string; headerTitle: string;
    tagline: string; resultHeader: string; customIntro: string;
  };
  sections: {
    lines: {
      title: string; intro: string;
      table: { title: string; headers: { source: string; line: string; meaning: string }; rows: SrcRow[]; note: string };
      sources: string;
    };
    emergency: { title: string; intro: string; steps: string[] };
    signs: { title: string; intro: string };
    formula: { title: string; intro: string; formula: string; steps: Step[]; note: string };
  };
  faq: Array<{ question: string; answer: string }>;
}

export const getStaticProps: GetStaticProps = async () => {
  const lastUpdatedIso = getLatestModifiedDate([
    'pages/110-f-to-c.tsx', 'locales/en/110-f-to-c.json',
  ]);
  const filePath = path.join(process.cwd(), 'locales', 'en', '110-f-to-c.json');
  const pageTrans: PageTranslation = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  return { props: { lastUpdatedIso, pageTrans } };
};

export default function Temperature110FtoC({ lastUpdatedIso, pageTrans }: {
  lastUpdatedIso: string; pageTrans: PageTranslation;
}) {
  const pageT = useMemo(() => pageTrans, [pageTrans]);
  const customSections = useMemo(() => (
    <>
      <section className={pageStyles.box}>
        <h2 className={pageStyles.boxTitle}>{pageT.sections.lines.title}</h2>
        <p className={pageStyles.sectionText}>{pageT.sections.lines.intro}</p>
        <h3 className={pageStyles.boxTitle}>{pageT.sections.lines.table.title}</h3>
        <div className={pageStyles.customTableWrap}>
          <table className={pageStyles.customTable}>
            <thead><tr>
              <th scope="col">{pageT.sections.lines.table.headers.source}</th>
              <th scope="col">{pageT.sections.lines.table.headers.line}</th>
              <th scope="col">{pageT.sections.lines.table.headers.meaning}</th>
            </tr></thead>
            <tbody>
              {pageT.sections.lines.table.rows.map((r) => (
                <tr key={r.source}><td><strong>{r.source}</strong></td><td>{r.line}</td><td>{r.meaning}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className={pageStyles.noteBox}>{pageT.sections.lines.table.note}</div>
        <div className={pageStyles.noteBox}>{pageT.sections.lines.sources}</div>
      </section>

      <section className={pageStyles.box}>
        <h2 className={pageStyles.boxTitle}>{pageT.sections.emergency.title}</h2>
        <p className={pageStyles.sectionText}>{pageT.sections.emergency.intro}</p>
        <ul className={pageStyles.customList}>
          {pageT.sections.emergency.steps.map((s) => <li key={s}>{s}</li>)}
        </ul>
      </section>

      <section className={pageStyles.box}>
        <h2 className={pageStyles.boxTitle}>{pageT.sections.signs.title}</h2>
        <p className={pageStyles.sectionText}>{pageT.sections.signs.intro}</p>
      </section>

      <section className={pageStyles.box}>
        <h2 className={pageStyles.boxTitle}>{pageT.sections.formula.title}</h2>
        <p className={pageStyles.sectionText}>{pageT.sections.formula.intro}</p>
        <div className={pageStyles.noteBox}><strong>{pageT.sections.formula.formula}</strong></div>
        <ol className={pageStyles.customList}>
          {pageT.sections.formula.steps.map((s) => (
            <li key={s.step}><strong>{s.step}</strong>: {s.calculation}</li>
          ))}
        </ol>
        <p className={pageStyles.sectionText}>{pageT.sections.formula.note}</p>
      </section>

      <section className={pageStyles.box}>
        <h2 className={pageStyles.boxTitle}>Related Resources</h2>
        <ul className={pageStyles.customList}>
          <li><Link href="/body-temperature-chart-fever-guide" className={pageStyles.sectionLink}>Body Temperature and Fever Guide</Link>{' '}- emergency signs and action lines</li>
          <li><Link href="/105-f-to-c" className={pageStyles.sectionLink}>105°F to Celsius</Link>{' '}- the 40°C red-flag line</li>
          <li><Link href="/fever-temperature-chart" className={pageStyles.sectionLink}>Fever Temperature Chart</Link>{' '}- conversions across the fever range</li>
          <li><Link href="/c-to-f-calculator" className={pageStyles.sectionLink}>Celsius to Fahrenheit Calculator</Link>{' '}- convert any temperature</li>
        </ul>
      </section>
    </>
  ), [pageT]);

  return (
    <FahrenheitToCelsiusPage
      fahrenheit={FAHRENHEIT}
      canonicalUrl={CANONICAL_URL}
      lastUpdated={lastUpdatedIso}
      customMetaTitle={pageT.page.metaTitle}
      customMetaDescription={pageT.page.metaDescription}
      customHeaderTitle={pageT.page.headerTitle}
      customTagline={pageT.page.tagline}
      customResultHeader={pageT.page.resultHeader}
      customIntro={pageT.page.customIntro}
      customSections={customSections}
      faq={pageT.faq}
      customDisclaimer={DISCLAIMER}
    />
  );
}
