import fs from 'fs';
import path from 'path';
import { useMemo } from 'react';
import type { GetStaticProps } from 'next';
import Link from 'next/link';

import { FahrenheitToCelsiusPage } from '../components/FahrenheitToCelsiusPage';
import pageStyles from '../styles/TemperatureTemplate.module.css';
import { getLatestModifiedDate } from '../utils/dateHelpers';

const FAHRENHEIT = 102;
const CANONICAL_URL = 'https://ctofconverter.com/102-f-to-c';
const DISCLAIMER = 'This information is not a substitute for professional medical advice. In emergencies, call 911 immediately.';

interface Row3 { source: string; range: string; kind: string }
interface AgeRow { group: string; line: string; action: string }
interface Step { step: string; calculation: string }

interface PageTranslation {
  page: {
    metaTitle: string; metaDescription: string; headerTitle: string;
    tagline: string; resultHeader: string; customIntro: string;
  };
  sections: {
    bands: {
      title: string; intro: string;
      table: { title: string; headers: { source: string; range: string; kind: string }; rows: Row3[]; note: string };
      sources: string;
    };
    infant: {
      title: string; intro: string;
      table: { title: string; headers: { group: string; line: string; action: string }; rows: AgeRow[]; note: string };
    };
    duration: { title: string; intro: string };
    formula: { title: string; intro: string; formula: string; steps: Step[]; note: string };
  };
  faq: Array<{ question: string; answer: string }>;
}

export const getStaticProps: GetStaticProps = async () => {
  const lastUpdatedIso = getLatestModifiedDate([
    'pages/102-f-to-c.tsx', 'locales/en/102-f-to-c.json',
  ]);
  const filePath = path.join(process.cwd(), 'locales', 'en', '102-f-to-c.json');
  const pageTrans: PageTranslation = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  return { props: { lastUpdatedIso, pageTrans } };
};

export default function Temperature102FtoC({ lastUpdatedIso, pageTrans }: {
  lastUpdatedIso: string; pageTrans: PageTranslation;
}) {
  const pageT = useMemo(() => pageTrans, [pageTrans]);
  const customSections = useMemo(() => (
    <>
      <section className={pageStyles.box}>
        <h2 className={pageStyles.boxTitle}>{pageT.sections.bands.title}</h2>
        <p className={pageStyles.sectionText}>{pageT.sections.bands.intro}</p>
        <h3 className={pageStyles.boxTitle}>{pageT.sections.bands.table.title}</h3>
        <div className={pageStyles.customTableWrap}>
          <table className={pageStyles.customTable}>
            <thead><tr>
              <th scope="col">{pageT.sections.bands.table.headers.source}</th>
              <th scope="col">{pageT.sections.bands.table.headers.range}</th>
              <th scope="col">{pageT.sections.bands.table.headers.kind}</th>
            </tr></thead>
            <tbody>
              {pageT.sections.bands.table.rows.map((r) => (
                <tr key={r.source}><td><strong>{r.source}</strong></td><td>{r.range}</td><td>{r.kind}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className={pageStyles.noteBox}>{pageT.sections.bands.table.note}</div>
        <div className={pageStyles.noteBox}>{pageT.sections.bands.sources}</div>
      </section>

      <section className={pageStyles.box}>
        <h2 className={pageStyles.boxTitle}>{pageT.sections.infant.title}</h2>
        <p className={pageStyles.sectionText}>{pageT.sections.infant.intro}</p>
        <h3 className={pageStyles.boxTitle}>{pageT.sections.infant.table.title}</h3>
        <div className={pageStyles.customTableWrap}>
          <table className={pageStyles.customTable}>
            <thead><tr>
              <th scope="col">{pageT.sections.infant.table.headers.group}</th>
              <th scope="col">{pageT.sections.infant.table.headers.line}</th>
              <th scope="col">{pageT.sections.infant.table.headers.action}</th>
            </tr></thead>
            <tbody>
              {pageT.sections.infant.table.rows.map((r) => (
                <tr key={r.group}><td><strong>{r.group}</strong></td><td>{r.line}</td><td>{r.action}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className={pageStyles.noteBox}>{pageT.sections.infant.table.note}</div>
      </section>

      <section className={pageStyles.box}>
        <h2 className={pageStyles.boxTitle}>{pageT.sections.duration.title}</h2>
        <p className={pageStyles.sectionText}>{pageT.sections.duration.intro}</p>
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
          <li><Link href="/body-temperature-chart-fever-guide" className={pageStyles.sectionLink}>Body Temperature and Fever Guide</Link>{' '}- full fever lines and emergency signs by age</li>
          <li><Link href="/100-f-to-c" className={pageStyles.sectionLink}>100°F to Celsius</Link>{' '}- why 37.78°C sits between two published lines</li>
          <li><Link href="/103-f-to-c" className={pageStyles.sectionLink}>103°F to Celsius</Link>{' '}- the adult care line at 39.4°C</li>
          <li><Link href="/fahrenheit-to-celsius" className={pageStyles.sectionLink}>Fahrenheit to Celsius Guide</Link>{' '}- conversion method and reference table</li>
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
