import React from 'react';

const FLOORS = [
  { id: 'hero', name: 'Home' },
  { id: 'scent-bar', name: 'Perfumes' },
  { id: 'mood-vault', name: 'Moods' },
  { id: 'gift-atelier', name: 'Gift Boxes' },
  { id: 'sprays-jewelry', name: 'Wholesale' },
  { id: 'reviews', name: 'Kumasi' },
];

export default function FloorGuide({ activeRoom, light, onJumpTo }) {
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
              className={`text-[11px] font-medium tracking-wide transition-all duration-300 ${
                active
                  ? light
                    ? 'opacity-100 text-[#050505] font-semibold translate-x-0'
                    : 'opacity-100 text-[#F2D98D] font-semibold translate-x-0'
                  : light
                    ? 'opacity-0 group-hover:opacity-80 text-black translate-x-2 group-hover:translate-x-0'
                    : 'opacity-0 group-hover:opacity-80 text-white translate-x-2 group-hover:translate-x-0'
              }`}
            >
              {floor.name}
            </span>
            <span
              className={`block rounded-full transition-all duration-300 ${
                active
                  ? 'w-2.5 h-2.5 bg-[#D4AF37] shadow-[0_0_10px_rgba(212,175,55,0.85)]'
                  : light
                    ? 'w-1.5 h-1.5 bg-black/25 group-hover:bg-[#D4AF37]'
                    : 'w-1.5 h-1.5 bg-white/30 group-hover:bg-[#D4AF37]'
              }`}
            />
          </button>
        );
      })}
    </aside>
  );
}
