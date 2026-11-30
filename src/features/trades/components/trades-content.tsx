'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Building2,
  ClipboardList,
  House,
  Paintbrush,
  Search,
  Shovel,
  Wrench,
  X,
  Send,
} from 'lucide-react';
import { tradeGroups, trades, tradeHref, type TradeGroupId } from '@/features/trades/data/trades';
import { getTradeScopeSummary } from '@/features/trades/data/trade-scope-summary';
import TradeMaterialArtwork from '@/features/trades/components/trade-material-artwork';
import ImageLoadingPlaceholder from '@/components/ui/image-loading-placeholder';
import '../trades-content-responsive.css';

const groupIcons = {
  structure: Building2,
  envelope: House,
  interiors: Paintbrush,
  systems: Wrench,
  site: Shovel,
  general: ClipboardList,
} as const;
const groupNames = new Map(tradeGroups.map((item) => [item.id, item.label]));
const groupCounts = new Map(
  tradeGroups.map((item) => [item.id, trades.filter((trade) => trade.group === item.id).length]),
);

type RailState = { overflow: boolean; page: number; pages: number };

function visibleCountForGroup(id: TradeGroupId): number {
  return groupCounts.get(id) ?? 0;
}

// Keep motion preferences in imperative scrolling too (CSS alone does not affect scrollBy).
function preferredScrollBehavior(): ScrollBehavior {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ? 'auto'
    : 'smooth';
}

