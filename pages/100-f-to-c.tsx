import fs from 'fs';
import path from 'path';
import { useMemo } from 'react';
import type { GetStaticProps } from 'next';
import Link from 'next/link';

import { FahrenheitToCelsiusPage } from '../components/FahrenheitToCelsiusPage';
import pageStyles from '../styles/TemperatureTemplate.module.css';
import { getLatestModifiedDate } from '../utils/dateHelpers';

const FAHRENHEIT = 100;
const CANONICAL_URL = 'https://ctofconverter.com/100-f-to-c';
const DISCLAIMER = 'This information is not a substitute for professional medical advice. In emergencies, call 911 immediately.';

interface PageTranslation {
  page: {
    metaTitle: string;
    metaDescription: string;
    headerTitle: string;
    tagline: string;
    resultHeader: string;
    customIntro: string;
  };
  sections: {
    twoLines: {
      title: string;
      intro: string;
      table: {
        title: string;
        headers: { source: string; line: string; applies: string };
        rows: Array<{ source: string; line: string; applies: string }>;
        note: string;
      };
      sources: string;
    };
    age: {
      title: string;
      intro: string;
      table: {
        title: string;
        headers: { group: string; line: string; action: string };
        rows: Array<{ group: string; line: string; action: string }>;
        note: string;
      };
    };
    careLine: { title: string; intro: string; note: string };
    formula: {
      title: string;
      intro: string;
      formula: string;
      steps: Array<{ step: string; calculation: string }>;
      note: string;
    };
  };
  faq: Array<{ question: string; answer: string }>;
}

export const getStaticProps: GetStaticProps = async () => {
  const lastUpdatedIso = getLatestModifiedDate([
    'pages/100-f-to-c.tsx',
    'locales/en/100-f-to-c.json',
  ]);

  const filePath = path.join(process.cwd(), 'locales', 'en', '100-f-to-c.json');
  const pageTrans: PageTranslation = JSON.parse(fs.readFileSync(filePath, 'utf8'));

  return { props: { lastUpdatedIso, pageTrans } };
};

export default function Temperature100FtoC({
  lastUpdatedIso,
  pageTrans,
}: {
  lastUpdatedIso: string;
  pageTrans: PageTranslation;
}) {
  const pageT = useMemo(() => pageTrans, [pageTrans]);

  const customSections = useMemo(() => (
    <>
      <section className={pageStyles.box}>
        <h2 className={pageStyles.boxTitle}>{pageT.sections.twoLines.title}</h2>
        <p className={pageStyles.sectionText}>{pageT.sections.twoLines.intro}</p>
        <h3 className={pageStyles.boxTitle}>{pageT.sections.twoLines.table.title}</h3>
        <div className={pageStyles.customTableWrap}>
          <table className={pageStyles.customTable}>
            <thead>
              <tr>
                <th scope="col">{pageT.sections.twoLines.table.headers.source}</th>
                <th scope="col">{pageT.sections.twoLines.table.headers.line}</th>
                <th scope="col">{pageT.sections.twoLines.table.headers.applies}</th>
              </tr>
            </thead>
            <tbody>
              {pageT.sections.twoLines.table.rows.map((row) => (
                <tr key={row.source}>
                  <td><strong>{row.source}</strong></td>
                  <td>{row.line}</td>
                  <td>{row.applies}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className={pageStyles.noteBox}>{pageT.sections.twoLines.table.note}</div>
        <div className={pageStyles.noteBox}>{pageT.sections.twoLines.sources}</div>
      </section>

      <section className={pageStyles.box}>
        <h2 className={pageStyles.boxTitle}>{pageT.sections.age.title}</h2>
        <p className={pageStyles.sectionText}>{pageT.sections.age.intro}</p>
        <h3 className={pageStyles.boxTitle}>{pageT.sections.age.table.title}</h3>
        <div className={pageStyles.customTableWrap}>
          <table className={pageStyles.customTable}>
            <thead>
              <tr>
                <th scope="col">{pageT.sections.age.table.headers.group}</th>
                <th scope="col">{pageT.sections.age.table.headers.line}</th>
                <th scope="col">{pageT.sections.age.table.headers.action}</th>
              </tr>
            </thead>
            <tbody>
              {pageT.sections.age.table.rows.map((row) => (
                <tr key={row.group}>
                  <td><strong>{row.group}</strong></td>
                  <td>{row.line}</td>
                  <td>{row.action}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className={pageStyles.noteBox}>{pageT.sections.age.table.note}</div>
      </section>

      <section className={pageStyles.box}>
        <h2 className={pageStyles.boxTitle}>{pageT.sections.careLine.title}</h2>
        <p className={pageStyles.sectionText}>{pageT.sections.careLine.intro}</p>
        <div className={pageStyles.noteBox}>{pageT.sections.careLine.note}</div>
      </section>

      <section className={pageStyles.box}>
        <h2 className={pageStyles.boxTitle}>{pageT.sections.formula.title}</h2>
        <p className={pageStyles.sectionText}>{pageT.sections.formula.intro}</p>
        <div className={pageStyles.noteBox}>
          <strong>{pageT.sections.formula.formula}</strong>
        </div>
        <ol className={pageStyles.customList}>
          {pageT.sections.formula.steps.map((step) => (
            <li key={step.step}>
              <strong>{step.step}</strong>: {step.calculation}
            </li>
          ))}
        </ol>
        <p className={pageStyles.sectionText}>{pageT.sections.formula.note}</p>
      </section>

      <section className={pageStyles.box}>
        <h2 className={pageStyles.boxTitle}>Related Resources</h2>
        <ul className={pageStyles.customList}>
          <li>
            <Link href="/body-temperature-chart-fever-guide" className={pageStyles.sectionLink}>
              Body Temperature and Fever Guide
            </Link>
            {' '}- full fever lines and emergency signs by age
          </li>
          <li>
            <Link href="/fever-temperature-chart" className={pageStyles.sectionLink}>
              Fever Temperature Chart
            </Link>
            {' '}- conversion chart across the fever range
          </li>
          <li>
            <Link href="/fahrenheit-to-celsius" className={pageStyles.sectionLink}>
              Fahrenheit to Celsius Guide
            </Link>
            {' '}- conversion method and reference table
          </li>
          <li>
            <Link href="/c-to-f-calculator" className={pageStyles.sectionLink}>
              Celsius to Fahrenheit Calculator
            </Link>
            {' '}- convert any temperature instantly
          </li>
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
