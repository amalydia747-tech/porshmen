import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Volume2, VolumeX, ShoppingBag, Menu, X } from 'lucide-react';
import InstallAppButton from './InstallAppButton';

const NAV_LINKS = [
  { id: 'hero', label: 'Home' },
  { id: 'scent-bar', label: 'Best Sellers' },
  { id: 'catalog', label: 'Shop' },
  { id: 'mood-vault', label: 'Find a Scent' },
  { id: 'gift-atelier', label: 'Gift Boxes' },
  { id: 'sprays-jewelry', label: 'Wholesale' },
  { id: 'reviews', label: 'Our Shop' },
];

export default function Navbar({
  currency,
  onCurrencyChange,
  bagCount,
  bagPulseKey,
  onOpenBag,
  onOpenSearch,
  onJumpTo,
  onNavigate,
  activeRoom,
  soundEnabled,
  onToggleSound,
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleJump = (id) => {
    setMobileMenuOpen(false);
    onJumpTo(id);
  };

  return (
    <>
      <header className="store-navbar fixed top-0 left-0 right-0 z-50 h-[62px] md:h-[68px] bg-white border-b border-neutral-200 text-[#1F1218] shadow-[0_2px_12px_rgba(0,0,0,0.04)]">
        <div className="max-w-[1440px] mx-auto h-full px-3.5 sm:px-6 md:px-10 flex items-center justify-between gap-2 sm:gap-4">
          {/* Brand Crest */}
          <button
            onClick={() => handleJump('hero')}
            className="flex items-center gap-2 sm:gap-3 group cursor-pointer min-w-0"
          >
            <img
              src="/assets/brand/pp-crest-pink.svg"
              alt="Porshmens Perfume"
              className="w-8 h-8 md:w-10 md:h-10 flex-shrink-0 transition-transform duration-300 group-hover:scale-105"
            />
            <div className="text-left leading-none">
              <span className="font-royal text-[14.5px] sm:text-base md:text-lg font-bold tracking-[0.14em] sm:tracking-[0.18em] block text-[#1F1218]">
                PORSHMENS
              </span>
              <span className="text-[8.5px] sm:text-[9.5px] uppercase tracking-[0.24em] sm:tracking-[0.28em] block mt-0.5 sm:mt-1 font-bold text-[#E83E8C]">
                Perfume
              </span>
            </div>
          </button>

          {/* Center Navigation */}
          <nav className="hidden lg:flex items-center gap-6">
            {onNavigate && (
              <button
                onClick={() => onNavigate('/shop')}
                className="rounded-full px-3.5 py-1.5 text-[12px] font-bold bg-[#E83E8C] text-white hover:bg-[#D12A76] transition-all cursor-pointer"
              >
                Shop All
              </button>
            )}
            {NAV_LINKS.map((link) => {
              const active = activeRoom === link.id;
              return (
                <button
                  key={link.id}
                  onClick={() => handleJump(link.id)}
                  className={`text-[13px] font-semibold tracking-[0.01em] py-1 transition-colors relative cursor-pointer ${
                    active ? 'text-[#B81D65]' : 'text-[#64505A] hover:text-[#1F1218]'
                  }`}
                >
                  {link.label}
                  {active && (
                    <motion.span
                      layoutId="nav-pink-dot"
                      className="absolute left-0 right-0 -bottom-1 h-[2.5px] rounded-full bg-[#EF232A]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2.5">
            {/* Currency Switcher */}
            <div className="hidden sm:flex items-center rounded-full p-0.5 border border-neutral-200 bg-neutral-100">
              {['GHS', 'USD', 'GBP'].map((cur) => (
                <button
                  key={cur}
                  onClick={() => onCurrencyChange(cur)}
                  className={`px-2.5 py-1 rounded-full text-[10.5px] font-bold tracking-wider transition-all cursor-pointer ${
                    currency === cur
                      ? 'bg-[#E83E8C] text-white'
                      : 'text-neutral-600 hover:text-[#1F1218]'
                  }`}
                >
                  {cur}
                </button>
              ))}
            </div>

            {/* Search */}
            <button
              onClick={onOpenSearch}
              aria-label="Search scents"
              className="w-9 h-9 rounded-full flex items-center justify-center border border-neutral-200 bg-white text-[#1F1218] hover:bg-[#E83E8C] hover:text-white hover:border-[#E83E8C] transition-colors cursor-pointer"
            >
              <Search className="w-4 h-4" />
            </button>

            {/* Sound */}
            <button
              onClick={onToggleSound}
              title={soundEnabled ? 'Mute sound' : 'Turn sound on'}
              aria-label="Toggle sound"
              className={`hidden sm:flex w-9 h-9 rounded-full items-center justify-center border transition-colors cursor-pointer ${
                soundEnabled
                  ? 'border-[#E83E8C] text-white bg-[#E83E8C]'
                  : 'border-neutral-200 bg-white text-neutral-600 hover:text-[#E83E8C] hover:border-[#E83E8C]'
              }`}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>

            {/* Bright Red Bag Pill */}
            <motion.button
              key={bagPulseKey}
              initial={bagPulseKey > 0 ? { scale: 1.15 } : false}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 440, damping: 18 }}
              onClick={onOpenBag}
              className="store-bag-btn flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-full text-[12px] font-bold bg-[#EF232A] hover:bg-[#D61920] text-white transition-all cursor-pointer shadow-[0_6px_18px_rgba(239,35,42,0.28)]"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span className="hidden xs:inline">Bag</span>
              <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-extrabold bg-white text-[#EF232A]">
                {bagCount}
              </span>
            </motion.button>

            {/* Mobile Hamburger */}
            <button
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle menu"
              className="lg:hidden p-2 text-[#1F1218] hover:text-[#E83E8C] cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Animated Side/Drop Menu (Crisp White & Blush Pink) */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            transition={{ duration: 0.24 }}
            className="store-mobile-drawer fixed top-[62px] left-0 right-0 z-40 bg-white border-b-2 border-[#E83E8C] text-[#1F1218] px-5 py-5 lg:hidden shadow-[0_20px_50px_rgba(232,62,140,0.16)]"
          >
            <div className="space-y-1">
              {onNavigate && (
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onNavigate('/shop');
                  }}
                  className="flex items-center justify-between w-full py-3 px-3 rounded-xl bg-neutral-50 border border-neutral-200 text-left cursor-pointer mb-2"
                >
                  <span className="font-royal text-base text-[#B81D65] font-bold">
                    Shop All Products
                  </span>
                  <span className="text-xs font-bold text-[#EF232A]">→</span>
                </button>
              )}
              {NAV_LINKS.map((link) => (
                <button
                  key={link.id}
                  onClick={() => handleJump(link.id)}
                  className="flex items-center justify-between w-full py-2.5 px-2 border-b border-neutral-100 text-left cursor-pointer hover:text-[#B81D65]"
                >
                  <span className="font-editorial text-lg font-medium text-[#1F1218]">{link.label}</span>
                  <span className="text-xs text-[#E83E8C]">→</span>
                </button>
              ))}
            </div>
            <div className="mt-4 flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                {['GHS', 'USD', 'GBP'].map((cur) => (
                  <button
                    key={cur}
                    onClick={() => onCurrencyChange(cur)}
                    className={`px-3 py-1.5 rounded-full text-[11px] font-bold border cursor-pointer ${
                      currency === cur
                        ? 'bg-[#E83E8C] text-white border-[#E83E8C]'
                        : 'border-neutral-200 bg-neutral-50 text-[#64505A]'
                    }`}
                  >
                    {cur}
                  </button>
                ))}
              </div>
              <button
                onClick={onToggleSound}
                className="flex items-center gap-1.5 text-[11px] font-bold text-[#B81D65] border border-neutral-200 bg-neutral-50 rounded-full px-3.5 py-1.5 cursor-pointer"
              >
                {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                {soundEnabled ? 'Sound On' : 'Sound Off'}
              </button>
            </div>
            <div className="mt-4 pt-3 border-t border-neutral-100">
              <InstallAppButton mode="store" className="w-full justify-center py-2.5" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
