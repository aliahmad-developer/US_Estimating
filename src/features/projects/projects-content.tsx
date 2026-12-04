'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useCallback, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ChevronRight, ClipboardCheck, Send } from 'lucide-react';
import { portfolioRecords } from '@/features/projects/portfolio';
import ImageLoadingPlaceholder from '@/components/ui/image-loading-placeholder';
export default function ProjectsContent() {
  const [selection, setSelection] = useState<{
    index: number;
    target: number;
    requested: number[];
    settled: number[];
  }>({ index: 0, target: 0, requested: [0], settled: [] });
  const { index, target, requested } = selection;
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const project = portfolioRecords[index];
  const move = useCallback((delta: number) => {
    setSelection(previous => {
      const target = (previous.target + delta + portfolioRecords.length) % portfolioRecords.length;
      return {
        ...previous,
        target,
        index: previous.settled.includes(target) ? target : previous.index,
        requested: previous.requested.includes(target) ? previous.requested : [...previous.requested, target],
      };
    });
  }, []);

  const settleImage = useCallback((imageIndex: number) => {
    setSelection(previous => ({
      ...previous,
      settled: previous.settled.includes(imageIndex) ? previous.settled : [...previous.settled, imageIndex],
      index: previous.target === imageIndex ? imageIndex : previous.index,
    }));
  }, []);

  return <main className="pv6-page" id="top">
    <div className="pv6-wrap">
      <nav className="pv6-breadcrumb" aria-label="Breadcrumb"><Link href="/">Home</Link><ChevronRight size={14} strokeWidth={1.8} aria-hidden="true"/><span aria-current="page">Projects</span></nav>
      <header className="pv6-intro">
        <div><h1>See how estimating <em>supports projects.</em></h1><p>These are illustrative examples, not client case studies. Project images, construction values and estimating contributions are illustrative.</p></div>
        <Link href="/request-quote" className="pv6-intro-link">Plan your next project <Send size={17} strokeWidth={1.8} aria-hidden="true"/></Link>
      </header>

      <section className="pv6-feature" aria-label="Featured project"
        onTouchStart={event => {
          const touch = event.touches[0];
          const interactive = (event.target as Element).closest("a, button, input, textarea, select");
          touchStart.current = event.touches.length === 1 && touch && !interactive
            ? { x: touch.clientX, y: touch.clientY }
            : null;
        }}
        onTouchEnd={event => {
          const start = touchStart.current;
          touchStart.current = null;
          const touch = event.changedTouches[0];
          if (!start || !touch || event.touches.length) return;
          const dx = touch.clientX - start.x;
          const dy = touch.clientY - start.y;
          if (Math.abs(dx) > 65 && Math.abs(dx) > Math.abs(dy) * 1.4) move(dx < 0 ? 1 : -1);
        }}
        onTouchCancel={() => { touchStart.current = null; }}>
        <div className={`pv6-media ${project.id==='commercial'?'is-wide':'is-portrait'}`} aria-busy={target !== index}>
          {portfolioRecords.map((item,i)=>requested.includes(i) && <div key={item.id} className={`pv6-image-layer ${i===index?'is-current':''}`} aria-hidden={i!==index}>
            <ImageLoadingPlaceholder />
            <Image src={item.visual} alt={i===index?item.visualAlt:""} fill preload={i===0} loading={i===0 ? undefined : "eager"} onLoad={()=>settleImage(i)} onError={()=>settleImage(i)} sizes="(max-width: 850px) 100vw, (max-width: 1920px) 60vw, (max-width: 2800px) 46vw, 1640px" quality={80} draggable={false} className={item.id==='commercial'?'pv6-image-wide':'pv6-image-portrait'}/>
          </div>)}
          <span className="pv6-photo-label">{project.sector} / {project.kind}</span>
          <span className="pv6-photo-rule" aria-hidden="true"/>
        </div>
        <div className="pv6-information">
          <div className="pv6-information-top"><span>PROJECT PORTFOLIO</span><span>FEATURED PROJECT</span></div>
          <div key={project.id} className="pv6-current-copy">
            <h2>{project.title}</h2>
            <p className="pv6-headline">{project.headline}</p>
            <p className="pv6-narrative">{project.narrative}</p>
            <div className="pv6-value"><span>Construction value</span><strong>${project.projectValueMillions.toFixed(1)}<em>M</em></strong><small>USD · Construction value</small></div>
            <div className="pv6-contribution"><span><ClipboardCheck size={17} strokeWidth={1.8} aria-hidden="true"/> EXAMPLE ESTIMATING CONTRIBUTION</span><p>{project.contribution}</p></div>
          </div>
          <div className="pv6-information-bottom">
            <div className="pv6-progress" aria-hidden="true">{portfolioRecords.map((item,i)=><span key={item.id} className={i===index?'is-current':''}/>)}</div>
            <div className="pv6-controls"><button type="button" data-ui-press="button" onClick={()=>move(-1)} aria-label="Previous project"><ArrowLeft size={20} strokeWidth={1.8} aria-hidden="true"/></button><button type="button" data-ui-press="button" onClick={()=>move(1)} aria-label="Next project"><ArrowRight size={20} strokeWidth={1.8} aria-hidden="true"/></button></div>
          </div>
        </div>
      </section>
      <div className="pv6-footnote"><Link href="/request-quote">Discuss a similar project <Send size={16} strokeWidth={1.8} aria-hidden="true"/></Link></div>
      <span className="sr-only" role="status" aria-live="polite">{target !== index ? "Loading selected project." : `Project ${index+1}: ${project.title}`}</span>
    </div>
  </main>;
}
