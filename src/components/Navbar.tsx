import React from 'react';

interface NavbarProps {
  onBookClick: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onBookClick }) => {
  return (
    <header className="sticky top-0 z-40 border-b border-[#D6CEBE] bg-[#F7F4EE]/95">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-6 py-4">
        <a
          href="#top"
          className="font-serif text-xl font-semibold tracking-tight text-[#1C1917] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9A3412] rounded-sm"
        >
          Bunker Kaliadem
        </a>

        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#57534E]"
        >
          <a
            href="#chronicle"
            className="hover:text-[#1C1917] hover:underline underline-offset-4 decoration-[#9A3412]/60 transition-colors whitespace-nowrap shrink-0"
          >
            Chronicle
          </a>
          <a
            href="#virtual-tour"
            className="hover:text-[#1C1917] hover:underline underline-offset-4 decoration-[#9A3412]/60 transition-colors whitespace-nowrap shrink-0"
          >
            3D Tour
          </a>
          <a
            href="#timeline"
            className="hover:text-[#1C1917] hover:underline underline-offset-4 decoration-[#9A3412]/60 transition-colors whitespace-nowrap shrink-0"
          >
            Timeline
          </a>
          <a
            href="#gallery"
            className="hover:text-[#1C1917] hover:underline underline-offset-4 decoration-[#9A3412]/60 transition-colors whitespace-nowrap shrink-0"
          >
            Gallery
          </a>
          <a
            href="#visit"
            className="hover:text-[#1C1917] hover:underline underline-offset-4 decoration-[#9A3412]/60 transition-colors whitespace-nowrap shrink-0"
          >
            Visit &amp; Reviews
          </a>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onBookClick}
            className="px-4 py-2 text-sm font-medium text-[#FBF9F5] bg-[#9A3412] hover:bg-[#7C2D12] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9A3412] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F4EE]"
          >
            Book Tour
          </button>
        </div>
      </div>
    </header>
  );
};