export default function TradesContent() {
  const [group, setGroup] = useState<TradeGroupId>('structure');
  const [query, setQuery] = useState('');
  const search = query.trim().toLowerCase();
  const searching = query.trim().length > 0;
  const railRef = useRef<HTMLDivElement | null>(null);
  const [rail, setRail] = useState<RailState>({ overflow: false, page: 0, pages: 0 });

  const currentGroup = tradeGroups.find((item) => item.id === group) ?? tradeGroups[0];
  const wideFourAcross = !searching && visibleCountForGroup(group) === 4;
  const visible = useMemo(() => {
    if (!searching) return trades.filter((trade) => trade.group === group);
    return trades.filter((trade) =>
      `${trade.name} ${trade.detail} ${trade.keywords} ${trade.group} ${getTradeScopeSummary(trade.slug, '')}`
        .toLowerCase()
        .includes(search),
    );
  }, [group, search, searching]);

  const updateRail = useCallback(() => {
    const element = railRef.current;
    if (!element) return;
    const maxScroll = Math.max(0, element.scrollWidth - element.clientWidth);
    const overflow = maxScroll > 3;
    // Each dot represents a useful stop across the scrollable categories.
    // No indicator is rendered when every category fits.
    const pages = overflow ? Math.max(2, Math.ceil(element.scrollWidth / element.clientWidth)) : 0;
    const page = overflow ? Math.min(pages - 1, Math.round((element.scrollLeft / maxScroll) * (pages - 1))) : 0;
    const next = {
      overflow,
      page,
      pages,
    };
    setRail((previous) =>
      previous.overflow === next.overflow && previous.page === next.page && previous.pages === next.pages
        ? previous : next,
    );
  }, []);

  useEffect(() => {
    const element = railRef.current;
    if (!element) return;
    const resizeObserver = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(updateRail);
    resizeObserver?.observe(element);
    // Only six category chips: observe all for late font or label-size changes.
    Array.from(element.children).forEach((child) => resizeObserver?.observe(child));
    element.addEventListener('scroll', updateRail, { passive: true });
    window.addEventListener('resize', updateRail, { passive: true });
    updateRail();
    return () => {
      resizeObserver?.disconnect();
      element.removeEventListener('scroll', updateRail);
      window.removeEventListener('resize', updateRail);
    };
  }, [updateRail]);

  const ensureCategoryVisible = (target: HTMLButtonElement, behavior: ScrollBehavior) => {
    const element = railRef.current;
    if (!element) return;
    const railBounds = element.getBoundingClientRect();
    const targetBounds = target.getBoundingClientRect();
    const offset = targetBounds.left < railBounds.left + 8
      ? targetBounds.left - railBounds.left - 9
      : targetBounds.right > railBounds.right - 8
        ? targetBounds.right - railBounds.right + 9
        : 0;
    if (offset) element.scrollBy({ left: offset, behavior });
  };

  const changeGroup = (nextGroup: TradeGroupId, target?: HTMLButtonElement) => {
    setGroup(nextGroup);
    setQuery('');
    if (target) ensureCategoryVisible(target, preferredScrollBehavior());
  };

  return (
    <main className="tv6-page tv12-page">
      <section className="tv6-hero" aria-labelledby="tv6-title">
        <div className="tv6-wrap">
          <nav className="tv12-breadcrumbs" aria-label="Breadcrumb">
            <Link href="/" prefetch={false}>Home</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">Trades</span>
          </nav>
        </div>
        <div className="tv6-wrap tv6-hero-layout">
          <div className="tv6-hero-copy">
            <span className="tv6-kicker">TRADE COVERAGE</span>
            <h1 id="tv6-title">The right trade.<br /><em>The right scope.</em></h1>
            <p>Explore the materials and building systems we measure for construction estimates and quantity takeoffs.</p>
          </div>
          <div className="tv6-hero-art tv6-hero-art--blueprint">
            <ImageLoadingPlaceholder />
            <Image
              src="/visuals/trade-blueprint-engineering-v7.webp"
              alt="Architectural engineering blueprint of an office building showing structure, services and foundation details"
              fill
              preload
              sizes="(max-width: 780px) 100vw, 55vw"
            />
          </div>
        </div>
      </section>

      <section className="tv6-directory tv12-directory" id="trade-directory" aria-labelledby="tv6-directory-heading">
        <div className="tv6-wrap">
          <div className="tv6-bar tv12-bar">
            <div>
              <h2 id="tv6-directory-heading">Browse by building system</h2>
              <p>Choose a category or search by trade and material.</p>
            </div>
            <div className="tv12-search" role="search">
              <Search size={19} aria-hidden="true" />
              <input
                type="search"
                aria-label="Search all construction trades"
                placeholder="Search trades or materials"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                autoComplete="off"
                enterKeyHint="search"
              />
              {query.length > 0 && (
                <button className="tv12-search-clear" data-ui-press="button" type="button" onClick={() => setQuery('')} aria-label="Clear trade search">
                  <X size={19} aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          <nav className={`tv12-category-nav ${rail.overflow ? 'is-overflowing' : ''}`} aria-label="Trade categories" aria-describedby={rail.overflow ? 'tv12-scroll-help' : undefined}>
            <div className="tv12-rail-window">
              <div className="tv12-tabs" ref={railRef} role="group" aria-label="Building system categories">
                {tradeGroups.map((item) => {
                  const Icon = groupIcons[item.id];
                  const active = !searching && group === item.id;
                  return (
                    <button
                      type="button"
                      className={`tv12-tab ${active ? 'is-active' : ''}`} data-ui-press="button"
                      key={item.id}
                      aria-pressed={active}
                      aria-label={item.label}
                      title={item.label}
                      onClick={(event) => changeGroup(item.id, event.currentTarget)}
                      onFocus={(event) => ensureCategoryVisible(event.currentTarget, 'auto')}
                    >
                      <Icon aria-hidden="true" size={19} strokeWidth={1.9} />
                      <span className="tv12-tab-label" aria-hidden="true">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
            {rail.overflow && rail.pages > 1 && (
              <>
                <span id="tv12-scroll-help" className="tv12-scroll-instruction tv12-visually-hidden">Swipe horizontally or tab through the categories to see more.</span>
                <div className="tv12-rail-pagination" aria-hidden="true">
                  {Array.from({ length: rail.pages }, (_, index) => (
                    <span key={index} className={`tv12-rail-dot ${index === rail.page ? 'is-active' : ''}`} />
                  ))}
                </div>
              </>
            )}
          </nav>

          <div className="tv6-section-heading tv12-section-heading" data-searching={searching}>
            <div>
              <h3>{searching ? 'Search results' : currentGroup.label}</h3>
              <p>{searching ? `Matching “${query.trim()}” across all trades` : currentGroup.description}</p>
            </div>
            <span role="status" aria-live="polite">{visible.length} {visible.length === 1 ? 'trade' : 'trades'}</span>
          </div>

          <div className="tv12-material-grid" data-count={visible.length} data-mode={searching ? 'search' : 'category'}>
            {visible.map((trade) => (
              <Link
                key={trade.slug}
                href={tradeHref(trade)}
                className="tv12-card" data-ui-press="card"
                aria-labelledby={`trade-title-${trade.slug}`}
                aria-describedby={`trade-scope-${trade.slug}`}
              >
                <span className="tv12-card-media" aria-hidden="true"><TradeMaterialArtwork slug={trade.slug} fourAcross={wideFourAcross} /></span>
                <span className="tv12-card-content">
                  {searching && <span className="tv12-card-category">{groupNames.get(trade.group)}</span>}
                  <span className="tv12-title-row">
                    <strong className="tv12-card-title" id={`trade-title-${trade.slug}`}>{trade.name}</strong>
                    <span className="tv12-card-arrow" data-hint="View scope"><ArrowUpRight size={18} strokeWidth={1.8} aria-hidden="true" /></span>
                  </span>
                  <span className="tv12-card-detail" id={`trade-scope-${trade.slug}`}>{getTradeScopeSummary(trade.slug, trade.detail)}</span>
                </span>
              </Link>
            ))}
            {visible.length === 0 && (
              <div className="tv12-empty" role="status">
                <Search aria-hidden="true" size={24} />
                <strong>No trades match this search.</strong>
                <p>Try a material or system, such as rebar, glazing, or HVAC.</p>
                <button type="button" data-ui-press="button" onClick={() => setQuery('')}>Clear search</button>
              </div>
            )}
          </div>

          <div className="tv6-bottom tv12-bottom">
            <div>
              <strong>Estimating more than one trade?</strong>
              <p>Share your drawings and scope so we can review the takeoff requirements together.</p>
            </div>
            <Link href="/request-quote" data-ui-press="button">Request a quote <Send size={17} aria-hidden="true" strokeWidth={1.8} /></Link>
          </div>
        </div>
      </section>
    </main>
  );
}
