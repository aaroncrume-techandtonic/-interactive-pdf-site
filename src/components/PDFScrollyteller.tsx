'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import dynamic from 'next/dynamic';
import { SectionsConfig, SectionConfig } from '@/lib/types';
import ProgressBar from './ProgressBar';
import SectionNav from './SectionNav';
import LoadingSpinner from './LoadingSpinner';

const PDFPage = dynamic(() => import('./PDFPage'), {
  ssr: false,
  loading: () => <LoadingSpinner label="Loading PDF renderer..." />,
});

interface PDFScrollytellerProps {
  config: SectionsConfig;
}

export default function PDFScrollyteller({ config }: PDFScrollytellerProps) {
  const { sections, title, description, pdfPath } = config;
  const [activeIndex, setActiveIndex] = useState(0);
  const [visibleSet, setVisibleSet] = useState<Set<number>>(new Set([0]));
  const [navOpen, setNavOpen] = useState(false);
  const sectionRefs = useRef<(HTMLElement | null)[]>([]);
  const observerRef = useRef<IntersectionObserver | null>(null);

  // Deep-link: on mount, read hash and jump to section
  useEffect(() => {
    const hash = window.location.hash.replace('#', '');
    if (hash) {
      const idx = sections.findIndex((s) => s.id === hash);
      if (idx >= 0) {
        setTimeout(() => {
          sectionRefs.current[idx]?.scrollIntoView({ behavior: 'smooth' });
          setActiveIndex(idx);
        }, 300);
      }
    }
  }, [sections]);

  // Intersection observer for scroll tracking
  useEffect(() => {
    observerRef.current = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const idx = Number(entry.target.getAttribute('data-index'));
          if (entry.isIntersecting) {
            setActiveIndex(idx);
            setVisibleSet((prev) => new Set([...prev, idx]));
            // Update URL hash without triggering scroll
            const section = sections[idx];
            if (section) {
              history.replaceState(null, '', `#${section.id}`);
            }
          }
        });
      },
      {
        rootMargin: '-40% 0px -40% 0px',
        threshold: 0,
      }
    );

    sectionRefs.current.forEach((el) => {
      if (el) observerRef.current?.observe(el);
    });

    return () => observerRef.current?.disconnect();
  }, [sections]);

  const navigateTo = useCallback((index: number) => {
    sectionRefs.current[index]?.scrollIntoView({ behavior: 'smooth' });
    setNavOpen(false);
  }, []);

  const isPageVisible = useCallback(
    (index: number) => {
      // Show current, adjacent (preload), and already-seen pages
      return (
        visibleSet.has(index) ||
        index === activeIndex - 1 ||
        index === activeIndex + 1
      );
    },
    [visibleSet, activeIndex]
  );

  return (
    <div className="relative min-h-screen">
      {/* Progress bar */}
      <ProgressBar current={activeIndex + 1} total={sections.length} />

      {/* Dot navigation (desktop) */}
      <div className="hidden md:block">
        <SectionNav
          sections={sections}
          activeIndex={activeIndex}
          onNavigate={navigateTo}
        />
      </div>

      {/* Header */}
      <header className="fixed top-1 left-0 right-0 z-40 flex items-center justify-between px-4 md:px-8 py-3">
        <div className="max-w-lg">
          <h1 className="text-sm font-semibold text-white truncate">{title}</h1>
        </div>

        {/* Mobile menu button */}
        <button
          onClick={() => setNavOpen((o) => !o)}
          className="md:hidden p-2 rounded-lg bg-gray-900/80 backdrop-blur border border-gray-700 text-gray-300 hover:text-white"
          aria-label={navOpen ? 'Close navigation' : 'Open navigation'}
        >
          {navOpen ? (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          )}
        </button>
      </header>

      {/* Mobile navigation drawer */}
      {navOpen && (
        <div className="fixed inset-0 z-30 md:hidden">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setNavOpen(false)}
          />
          <nav className="absolute right-0 top-0 bottom-0 w-72 bg-gray-900 border-l border-gray-800 overflow-y-auto p-6 pt-16">
            <h2 className="text-xs uppercase tracking-widest text-gray-500 mb-4">Sections</h2>
            <ul className="space-y-1">
              {sections.map((section, i) => (
                <li key={section.id}>
                  <button
                    onClick={() => navigateTo(i)}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                      i === activeIndex
                        ? 'bg-blue-600 text-white'
                        : 'text-gray-300 hover:bg-gray-800'
                    }`}
                  >
                    <span className="text-gray-500 mr-2 font-mono text-xs">{String(i + 1).padStart(2, '0')}</span>
                    {section.label}
                  </button>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      )}

      {/* Hero */}
      <section className="min-h-screen flex flex-col items-center justify-center px-4 text-center">
        <p className="text-xs uppercase tracking-widest text-blue-400 mb-4">Interactive PDF</p>
        <h1 className="text-4xl md:text-6xl font-bold text-white mb-6 max-w-3xl leading-tight">
          {title}
        </h1>
        {description && (
          <p className="text-lg text-gray-400 max-w-xl mb-10">{description}</p>
        )}
        <button
          onClick={() => navigateTo(0)}
          className="px-6 py-3 rounded-full bg-blue-600 hover:bg-blue-500 text-white font-medium transition-colors flex items-center gap-2"
        >
          Start Exploring
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>
        <p className="mt-6 text-xs text-gray-600 animate-bounce">Scroll to begin</p>
      </section>

      {/* Scrollytelling sections */}
      {sections.map((section: SectionConfig, i: number) => (
        <section
          key={section.id}
          id={section.id}
          data-index={i}
          ref={(el) => { sectionRefs.current[i] = el; }}
          className="scrolly-section min-h-screen flex items-center py-16 px-4 md:px-8"
        >
          <div
            className={`max-w-6xl mx-auto w-full flex flex-col ${
              section.captionPosition === 'left'
                ? 'md:flex-row-reverse'
                : 'md:flex-row'
            } gap-8 md:gap-12 items-center`}
          >
            {/* PDF Canvas */}
            <div className="w-full md:w-3/5 lg:w-2/3">
              <PDFPage
                pdfPath={pdfPath}
                pageNumber={section.page}
                isVisible={isPageVisible(i)}
                isPriority={i === 0}
              />
            </div>

            {/* Caption */}
            <div
              className={`w-full md:w-2/5 lg:w-1/3 ${
                i === activeIndex ? 'animate-fade-in-up' : ''
              }`}
            >
              <p className="text-xs uppercase tracking-widest text-blue-400 mb-2 font-mono">
                {String(i + 1).padStart(2, '0')} / {String(sections.length).padStart(2, '0')}
              </p>
              <h2 className="text-2xl md:text-3xl font-bold text-white mb-4">
                {section.label}
              </h2>
              {section.caption && (
                <p className="text-gray-400 text-base leading-relaxed">{section.caption}</p>
              )}
            </div>
          </div>
        </section>
      ))}

      {/* Footer */}
      <footer className="py-12 text-center border-t border-gray-800">
        <p className="text-gray-600 text-sm">
          Built with Next.js &amp; PDF.js · {sections.length} sections
        </p>
      </footer>
    </div>
  );
}
