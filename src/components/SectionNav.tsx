'use client';

import { SectionConfig } from '@/lib/types';

interface SectionNavProps {
  sections: SectionConfig[];
  activeIndex: number;
  onNavigate: (index: number) => void;
}

export default function SectionNav({
  sections,
  activeIndex,
  onNavigate,
}: SectionNavProps) {
  return (
    <nav
      className="fixed right-4 top-1/2 -translate-y-1/2 z-40 flex flex-col gap-2"
      aria-label="Section navigation"
    >
      {sections.map((section, i) => (
        <button
          key={section.id}
          onClick={() => onNavigate(i)}
          title={section.label}
          aria-label={`Go to ${section.label}`}
          className={`w-3 h-3 rounded-full border-2 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-offset-2 focus:ring-offset-gray-950 ${
            i === activeIndex
              ? 'bg-blue-500 border-blue-500 scale-125'
              : 'bg-transparent border-gray-500 hover:border-blue-400'
          }`}
        />
      ))}
    </nav>
  );
}
