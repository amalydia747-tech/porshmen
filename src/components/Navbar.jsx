import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Volume2, VolumeX, ShoppingBag, Menu, X } from 'lucide-react';
import { BRAND } from '../data/catalog';
import InstallAppButton from './InstallAppButton';
import { getThemeCrestSrc } from '../utils/storeThemes';

const NAV_LINKS = [
  { id: 'hero', label: 'Home' },
  { id: 'scent-bar', label: 'Perfumes' },
  { id: 'mood-vault', label: 'Scent Moods' },
  { id: 'gift-atelier', label: 'Gift Boxes' },
  { id: 'sprays-jewelry', label: 'Sprays & Wholesale' },
  { id: 'reviews', label: 'Kumasi Store' },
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
  lightSectionActive,
  storeTheme = 'obsidian-gold',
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
      <header
        data-light={lightSectionActive ? 'true' : 'false'}
        className={`store-navbar fixed top-0 left-0 right-0 z-50 h-[62px] md:h-[68px] backdrop-blur-xl border-b transition-colors duration-500 ${
          lightSectionActive
            ? 'bg-white/90 border-black/8 text-[#050505] shadow-[0_6px_28px_rgba(0,0,0,0.04)]'
            : 'bg-[#050505]/72 border-[#D4AF37]/20 text-white'
        }`}
      >
        <div className="max-w-[1440px] mx-auto h-full px-3.5 sm:px-6 md:px-10 flex items-center justify-between gap-2 sm:gap-4">
          {/* Brand Crest */}
          <button
            onClick={() => handleJump('hero')}
            className="flex items-center gap-2 sm:gap-3 group cursor-pointer min-w-0"
          >
            <img
              src={getThemeCrestSrc(storeTheme, lightSectionActive)}
              alt="Porshmens Perfume"
              className="w-8 h-8 md:w-10 md:h-10 flex-shrink-0 transition-transform duration-300 group-hover:scale-105"
            />
            <div className="text-left leading-none">
              <span
                className={`font-royal text-[14.5px] sm:text-base md:text-lg font-semibold tracking-[0.14em] sm:tracking-[0.18em] block ${
                  lightSectionActive ? 'text-[#050505]' : 'text-gold-gradient'
                }`}
              >
                PORSHMENS
              </span>
              <span
                className={`text-[8.5px] sm:text-[9.5px] uppercase tracking-[0.24em] sm:tracking-[0.28em] block mt-0.5 sm:mt-1 font-medium ${
                  lightSectionActive ? 'text-[#A67C20]' : 'text-white/65'
                }`}
              >
                Perfume
              </span>
            </div>
          </button>

          {/* Center Navigation */}
          <nav className="hidden lg:flex items-center gap-6">
            {onNavigate && (
              <button
                onClick={() => onNavigate('/shop')}
                className={`rounded-full px-3.5 py-1.5 text-[12px] font-semibold transition-all cursor-pointer ${
                  lightSectionActive
                    ? 'bg-[#050505] text-[#F6E2A5] hover:bg-[#B88B24] hover:text-[#050505]'
                    : 'bg-[#D4AF37]/15 border border-[#D4AF37]/45 text-[#F6E2A5] hover:bg-[#D4AF37] hover:text-[#050505]'
                }`}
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
                  className={`text-[13px] font-medium tracking-[0.02em] py-1 transition-colors relative cursor-pointer ${
                    active
                      ? lightSectionActive
                        ? 'text-[#050505] font-semibold'
                        : 'text-[#F2D98D] font-semibold'
                      : lightSectionActive
                        ? 'text-black/60 hover:text-black'
                        : 'text-white/70 hover:text-white'
                  }`}
                >
                  {link.label}
                  {active && (
                    <motion.span
                      layoutId="nav-gold-dot"
                      className="absolute left-0 right-0 -bottom-1 h-[2px] rounded-full bg-gradient-to-r from-[#B88B24] via-[#F2D98D] to-[#D4AF37]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Controls */}
          <div className="flex items-center gap-2 md:gap-2.5">
            {/* Currency Pill */}
            <div
              className={`hidden sm:flex items-center rounded-full p-0.5 border ${
                lightSectionActive ? 'border-black/12 bg-black/[0.03]' : 'border-white/15 bg-white/[0.04]'
              }`}
            >
              {['GHS', 'USD', 'GBP'].map((cur) => (
                <button
                  key={cur}
                  onClick={() => onCurrencyChange(cur)}
                  className={`px-2.5 py-1 rounded-full text-[10.5px] font-semibold tracking-wider transition-all cursor-pointer ${
                    currency === cur
                      ? lightSectionActive
                        ? 'bg-[#050505] text-white'
                        : 'bg-gold-gradient text-[#050505]'
                      : 'opacity-65 hover:opacity-100'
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
              className={`w-9 h-9 rounded-full flex items-center justify-center border transition-colors cursor-pointer ${
                lightSectionActive
                  ? 'border-black/12 hover:border-[#D4AF37] hover:bg-[#D4AF37]/10'
                  : 'border-white/18 hover:border-[#D4AF37] hover:text-[#F2D98D]'
              }`}
            >
              <Search className="w-4 h-4" />
            </button>

            {/* Sound */}
            <button
              onClick={onToggleSound}
              title={soundEnabled ? 'Mute sound effects' : 'Enable mist & crystal sound'}
              aria-label="Toggle sound"
              className={`hidden sm:flex w-9 h-9 rounded-full items-center justify-center border transition-colors cursor-pointer ${
                soundEnabled
                  ? 'border-[#D4AF37] text-[#D4AF37] bg-[#D4AF37]/10'
                  : lightSectionActive
                    ? 'border-black/12 text-black/60 hover:text-black'
                    : 'border-white/18 text-white/65 hover:text-white'
              }`}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>

            {/* Luxury Bag Pill */}
            <motion.button
              key={bagPulseKey}
              initial={bagPulseKey > 0 ? { scale: 1.16 } : false}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 440, damping: 18 }}
              onClick={onOpenBag}
              className={`store-bag-btn flex items-center gap-2 px-4 py-2 rounded-full text-[12px] font-semibold transition-all cursor-pointer shadow-lg ${
                lightSectionActive
                  ? 'bg-[#050505] text-white hover:bg-[#1A1A1D]'
                  : 'bg-gold-gradient text-[#050505] shadow-[#D4AF37]/20'
              }`}
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span className="hidden xs:inline">Bag</span>
              <span
                className={`inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-bold ${
                  lightSectionActive ? 'bg-[#D4AF37] text-[#050505]' : 'bg-[#050505] text-[#F2D98D]'
                }`}
              >
                {bagCount}
              </span>
            </motion.button>

            {/* Mobile Hamburger */}
            <button
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle menu"
              className="lg:hidden p-2 cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.24 }}
            className="store-mobile-drawer fixed top-[62px] left-0 right-0 z-40 bg-[#050505]/96 border-b border-[#D4AF37]/25 text-white px-6 py-6 lg:hidden backdrop-blur-2xl"
          >
            <div className="space-y-1">
              {onNavigate && (
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onNavigate('/shop');
                  }}
                  className="flex items-center justify-between w-full py-3 border-b border-[#D4AF37]/30 text-left cursor-pointer"
                >
                  <span className="font-royal text-lg text-[#F6E2A5] font-semibold">Shop All Products</span>
                  <span className="text-xs text-[#D4AF37]">→</span>
                </button>
              )}
              {NAV_LINKS.map((link) => (
                <button
                  key={link.id}
                  onClick={() => handleJump(link.id)}
                  className="flex items-center justify-between w-full py-3 border-b border-white/10 text-left cursor-pointer"
                >
                  <span className="font-editorial text-xl text-white">{link.label}</span>
                  <span className="text-xs text-[#D4AF37]">→</span>
                </button>
              ))}
            </div>
            <div className="mt-5 flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                {['GHS', 'USD', 'GBP'].map((cur) => (
                  <button
                    key={cur}
                    onClick={() => onCurrencyChange(cur)}
                    className={`px-3 py-1.5 rounded-full text-[11px] font-semibold border ${
                      currency === cur
                        ? 'bg-gold-gradient text-[#050505] border-transparent'
                        : 'border-white/20 text-white/75'
                    }`}
                  >
                    {cur}
                  </button>
                ))}
              </div>
              <button
                onClick={onToggleSound}
                className="flex items-center gap-2 text-[11px] font-semibold text-[#F2D98D] border border-[#D4AF37]/40 rounded-full px-3.5 py-1.5"
              >
                {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                {soundEnabled ? 'Sound On' : 'Sound Off'}
              </button>
            </div>
            <div className="mt-4 pt-4 border-t border-white/10">
              <InstallAppButton mode="store" className="w-full justify-center py-2.5" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
