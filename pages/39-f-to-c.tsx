import fs from 'fs';
import path from 'path';
import { useMemo } from 'react';
import type { GetStaticProps } from 'next';
import Link from 'next/link';

import { FahrenheitToCelsiusPage } from '../components/FahrenheitToCelsiusPage';
import pageStyles from '../styles/TemperatureTemplate.module.css';
import { getLatestModifiedDate } from '../utils/dateHelpers';

const FAHRENHEIT = 39;
const CANONICAL_URL = 'https://ctofconverter.com/39-f-to-c';
const DISCLAIMER = 'This information is not a substitute for professional medical advice. In emergencies, call 911 immediately.';

interface GapRow { source: string; line: string; gap: string }
interface WeatherRow { fahrenheit: string; celsius: string; context: string }
interface Step { step: string; calculation: string }

interface PageTranslation {
  page: {
    metaTitle: string; metaDescription: string; headerTitle: string;
    tagline: string; resultHeader: string; customIntro: string;
  };
  sections: {
    notFever: {
      title: string; intro: string;
      table: { title: string; headers: { source: string; line: string; gap: string }; rows: GapRow[]; note: string };
      sources: string;
    };
    weather: {
      title: string; intro: string;
      table: { title: string; headers: { fahrenheit: string; celsius: string; context: string }; rows: WeatherRow[]; note: string };
    };
    cold: { title: string; intro: string };
    formula: { title: string; intro: string; formula: string; steps: Step[]; note: string };
  };
  faq: Array<{ question: string; answer: string }>;
}

export const getStaticProps: GetStaticProps = async () => {
  const lastUpdatedIso = getLatestModifiedDate([
    'pages/39-f-to-c.tsx', 'locales/en/39-f-to-c.json',
  ]);
  const filePath = path.join(process.cwd(), 'locales', 'en', '39-f-to-c.json');
  const pageTrans: PageTranslation = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  return { props: { lastUpdatedIso, pageTrans } };
};

export default function Temperature39FtoC({ lastUpdatedIso, pageTrans }: {
  lastUpdatedIso: string; pageTrans: PageTranslation;
}) {
  const pageT = useMemo(() => pageTrans, [pageTrans]);
  const customSections = useMemo(() => (
    <>
      <section className={pageStyles.box}>
        <h2 className={pageStyles.boxTitle}>{pageT.sections.notFever.title}</h2>
        <p className={pageStyles.sectionText}>{pageT.sections.notFever.intro}</p>
        <h3 className={pageStyles.boxTitle}>{pageT.sections.notFever.table.title}</h3>
        <div className={pageStyles.customTableWrap}>
          <table className={pageStyles.customTable}>
            <thead><tr>
              <th scope="col">{pageT.sections.notFever.table.headers.source}</th>
              <th scope="col">{pageT.sections.notFever.table.headers.line}</th>
              <th scope="col">{pageT.sections.notFever.table.headers.gap}</th>
            </tr></thead>
            <tbody>
              {pageT.sections.notFever.table.rows.map((r) => (
                <tr key={r.source}><td><strong>{r.source}</strong></td><td>{r.line}</td><td>{r.gap}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className={pageStyles.noteBox}>{pageT.sections.notFever.table.note}</div>
        <div className={pageStyles.noteBox}>{pageT.sections.notFever.sources}</div>
      </section>

      <section className={pageStyles.box}>
        <h2 className={pageStyles.boxTitle}>{pageT.sections.weather.title}</h2>
        <p className={pageStyles.sectionText}>{pageT.sections.weather.intro}</p>
        <h3 className={pageStyles.boxTitle}>{pageT.sections.weather.table.title}</h3>
        <div className={pageStyles.customTableWrap}>
          <table className={pageStyles.customTable}>
            <thead><tr>
              <th scope="col">{pageT.sections.weather.table.headers.fahrenheit}</th>
              <th scope="col">{pageT.sections.weather.table.headers.celsius}</th>
              <th scope="col">{pageT.sections.weather.table.headers.context}</th>
            </tr></thead>
            <tbody>
              {pageT.sections.weather.table.rows.map((r) => (
                <tr key={r.fahrenheit}><td><strong>{r.fahrenheit}</strong></td><td>{r.celsius}</td><td>{r.context}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className={pageStyles.noteBox}>{pageT.sections.weather.table.note}</div>
      </section>

      <section className={pageStyles.box}>
        <h2 className={pageStyles.boxTitle}>{pageT.sections.cold.title}</h2>
        <p className={pageStyles.sectionText}>{pageT.sections.cold.intro}</p>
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
          <li><Link href="/36-f-to-c" className={pageStyles.sectionLink}>36°F to Celsius</Link>{' '}- another cold-weather conversion</li>
          <li><Link href="/body-temperature-chart-fever-guide" className={pageStyles.sectionLink}>Body Temperature and Fever Guide</Link>{' '}- fever lines and hypothermia definition</li>
          <li><Link href="/fahrenheit-to-celsius" className={pageStyles.sectionLink}>Fahrenheit to Celsius Guide</Link>{' '}- conversion method and reference table</li>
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
