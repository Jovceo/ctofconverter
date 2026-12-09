import fs from 'fs';
import path from 'path';
import { useMemo } from 'react';
import type { GetStaticProps } from 'next';
import Link from 'next/link';

import { FahrenheitToCelsiusPage } from '../components/FahrenheitToCelsiusPage';
import pageStyles from '../styles/TemperatureTemplate.module.css';
import { getLatestModifiedDate } from '../utils/dateHelpers';

const FAHRENHEIT = 190;
const CANONICAL_URL = 'https://ctofconverter.com/190-f-to-c';

interface UseRow { use: string; range: string; note: string }
interface SafetyRow { product: string; fahrenheit: string; celsius: string }
interface Step { step: string; calculation: string }

interface PageTranslation {
  page: {
    metaTitle: string; metaDescription: string; headerTitle: string;
    tagline: string; resultHeader: string; customIntro: string;
  };
  sections: {
    uses: {
      title: string; intro: string;
      table: { title: string; headers: { use: string; range: string; note: string }; rows: UseRow[]; note: string };
    };
    safety: {
      title: string; intro: string;
      table: { title: string; headers: { product: string; fahrenheit: string; celsius: string }; rows: SafetyRow[]; note: string };
    };
    context: { title: string; intro: string };
    formula: { title: string; intro: string; formula: string; steps: Step[]; note: string };
  };
  faq: Array<{ question: string; answer: string }>;
}

export const getStaticProps: GetStaticProps = async () => {
  const lastUpdatedIso = getLatestModifiedDate([
    'pages/190-f-to-c.tsx', 'locales/en/190-f-to-c.json',
  ]);
  const filePath = path.join(process.cwd(), 'locales', 'en', '190-f-to-c.json');
  const pageTrans: PageTranslation = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  return { props: { lastUpdatedIso, pageTrans } };
};

export default function Temperature190FtoC({ lastUpdatedIso, pageTrans }: {
  lastUpdatedIso: string; pageTrans: PageTranslation;
}) {
  const pageT = useMemo(() => pageTrans, [pageTrans]);
  const customSections = useMemo(() => (
    <>
      <section className={pageStyles.box}>
        <h2 className={pageStyles.boxTitle}>{pageT.sections.uses.title}</h2>
        <p className={pageStyles.sectionText}>{pageT.sections.uses.intro}</p>
        <h3 className={pageStyles.boxTitle}>{pageT.sections.uses.table.title}</h3>
        <div className={pageStyles.customTableWrap}>
          <table className={pageStyles.customTable}>
            <thead><tr>
              <th scope="col">{pageT.sections.uses.table.headers.use}</th>
              <th scope="col">{pageT.sections.uses.table.headers.range}</th>
              <th scope="col">{pageT.sections.uses.table.headers.note}</th>
            </tr></thead>
            <tbody>
              {pageT.sections.uses.table.rows.map((r) => (
                <tr key={r.use}><td><strong>{r.use}</strong></td><td>{r.range}</td><td>{r.note}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className={pageStyles.noteBox}>{pageT.sections.uses.table.note}</div>
      </section>

      <section className={pageStyles.box}>
        <h2 className={pageStyles.boxTitle}>{pageT.sections.safety.title}</h2>
        <p className={pageStyles.sectionText}>{pageT.sections.safety.intro}</p>
        <h3 className={pageStyles.boxTitle}>{pageT.sections.safety.table.title}</h3>
        <div className={pageStyles.customTableWrap}>
          <table className={pageStyles.customTable}>
            <thead><tr>
              <th scope="col">{pageT.sections.safety.table.headers.product}</th>
              <th scope="col">{pageT.sections.safety.table.headers.fahrenheit}</th>
              <th scope="col">{pageT.sections.safety.table.headers.celsius}</th>
            </tr></thead>
            <tbody>
              {pageT.sections.safety.table.rows.map((r) => (
                <tr key={r.product}><td><strong>{r.product}</strong></td><td>{r.fahrenheit}</td><td>{r.celsius}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className={pageStyles.noteBox}>{pageT.sections.safety.table.note}</div>
      </section>

      <section className={pageStyles.box}>
        <h2 className={pageStyles.boxTitle}>{pageT.sections.context.title}</h2>
        <p className={pageStyles.sectionText}>{pageT.sections.context.intro}</p>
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
          <li><Link href="/375-f-to-c" className={pageStyles.sectionLink}>375°F to Celsius</Link>{' '}- standard baking temperature</li>
          <li><Link href="/oven-temperature-conversion" className={pageStyles.sectionLink}>Oven Temperature Conversion</Link>{' '}- °C, °F, Gas Mark and fan conversions</li>
          <li><Link href="/fan-oven-conversion-chart" className={pageStyles.sectionLink}>Fan Oven Conversion Chart</Link>{' '}- conventional to fan mapping</li>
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
    />
  );
}
