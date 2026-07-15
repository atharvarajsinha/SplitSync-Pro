import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';

const MENU_WIDTH   = 180; // min-width of the menu in px
const MENU_GAP     = 4;   // gap between trigger and menu in px
const VIEWPORT_PAD = 8;   // minimum distance from viewport edge

function DropdownMenu({ triggerRef, align, items, onClose }) {
  const menuRef = useRef(null);
  const [style, setStyle] = useState({ opacity: 0 }); // hidden until positioned

  // Calculate and apply position after DOM paint
  useLayoutEffect(() => {
    if (!triggerRef.current) return;

    const rect     = triggerRef.current.getBoundingClientRect();
    const vw       = window.innerWidth;
    const vh       = window.innerHeight;
    const menuH    = menuRef.current?.offsetHeight || 200;
    const menuW    = Math.max(MENU_WIDTH, menuRef.current?.offsetWidth || MENU_WIDTH);

    // Vertical: prefer below, flip above when not enough room
    const spaceBelow = vh - rect.bottom - VIEWPORT_PAD;
    const spaceAbove = rect.top - VIEWPORT_PAD;
    const placeAbove = spaceBelow < menuH && spaceAbove >= menuH;

    const top = placeAbove
      ? rect.top  - menuH - MENU_GAP
      : rect.bottom + MENU_GAP;

    // Horizontal: align right or left of trigger, clamp to viewport
    let left = align === 'right'
      ? rect.right  - menuW
      : rect.left;

    // Clamp so menu never goes off screen
    left = Math.max(VIEWPORT_PAD, Math.min(left, vw - menuW - VIEWPORT_PAD));

    setStyle({ top, left, minWidth: menuW, opacity: 1 });
  }, [triggerRef, align]);

  // Close on outside click or scroll
  useEffect(() => {
    const close = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target) &&
          triggerRef.current && !triggerRef.current.contains(e.target)) {
        onClose();
      }
    };
    const closeOnScroll = () => onClose();

    document.addEventListener('mousedown', close);
    window.addEventListener('scroll', closeOnScroll, true); // capture phase catches nested scrollers
    return () => {
      document.removeEventListener('mousedown', close);
      window.removeEventListener('scroll', closeOnScroll, true);
    };
  }, [onClose, triggerRef]);

  // Close on Escape
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [onClose]);

  return createPortal(
    <motion.div
      ref={menuRef}
      initial={{ opacity: 0, scale: 0.95, y: -4 }}
      animate={{ opacity: style.opacity, scale: 1, y: 0 }}
      exit={{   opacity: 0, scale: 0.95, y: -4 }}
      transition={{ duration: 0.13, ease: 'easeOut' }}
      style={{
        position:  'fixed',
        top:       style.top,
        left:      style.left,
        minWidth:  style.minWidth,
        zIndex:    9999,
        pointerEvents: style.opacity === 0 ? 'none' : 'auto',
      }}
      className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-2xl overflow-hidden"
    >
      {items.map((item, i) =>
        item.divider
          ? <div key={i} className="border-t border-gray-200 dark:border-gray-700 my-1" />
          : (
            <button
              key={i}
              onMouseDown={(e) => {
                e.stopPropagation();
                if (!item.disabled) {
                  item.onClick?.(e);
                  onClose();
                }
              }}
              disabled={item.disabled}
              className={[
                'w-full flex items-center gap-3 px-4 py-2.5 text-sm text-left transition-colors',
                item.danger
                  ? 'text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20'
                  : 'text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700',
                item.disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer',
              ].join(' ')}
            >
              {item.icon && <span className="text-base shrink-0">{item.icon}</span>}
              <span>{item.label}</span>
            </button>
          )
      )}
    </motion.div>,
    document.body
  );
}

export default function Dropdown({ trigger, items = [], align = 'right', className = '' }) {
  const [open, setOpen]       = useState(false);
  const triggerWrapRef        = useRef(null);
  const close                 = useCallback(() => setOpen(false), []);

  return (
    <div ref={triggerWrapRef} className={`relative inline-block ${className}`}>
      <div onMouseDown={(e) => { e.stopPropagation(); setOpen(o => !o); }}>
        {trigger}
      </div>

      <AnimatePresence>
        {open && (
          <DropdownMenu
            triggerRef={triggerWrapRef}
            align={align}
            items={items}
            onClose={close}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
