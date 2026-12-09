import Link from 'next/link';
import { track } from '../utils/track';
import { useTranslation, getDisplayLocale } from '../utils/i18n';
import { normalizeMigratedUrl } from '../utils/normalizeMigratedUrl';

interface ConversionCard {
  title: string;
  url: string;
  date: string;
}

// 2026-12-09: 只保留最终 URL 仍返回 200 的条目。原先 23 张卡片中 17 张的
// 旧 .html 页已被合并进 hub（migrated-routes.htmlRedirects 里有 301），
// 卡片标题承诺的是具体换算值，落地却是 hub，点击进去对不上。
const conversionCards: ConversionCard[] = [
  { title: '36.5°C to Fahrenheit (97.7°F)', url: '/36-5-c-to-f', date: '2025-11-05' },
  { title: '103°F to Celsius (39.44°C)', url: '/103-f-to-c', date: '2025-08-03' },
  { title: '1°C to Fahrenheit (33.8°F)', url: '/1-c-to-f', date: '2025-07-26' },
  { title: '35°C to Fahrenheit (95°F)', url: '/35-c-to-f', date: '2025-05-23' },
  { title: '13°C to Fahrenheit (55.4°F)', url: '/13-c-to-f', date: '2025-05-21' },
  { title: '39°C to Fahrenheit (102.2°F)', url: '/39-c-to-f', date: '2025-05-06' },
];

const formatDateForLocale = (dateString: string, locale: string) => {
  const date = new Date(dateString);
  const formatter = new Intl.DateTimeFormat(getDisplayLocale(locale), {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  return formatter.format(date);
};

export default function ReferenceSection() {
  const { locale = 'en', pageTranslation } = useTranslation('home');
  const reference = pageTranslation?.reference;

  if (!reference) {
    return null;
  }

  return (
    <section className="reference-section" role="region" aria-labelledby="reference-title">
      <h2 id="reference-title">{reference.title}</h2>
      <div className="update-grid">
        {conversionCards.map((card, index) => (
          <article key={index} className="update-card">
            <p>
              <Link href={normalizeMigratedUrl(card.url)} className="update-title">
                {card.title}
              </Link>
            </p>
            <time dateTime={card.date}>
              {reference.updatedLabel} {formatDateForLocale(card.date, locale)}
            </time>
          </article>
        ))}
      </div>

      <a
        href="https://ctofconverter.com/downloads/celsius-to-fahrenheit-chart.pdf"
        id="download-pdf-btn"
        className="pdf-download-btn"
        aria-label={reference.downloadButton.aria}
        onClick={() =>
          track('chart_download', {
            file: 'celsius-to-fahrenheit-chart.pdf',
            block: 'reference_section',
          })
        }
      >
        <span className="btn-icon">📄</span>
        <span className="btn-text">{reference.downloadButton.text}</span>
      </a>

      <div className="info-cards">
        <div className="info-card">
          <h3>{reference.infoCard.title}</h3>
          {reference.infoCard.paragraphs.map((paragraph: string, idx: number) => (
            <p key={idx}>
              <span dangerouslySetInnerHTML={{ __html: paragraph }} />
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}

