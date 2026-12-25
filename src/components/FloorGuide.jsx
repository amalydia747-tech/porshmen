import React from 'react';

const FLOORS = [
  { id: 'hero', name: 'Home' },
  { id: 'scent-bar', name: 'Best Sellers' },
  { id: 'catalog', name: 'Shop' },
  { id: 'mood-vault', name: 'Find a Scent' },
  { id: 'gift-atelier', name: 'Gift Boxes' },
  { id: 'sprays-jewelry', name: 'Wholesale' },
  { id: 'reviews', name: 'Our Shop' },
];

export default function FloorGuide({ activeRoom, onJumpTo }) {
  return (
    <aside
      aria-label="Section Guide"
      className="fixed right-5 top-1/2 -translate-y-1/2 z-40 hidden xl:flex flex-col items-end gap-3"
    >
      {FLOORS.map((floor) => {
        const active = activeRoom === floor.id;
        return (
          <button
            key={floor.id}
            onClick={() => onJumpTo(floor.id)}
            className="group flex items-center gap-2.5 cursor-pointer py-0.5"
          >
            <span
              className={`text-[11px] font-semibold tracking-wide transition-all duration-300 ${
                active
                  ? 'opacity-100 text-[#E83E8C] translate-x-0'
                  : 'opacity-0 group-hover:opacity-90 text-[#1F1218] translate-x-2 group-hover:translate-x-0'
              }`}
            >
              {floor.name}
            </span>
            <span
              className={`block rounded-full transition-all duration-300 ${
                active
                  ? 'w-2.5 h-2.5 bg-[#EF232A]'
                  : 'w-1.5 h-1.5 bg-neutral-400 group-hover:bg-[#E83E8C]'
              }`}
            />
          </button>
        );
      })}
    </aside>
  );
}
