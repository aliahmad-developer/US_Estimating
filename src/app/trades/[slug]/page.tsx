import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ArrowUpRight, FileText, Grid3X3 } from "lucide-react";
import PageShell from "@/components/layout/page-shell";
import ImageLoadingPlaceholder from "@/components/ui/image-loading-placeholder";
import { pageMetadata } from "@/lib/seo";
import { tradeHref, trades } from "@/features/trades/data/trades";
import { getTradeDetailContent } from "@/features/trades/data/trade-detail-content";
import { tradeArtworkPath } from "@/features/trades/data/trade-artwork-path";
import styles from "./trade-detail.module.css";

type Props = { params: Promise<{ slug: string }> };

/** Trade slugs are curated; unknown paths should not render a generic placeholder. */
export const dynamicParams = false;
export function generateStaticParams() {
  return trades.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const trade = trades.find((item) => item.slug === slug);
  const content = getTradeDetailContent(slug);
  if (!trade || !content) return { robots: { index: false, follow: true } };
  const description = `${trade.name}: explore typical measured scope, project documents and quantity takeoff deliverables. Scope varies by drawings and project requirements.`;
  return pageMetadata({
    title: `${trade.name} — Construction Takeoffs & Estimating`,
    description,
    path: tradeHref(trade),
  });
}

export default async function TradeDetailPage({ params }: Props) {
  const { slug } = await params;
  const trade = trades.find((item) => item.slug === slug);
  const detail = getTradeDetailContent(slug);
  if (!trade || !detail) notFound();

  const related = detail.relatedSlugs.flatMap((relatedSlug) => {
    const found = trades.find((item) => item.slug === relatedSlug);
    return found ? [found] : [];
  });

  return (
    <PageShell
      className="route-trade-detail"
      breadcrumbs={[
        { name: "Home", path: "/" },
        { name: "Trades", path: "/trades" },
        { name: trade.name, path: tradeHref(trade) },
      ]}
    >
      <main className={styles.page} id="trade-detail">
        <div className={styles.container}>
          <nav className={styles.breadcrumbs} aria-label="Breadcrumb">
            <Link href="/" prefetch={false}>
              Home
            </Link>
            <span className={styles.crumbDivider} aria-hidden="true">
              /
            </span>
            <Link href="/trades" prefetch={false}>
              Trades
            </Link>
            <span className={styles.crumbDivider} aria-hidden="true">
              /
            </span>
            <span aria-current="page">{trade.name}</span>
          </nav>
        </div>

        <section className={styles.hero} aria-labelledby="trade-detail-title">
          <div className={`${styles.container} ${styles.heroGrid}`}>
            <div className={styles.heroCopy}>
              <h1 id="trade-detail-title">{trade.name}</h1>
              <p className={styles.heroLead}>{detail.introduction}</p>
              <ul
                className={styles.highlights}
                aria-label={`Typical ${trade.name.toLowerCase()} coverage`}
              >
                {detail.highlights.map((highlight) => (
                  <li key={highlight}>{highlight}</li>
                ))}
              </ul>
            </div>
            <figure className={styles.heroVisual}>
              <ImageLoadingPlaceholder />
              <Image
                src={tradeArtworkPath(trade.slug)}
                alt={detail.imageAlt}
                width={1200}
                height={560}
                sizes="(max-width: 680px) calc(100vw - 36px), (max-width: 960px) calc((100vw - 72px) / 2), (max-width: 1600px) 52vw, 710px"
                quality={80}
                preload
                draggable={false}
                className={styles.heroImage}
              />
            </figure>
          </div>
        </section>

        <section
          id="trade-scope"
          className={`${styles.section} ${styles.scope}`}
          aria-labelledby="trade-scope-heading"
        >
          <div className={`${styles.container} ${styles.scopeLayout}`}>
            <div className={styles.sectionIntro}>
              <h2 id="trade-scope-heading">What this trade covers</h2>
              <p>
                Typical {trade.name.toLowerCase()} scope can include these
                assemblies and materials. Exact quantities depend on the
                available drawings and agreed level of detail.
              </p>
            </div>
            <div className={styles.scopeItems}>
              {detail.scopeItems.map((item) => (
                <div className={styles.scopeItem} key={item.title}>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section
          id="trade-deliverables"
          className={`${styles.section} ${styles.deliverables}`}
          aria-labelledby="trade-deliverables-heading"
        >
          <div className={styles.container}>
            <div className={styles.deliverablesHead}>
              <h2 id="trade-deliverables-heading">
                From drawings to usable quantities
              </h2>
              <p>{detail.scopeNote}</p>
            </div>
            <div className={styles.deliverablesGrid}>
              <div className={styles.deliverableColumn}>
                <h3>
                  <FileText size={22} strokeWidth={1.7} aria-hidden="true" />{" "}
                  Documents we review
                </h3>
                <ul>
                  {detail.reviewInputs.map((input) => (
                    <li key={input}>{input}</li>
                  ))}
                </ul>
              </div>
              <div className={styles.deliverableColumn}>
                <h3>
                  <Grid3X3 size={22} strokeWidth={1.7} aria-hidden="true" />{" "}
                  Typical deliverables
                </h3>
                <ul>
                  {detail.typicalOutputs.map((output) => (
                    <li key={output}>{output}</li>
                  ))}
                </ul>
              </div>
            </div>
            <div className={styles.deliverablesFoot}>
              <p>
                Documents and outputs vary by project. Final coverage is defined
                by the reviewed scope and proposal.
              </p>
            </div>
          </div>
        </section>

        <section
          className={styles.related}
          id="related-trades"
          aria-labelledby="related-trades-heading"
        >
          <div className={styles.container}>
            <div className={styles.relatedHead}>
              <div>
                <h2 id="related-trades-heading">Related trades</h2>
                <p>
                  Other construction scopes commonly considered alongside this
                  work.
                </p>
              </div>
              <Link href="/trades" prefetch={false} className={styles.backLink}>
                Browse all trades <ArrowRight size={17} aria-hidden="true" />
              </Link>
            </div>
            <div className={styles.relatedGrid}>
              {related.map((item) => (
                <Link
                  key={item.slug}
                  href={tradeHref(item)}
                  prefetch={false}
                  className={styles.relatedCard}
                  data-ui-press="card"
                >
                  <span className={styles.relatedVisual}>
                    <ImageLoadingPlaceholder />
                    <Image
                      src={tradeArtworkPath(item.slug)}
                      alt=""
                      fill
                      sizes="(max-width: 680px) 80vw, (max-width: 960px) 48vw, (max-width: 1280px) 31vw, 410px"
                      quality={75}
                      loading="lazy"
                      draggable={false}
                    />
                  </span>
                  <span className={styles.relatedCopy}>
                    <strong>{item.name}</strong>
                    <span>{item.detail}</span>
                  </span>
                  <ArrowUpRight
                    size={18}
                    strokeWidth={1.8}
                    className={styles.relatedArrow}
                    aria-hidden="true"
                  />
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>
    </PageShell>
  );
}
