import React from 'react';
import { track } from '../utils/track';
import { GetStaticProps } from 'next';
import Link from 'next/link';
import { useRouter } from 'next/router';
import fs from 'fs';
import path from 'path';
import Layout from '../components/Layout';
import Navigation from '../components/Navigation';
import Footer from '../components/Footer';
import SearchableChart from '../components/SearchableChart';
import { getLocalizedLink } from '../utils/i18n';
import { getLatestModifiedDate } from '../utils/dateHelpers';
import type { OvenRow } from '../components/OvenSettingsTranslator';

interface TemperatureItem {
    c: number;
    f: number;
    isTier1: boolean;
}

interface ChartPageProps {
    lastUpdatedIso: string;
    temperatureData: TemperatureItem[];
    t: any;
    ovenRows: OvenRow[];
}

export default function TemperatureChartPage({ lastUpdatedIso, temperatureData, t, ovenRows }: ChartPageProps) {
    const router = useRouter();
    const { locale = 'en' } = router;

    return (
        <Layout
            seo={{
                title: t.seo_title,
                description: t.seo_description,
                alternates: [
                    { href: 'https://ctofconverter.com/celsius-to-fahrenheit-chart', hreflang: 'x-default' },
                    { href: 'https://ctofconverter.com/celsius-to-fahrenheit-chart', hreflang: 'en' },
                ],
            }}
        >
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                    __html: JSON.stringify({
                        "@context": "https://schema.org",
                        "@graph": [
                            {
                                "@type": "WebPage",
                                "@id": `https://ctofconverter.com${locale !== 'en' ? `/${locale}` : ''}/celsius-to-fahrenheit-chart`,
                                "url": `https://ctofconverter.com${locale !== 'en' ? `/${locale}` : ''}/celsius-to-fahrenheit-chart`,
                                "name": t.seo_title,
                                "description": t.seo_description,
                                "dateModified": lastUpdatedIso,
                                "mainEntityOfPage": {
                                    "@type": "WebPage",
                                    "@id": `https://ctofconverter.com${locale !== 'en' ? `/${locale}` : ''}/celsius-to-fahrenheit-chart`
                                }
                            },
                            {
                                "@type": "FAQPage",
                                "mainEntity": [
                                    {
                                        "@type": "Question",
                                        "name": t.faq_q1,
                                        "acceptedAnswer": {
                                            "@type": "Answer",
                                            "text": t.faq_a1
                                        }
                                    },
                                    {
                                        "@type": "Question",
                                        "name": t.faq_q2,
                                        "acceptedAnswer": {
                                            "@type": "Answer",
                                            "text": t.faq_a2
                                        }
                                    }
                                ]
                            },
                            {
                                "@type": "BreadcrumbList",
                                "itemListElement": [
                                    {
                                        "@type": "ListItem",
                                        "position": 1,
                                        "name": t.breadcrumb_home,
                                        "item": `https://ctofconverter.com${locale !== 'en' ? `/${locale}` : ''}/`
                                    },
                                    {
                                        "@type": "ListItem",
                                        "position": 2,
                                        "name": t.breadcrumb_chart,
                                        "item": `https://ctofconverter.com${locale !== 'en' ? `/${locale}` : ''}/celsius-to-fahrenheit-chart`
                                    }
                                ]
                            }
                        ]
                    })
                }}
            />

            <div dir={locale === 'ar' ? 'rtl' : 'ltr'} className={`chart-page ${locale === 'ar' ? 'font-ar' : ''}`}>
                <header className="site-header">
                    <div className="container">
                        <div className="site-logo">
                            <Link href={getLocalizedLink('/', locale)} aria-label={`${t.breadcrumb_home} - Celsius to Fahrenheit Converter`}>
                                <span aria-hidden="true">C to F Converter</span>
                                <span className="sr-only">Celsius to Fahrenheit Converter</span>
                            </Link>
                        </div>
                    </div>
                </header>

                <Navigation />

                <main id="main-content" className="container">
                    <nav aria-label="Breadcrumb navigation" className="breadcrumb-nav">
                        <ol className="breadcrumb">
                            <li><Link href={getLocalizedLink('/', locale)}>{t.breadcrumb_home}</Link></li>
                            <li aria-current="page">{t.breadcrumb_chart}</li>
                        </ol>
                    </nav>

                    <section className="hero-section">
                        <div className="kicker">{t.hero_kicker}</div>
                        <h1>{t.hero_h1}</h1>
                        <p className="description-intro">
                            {t.hero_desc}
                        </p>
                    </section>

                    <section className="article-content">
                        <h2>{t.section1_h2}</h2>
                        <p>
                            <strong>{t.section1_c_label}</strong> {t.section1_c_text}
                        </p>
                        <p>
                            <strong>{t.section1_f_label}</strong> {t.section1_f_text}
                        </p>
                    </section>

                    <p className="description-intro" style={{ marginBottom: '1rem' }}>
                        {t.snippet_hook}
                    </p>

                    <SearchableChart initialData={temperatureData} locale={locale} t={t} />

                    <div className="download-cta">
                        <div className="cta-icon">📄</div>
                        <div className="cta-text">
                            <h3>{t.download_h3}</h3>
                            <p>{t.download_p}</p>
                        </div>
                        <a href="/downloads/celsius-to-fahrenheit-chart.pdf" download className="download-btn" onClick={() => track('chart_download', { file: 'celsius-to-fahrenheit-chart.pdf', page: 'celsius-to-fahrenheit-chart' })}>
                            {t.download_btn}
                        </a>
                    </div>

                    {false && (
                    <table style={{ display: 'none' }} aria-hidden="true">
                        <thead>
                            <tr><th>{t.th_c}</th><th>{t.th_f}</th></tr>
                        </thead>
                        <tbody>
                            {temperatureData.filter(i => i.c % 10 === 0).map(item => (
                                <tr key={`hidden-${item.c}`}><td>{item.c}°C</td><td>{item.f}°F</td></tr>
                            ))}
                        </tbody>
                    </table>
                    )}

                    <section className="article-content">
                        <h2>{t.section2_h2}</h2>
                        <p>
                            {t.section2_p}
                        </p>

                        <h3>{t.section2_h3_formula}</h3>
                        <p>
                            {t.section2_p_formula1}<Link href={getLocalizedLink('/c-to-f-calculator', locale)}>{t.section2_p_formula2}</Link>{t.section2_p_formula3}
                        </p>

                        <h3>{t.section2_h3_benchmarks}</h3>
                        <ul className="info-list">
                            <li><strong>{t.section2_abs_zero}</strong>: -273.15°C / -459.67°F</li>
                            <li><strong>{t.section2_water_freezes}</strong>: 0°C / 32°F</li>
                            <li><strong>{t.section2_human_body}</strong>: 37°C / 98.6°F</li>
                            <li><strong>{t.section2_water_boils}</strong>: 100°C / 212°F</li>
                        </ul>

                        <p>
                            {t.section2_fever_link_1}<Link href={getLocalizedLink('/body-temperature-chart-fever-guide', locale)}>{t.section2_fever_link_2}</Link>{t.section2_fever_link_3}
                        </p>

                        <h2>{t.section3_h2}</h2>
                        <p>{t.section3_p}</p>
                        <ul className="info-list">
                            <li>{t.section3_use1}</li>
                            <li>{t.section3_use2}</li>
                            <li>{t.section3_use3}</li>
                            <li>{t.section3_use4}</li>
                        </ul>

                        <h3>Popular oven temperature: 175°C</h3>
                        <p>
                            175°C equals <strong>347°F</strong> — not the 350°F printed in American recipes (350°F = 177°C).
                            The full <Link href={getLocalizedLink('/175-c-to-f', locale)}>175°C to Fahrenheit oven guide</Link> covers
                            fan oven (155°C) and air fryer equivalents, Gas Mark conversion, UK baking times and troubleshooting.
                        </p>

                        <h2>{t.terms_h2}</h2>
                        <p>{t.terms_p}</p>
                        <div className="terms-table-wrap">
                            <table className="terms-table">
                                <thead>
                                    <tr>
                                        <th scope="col">{t.terms_th_term}</th>
                                        <th scope="col">{t.terms_th_gm}</th>
                                        <th scope="col">{t.terms_th_c}</th>
                                        <th scope="col">{t.terms_th_f}</th>
                                        <th scope="col">{t.terms_th_fan}</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {ovenRows.map((row) => (
                                        <tr key={row.gas_mark}>
                                            <td>{row.descriptor}</td>
                                            <td>{row.gas_mark}</td>
                                            <td>{row.conventional_c} °C</td>
                                            <td>{row.conventional_f} °F</td>
                                            <td>{row.fan_c} °C</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <p className="terms-note">{t.terms_note_fan}</p>
                        <p className="terms-note">
                            {t.terms_source}{' '}
                            <a href="/data/oven-conversions.json">oven-conversions.json</a>
                        </p>

                        <p style={{ marginTop: '2rem', fontStyle: 'italic', color: '#4a5568' }}>
                            {t.trust_signal}
                        </p>
                    </section>
                </main>

                <Footer lastUpdated={lastUpdatedIso} />

                <style jsx>{`
                    .container { max-width: 1000px; margin: 0 auto; padding: 0 1.5rem; }
                    .hero-section { text-align: center; padding: 3rem 0; border-bottom: 1px solid #edf2f7; margin-bottom: 2rem; }
                    .kicker { color: #3182ce; font-weight: 700; text-transform: uppercase; letter-spacing: 0.1em; font-size: 0.9rem; margin-bottom: 0.5rem; }
                    h1 { font-size: 2.5rem; color: #1a202c; margin-bottom: 1.5rem; }
                    .description-intro { font-size: 1.15rem; line-height: 1.8; color: #4a5568; max-width: 800px; margin: 0 auto; }

                    /* Download Section */
                    .download-cta { display: flex; align-items: center; gap: 2rem; background: #2d3748; color: #fff; padding: 2rem; border-radius: 16px; margin: 3rem 0; }
                    .cta-icon { font-size: 2.5rem; }
                    .cta-text h3 { margin: 0 0 0.5rem 0; color: #fff; }
                    .cta-text p { margin: 0; color: #cbd5e0; font-size: 0.95rem; }
                    .download-btn { background: #3182ce; color: #fff; padding: 0.75rem 1.5rem; border-radius: 8px; font-weight: 700; text-decoration: none; transition: background 0.2s; white-space: nowrap; }
                    .download-btn:hover { background: #2b6cb0; }

                    /* Article Content */
                    .article-content { padding: 3rem 0; border-top: 1px solid #edf2f7; }
                    h2 { font-size: 1.75rem; color: #1a202c; margin-bottom: 1.5rem; }
                    h3 { font-size: 1.3rem; color: #2d3748; margin-top: 2rem; margin-bottom: 1rem; }
                    p { font-size: 1.1rem; line-height: 1.75; color: #4a5568; margin-bottom: 1.5rem; }
                    .info-list { margin-bottom: 2rem; padding-left: 1.5rem; }
                    .info-list li { margin-bottom: 0.75rem; color: #4a5568; font-size: 1.05rem; }

                    /* Old recipe terms table */
                    .terms-table-wrap { overflow-x: auto; margin-bottom: 1rem; }
                    .terms-table { width: 100%; border-collapse: collapse; background: #ffffff; }
                    .terms-table th, .terms-table td { border: 1px solid #e2e8f0; padding: 0.55rem 0.75rem; text-align: left; font-size: 1rem; color: #2d3748; }
                    .terms-table th { background: #f7fafc; font-weight: 700; color: #1a202c; }
                    .terms-table tbody tr:nth-child(even) { background: #f8fafc; }
                    .terms-note { font-size: 0.9rem; color: #718096; margin-bottom: 0.5rem; }

                    @media (max-width: 768px) {
                        .download-cta { flex-direction: column; text-align: center; gap: 1rem; }
                        h1 { font-size: 1.8rem; }
                    }
                `}</style>
            </div>
        </Layout>
    );
}

export const getStaticProps: GetStaticProps = async ({ locale = 'en' }) => {
    const lastUpdatedIso = getLatestModifiedDate([
        'pages/celsius-to-fahrenheit-chart.tsx',
        `locales/${locale}/celsius-to-fahrenheit-chart.json`
    ]);

    // Load translations: English base first, then deep-merge locale overlay.
    // 2026-11-06 fix (方案 A，与 fan-oven-conversion-chart.tsx 同模式)：本页原逻辑
    // 「有本地文件就整份替换」——新增 terms_* 键只写入 en 后，9 个 locale 版渲染出
    // 空 h2 与空表头。英语兜底让未来任何新增键自动有底稿，不再依赖逐 locale 补齐。
    const deepMerge = (target: Record<string, unknown>, source: Record<string, unknown>): Record<string, unknown> => {
        for (const key of Object.keys(source)) {
            if (source[key] instanceof Object && target[key] instanceof Object) {
                deepMerge(target[key] as Record<string, unknown>, source[key] as Record<string, unknown>);
            } else {
                target[key] = source[key];
            }
        }
        return target;
    };

    let t: Record<string, unknown> = {};
    try {
        const readJSON = (loc: string) => {
            const filePath = path.join(process.cwd(), 'locales', loc, 'celsius-to-fahrenheit-chart.json');
            return fs.existsSync(filePath) ? JSON.parse(fs.readFileSync(filePath, 'utf8')) : {};
        };
        const enBase = readJSON('en');
        t = locale === 'en' ? enBase : deepMerge(JSON.parse(JSON.stringify(enBase)), readJSON(locale));
    } catch (error) {
        console.error('Error loading translations:', error);
    }

    const temperatureData = [];
    for (let c = -50; c <= 150; c++) {
        const f = (c * 1.8) + 32;
        temperatureData.push({
            c,
            f: parseFloat(f.toFixed(1)),
            isTier1: [0, 4, 20, 37, 47, 75, 100].includes(c)
        });
    }

    // Oven terms table data — single source: config/datasets/oven-conversions.json (同翻译器，零硬编码温度)
    let ovenRows: OvenRow[] = [];
    try {
        const ds = JSON.parse(
            fs.readFileSync(path.join(process.cwd(), 'config', 'datasets', 'oven-conversions.json'), 'utf8')
        );
        ovenRows = ds.rows;
    } catch {
        ovenRows = [];
    }

    return {
        props: {
            lastUpdatedIso,
            temperatureData,
            t,
            ovenRows,
        },
    };
};
