import fs from 'fs';
import path from 'path';
import { useMemo } from 'react';
import type { GetStaticProps } from 'next';
import Link from 'next/link';

import { FahrenheitToCelsiusPage } from '../components/FahrenheitToCelsiusPage';
import pageStyles from '../styles/TemperatureTemplate.module.css';
import { getLatestModifiedDate } from '../utils/dateHelpers';

const FAHRENHEIT = 36;
const CANONICAL_URL = 'https://ctofconverter.com/36-f-to-c';
const DISCLAIMER = 'This information is not a substitute for professional medical advice. In emergencies, call 911 immediately.';

interface ScaleRow { reading: string; celsius: string; meaning: string }
interface RefRow { fahrenheit: string; celsius: string; context: string }
interface Step { step: string; calculation: string }

interface PageTranslation {
  page: {
    metaTitle: string; metaDescription: string; headerTitle: string;
    tagline: string; resultHeader: string; customIntro: string;
  };
  sections: {
    trap: {
      title: string; intro: string;
      table: { title: string; headers: { reading: string; celsius: string; meaning: string }; rows: ScaleRow[]; note: string };
      sources: string;
    };
    weather: {
      title: string; intro: string;
      table: { title: string; headers: { fahrenheit: string; celsius: string; context: string }; rows: RefRow[]; note: string };
    };
    reverse: { title: string; intro: string; formula: string; steps: Step[]; note: string };
    formula: { title: string; intro: string; formula: string; steps: Step[]; note: string };
  };
  faq: Array<{ question: string; answer: string }>;
}

export const getStaticProps: GetStaticProps = async () => {
  const lastUpdatedIso = getLatestModifiedDate([
    'pages/36-f-to-c.tsx', 'locales/en/36-f-to-c.json',
  ]);
  const filePath = path.join(process.cwd(), 'locales', 'en', '36-f-to-c.json');
  const pageTrans: PageTranslation = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  return { props: { lastUpdatedIso, pageTrans } };
};

export default function Temperature36FtoC({ lastUpdatedIso, pageTrans }: {
  lastUpdatedIso: string; pageTrans: PageTranslation;
}) {
  const pageT = useMemo(() => pageTrans, [pageTrans]);
  const customSections = useMemo(() => (
    <>
      <section className={pageStyles.box}>
        <h2 className={pageStyles.boxTitle}>{pageT.sections.trap.title}</h2>
        <p className={pageStyles.sectionText}>{pageT.sections.trap.intro}</p>
        <h3 className={pageStyles.boxTitle}>{pageT.sections.trap.table.title}</h3>
        <div className={pageStyles.customTableWrap}>
          <table className={pageStyles.customTable}>
            <thead><tr>
              <th scope="col">{pageT.sections.trap.table.headers.reading}</th>
              <th scope="col">{pageT.sections.trap.table.headers.celsius}</th>
              <th scope="col">{pageT.sections.trap.table.headers.meaning}</th>
            </tr></thead>
            <tbody>
              {pageT.sections.trap.table.rows.map((r) => (
                <tr key={r.reading}><td><strong>{r.reading}</strong></td><td>{r.celsius}</td><td>{r.meaning}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className={pageStyles.noteBox}>{pageT.sections.trap.table.note}</div>
        <div className={pageStyles.noteBox}>{pageT.sections.trap.sources}</div>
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
        <h2 className={pageStyles.boxTitle}>{pageT.sections.reverse.title}</h2>
        <p className={pageStyles.sectionText}>{pageT.sections.reverse.intro}</p>
        <div className={pageStyles.noteBox}><strong>{pageT.sections.reverse.formula}</strong></div>
        <ol className={pageStyles.customList}>
          {pageT.sections.reverse.steps.map((s) => (
            <li key={s.step}><strong>{s.step}</strong>: {s.calculation}</li>
          ))}
        </ol>
        <p className={pageStyles.sectionText}>{pageT.sections.reverse.note}</p>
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
          <li><Link href="/39-f-to-c" className={pageStyles.sectionLink}>39°F to Celsius</Link>{' '}- another cold-weather conversion</li>
          <li><Link href="/93-f-to-c" className={pageStyles.sectionLink}>93°F to Celsius</Link>{' '}- hypothermia and heat guidance</li>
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
