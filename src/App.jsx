import { createPortal } from 'react-dom';
import ROUTES from './routes.json';
import FAQS_EN from './faqs-en.json';
import ARTICLES_DATA from './articles.json';
import STRINGS from './strings.json';
import React, { useState, useMemo, useRef, useEffect, useLayoutEffect, useCallback, useContext, createContext } from 'react';
import {
  MessageCircle, TrendingDown, Shield, Sparkles, Info,
  Plus, Minus, Trash2, ChevronDown, ChevronUp, ArrowLeft, ArrowRight, Zap,
  KeyRound, Search, ShieldCheck, X, Share2, Copy, AlertCircle, Check, Phone,
  ChevronLeft, ChevronRight, Menu, Mail, MapPin, Clock, Star, Quote, TrendingUp,
  Microscope, Scale, IndianRupee, Gem, Wallet, Percent, Store, Navigation, Smartphone,
  Camera, Landmark, Lock, EyeOff, Diamond, User,
} from 'lucide-react';

// ═════════════════════════════════════════════════════════════════════════════
//  SWITCHES — the only lines you normally need to edit
// ═════════════════════════════════════════════════════════════════════════════
const SHOW_CERTIFICATIONS = false; // true once IBJA membership + ISO 27001 certificate are in hand
const LEADS_URL           = 'https://script.google.com/macros/s/AKfycbxu4TMd91-s_LLdCwas_mbThurBMjg5zdKrN5E4hxruGwFRiO038W8vLyLkEJDNPkZW/exec'; // Google Apps Script → "Website leads" tab

// ─── Brand Tokens ─────────────────────────────────────────────────────────────
const C = {
  plum:    '#2b1450',
  purple:  '#3a1d6e',
  ink:     '#16121f',
  ink2:    '#2a2338',
  paper:   '#f6f2ea',
  paper2:  '#ede6d8',
  gold:    '#b8883a',
  gold2:   '#e0b765',
  gold3:   '#f1d78d',
  goldInk: '#8a6420',   // darker gold for small text on light backgrounds (4.8:1 contrast)
  mute:    '#7a6f62',
  white:   '#ffffff',
  green:   '#25D366',
};

// ─── Config ───────────────────────────────────────────────────────────────────
const SPOT_FALLBACK    = 15578;   // used only by the /margin calculator; the homepage shows RateWait until the live rate loads
const WHATSAPP_NUMBER  = '918169874545';
const STONE_RECOVERY   = 0.50;
const WASTAGE_RECOVERY = 0.95;
const MAX_ORNAMENTS    = 10;
const BUY_RATE_24K     = 15901;
const BUY_RATE_DATE    = '27 Apr 2026';
const KARATS           = [24, 22, 18, 14, 10];
const EMAIL            = 'hi@carat.money';
const ADDRESS          = '304, Zion, Sector 10, Kharghar, Navi Mumbai - 410210';
const PARTNER_URL      = 'https://carat-money-partners.web.app/partner/';
const MAP_EMBED        = 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3771.6109258300326!2d73.07529277602526!3d19.036858782159722!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3be7c3cf243723c3%3A0xa7274f01c46ec2d2!2sCarat%20Money!5e0!3m2!1sen!2sin!4v1793084207797!5m2!1sen!2sin';
// Opens Google Maps with directions straight to the Carat Money listing. The place is pinned by its
// map ID (0x3be7c3cf243723c3:0xa7274f01c46ec2d2, the same one the map embed uses), so the name in the
// path is only a label. Address text alone matched CaratLane, so never go back to a text-only link.
const DIRECTIONS_URL   = 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent('Carat Money, Kharghar, Navi Mumbai') + '&destination_place_id=ChIJwyM3JM_D5zsR0sJuxAFPJ6c';

// ─── Typography (Hindi / Kannada fonts switch in via GLOBAL_CSS) ──────────────
const SERIF = 'var(--f-serif)';
const SANS  = 'var(--f-sans)';
const MONO  = 'var(--f-mono)';

// Carat Money hallmark — spec 13.10.2026 (outer ring 2, hairline 1 @ 45%, "cm" scaled 0.961)
const CM_OUTER     = 'M100 10 C 150 10 188 60 188 130 C 188 200 150 250 100 250 C 50 250 12 200 12 130 C 12 60 50 10 100 10 Z';
const CM_INNER     = 'M100 22 C 142 22 176 66 176 130 C 176 194 142 238 100 238 C 58 238 24 194 24 130 C 24 66 58 22 100 22 Z';
const CM_TRANSFORM = 'translate(100 135) scale(0.961) translate(-98.97 -134.94)';
const CM_PATH      = 'M56.485 97.880L56.485 97.880Q51.385 97.880 45.988 102.640Q40.590 107.400 36.383 115.900Q32.175 124.400 30.730 135.620L30.730 135.620Q28.520 151.090 32.643 158.485Q36.765 165.880 45.605 165.880L45.605 165.880Q52.150 165.880 58.483 161.290Q64.815 156.700 68.640 146.670L68.640 146.670Q69.150 145.650 69.575 145.735L69.575 145.735Q70.255 145.905 69.830 147.010L69.830 147.010Q65.495 160.185 56.230 166.942Q46.965 173.700 36.170 173.700L36.170 173.700Q24.100 173.700 18.235 165.115Q12.370 156.530 14.750 139.955L14.750 139.955Q16.025 131.115 19.893 123.167Q23.760 115.220 29.498 109.142Q35.235 103.065 42.163 99.622Q49.090 96.180 56.400 96.180L56.400 96.180Q66.260 96.180 71.403 100.855Q76.545 105.530 76.035 112.330L76.035 112.330Q75.780 116.580 73.782 118.535Q71.785 120.490 69.320 120.490L69.320 120.490Q67.025 120.490 65.453 118.917Q63.880 117.345 64.050 114.710L64.050 114.710Q64.135 112.245 64.730 110.162Q65.325 108.080 65.325 105.275L65.325 105.275Q65.325 102.130 63.030 100.005Q60.735 97.880 56.485 97.880ZM111.980 165.030L111.980 165.030L126.600 119.130Q129.405 110.545 128.300 107.442Q127.195 104.340 123.795 104.340L123.795 104.340Q120.310 104.340 114.657 108.377Q109.005 112.415 102.885 121.425Q96.765 130.435 91.750 145.310L91.750 145.310Q89.115 153.300 88.265 157.338Q87.415 161.375 87.415 163.415L87.415 163.415Q87.415 164.690 88.010 165.625Q88.605 166.560 88.605 167.835L88.605 167.835Q88.605 170.300 85.078 171.873Q81.550 173.445 75.515 173.445L75.515 173.445Q71.350 173.445 70.883 171.363Q70.415 169.280 72.115 164.010L72.115 164.010L87.755 116.325Q90.050 109.270 89.540 106.550Q89.030 103.830 86.565 103.830L86.565 103.830Q84.780 103.830 82.358 105.402Q79.935 106.975 76.110 111.480L76.110 111.480Q75.430 112.245 75.005 112.075L75.005 112.075Q74.665 111.990 75.175 111.140L75.175 111.140Q79.680 104.255 85.375 100.515Q91.070 96.775 96.595 96.775L96.595 96.775Q104.415 96.775 104.415 104.085L104.415 104.085Q104.415 107.655 103.055 112.117Q101.695 116.580 99.910 121.170Q98.125 125.760 96.935 129.585L96.935 129.585Q102.970 117.430 109.728 110.248Q116.485 103.065 123.030 99.920Q129.575 96.775 135.015 96.775L135.015 96.775Q143.770 96.775 143.770 104.850L143.770 104.850Q143.770 109.015 141.603 115.390Q139.435 121.765 137.055 129.160L137.055 129.160Q146.065 111.905 156.095 104.340Q166.125 96.775 174.880 96.775L174.880 96.775Q181.765 96.775 183.338 102.045Q184.910 107.315 181.935 117.090L181.935 117.090L170.545 154.575Q168.165 162.565 168.845 164.988Q169.525 167.410 171.735 167.410L171.735 167.410Q173.520 167.410 175.900 165.880Q178.280 164.350 181.680 160.015L181.680 160.015Q182.445 159.080 182.785 159.250L182.785 159.250Q183.295 159.420 182.615 160.695L182.615 160.695Q178.960 166.730 173.817 170.088Q168.675 173.445 161.960 173.445L161.960 173.445Q155.755 173.445 154.183 169.662Q152.610 165.880 154.905 158.145L154.905 158.145L166.805 119.130Q169.355 110.545 168.377 107.442Q167.400 104.340 164 104.340L164 104.340Q160.515 104.340 154.863 108.335Q149.210 112.330 143.048 121.340Q136.885 130.350 131.870 145.395L131.870 145.395Q129.320 153.045 128.470 157.380Q127.620 161.715 127.620 163.755L127.620 163.755Q127.620 165.115 128.215 166.007Q128.810 166.900 128.810 168.090L128.810 168.090Q128.810 170.470 125.240 172.085Q121.670 173.700 115.720 173.700L115.720 173.700Q111.640 173.700 111.130 171.660Q110.620 169.620 111.980 165.030Z';

function CaratMark({ size = 64, color = '#e0b765', showInnerRing = true, showDots = true, style, ...rest }) {
  return (
    <svg viewBox="0 0 200 260" width={size} height={Math.round(size * 1.3)} role="img" aria-label="Carat Money" style={style} {...rest}>
      <path d={CM_OUTER} fill="none" stroke={color} strokeWidth="2"/>
      {showInnerRing && <path d={CM_INNER} fill="none" stroke={color} strokeWidth="1" opacity="0.45"/>}
      <path transform={CM_TRANSFORM} d={CM_PATH} fill={color}/>
      {showDots && (
        <>
          <circle cx="100" cy="36" r="2" fill={color}/>
          <circle cx="100" cy="224" r="2" fill={color}/>
        </>
      )}
    </svg>
  );
}

// ─── Hero hallmark + gold bar → ₹ animation ──────────────────────────────────
// Positions come from the hallmark's real place on screen, so the bar always
// lands on it: centred on phones, right-hand column on desktop.
const TOPBAR_H = 56;
function markInView(el) {
  if (!el) return false;
  const r = el.getBoundingClientRect();
  if (!r.height) return false;
  const visible = Math.min(r.bottom, window.innerHeight) - Math.max(r.top, TOPBAR_H);
  return visible / r.height >= 0.6;
}

function HeroMark() {
  const TOTAL_MS   = 3000;   // desktop: plays once, crossing the whole screen
  const PHONE_MS   = 2400;   // phones: the trip is only ~150px, so a quicker run reads as smooth, not sluggish
  const PHONE_GAP  = 3600;   // rest between loops, so it doesn't compete with the rotating line
  const CYCLE_MS   = PHONE_MS + PHONE_GAP;   // phones: every 6 s
  const DESK_CYCLE = TOTAL_MS + PHONE_GAP;   // desktop: every 6.6 s
  const START_MS = 800;

  const wrapRef = useRef(null);
  const [tick, setTick]         = useState(0);
  const [phase, setPhase]       = useState('idle');
  const [scrolled, setScrolled] = useState(false);
  const [geo, setGeo]           = useState(null);

  // "Out of view" = less than 60% of the hallmark visible below the fixed top bar. Until then the animation
  // keeps playing while the visitor scrolls; the bar is re-measured every frame, so it follows the hallmark.
  useEffect(() => {
    const onScroll = () => setScrolled(!markInView(wrapRef.current));
    onScroll();
    window.addEventListener('scroll', onScroll, { passive:true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Loops on every screen while at least 60% of the hallmark is visible: every 6 s on phones (2.4 s run),
  // every 6.6 s on desktop (3 s run). Runs are skipped while it's out of view and resume when it's back.
  // Plays whatever the phone's "Reduce Motion" setting, as the original did.
  useEffect(() => {
    if (window.__CM_STILL__) return;   // test hook only
    let raf, cycleTimer, initialTimer, running = false;
    const desk    = () => window.innerWidth >= 1024;
    const measure = el => { const r = el.getBoundingClientRect(); return { cx: r.left + r.width / 2, cy: r.top + r.height / 2, w: r.width, vw: window.innerWidth }; };
    const run = () => {
      const el = wrapRef.current;
      if (!el || running || !markInView(el) || document.hidden) return;
      if (!el.getBoundingClientRect().width) return;
      running = true;
      setGeo(measure(el));
      setPhase('running');
      const start = performance.now();
      const animate = now => {
        const elapsed = now - start;
        setGeo(measure(el));                     // re-measured every frame so the bar stays on the hallmark
        const dur = desk() ? TOTAL_MS : PHONE_MS;
        setTick(Math.min(elapsed / dur, 1));
        if (elapsed < dur) raf = requestAnimationFrame(animate);
        else { setTick(1); setPhase('idle'); running = false; }
      };
      raf = requestAnimationFrame(animate);
    };
    initialTimer = setTimeout(() => {
      run();
      cycleTimer = setInterval(run, desk() ? DESK_CYCLE : CYCLE_MS);   // each run is skipped while the hallmark is out of view
    }, START_MS);
    return () => { clearTimeout(initialTimer); clearInterval(cycleTimer); cancelAnimationFrame(raf); };
  }, []);

  const t      = tick;
  const active = phase === 'running' && !scrolled && geo !== null;
  let bar = null, rupee = null, cmGlow = false;

  if (active) {
    const { cx, cy, w, vw } = geo;
    const z        = Math.min(1.5, Math.max(1, w / 110));   // size factor vs the 110px phone logo
    const ovalHalf = (88 / 200) * w;
    const approach = 70 * z;
    const BAR_W    = 76 * z;
    const BAR_H    = 44 * z;
    const barEndT  = 0.55;
    const desk     = vw >= 1024;                          // desktop: start in the gap, never over the headline
    const startX   = -BAR_W / 2;                            // enters from the left screen edge on every size
    const endX     = cx - ovalHalf - BAR_W / 2;
    const barX     = startX + Math.min(t / barEndT, 1) * (endX - startX);
    const barRight = barX + BAR_W / 2;
    const dist     = (cx - ovalHalf) - barRight;
    let k = 1;
    if (dist < approach && dist >= 0) k = dist / approach;
    if (dist < 0) k = 0;
    const fadeIn   = 1;
    if (t < barEndT && k > 0.02) bar = { x: barX, y: cy, w: BAR_W * k, h: BAR_H * k, d: 10 * z * k, k, z, o: fadeIn };
    cmGlow = barRight > (cx - ovalHalf - approach) && t < 0.78 && t > 0;

    if (t >= 0.55 && t <= 0.97) {
      const rp   = (t - 0.55) / (0.97 - 0.55);
      const size = Math.min(56 * z, 56 * z * (rp / 0.4));
      rupee = {
        x: cx + ovalHalf + rp * (vw - cx - ovalHalf - 24 * z),
        y: cy + size * 0.38,
        size,
        opacity: rp < 0.72 ? 1 : 1 - (rp - 0.72) / 0.28,
      };
    }
  }

  const color = C.gold2;
  return (
    <div ref={wrapRef} className="hero-mark-svg" style={{ position:'relative', lineHeight:0 }}>
      <svg viewBox="0 0 200 260" style={{ width:'100%', height:'auto', display:'block' }} role="img" aria-label="Carat Money" xmlns="http://www.w3.org/2000/svg">
        <path d={CM_OUTER} fill="none" stroke={color} strokeWidth="2"/>
        <path d={CM_INNER} fill="none" stroke={color} strokeWidth="1" opacity="0.45"/>
        <path transform={CM_TRANSFORM} d={CM_PATH} fill={color}
          style={{
            filter:     cmGlow ? 'drop-shadow(0 0 8px #f1d78d)' : 'none',
            opacity:    cmGlow ? 1 : 0.85,
            transition: 'filter 0.25s ease, opacity 0.25s ease',
          }}/>
        <circle cx="100" cy="36"  r="2" fill={color}/>
        <circle cx="100" cy="224" r="2" fill={color}/>
      </svg>
      <span className="cm-shimmer" aria-hidden="true"/>

      {active && typeof document !== 'undefined' && createPortal(
        <svg className="hero-fly" aria-hidden="true" style={{ position:'fixed', top:0, left:0, width:'100vw', height:'100vh', pointerEvents:'none', zIndex:999, overflow:'visible' }}>
          <defs>
            <linearGradient id="cmBarTop" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%"   stopColor="#f7e08a"/>
              <stop offset="40%"  stopColor="#e0b765"/>
              <stop offset="100%" stopColor="#8a5e1a"/>
            </linearGradient>
            <linearGradient id="cmBarFace" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%"   stopColor="#f1d78d"/>
              <stop offset="50%"  stopColor="#c9922a"/>
              <stop offset="100%" stopColor="#7a4e12"/>
            </linearGradient>
            <linearGradient id="cmBarSide" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%"   stopColor="#b8883a"/>
              <stop offset="100%" stopColor="#6b3d0a"/>
            </linearGradient>
          </defs>

          {bar && (() => {
            const { w, h, d, k, z } = bar;
            const inset = w * 0.12;              // top edge inset each side (classic bar shape)
            const x = bar.x - w / 2;
            const y = bar.y - h / 2;
            const u = k * z;
            const frontPoints = `${x},${y+h} ${x+w},${y+h} ${x+w-inset},${y} ${x+inset},${y}`;
            const topPoints   = `${x+inset},${y} ${x+w-inset},${y} ${x+w-inset+d},${y-d} ${x+inset+d},${y-d}`;
            const sidePoints  = `${x+w},${y+h} ${x+w+d},${y+h-d} ${x+w-inset+d},${y-d} ${x+w-inset},${y}`;
            return (
              <g opacity={bar.o}>
                <polygon points={frontPoints} fill="url(#cmBarFace)"/>
                <polygon points={topPoints}   fill="url(#cmBarTop)"/>
                <polygon points={sidePoints}  fill="url(#cmBarSide)"/>
                {k > 0.4 && [0.28, 0.72].map((pos, i) => {
                  const rx    = x + w * pos;
                  const rtopX = x + inset + (w - 2 * inset) * pos;
                  return <line key={i} x1={rtopX} y1={y + 3 * u} x2={rx} y2={y + h - 3 * u} stroke="#8a5e1a" strokeWidth={1.2 * u} opacity="0.55"/>;
                })}
                {k > 0.5 && (
                  <polygon points={`${x+inset+4*u},${y+4*u} ${x+inset+w*0.18},${y+4*u} ${x+w*0.16},${y+h-6*u} ${x+4*u},${y+h-6*u}`} fill="white" opacity={0.1 * k}/>
                )}
              </g>
            );
          })()}

          {rupee && rupee.opacity > 0 && (
            <text x={rupee.x} y={rupee.y} textAnchor="middle" fontFamily="Georgia, serif" fontSize={rupee.size} fill="#e0b765" opacity={rupee.opacity}>₹</text>
          )}
        </svg>,
        document.body
      )}
    </div>
  );
}

const fmt = (n, d = 2) => {
  if (n === null || n === undefined || isNaN(n) || !isFinite(n)) return '—';
  return Number(n).toLocaleString('en-IN', { minimumFractionDigits: d, maximumFractionDigits: d });
};
const parseNum = v => { if (v === '' || v == null) return null; const n = parseFloat(v); return isNaN(n) ? null : n; };
const makeId        = () => `o_${Date.now()}_${Math.random().toString(36).slice(2,7)}`;
const blankOrnament = () => ({ id: makeId(), gross:'', stone:'', wastage:'', purity:'', pricePerGram:'' });
const fmtRange = v => v >= 100000 ? `~₹${(v/100000).toFixed(2)} L` : `~₹${(v/1000).toFixed(2)} K`;
const fmtTime       = d => d ? d.toLocaleTimeString('en-IN', { hour:'2-digit', minute:'2-digit' }) : null;
const copyToClipboard = async t => { try { await navigator.clipboard.writeText(t); return true; } catch { return false; } };

// ─── Motion helpers ──────────────────────────────────────────────────────────
const prefersReduced = () => typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Elements with class "rv" fade + rise into place the first time they scroll into view.
function useRevealOnScroll(deps = []) {
  useEffect(() => {
    document.documentElement.classList.add('cm-motion');
    const els = [...document.querySelectorAll('.rv:not([data-in])')];
    if (prefersReduced() || !('IntersectionObserver' in window)) { els.forEach(el => el.setAttribute('data-in', '')); return; }
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      if (e.isIntersecting) { e.target.setAttribute('data-in', ''); io.unobserve(e.target); }
    }), { threshold:0.12, rootMargin:'0px 0px -6% 0px' });
    els.forEach(el => io.observe(el));
    return () => io.disconnect();
  }, deps);
}
const stagger = (i, step = 70) => ({ '--d': `${i * step}ms` });

// Smoothly rolls a number to its new value (easeOutCubic).
function useTween(target, ms = 450) {
  const [val, setVal] = useState(target);
  const from = useRef(target);
  useEffect(() => {
    if (target === null || target === undefined) { from.current = 0; setVal(target); return; }
    if (prefersReduced()) { from.current = target; setVal(target); return; }
    const start = performance.now(), a = from.current ?? 0;
    let raf;
    const step = now => {
      // rAF's timestamp can be slightly earlier than `start`; clamp so the first frame never goes negative
      const p = Math.max(0, Math.min(1, (now - start) / ms)), e = 1 - Math.pow(1 - p, 3);
      const v = a + (target - a) * e;
      setVal(v); from.current = v;
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, ms]);
  return val;
}

// Counts every number inside a sentence up from zero, once, e.g. "5,000+ customers · ₹100Cr+".
function CountUp({ text, ms = 1400, delay = 300 }) {
  const [p, setP] = useState(prefersReduced() ? 1 : 0);
  useEffect(() => {
    if (prefersReduced()) return;
    let raf; const t0 = performance.now() + delay;
    const step = now => { const q = Math.max(0, Math.min(1, (now - t0) / ms)); setP(1 - Math.pow(1 - q, 3)); if (q < 1) raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [text]);
  if (p >= 1) return text;
  return String(text).replace(/\d[\d,]*(\.\d+)?/g, m => {
    const dec = (m.split('.')[1] || '').length, n = parseFloat(m.replace(/,/g, '')) * p;
    return n.toLocaleString('en-IN', { minimumFractionDigits:dec, maximumFractionDigits:dec });
  });
}

// ─── Contact, WhatsApp, analytics & lead capture ──────────────────────────────
const WA_MSG  = "Hi. I'm interested in selling gold.";

// ─── Ad-click attribution (for uploading qualified leads / deals back to Google Ads) ──
// On landing, Google's click id (gclid, or gbraid/wbraid on iOS) is kept for 90 days.
// Every WhatsApp message to us carries a short per-browser ref code ("Ref: K7Q2"); each
// WhatsApp tap logs ref + click id to the "WhatsApp refs" tab, and form leads carry both,
// so a chat or form lead can be matched to the ad click that brought it.
const ATTR_KEY = 'cm_attr';
const REF_KEY  = 'cm_ref';
const ATTR_TTL = 90 * 24 * 3600 * 1000;
function captureAttribution() {
  try {
    const q = new URLSearchParams(window.location.search);
    const gclid = q.get('gclid'), gbraid = q.get('gbraid'), wbraid = q.get('wbraid');
    if (!gclid && !gbraid && !wbraid) return;
    localStorage.setItem(ATTR_KEY, JSON.stringify({
      gclid: gclid || '', gbraid: gbraid || '', wbraid: wbraid || '',
      click_ts: new Date().toISOString(), landing: window.location.pathname,
    }));
  } catch { /* storage blocked */ }
}
if (typeof window !== 'undefined') captureAttribution();
function getAttribution() {
  try {
    const a = JSON.parse(localStorage.getItem(ATTR_KEY) || 'null');
    if (a && Date.now() - Date.parse(a.click_ts) < ATTR_TTL) return a;
  } catch { /* ignore */ }
  return null;
}
function getRef() {
  try {
    let r = localStorage.getItem(REF_KEY);
    if (!/^[A-Z2-9]{4}$/.test(r || '')) {
      const abc = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', b = new Uint8Array(4);
      crypto.getRandomValues(b);
      r = Array.from(b, x => abc[x % abc.length]).join('');
      localStorage.setItem(REF_KEY, r);
    }
    return r;
  } catch { return ''; }
}
// Fields added to every lead row and WhatsApp log row.
function attrFields() {
  const a = getAttribution() || {};
  return { ref: getRef(), gclid: a.gclid || '', gbraid: a.gbraid || '', wbraid: a.wbraid || '', click_ts: a.click_ts || '' };
}
function withRef(text) {
  const r = getRef();
  if (!r || /\bRef: [A-Z2-9]{4}\b/.test(text || '')) return text || '';
  return `${text || 'Hi Carat Money.'}\n\nRef: ${r}`;
}
// Fire-and-forget row in the "WhatsApp refs" tab (no email). Never blocks WhatsApp opening.
// sendBeacon first: the browser delivers it even when the page is backgrounded or killed
// the moment WhatsApp opens (a keepalive fetch can be dropped there, e.g. 2FQS on 16 Dec).
function sendLog(body) {
  if (!LEADS_URL) return;
  const json = JSON.stringify(body);
  try {
    if (navigator.sendBeacon && navigator.sendBeacon(LEADS_URL, new Blob([json], { type:'text/plain;charset=utf-8' }))) return;
  } catch { /* fall back to fetch */ }
  try {
    fetch(LEADS_URL, {
      method:'POST', mode:'no-cors', keepalive:true,
      headers:{ 'Content-Type':'text/plain;charset=utf-8' },
      body: json,
    }).catch(() => {});
  } catch { /* ignore */ }
}
function logWaRef(location) {
  sendLog({ type:'wa_ref', location: location || '', page: window.location.href, ...attrFields(), ts: new Date().toISOString() });
}
// Ad landing: log ref + click id once per ad click (Location "ad_landing", not a WhatsApp tap),
// so a later WhatsApp "Ref: XXXX" can be matched to its click even if the tap log is lost.
function logAdLanding() {
  try {
    const a = getAttribution();
    const id = a && (a.gclid || a.gbraid || a.wbraid);
    if (!id || !/[?&](gclid|gbraid|wbraid)=/.test(window.location.search)) return;
    if (localStorage.getItem('cm_landing_logged') === id) return;
    localStorage.setItem('cm_landing_logged', id);
    sendLog({ type:'wa_ref', location:'ad_landing', page: window.location.href, ...attrFields(), ts: new Date().toISOString() });
  } catch { /* storage blocked */ }
}
if (typeof window !== 'undefined') {
  if (document.readyState === 'complete') logAdLanding();
  else window.addEventListener('load', logAdLanding, { once:true });
}

const waUrl   = text => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(withRef(text))}`;
// Static links (header, menu, floating button…) carry no ref until clicked: the click
// listener in useClickTracking adds it at tap time.
const WA_LINK = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WA_MSG)}`;
const CALL_NUMBERS = [
  { tel:'+918169874545', label:'816 987 4545' },
  { tel:'+919653456868', label:'965 345 6868' },
];

// Google Analytics event (quietly does nothing if GA hasn't loaded)
function track(name, params = {}) {
  try { if (typeof window.gtag === 'function') window.gtag('event', name, params); } catch { /* ignore */ }
  if (CLARITY_EVENTS.has(name)) clarityMark(name);
}
// Mirror lead actions into Microsoft Clarity (loaded in index.html) so recordings can be
// filtered by them; the ref tag lets a recording be matched to a lead's "Ref: XXXX".
const CLARITY_EVENTS = new Set(['call_click', 'whatsapp_click', 'generate_lead']);
function clarityMark(name) {
  try {
    if (typeof window.clarity !== 'function') return;
    window.clarity('event', name);
    const r = getRef();
    if (r) window.clarity('set', 'ref', r);
  } catch { /* ignore */ }
}
function openWA(text, location, extra) {
  // Beacon transport so the hit survives tab switches / the page being backgrounded.
  // WhatsApp opens synchronously: deferring window.open to event_callback would be
  // outside the click gesture and get popup-blocked (iOS Safari especially).
  try {
    if (typeof window.gtag === 'function') window.gtag('event', 'whatsapp_click', {
      location, ...(extra || {}), transport_type: 'beacon', event_callback: () => {}, event_timeout: 1500,
    });
  } catch { /* ignore */ }
  clarityMark('whatsapp_click');
  logWaRef(location);
  window.open(waUrl(text), '_blank');
}
// For WhatsApp buttons that don't count as a seller lead (blog, buy coins, margin tool):
// adds the ref and logs it, without firing whatsapp_click.
function openWABiz(text, location) {
  logWaRef(location);
  window.open(waUrl(text), '_blank');
}
// Sends one lead row to the Google Sheet (the Apps Script also emails it).
// Resolves true once the request has gone out, false if it couldn't be sent
// (offline, blocked, or no reply within 15 s). The response itself is opaque (no-cors).
function postLead(payload) {
  if (!LEADS_URL) return Promise.resolve(false);
  const send = fetch(LEADS_URL, {
    method:'POST', mode:'no-cors', keepalive:true,
    headers:{ 'Content-Type':'text/plain;charset=utf-8' },
    body: JSON.stringify({ ...payload, ...attrFields(), ts: new Date().toISOString() }),
  }).then(
    r => { console.info('[lead] backend responded', { type: r.type, status: r.status }); return true; },
    err => { console.warn('[lead] send failed', err); return false; });
  const timeout = new Promise(res => setTimeout(() => { console.warn('[lead] send timed out after 15s'); res(false); }, 15000));
  return Promise.race([send, timeout]).catch(() => false);
}
// Full page load to another URL (the test harness can intercept it via window.__CM_NAV__).
function goTo(url) {
  if (typeof window.__CM_NAV__ === 'function') window.__CM_NAV__(url);
  else window.location.href = url;
}
// Where on the page a click happened, for call_click / whatsapp_click.
function clickLocation(el) {
  const tagged = el.closest('[data-loc]');
  if (tagged) return tagged.getAttribute('data-loc');
  if (el.closest('header')) return 'header';
  if (el.closest('footer')) return 'footer';
  const sec = el.closest('[id]');
  return sec ? sec.id : (window.location.pathname.replace(/^\//, '') || 'home');
}
// One listener for the whole site: every tel: and WhatsApp link, including ones added later.
function useClickTracking() {
  useEffect(() => {
    const onClick = e => {
      const a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
      if (!a) return;
      const href = a.getAttribute('href') || '';
      if (/^tel:/i.test(href)) track('call_click', { location: clickLocation(a) });
      else if (/wa\.me\/|api\.whatsapp\.com|^whatsapp:/i.test(href)) {
        const loc = clickLocation(a);
        // Our own number: add the ref code to the message just before WhatsApp opens.
        if (href.includes(`wa.me/${WHATSAPP_NUMBER}`)) {
          try {
            const u = new URL(href);
            const withR = waUrl(u.searchParams.get('text') || '');
            if (withR !== href) a.setAttribute('href', withR);
          } catch { /* leave link as is */ }
          logWaRef(loc);
        }
        track('whatsapp_click', { location: loc });
      }
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, []);
}
// Scroll to a homepage section; from any other page, go home first.
// Landing paths that all render the homepage: / , language paths (/hi …) and
// Google Ads sitelink paths (/reviews …) that scroll to a section on load.
const LANG_PATHS    = ROUTES.langPaths;     // { '/hi':'hi', '/mr':'mr', '/kn':'kn' }
const SECTION_PATHS = ROUTES.sectionPaths;  // { '/reviews':'reviews', '/live-gold-rate':'calculator', … }
const normPath   = p => (p && p.length > 1 ? p.replace(/\/+$/, '') : p) || '/';
const isHomePath = p => { const n = normPath(p); return n === '/' || n in LANG_PATHS || n in SECTION_PATHS; };

function goSection(id, navigate) {
  if (isHomePath(window.location.pathname)) {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior:'smooth', block:'start' });
  } else if (navigate) {
    navigate(`/#${id}`);
  } else {
    window.location.href = `/#${id}`;
  }
}

// ─── Routing ──────────────────────────────────────────────────────────────────
function useRoute() {
  const get = () => window.location.pathname || '/';
  const [route, setRoute] = useState(get);
  useEffect(() => {
    const h = () => setRoute(get());
    window.addEventListener('popstate', h);
    window.addEventListener('cm:route', h);   // URL swapped by the language toggle (replaceState)
    return () => { window.removeEventListener('popstate', h); window.removeEventListener('cm:route', h); };
  }, []);
  const navigate = useCallback(path => {
    // Going home keeps the visitor's language path (/ → /hi when Hindi was chosen)
    if (path === '/' || path.startsWith('/#')) {
      let l = null; try { l = localStorage.getItem('cm_lang'); } catch { /* private mode */ }
      if (l && `/${l}` in LANG_PATHS) path = `/${l}${path.slice(1)}`;
    }
    window.history.pushState({}, '', path);
    setRoute(get());
    window.scrollTo({ top:0, behavior:'instant' });
  }, []);
  const blogSlug = route.startsWith('/blog/') ? route.replace('/blog/', '') : null;
  return { route, navigate, blogSlug };
}

// ─── SEO ──────────────────────────────────────────────────────────────────────
const SEO_MAP = { '/': ROUTES.homeSeo.en, ...ROUTES.pages };   // shared with vite.config.js (static per-route HTML)
function setCanonical(href) {
  let link = document.querySelector('link[rel="canonical"]');
  if (!link) { link = document.createElement('link'); link.setAttribute('rel', 'canonical'); document.head.appendChild(link); }
  link.setAttribute('href', href);
}
// hreflang alternates belong on the homepage family only (/, /hi, /mr, /kn and sitelink paths)
function setHreflang(on) {
  const links = document.querySelectorAll('link[rel="alternate"][hreflang]');
  if (!on) { links.forEach(l => l.remove()); return; }
  if (links.length === ROUTES.hreflang.length) return;
  links.forEach(l => l.remove());
  ROUTES.hreflang.forEach(([hl, p]) => {
    const l = document.createElement('link');
    l.setAttribute('rel', 'alternate'); l.setAttribute('hreflang', hl); l.setAttribute('href', ROUTES.site + p);
    document.head.appendChild(l);
  });
}
function useSEO(route, homeLang) {
  useEffect(() => {
    if (!route) return;
    setCanonical(`https://carat.money${route}`);
    const seo = homeLang ? (ROUTES.homeSeo[homeLang] || ROUTES.homeSeo.en) : (SEO_MAP[route] || SEO_MAP['/']);
    document.title = seo.title;
    const em = (sel, attr, val, content) => {
      let el = document.querySelector(sel);
      if (!el) { el = document.createElement('meta'); el.setAttribute(attr, val); document.head.appendChild(el); }
      el.setAttribute('content', content);
    };
    em('meta[property="og:url"]',        'property', 'og:url',          `https://carat.money${route}`);
    em('meta[name="description"]',       'name',     'description',     seo.desc);
    em('meta[property="og:title"]',      'property', 'og:title',        seo.title);
    em('meta[property="og:description"]','property', 'og:description',  seo.desc);
    em('meta[property="og:type"]',       'property', 'og:type',         'website');
  }, [route, homeLang]);
}

// ─── Live spot rate ───────────────────────────────────────────────────────────
function useSpotRate() {
  const [spot, setSpot] = useState({ raw:null, display:null, updatedAt:null, loading:true, error:false });
  const fetch_ = useCallback(async () => {
    try {
      const res  = await fetch('/api/rate');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      const raw     = Math.round(data.sellPerGram);
      const display = Math.round(raw * 1.03 * 0.965);
      setSpot({ raw, display, updatedAt: new Date(), loading:false, error:false });
    } catch (e) {
      console.warn('[spot]', e.message);
      setSpot(p => ({ ...p, loading:false, error:true }));
    }
  }, []);
  useEffect(() => { fetch_(); const id = setInterval(fetch_, 60_000); return () => clearInterval(id); }, [fetch_]);
  return spot;
}

// ─── Languages (homepage only — blog and other pages stay in English) ─────────
// Hindi, Marathi and Kannada are first drafts: have a native speaker review before launch.
const LANGS = [
  { code:'en', short:'EN',  name:'English' },
  { code:'hi', short:'हिं', name:'हिन्दी' },
  { code:'mr', short:'मरा', name:'मराठी' },
  { code:'kn', short:'ಕ',   name:'ಕನ್ನಡ' },
];
const LANG_CODES = LANGS.map(l => l.code);

// Real Google reviews, quoted word for word (only first name + initial shown). Update by hand from the listing.
const GOOGLE_PLACE_ID    = 'ChIJwyM3JM_D5zsR0sJuxAFPJ6c';
const GOOGLE_REVIEWS_URL = `https://search.google.com/local/reviews?placeid=${GOOGLE_PLACE_ID}`;
const GOOGLE_RATING      = '5.0';
const GOOGLE_COUNT       = 13;
const GOOGLE_REVIEWS = [
  { n:'Snehal S.',  guide:false, d:'2026-11', q:"I was hesitant about selling our old 22k gold bangles, but Carat Money in Navi Mumbai made it completely transparent. They didn't just guess the value. They used an XRF analyzer machine right in front of me to check the exact purity and weighed it down to the milligram. They walked me through today's live gold rate and explained how the hallmarking verification works. No hidden evaluation fees or any pressure to sell. A very professional gold buying experience." },
  { n:'Sanchit D.', guide:false, d:'2026-11', q:"It was my first gold selling experience. I checked reviews thoroughly for everyone, only found 5 star ratings but was disappointed with low rates everywhere. Visited 2 places in total before trying carat money. Staff here is very kind. Since it was my first time, i had lots of questions about the old 18K gold i had gotten from my grandmother. They answered all my questions very patiently, even the silly ones. KYC took just 2 mins and they completed the whole process in less than 20 mins. If I sell again, I will definitely come here again. Big thank you to carat money team" },
  { n:'Sanjiv K.',  guide:true,  d:'2026-11', q:"Amazing experience\nI wanted to sell some old gold chains but had lost the original purchase bill. Most local jewelers make a big issue or try to cut the rate by 15%, but Carat Money in Navi Mumbai was completely professional. They didn't penalize me for the missing receipt. Instead, they tested the gold purity on the spot with their machine and gave me the exact market price for the day. If you need to sell gold without a bill safely, this is the most transparent place." },
  { n:'Sunil P.',   guide:true,  d:'2026-11', q:"Excellent\nKeep up the good work 👏\nMy family visited to sell our old gold. Tried to sell in 3 other places, they were charging extremely high deductions. We were helpless but Carat money was extremely transparent with pricing. happy to see they are nearby in kharghar" },
  { n:'Sakshi B.',  guide:false, d:'2026-10', q:"They gave me better rate than jewellers. Very happy with the service.will definitely visit again" },
];

// src/strings.json is shared with vite.config.js, which writes a static copy of each page's text
// into its HTML for crawlers. English FAQs live in src/faqs-en.json.
const STR = { ...STRINGS, en: { ...STRINGS.en, faqs: FAQS_EN } };

const LangCtx = createContext({ lang:'en', setLang:() => {}, t:k => (STR.en[k] !== undefined ? STR.en[k] : k) });
const useT  = () => useContext(LangCtx);
const makeT = lang => key => {
  const table = STR[lang] || STR.en;
  if (table[key] !== undefined) return table[key];
  if (STR.en[key] !== undefined) return STR.en[key];
  return key;
};
const fill = (s, vars) => String(s).replace(/\{(\w+)\}/g, (_, k) => (vars[k] !== undefined ? vars[k] : ''));

function useLangState() {
  const [lang, setLangRaw] = useState(() => {
    const pl = LANG_PATHS[normPath(window.location.pathname)];
    if (pl) { try { localStorage.setItem('cm_lang', pl); } catch { /* private mode */ } return pl; }
    try {
      const q = new URLSearchParams(window.location.search).get('lang');
      if (/^\/thank-you\/?$/.test(window.location.pathname) && LANG_CODES.includes(q)) {
        try { localStorage.setItem('cm_lang', q); } catch { /* private mode */ }
        return q;
      }
    } catch { /* ignore */ }
    try { const v = localStorage.getItem('cm_lang'); return LANG_CODES.includes(v) ? v : 'en'; } catch { return 'en'; }
  });
  const setLang = useCallback(v => {
    if (!LANG_CODES.includes(v)) return;
    setLangRaw(v);
    try { localStorage.setItem('cm_lang', v); } catch { /* private mode */ }
    track('language_change', { language:v });
    // On / and /hi|/mr|/kn the address follows the language (no reload). Sitelink paths keep theirs.
    try {
      const p = normPath(window.location.pathname);
      if (p === '/' || p in LANG_PATHS) {
        const np = v === 'en' ? '/' : `/${v}`;
        if (np !== p) {
          window.history.replaceState(window.history.state, '', np + window.location.search + window.location.hash);
          window.dispatchEvent(new Event('cm:route'));
        }
      }
    } catch { /* ignore */ }
  }, []);
  return [lang, setLang];
}

// ─── Global CSS (responsive layout lives here; colours stay inline) ───────────
const GLOBAL_CSS = `
  :root { --f-serif:'Fraunces', Georgia, serif; --f-sans:'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; --f-mono:'JetBrains Mono', 'Courier New', monospace; }
  :root[lang="hi"] { --f-serif:'Fraunces', 'Noto Sans Devanagari', Georgia, serif; --f-sans:'Inter', 'Noto Sans Devanagari', -apple-system, BlinkMacSystemFont, sans-serif; --f-mono:'JetBrains Mono', 'Noto Sans Devanagari', monospace; }
  :root[lang="mr"] { --f-serif:'Fraunces', 'Noto Sans Devanagari', Georgia, serif; --f-sans:'Inter', 'Noto Sans Devanagari', -apple-system, BlinkMacSystemFont, sans-serif; --f-mono:'JetBrains Mono', 'Noto Sans Devanagari', monospace; }
  :root[lang="kn"] { --f-serif:'Fraunces', 'Noto Sans Kannada', Georgia, serif; --f-sans:'Inter', 'Noto Sans Kannada', -apple-system, BlinkMacSystemFont, sans-serif; --f-mono:'JetBrains Mono', 'Noto Sans Kannada', monospace; }
  :root[lang="hi"] body *, :root[lang="mr"] body *, :root[lang="kn"] body * { letter-spacing:0!important; }
  :root[lang="hi"] h1, :root[lang="hi"] h2, :root[lang="hi"] h3, :root[lang="mr"] h1, :root[lang="mr"] h2, :root[lang="mr"] h3, :root[lang="kn"] h1, :root[lang="kn"] h2, :root[lang="kn"] h3 { line-height:1.35!important; }

  * { -webkit-tap-highlight-color:transparent; box-sizing:border-box; }
  /* no sideways scrolling on small phones: decorative overflow (glows, carousels) is clipped, not scrollable */
  html, body { overflow-x:clip; }
  html { scroll-behavior:smooth; -webkit-text-size-adjust:100%; }
  body { margin:0; background:${C.paper}; }
  img { max-width:100%; }
  [id] { scroll-margin-top:72px; }
  @keyframes pulse      { 0%,100%{opacity:1} 50%{opacity:.5} }
  @keyframes fadeSlide  { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
  @keyframes stickyDrop { from{opacity:0;transform:translateY(-10px)} to{opacity:1;transform:translateY(0)} }
  @keyframes stickySwap { from{opacity:0;transform:translateY(-4px)} to{opacity:1;transform:translateY(0)} }
  @keyframes slideUp    { from{transform:translateY(100%)} to{transform:translateY(0)} }
  @keyframes fadeIn     { from{opacity:0} to{opacity:1} }
  @keyframes glowPulse  { 0%{box-shadow:0 0 0 0 rgba(224,183,101,.7)} 50%{box-shadow:0 0 0 14px rgba(224,183,101,0)} 100%{box-shadow:0 0 0 0 rgba(224,183,101,0)} }
  .rate-wait { letter-spacing:.08em; opacity:.75; animation:pulse 1.4s ease-in-out infinite; }
  @keyframes floatY     { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-6px)} }
  input:focus,textarea:focus,select:focus { outline:none; border-color:${C.gold}!important; box-shadow:0 0 0 3px rgba(184,136,58,.14)!important; }
  a:focus-visible, button:focus-visible { outline:2px solid ${C.gold2}; outline-offset:2px; }
  button { font-family:inherit; }
  button:active:not(:disabled) { transform:translateY(1px); }
  input[type=number]::-webkit-inner-spin-button,
  input[type=number]::-webkit-outer-spin-button { -webkit-appearance:none; margin:0; }
  input[type=number] { -moz-appearance:textfield; }
  @media (prefers-reduced-motion: reduce) {
    html { scroll-behavior:auto; }
    *, *::before, *::after { animation-duration:.01ms!important; animation-iteration-count:1!important; transition-duration:.01ms!important; }
  }

  /* motion: reveal on scroll (only once JS is running, so content is never hidden without it) */
  .cm-motion .rv { opacity:0; transform:translateY(20px); transition:opacity .5s cubic-bezier(.2,.7,.2,1), transform .5s cubic-bezier(.2,.7,.2,1); transition-delay:var(--d, 0ms); will-change:opacity, transform; }
  .cm-motion .rv[data-in] { opacity:1; transform:none; }
  @keyframes shimmer { 0%, 72% { transform:translateX(-130%) skewX(-18deg); } 100% { transform:translateX(230%) skewX(-18deg); } }
  .hero-mark-svg { overflow:hidden; border-radius:50%; }
  .cm-menu-open .hero-fly, .cm-sheet-open .hero-fly { display:none; }
  .cm-shimmer { position:absolute; top:0; left:0; width:45%; height:100%; pointer-events:none; background:linear-gradient(90deg, rgba(255,255,255,0), rgba(255,246,214,.55), rgba(255,255,255,0)); animation:shimmer 7s ease-in-out 4.2s infinite; transform:translateX(-130%) skewX(-18deg); mix-blend-mode:soft-light; }
  @keyframes popIn  { 0% { transform:scale(.6); opacity:0; } 70% { transform:scale(1.08); opacity:1; } 100% { transform:scale(1); } }
  @keyframes glowGreen { 0% { box-shadow:0 0 0 0 rgba(37,211,102,.55); } 100% { box-shadow:0 0 0 16px rgba(37,211,102,0); } }
  @keyframes dotPing { 0% { box-shadow:0 0 0 0 rgba(37,211,102,.7); } 100% { box-shadow:0 0 0 8px rgba(37,211,102,0); } }
  .lift { transition:transform .25s cubic-bezier(.2,.7,.2,1), box-shadow .25s; }
  @media (hover:hover) { .lift:hover { transform:translateY(-3px); box-shadow:0 12px 28px rgba(22,18,31,.12)!important; } }
  @media (hover:hover) { button:not(:disabled):hover, a.btn-like:hover { filter:brightness(1.05); } }
  button, a { transition:filter .2s, background-color .2s, color .2s, box-shadow .2s; }
  .tb-navlink.on { color:${C.gold3}!important; box-shadow:inset 0 -2px 0 ${C.gold2}; border-radius:4px 4px 0 0; }
  .tb-progress { position:absolute; left:0; bottom:-1px; height:2px; width:100%; background:linear-gradient(90deg, ${C.gold}, ${C.gold3}); transform-origin:left; transform:scaleX(0); }

  /* show / hide by screen size */
  @media (max-width:767.98px)  { .hide-m { display:none!important; } }
  @media (min-width:768px)     { .hide-d { display:none!important; } }
  @media (max-width:1023.98px) { .hide-lt-lg { display:none!important; } }
  @media (min-width:1024px)    { .hide-lg { display:none!important; } }

  /* top bar */
  @media (max-width:599.98px)  { .tb-name:not(.tb-name-on) { display:none; } }
  @media (max-width:359.98px)  { .tb-name-on { font-size:14px!important; } }
  @media (max-width:339.98px)  { .tb-name-on { display:none; } }
  /* very small phones (<360px, e.g. 320px): Call becomes icon-only so the header fits without sideways scroll */
  @media (max-width:359.98px)  { .tb-call-t { display:none; } }
  @media (max-width:399.98px)  { .tb-k, .tb-live { display:none; } }
  @media (max-width:1279.98px) { .tb-links { display:none!important; } }
  @media (min-width:1280px)    { .tb-menu-btn { display:none!important; } }
  .tb-callnum { display:none; font-family:${MONO}; font-size:13px; font-weight:500; color:${C.gold3}; white-space:nowrap; letter-spacing:.02em; user-select:all; }
  @media (min-width:1025px)    { .tb-callnum { display:inline; } }
  .tb-navlink { background:none; border:none; color:rgba(241,215,141,.82)!important; font-family:var(--f-sans); font-size:13.5px; font-weight:500; padding:8px 9px; border-radius:4px; cursor:pointer; white-space:nowrap; text-decoration:none; }
  .tb-navlink:hover { color:${C.gold3}!important; background:rgba(224,183,101,.08); }

  /* layout */
  .cm-wrap { width:100%; max-width:1264px; margin:0 auto; padding:0 16px; }
  @media (min-width:768px) { .cm-wrap { padding:0 32px; } }
  .cm-sec { padding:52px 0; }
  @media (min-width:1024px) { .cm-sec { padding:80px 0; } }
  .cm-h2 { font-family:var(--f-serif); font-weight:350; font-size:clamp(28px, 4vw, 42px); line-height:1.12; letter-spacing:-0.02em; margin:0; }

  /* hero */
  .hero { padding:calc(56px + 28px) 0 40px; background:radial-gradient(1200px 520px at 78% 0%, rgba(224,183,101,.13), transparent 60%), ${C.paper}; }
  @media (min-width:1024px) { .hero { padding:calc(56px + 56px) 0 64px; } }
  .hero-grid { display:grid; grid-template-columns:1fr; gap:20px; align-items:center; }
  @media (min-width:1024px) { .hero-grid { grid-template-columns:1.25fr .75fr; gap:56px; } }
  .hero-visual { order:-1; display:flex; flex-direction:column; align-items:center; }
  @media (min-width:1024px) { .hero-visual { order:0; } }
  .hero-mark-svg { width:104px; }
  @media (min-width:768px)  { .hero-mark-svg { width:140px; } }
  @media (min-width:1024px) { .hero-mark-svg { width:220px; } }
  .hero-text { text-align:center; }
  /* hero photo: right column on desktop with the hallmark as a seal on its corner; below the calculator on phones */
  .hero-figure { position:relative; display:flex; flex-direction:column; align-items:center; }
  .hero-photo { display:none; }
  .hero-photo-m { margin:22px auto 0; max-width:420px; }
  .hero-photo-m img { display:block; width:100%; height:auto; border-radius:12px; box-shadow:0 16px 36px rgba(43,20,80,.16); }
  @media (min-width:1024px) {
    .hero-figure { display:block; width:100%; max-width:440px; margin:0 auto; }
    .hero-photo { display:block; width:100%; height:auto; border-radius:14px; box-shadow:0 24px 50px rgba(43,20,80,.18); }
    .hero-glow { display:none; }
    .hero-seal { position:absolute; top:-26px; right:-26px; z-index:2; }
    .hero-seal .hero-mark-svg { width:120px; background:${C.paper}; box-shadow:0 10px 24px rgba(43,20,80,.2); }
  }
  .hero-h1 { font-family:var(--f-serif); font-weight:350; font-size:clamp(34px, 5.4vw, 62px); line-height:1.04; letter-spacing:-0.025em; color:${C.ink}; margin:0 0 14px; }
  .hero-ctas { display:flex; flex-direction:column; gap:10px; margin:24px 0 18px; }
  @media (min-width:600px)  { .hero-ctas { flex-direction:row; justify-content:center; } }
  @media (min-width:1024px) { .hero-text { text-align:left; } .hero-ctas { justify-content:flex-start; } }

  /* hero tiles: compact strip on phones, cards from tablet up */
  .tiles { display:grid; grid-template-columns:repeat(3,1fr); margin-top:28px; background:${C.white}; border:1px solid rgba(26,20,38,.1); border-radius:8px; box-shadow:0 2px 12px rgba(22,18,31,.06); }
  .tile { display:flex; flex-direction:column; align-items:center; text-align:center; gap:8px; padding:14px 6px; }
  .tile + .tile { border-left:1px solid rgba(26,20,38,.08); }
  .tile-t { font-size:12.5px; font-weight:600; line-height:1.3; color:${C.ink}; }
  .tile-d, .tile-link { display:none; }
  .tile-ic { width:40px; height:40px; border-radius:50%; flex-shrink:0; display:flex; align-items:center; justify-content:center; background:${C.paper2}; color:${C.plum}; border:1px solid rgba(184,136,58,.25); }
  @media (min-width:768px) {
    .tiles { gap:20px; background:transparent; border:none; box-shadow:none; margin-top:48px; }
    .tile { align-items:flex-start; text-align:left; gap:14px; padding:22px; background:${C.white}; border:1px solid rgba(26,20,38,.1); border-radius:8px; box-shadow:0 2px 12px rgba(22,18,31,.06); }
    .tile + .tile { border-left:1px solid rgba(26,20,38,.1); }
    .tile-t { font-family:var(--f-serif); font-weight:350; font-size:20px; letter-spacing:-0.01em; margin-bottom:6px; }
    .tile-d { display:block; font-size:14px; color:${C.mute}; line-height:1.55; }
    .tile-link { display:inline-block; }
    .tile-ic { width:48px; height:48px; }
  }
  @media (min-width:1024px) { .tile { flex-direction:row; gap:16px; padding:24px; } }

  /* rate + calculator + get in touch */
  /* hero: rotating "what the gold becomes" line, family line, assurances */
  .sr-only { position:absolute; width:1px; height:1px; padding:0; margin:-1px; overflow:hidden; clip:rect(0,0,0,0); white-space:nowrap; border:0; }
  .hero-turn { font-family:var(--f-serif); font-size:clamp(20px, 2.4vw, 26px); font-weight:350; color:${C.gold}; line-height:1.3; margin:0 0 12px; }
  .ru { display:grid; justify-items:center; }   /* own centred line on phones/tablets, so short phrases never leave a gap */
  @media (min-width:1024px) { .ru { display:inline-grid; justify-items:start; vertical-align:bottom; } }
  .ru > span { grid-area:1 / 1; white-space:nowrap; font-style:italic; color:${C.plum}; opacity:0; transform:translateY(.4em); transition:opacity .55s ease, transform .6s cubic-bezier(.2,.7,.2,1); }
  .ru > span.on  { opacity:1; transform:none; }
  .ru > span.off { opacity:0; transform:translateY(-.4em); }
  @media (prefers-reduced-motion: reduce) { .ru > span { transform:none!important; transition-property:opacity!important; transition-duration:.5s!important; } }
  .hero-family { font-family:var(--f-serif); font-style:italic; font-size:16px; font-weight:350; color:${C.ink2}; line-height:1.55; margin:0 auto 16px; max-width:440px; animation:fadeSlide .9s ease 1.1s both; }
  @media (min-width:1024px) { .hero-family { margin:0 0 18px; max-width:640px; padding-left:14px; border-left:2px solid rgba(224,183,101,.75); } }
  .hero-assure { list-style:none; padding:0; margin:0 auto; width:fit-content; max-width:100%; display:flex; flex-direction:column; align-items:flex-start; gap:7px; font-family:var(--f-sans); font-size:14px; font-weight:600; color:${C.ink2}; line-height:1.4; text-align:left; }
  .hero-assure > li { display:flex; align-items:flex-start; gap:8px; }
  .hero-assure > li > svg { flex-shrink:0; margin-top:2px; }
  @media (min-width:1024px) { .hero-assure { margin:0; } }
  @media (max-width:379.98px) { .hero-assure { font-size:13px; } }
  .est-gst { margin-top:10px; font-family:var(--f-sans); font-size:12px; }
  .est-gst button { display:inline-flex; align-items:center; gap:4px; background:none; border:none; padding:0; cursor:pointer; color:${C.mute}; font:500 12px/1.4 var(--f-sans); }
  .est-gst-tip { margin-top:6px; padding:8px 10px; border-radius:4px; background:rgba(224,183,101,.1); color:${C.ink2}; line-height:1.5; animation:fadeSlide .25s ease; }
  .next-grid { display:grid; grid-template-columns:1fr 1fr; gap:10px; }
  @media (min-width:1024px) { .next-grid { grid-template-columns:repeat(4, 1fr); gap:16px; } }
  .next-card { position:relative; display:flex; flex-direction:column; align-items:flex-start; gap:10px; min-height:118px; padding:16px; border-radius:10px; text-align:left; cursor:pointer; background:${C.white}; border:1px solid rgba(184,136,58,.3); box-shadow:0 2px 10px rgba(22,18,31,.05); }
  .next-ic { width:36px; height:36px; border-radius:50%; display:flex; align-items:center; justify-content:center; background:${C.paper}; color:${C.plum}; border:1px solid rgba(184,136,58,.3); }
  .next-t { font:600 14.5px/1.35 var(--f-sans); color:${C.ink}; padding-right:16px; }
  .next-arrow { position:absolute; right:12px; bottom:14px; color:${C.goldInk}; }
  .lang-dd-menu button:hover { background:${C.paper}; }
  :root:is([lang=hi],[lang=mr],[lang=kn]) .ru > span,
  :root:is([lang=hi],[lang=mr],[lang=kn]) .it-en { font-style:normal!important; }

  /* estimator: reassurance that settles in once a weight is typed */
  .est-chips { display:flex; flex-wrap:wrap; gap:6px 14px; margin-top:12px; }
  .est-chips > span { display:inline-flex; align-items:center; gap:5px; font-family:var(--f-sans); font-size:12.5px; font-weight:500; color:${C.ink2}; }
  .est-soft { display:flex; flex-wrap:wrap; align-items:baseline; gap:2px 8px; margin-top:12px; padding-top:12px; border-top:1px dashed rgba(26,20,38,.14); font-family:var(--f-sans); font-size:13px; }
  .est-soft button { background:none; border:none; padding:0; cursor:pointer; font:600 13px/1.4 var(--f-sans); color:${C.goldInk}; text-decoration:underline; text-underline-offset:3px; text-align:left; }

  /* XRF photo: photographed → scanned → read → 22K */
  .xrf-mask { position:absolute; aspect-ratio:1 / 1; border-radius:50%; background:#56636c; transition:opacity .6s ease; pointer-events:none; }
  .xrf-flash { position:absolute; inset:0; background:#fff; pointer-events:none; animation:xrfFlash .45s ease-out both; }
  @keyframes xrfFlash { 0% { opacity:0; } 25% { opacity:.85; } 100% { opacity:0; } }
  .xrf-scan { position:absolute; overflow:hidden; pointer-events:none; }
  .xrf-scan i { position:absolute; left:0; right:0; top:-14%; height:14%; background:linear-gradient(180deg, rgba(241,215,141,0), rgba(241,215,141,.5) 70%, rgba(224,183,101,.95)); box-shadow:0 2px 10px rgba(224,183,101,.6); animation:xrfScan 1.15s ease-in-out infinite; }
  @keyframes xrfScan { from { top:-14%; } to { top:100%; } }
  .xrf-chip { position:absolute; left:4%; top:4%; display:inline-flex; align-items:center; gap:5px; padding:4px 9px; border-radius:999px; background:rgba(43,20,80,.9); color:${C.gold3}; font:600 11px/1.3 var(--f-sans); animation:fadeSlide .35s ease both; }
  .xrf-card { position:absolute; left:7%; right:7%; bottom:5%; display:flex; align-items:center; gap:10px; padding:9px 12px; border-radius:8px; background:rgba(43,20,80,.93); color:${C.gold3}; font-family:var(--f-sans); font-size:12px; box-shadow:0 8px 20px rgba(0,0,0,.25); animation:fadeSlide .35s ease both; }
  .xrf-k { opacity:.8; white-space:nowrap; }
  .xrf-v { font-family:var(--f-mono); font-weight:600; font-size:14px; color:${C.white}; min-width:50px; text-align:right; }
  .xrf-bar { flex:1; height:4px; border-radius:2px; background:rgba(241,215,141,.18); overflow:hidden; }
  .xrf-bar i { display:block; height:100%; background:linear-gradient(90deg, ${C.gold}, ${C.gold3}); }
  .xrf-r { display:inline-flex; align-items:center; justify-content:flex-end; gap:4px; min-width:44px; font-family:var(--f-mono); font-weight:700; font-size:13px; color:rgba(241,215,141,.45); }
  .xrf-r.on { color:${C.gold3}; animation:popIn .4s cubic-bezier(.2,.7,.2,1) both; }

  /* booking: visit preferences + thank-you */
  .git-opts { display:flex; flex-wrap:wrap; gap:8px; }
  .git-opt { display:inline-flex; align-items:center; gap:6px; padding:8px 13px; border-radius:999px; border:1px solid rgba(224,183,101,.35); background:transparent; color:${C.gold3}; font:600 13px/1.2 var(--f-sans); cursor:pointer; transition:background .2s, border-color .2s; }
  .git-opt[data-on] { background:rgba(224,183,101,.18); border-color:${C.gold2}; }
  .bank-drop { position:relative; width:64px; height:64px; border-radius:50%; background:rgba(224,183,101,.12); border:1px solid rgba(224,183,101,.35); display:flex; align-items:center; justify-content:center; }
  .bd-coin { position:absolute; left:50%; top:4px; width:22px; height:22px; margin-left:-11px; border-radius:50%; background:linear-gradient(${C.gold3}, ${C.gold}); color:${C.plum}; font:700 13px/22px var(--f-sans); text-align:center; animation:coinDrop .9s cubic-bezier(.5,0,.75,0) .15s both; }
  @keyframes coinDrop { 0% { transform:translateY(-26px); opacity:0; } 25% { opacity:1; } 85% { transform:translateY(14px) scale(.8); opacity:1; } 100% { transform:translateY(18px) scale(.5); opacity:0; } }
  .bd-tick { position:absolute; right:-3px; bottom:-3px; width:24px; height:24px; border-radius:50%; background:${C.green}; display:flex; align-items:center; justify-content:center; box-shadow:0 0 0 3px ${C.plum}; animation:popIn .45s cubic-bezier(.2,.7,.2,1) 1.05s both; }

  .est-row { display:grid; gap:10px; }
  @media (min-width:600px) { .est-row { grid-template-columns:150px 1fr; } }
  .est-out { display:grid; gap:12px; margin-top:14px; align-items:center; }
  @media (min-width:600px) { .est-out { grid-template-columns:1fr auto; } }
  .rs-row { display:flex; flex-wrap:wrap; align-items:center; gap:12px 28px; }
  .rs-time { margin-left:auto; display:flex; flex-direction:column; align-items:flex-end; gap:6px; }
  .rs-daily { background:none; border:none; padding:0; cursor:pointer; display:inline-flex; align-items:center; gap:6px; font:600 13px/1.3 var(--f-sans); color:${C.gold2}; text-decoration:underline; text-underline-offset:3px; }
  @media (min-width:768px) { .rs-sep { padding-left:28px; border-left:1px solid rgba(224,183,101,.18); } }
  @media (max-width:767.98px) { .rs-time { margin-left:0; width:100%; align-items:flex-start; } }
  .why-head { display:grid; gap:28px; margin-bottom:32px; align-items:center; }
  @media (min-width:1024px) { .why-head { grid-template-columns:7fr 5fr; gap:56px; margin-bottom:44px; } }
  .karats { display:grid; grid-template-columns:repeat(5,1fr); gap:8px; }
  .git { display:grid; background:${C.plum}; border:1px solid rgba(224,183,101,.2); border-radius:8px; margin-top:16px; box-shadow:0 8px 32px rgba(43,20,80,.18); }
  @media (min-width:1024px) { .git { grid-template-columns:40% 1fr; margin-top:24px; } }
  .git-img { position:relative; min-height:100%; overflow:hidden; border-radius:7px 0 0 7px; }
  .git-body { padding:24px 20px; }
  @media (min-width:768px) { .git-body { padding:32px; } }
  .git-fields { display:grid; gap:14px; grid-template-columns:1fr; }
  @media (min-width:768px)  { .git-fields { grid-template-columns:1fr 1fr; } .git-fields .git-pref { grid-column:1 / -1; } }
    .git-actions { display:grid; gap:10px; grid-template-columns:1fr; margin-top:18px; }
  /* booking sheet + sticky bar */
  .git.git-sheet { margin-top:12px; box-shadow:none; grid-template-columns:1fr; }
  .git-sheet .git-body { padding:18px 16px; }
  .git-sheet .git-actions { grid-template-columns:1fr; }
  .sbar { position:fixed; left:0; right:0; bottom:0; z-index:95; display:flex; align-items:center; justify-content:space-between; gap:12px;
    padding:10px 16px calc(10px + env(safe-area-inset-bottom, 0px)); background:${C.plum}; color:${C.gold3};
    border-top:1px solid rgba(224,183,101,.35); box-shadow:0 -6px 24px rgba(43,20,80,.25); transform:translateY(110%); visibility:hidden; transition:transform .3s ease, visibility 0s linear .3s; }
  .sbar[data-on] { transform:none; visibility:visible; transition:transform .3s ease, visibility 0s; }
  .sbar-t { font:500 13px/1.35 var(--f-sans); }
  .sbar-b { flex-shrink:0; padding:11px 16px; border-radius:999px; border:none; cursor:pointer; background:${C.gold2}; color:${C.plum}; font:700 14px/1 var(--f-sans); white-space:nowrap; }
  @media (min-width:768px) {
    .sbar { left:auto; right:20px; bottom:20px; max-width:280px; flex-direction:column; align-items:stretch; padding:16px; border-radius:10px; border:1px solid rgba(224,183,101,.45); box-shadow:0 10px 30px rgba(43,20,80,.3); transform:translateY(calc(100% + 30px)); }
    .sbar-b { padding:12px 16px; }
  }
  .wa-float { transition:bottom .3s ease; }
  body.cm-bar-on .wa-float { bottom:calc(var(--cm-bottom-ui, 68px) + 16px) !important; }
  /* small auto card: the bar grows upward to show the live rate (stays well under 25% of a phone screen) */
  /* card layout: grid, so the rate, the line and the button each keep their own cell (no squeezing) */
  .sbar.sbar-peek { display:grid; grid-template-columns:minmax(0,1fr) auto; grid-template-areas:"top top" "rate btn" "txt btn";
    column-gap:12px; row-gap:2px; align-items:center; padding-top:10px; border-radius:14px 14px 0 0; }
  .sbar-peek .pk-top { grid-area:top; margin-bottom:4px; }
  .sbar-peek .pk-rate { grid-area:rate; }
  .sbar-peek .sbar-t { grid-area:txt; font-size:12px; line-height:1.3; }
  .sbar-peek .sbar-b { grid-area:btn; align-self:center; }
  .pk-top, .pk-rate { animation:pkIn .35s cubic-bezier(.2,.8,.2,1); }
  @keyframes pkIn { from { opacity:0; transform:translateY(10px); } to { opacity:1; transform:none; } }
  .pk-top { display:flex; align-items:center; justify-content:space-between; }
  .pk-k { font:600 10.5px/1 var(--f-mono); letter-spacing:.12em; text-transform:uppercase; color:rgba(241,215,141,.7); }
  .pk-rate { display:flex; align-items:center; gap:10px; white-space:nowrap; background:none; border:none; padding:2px 0; margin:0; color:inherit; font:inherit; text-align:left; cursor:pointer; justify-self:start; }
  .pk-go { color:rgba(241,215,141,.7); margin-left:-4px; }
  @media (max-width:359.98px) { .pk-v { font-size:22px; } .pk-go { display:none; } .sbar-peek .sbar-b { padding:10px 12px; font-size:13px; } }
  .pk-rate:focus-visible { outline:2px solid ${C.gold2}; outline-offset:3px; border-radius:4px; }
  .pk-v { font:400 26px/1.05 var(--f-serif); color:${C.white}; letter-spacing:-.02em; }
  .pk-v small { font:500 13px/1 var(--f-sans); color:rgba(241,215,141,.75); margin-left:2px; }
  .pk-t { font:400 11px/1 var(--f-sans); letter-spacing:0; text-transform:none; color:rgba(241,215,141,.6); }
  @media (min-width:768px) { .sbar.sbar-peek { border-radius:10px; grid-template-columns:1fr; grid-template-areas:"top" "rate" "txt" "btn"; row-gap:6px; } .sbar-peek .sbar-b { align-self:stretch; margin-top:4px; } }
  /* gold dot running round the button's border, leaving a fading trail */
  @property --cm-a { syntax:'<angle>'; inherits:false; initial-value:0deg; }
  .sbar-b { position:relative; isolation:isolate; }
  .sbar-b.glow::before, .sbar-b.glow::after { content:''; position:absolute; inset:-2px; border-radius:inherit; padding:2px; pointer-events:none;
    background:conic-gradient(from var(--cm-a), transparent 0deg, transparent 230deg, rgba(241,215,141,.12) 280deg, rgba(241,215,141,.7) 340deg, #fff8dc 356deg, transparent 360deg);
    -webkit-mask:linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0); -webkit-mask-composite:xor; mask-composite:exclude;
    animation:cmTrail 8.8s linear infinite; }
  .sbar-b.glow::after { inset:-4px; padding:4px; filter:blur(4px); opacity:.85; }
  /* 3 laps of 2.6s (7.8s), then the dot rests hidden for 1s; repeat (8.8s per cycle) */
  @keyframes cmTrail { 0% { --cm-a:0deg; opacity:1; } 88.6% { --cm-a:1080deg; opacity:1; } 89.5% { --cm-a:1080deg; opacity:0; } 100% { --cm-a:1080deg; opacity:0; } }
  @media (prefers-reduced-motion: reduce) { .sbar-b.glow::before, .sbar-b.glow::after { animation:none; background:rgba(241,215,141,.6); } .sbar-b.glow::after { display:none; } }
  .bs { position:fixed; inset:0; z-index:200; visibility:hidden; transition:visibility 0s linear .3s; }
  .bs[data-open] { visibility:visible; transition:visibility 0s; }
  .bs-backdrop { position:absolute; inset:0; background:rgba(26,20,38,.55); opacity:0; transition:opacity .3s ease; }
  .bs[data-open] .bs-backdrop { opacity:1; }
  .bs-panel { position:absolute; left:0; right:0; bottom:0; max-height:92dvh; overflow-y:auto; overscroll-behavior:contain; background:${C.plum}; color:${C.gold3};
    border-radius:16px 16px 0 0; padding:8px 16px calc(16px + env(safe-area-inset-bottom, 0px)); transform:translateY(100%); transition:transform .3s cubic-bezier(.2,.8,.2,1); }
  .bs[data-open] .bs-panel { transform:none; }
  @media (min-width:768px) { .bs-panel { left:50%; right:auto; width:min(520px, calc(100vw - 40px)); transform:translate(-50%, calc(100% + 40px)); bottom:20px; border-radius:16px; max-height:calc(100dvh - 40px); }
    .bs[data-open] .bs-panel { transform:translate(-50%, 0); } }
  .bs-grab { width:40px; height:4px; border-radius:2px; background:rgba(241,215,141,.35); margin:4px auto 10px; }
  .bs-head { display:flex; align-items:center; justify-content:space-between; gap:12px; }
  .bs-title { margin:0; font:350 24px/1.15 var(--f-serif); color:${C.white}; letter-spacing:-.01em; }
  .bs-x { width:40px; height:40px; border-radius:50%; border:1px solid rgba(224,183,101,.35); background:transparent; color:${C.gold3}; display:flex; align-items:center; justify-content:center; cursor:pointer; flex-shrink:0; }
  .bs-rate { margin-top:14px; padding:12px 14px; border:1px solid rgba(224,183,101,.3); border-radius:10px; background:rgba(255,255,255,.04); }
  .bs-rate-k { font:600 11px/1 var(--f-mono); letter-spacing:.12em; text-transform:uppercase; color:rgba(241,215,141,.7); }
  .bs-rate-row { display:flex; align-items:center; flex-wrap:wrap; gap:4px 10px; margin-top:8px; }
  .bs-dot { width:9px; height:9px; border-radius:50%; background:${C.green}; box-shadow:0 0 0 0 rgba(37,211,102,.6), 0 0 8px rgba(37,211,102,.8); animation:bsPulse 2s ease-out infinite; flex-shrink:0; }
  @keyframes bsPulse { 0% { box-shadow:0 0 0 0 rgba(37,211,102,.55), 0 0 8px rgba(37,211,102,.8); } 70% { box-shadow:0 0 0 8px rgba(37,211,102,0), 0 0 8px rgba(37,211,102,.8); } 100% { box-shadow:0 0 0 0 rgba(37,211,102,0), 0 0 8px rgba(37,211,102,.8); } }
  @media (prefers-reduced-motion: reduce) { .bs-dot { animation:none; } }
  .bs-rate-v { font:400 30px/1.05 var(--f-serif); color:${C.white}; letter-spacing:-.02em; }
  .bs-rate-v small { font:500 14px/1 var(--f-sans); color:rgba(241,215,141,.75); margin-left:2px; }
  .bs-rate-t { font:400 12px/1.3 var(--f-sans); color:rgba(241,215,141,.6); }
  .bs-points { list-style:none; margin:14px 0 0; padding:0; display:grid; gap:10px; }
  .bs-points li { display:flex; align-items:center; gap:10px; font:500 14px/1.4 var(--f-sans); color:${C.gold3}; }
  .bs-row { display:grid; grid-template-columns:1fr 1fr; gap:10px; margin-top:12px; }
  .bs-btn { display:flex; align-items:center; justify-content:center; gap:8px; padding:13px 12px; border-radius:6px; font:600 15px/1 var(--f-sans); text-decoration:none; }
  .bs-wa { background:${C.green}; color:${C.ink}; }
  .bs-call { background:transparent; color:${C.gold3}; border:1.5px solid rgba(224,183,101,.45); }
  @media (min-width:768px) { .git-actions { grid-template-columns:auto auto; justify-content:start; align-items:center; gap:12px; } .git-actions .git-consent { grid-column:1 / -1; } }
  .seg { display:grid; grid-template-columns:1fr 1fr; gap:6px; }

  /* process: vertical timeline on phones, a row with a gold line on desktop */
  .proc { display:grid; }
  .proc-step { display:grid; grid-template-columns:44px 1fr; gap:16px; position:relative; padding-bottom:28px; }
  .proc-step:last-child { padding-bottom:0; }
  .proc-step:not(:last-child)::after { content:''; position:absolute; left:21.5px; top:50px; bottom:4px; width:1px; background:rgba(184,136,58,.55); transform-origin:top; transition:transform .7s cubic-bezier(.2,.7,.2,1); transition-delay:calc(var(--d, 0ms) + 250ms); }
  .cm-motion .proc-step.rv:not([data-in])::after { transform:scaleY(0); }
  .proc-num { transition:box-shadow .5s, background .5s; transition-delay:calc(var(--d, 0ms) + 150ms); }
  .cm-motion .proc-step.rv[data-in] .proc-num { box-shadow:0 0 0 6px rgba(224,183,101,.18); }
  .proc-num { width:44px; height:44px; border-radius:50%; display:flex; align-items:center; justify-content:center; background:${C.plum}; color:${C.gold3}; font-family:var(--f-serif); font-size:20px; border:1px solid rgba(224,183,101,.35); position:relative; z-index:1; }
  @media (min-width:1024px) {
    .proc { grid-template-columns:repeat(4,1fr); gap:28px; }
    .proc-step { grid-template-columns:1fr; justify-items:center; align-content:start; text-align:center; padding-bottom:0; }
    .proc-step:not(:last-child)::after { left:calc(50% + 30px); right:calc(-50% + 2px); top:22px; bottom:auto; width:auto; height:1px; transform-origin:left; }
    .cm-motion .proc-step.rv:not([data-in])::after { transform:scaleX(0); }
  }

  /* reviews carousel */
  .rv-track { display:flex; gap:16px; overflow-x:auto; scroll-snap-type:x mandatory; scrollbar-width:none; -webkit-overflow-scrolling:touch; padding:4px 2px 14px; }
  .rv-track::-webkit-scrollbar { display:none; }
  .rv-card { flex:0 0 86%; scroll-snap-align:start; }
  .ty-wrap { padding-top:20px; padding-bottom:40px; max-width:680px; }
  .ty-card { background:${C.plum}; border-radius:12px; border:1px solid rgba(224,183,101,.25); box-shadow:0 12px 36px rgba(43,20,80,.22); padding:24px 20px; display:flex; flex-direction:column; align-items:flex-start; gap:12px; }
  .ty-h1 { font-family:var(--f-serif); font-size:clamp(25px, 6.4vw, 34px); font-weight:350; line-height:1.18; letter-spacing:-0.02em; color:${C.gold3}; margin:6px 0 0; }
  .ty-sub { font-family:var(--f-sans); font-size:15.5px; line-height:1.6; color:rgba(241,215,141,.85); margin:0; }
  .ty-ctas { display:grid; gap:10px; width:100%; margin-top:6px; }
  @media (min-width:600px) { .ty-ctas { grid-template-columns:1fr 1fr; } .ty-card { padding:32px; } }
  .ty-btn { display:flex; align-items:center; justify-content:center; gap:10px; min-height:54px; padding:12px 18px; border-radius:999px; font:600 17px/1.2 var(--f-sans); text-decoration:none; }
  .ty-wa { background:${C.green}; color:${C.white}; }
  .ty-call { background:${C.gold2}; color:${C.plum}; }
  .ty-rate { display:flex; flex-wrap:wrap; align-items:baseline; gap:4px 14px; margin-top:14px; padding:14px 18px; background:${C.white}; border:1px solid rgba(184,136,58,.3); border-radius:10px; }
  .ty-rate-k { display:inline-flex; align-items:center; gap:7px; font:600 13px/1.3 var(--f-sans); color:${C.mute}; }
  .ty-dot { width:7px; height:7px; border-radius:50%; background:${C.green}; }
  .ty-rate-v { font-family:var(--f-serif); font-size:26px; font-weight:400; color:${C.plum}; letter-spacing:-0.02em; }
  .ty-rate-v small { font-family:var(--f-sans); font-size:13px; color:${C.mute}; margin-left:2px; }
  .ty-rate-t { font:italic 12.5px/1.4 var(--f-serif); color:${C.mute}; margin-left:auto; }
  .ty-back { display:inline-block; margin-top:16px; font:600 14px/1.4 var(--f-sans); color:${C.goldInk}; text-decoration:underline; text-underline-offset:3px; }
  .rev-text.clamp { display:-webkit-box; -webkit-line-clamp:7; -webkit-box-orient:vertical; overflow:hidden; }
  .rev-rating { display:inline-flex; align-items:center; flex-wrap:wrap; justify-content:center; gap:6px 8px; margin-top:12px; font-family:var(--f-sans); font-size:14px; color:${C.ink2}; text-decoration:none; }
  .rev-rating b { font-family:var(--f-serif); font-size:22px; font-weight:500; color:${C.plum}; }
  .rev-rating:hover span:last-child { text-decoration:underline; }
  @media (min-width:768px)  { .rv-card { flex-basis:calc((100% - 16px) / 2); } }
  @media (min-width:1024px) { .rv-card { flex-basis:calc((100% - 32px) / 3); } }

  /* FAQ */
  .faq-grid { display:grid; gap:28px; }
  .faq-panel { order:2; }
  @media (min-width:1024px) { .faq-grid { grid-template-columns:5fr 7fr; gap:48px; align-items:start; } .faq-panel { order:0; position:sticky; top:84px; } }

  /* visit us */
  .visit { display:grid; background:${C.white}; border:1px solid rgba(184,136,58,.35); border-radius:8px; box-shadow:0 2px 12px rgba(22,18,31,.06); }
  .visit-map { overflow:hidden; border-radius:8px 8px 0 0; }
  @media (min-width:1024px) { .visit-map { border-radius:8px 0 0 8px; } }
  .visit-map iframe { display:block; width:100%; height:220px; border:0; }
  @media (min-width:1024px) { .visit { grid-template-columns:3fr 2fr; } .visit-map iframe { height:100%; min-height:380px; } }

  /* blog cards */
  .blog-grid { display:grid; gap:16px; grid-template-columns:1fr; }
  @media (min-width:768px)  { .blog-grid { grid-template-columns:repeat(2,1fr); gap:20px; } .blog-grid.teaser { grid-template-columns:repeat(3,1fr); } }
  @media (min-width:1024px) { .blog-grid { grid-template-columns:repeat(3,1fr); gap:24px; } }
  .blog-card { transition:transform .2s, box-shadow .2s; }
  .blog-card:hover { transform:translateY(-2px); box-shadow:0 8px 24px rgba(22,18,31,.12)!important; }

  /* app */
  .app-grid { display:grid; gap:40px; align-items:center; }
  .app-text { text-align:center; }
  .app-btns { display:grid; grid-template-columns:1fr 1fr; gap:12px; max-width:420px; margin:24px auto 0; }
  @media (min-width:1024px) { .app-grid { grid-template-columns:1fr 1fr; gap:56px; } .app-text { text-align:left; } .app-btns { margin-left:0; } .app-body { margin-left:0!important; } }
  .app-phone { width:236px; }
  @media (min-width:1024px) { .app-phone { width:268px; } }

  /* footer */
  .ft-grid { display:grid; gap:32px 24px; grid-template-columns:1fr 1fr; }
  .ft-span { grid-column:1 / -1; }
  @media (min-width:1024px) { .ft-grid { grid-template-columns:1.5fr 1fr 1fr 1.4fr; gap:40px; } .ft-span { grid-column:auto; } }
  .ft-link { display:block; color:rgba(241,215,141,.75)!important; text-decoration:none; font-size:14px; line-height:1.4; background:none; border:none; padding:5px 0; cursor:pointer; text-align:left; font-family:var(--f-sans); }
  .ft-link:hover { color:${C.gold3}!important; }
  .ft-pad { padding-bottom:96px; }
  @media (min-width:768px) { .ft-pad { padding-bottom:28px; } }
`;

// ─── Shared input style ───────────────────────────────────────────────────────
const INP = {
  width:'100%', padding:'13px 14px', fontSize:'16px', lineHeight:1.4,
  border:`1.5px solid rgba(26,20,38,.18)`, borderRadius:'4px',
  background:C.white, color:C.ink, fontWeight:400,
  outline:'none', transition:'border-color .15s,box-shadow .15s',
  WebkitAppearance:'none', fontFamily:SANS, boxSizing:'border-box',
};
const LBL = { fontSize:'14px', fontWeight:600, color:C.ink2, display:'block', marginBottom:'7px', fontFamily:SANS };

// ─── Back Button ──────────────────────────────────────────────────────────────
function BackBtn({ navigate }) {
  return (
    <Link to="/" navigate={navigate} style={{ display:'inline-flex', alignItems:'center', gap:'6px', color:C.gold, fontFamily:MONO, fontSize:'12px', fontWeight:500, padding:'18px 0 8px', letterSpacing:'0.1em', textTransform:'uppercase' }}>
      <ArrowLeft size={14} strokeWidth={2}/> Home
    </Link>
  );
}
// ─── Eyebrow ──────────────────────────────────────────────────────────────────
const Eyebrow = ({ children, light }) => (
  <div style={{ fontFamily:MONO, fontSize:'10px', fontWeight:500, letterSpacing:'0.18em', textTransform:'uppercase', color: light ? `rgba(241,215,141,0.6)` : C.mute, marginBottom:'10px' }}>{children}</div>
);

// ─── Primary CTA button ───────────────────────────────────────────────────────
const BtnPrimary = ({ onClick, disabled, children, style={} }) => (
  <button onClick={onClick} disabled={disabled} style={{ width:'100%', padding:'15px 20px', background: disabled ? C.paper2 : C.gold2, color: disabled ? C.mute : C.plum, border:'none', borderRadius:'4px', fontSize:'15px', fontWeight:600, fontFamily:SANS, display:'flex', alignItems:'center', justifyContent:'center', gap:'8px', cursor: disabled ? 'not-allowed' : 'pointer', transition:'opacity .2s,transform .1s', letterSpacing:'0.01em', ...style }}>{children}</button>
);

// ─── WhatsApp CTA button ──────────────────────────────────────────────────────
const BtnWhatsApp = ({ onClick, disabled, children }) => (
  <button onClick={onClick} disabled={disabled} style={{ width:'100%', padding:'15px 20px', background:C.green, color:C.white, border:'none', borderRadius:'999px', fontSize:'16px', fontWeight:600, fontFamily:SANS, display:'flex', alignItems:'center', justifyContent:'center', gap:'8px', boxShadow:'0 6px 20px rgba(37,211,102,.32)', opacity: disabled ? 0.5 : 1, cursor: disabled ? 'not-allowed' : 'pointer', transition:'opacity .2s' }}>{children}</button>
);

// ─── Card wrapper ─────────────────────────────────────────────────────────────
const Card = React.forwardRef(({ children, dark, style={}, ...rest }, ref) => (
  <div ref={ref} {...rest} style={{ background: dark ? C.plum : C.white, borderRadius:'8px', border: dark ? `1px solid rgba(224,183,101,.2)` : `1px solid rgba(26,20,38,.1)`, padding:'24px', boxShadow: dark ? '0 8px 32px rgba(43,20,80,.18)' : '0 2px 12px rgba(22,18,31,.06)', ...style }}>{children}</div>
));

// ─── Page Header ─────────────────────────────────────────────────────────────
function PageHeader() {
  return (
    <div style={{ textAlign:'center', padding:'24px 0 16px' }}>
      <div style={{ display:'flex', justifyContent:'center', marginBottom:'10px' }}>
        <CaratMark size={64} color={C.gold2}/>
      </div>
      <div style={{ fontFamily:SERIF, fontSize:'28px', fontWeight:350, color:C.ink, letterSpacing:'-0.02em', lineHeight:1.05 }}>
        Carat <span style={{ fontStyle:'italic', color:C.plum }}>Money</span>
      </div>
    </div>
  );
}

// ─── Crawlable internal link (real <a href>, in-app navigation on click) ─────
function Link({ to, navigate, children, style, ...rest }) {
  const onClick = e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return; // allow new-tab clicks
    e.preventDefault();
    e.stopPropagation();
    navigate(to);
  };
  return (
    <a href={to} onClick={onClick} style={{ color:'inherit', textDecoration:'none', display:'block', ...style }} {...rest}>
      {children}
    </a>
  );
}

const WhatsAppGlyph = ({ size = 16, color = 'currentColor' }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill={color} aria-hidden="true">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
  </svg>
);

const HomeIcon = ({ size = 20, color = 'currentColor' }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke={color} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 10.5 12 3l9 7.5"/><path d="M5 9v12h14V9"/><path d="M10 21v-6h4v6"/>
  </svg>
);

const SOCIALS = [
            {
              href: 'https://www.instagram.com/carat_money',
              label: 'Instagram',
              path: 'M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z',
            },
            {
              href: 'https://x.com/carat_money',
              label: 'X',
              path: 'M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.73-8.835L1.254 2.25H8.08l4.253 5.622 5.911-5.622zm-1.161 17.52h1.833L7.084 4.126H5.117z',
            },
            {
              href: 'https://www.youtube.com/@carat_money',
              label: 'YouTube',
              path: 'M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z',
            },
];

// ─── Call button → picker with both numbers ──────────────────────────────────
// variant: 'outline' (on plum), 'gold' (filled). full = stretch to container.
function CallPicker({ variant = 'outline', label, full = false, align = 'right', source = 'topbar' }) {
  const { t } = useT();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return;
    const close = e => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    const esc   = e => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('pointerdown', close); document.removeEventListener('keydown', esc); };
  }, [open]);
  const big  = (variant !== 'outline' && variant !== 'gold-sm') || full;
  const look = variant === 'gold' || variant === 'gold-sm'
    ? { background:C.gold2, color:C.plum, border:`1px solid ${C.gold2}` }
    : variant === 'gold-outline'
    ? { background:'rgba(224,183,101,.08)', color:C.gold3, border:`1.5px solid ${C.gold2}` }
    : { background:'transparent', color:C.white, border:'1px solid rgba(255,255,255,.3)' };
  return (
    <div ref={ref} style={{ position:'relative', width: full ? '100%' : 'auto' }}>
      <button type="button" onClick={() => setOpen(v => !v)} aria-expanded={open} aria-haspopup="menu"
        style={{ display:'inline-flex', alignItems:'center', justifyContent:'center', gap:'7px', width: full ? '100%' : 'auto', padding: big ? '14px 20px' : '7px 12px', borderRadius: big ? '4px' : '999px', fontFamily:SANS, fontSize: big ? '15px' : '13px', fontWeight:600, whiteSpace:'nowrap', cursor:'pointer', ...look }}>
        <Phone size={big ? 16 : 14}/> {label || t('call')}
      </button>
      {open && (
        <div role="menu" style={{ position:'absolute', top:'calc(100% + 8px)', [align]:0, minWidth:'210px', width: full ? '100%' : 'auto', zIndex:120, background:C.white, borderRadius:'8px', border:'1px solid rgba(26,20,38,.1)', boxShadow:'0 8px 24px rgba(22,18,31,.18)', overflow:'hidden', animation:'fadeSlide .2s ease' }}>
          {CALL_NUMBERS.map((n, i) => (
            <a key={n.tel} href={`tel:${n.tel}`} role="menuitem" onClick={() => setOpen(false)}
              style={{ display:'flex', alignItems:'center', gap:'10px', padding:'13px 16px', color:C.ink, textDecoration:'none', fontFamily:SANS, fontSize:'14px', fontWeight:600, borderTop: i === 0 ? 'none' : '1px solid rgba(26,20,38,.08)' }}>
              <Phone size={14} color={C.gold}/> {n.label}
            </a>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── EN | हिं | ಕ switch ──────────────────────────────────────────────────────
// Each label uses its own script's font, so "हिं" and "ಕ" render properly on every page.
const LANG_FONT = { en: MONO, hi: "'Noto Sans Devanagari', sans-serif", mr: "'Noto Sans Devanagari', sans-serif", kn: "'Noto Sans Kannada', sans-serif" };
function LangSwitch({ size = 'sm' }) {
  const { lang, setLang } = useT();
  return (
    <div role="group" aria-label="Language" style={{ display:'inline-flex', padding:'3px', borderRadius:'999px', border:'1px solid rgba(224,183,101,.35)', background:'rgba(0,0,0,.18)' }}>
      {LANGS.map(l => {
        const on = l.code === lang;
        return (
          <button key={l.code} type="button" lang={l.code} onClick={() => setLang(l.code)} aria-pressed={on} aria-label={l.name}
            style={{ minWidth:'34px', padding: size === 'lg' ? '8px 16px' : '5px 10px', borderRadius:'999px', border:'none', cursor:'pointer', background: on ? C.gold2 : 'transparent', color: on ? C.plum : 'rgba(241,215,141,.8)', fontFamily: LANG_FONT[l.code], fontSize: l.code === 'en' ? '12px' : '13px', fontWeight:600, lineHeight:1.25 }}>
            {l.short}
          </button>
        );
      })}
    </div>
  );
}

// Compact language picker in the top bar: "EN ▾" opens the four languages.
function LangDropdown() {
  const { t, lang, setLang } = useT();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return;
    const close = e => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    const esc   = e => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('pointerdown', close); document.removeEventListener('keydown', esc); };
  }, [open]);
  const cur = LANGS.find(l => l.code === lang) || LANGS[0];
  return (
    <div ref={ref} style={{ position:'relative', flexShrink:0 }}>
      <button type="button" className="lang-dd" aria-label={t('language')} aria-haspopup="listbox" aria-expanded={open} onClick={() => setOpen(v => !v)}
        style={{ display:'inline-flex', alignItems:'center', gap:'3px', padding:'6px 8px 6px 10px', borderRadius:'999px', border:'1px solid rgba(224,183,101,.35)', background:'rgba(0,0,0,.18)', color:C.gold3, fontFamily:LANG_FONT[cur.code], fontSize: cur.code === 'en' ? '12px' : '13px', fontWeight:600, lineHeight:1.2, cursor:'pointer' }}>
        {cur.short}<ChevronDown size={13} style={{ transform: open ? 'rotate(180deg)' : 'none', transition:'transform .2s' }}/>
      </button>
      {open && (
        <div role="listbox" aria-label={t('language')} className="lang-dd-menu"
          style={{ position:'absolute', top:'calc(100% + 8px)', right:0, minWidth:'150px', zIndex:120, background:C.white, borderRadius:'8px', border:'1px solid rgba(26,20,38,.1)', boxShadow:'0 8px 24px rgba(22,18,31,.18)', overflow:'hidden', animation:'fadeSlide .2s ease' }}>
          {LANGS.map(l => {
            const on = l.code === lang;
            return (
              <button key={l.code} type="button" role="option" aria-selected={on} lang={l.code} aria-label={l.name}
                onClick={() => { setLang(l.code); setOpen(false); }}
                style={{ display:'flex', alignItems:'center', justifyContent:'space-between', gap:'10px', width:'100%', padding:'11px 14px', border:'none', borderTop:'1px solid rgba(26,20,38,.06)', background: on ? 'rgba(224,183,101,.14)' : C.white, color:C.ink, fontFamily:LANG_FONT[l.code], fontSize:'14px', fontWeight: on ? 600 : 500, cursor:'pointer', textAlign:'left' }}>
                {l.name}{on && <Check size={15} color={C.goldInk}/>}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

// Shown wherever the live rate goes, until it has loaded (or if the feed is down).
const RateWait = () => <span className="rate-wait" aria-label="Loading live rate">₹ – – –</span>;

// ─── Top Bar (always visible) ────────────────────────────────────────────────
function TopBar({ spot, navigate, showLang = false, showRate = true }) {
  const { t } = useT();
  const [menuOpen, setMenuOpen] = useState(false);
  const [active, setActive]     = useState('');
  const barRef = useRef(null);
  // while the phone menu is open, the hero's gold-bar animation is hidden (it keeps looping underneath)
  useEffect(() => {
    document.documentElement.classList.toggle('cm-menu-open', menuOpen);
    return () => document.documentElement.classList.remove('cm-menu-open');
  }, [menuOpen]);
  // thin gold progress line + highlight the section you're in (homepage only)
  useEffect(() => {
    if (!showLang) return;
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const h = document.documentElement.scrollHeight - window.innerHeight;
        if (barRef.current) barRef.current.style.transform = `scaleX(${h > 0 ? Math.min(1, window.scrollY / h) : 0})`;
        const ids = ['calculator', 'why', 'process', 'reviews', 'faqs'];
        let cur = '';
        for (const id of ids) { const el = document.getElementById(id); if (el && el.getBoundingClientRect().top < window.innerHeight * 0.4) cur = id; }
        setActive(cur);
      });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive:true });
    return () => { window.removeEventListener('scroll', onScroll); cancelAnimationFrame(raf); };
  }, [showLang]);
  const r24   = spot.display;
  const close = () => setMenuOpen(false);
  const go    = id => { close(); goSection(id, navigate); };
  const home  = e => {
    e.preventDefault(); close();
    if (isHomePath(window.location.pathname)) window.scrollTo({ top:0, behavior:'smooth' });
    else if (navigate) navigate('/');
    else window.location.href = '/';
  };
  const links = [
    ['calculator', t('nav_calc')],
    ['why',        t('nav_why')],
    ['process',    t('nav_process')],
    ['reviews',    t('nav_reviews')],
    ['faqs',       t('nav_faqs')],
  ];
  useEffect(() => {
    if (!menuOpen) return;
    const esc = e => { if (e.key === 'Escape') setMenuOpen(false); };
    document.addEventListener('keydown', esc);
    return () => document.removeEventListener('keydown', esc);
  }, [menuOpen]);
  const menuRow = { display:'block', width:'100%', textAlign:'left', padding:'14px 0', background:'none', border:'none', borderBottom:'1px solid rgba(224,183,101,.12)', color:C.gold3, fontFamily:SANS, fontSize:'16px', fontWeight:500, cursor:'pointer', textDecoration:'none' };

  return (
    <header style={{ position:'fixed', top:0, left:0, right:0, zIndex:100, height:'56px', background:C.plum, borderBottom:'1px solid rgba(224,183,101,.25)', boxShadow:'0 2px 16px rgba(43,20,80,.25)' }}>
      <div className="cm-wrap" style={{ height:'100%', display:'flex', alignItems:'center', gap:'8px' }}>
        <a href="/" onClick={home} aria-label="Carat Money home" style={{ display:'flex', alignItems:'center', gap:'6px', flexShrink:0, textDecoration:'none' }}>
          <CaratMark size={28} color={C.gold2}/>
          <span className={showRate ? 'tb-name' : 'tb-name tb-name-on'} style={{ fontFamily:SERIF, fontSize:'16px', fontWeight:350, color:C.gold2, whiteSpace:'nowrap' }}>
            Carat <span style={{ fontStyle:'italic' }}>Money</span>
          </span>
        </a>
        {showRate && <button type="button" onClick={() => go('calculator')} aria-label={r24 ? `24K live rate ₹${fmt(r24,0)} per gram` : '24K live rate loading'}
          style={{ display:'flex', alignItems:'center', gap:'5px', padding:'5px 10px', borderRadius:'999px', background:'rgba(0,0,0,.22)', border:'1px solid rgba(224,183,101,.2)', fontFamily:MONO, fontSize:'11px', whiteSpace:'nowrap', flexShrink:0, cursor:'pointer' }}>
          <span key={r24} style={{ width:'6px', height:'6px', borderRadius:'50%', background:C.green, animation:'dotPing 1.2s ease-out 1' }}/>
          <span className="tb-k" style={{ color:'rgba(241,215,141,.7)' }}>24K</span>
          <span className="tb-live" style={{ color:C.gold2 }}>live</span>
          <span style={{ color:C.gold3 }}>{r24 ? <>₹{fmt(r24,0)}/g</> : <RateWait/>}</span>
        </button>}
        <nav className="tb-links" aria-label="Sections" style={{ display:'flex', alignItems:'center', gap:'2px', marginLeft:'6px' }}>
          {links.map(([id, label]) => <button key={id} type="button" className={`tb-navlink${active === id ? ' on' : ''}`} aria-current={active === id ? 'true' : undefined} onClick={() => go(id)}>{label}</button>)}
          <Link to="/blog" navigate={navigate} className="tb-navlink" style={{ display:'inline-block' }}>{t('nav_blog')}</Link>
        </nav>
        <div style={{ marginLeft:'auto', display:'flex', alignItems:'center', gap:'8px', flexShrink:0 }}>
          {showLang && <LangDropdown/>}
          <a className="hide-m" href={WA_LINK} target="_blank" rel="noreferrer"
            style={{ display:'inline-flex', alignItems:'center', gap:'6px', background:C.green, color:C.ink, padding:'7px 12px', borderRadius:'999px', fontFamily:SANS, fontSize:'13px', fontWeight:600, textDecoration:'none', whiteSpace:'nowrap' }}>
            <WhatsAppGlyph size={15} color={C.ink}/> WhatsApp
          </a>
          {/* Direct dial (no number picker). call_click {location:'header'} comes from the delegated
              tel: handler; on desktops (>1024px), where tel: rarely dials, the number shows as text. */}
          <span className="tb-callnum">816 987 4545</span>
          <a href="tel:+918169874545" aria-label={`${t('call')} 816 987 4545`}
            style={{ display:'inline-flex', alignItems:'center', justifyContent:'center', gap:'7px', padding:'7px 12px', borderRadius:'999px', fontFamily:SANS, fontSize:'13px', fontWeight:600, whiteSpace:'nowrap', textDecoration:'none', background:C.gold2, color:C.plum, border:`1px solid ${C.gold2}` }}>
            <Phone size={14}/> <span className="tb-call-t">{t('call_short')}</span>
          </a>
          <button type="button" className="tb-menu-btn" onClick={() => setMenuOpen(v => !v)} aria-label={t('menu')} aria-expanded={menuOpen}
            style={{ width:'36px', height:'36px', display:'inline-flex', alignItems:'center', justifyContent:'center', background:'transparent', border:'1px solid rgba(255,255,255,.25)', borderRadius:'8px', color:C.gold3, cursor:'pointer', flexShrink:0 }}>
            {menuOpen ? <X size={18}/> : <Menu size={18}/>}
          </button>
        </div>
      </div>

      {showLang && <div ref={barRef} className="tb-progress" aria-hidden="true"/>}
      {menuOpen && (
        <>
          <div onClick={close} style={{ position:'fixed', top:'56px', left:0, right:0, bottom:0, background:'rgba(22,18,31,.45)', animation:'fadeIn .2s ease' }}/>
          <div style={{ position:'absolute', top:'56px', left:0, right:0, background:C.plum, borderBottom:'1px solid rgba(224,183,101,.25)', boxShadow:'0 16px 32px rgba(22,18,31,.35)', maxHeight:'calc(100dvh - 56px)', overflowY:'auto', animation:'stickyDrop .2s ease' }}>
            <div className="cm-wrap" style={{ paddingTop:'6px', paddingBottom:'20px' }}>
              {links.map(([id, label]) => <button key={id} type="button" onClick={() => go(id)} style={menuRow}>{label}</button>)}
              <Link to="/blog" navigate={navigate} style={menuRow}>{t('nav_blog')}</Link>
              <a href={WA_LINK} target="_blank" rel="noreferrer" data-loc="menu" onClick={close}
                style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:'8px', marginTop:'8px', padding:'14px', borderRadius:'999px', background:C.green, color:C.ink, fontFamily:SANS, fontWeight:600, fontSize:'15px', textDecoration:'none' }}>
                <WhatsAppGlyph size={18} color={C.ink}/> {t('whatsapp')}
              </a>
              <a href={PARTNER_URL} target="_blank" rel="noreferrer" onClick={close}
                style={{ display:'block', textAlign:'center', marginTop:'16px', fontFamily:SANS, fontSize:'14px', fontWeight:600, color:C.gold2, textDecoration:'none' }}>
                {t('partner_link')} →
              </a>
            </div>
          </div>
        </>
      )}
    </header>
  );
}

// ─── "Carat Money" with Money in italics (brand rule) ──────────────────────
function Brand({ text, color = C.plum }) {
  const i = String(text).indexOf('Carat Money');
  if (i < 0) return text;
  return <>{text.slice(0, i)}Carat <span style={{ fontStyle:'italic', color }}>Money</span>{text.slice(i + 11)}</>;
}

// ─── Section heading ─────────────────────────────────────────────────────────
function SectionHead({ title, lead, align = 'center', children }) {
  const centre = align === 'center';
  return (
    <div className="rv" style={{ textAlign:align, maxWidth: centre ? '720px' : 'none', margin: centre ? '0 auto 32px' : '0 0 24px' }}>
      <h2 className="cm-h2" style={{ color:C.ink }}><Brand text={title}/></h2>
      {lead && <p style={{ fontFamily:SANS, fontSize:'15px', color:C.mute, lineHeight:1.6, margin:'12px 0 0' }}>{lead}</p>}
      {children}
    </div>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
//  HOMEPAGE SECTIONS
// ═════════════════════════════════════════════════════════════════════════════

// ─── 1. Hero ─────────────────────────────────────────────────────────────────
function Hero({ navigate, spot }) {
  const { t, lang } = useT();
  const en    = lang === 'en';
  const h     = t('hero_h1');
  const line  = { height:'1px', width:'32px', background:C.gold, opacity:.5, flexShrink:0 };
  return (
    <section id="top" className="hero">
      <div className="cm-wrap">
        <div className="hero-grid">
          <div className="hero-text rv" style={stagger(1)}>
            <h1 className="hero-h1">{h[0]}<span style={{ fontStyle:'italic', color:C.plum }}>{h[1]}</span>{h[2]}</h1>
            <RotatingUse/>
            <p className="hero-family it-en">{t('hero_family')}</p>
            <ul className="hero-assure">
              {t('hero_points').map((p, i) => {
                const I = [Microscope, Clock, ShieldCheck][i] || Check;
                return <li key={i}><I size={16} color={C.gold} strokeWidth={1.9}/>{p}</li>;
              })}
            </ul>
            <HeroEstimator spot={spot} navigate={navigate}/>
            <div style={{ fontFamily: en ? MONO : SANS, fontSize:'12px', color:C.mute, letterSpacing: en ? '0.04em' : 0, lineHeight:1.8 }}>
              <a href={GOOGLE_REVIEWS_URL} target="_blank" rel="noreferrer" onClick={() => track('reviews_google_click', { source:'hero' })} style={{ color:'inherit', textDecoration:'none', borderBottom:'1px dotted currentColor' }}>★ {GOOGLE_RATING} {t('g_rating')}</a><br/><CountUp text={t('hero_stats')}/><br/>{t('hero_pickup')}
            </div>
            <figure className="hero-photo-m hide-lg">
              <img src="/hero-family.webp" alt={t('hero_photo_alt')} width="900" height="1117" loading="lazy" decoding="async"/>
            </figure>
          </div>

          <div className="hero-visual rv">
            <div style={{ position:'relative', display:'flex', flexDirection:'column', alignItems:'center' }}>
              <div className="hero-figure">
                <img className="hero-photo" src="/hero-family.webp" alt={t('hero_photo_alt')} width="900" height="1117" fetchpriority="high" decoding="async"/>
                <div className="hero-glow" aria-hidden="true" style={{ position:'absolute', left:'50%', top:'50%', width:'340px', height:'340px', transform:'translate(-50%,-50%)', borderRadius:'50%', background:'radial-gradient(circle, rgba(224,183,101,.22) 0%, rgba(224,183,101,0) 65%)', pointerEvents:'none' }}/>
                <div className="hero-seal"><HeroMark/></div>
              </div>
              <div style={{ position:'relative', fontFamily:SERIF, fontSize:'clamp(30px, 3.2vw, 42px)', fontWeight:350, color:C.ink, letterSpacing:'-0.02em', lineHeight:1.05, marginTop:'14px' }}>
                Carat <span style={{ fontStyle:'italic', color:C.plum }}>Money</span>
              </div>
              <div style={{ position:'relative', display:'flex', alignItems:'center', justifyContent:'center', gap:'10px', marginTop:'12px' }}>
                <span style={line}/>
                <span style={{ fontFamily: en ? MONO : SANS, fontSize: en ? '10px' : '13px', letterSpacing: en ? '0.2em' : 0, textTransform: en ? 'uppercase' : 'none', color:C.gold, fontWeight: en ? 500 : 600, whiteSpace:'nowrap' }}>
                  {t('hero_eyebrow')}
                </span>
                <span style={line}/>
              </div>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}

// ─── 2c. Get in touch → Google Sheet lead + WhatsApp ─────────────────────────
function BankDrop() {
  return (
    <div className="bank-drop" aria-hidden="true">
      <span className="bd-coin">₹</span>
      <Landmark size={30} color={C.gold2} strokeWidth={1.6}/>
      <span className="bd-tick"><Check size={14} color={C.white} strokeWidth={3.5}/></span>
    </div>
  );
}

// inSheet: the same form rendered inside the booking bottom sheet (no image, no #book id,
// field ids prefixed so labels stay unique). Same fields, validation and submit flow.
function GetInTouch({ inSheet = false }) {
  const { t, lang } = useT();
  const fid = k => `${inSheet ? 'bs' : 'git'}-${k}`;
  const [name, setName]         = useState('');
  const [mobile, setMobile]     = useState('');
  const [grams, setGrams]       = useState('');
  const [pref, setPref]         = useState('');
  const [urgent, setUrgent]     = useState(false);
  const [discreet, setDiscreet] = useState(false);
  const [woman, setWoman]       = useState(false);
  const [hp, setHp]             = useState('');   // spam trap — real visitors never see it
  const [tried, setTried]       = useState(false);
  const [sending, setSending]   = useState(false);
  const [sendErr, setSendErr]   = useState(false);
  // required: name, mobile · optional: approximate grams, visit preference
  const valid    = name.trim().length >= 2 && /^[6-9]\d{9}$/.test(mobile);
  const prefEn   = pref === 'doorstep' ? 'Home visit' : pref === 'centre' ? 'Kharghar centre' : 'Not specified';
  const door     = pref === 'doorstep';
  const isUrgent = door && urgent;              // same day + discreet are for home visits only
  const isDisc   = door && discreet;
  const isWoman  = door && woman;
  const LBLD     = { ...LBL, color:'rgba(241,215,141,.85)' };
  const hint     = { fontFamily:SANS, fontSize:'12.5px', color:'rgba(241,215,141,.78)', lineHeight:1.5, marginTop:'8px', animation:'fadeSlide .25s ease' };

  const onBook = async () => {
    if (!valid) { setTried(true); return; }
    if (hp || sending) return;
    setSending(true); setSendErr(false);
    const ok = await postLead({ name:name.trim(), mobile, grams:grams.trim(), preference:prefEn, urgent:isUrgent, discreet:isDisc, woman_executive:isWoman, source: inSheet ? 'Homepage · Booking sheet' : 'Homepage · Book a free visit', lang, page:window.location.href });
    if (!ok) { setSending(false); setSendErr(true); return; }
    // Mark a real submission: /thank-you fires generate_lead only when this flag is present
    try { sessionStorage.setItem('cm_lead_ok', '1'); sessionStorage.setItem(SHEET_SEEN_KEY, '1'); } catch { /* storage blocked */ }
    goTo(`/thank-you?lang=${encodeURIComponent(lang)}`);
  };

  const chip = (key, label) => {
    const on = pref === key;
    return (
      <button type="button" aria-pressed={on} onClick={() => setPref(on ? '' : key)}
        style={{ padding:'13px 8px', borderRadius:'4px', cursor:'pointer', fontFamily:SANS, fontSize:'14px', fontWeight:600, border: on ? `1.5px solid ${C.gold2}` : '1.5px solid rgba(224,183,101,.3)', background: on ? C.gold2 : 'transparent', color: on ? C.plum : C.gold3 }}>
        {label}
      </button>
    );
  };
  const opt = (on, set, I, label) => (
    <button type="button" className="git-opt" aria-pressed={on} data-on={on ? '' : undefined} onClick={() => set(!on)}>
      {on ? <Check size={14} strokeWidth={3}/> : <I size={14} strokeWidth={1.9}/>}{label}
    </button>
  );

  return (
    <div id={inSheet ? undefined : 'book'} className={inSheet ? 'git git-sheet' : 'git rv'}>
      {!inSheet && <div className="git-img hide-lt-lg">
        <img src="/img-sell.jpg" alt="" width="1310" height="701" loading="lazy" decoding="async" style={{ position:'absolute', inset:0, width:'100%', height:'100%', objectFit:'cover', objectPosition:'30% 25%' }}/>
        <div style={{ position:'absolute', inset:0, background:`linear-gradient(90deg, rgba(43,20,80,0) 75%, ${C.plum})` }}/>
      </div>}
      <div className="git-body">
        <div className="git-fields">
          <div>
            <label htmlFor={fid('name')} style={LBLD}>{t('git_name')}</label>
            <input id={fid('name')} type="text" autoComplete="name" placeholder={t('git_name_ph')} value={name} onChange={e => setName(e.target.value)} style={INP}/>
          </div>
          <div>
            <label htmlFor={fid('mobile')} style={LBLD}>{t('git_mobile')}</label>
            <div style={{ display:'flex', alignItems:'center', background:C.white, borderRadius:'4px', border:'1.5px solid rgba(26,20,38,.18)', overflow:'hidden' }}>
              <span style={{ padding:'13px 12px 13px 14px', fontSize:'16px', color:C.mute, fontWeight:500, borderRight:'1px solid rgba(26,20,38,.12)', flexShrink:0, fontFamily:SANS }}>+91</span>
              <input id={fid('mobile')} type="tel" inputMode="numeric" autoComplete="tel-national" placeholder={t('git_mobile_ph')} value={mobile} onChange={e => setMobile(e.target.value.replace(/\D/g,'').slice(0,10))} style={{ ...INP, border:'none', borderRadius:0, flex:1, minWidth:0 }}/>
            </div>
          </div>
          <div>
            <label htmlFor={fid('grams')} style={LBLD}>{t('git_grams')}</label>
            <input id={fid('grams')} type="text" inputMode="decimal" autoComplete="off" placeholder={t('git_grams_ph')} value={grams} onChange={e => setGrams(e.target.value.replace(/[^\d.]/g, '').slice(0, 6))} style={INP}/>
          </div>
          <div className="git-pref">
            <div style={LBLD}>{t('git_pref')}</div>
            <div className="seg">{chip('doorstep', t('git_doorstep'))}{chip('centre', t('git_centre'))}</div>
            {pref === 'centre' && (
              <div style={{ display:'flex', alignItems:'flex-start', gap:'7px', marginTop:'12px', fontFamily:SANS, fontSize:'12.5px', color:'rgba(241,215,141,.8)', lineHeight:1.5, animation:'fadeSlide .3s ease' }}>
                <MapPin size={14} color={C.gold2} style={{ flexShrink:0, marginTop:'2px' }}/>
                <span>{ADDRESS} · {t('visit_hours')}</span>
              </div>
            )}
            {door && (
              <div style={{ marginTop:'14px', animation:'fadeSlide .3s ease' }}>
                <div style={{ ...LBLD, fontWeight:500, fontSize:'13px' }}>{t('git_prefs')}</div>
                <div className="git-opts">
                  {opt(urgent, setUrgent, Zap, t('git_p_urgent'))}
                  {opt(discreet, setDiscreet, EyeOff, t('git_p_discreet'))}
                  {opt(woman, setWoman, User, t('git_p_woman'))}
                </div>
                {isUrgent && <div style={hint}>{t('git_urgent_note')}</div>}
                {isDisc && <div style={hint}>{t('git_p_discreet_d')}</div>}
              </div>
            )}
          </div>
        </div>
        <input type="text" name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" value={hp} onChange={e => setHp(e.target.value)}
          style={{ position:'absolute', left:'-9999px', width:'1px', height:'1px', opacity:0 }}/>
        <div className="git-actions">
          <BtnWhatsApp onClick={onBook} disabled={sending}><WhatsAppGlyph size={18} color={C.white}/> {sending ? t('git_sending') : t('git_book')}</BtnWhatsApp>
          {!inSheet && <CallPicker variant="gold-outline" full label={t('git_call')} source="get_in_touch" align="left"/>}
          <div className="git-consent" style={{ fontFamily:SANS, fontSize:'12px', color:'rgba(241,215,141,.7)', lineHeight:1.5 }}>{t('git_consent')}</div>
        </div>
        {tried && !valid && <div role="alert" style={{ marginTop:'10px', fontFamily:SANS, fontSize:'13px', color:'#FCA5A5', fontWeight:500 }}>{t('git_err')}</div>}
        {sendErr && (
          <div role="alert" style={{ marginTop:'10px' }}>
            <div style={{ fontFamily:SANS, fontSize:'13px', color:'#FCA5A5', fontWeight:500 }}>{t('git_send_err')}</div>
            <a href={TY_WA_URL} target="_blank" rel="noreferrer" data-loc="booking_error"
              style={{ marginTop:'10px', display:'flex', alignItems:'center', justifyContent:'center', gap:'8px', width:'100%', padding:'13px 18px', borderRadius:'4px', background:C.green, color:C.ink, fontFamily:SANS, fontSize:'15px', fontWeight:600, textDecoration:'none' }}>
              <WhatsAppGlyph size={17} color={C.ink}/> {t('ty_wa')}
            </a>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── 3. Why people trust Carat Money (table on desktop, accordion on phones) ─
const TRUST_ICONS = [Microscope, Scale, TrendingUp, Percent, Diamond, Wallet, Gem, Lock];

function TrustIcon({ I, size = 44 }) {
  return (
    <div style={{ width:size, height:size, borderRadius:'50%', flexShrink:0, display:'flex', alignItems:'center', justifyContent:'center', color:C.gold2, background:`radial-gradient(circle at 30% 30%, ${C.purple}, ${C.plum})`, border:'1px solid rgba(224,183,101,.45)', boxShadow:'0 4px 14px rgba(0,0,0,.25)' }}>
      <I size={Math.round(size * 0.45)} strokeWidth={1.75}/>
    </div>
  );
}

function TrustCompare() {
  const { t } = useT();
  const [xrfOk, setXrfOk] = useState(true);
  const rows = t('why_rows');
  const [open, setOpen] = useState(0);
  const tag = (
    <span style={{ display:'inline-block', marginTop:'8px', padding:'4px 10px', borderRadius:'999px', background:C.gold2, color:C.plum, fontFamily:SANS, fontSize:'11px', fontWeight:700, letterSpacing:'0.02em' }}>
      {t('why_tag')}
    </span>
  );
  const usBox   = { background:'rgba(224,183,101,.08)', border:'1px solid rgba(224,183,101,.25)', borderRadius:'8px', padding:'18px 20px', display:'flex', gap:'12px', alignItems:'flex-start', color:C.gold3, fontFamily:SANS, fontSize:'15px', lineHeight:1.55 };
  const themBox = { background:'rgba(0,0,0,.18)', border:'1px solid rgba(255,255,255,.06)', borderRadius:'8px', padding:'18px 20px', display:'flex', gap:'12px', alignItems:'flex-start', color:'rgba(255,255,255,.62)', fontFamily:SANS, fontSize:'15px', lineHeight:1.55 };

  return (
    <section id="why" className="cm-sec" style={{ background:C.plum }}>
      <div className="cm-wrap">
        <div className="why-head">
          <div className="rv">
            <h2 className="cm-h2" style={{ color:C.gold3 }}><Brand text={t('why_title')} color={C.gold2}/></h2>
            <p style={{ fontFamily:SANS, fontSize:'16px', color:'rgba(241,215,141,.75)', lineHeight:1.65, margin:'14px 0 0', maxWidth:'560px' }}>{t('why_intro')}</p>
          </div>
          {xrfOk && <figure className="rv" style={{ margin:0, ...stagger(2) }}>
            <div style={{ background:C.white, borderRadius:'14px', padding:'10px', boxShadow:'0 18px 40px rgba(0,0,0,.35)', maxWidth:'360px', margin:'0 auto' }}>
              <XrfPhoto onError={() => setXrfOk(false)}/>
            </div>
            <figcaption style={{ fontFamily:SANS, fontSize:'13px', color:'rgba(241,215,141,.7)', margin:'10px auto 0', maxWidth:'360px', textAlign:'center', lineHeight:1.5 }}>{t('why_photo')}</figcaption>
          </figure>}
        </div>
        <div className="rv" style={{ background:'rgba(0,0,0,.14)', borderRadius:'10px', border:'1px solid rgba(224,183,101,.18)', padding:'clamp(16px, 3vw, 32px)' }}>

          {/* desktop table */}
          <div className="hide-lt-lg">
            <div style={{ display:'grid', gridTemplateColumns:'1fr 200px 1fr', gap:'0 20px', alignItems:'end', paddingBottom:'20px', marginBottom:'8px', borderBottom:'1px solid rgba(224,183,101,.15)' }}>
              <div style={{ textAlign:'center' }}>
                <CaratMark size={44} color={C.gold2}/>
                <div style={{ fontFamily:SERIF, fontSize:'22px', fontWeight:350, color:C.gold3, marginTop:'6px' }}>Carat <span style={{ fontStyle:'italic' }}>Money</span></div>
                {tag}
              </div>
              <div/>
              <div style={{ textAlign:'center' }}>
                <div style={{ display:'inline-flex', width:'56px', height:'56px', borderRadius:'50%', alignItems:'center', justifyContent:'center', background:'rgba(255,255,255,.06)', color:'rgba(255,255,255,.55)' }}><Store size={26} strokeWidth={1.5}/></div>
                <div style={{ fontFamily:SANS, fontSize:'16px', fontWeight:600, color:'rgba(255,255,255,.75)', marginTop:'10px' }}>{t('why_them')}</div>
              </div>
            </div>
            {rows.map((r, i) => {
              const I = TRUST_ICONS[i];
              return (
                <div key={i} className="rv" style={{ display:'grid', gridTemplateColumns:'1fr 200px 1fr', gap:'0 20px', alignItems:'stretch', padding:'8px 0', ...stagger(i, 90) }}>
                  <div style={usBox}><Check size={18} color={C.green} style={{ flexShrink:0, marginTop:'3px' }}/><span>{r.us}</span></div>
                  <div style={{ display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:'8px', textAlign:'center' }}>
                    <TrustIcon I={I}/>
                    <div style={{ fontFamily:SANS, fontSize:'14px', fontWeight:600, color:C.white }}>{r.k}</div>
                  </div>
                  <div style={themBox}><X size={18} color="#F87171" style={{ flexShrink:0, marginTop:'3px' }}/><span>{r.them}</span></div>
                </div>
              );
            })}
          </div>

          {/* phone / tablet accordion */}
          <div className="hide-lg">
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', textAlign:'center', paddingBottom:'16px', marginBottom:'14px', borderBottom:'1px solid rgba(224,183,101,.15)' }}>
              <div style={{ padding:'0 8px' }}>
                <CaratMark size={30} color={C.gold2}/>
                <div style={{ fontFamily:SERIF, fontSize:'17px', fontWeight:350, color:C.gold3, marginTop:'4px' }}>Carat <span style={{ fontStyle:'italic' }}>Money</span></div>
                {tag}
              </div>
              <div style={{ padding:'0 8px', borderLeft:'1px solid rgba(224,183,101,.15)' }}>
                <div style={{ display:'inline-flex', width:'40px', height:'40px', borderRadius:'50%', alignItems:'center', justifyContent:'center', background:'rgba(255,255,255,.06)', color:'rgba(255,255,255,.55)' }}><Store size={20} strokeWidth={1.5}/></div>
                <div style={{ fontFamily:SANS, fontSize:'14px', fontWeight:600, color:'rgba(255,255,255,.75)', marginTop:'8px', lineHeight:1.35 }}>{t('why_them')}</div>
              </div>
            </div>
            <div style={{ border:'1px solid rgba(224,183,101,.18)', borderRadius:'8px', overflow:'hidden' }}>
              {rows.map((r, i) => {
                const I = TRUST_ICONS[i];
                const isOpen = open === i;
                return (
                  <div key={i} className="rv" style={{ borderTop: i ? '1px solid rgba(224,183,101,.14)' : 'none', ...stagger(i, 70) }}>
                    <button type="button" onClick={() => setOpen(isOpen ? -1 : i)} aria-expanded={isOpen}
                      style={{ width:'100%', display:'flex', alignItems:'center', gap:'12px', padding:'14px', background:'none', border:'none', cursor:'pointer', color:C.white, fontFamily:SANS, fontSize:'15px', fontWeight:600, textAlign:'left' }}>
                      <TrustIcon I={I} size={38}/>
                      <span style={{ flex:1 }}>{r.k}</span>
                      <ChevronDown size={18} color={C.gold2} style={{ flexShrink:0, transform: isOpen ? 'rotate(180deg)' : 'none', transition:'transform .2s' }}/>
                    </button>
                    {isOpen && (
                      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', borderTop:'1px solid rgba(224,183,101,.14)', animation:'fadeSlide .25s ease' }}>
                        <div style={{ padding:'14px', fontFamily:SANS, fontSize:'13.5px', lineHeight:1.55, color:C.gold3, background:'rgba(224,183,101,.06)' }}>
                          <Check size={15} color={C.green} style={{ display:'block', marginBottom:'6px' }}/>{r.us}
                        </div>
                        <div style={{ padding:'14px', fontFamily:SANS, fontSize:'13.5px', lineHeight:1.55, color:'rgba(255,255,255,.6)', borderLeft:'1px solid rgba(224,183,101,.14)' }}>
                          <X size={15} color="#F87171" style={{ display:'block', marginBottom:'6px' }}/>{r.them}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── 4. Carat Money process in 4 easy steps ──────────────────────────────────
function Process() {
  const { t } = useT();
  const steps = t('proc_steps');
  return (
    <section id="process" className="cm-sec" style={{ background:C.white, borderTop:'1px solid rgba(26,20,38,.06)', borderBottom:'1px solid rgba(26,20,38,.06)' }}>
      <div className="cm-wrap">
        <SectionHead title={t('proc_title')} lead={t('proc_sub')} align="left"/>
        <div className="proc">
          {steps.map((s, i) => (
            <div className="proc-step rv" key={i} style={stagger(i, 160)}>
              <div className="proc-num">{i + 1}</div>
              <div>
                <h3 style={{ fontFamily:SANS, fontSize:'16px', fontWeight:600, color:C.ink, lineHeight:1.4, margin:'2px 0 6px' }}>{s.t}</h3>
                <p style={{ fontFamily:SANS, fontSize:'14px', color:C.mute, lineHeight:1.55, margin:0 }}>{s.d}</p>
              </div>
            </div>
          ))}
        </div>
        <div style={{ textAlign:'center', marginTop:'36px' }}>
          <button type="button" onClick={() => goSection('calculator')} style={{ background:'none', border:'none', padding:'6px 0', cursor:'pointer', fontFamily:SANS, fontSize:'15px', fontWeight:600, color:C.goldInk, textDecoration:'underline', textUnderlineOffset:'4px' }}>
            {t('proc_cta')} ↑
          </button>
        </div>
      </div>
    </section>
  );
}

// ─── Hero estimator (the calculator, now in the first screen) ────────────────
function HeroEstimator({ spot, navigate }) {
  const { t } = useT();
  const [w, setW] = useState('');
  const [k, setK] = useState(22);
  const [showGst, setShowGst] = useState(false);
  const r24   = spot.display;                     // null until the live rate has loaded
  const rate  = r24 ? (k === 24 ? r24 : Math.round(r24 * k / 24)) : null;
  const wN    = parseNum(w);
  const value = rate && wN !== null && wN > 0 ? wN * rate : null;
  const shown = useTween(value ?? 0, 450);
  const r24A  = useTween(r24, 700);
  const onW = v => {
    const s = v.replace(',', '.');
    if (s === '' || /^\d{0,5}(\.\d{0,3})?$/.test(s)) setW(s);
  };
  const onCTA = () => {
    if (value === null) { openWA(WA_MSG, 'calculator', { karat:k }); return; }
    const lines = [
      "Hi Carat Money — I'd like to sell my gold.", '',
      `Weight: ${w} g · ${k}K`,
      `Website estimate: ₹${fmt(value,0)} (at ₹${fmt(rate,0)}/g)`, '',
      'Please share your best offer.',
    ];
    openWA(lines.join('\n'), 'calculator', { grams:wN, karat:k, estimate_inr:Math.round(value) });
  };
  return (
    <div id="calculator" className="est" style={{ background:C.white, border:'1px solid rgba(184,136,58,.35)', borderRadius:'10px', boxShadow:'0 12px 32px rgba(43,20,80,.10)', padding:'18px', margin:'22px 0 16px', textAlign:'left' }}>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', gap:'8px 16px', flexWrap:'wrap', marginBottom:'14px' }}>
        <div style={{ fontFamily:SERIF, fontSize:'19px', fontWeight:350, color:C.ink, letterSpacing:'-0.01em' }}>{t('calc_title')}</div>
        {/* fixed box: the rate counting up ("₹0" → "₹14,909") must not change its width or height,
            or the row flips between one and two lines and the calculator jumps (CLS) */}
        <div style={{ display:'inline-flex', alignItems:'center', justifyContent:'flex-end', gap:'6px', fontFamily:SANS, fontSize:'12px', lineHeight:'18px', height:'18px', minWidth:'150px', fontVariantNumeric:'tabular-nums', color:C.mute, whiteSpace:'nowrap' }}>
          <span key={r24} style={{ width:'6px', height:'6px', borderRadius:'50%', background:C.green, animation:'dotPing 1.2s ease-out 1' }}/>
          {t('est_live')} <b style={{ color:C.plum, fontWeight:600 }}>{r24 ? <>₹{fmt(Math.round(r24A || 0),0)}/g</> : <RateWait/>}</b>
        </div>
      </div>
      <div className="est-row">
        <div style={{ position:'relative' }}>
          <input id="calc-w" type="text" inputMode="decimal" autoComplete="off" aria-label={t('calc_weight')} placeholder={t('est_w')} value={w} onChange={e => onW(e.target.value)} style={{ ...INP, paddingRight:'34px' }}/>
          <span style={{ position:'absolute', right:'12px', top:'50%', transform:'translateY(-50%)', fontFamily:MONO, fontSize:'13px', color:C.mute, pointerEvents:'none' }}>g</span>
        </div>
        <div className="karats" role="group" aria-label={t('calc_karat')}>
          {KARATS.map(kk => {
            const on = kk === k;
            return (
              <button key={kk} type="button" aria-pressed={on} onClick={() => setK(kk)}
                style={{ padding:'12px 0', borderRadius:'4px', border: on ? `1.5px solid ${C.plum}` : '1.5px solid rgba(26,20,38,.15)', background: on ? C.plum : C.white, color: on ? C.gold3 : C.ink, fontFamily:MONO, fontSize:'13px', fontWeight:500, cursor:'pointer' }}>
                {kk}K
              </button>
            );
          })}
        </div>
      </div>
      <div className="est-out">
        <div style={{ minWidth:0 }}>
          <div style={{ fontFamily:SANS, fontSize:'12px', fontWeight:600, color:C.mute }}>{t('calc_est')}</div>
          <div data-testid="calc-value" style={{ fontFamily:SERIF, fontSize:'clamp(30px, 4vw, 38px)', fontWeight:350, color: value ? C.plum : 'rgba(43,20,80,.3)', letterSpacing:'-0.03em', lineHeight:1.1, whiteSpace:'nowrap' }}>
            ₹{value ? fmt(Math.round(shown),0) : '0'}
          </div>
          <div style={{ fontFamily:SANS, fontSize:'12px', color:C.mute }}>{fill(t('calc_at'), { rate: rate ? fmt(rate,0) : '–', k })}</div>
        </div>
        <div style={{ borderRadius:'999px', animation: value !== null ? 'glowGreen .9s ease-out 1' : 'none' }}>
          <BtnWhatsApp onClick={onCTA}><WhatsAppGlyph size={18} color={C.white}/> {value === null ? t('hero_cta_wa') : t('calc_cta')}</BtnWhatsApp>
        </div>
      </div>
      {value !== null && (
        <div className="est-chips">
          {t('est_chips').map((c, j) => (
            <span key={j} style={{ animation:`fadeSlide .45s ease ${j * 150}ms both` }}><Check size={13} color={C.green} strokeWidth={3}/>{c}</span>
          ))}
        </div>
      )}
      <div style={{ display:'flex', justifyContent:'space-between', gap:'6px 16px', flexWrap:'wrap', marginTop:'12px', fontFamily:SANS, fontSize:'12px', lineHeight:1.5 }}>
        <span style={{ color:C.mute }}>{t('calc_disclaimer')}</span>
        <Link to="/margin" navigate={navigate} style={{ display:'inline', color:C.goldInk, fontWeight:600 }}>{t('calc_margin')}</Link>
      </div>
      <div className="est-soft">
        <span style={{ color:C.mute }}>{t('soft_t')}</span>
        <button type="button" onClick={() => optInDaily('hero_estimator', value === null ? null : { w, k, value, rate })}>
          {value === null ? t('soft_cta') : t('soft_cta_save')} →
        </button>
      </div>
      <div className="est-gst">
        <button type="button" onClick={() => setShowGst(v => !v)} aria-expanded={showGst} aria-label={`${t('gst_incl')} — ${spot.updatedAt ? fill(t('rate_updated'), { time: fmtTime(spot.updatedAt) }) : ''}`}>
          {spot.error && !spot.updatedAt ? t('rate_unavailable') : spot.updatedAt ? fill(t('rate_updated'), { time: fmtTime(spot.updatedAt) }) : t('rate_fetching')} <Info size={13}/>
        </button>
        {showGst && (
          <div className="est-gst-tip">
            {fill(t('gst_excl_k'), { k })} <b>{rate ? <>₹{fmt(Math.round(rate / 1.03), 0)}/g</> : <RateWait/>}</b><br/>{t('gst_note')}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Hero: what the gold becomes (rotating) ──────────────────────────────────
function RotatingUse() {
  const { t, lang } = useT();
  const frame = t('hero_turn');
  const uses  = t('hero_uses');
  const [tick, setTick] = useState(0);
  const paused = useRef(false);
  useEffect(() => {
    setTick(0);
    if (window.__CM_STILL__) return;      // test hook only
    // keeps rotating even with "Reduce motion" on: that mode gets a plain fade, no movement (see CSS)
    // Hold time per phrase: our visitors are mostly 35–55, often reading on phones and not always in their first language.
    const holdMs = lang === 'en' ? 3200 : 3600;
    const id = setInterval(() => { if (!paused.current && !document.hidden) setTick(n => n + 1); }, holdMs);
    return () => clearInterval(id);
  }, [lang]);
  const n = uses.length, on = tick % n, off = tick > 0 ? (tick - 1) % n : -1;
  return (
    <p className="hero-turn" onMouseEnter={() => { paused.current = true; }} onMouseLeave={() => { paused.current = false; }}>
      <span className="sr-only">{frame[0]}{uses.join(', ')}{frame[1]}</span>
      <span aria-hidden="true">
        {frame[0]}
        <span className="ru">
          {uses.map((u, i) => <span key={i} className={i === on ? 'on' : i === off ? 'off' : undefined}>{u}{frame[1]}</span>)}
        </span>
      </span>
    </p>
  );
}

// ─── Low-intent path: daily rate on WhatsApp (their message is the opt-in) ───
function optInDaily(source, est) {
  const lines = est
    ? ['Hi Carat Money — please save my estimate and send me the daily gold rate.', '',
       `Weight: ${est.w} g · ${est.k}K`, `Website estimate: ₹${fmt(est.value,0)} (at ₹${fmt(est.rate,0)}/g)`]
    : ['Hi Carat Money — please send me the daily gold rate on WhatsApp.'];
  track('rate_alert_optin', { source, with_estimate: est ? 'yes' : 'no' });
  openWA(lines.join('\n'), 'rate_alert_' + source);
}

function SoftCard({ source }) {
  const { t } = useT();
  return (
    <div style={{ background:C.white, border:'1px solid rgba(184,136,58,.35)', borderRadius:'8px', padding:'20px', textAlign:'center' }}>
      <div style={{ fontFamily:SERIF, fontSize:'18px', fontWeight:350, color:C.ink, letterSpacing:'-0.01em' }}>{t('soft_t')}</div>
      <p style={{ fontFamily:SANS, fontSize:'13.5px', color:C.mute, lineHeight:1.55, margin:'6px 0 14px' }}>{t('soft_d')}</p>
      <button type="button" onClick={() => optInDaily(source)}
        style={{ width:'100%', padding:'12px 16px', background:'transparent', color:'#0E7A3F', border:`1.5px solid ${C.green}`, borderRadius:'999px', fontFamily:SANS, fontSize:'14px', fontWeight:600, display:'inline-flex', alignItems:'center', justifyContent:'center', gap:'8px', cursor:'pointer' }}>
        <WhatsAppGlyph size={16} color={C.green}/> {t('soft_cta')}
      </button>
    </div>
  );
}

// ─── XRF photo: photographed → scanned → read → 22K (plays once, in view) ────
const XRF_BADGE  = { left:'48.8%', top:'32.1%', width:'17.9%' };          // the "22K" badge on the photo's screen
const XRF_SCREEN = { left:'24.5%', top:'22%', width:'52.2%', height:'30.3%' };
function XrfPhoto({ onError }) {
  const { t } = useT();
  const ref = useRef(null);
  const [stage, setStage] = useState(() => (prefersReduced() ? 4 : 0));   // 0 wait · 1 photo · 2 scan · 3 read · 4 result
  const au = useTween(stage >= 3 ? 91.6 : 0, 1100);
  useEffect(() => {
    if (stage === 4) return;
    const el = ref.current;
    if (!el || !('IntersectionObserver' in window)) { setStage(4); return; }
    let timers = [];
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      timers = [[1, 300], [2, 700], [3, 1900], [4, 3200]].map(([s, ms]) => setTimeout(() => setStage(s), ms));
    }, { threshold:0.6 });
    io.observe(el);
    return () => { io.disconnect(); timers.forEach(clearTimeout); };
  }, []);
  return (
    <div ref={ref} style={{ position:'relative', borderRadius:'8px', overflow:'hidden' }}>
      <img src="/xrf-test.jpg" onError={onError} alt={t('why_photo')} width="760" height="760" loading="lazy" decoding="async" style={{ display:'block', width:'100%', height:'auto' }}/>
      <span className="xrf-mask" aria-hidden="true" style={{ ...XRF_BADGE, opacity: stage >= 4 ? 0 : 1 }}/>
      {(stage === 2 || stage === 3) && <span className="xrf-scan" aria-hidden="true" style={XRF_SCREEN}><i/></span>}
      {stage === 1 && <span className="xrf-flash" aria-hidden="true"/>}
      {stage >= 1 && <span className="xrf-chip" aria-hidden="true"><Camera size={13} strokeWidth={2}/> {t('xrf_photo')}</span>}
      {stage >= 2 && (
        <span className="xrf-card" aria-hidden="true">
          <span className="xrf-k">{t('xrf_gold')}</span>
          <b className="xrf-v">{(au || 0).toFixed(1)}%</b>
          <span className="xrf-bar"><i style={{ width:`${au || 0}%` }}/></span>
          <span className={'xrf-r' + (stage >= 4 ? ' on' : '')}>{stage >= 4 ? <>22K <Check size={13} color={C.green} strokeWidth={3}/></> : '…'}</span>
        </span>
      )}
    </div>
  );
}

// ─── Middle navigation panel (after the booking band) ────────────────────────
const NEXT_TARGETS = [['why', Scale], ['process', Clock], ['reviews', MessageCircle], ['faqs', Info]];
function NextSteps() {
  const { t } = useT();
  const cards = t('next_cards');
  return (
    <section className="cm-sec next-sec" aria-labelledby="next-h">
      <div className="cm-wrap">
        <h2 id="next-h" className="cm-h2 rv" style={{ marginBottom:'18px' }}>{t('next_title')}</h2>
        <div className="next-grid">
          {NEXT_TARGETS.map(([id, I], i) => (
            <button key={id} type="button" className="next-card rv lift" style={stagger(i, 80)}
              onClick={() => { track('nav_panel_click', { target:id }); goSection(id); }}>
              <span className="next-ic"><I size={18} strokeWidth={1.8}/></span>
              <span className="next-t">{cards[i]}</span>
              <ChevronRight size={16} className="next-arrow"/>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── 5. Why thousands trust Carat Money (reviews carousel) ───────────────────
const initials = n => n.replace(/[^A-Za-z ]/g, '').split(' ').filter(Boolean).map(s => s[0]).join('').slice(0, 2).toUpperCase();

function Reviews() {
  const { t, lang } = useT();
  const [openRev, setOpenRev] = useState(-1);
  const trackRef = useRef(null);
  const [idx, setIdx]     = useState(0);
  const [pages, setPages] = useState(GOOGLE_REVIEWS.length);

  const measure = useCallback(() => {
    const el = trackRef.current;
    if (!el || !el.children.length) return;
    const step    = el.children[0].offsetWidth + 16;
    if (!step || step <= 16) return;
    const visible = Math.max(1, Math.round(el.clientWidth / step));
    setPages(Math.max(1, GOOGLE_REVIEWS.length - visible + 1));
    setIdx(Math.min(Math.round(el.scrollLeft / step), GOOGLE_REVIEWS.length - 1));
  }, []);
  useEffect(() => {
    measure();
    const el = trackRef.current;
    el?.addEventListener('scroll', measure, { passive:true });
    window.addEventListener('resize', measure);
    return () => { el?.removeEventListener('scroll', measure); window.removeEventListener('resize', measure); };
  }, [measure]);
  const scrollToPage = i => {
    const el = trackRef.current;
    if (!el || !el.children.length) return;
    el.scrollTo({ left: i * (el.children[0].offsetWidth + 16), behavior:'smooth' });
  };
  const arrow = { width:'40px', height:'40px', borderRadius:'50%', border:`1.5px solid ${C.plum}`, background:'transparent', color:C.plum, display:'inline-flex', alignItems:'center', justifyContent:'center', cursor:'pointer' };
  const page  = Math.min(idx, pages - 1);

  return (
    <section id="reviews" className="cm-sec">
      <div className="cm-wrap">
        <SectionHead title={t('rev_title')} lead={t('rev_sub')}>
          <a href={GOOGLE_REVIEWS_URL} target="_blank" rel="noreferrer" onClick={() => track('reviews_google_click', { source:'reviews_head' })} className="rev-rating">
            <b>{GOOGLE_RATING}</b>
            <span role="img" aria-label={t('stars')} style={{ display:'inline-flex', gap:'2px' }}>{[0,1,2,3,4].map(s => <Star key={s} size={15} fill={C.gold2} color={C.gold2}/>)}</span>
            <span>{t('g_rating')} · {fill(t('rev_count'), { n: GOOGLE_COUNT })}</span>
          </a>
          {t('rev_orig') && <p style={{ fontFamily:SANS, fontSize:'12px', color:C.mute, margin:'8px 0 0' }}>{t('rev_orig')}</p>}
        </SectionHead>
        <div ref={trackRef} className="rv-track rv">
          {GOOGLE_REVIEWS.map((r, i) => {
            const long = r.q.length > 240, open = openRev === i;
            const when = new Date(r.d + '-15').toLocaleDateString(lang === 'en' ? 'en-IN' : `${lang}-IN`, { month:'long', year:'numeric' });
            return (
            <figure key={r.n} className="rv-card lift" lang="en" style={{ margin:0, background:C.white, border:'1px solid rgba(26,20,38,.1)', borderRadius:'8px', overflow:'hidden', boxShadow:'0 2px 12px rgba(22,18,31,.06)', display:'flex', flexDirection:'column' }}>
              <blockquote style={{ margin:0, padding:'20px 22px 18px', position:'relative', flex:1 }}>
                <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'10px' }}>
                  <span role="img" aria-label={t('stars')} style={{ display:'inline-flex', gap:'2px' }}>{[0,1,2,3,4].map(s => <Star key={s} size={14} fill={C.gold2} color={C.gold2}/>)}</span>
                  <span style={{ fontFamily:SANS, fontSize:'11.5px', fontWeight:600, color:C.mute }}>{t('rev_google')}</span>
                </div>
                <p className={'rev-text' + (long && !open ? ' clamp' : '')} style={{ fontFamily:SANS, fontSize:'15px', lineHeight:1.6, color:C.ink2, margin:0, whiteSpace:'pre-line' }}>{r.q}</p>
                {long && (
                  <button type="button" onClick={() => setOpenRev(open ? -1 : i)} aria-expanded={open}
                    style={{ marginTop:'8px', background:'none', border:'none', padding:0, cursor:'pointer', fontFamily:SANS, fontSize:'13px', fontWeight:600, color:C.goldInk, textDecoration:'underline', textUnderlineOffset:'3px' }}>
                    {open ? t('rev_less') : t('rev_more')}
                  </button>
                )}
              </blockquote>
              <figcaption style={{ background:C.paper, padding:'14px 22px', display:'flex', alignItems:'center', gap:'12px', borderTop:'1px solid rgba(26,20,38,.06)' }}>
                <div aria-hidden="true" style={{ width:'40px', height:'40px', borderRadius:'50%', background:C.plum, color:C.gold3, display:'flex', alignItems:'center', justifyContent:'center', fontFamily:SERIF, fontSize:'15px', flexShrink:0, border:'1px solid rgba(224,183,101,.4)' }}>{initials(r.n)}</div>
                <div style={{ minWidth:0 }}>
                  <div style={{ fontFamily:SANS, fontWeight:600, fontSize:'15px', color:C.ink }}>{r.n}</div>
                  <div style={{ fontFamily:SANS, fontSize:'12.5px', color:C.mute }}>{when}</div>
                </div>
              </figcaption>
            </figure>
            );
          })}
        </div>
        <div style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:'18px', marginTop:'14px' }}>
          <button type="button" aria-label={t('prev')} onClick={() => scrollToPage(Math.max(0, page - 1))} disabled={page === 0} style={{ ...arrow, opacity: page === 0 ? .35 : 1 }}><ChevronLeft size={18}/></button>
          <div style={{ display:'flex', gap:'8px' }}>
            {Array.from({ length:pages }).map((_, i) => (
              <button key={i} type="button" aria-label={`${i + 1} / ${pages}`} aria-current={i === page} onClick={() => scrollToPage(i)}
                style={{ width: i === page ? '22px' : '8px', height:'8px', borderRadius:'999px', border:'none', padding:0, cursor:'pointer', background: i === page ? C.plum : 'rgba(43,20,80,.2)', transition:'width .2s, background .2s' }}/>
            ))}
          </div>
          <button type="button" aria-label={t('next')} onClick={() => scrollToPage(Math.min(pages - 1, page + 1))} disabled={page >= pages - 1} style={{ ...arrow, opacity: page >= pages - 1 ? .35 : 1 }}><ChevronRight size={18}/></button>
        </div>
        <div style={{ textAlign:'center', marginTop:'16px' }}>
          <a href={GOOGLE_REVIEWS_URL} target="_blank" rel="noreferrer" onClick={() => track('reviews_google_click', { source:'reviews_all' })}
            style={{ fontFamily:SANS, fontSize:'14px', fontWeight:600, color:C.goldInk, textDecoration:'underline', textUnderlineOffset:'3px' }}>
            {fill(t('rev_all'), { n: GOOGLE_COUNT })} →
          </a>
        </div>
      </div>
    </section>
  );
}

// ─── 6. FAQs + "Still have questions?" panel ─────────────────────────────────
function FAQSection() {
  const { t } = useT();
  const faqs = t('faqs');
  const [open, setOpen] = useState(0);
  const panelBtn = { display:'flex', alignItems:'center', justifyContent:'center', gap:'8px', width:'100%', padding:'14px 20px', borderRadius:'4px', fontFamily:SANS, fontSize:'15px', fontWeight:600, textDecoration:'none', cursor:'pointer' };
  return (
    <section id="faqs" className="cm-sec" style={{ background:C.white, borderTop:'1px solid rgba(26,20,38,.06)', borderBottom:'1px solid rgba(26,20,38,.06)' }}>
      <div className="cm-wrap">
        <div className="faq-grid">
          <aside className="faq-panel rv" style={{ background:C.plum, borderRadius:'10px', padding:'28px 24px', border:'1px solid rgba(224,183,101,.2)', boxShadow:'0 12px 40px rgba(43,20,80,.2)' }}>
            <div aria-hidden="true" style={{ width:'48px', height:'48px', borderRadius:'50%', border:'1.5px solid rgba(224,183,101,.6)', color:C.gold2, display:'flex', alignItems:'center', justifyContent:'center', fontFamily:SERIF, fontSize:'26px', marginBottom:'16px' }}>?</div>
            <h3 style={{ fontFamily:SERIF, fontSize:'26px', fontWeight:350, color:C.gold3, margin:'0 0 8px', letterSpacing:'-0.02em', lineHeight:1.15 }}>{t('faq_panel_title')}</h3>
            <p style={{ fontFamily:SANS, fontSize:'14px', color:'rgba(241,215,141,.65)', lineHeight:1.6, margin:'0 0 20px' }}>{t('faq_panel_sub')}</p>
            <div style={{ display:'grid', gap:'10px' }}>
              <a href={WA_LINK} target="_blank" rel="noreferrer" style={{ ...panelBtn, background:C.green, color:C.white, borderRadius:'999px', boxShadow:'0 6px 20px rgba(37,211,102,.3)' }}>
                <WhatsAppGlyph size={18} color={C.white}/> {t('whatsapp')}
              </a>
              <CallPicker variant="outline" full source="faq_panel" align="left"/>
              <a href={`mailto:${EMAIL}`} onClick={() => track('email_click', { source:'faq_panel' })} style={{ ...panelBtn, background:'transparent', color:C.gold2, border:'1px solid rgba(224,183,101,.4)' }}>
                <Mail size={16}/> {t('email')}
              </a>
            </div>
          </aside>
          <div className="rv" style={stagger(1)}>
            <h2 className="cm-h2" style={{ color:C.ink }}>{t('faq_title')}</h2>
            <p style={{ fontFamily:SANS, fontSize:'15px', color:C.mute, lineHeight:1.6, margin:'10px 0 22px' }}>{t('faq_sub')}</p>
            {faqs.map((f, i) => {
              const isOpen = open === i;
              return (
                <div key={i} style={{ borderTop:'1px solid rgba(26,20,38,.12)', borderBottom: i === faqs.length - 1 ? '1px solid rgba(26,20,38,.12)' : 'none' }}>
                  <button type="button" onClick={() => setOpen(isOpen ? null : i)} aria-expanded={isOpen}
                    style={{ width:'100%', background:'none', border:'none', padding:'16px 0', display:'flex', alignItems:'center', justifyContent:'space-between', gap:'12px', cursor:'pointer', textAlign:'left', fontFamily:SANS, fontSize:'15px', fontWeight:600, color: isOpen ? C.plum : C.ink }}>
                    {f.q}
                    <ChevronDown size={16} color={C.gold} style={{ flexShrink:0, transform: isOpen ? 'rotate(180deg)' : 'none', transition:'transform .2s' }}/>
                  </button>
                  {isOpen && <div style={{ fontFamily:SANS, fontSize:'14px', color:C.mute, lineHeight:1.65, paddingBottom:'16px', animation:'fadeSlide .25s ease' }}>{f.a}</div>}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── 7. Visit us (map + details) ─────────────────────────────────────────────
function VisitUs() {
  const { t, lang } = useT();
  const row = { display:'flex', alignItems:'flex-start', gap:'10px', fontFamily:SANS, fontSize:'15px', color:C.ink2, lineHeight:1.5 };
  return (
    <section id="visit" className="cm-sec">
      <div className="cm-wrap">
        <div className="visit rv">
          <div className="visit-map">
            <iframe title="Carat Money on Google Maps" src={MAP_EMBED} loading="lazy" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen/>
          </div>
          <div style={{ padding:'24px 22px', display:'flex', flexDirection:'column', gap:'14px' }}>
            <div style={{ fontFamily: lang === 'en' ? MONO : SANS, fontSize: lang === 'en' ? '10px' : '13px', letterSpacing: lang === 'en' ? '0.18em' : 0, textTransform: lang === 'en' ? 'uppercase' : 'none', color:C.goldInk, fontWeight:500 }}>{t('visit_label')}</div>
            <h2 style={{ fontFamily:SERIF, fontSize:'clamp(26px, 3vw, 32px)', fontWeight:350, color:C.ink, margin:0, letterSpacing:'-0.02em', lineHeight:1.15 }}><Brand text={t('visit_title')}/></h2>
            <div style={row}><MapPin size={18} color={C.gold} style={{ flexShrink:0, marginTop:'2px' }}/><address style={{ fontStyle:'normal' }}>{ADDRESS}</address></div>
            <div style={row}><Clock size={18} color={C.gold} style={{ flexShrink:0, marginTop:'2px' }}/>{t('visit_hours')}</div>
            <div style={row}><Mail size={18} color={C.gold} style={{ flexShrink:0, marginTop:'2px' }}/><a href={`mailto:${EMAIL}`} style={{ color:C.ink2, textDecoration:'none', wordBreak:'break-all' }}>{EMAIL}</a></div>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'10px', marginTop:'auto', paddingTop:'8px' }}>
              <a href={DIRECTIONS_URL} target="_blank" rel="noreferrer" onClick={() => track('directions_click')}
                style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:'7px', padding:'14px 12px', borderRadius:'4px', background:C.plum, color:C.gold3, fontFamily:SANS, fontSize:'15px', fontWeight:600, textDecoration:'none', whiteSpace:'nowrap' }}>
                <Navigation size={16}/> {t('visit_dir')}
              </a>
              <CallPicker variant="gold" full source="visit" label={t('git_call')}/>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── 8. Blog cards (homepage teaser + /blog grid) ────────────────────────────
function BlogCard({ a, navigate, readLabel = 'Read', clamp = 2, i = 0 }) {
  return (
    <Link to={`/blog/${a.slug}`} navigate={navigate} className="blog-card rv"
      style={{ background:C.white, borderRadius:'8px', border:'1px solid rgba(26,20,38,.1)', boxShadow:'0 2px 12px rgba(22,18,31,.06)', overflow:'hidden', display:'flex', flexDirection:'column', height:'100%', ...stagger(i, 90) }}>
      {a.cover
        ? <img src={a.cover} alt="" loading="lazy" style={{ width:'100%', aspectRatio:'16 / 9', objectFit:'cover', display:'block' }}/>
        : <div style={{ height:'3px', background:`linear-gradient(90deg, ${C.gold}, ${C.gold3})` }}/>}
      <div style={{ padding:'22px', display:'flex', flexDirection:'column', flex:1 }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', gap:'8px', marginBottom:'12px' }}>
          <div style={{ fontFamily:MONO, fontSize:'9px', fontWeight:500, letterSpacing:'0.16em', color:C.goldInk, textTransform:'uppercase' }}>{a.category}</div>
          <div style={{ fontFamily:MONO, fontSize:'9px', color:C.mute, letterSpacing:'0.08em', whiteSpace:'nowrap' }}>{a.readTime}</div>
        </div>
        <h3 style={{ fontFamily:SERIF, fontSize:'21px', fontWeight:350, lineHeight:1.25, letterSpacing:'-0.015em', margin:'0 0 10px', color:C.ink }}>{a.title}</h3>
        <p style={{ fontFamily:SANS, fontSize:'14px', color:C.mute, lineHeight:1.6, margin:'0 0 16px', display:'-webkit-box', WebkitLineClamp:clamp, WebkitBoxOrient:'vertical', overflow:'hidden' }}>{a.excerpt}</p>
        <div style={{ marginTop:'auto', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
          <div style={{ fontFamily:MONO, fontSize:'10px', color:C.mute, letterSpacing:'0.06em' }}>Updated {fmtArticleDate(a.dateModified)}</div>
          <div style={{ fontFamily:MONO, fontSize:'11px', color:C.goldInk, fontWeight:500, letterSpacing:'0.08em', textTransform:'uppercase' }}>{readLabel} →</div>
        </div>
      </div>
    </Link>
  );
}

function BlogTeaser({ navigate }) {
  const { t, lang } = useT();
  return (
    <section id="blog" className="cm-sec" style={{ background:C.white, borderTop:'1px solid rgba(26,20,38,.06)', borderBottom:'1px solid rgba(26,20,38,.06)' }}>
      <div className="cm-wrap">
        <div style={{ display:'flex', alignItems:'flex-end', justifyContent:'space-between', gap:'12px 24px', flexWrap:'wrap', marginBottom:'28px' }}>
          <div>
            <h2 className="cm-h2" style={{ color:C.ink }}>{t('blog_title')}</h2>
            <p style={{ fontFamily:SANS, fontSize:'15px', color:C.mute, lineHeight:1.6, margin:'10px 0 0' }}>
              {t('blog_sub')}{lang !== 'en' && t('blog_note') ? ` ${t('blog_note')}` : ''}
            </p>
          </div>
          <Link to="/blog" navigate={navigate} style={{ display:'inline-flex', alignItems:'center', gap:'6px', fontFamily:SANS, fontSize:'14px', fontWeight:600, color:C.goldInk, whiteSpace:'nowrap' }}>
            {t('blog_all')} →
          </Link>
        </div>
        <div className="blog-grid teaser">
          {ARTICLES_SORTED.slice(0, 3).map((a, i) => <BlogCard key={a.slug} a={a} i={i} navigate={navigate} readLabel={t('blog_read')}/>)}
        </div>
      </div>
    </section>
  );
}

// ─── 9. App — coming soon ────────────────────────────────────────────────────
function PhoneMock({ spot }) {
  const r24 = spot.display;
  const r22 = r24 ? Math.round(r24 * 22 / 24) : null;
  const wt  = 12.48;
  const val = r22 ? Math.round(wt * r22) : null;
  const tileS = { background:C.white, borderRadius:'12px', padding:'10px', border:'1px solid rgba(26,20,38,.08)', display:'flex', flexDirection:'column', gap:'6px', fontFamily:SANS, fontSize:'10.5px', fontWeight:600, color:C.ink };
  return (
    <div className="app-phone" aria-hidden="true" style={{ position:'relative', zIndex:1, aspectRatio:'9 / 18.5', background:C.ink, borderRadius:'38px', padding:'9px', boxShadow:'0 30px 60px rgba(22,18,31,.35), inset 0 0 0 1px rgba(255,255,255,.08)' }}>
      <div style={{ position:'relative', height:'100%', borderRadius:'30px', overflow:'hidden', background:C.paper, display:'flex', flexDirection:'column' }}>
        <div style={{ position:'absolute', top:'8px', left:'50%', transform:'translateX(-50%)', width:'80px', height:'22px', borderRadius:'12px', background:C.ink, zIndex:2 }}/>
        <div style={{ display:'flex', justifyContent:'space-between', padding:'12px 22px 0', fontFamily:SANS, fontSize:'10px', fontWeight:600, color:C.ink }}>
          <span>9:41</span><span style={{ width:'18px', height:'9px', border:`1.5px solid ${C.ink}`, borderRadius:'3px', display:'inline-block', marginTop:'2px' }}/>
        </div>
        <div style={{ display:'flex', alignItems:'center', gap:'6px', padding:'16px 14px 10px' }}>
          <CaratMark size={18} color={C.gold}/>
          <span style={{ fontFamily:SERIF, fontSize:'15px', color:C.ink }}>Carat <span style={{ fontStyle:'italic', color:C.plum }}>Money</span></span>
          <span style={{ marginLeft:'auto', width:'24px', height:'24px', borderRadius:'50%', background:C.paper2, border:'1px solid rgba(184,136,58,.3)' }}/>
        </div>
        <div style={{ margin:'0 12px', padding:'14px', borderRadius:'14px', background:C.plum }}>
          <div style={{ display:'flex', alignItems:'center', gap:'5px', fontFamily:MONO, fontSize:'8.5px', letterSpacing:'0.12em', color:C.gold2 }}>
            <span style={{ width:'5px', height:'5px', borderRadius:'50%', background:C.green }}/> LIVE 24K
          </div>
          <div style={{ fontFamily:SERIF, fontSize:'26px', color:C.gold3, lineHeight:1.1, marginTop:'4px' }}>{r24 ? <>₹{fmt(r24,0)}</> : <RateWait/>}<span style={{ fontSize:'11px', color:'rgba(241,215,141,.6)' }}>/g</span></div>
        </div>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'8px', margin:'10px 12px 0' }}>
          <div style={tileS}><Sparkles size={16} color={C.gold}/>Get my estimate</div>
          <div style={tileS}><Store size={16} color={C.gold}/>Book a visit to our centre</div>
        </div>
        <div style={{ margin:'10px 12px 0', padding:'12px', borderRadius:'14px', background:C.white, border:'1px solid rgba(26,20,38,.08)' }}>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', fontFamily:SANS, fontSize:'10.5px', fontWeight:600, color:C.ink }}>
            Valuation certificate
            <span style={{ display:'inline-flex', alignItems:'center', gap:'3px', fontSize:'9px', color:'#15803D', background:'#DCFCE7', padding:'2px 6px', borderRadius:'999px' }}><Check size={9}/> Verified</span>
          </div>
          <div style={{ fontFamily:MONO, fontSize:'9px', color:C.mute, marginTop:'6px' }}>22K · 12.480 g · 91.67%</div>
          <div style={{ fontFamily:SERIF, fontSize:'18px', color:C.plum, marginTop:'4px' }}>{val ? <>₹{fmt(val,0)}</> : <RateWait/>}</div>
        </div>
        <div style={{ margin:'10px 12px 0', padding:'10px 12px', borderRadius:'14px', background:C.white, border:'1px solid rgba(26,20,38,.08)', display:'flex', alignItems:'center', gap:'8px' }}>
          <span style={{ width:'28px', height:'28px', borderRadius:'50%', background:C.paper2, display:'inline-flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}><Clock size={14} color={C.gold}/></span>
          <span style={{ fontFamily:SANS, fontSize:'10.5px', lineHeight:1.35, color:C.ink }}><b style={{ fontWeight:600 }}>Home visit booked</b><br/><span style={{ color:C.mute }}>Today · 4:30 pm · Kharghar</span></span>
        </div>
        <div style={{ margin:'auto 12px 16px', padding:'11px', borderRadius:'10px', background:C.green, color:C.ink, textAlign:'center', fontFamily:SANS, fontSize:'11px', fontWeight:600 }}>
          Book a free home visit
        </div>
      </div>
    </div>
  );
}

function AppSoon({ spot }) {
  const { t } = useT();
  const notify = platform => {
    track('app_notify', { platform });
    openWA(`Hi Carat Money — please notify me when the Carat Money app launches on ${platform}.`, `app_${platform.toLowerCase()}`);
  };
  const chip = { display:'inline-flex', alignItems:'center', gap:'8px', padding:'10px 14px', borderRadius:'8px', background:C.plum, color:C.gold3, fontFamily:SANS, fontSize:'13px', fontWeight:600, boxShadow:'0 10px 24px rgba(43,20,80,.3)', border:'1px solid rgba(224,183,101,.25)', whiteSpace:'nowrap' };
  return (
    <section id="app" className="cm-sec" style={{ overflow:'hidden' }}>
      <div className="cm-wrap">
        <div className="app-grid">
          <div className="app-text rv">
            <h2 className="cm-h2" style={{ color:C.ink }}><Brand text={t('app_h')}/></h2>
            <p style={{ fontFamily:SANS, fontSize:'16px', color:C.mute, lineHeight:1.65, margin:'14px 0 0', maxWidth:'520px', marginLeft:'auto', marginRight:'auto' }} className="app-body">{t('app_body')}</p>
            <div className="app-btns">
              {['iOS', 'Android'].map(p => (
                <button key={p} type="button" onClick={() => notify(p)}
                  style={{ display:'flex', alignItems:'center', gap:'10px', padding:'12px 16px', background:C.plum, color:C.gold3, border:'1px solid rgba(224,183,101,.3)', borderRadius:'8px', cursor:'pointer', textAlign:'left' }}>
                  <Smartphone size={22} color={C.gold2} style={{ flexShrink:0 }}/>
                  <span>
                    <span style={{ display:'block', fontFamily:SANS, fontSize:'11px', color:'rgba(241,215,141,.6)' }}>{t('app_soon')}</span>
                    <span style={{ display:'block', fontFamily:SANS, fontSize:'16px', fontWeight:600 }}>{p}</span>
                  </span>
                </button>
              ))}
            </div>
            <div style={{ fontFamily:SANS, fontSize:'12px', color:C.mute, marginTop:'12px' }}>{t('app_hint')}</div>
          </div>
          <div className="rv" style={{ position:'relative', display:'flex', justifyContent:'center', padding:'24px 0', ...stagger(2) }}>
            <div aria-hidden="true" style={{ position:'absolute', left:'50%', top:'50%', width:'min(460px, 92vw)', aspectRatio:'1', transform:'translate(-50%,-50%)', borderRadius:'50%', background:'radial-gradient(circle, rgba(224,183,101,.32) 0%, rgba(224,183,101,0) 62%)' }}/>
            <div aria-hidden="true" style={{ position:'absolute', left:'50%', top:'50%', width:'min(420px, 84vw)', aspectRatio:'1', transform:'translate(-50%,-50%)', borderRadius:'50%', border:'2px dotted rgba(184,136,58,.35)' }}/>
            <div aria-hidden="true" style={{ position:'absolute', left:'calc(50% - min(210px, 42vw))', top:'38%', width:'14px', height:'14px', borderRadius:'50%', background:C.gold2 }}/>
            <div aria-hidden="true" style={{ position:'absolute', right:'calc(50% - min(200px, 40vw))', top:'22%', width:'10px', height:'10px', borderRadius:'50%', background:C.plum }}/>
            <PhoneMock spot={spot}/>
            <div className="hide-lt-lg" style={{ position:'absolute', left:'2%', top:'30%', zIndex:2, animation:'floatY 4s ease-in-out infinite' }}>
              <span style={chip}><Check size={15} color={C.green}/> {t('app_chip1')}</span>
            </div>
            <div className="hide-lt-lg" style={{ position:'absolute', right:'2%', bottom:'26%', zIndex:2, animation:'floatY 4s ease-in-out 1.5s infinite' }}>
              <span style={chip}><Check size={15} color={C.green}/> {t('app_chip2')}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── 10. Partner strip ───────────────────────────────────────────────────────
function PartnerStrip() {
  const { t } = useT();
  return (
    <div className="cm-wrap" style={{ paddingBottom:'48px' }}>
      <div className="rv" style={{ border:'1px solid rgba(184,136,58,.45)', borderRadius:'8px', padding:'18px 22px', display:'flex', alignItems:'center', justifyContent:'space-between', gap:'10px 24px', flexWrap:'wrap', background:'rgba(224,183,101,.06)' }}>
        <div style={{ fontFamily:SANS, fontSize:'14px', color:C.ink2, lineHeight:1.55 }}>{t('partner_text')}</div>
        <a href={PARTNER_URL} target="_blank" rel="noreferrer" onClick={() => track('partner_click')}
          style={{ fontFamily:SANS, fontSize:'14px', fontWeight:600, color:C.goldInk, textDecoration:'none', whiteSpace:'nowrap' }}>
          {t('partner_cta')}
        </a>
      </div>
    </div>
  );
}

// ─── 11. Footer ──────────────────────────────────────────────────────────────
function SiteFooter({ navigate }) {
  const { t, lang } = useT();
  const en = lang === 'en';
  const onPage = [['calculator', t('f_calc')], ['why', t('f_why')], ['reviews', t('f_reviews')], ['faqs', t('f_faqs')], ['visit', t('f_visit')]];
  const explore = [['/sell', t('f_sell')], ['/buy', t('f_buy')], ['/margin', t('f_margin')], ['/blog', t('f_blog')]];
  const H = ({ children }) => (
    <div style={{ fontFamily: en ? MONO : SANS, fontSize: en ? '11px' : '13px', letterSpacing: en ? '0.16em' : 0, textTransform: en ? 'uppercase' : 'none', color:C.gold2, marginBottom:'12px', fontWeight:500 }}>{children}</div>
  );
  const line = { display:'flex', alignItems:'flex-start', gap:'8px', fontFamily:SANS, fontSize:'14px', color:'rgba(241,215,141,.75)', lineHeight:1.5, marginBottom:'10px', textDecoration:'none' };
  return (
    <footer style={{ background:C.plum, borderTop:'1px solid rgba(224,183,101,.2)' }}>
      <div className="cm-wrap" style={{ paddingTop:'48px' }}>
        <div className="ft-grid rv">
          <div className="ft-span">
            <div style={{ display:'flex', alignItems:'center', gap:'10px' }}>
              <CaratMark size={40} color={C.gold2}/>
              <span style={{ fontFamily:SERIF, fontSize:'24px', fontWeight:350, color:C.gold3 }}>Carat <span style={{ fontStyle:'italic' }}>Money</span></span>
            </div>
            <div style={{ fontFamily:SANS, fontSize:'14px', color:'rgba(241,215,141,.6)', marginTop:'12px', lineHeight:1.5 }}>{t('hero_eyebrow')}</div>
            {SHOW_CERTIFICATIONS && (
              <div style={{ display:'flex', alignItems:'center', gap:'16px', marginTop:'18px', flexWrap:'wrap' }}>
                <img src="/badge-ibja.png" alt="IBJA" height="36" loading="lazy" style={{ height:'36px', width:'auto' }}/>
                <img src="/badge-iso-27001.png" alt="ISO 27001 certified" height="60" loading="lazy" style={{ height:'60px', width:'auto' }}/>
              </div>
            )}
            <div style={{ display:'flex', gap:'12px', marginTop:'20px' }}>
              {SOCIALS.map(({ href, label, path }) => (
                <a key={label} href={href} target="_blank" rel="noreferrer" aria-label={label}
                  style={{ width:'40px', height:'40px', borderRadius:'50%', background:'rgba(224,183,101,.1)', border:'1px solid rgba(224,183,101,.25)', display:'inline-flex', alignItems:'center', justifyContent:'center' }}>
                  <svg viewBox="0 0 24 24" width="17" height="17" fill={C.gold2} style={{ display:'block' }} aria-hidden="true"><path d={path}/></svg>
                </a>
              ))}
            </div>
          </div>
          <nav aria-label={t('f_onpage')}>
            <H>{t('f_onpage')}</H>
            {onPage.map(([id, label]) => <button key={id} type="button" className="ft-link" onClick={() => goSection(id, navigate)}>{label}</button>)}
          </nav>
          <nav aria-label={t('f_explore')}>
            <H>{t('f_explore')}</H>
            {explore.map(([to, label]) => <Link key={to} to={to} navigate={navigate} className="ft-link">{label}</Link>)}
            <a href={PARTNER_URL} target="_blank" rel="noreferrer" className="ft-link">{t('f_partner')}</a>
          </nav>
          <div className="ft-span">
            <H>{t('f_contact')}</H>
            <div style={line}><MapPin size={16} color={C.gold2} style={{ flexShrink:0, marginTop:'2px' }}/><address style={{ fontStyle:'normal' }}>{ADDRESS}</address></div>
            <div style={line}><Clock size={16} color={C.gold2} style={{ flexShrink:0, marginTop:'2px' }}/>{t('visit_hours')}</div>
            {CALL_NUMBERS.map(n => (
              <a key={n.tel} href={`tel:${n.tel}`} style={line}><Phone size={16} color={C.gold2} style={{ flexShrink:0, marginTop:'2px' }}/>+91 {n.label}</a>
            ))}
            <a href={`mailto:${EMAIL}`} style={line}><Mail size={16} color={C.gold2} style={{ flexShrink:0, marginTop:'2px' }}/>{EMAIL}</a>
            <a href={WA_LINK} target="_blank" rel="noreferrer" style={line}><WhatsAppGlyph size={16} color={C.gold2}/>{t('whatsapp')}</a>
          </div>
        </div>
        <div className="ft-pad" style={{ borderTop:'1px solid rgba(224,183,101,.15)', marginTop:'40px', paddingTop:'20px' }}>
          <div style={{ fontFamily:SANS, fontSize:'13px', color:'rgba(241,215,141,.8)', marginBottom:'10px' }}>© {new Date().getFullYear()} Carat Money. {t('f_rights')}</div>
          <p style={{ fontFamily:SANS, fontSize:'12px', lineHeight:1.65, color:'rgba(241,215,141,.5)', margin:0, maxWidth:'900px' }}>{t('f_legal')}</p>
        </div>
      </div>
    </footer>
  );
}

// ─── Floating WhatsApp button (phones only) ──────────────────────────────────
function FloatingWA() {
  const { t } = useT();
  return (
    <a href={WA_LINK} target="_blank" rel="noreferrer" data-loc="floating" aria-label={t('wa_float')} className="hide-d wa-float"
      style={{ position:'fixed', right:'16px', bottom:'calc(16px + env(safe-area-inset-bottom, 0px))', zIndex:90, width:'56px', height:'56px', borderRadius:'50%', background:C.green, display:'flex', alignItems:'center', justifyContent:'center', boxShadow:'0 6px 20px rgba(37,211,102,.4)' }}>
      <WhatsAppGlyph size={28} color={C.white}/>
    </a>
  );
}

// ─── Home Page ────────────────────────────────────────────────────────────────
function HomePage({ navigate, spot }) {
  const { lang } = useT();
  useRevealOnScroll([lang]);
  // Arriving at /#section (from another page or a shared link) → scroll there
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (!id) return;
    const tm = setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior:'smooth', block:'start' }), 80);
    return () => clearTimeout(tm);
  }, []);
  // Arriving at a sitelink path (/reviews, /live-gold-rate, /how-it-works, /home-visit) → once fonts
  // and layout have settled, smooth-scroll to the section below the fixed header. The URL stays as is.
  useEffect(() => {
    const id = SECTION_PATHS[normPath(window.location.pathname)];
    if (!id) return;
    try { window.history.scrollRestoration = 'manual'; } catch { /* ignore */ }
    let stop = false, tm;
    const halt = () => { stop = true; };
    const opts = { passive:true, once:true };
    ['wheel', 'touchstart', 'keydown'].forEach(ev => window.addEventListener(ev, halt, opts));
    const go = () => {
      if (stop) return;
      const el = document.getElementById(id); if (!el) return;
      const head = document.querySelector('header');
      const top = Math.max(0, Math.round(el.getBoundingClientRect().top + window.scrollY - (head ? head.offsetHeight : 0) - 12));
      if (Math.abs(top - window.scrollY) > 2) window.scrollTo({ top, behavior:'smooth' });
    };
    const fonts = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    fonts.then(() => requestAnimationFrame(() => requestAnimationFrame(() => {
      go();
      tm = setTimeout(go, 1100);   // correct once more if images above it changed the layout
    })));
    return () => { stop = true; clearTimeout(tm); ['wheel', 'touchstart', 'keydown'].forEach(ev => window.removeEventListener(ev, halt)); };
  }, []);

  return (
    <div style={{ minHeight:'100dvh', background:C.paper, fontFamily:SANS, color:C.ink }}>
      <TopBar spot={spot} navigate={navigate} showLang showRate={false}/>
      <main>
        <Hero navigate={navigate} spot={spot}/>
        <section className="cm-sec" style={{ paddingTop:'8px' }}>
          <div className="cm-wrap">
            <GetInTouch/>
          </div>
        </section>
        <NextSteps/>
        <TrustCompare/>
        <Process/>
        <Reviews/>
        <FAQSection/>
        <VisitUs/>
        <BlogTeaser navigate={navigate}/>
        <AppSoon spot={spot}/>
        <PartnerStrip/>
      </main>
      <SiteFooter navigate={navigate}/>
      <FloatingWA/>
      <BookingLayer spot={spot}/>
    </div>
  );
}

// ─── Sticky CTA bar + booking bottom sheet (homepage paths only) ──────────────────
// Auto prompt: once per session, AUTO_OPEN_SECONDS after the page content has rendered, a SMALL card
// rises in place of the bar (live rate + "Book free visit" + close). It never covers the page: per
// Google's guidance on intrusive dialogs, the full booking sheet opens only when the visitor taps.
// GLOW_AFTER_MS: when the button's gold trail starts (also counted from render).
const BOOKING_SHEET = { AUTO_OPEN_SECONDS: 5, GLOW_AFTER_MS: 3000 };
const SHEET_SEEN_KEY = 'cm_sheet_seen';   // set on any sheet open or form submit
const PEEK_KEY       = 'cm_peek_shown';   // rate card shown this session → it stays on later page loads
const ssGet = k => { try { return sessionStorage.getItem(k); } catch { return null; } };
const ssSet = (k, v) => { try { sessionStorage.setItem(k, v); } catch { /* storage blocked */ } };

// The bar renders with the page (visible from first paint); the sheet's content mounts only
// when it is first opened.
function BookingLayer({ spot }) {
  const { t } = useT();
  const [open, setOpen]       = useState(false);
  const [mounted, setMounted] = useState(false);   // sheet content renders on first open only
  const [peek, setPeek]       = useState(false);   // the small auto card
  const [glow, setGlow]       = useState(false);
  const trigger = useRef('tap');
  const bottomUi = useRef(null);

  const openSheet = useCallback(trig => {
    trigger.current = trig;
    ssSet(SHEET_SEEN_KEY, '1');
    setMounted(true); setOpen(true);   // the rate card stays; it returns when the sheet closes
    track('booking_sheet_open', { trigger: trig });
  }, []);
  // Rate card (not the sheet). Once shown it stays for the session — no close button (Dec 2026).
  // GA4: booking_sheet_open {trigger:'auto', view:'card'} fires once per session, when it first appears.
  const showPeek = useCallback(() => {
    ssSet(PEEK_KEY, '1');
    setPeek(true);
    track('booking_sheet_open', { trigger: 'auto', view: 'card' });
  }, []);
  // Tapping the rate scrolls to the live calculator
  const goCalc = useCallback(() => {
    track('sticky_rate_click', { location: 'sticky_bar' });
    goSection('calculator');
  }, []);
  // Gold trail on the "Book free visit" button, GLOW_AFTER_MS after the page has rendered; keeps going
  useEffect(() => { const tm = setTimeout(() => setGlow(true), BOOKING_SHEET.GLOW_AFTER_MS); return () => clearTimeout(tm); }, []);
  const closeSheet = useCallback(method => {
    setOpen(false);
    track('booking_sheet_dismiss', { trigger: trigger.current, method });
  }, []);

  // Lift the floating WhatsApp button above the bar while the bar is visible
  // (layout effect: applied before the first paint, so the button doesn't jump = no layout shift)
  useLayoutEffect(() => {
    document.body.classList.toggle('cm-bar-on', !open);
    const el = bottomUi.current;
    const setH = () => { if (el) document.documentElement.style.setProperty('--cm-bottom-ui', `${el.getBoundingClientRect().height}px`); };
    setH();
    const ro = el && window.ResizeObserver ? new ResizeObserver(setH) : null;
    if (ro) ro.observe(el);
    return () => { document.body.classList.remove('cm-bar-on'); if (ro) ro.disconnect(); };
  }, [open, peek]);

  // Auto-open: once per session after BOTH thresholds (time on page counts from navigation);
  // skipped while the booking form is on screen, a field is focused, the page is
  // scroll-locked (menu open) or the tab is in the background
  useEffect(() => {
    if (ssGet(PEEK_KEY)) { setPeek(true); return undefined; }   // already shown this session: keep it
    let done = false;
    const t0 = performance.now();   // this layer renders together with the page content
    function stop() { done = true; clearInterval(iv); }
    function check() {
      if (done) return;
      if (ssGet(PEEK_KEY)) { stop(); setPeek(true); return; }
      if ((performance.now() - t0) / 1000 < BOOKING_SHEET.AUTO_OPEN_SECONDS) return;
      if (document.visibilityState !== 'visible') return;
      if (document.body.style.overflow === 'hidden') return;
      const book = document.getElementById('book');
      if (book) { const r = book.getBoundingClientRect(); if (r.top < window.innerHeight && r.bottom > 0) return; }
      const a = document.activeElement;
      if (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) return;
      stop(); showPeek();
    }
    const iv = setInterval(check, 250);
    return stop;
  }, [showPeek]);

  const barVisible = !open;
  const r24 = spot && spot.display ? spot.display : null;
  const asOf = spot && spot.updatedAt ? String(fmtTime(spot.updatedAt)).toUpperCase() : null;
  return (
    <>
      <div ref={bottomUi} className={`sbar${peek ? ' sbar-peek' : ''}`} data-on={barVisible ? '' : undefined} aria-hidden={!barVisible} data-loc="sticky_bar"
        role={peek ? 'region' : undefined} aria-label={peek ? t('sb_btn') : undefined}>
        {peek && (
          <div className="pk-top">
            <span className="pk-k">{t('ty_rate')}{asOf && <span className="pk-t"> · {asOf}</span>}</span>
          </div>
        )}
        {peek && (
          <button type="button" className="pk-rate" onClick={goCalc} tabIndex={barVisible ? 0 : -1}
            aria-label={r24 ? `24K live rate ₹${fmt(r24, 0)} per gram. Open the gold calculator` : 'Open the gold calculator'}>
            <span className="bs-dot" aria-hidden="true"/>
            <span className="pk-v">{r24 ? <>₹{fmt(r24, 0)}<small>/g</small></> : <RateWait/>}</span>
            <ChevronRight size={16} className="pk-go" aria-hidden="true"/>
          </button>
        )}
        <span className="sbar-t">{t('sb_text')}</span>
        <button type="button" className={`sbar-b${glow ? ' glow' : ''}`} tabIndex={barVisible ? 0 : -1} onClick={() => openSheet(peek ? 'card' : 'tap')}>{t('sb_btn')}</button>
      </div>
      {mounted && <BookingSheet open={open} onClose={closeSheet} spot={spot}/>}
    </>
  );
}

function BookingSheet({ open, onClose, spot }) {
  const { t } = useT();
  const panel = useRef(null), closeBtn = useRef(null), returnTo = useRef(null), drag = useRef(null);
  // Live 24K rate: the same value as the header pill and hero (GST-inclusive display rate)
  const r24 = spot && spot.display ? spot.display : null;
  const asOf = spot && spot.updatedAt ? String(fmtTime(spot.updatedAt)).toUpperCase() : null;

  // While open: lock page scroll, move focus in, Esc to close, keep Tab inside; restore on close
  useEffect(() => {
    if (!open) return undefined;
    // hide the hero's gold-bar → rupee animation while the sheet is open (same as with the menu)
    document.documentElement.classList.add('cm-sheet-open');
    returnTo.current = document.activeElement;
    const html = document.documentElement, body = document.body;
    const prev = [html.style.overflow, body.style.overflow];
    html.style.overflow = 'hidden'; body.style.overflow = 'hidden';
    const raf = requestAnimationFrame(() => closeBtn.current && closeBtn.current.focus({ preventScroll:true }));
    const onKey = e => {
      if (e.key === 'Escape') { e.preventDefault(); onClose('esc'); return; }
      if (e.key !== 'Tab' || !panel.current) return;
      const f = [...panel.current.querySelectorAll('a[href], button:not([disabled]), input:not([tabindex="-1"])')].filter(el => el.offsetParent !== null);
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (!panel.current.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
      else if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      cancelAnimationFrame(raf);
      document.documentElement.classList.remove('cm-sheet-open');
      document.removeEventListener('keydown', onKey);
      html.style.overflow = prev[0]; body.style.overflow = prev[1];
      const el = returnTo.current;
      if (el && el.focus && document.body.contains(el)) el.focus({ preventScroll:true });
    };
  }, [open, onClose]);

  // Swipe down to dismiss (only from the top of the sheet's own scroll)
  const onTouchStart = e => { if (panel.current && panel.current.scrollTop <= 0) drag.current = { y: e.touches[0].clientY, dy: 0 }; };
  const onTouchMove = e => {
    if (!drag.current || !panel.current) return;
    const dy = Math.max(0, e.touches[0].clientY - drag.current.y);
    drag.current.dy = dy;
    panel.current.style.transition = 'none';
    panel.current.style.transform = `translateY(${dy}px)`;
  };
  const onTouchEnd = () => {
    if (!drag.current || !panel.current) return;
    const { dy } = drag.current; drag.current = null;
    panel.current.style.transition = ''; panel.current.style.transform = '';
    if (dy > 90) onClose('swipe');
  };

  const points = [
    [Microscope, t('bs_p2')],
    [Wallet, t('bs_p3')],
    [MapPin, t('bs_p4')],
  ];
  return (
    <div className="bs" data-open={open ? '' : undefined} aria-hidden={!open}>
      <div className="bs-backdrop" onClick={() => onClose('backdrop')}/>
      <div className="bs-panel" ref={panel} role="dialog" aria-modal="true" aria-labelledby="bs-title" data-loc="booking_sheet"
        onTouchStart={onTouchStart} onTouchMove={onTouchMove} onTouchEnd={onTouchEnd} onTouchCancel={onTouchEnd}>
        <div className="bs-grab" aria-hidden="true"/>
        <div className="bs-head">
          <h2 id="bs-title" className="bs-title">{t('git_title')}</h2>
          <button type="button" ref={closeBtn} className="bs-x" aria-label={t('bs_close')} onClick={() => onClose('close')}><X size={20}/></button>
        </div>
        <div className="bs-rate">
          <div className="bs-rate-k">{t('ty_rate')}</div>
          <div className="bs-rate-row">
            <span className="bs-dot" aria-hidden="true"/>
            <span className="bs-rate-v">{r24 ? <>₹{fmt(r24, 0)}<small>/g</small></> : <RateWait/>}</span>
            <span className="bs-rate-t">{asOf ? asOf : spot && spot.error ? t('rate_unavailable') : t('rate_fetching')}</span>
          </div>
        </div>
        <ul className="bs-points">
          {points.map(([I, txt], i) => <li key={i}><I size={18} color={C.gold2} strokeWidth={1.9}/><span>{txt}</span></li>)}
        </ul>
        <GetInTouch inSheet/>
        <div className="bs-row">
          <a href={WA_LINK} target="_blank" rel="noreferrer" className="bs-btn bs-wa"><WhatsAppGlyph size={18} color={C.ink}/> WhatsApp</a>
          <a href="tel:+918169874545" className="bs-btn bs-call"><Phone size={17}/> {t('call')}</a>
        </div>
      </div>
    </div>
  );
}


// ═════════════════════════════════════════════════════════════════════════════
//  OTHER PAGES (logic unchanged — only bug fixes)
// ═════════════════════════════════════════════════════════════════════════════

// ─── Articles Data ────────────────────────────────────────────────────────────
// Swap body + meta for CMS API response later — structure stays identical.
// src/articles.json is shared with vite.config.js, which writes each article's full text into its
// static HTML (/blog/<slug>) so crawlers see the content before JavaScript runs.
// Dates: datePublished = original publish date (never changes); dateModified = the day the
// article's content was last edited. ALWAYS set dateModified to today when editing an article.
// Only "Updated <dateModified>" is shown on the site; both dates go into the Article JSON-LD.
const ARTICLES = ARTICLES_DATA;

const MONTH_ABBR = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
// '2026-11-30' → '30 Nov 2026'
const fmtArticleDate = iso => { const [y, m, d] = String(iso).split('-'); return `${+d} ${MONTH_ABBR[+m - 1]} ${y}`; };

// Article JSON-LD (same shape as the prerendered HTML writes in vite.config.js)
const articleSchema = a => ({
  '@context': 'https://schema.org', '@type': 'Article',
  headline: a.title, description: a.excerpt,
  datePublished: a.datePublished, dateModified: a.dateModified,
  author: { '@type': 'Organization', name: 'Carat Money', url: 'https://carat.money' },
  publisher: { '@type': 'Organization', name: 'Carat Money', logo: { '@type': 'ImageObject', url: 'https://carat.money/logo.png' } },
  image: 'https://carat.money/logo.png',
  mainEntityOfPage: `https://carat.money/blog/${a.slug}`,
});

// newest first by original publish date (same order as before); ties keep articles.json order reversed
const ARTICLES_SORTED = [...ARTICLES].sort((a, b) => b.datePublished.localeCompare(a.datePublished) || (ARTICLES.indexOf(b) - ARTICLES.indexOf(a)));

// ─── Blog Back Button ─────────────────────────────────────────────────────────
function BlogBackBtn({ navigate }) {
  return (
    <Link to="/blog" navigate={navigate} style={{ display:'inline-flex', alignItems:'center', gap:'6px', color:C.gold, fontFamily:MONO, fontSize:'12px', fontWeight:500, padding:'18px 0 8px', letterSpacing:'0.1em', textTransform:'uppercase' }}>
      <ArrowLeft size={14} strokeWidth={2}/> Blog
    </Link>
  );
}

// ─── Blog Index Page (3-column grid, newest first) ────────────────────────────
function BlogIndexPage({ navigate, spot }) {
  useRevealOnScroll();
  return (
    <div style={{ minHeight:'100dvh', background:C.paper, fontFamily:SANS, color:C.ink }}>
      <TopBar spot={spot} navigate={navigate}/>
      <div style={{ height:'56px' }}/>
      <div className="cm-wrap" style={{ paddingBottom:'64px' }}>
        <BackBtn navigate={navigate}/>
        <div style={{ textAlign:'center', margin:'12px auto 36px', maxWidth:'720px' }}>
          <div style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:'10px', marginBottom:'14px' }}>
            <div style={{ height:'1px', width:'48px', background:C.gold, opacity:0.35 }}/>
            <div style={{ fontFamily:MONO, fontSize:'9px', letterSpacing:'0.2em', color:C.gold, textTransform:'uppercase' }}>· GOLD INSIGHTS ·</div>
            <div style={{ height:'1px', width:'48px', background:C.gold, opacity:0.35 }}/>
          </div>
          <h1 style={{ fontFamily:SERIF, fontSize:'clamp(30px, 4.5vw, 44px)', fontWeight:350, lineHeight:1.1, letterSpacing:'-0.02em', margin:0, color:C.ink }}>
            Everything you need to know<br/>before you sell your <span style={{ fontStyle:'italic', color:C.plum }}>gold</span>
          </h1>
        </div>
        <div className="blog-grid">
          {ARTICLES_SORTED.map((a, i) => <BlogCard key={a.slug} a={a} i={i % 3} navigate={navigate} clamp={3}/>)}
        </div>
      </div>
    </div>
  );
}

// ─── Blog Article Page ────────────────────────────────────────────────────────
function BlogArticlePage({ navigate, slug }) {
  const article = ARTICLES.find(a => a.slug === slug);

  useEffect(() => {
    if (!article) return;
    document.title = `${article.title} | Carat Money`;
    setCanonical(`https://carat.money/blog/${article.slug}`);
    const em = (sel, attr, val, content) => {
      let el = document.querySelector(sel);
      if (!el) { el = document.createElement('meta'); el.setAttribute(attr, val); document.head.appendChild(el); }
      el.setAttribute('content', content);
    };
    em('meta[name="description"]',        'name',     'description',    article.excerpt);
    em('meta[property="og:title"]',       'property', 'og:title',       `${article.title} | Carat Money`);
    em('meta[property="og:description"]', 'property', 'og:description', article.excerpt);
    em('meta[property="og:url"]',         'property', 'og:url',         `https://carat.money/blog/${article.slug}`);
    em('meta[property="og:type"]',        'property', 'og:type',        'article');
    // Article JSON-LD: update the prerendered one (same id) or add it; removed when leaving the page
    let ld = document.getElementById('cm-article-schema');
    if (!ld) { ld = document.createElement('script'); ld.type = 'application/ld+json'; ld.id = 'cm-article-schema'; document.head.appendChild(ld); }
    ld.textContent = JSON.stringify(articleSchema(article));
    return () => { document.getElementById('cm-article-schema')?.remove(); };
  }, [article]);

  if (!article) {
    return (
      <div style={{ minHeight:'100dvh', background:C.paper, fontFamily:SANS, color:C.ink, display:'flex', alignItems:'center', justifyContent:'center' }}>
        <div style={{ textAlign:'center', padding:'40px 18px' }}>
          <div style={{ fontFamily:SERIF, fontSize:'48px', fontWeight:350, color:C.gold2, marginBottom:'16px' }}>404</div>
          <div style={{ fontFamily:SERIF, fontSize:'22px', color:C.ink, marginBottom:'24px' }}>Article not found</div>
          <button onClick={() => navigate('/blog')} style={{ fontFamily:MONO, fontSize:'12px', color:C.gold, background:'none', border:`1px solid ${C.gold}`, borderRadius:'4px', padding:'10px 18px', cursor:'pointer', letterSpacing:'0.1em' }}>← BACK TO BLOG</button>
        </div>
      </div>
    );
  }

  const MidNudge = () => (
    <div onClick={() => navigate('/margin')} style={{ margin:'28px 0', padding:'18px 20px', background:`rgba(184,136,58,.08)`, border:`1px solid rgba(184,136,58,.2)`, borderRadius:'6px', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'space-between', gap:'12px' }}>
      <div>
        <div style={{ fontFamily:MONO, fontSize:'9px', fontWeight:500, letterSpacing:'0.16em', color:C.gold, marginBottom:'5px' }}>FREE TOOL</div>
        <div style={{ fontFamily:SERIF, fontSize:'16px', fontWeight:350, color:C.ink, lineHeight:1.3 }}>Already got a quote? Check your buyer's margin in 30 seconds →</div>
      </div>
    </div>
  );

  const renderBody = () => article.body.map((block, i) => {
    if (block.type === 'h2') return (
      <h2 key={i} style={{ fontFamily:SERIF, fontSize:'22px', fontWeight:350, lineHeight:1.2, letterSpacing:'-0.02em', margin:'28px 0 12px', color:C.ink }}>{block.text}</h2>
    );
    if (block.type === 'p') return (
      <p key={i} style={{ fontSize:'16px', color:C.ink2, lineHeight:1.75, margin:'0 0 18px', fontFamily:SANS, fontWeight:400 }}>{block.text}</p>
    );
    if (block.type === 'nudge' && article.midArticleNudge) return <MidNudge key={i}/>;
    return null;
  });

  return (
    <div style={{ minHeight:'100dvh', background:C.paper, fontFamily:SANS, color:C.ink }}>
      <div style={{ maxWidth:'520px', margin:'0 auto', padding:'0 18px 48px' }}>
        <BlogBackBtn navigate={navigate}/>
        <PageHeader/>

        <div style={{ marginBottom:'28px' }}>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'14px' }}>
            <div style={{ fontFamily:MONO, fontSize:'9px', fontWeight:500, letterSpacing:'0.16em', color:C.gold, textTransform:'uppercase' }}>{article.category}</div>
            <div style={{ fontFamily:MONO, fontSize:'9px', color:C.mute, letterSpacing:'0.08em' }}>{article.readTime}</div>
          </div>
          <h1 style={{ fontFamily:SERIF, fontSize:'34px', fontWeight:350, lineHeight:1.08, letterSpacing:'-0.02em', margin:'0 0 14px', color:C.ink }}>{article.title}</h1>
          <div style={{ fontFamily:MONO, fontSize:'10px', color:C.mute, letterSpacing:'0.06em', paddingBottom:'20px', borderBottom:`1px solid rgba(26,20,38,.08)` }}>
            Carat Money · Updated {fmtArticleDate(article.dateModified)}
          </div>
        </div>

        <div style={{ marginBottom:'36px' }}>{renderBody()}</div>

        {/* Bottom CTAs */}
        <div style={{ borderTop:`1px solid rgba(26,20,38,.08)`, paddingTop:'28px', marginBottom:'24px' }}>
          <div style={{ fontFamily:MONO, fontSize:'9px', fontWeight:500, letterSpacing:'0.16em', color:C.mute, marginBottom:'14px', textAlign:'center' }}>
            {article.primaryCTA === 'sell' ? 'READY TO SELL?' : 'READY TO CHECK YOUR BUYER?'}
          </div>
          {article.primaryCTA === 'whatsapp' ? (
            <>
              <button onClick={() => openWABiz("Hi Carat Money — I'd like to get an offer for my gold.", 'blog')} style={{ width:'100%', padding:'15px 20px', background:C.gold2, color:C.plum, border:'none', borderRadius:'4px', fontSize:'15px', fontWeight:600, fontFamily:SANS, display:'flex', alignItems:'center', justifyContent:'center', gap:'8px', cursor:'pointer', marginBottom:'10px', letterSpacing:'0.01em' }}>
                <MessageCircle size={16}/> Get an offer on WhatsApp
              </button>
              <button onClick={() => navigate('/margin')} style={{ width:'100%', padding:'14px 20px', background:'transparent', color:C.gold, border:`1.5px solid ${C.gold}`, borderRadius:'4px', fontSize:'15px', fontWeight:600, fontFamily:SANS, display:'flex', alignItems:'center', justifyContent:'center', gap:'8px', cursor:'pointer', letterSpacing:'0.01em' }}>
                <TrendingDown size={16}/> Check your buyer's margin now
              </button>
            </>
          ) : article.primaryCTA === 'margin' ? (
            <>
              <button onClick={() => navigate('/margin')} style={{ width:'100%', padding:'15px 20px', background:C.gold2, color:C.plum, border:'none', borderRadius:'4px', fontSize:'15px', fontWeight:600, fontFamily:SANS, display:'flex', alignItems:'center', justifyContent:'center', gap:'8px', cursor:'pointer', marginBottom:'10px', letterSpacing:'0.01em' }}>
                <TrendingDown size={16}/> Check your buyer's margin now
              </button>
              <button onClick={() => openWABiz("Hi Carat Money — I'd like to get a quote for my gold.", 'blog')} style={{ width:'100%', padding:'14px 20px', background:'transparent', color:C.green, border:`1.5px solid ${C.green}`, borderRadius:'999px', fontSize:'15px', fontWeight:600, fontFamily:SANS, display:'flex', alignItems:'center', justifyContent:'center', gap:'8px', cursor:'pointer', letterSpacing:'0.01em' }}>
                <MessageCircle size={16}/> Get a better offer on WhatsApp
              </button>
            </>
          ) : (
            <>
              <button onClick={() => navigate('/sell')} style={{ width:'100%', padding:'15px 20px', background:C.gold2, color:C.plum, border:'none', borderRadius:'4px', fontSize:'15px', fontWeight:600, fontFamily:SANS, display:'flex', alignItems:'center', justifyContent:'center', gap:'8px', cursor:'pointer', marginBottom:'10px', letterSpacing:'0.01em' }}>
                <MessageCircle size={16}/> Get your best price from Carat Money
              </button>
              <button onClick={() => openWABiz("Hi Carat Money — I'd like to get a quote for my gold.", 'blog')} style={{ width:'100%', padding:'14px 20px', background:'transparent', color:C.green, border:`1.5px solid ${C.green}`, borderRadius:'999px', fontSize:'15px', fontWeight:600, fontFamily:SANS, display:'flex', alignItems:'center', justifyContent:'center', gap:'8px', cursor:'pointer', letterSpacing:'0.01em' }}>
                <MessageCircle size={16}/> Get a better offer on WhatsApp
              </button>
            </>
          )}
        </div>

        <div style={{ marginBottom:'16px' }}><SoftCard source="blog_article"/></div>
        {/* Article share */}
        <div style={{ background:C.plum, borderRadius:'8px', padding:'20px', border:`1px solid rgba(224,183,101,.2)`, textAlign:'center' }}>
          <div style={{ fontFamily:SERIF, fontSize:'18px', fontWeight:350, color:C.gold3, marginBottom:'6px', letterSpacing:'-0.02em' }}>Found this useful?</div>
          <div style={{ fontSize:'13px', color:`rgba(241,215,141,.6)`, marginBottom:'16px', lineHeight:1.55 }}>Share with someone selling gold soon.</div>
          <div style={{ display:'flex', gap:'10px' }}>
            <button onClick={() => window.open(`https://wa.me/?text=${encodeURIComponent(`${article.title} — worth reading before you sell your gold:\nhttps://carat.money/blog/${article.slug}`)}`, '_blank')} style={{ flex:1, padding:'12px', background:C.green, color:C.white, border:'none', borderRadius:'999px', fontSize:'13px', fontWeight:600, fontFamily:SANS, display:'inline-flex', alignItems:'center', justifyContent:'center', gap:'6px', cursor:'pointer' }}>
              <MessageCircle size={14}/> WhatsApp
            </button>
            <button onClick={async () => { await copyToClipboard(`https://carat.money/blog/${article.slug}`); }} style={{ flex:1, padding:'12px', background:'transparent', color:C.gold2, border:`1px solid rgba(224,183,101,.4)`, borderRadius:'4px', fontSize:'13px', fontWeight:600, fontFamily:SANS, display:'inline-flex', alignItems:'center', justifyContent:'center', gap:'6px', cursor:'pointer' }}>
              <Copy size={14}/> Copy link
            </button>
          </div>
        </div>

        {/* Related articles: real <a href> links (crawlable), opened in-app via Link */}
        <RelatedArticles slugs={article.related} navigate={navigate}/>
      </div>
    </div>
  );
}

function RelatedArticles({ slugs, navigate, label = 'Related articles' }) {
  const list = (slugs || []).map(s => ARTICLES.find(a => a.slug === s)).filter(Boolean);
  if (!list.length) return null;
  return (
    <nav aria-label={label} style={{ marginTop:'28px', borderTop:'1px solid rgba(26,20,38,.08)', paddingTop:'22px' }}>
      <div style={{ fontFamily:MONO, fontSize:'9px', fontWeight:500, letterSpacing:'0.16em', color:C.mute, marginBottom:'12px', textTransform:'uppercase' }}>{label}</div>
      {list.map(a => (
        <Link key={a.slug} to={`/blog/${a.slug}`} navigate={navigate}
          style={{ display:'flex', alignItems:'center', justifyContent:'space-between', gap:'12px', padding:'14px 0', borderBottom:'1px solid rgba(26,20,38,.06)' }}>
          <span style={{ fontFamily:SERIF, fontSize:'17px', fontWeight:350, lineHeight:1.3, letterSpacing:'-0.01em', color:C.ink }}>{a.title}</span>
          <ArrowRight size={16} color={C.gold} style={{ flexShrink:0 }}/>
        </Link>
      ))}
    </nav>
  );
}

// ─── Sell Page ────────────────────────────────────────────────────────────────
function SellPage({ navigate, spot }) {
  const [name, setName]     = useState('');
  const [mobile, setMobile] = useState('');
  const [weight, setWeight] = useState('');
  const [city, setCity]     = useState('');
  const setMobileG  = v => setMobile(v.replace(/\D/g,'').slice(0,10));
  const mobileValid = mobile.length === 10 && /^[6-9]/.test(mobile);
  const canSubmit   = mobileValid && name.trim().length >= 2 && parseNum(weight) > 0;
  const onSubmit = () => {
    if (!canSubmit) return;
    const lines = ["Hi Carat Money — I'd like to sell my gold.",'',`Name: ${name.trim()}`,`Phone: +91${mobile}`,`Approx. weight: ${weight}g`];
    if (city.trim()) lines.push(`City: ${city.trim()}`);
    lines.push('','Please send me a quote.');
    openWABiz(lines.join('\n'), 'sell_page');
  };
  return (
    <div style={{ minHeight:'100dvh', background:C.paper, fontFamily:SANS, color:C.ink }}>
      <TopBar spot={spot} navigate={navigate}/>
      <div style={{ height:'56px' }}/>
      <div style={{ maxWidth:'520px', margin:'0 auto', padding:'0 18px 48px' }}>
        <BackBtn navigate={navigate}/>
        <PageHeader/>
        <div style={{ textAlign:'center', padding:'12px 0 24px' }}>
          <h1 style={{ fontFamily:SERIF, fontSize:'32px', fontWeight:350, lineHeight:1.1, letterSpacing:'-0.02em', margin:'0 0 8px', color:C.ink }}>
            Sell your gold to <span style={{ fontStyle:'italic', color:C.plum }}>Carat Money</span>
          </h1>
          <p style={{ fontSize:'15px', color:C.mute, lineHeight:1.55, margin:0 }}>Share your details and we'll reach out on WhatsApp.</p>
        </div>
        <Card style={{ marginBottom:'14px' }}>
          <Eyebrow>Your Details</Eyebrow>
          <div style={{ marginBottom:'18px' }}>
            <label style={LBL}>Full name</label>
            <input type="text" placeholder="e.g. Priya S" value={name} onChange={e=>setName(e.target.value)} style={INP}/>
          </div>
          <div style={{ marginBottom:'18px' }}>
            <label style={LBL}>Mobile number</label>
            <div style={{ display:'flex', alignItems:'center', background:C.white, borderRadius:'4px', border:`1.5px solid rgba(26,20,38,.18)`, overflow:'hidden' }}>
              <span style={{ padding:'13px 12px 13px 14px', fontSize:'16px', color:C.mute, fontWeight:500, borderRight:`1px solid rgba(26,20,38,.12)`, flexShrink:0, fontFamily:SANS }}>+91</span>
              <input type="tel" inputMode="numeric" placeholder="10-digit number" value={mobile} onChange={e=>setMobileG(e.target.value)} style={{ ...INP, border:'none', borderRadius:0, flex:1, minWidth:0 }}/>
            </div>
          </div>
          <div style={{ marginBottom:'18px' }}>
            <label style={LBL}>Approx. gross weight</label>
            <div style={{ position:'relative' }}>
              <input type="number" inputMode="decimal" placeholder="e.g. 25" value={weight} onChange={e=>setWeight(e.target.value)} style={{ ...INP, paddingRight:'58px' }}/>
              <span style={{ position:'absolute', right:'14px', top:'50%', transform:'translateY(-50%)', color:C.mute, fontSize:'13px', fontWeight:500, pointerEvents:'none', fontFamily:MONO }}>grams</span>
            </div>
          </div>
          <div>
            <label style={LBL}>City <span style={{ color:C.mute, fontWeight:400, fontSize:'13px' }}>(optional)</span></label>
            <input type="text" placeholder="e.g. Bangalore" value={city} onChange={e=>setCity(e.target.value)} style={INP}/>
          </div>
        </Card>
        <Card dark style={{ marginBottom:'14px' }}>
          <div style={{ fontFamily:SERIF, fontSize:'22px', fontWeight:350, color:C.gold3, letterSpacing:'-0.02em', marginBottom:'18px' }}>Get your WhatsApp quote</div>
          <BtnWhatsApp onClick={onSubmit} disabled={!canSubmit}>
            <MessageCircle size={18}/> Send details on WhatsApp
          </BtnWhatsApp>
          <div style={{ fontSize:'12px', color:`rgba(241,215,141,.4)`, marginTop:'12px', textAlign:'center', lineHeight:1.5, fontFamily:MONO, letterSpacing:'0.04em' }}>
            By submitting, you agree to be contacted about your gold sale.
          </div>
        </Card>
        <div style={{ fontFamily:SERIF, fontSize:'13px', color:C.mute, textAlign:'center', lineHeight:1.7, fontStyle:'italic' }}>
          We'll reach out within a few hours to schedule a visit.
        </div>
      </div>
    </div>
  );
}

// ─── Open Box Modal ───────────────────────────────────────────────────────────
function OpenBoxModal({ onClose }) {
  const Step = ({ icon, title, desc }) => (
    <div style={{ display:'flex', gap:'14px', alignItems:'flex-start', marginBottom:'22px' }}>
      <div style={{ width:'48px', height:'48px', borderRadius:'6px', background:C.paper2, border:`1px solid rgba(184,136,58,.2)`, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0, color:C.gold }}>{icon}</div>
      <div>
        <div style={{ fontFamily:SANS, fontSize:'16px', fontWeight:600, color:C.ink, marginBottom:'4px' }}>{title}</div>
        <div style={{ fontSize:'14px', color:C.mute, lineHeight:1.55 }}>{desc}</div>
      </div>
    </div>
  );
  return (
    <div onClick={onClose} style={{ position:'fixed', inset:0, zIndex:200, background:'rgba(22,18,31,.6)', backdropFilter:'blur(4px)', WebkitBackdropFilter:'blur(4px)', display:'flex', alignItems:'flex-end', justifyContent:'center', animation:'fadeIn .25s ease' }}>
      <div onClick={e=>e.stopPropagation()} style={{ background:C.paper, borderRadius:'10px 10px 0 0', width:'100%', maxWidth:'520px', maxHeight:'92vh', overflowY:'auto', padding:'28px 24px 32px', animation:'slideUp .3s ease' }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:'10px', gap:'12px' }}>
          <h2 style={{ fontFamily:SERIF, fontSize:'26px', fontWeight:350, margin:0, lineHeight:1.15, color:C.ink, letterSpacing:'-0.02em' }}>How Open Box Delivery Works</h2>
          <button onClick={onClose} style={{ background:C.paper2, border:'none', borderRadius:'50%', width:'34px', height:'34px', display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', color:C.mute, flexShrink:0 }}><X size={16}/></button>
        </div>
        <p style={{ fontSize:'14px', color:C.mute, lineHeight:1.55, marginTop:0, marginBottom:'26px' }}>
          We'll open the package at your doorstep so you can check the product before accepting it.
        </p>
        <Step icon={<KeyRound size={22} strokeWidth={2}/>}    title="Share OTP to start"     desc="Give the start OTP to the delivery partner to begin verification."/>
        <Step icon={<Search size={22} strokeWidth={2}/>}      title="Check the product"      desc="Make sure the product and packaging look right and in good condition."/>
        <Step icon={<ShieldCheck size={22} strokeWidth={2}/>} title="Confirm with final OTP" desc="Share the final OTP only if everything's fine. If not, hand it back to the delivery partner."/>
        <div style={{ padding:'14px 16px', background:`rgba(184,136,58,.1)`, borderRadius:'6px', display:'flex', gap:'10px', alignItems:'flex-start', border:`1px solid rgba(184,136,58,.2)` }}>
          <AlertCircle size={18} color={C.gold} style={{ flexShrink:0, marginTop:'2px' }}/>
          <div style={{ fontSize:'13px', color:C.ink2, lineHeight:1.5, fontWeight:500 }}>
            Open box delivery orders are checked during delivery, so once they are accepted, they can't be returned.
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Buy Page ─────────────────────────────────────────────────────────────────
function BuyPage({ navigate }) {
  const [qty, setQty]                 = useState({'0.1':0,'0.5':0,'1':0});
  const [name, setName]               = useState('');
  const [mobile, setMobile]           = useState('');
  const [pincode, setPincode]         = useState('');
  const [address, setAddress]         = useState('');
  const [showOpenBox, setShowOpenBox] = useState(false);

  const prices = { '0.1':Math.round(BUY_RATE_24K*0.1), '0.5':Math.round(BUY_RATE_24K*0.5), '1':Math.round(BUY_RATE_24K) };
  const totalCoins  = qty['0.1']+qty['0.5']+qty['1'];
  const totalAmount = qty['0.1']*prices['0.1']+qty['0.5']*prices['0.5']+qty['1']*prices['1'];
  const setQ        = (size, delta) => setQty(prev => ({...prev,[size]:Math.max(0,Math.min(99,prev[size]+delta))}));
  const setMobileG  = v => setMobile(v.replace(/\D/g,'').slice(0,10));
  const setPincodeG = v => setPincode(v.replace(/\D/g,'').slice(0,6));
  const mobileValid = mobile.length===10 && /^[6-9]/.test(mobile);
  const canSubmit   = mobileValid && pincode.length===6 && name.trim().length>=2 && address.trim().length>=8 && totalCoins>0;

  const onSubmit = () => {
    if (!canSubmit) return;
    const lines = ['Hi Carat Money — I want to buy gold coins.',''];
    if (qty['1']>0)   lines.push(`${qty['1']} × 1g coin · ₹${fmt(qty['1']*prices['1'],0)}`);
    if (qty['0.5']>0) lines.push(`${qty['0.5']} × 0.5g coin · ₹${fmt(qty['0.5']*prices['0.5'],0)}`);
    if (qty['0.1']>0) lines.push(`${qty['0.1']} × 0.1g coin · ₹${fmt(qty['0.1']*prices['0.1'],0)}`);
    lines.push('',`Total: ₹${fmt(totalAmount,0)} (${totalCoins} coins)`,'');
    lines.push(`Name: ${name.trim()}`,`Phone: +91${mobile}`,`Pincode: ${pincode}`,`Address: ${address.trim()}`,'','Please confirm availability and delivery.');
    openWABiz(lines.join('\n'), 'buy_coins');
  };

  const StepperRow = ({ size, label }) => {
    const count = qty[size], sub = count*prices[size];
    return (
      <div style={{ display:'flex', alignItems:'center', gap:'12px', padding:'14px 0', borderTop:`1px solid rgba(26,20,38,.08)` }}>
        <div style={{ flex:1, minWidth:0 }}>
          <div style={{ fontSize:'16px', fontWeight:600, color:C.ink, marginBottom:'2px' }}>{label}</div>
          <div style={{ fontFamily:MONO, fontSize:'12px', color:C.mute }}>₹{fmt(prices[size],0)} each · incl. GST</div>
        </div>
        <div style={{ display:'flex', alignItems:'center', gap:'12px', flexShrink:0 }}>
          <button onClick={()=>setQ(size,-1)} disabled={count===0} style={{ width:'36px', height:'36px', borderRadius:'4px', background:count===0?C.paper2:C.paper, border:`1.5px solid rgba(26,20,38,.15)`, color:count===0?C.mute:C.plum, display:'flex', alignItems:'center', justifyContent:'center', cursor:count===0?'not-allowed':'pointer', opacity:count===0?.4:1 }}>
            <Minus size={16} strokeWidth={2.5}/>
          </button>
          <span style={{ fontFamily:SERIF, fontSize:'22px', fontWeight:350, color:C.ink, minWidth:'24px', textAlign:'center' }}>{count}</span>
          <button onClick={()=>setQ(size,+1)} style={{ width:'36px', height:'36px', borderRadius:'4px', background:C.paper, border:`1.5px solid rgba(26,20,38,.15)`, color:C.plum, display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer' }}>
            <Plus size={16} strokeWidth={2.5}/>
          </button>
        </div>
        <div style={{ fontFamily:SERIF, fontSize:'16px', fontWeight:350, color:sub>0?C.ink:C.paper2, minWidth:'80px', textAlign:'right' }}>
          {sub>0?`₹${fmt(sub,0)}`:'—'}
        </div>
      </div>
    );
  };

  return (
    <div style={{ minHeight:'100dvh', background:C.paper, fontFamily:SANS, color:C.ink }}>
      <div style={{ maxWidth:'520px', margin:'0 auto', padding:'0 18px 48px' }}>
        <BackBtn navigate={navigate}/>
        <PageHeader/>
        <div style={{ textAlign:'center', padding:'12px 0 24px' }}>
          <h1 style={{ fontFamily:SERIF, fontSize:'32px', fontWeight:350, lineHeight:1.1, letterSpacing:'-0.02em', margin:'0 0 8px' }}>
            Buy <span style={{ fontStyle:'italic', color:C.plum }}>24K</span> gold coins
          </h1>
          <p style={{ fontSize:'15px', color:C.mute, lineHeight:1.55, margin:0 }}>BIS-hallmarked · 999.9 purity · 48-hr open-box return</p>
        </div>
        <Card style={{ marginBottom:'14px' }}>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'baseline', marginBottom:'6px' }}>
            <Eyebrow>Today's Coin Prices</Eyebrow>
            <div style={{ fontFamily:MONO, fontSize:'10px', color:C.mute, letterSpacing:'0.06em' }}>Updated {BUY_RATE_DATE}</div>
          </div>
          <StepperRow size="0.1" label="0.1g coin"/>
          <StepperRow size="0.5" label="0.5g coin"/>
          <StepperRow size="1"   label="1g coin"/>
          {totalCoins>0 ? (
            <div style={{ marginTop:'16px', padding:'16px', background:C.plum, borderRadius:'6px', border:`1px solid rgba(224,183,101,.2)` }}>
              <Eyebrow light>Order Total</Eyebrow>
              <div style={{ display:'flex', alignItems:'baseline', gap:'8px', marginBottom:'8px' }}>
                <span style={{ fontFamily:SERIF, fontSize:'32px', fontWeight:350, color:C.gold3, letterSpacing:'-0.02em', lineHeight:1 }}>₹{fmt(totalAmount,0)}</span>
                <span style={{ fontFamily:MONO, fontSize:'12px', color:`rgba(241,215,141,.5)` }}>· {totalCoins} {totalCoins===1?'coin':'coins'}</span>
              </div>
              <div style={{ fontFamily:SANS, fontSize:'13px', color:`rgba(241,215,141,.6)`, lineHeight:1.7 }}>
                {qty['1']>0&&<>{qty['1']} × 1g (₹{fmt(qty['1']*prices['1'],0)})</>}
                {qty['1']>0&&(qty['0.5']>0||qty['0.1']>0)&&' + '}
                {qty['0.5']>0&&<>{qty['0.5']} × 0.5g (₹{fmt(qty['0.5']*prices['0.5'],0)})</>}
                {qty['0.5']>0&&qty['0.1']>0&&' + '}
                {qty['0.1']>0&&<>{qty['0.1']} × 0.1g (₹{fmt(qty['0.1']*prices['0.1'],0)})</>}
              </div>
            </div>
          ) : (
            <div style={{ marginTop:'16px', padding:'14px', background:C.paper2, borderRadius:'6px', fontFamily:MONO, fontSize:'12px', color:C.mute, textAlign:'center', letterSpacing:'0.06em' }}>
              Tap + to add coins to your order
            </div>
          )}
          <div style={{ marginTop:'14px', padding:'14px', background:`rgba(184,136,58,.08)`, borderRadius:'6px', fontFamily:SANS, fontSize:'13px', color:C.mute, lineHeight:1.6, textAlign:'center', border:`1px solid rgba(184,136,58,.15)` }}>
            Need a custom coin?{' '}
            <a href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent("Hi Carat Money — I'm interested in a custom gold coin.")}`} target="_blank" rel="noreferrer" style={{ color:C.gold, fontWeight:600, textDecoration:'none' }}>WhatsApp us</a>
            {' '}to discuss specific weights or designs.
          </div>
        </Card>
        <Card style={{ marginBottom:'14px' }}>
          <Eyebrow>Delivery Details</Eyebrow>
          <div style={{ marginBottom:'18px' }}>
            <label style={LBL}>Full name</label>
            <input type="text" placeholder="e.g. Priya S" value={name} onChange={e=>setName(e.target.value)} style={INP}/>
          </div>
          <div style={{ marginBottom:'18px' }}>
            <label style={LBL}>Mobile number</label>
            <div style={{ display:'flex', alignItems:'center', background:C.white, borderRadius:'4px', border:`1.5px solid rgba(26,20,38,.18)`, overflow:'hidden' }}>
              <span style={{ padding:'13px 12px 13px 14px', fontSize:'16px', color:C.mute, fontWeight:500, borderRight:`1px solid rgba(26,20,38,.12)`, flexShrink:0, fontFamily:SANS }}>+91</span>
              <input type="tel" inputMode="numeric" placeholder="10-digit number" value={mobile} onChange={e=>setMobileG(e.target.value)} style={{ ...INP, border:'none', borderRadius:0, flex:1, minWidth:0 }}/>
            </div>
          </div>
          <div style={{ marginBottom:'18px' }}>
            <label style={LBL}>Pincode</label>
            <input type="tel" inputMode="numeric" placeholder="6-digit pincode" value={pincode} onChange={e=>setPincodeG(e.target.value)} style={INP}/>
          </div>
          <div>
            <label style={LBL}>Delivery address</label>
            <textarea placeholder="House / Flat no, street, area, city" value={address} onChange={e=>setAddress(e.target.value)} rows={3} style={{ ...INP, resize:'vertical', minHeight:'90px', fontFamily:SANS }}/>
          </div>
        </Card>
        <Card dark style={{ marginBottom:'14px' }}>
          <div style={{ fontFamily:SERIF, fontSize:'22px', fontWeight:350, color:C.gold3, letterSpacing:'-0.02em', marginBottom:'18px' }}>Place your order</div>
          <BtnWhatsApp onClick={onSubmit} disabled={!canSubmit}>
            <MessageCircle size={18}/> Send order on WhatsApp
          </BtnWhatsApp>
          <div style={{ fontSize:'12px', color:`rgba(241,215,141,.4)`, marginTop:'12px', textAlign:'center', lineHeight:1.5, fontFamily:MONO, letterSpacing:'0.04em' }}>
            We'll confirm availability and arrange delivery.
          </div>
        </Card>
        <Card style={{ marginBottom:'14px' }}>
          <Eyebrow>Why Carat Money</Eyebrow>
          {[
            { icon:<Shield size={16} strokeWidth={2}/>, text:'BIS-hallmarked, 999.9 purity', tip:false },
            { icon:<Check size={16} strokeWidth={2}/>,  text:'48-hour open-box delivery',    tip:true  },
            { icon:<Check size={16} strokeWidth={2}/>,  text:'Assay certificate included',   tip:false },
          ].map((item,i) => (
            <div key={i} style={{ display:'flex', alignItems:'center', gap:'12px', padding:'12px 0', borderTop:i===0?'none':`1px solid rgba(26,20,38,.08)` }}>
              <span style={{ color:C.gold, flexShrink:0, display:'inline-flex' }}>{item.icon}</span>
              <span style={{ fontSize:'15px', color:C.ink, flex:1 }}>{item.text}</span>
              {item.tip && <span onClick={()=>setShowOpenBox(true)} style={{ fontFamily:MONO, fontSize:'12px', color:C.gold, cursor:'pointer', userSelect:'none' }}>ⓘ</span>}
            </div>
          ))}
        </Card>
        <div style={{ fontFamily:MONO, fontSize:'11px', color:C.mute, textAlign:'center', lineHeight:1.8, letterSpacing:'0.06em' }}>
          Coin prices include 3% GST · Free doorstep delivery within Navi Mumbai
        </div>
      </div>
      {showOpenBox && <OpenBoxModal onClose={()=>setShowOpenBox(false)}/>}
    </div>
  );
}

// ─── Share Section ────────────────────────────────────────────────────────────
function ShareSection() {
  const [copied, setCopied] = useState(false);
  const url  = typeof window!=='undefined' ? `${window.location.origin}/margin` : '';
  const text = `Found this free tool that shows you what gold buyers keep as margin above the spot rate. Saved me from a bad deal — try it before you sell:\n${url}`;
  const onWA   = () => window.open(`https://wa.me/?text=${encodeURIComponent(text)}`,'_blank');
  const onCopy = async () => { const ok=await copyToClipboard(url); if(ok){setCopied(true);setTimeout(()=>setCopied(false),2000);} };
  return (
    <div style={{ background:C.plum, borderRadius:'8px', padding:'24px', border:`1px solid rgba(224,183,101,.2)`, marginBottom:'14px', textAlign:'center', animation:'fadeSlide .5s ease-out' }}>
      <div style={{ fontFamily:SERIF, fontSize:'22px', fontWeight:350, color:C.gold3, marginBottom:'6px', letterSpacing:'-0.02em' }}>Found this useful?</div>
      <div style={{ fontSize:'14px', color:`rgba(241,215,141,.6)`, marginBottom:'20px', lineHeight:1.55 }}>Share with friends or family who might be selling gold soon.</div>
      <div style={{ display:'flex', gap:'10px' }}>
        <button onClick={onWA} style={{ flex:1, padding:'13px', background:C.green, color:C.white, border:'none', borderRadius:'999px', fontSize:'14px', fontWeight:600, fontFamily:SANS, display:'inline-flex', alignItems:'center', justifyContent:'center', gap:'6px', cursor:'pointer', boxShadow:'0 4px 14px rgba(37,211,102,.3)' }}>
          <MessageCircle size={15}/> WhatsApp
        </button>
        <button onClick={onCopy} style={{ flex:1, padding:'13px', background:'transparent', color:C.gold2, border:`1px solid rgba(224,183,101,.4)`, borderRadius:'4px', fontSize:'14px', fontWeight:600, fontFamily:SANS, display:'inline-flex', alignItems:'center', justifyContent:'center', gap:'6px', cursor:'pointer' }}>
          {copied?<><Check size={15}/>Copied</>:<><Copy size={15}/>Copy link</>}
        </button>
      </div>
    </div>
  );
}

// ─── Floating Share Button ────────────────────────────────────────────────────
function FloatingShareButton({ highlighted }) {
  const [open, setOpen]     = useState(false);
  const [copied, setCopied] = useState(false);
  const [pulsed, setPulsed] = useState(false);

  useEffect(() => {
    if (highlighted && !pulsed) setPulsed(true);
  }, [highlighted]);

  const url  = typeof window!=='undefined' ? `${window.location.origin}/margin` : '';
  const text = `Found this free tool that shows you what gold buyers keep as margin above the spot rate. Saved me from a bad deal — try it before you sell:\n${url}`;
  const onWA   = () => { window.open(`https://wa.me/?text=${encodeURIComponent(text)}`,'_blank'); setOpen(false); };
  const onCopy = async () => { const ok=await copyToClipboard(url); if(ok){setCopied(true);setTimeout(()=>{setCopied(false);setOpen(false);},1500);} };

  const btnStyle = highlighted ? {
    background: C.gold2, color: C.plum,
    border: `1px solid ${C.gold}`,
    animation: pulsed ? 'glowPulse 0.6s ease-out 1' : 'none',
    boxShadow: '0 6px 20px rgba(224,183,101,.35)',
  } : {
    background: `rgba(43,20,80,.7)`, color: `rgba(241,215,141,.5)`,
    border: `1px solid rgba(224,183,101,.15)`,
    boxShadow: '0 4px 14px rgba(43,20,80,.2)',
  };

  return (
    <>
      {open && <div onClick={()=>setOpen(false)} style={{ position:'fixed', inset:0, zIndex:90, background:'rgba(22,18,31,.3)', animation:'fadeIn .2s ease' }}/>}
      <div style={{ position:'fixed', bottom:'20px', left:'20px', zIndex:100, display:'flex', flexDirection:'column-reverse', gap:'10px', alignItems:'flex-start' }}>
        <button onClick={()=>setOpen(v=>!v)} style={{ padding:'12px 18px', borderRadius:'4px', cursor:'pointer', display:'inline-flex', alignItems:'center', gap:'8px', fontFamily:MONO, fontSize:'12px', fontWeight:500, letterSpacing:'0.08em', transition:'background .4s, color .4s, box-shadow .4s', ...btnStyle }}>
          <Share2 size={14} strokeWidth={2}/>
          {highlighted ? 'SHARE THIS RESULT' : 'SHARE TOOL'}
        </button>
        {open && <>
          <button onClick={onWA} style={{ background:C.green, color:C.white, padding:'11px 16px', borderRadius:'999px', border:'none', cursor:'pointer', display:'inline-flex', alignItems:'center', gap:'7px', fontFamily:SANS, fontSize:'13px', fontWeight:600, boxShadow:'0 4px 14px rgba(37,211,102,.3)', animation:'fadeSlide .25s ease-out' }}>
            <MessageCircle size={14}/> WhatsApp
          </button>
          <button onClick={onCopy} style={{ background:C.plum, color:C.gold2, padding:'11px 16px', borderRadius:'4px', border:`1px solid rgba(224,183,101,.3)`, cursor:'pointer', display:'inline-flex', alignItems:'center', gap:'7px', fontFamily:MONO, fontSize:'12px', fontWeight:500, animation:'fadeSlide .25s ease-out' }}>
            {copied?<><Check size={14}/>COPIED</>:<><Copy size={14}/>COPY LINK</>}
          </button>
        </>}
      </div>
    </>
  );
}

// ─── Margin Page ──────────────────────────────────────────────────────────────
function MarginPage({ navigate, spot }) {
  const calcRate = spot.raw ?? SPOT_FALLBACK;

  const [ornaments,     setOrnaments]     = useState(()=>[blankOrnament()]);
  const [serviceFee,    setServiceFee]    = useState('');
  const [revisedTotal,  setRevisedTotal]  = useState('');
  const [mobile,        setMobile]        = useState('');
  const [collapsed,     setCollapsed]     = useState(new Set());
  const [showBreakdown, setShowBreakdown] = useState(false);

  const isMulti = ornaments.length > 1;
  const feeN    = parseNum(serviceFee) ?? 0;
  const revN    = parseNum(revisedTotal);

  const ornamentData = useMemo(() => ornaments.map(o => {
    const g=parseNum(o.gross), s=parseNum(o.stone)??0, w=parseNum(o.wastage)??0, p=parseNum(o.purity), ppg=parseNum(o.pricePerGram);
    const netWeight=g!==null?g-s-w:null, netError=g!==null&&netWeight!==null&&netWeight<=0;
    const isValid=netWeight!==null&&netWeight>0&&p!==null&&p>0&&p<=100&&ppg!==null&&ppg>0;
    let purchaseContrib=null,salesContrib=null,effRate=null;
    if(isValid){const purity=p/100,recoverable=netWeight+STONE_RECOVERY*s+WASTAGE_RECOVERY*w;purchaseContrib=netWeight*ppg;salesContrib=recoverable*purity*calcRate;effRate=ppg/purity;}
    return {id:o.id,gross:g,stone:s,wastage:w,purity:p,ppg,netWeight,netError,isValid,purchaseContrib,salesContrib,effRate};
  }), [ornaments, calcRate]);

  const margin1 = useMemo(() => {
    const valid=ornamentData.filter(d=>d.isValid); if(!valid.length)return null;
    const fee=feeN/100,sumPR=valid.reduce((a,d)=>a+d.purchaseContrib,0),sumS=valid.reduce((a,d)=>a+d.salesContrib,0),sumNP=valid.reduce((a,d)=>a+d.netWeight*(d.purity/100),0),pt=sumPR*(1-fee);
    const value=(1-pt/sumS)*100;
    if(!isFinite(value)||isNaN(value))return null;
    return {value,eff:pt/sumNP,total:pt,purchase_total:pt,sales_total:sumS,ornamentCount:valid.length,totalNetWeight:valid.reduce((a,d)=>a+d.netWeight,0)};
  }, [ornamentData, feeN]);

  const [shareHighlighted, setShareHighlighted] = useState(false);
  const marginCardRef = useRef(null);
  useEffect(() => {
    if (!marginCardRef.current) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.intersectionRatio > 0.5 && margin1 !== null) setShareHighlighted(true);
    }, { threshold: [0, 0.5] });
    io.observe(marginCardRef.current);
    return () => io.disconnect();
  }, [margin1]);

  const margin2 = useMemo(() => {
    if(revN===null||revN<=0)return null;
    const valid=ornamentData.filter(d=>d.isValid); if(!valid.length)return null;
    const sumS=valid.reduce((a,d)=>a+d.salesContrib,0),sumNP=valid.reduce((a,d)=>a+d.netWeight*(d.purity/100),0);
    return {value:(1-revN/sumS)*100,eff:revN/sumNP,total:revN,purchase_total:revN,sales_total:sumS};
  }, [revN, ornamentData]);

  const lotSummary = useMemo(() => {
    const w=ornamentData.filter(d=>d.netWeight!==null&&d.netWeight>0); if(!w.length)return null;
    return {ornamentCount:ornaments.length,totalGross:w.reduce((a,d)=>a+d.gross,0),totalNet:w.reduce((a,d)=>a+d.netWeight,0)};
  }, [ornamentData, ornaments.length]);

  const showLotSticky = isMulti && lotSummary !== null && margin1 === null;
  const stickyVisible = margin1 !== null || showLotSticky;

  const [activeSection, setActiveSection] = useState('first');
  const revisedObserverRef = useRef(null);
  const attachRevisedObserver = useCallback(node => {
    if(revisedObserverRef.current){revisedObserverRef.current.disconnect();revisedObserverRef.current=null;}
    if(!node)return;
    const io=new IntersectionObserver(([e])=>setActiveSection(e.intersectionRatio>0.35?'revised':'first'),{threshold:[0,.35,.6]});
    io.observe(node); revisedObserverRef.current=io;
  }, []);
  useEffect(() => ()=>revisedObserverRef.current?.disconnect(), []);

  const anyNetError = ornamentData.some(d=>d.netError);
  const progressText = (() => {
    if(anyNetError) return "Stone + wastage can't exceed gross.";
    if(margin1!==null) return null;
    if(!isMulti){const d=ornamentData[0],missing=3-[d.gross,d.purity,d.ppg].filter(v=>v!==null&&v>0).length;
      if(missing===3)return"Fill in what your buyer told you.";if(missing===2)return"Keep going — 2 more fields.";if(missing===1)return"Almost there. One last field.";}
    return "Complete at least one ornament to see the margin.";
  })();
  const filled = !isMulti ? [ornamentData[0].gross,ornamentData[0].purity,ornamentData[0].ppg].filter(v=>v!==null&&v>0).length : 0;

  const tone = v => {
    if(v==null||isNaN(v)||!isFinite(v)) return{fg:C.mute,bg:C.paper2,label:''};
    if(v<0)  return{fg:'#991B1B',bg:'#FEE2E2',label:'Above spot — verify this'};
    // One rule site-wide: fair margin is 5–8%; above 10%, get another quote
    if(v<=8)  return{fg:'#15803D',bg:'#DCFCE7',label:'Fair margin'};
    if(v<=10) return{fg:'#B45309',bg:'#FEF3C7',label:'On the higher side'};
    if(v<=15) return{fg:'#B91C1C',bg:'#FEE2E2',label:'Above 10% — get another quote'};
    return        {fg:'#991B1B',bg:'#FEE2E2',label:'Very high — get another quote'};
  };

  const updateOrnament = (id,field,value) => setOrnaments(prev=>prev.map(o=>o.id===id?{...o,[field]:value}:o));
  const addOrnament = () => {
    if(ornaments.length>=MAX_ORNAMENTS)return;
    const vids=ornamentData.filter(d=>d.isValid).map(d=>d.id);
    setCollapsed(prev=>new Set([...prev,...vids]));
    setOrnaments(prev=>[...prev,blankOrnament()]);
  };
  const removeOrnament = id => {
    if(ornaments.length<=1)return;
    setOrnaments(prev=>prev.filter(o=>o.id!==id));
    setCollapsed(prev=>{const n=new Set(prev);n.delete(id);return n;});
  };
  const toggleCollapse = id => setCollapsed(prev=>{const n=new Set(prev);if(n.has(id))n.delete(id);else n.add(id);return n;});
  const setWeightF = (id,field,v) => {if(v==='')return updateOrnament(id,field,'');const n=parseFloat(v);if(isNaN(n)||n<0)return;updateOrnament(id,field,v);};
  const setPurityF = (id,v) => {if(v==='')return updateOrnament(id,'purity','');const n=parseFloat(v);if(isNaN(n)||n<0||n>100)return;updateOrnament(id,'purity',v);};
  const setPriceF  = (id,v) => {if(v==='')return updateOrnament(id,'pricePerGram','');const[i]=String(v).split('.');if(i.replace('-','').length>5)return;const n=parseFloat(v);if(isNaN(n)||n<0)return;updateOrnament(id,'pricePerGram',v);};
  const setFeeG    = v => {if(v==='')return setServiceFee('');const n=parseFloat(v);if(isNaN(n)||n<0||n>10)return;setServiceFee(v);};
  const setRevG    = v => {if(v==='')return setRevisedTotal('');const n=parseFloat(v);if(isNaN(n)||n<0)return;setRevisedTotal(v);};
  const setMobileG  = v => setMobile(v.replace(/\D/g,'').slice(0,10));
  const mobileValid = mobile.length===10 && /^[6-9]/.test(mobile);

  const onCTA = () => {
    if(!mobileValid)return;
    const body=['Hi Carat Money — I used the margin checker.',''];
    if(isMulti&&margin1){body.push(`Lot: ${margin1.ornamentCount} ornaments · ${fmt(margin1.totalNetWeight)}g net`);ornamentData.filter(d=>d.isValid).forEach((d,i)=>body.push(`  ${i+1}. ${fmt(d.netWeight)}g net · ${d.purity}% · ₹${fmt(d.ppg,0)}/g`));}
    else{const d=ornamentData[0];body.push(`Gross: ${d.gross??'—'}g · Stone: ${d.stone}g · Wastage: ${d.wastage}g`,`Net: ${d.netWeight?fmt(d.netWeight):'—'}g @ ${d.purity??'—'}% purity`,`Buyer's offer: ₹${d.ppg?fmt(d.ppg,0):'—'}/g`);}
    body.push(`Service fee: ${feeN}%`);
    if(margin1)body.push(`Buyer quote: ${margin1.value.toFixed(1)}% margin · ₹${fmt(margin1.total,0)}`);
    if(revN)body.push(`Revised offer: ₹${fmt(revN,0)} total`);
    if(margin2)body.push(`Revised margin: ${margin2.value.toFixed(1)}%`);
    body.push('',`My number: +91${mobile}`,'Would like a better quote, please.');
    openWABiz(body.join('\n'), 'margin');
  };

  const t1 = tone(margin1?.value);
  const t2 = tone(margin2?.value);
  const collapsedSummary = d => !d.isValid ? 'Incomplete' : `${fmt(d.netWeight)}g · ${d.purity}% · ₹${fmt(d.ppg,0)}/g`;

  const fldRow  = { marginBottom:'18px' };
  const labRow  = { display:'flex', justifyContent:'space-between', alignItems:'baseline', marginBottom:'7px', gap:'8px' };
  const lab     = { fontSize:'14px', fontWeight:600, color:C.ink2, fontFamily:SANS };
  const unt     = { fontFamily:MONO, fontSize:'11px', color:C.mute, letterSpacing:'0.04em', textAlign:'right' };
  const rdOnly  = { background:C.paper2, color:C.ink, fontWeight:600, border:`1.5px dashed rgba(26,20,38,.2)`, fontSize:'16px', padding:'13px 14px', borderRadius:'4px', minHeight:'48px', display:'flex', alignItems:'center', boxSizing:'border-box' };
  const errStyle= { borderColor:'#DC2626', color:'#DC2626' };
  const errTxt  = { fontSize:'13px', color:'#DC2626', marginTop:'6px', fontWeight:500 };
  const pfxWrap = { position:'relative' };
  const pfx     = { position:'absolute', left:'14px', top:'50%', transform:'translateY(-50%)', fontSize:'16px', color:C.mute, fontWeight:500, pointerEvents:'none', fontFamily:SANS };

  return (
    <div style={{ minHeight:'100dvh', background:C.paper, fontFamily:SANS, color:C.ink, paddingTop:'56px' }}>
      <TopBar spot={spot} navigate={navigate}/>

      <div style={{ maxWidth:'520px', margin:'0 auto', padding:'0 18px 48px' }}>
        <BackBtn navigate={navigate}/>
        <PageHeader/>

        <div style={{ textAlign:'center', padding:'10px 0 24px' }}>
          <h1 style={{ fontFamily:SERIF, fontSize:'34px', fontWeight:350, lineHeight:1.08, letterSpacing:'-0.02em', margin:'0 0 10px', color:C.ink }}>
            Is your gold buyer <span style={{ fontStyle:'italic', color:C.plum }}>cheating you?</span>
          </h1>
          <p style={{ fontSize:'15px', color:C.mute, marginTop:0, lineHeight:1.55, maxWidth:'400px', marginLeft:'auto', marginRight:'auto' }}>
            Check your gold buyer's margin. See exactly what they're keeping above today's spot price.
          </p>
        </div>

        <Card style={{ marginBottom:'14px' }}>
          <Eyebrow>{isMulti ? `Your Lot · ${ornaments.length} Ornaments` : 'What Your Buyer Told You'}</Eyebrow>
          {ornaments.map((o,idx) => {
            const d=ornamentData[idx], isCollapsed=isMulti&&collapsed.has(o.id);
            return (
              <div key={o.id} style={{ paddingTop:idx===0?0:'20px', marginTop:idx===0?0:'20px', borderTop:idx===0?'none':`1px solid rgba(26,20,38,.08)` }}>
                {isMulti && (
                  <div style={{ display:'flex', alignItems:'center', gap:'10px', marginBottom:isCollapsed?0:'16px', cursor:'pointer', userSelect:'none' }} onClick={()=>toggleCollapse(o.id)}>
                    <div style={{ display:'inline-flex', alignItems:'center', justifyContent:'center', width:'22px', height:'22px', borderRadius:'50%', background:C.paper2, color:C.plum, fontFamily:SERIF, fontSize:'12px', fontWeight:350, flexShrink:0 }}>{idx+1}</div>
                    <span style={{ fontSize:'14px', fontWeight:600, color:C.ink }}>Ornament {idx+1}</span>
                    {isCollapsed && <span style={{ fontSize:'13px', color:C.mute, marginLeft:'4px', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', minWidth:0 }}>· {collapsedSummary(d)}</span>}
                    <span style={{ marginLeft:'auto', display:'flex', alignItems:'center', gap:'4px', flexShrink:0 }}>
                      <button style={{ background:'transparent', border:'none', padding:'6px', borderRadius:'4px', cursor:'pointer', color:C.mute, display:'inline-flex', alignItems:'center' }} onClick={e=>{e.stopPropagation();toggleCollapse(o.id);}}>
                        {isCollapsed?<ChevronDown size={16}/>:<ChevronUp size={16}/>}
                      </button>
                      {ornaments.length>1 && <button style={{ background:'transparent', border:'none', padding:'6px', borderRadius:'4px', cursor:'pointer', color:C.mute, display:'inline-flex', alignItems:'center' }} onClick={e=>{e.stopPropagation();removeOrnament(o.id);}}><Trash2 size={15}/></button>}
                    </span>
                  </div>
                )}
                {!isCollapsed && (
                  <>
                    <div style={fldRow}>
                      <div style={labRow}><label style={lab}>Gross weight</label><span style={unt}>grams · weighing scale</span></div>
                      <input type="number" inputMode="decimal" placeholder="e.g. 10.25" value={o.gross} onChange={e=>setWeightF(o.id,'gross',e.target.value)} style={INP}/>
                    </div>
                    <div style={{ display:'flex', gap:'10px', marginBottom:'18px' }}>
                      <div style={{ flex:1, minWidth:0 }}>
                        <div style={labRow}><label style={lab}>Stone</label><span style={unt}>g</span></div>
                        <input type="number" inputMode="decimal" placeholder="0" value={o.stone} onChange={e=>setWeightF(o.id,'stone',e.target.value)} style={INP}/>
                      </div>
                      <div style={{ flex:1, minWidth:0 }}>
                        <div style={labRow}><label style={lab}>Wastage</label><span style={unt}>g</span></div>
                        <input type="number" inputMode="decimal" placeholder="0" value={o.wastage} onChange={e=>setWeightF(o.id,'wastage',e.target.value)} style={INP}/>
                      </div>
                    </div>
                    <div style={fldRow}>
                      <div style={labRow}><label style={lab}>Net weight</label><span style={unt}>auto-calculated</span></div>
                      <div style={{...rdOnly,...(d.netError?errStyle:{})}}>{d.netWeight!==null?fmt(d.netWeight):'—'}</div>
                      {d.netError && <div style={errTxt}>Net weight must be greater than zero.</div>}
                    </div>
                    <div style={fldRow}>
                      <div style={labRow}><label style={lab}>Purity</label><span style={unt}>% · 2 decimals</span></div>
                      <input type="number" inputMode="decimal" placeholder="e.g. 91.60" step="0.01" value={o.purity} onChange={e=>setPurityF(o.id,e.target.value)} style={INP}/>
                      <div style={{ fontFamily:SANS, fontSize:'13px', color:C.mute, marginTop:'7px', lineHeight:1.5, display:'flex', alignItems:'flex-start', gap:'5px' }}>
                        <Info size={13} style={{ flexShrink:0, marginTop:'1px' }}/><span>Ask the buyer to show you the exact reading on their purity machine.</span>
                      </div>
                    </div>
                    <div style={{ marginBottom:0 }}>
                      <div style={labRow}><label style={lab}>Purchase price per gram</label><span style={unt}>₹/g at stated purity</span></div>
                      <div style={pfxWrap}>
                        <span style={pfx}>₹</span>
                        <input type="number" inputMode="decimal" placeholder="e.g. 13500" value={o.pricePerGram} onChange={e=>setPriceF(o.id,e.target.value)} style={{ ...INP, paddingLeft:'30px' }}/>
                      </div>
                    </div>
                  </>
                )}
              </div>
            );
          })}

          {ornaments.length < MAX_ORNAMENTS && (
            <button style={{ width:'100%', marginTop:'20px', padding:'13px', background:C.paper, color:C.gold, border:`1.5px dashed rgba(184,136,58,.4)`, borderRadius:'4px', fontSize:'14px', fontWeight:600, fontFamily:SANS, cursor:'pointer', display:'inline-flex', alignItems:'center', justifyContent:'center', gap:'6px' }} onClick={addOrnament}>
              <Plus size={16}/>Add another ornament
            </button>
          )}
          {ornaments.length >= MAX_ORNAMENTS && (
            <div style={{ marginTop:'14px', padding:'12px 14px', background:C.paper2, borderRadius:'4px', fontFamily:MONO, fontSize:'11px', color:C.mute, textAlign:'center', lineHeight:1.55, letterSpacing:'0.04em' }}>
              Max {MAX_ORNAMENTS} ornaments. For larger lots, <a href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" rel="noreferrer" style={{ color:C.gold, fontWeight:500 }}>WhatsApp us</a>.
            </div>
          )}

          <div style={{ marginTop:'22px', paddingTop:'20px', borderTop:`1px solid rgba(26,20,38,.08)` }}>
            <div style={labRow}><label style={lab}>Service fee</label><span style={unt}>% · max 10%</span></div>
            <input type="number" inputMode="decimal" placeholder="e.g. 3" step="0.1" max="10" value={serviceFee} onChange={e=>setFeeG(e.target.value)} style={INP}/>
          </div>
        </Card>

        <Card ref={marginCardRef} style={{ textAlign:'center', padding:'32px 24px', minHeight:'180px', display:'flex', alignItems:'center', justifyContent:'center', marginBottom:'14px' }}>
          {margin1 === null ? (
            <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:'14px' }}>
              <Sparkles size={22} color={C.gold} style={{ opacity:0.55 }}/>
              <div style={{ fontFamily:SERIF, fontSize:'18px', color:C.mute, fontWeight:350, maxWidth:'300px', lineHeight:1.45, fontStyle:'italic', animation:'pulse 2.4s ease-in-out infinite' }}>{progressText}</div>
              {!isMulti && <div style={{ display:'flex', gap:'6px', marginTop:'2px' }}>{[0,1,2].map(i=><div key={i} style={{ width:'26px', height:'4px', borderRadius:'4px', background:i<filled?C.gold:C.paper2, transition:'background .3s' }}/>)}</div>}
            </div>
          ) : (
            <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:'14px', width:'100%', animation:'fadeSlide .45s ease' }}>
              <div style={{ fontFamily:MONO, fontSize:'10px', fontWeight:500, letterSpacing:'0.16em', color:C.mute, textAlign:'center' }}>
                BUYER'S MARGIN · BUYER QUOTE{isMulti ? ` · ${margin1.ornamentCount} ORNAMENTS` : ''}
              </div>
              <div style={{ background:C.paper2, border:`1px solid rgba(26,20,38,.1)`, borderRadius:'6px', padding:'16px', textAlign:'center', width:'100%', boxSizing:'border-box' }}>
                <div style={{ display:'flex', flexWrap:'wrap', justifyContent:'center', gap:'12px 28px' }}>
                  <div style={{ textAlign:'center' }}>
                    <div style={{ fontFamily:MONO, fontSize:'9px', fontWeight:500, letterSpacing:'0.14em', color:C.mute, marginBottom:'6px' }}>YOU RECEIVE</div>
                    <div style={{ fontFamily:SERIF, fontSize:'36px', fontWeight:350, color:C.ink, letterSpacing:'-0.025em', lineHeight:1 }}>₹{fmt(margin1.total,0)}</div>
                  </div>
                  <div style={{ textAlign:'center' }}>
                    <div style={{ fontFamily:MONO, fontSize:'9px', fontWeight:500, letterSpacing:'0.14em', color:C.mute, marginBottom:'6px' }}>{isMulti?'BLENDED 24K RATE':'EFFECTIVE 24K RATE'}</div>
                    <div style={{ fontFamily:SERIF, fontSize:'24px', fontWeight:350, color:C.ink, letterSpacing:'-0.02em', lineHeight:1 }}>₹{fmt(margin1.eff,0)}<span style={{ fontSize:'14px', color:C.mute }}>/g</span></div>
                  </div>
                </div>
                {isMulti && <div style={{ fontFamily:MONO, fontSize:'10px', color:C.mute, marginTop:'8px', letterSpacing:'0.04em' }}>Weighted across {margin1.ornamentCount} ornaments · after {feeN}% fee</div>}
              </div>
              <div style={{ width:'40px', height:'1px', background:C.paper2 }}/>
              <div style={{ fontFamily:SERIF, fontSize:'68px', fontWeight:350, lineHeight:1, letterSpacing:'-0.04em', color:t1.fg }}>{margin1.value.toFixed(1)}%</div>
              <div style={{ fontSize:'13px', fontWeight:600, padding:'7px 14px', borderRadius:'4px', background:t1.bg, color:t1.fg, letterSpacing:'0.01em', fontFamily:SANS }}>{t1.label}</div>

              {isMulti && (
                <>
                  <button style={{ background:'transparent', border:'none', color:C.gold, fontSize:'12px', fontWeight:500, fontFamily:MONO, cursor:'pointer', display:'inline-flex', alignItems:'center', gap:'4px', padding:'4px 8px', letterSpacing:'0.1em' }} onClick={()=>setShowBreakdown(v=>!v)}>
                    {showBreakdown?<ChevronUp size={14}/>:<ChevronDown size={14}/>}{showBreakdown?'HIDE BREAKDOWN':'PER-ORNAMENT BREAKDOWN'}
                  </button>
                  {showBreakdown && (
                    <div style={{ marginTop:'8px', width:'100%', textAlign:'left', animation:'fadeSlide .3s ease' }}>
                      {ornamentData.filter(x=>x.isValid).map((d,i) => {
                        const fee=feeN/100, effPF=d.effRate*(1-fee), cPF=d.purchaseContrib*(1-fee);
                        return (
                          <div key={d.id} style={{ padding:'14px 0', borderTop:i===0?'none':`1px dashed rgba(26,20,38,.08)` }}>
                            <div style={{ fontFamily:MONO, fontSize:'10px', fontWeight:500, letterSpacing:'0.14em', color:C.gold, marginBottom:'10px', display:'flex', alignItems:'center', gap:'8px' }}>
                              <span style={{ display:'inline-flex', alignItems:'center', justifyContent:'center', width:'20px', height:'20px', borderRadius:'50%', background:C.paper2, color:C.plum, fontFamily:SERIF, fontSize:'11px' }}>{i+1}</span>
                              ORNAMENT {i+1}
                            </div>
                            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', rowGap:'10px', columnGap:'18px' }}>
                              {[['Net weight',`${fmt(d.netWeight)}g`],['Purity',`${d.purity}%`],['24K rate (post-fee)',`₹${fmt(effPF,0)}/g`],['Sub-total',`₹${fmt(cPF,0)}`]].map(([l,v]) => (
                                <div key={l} style={{ display:'flex', flexDirection:'column', gap:'2px' }}>
                                  <span style={{ fontFamily:MONO, fontSize:'10px', color:C.mute, letterSpacing:'0.04em' }}>{l}</span>
                                  <span style={{ fontSize:'14px', color:C.ink, fontWeight:600, fontFamily:SERIF, letterSpacing:'-0.01em' }}>{v}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                      {(() => {
                        const valid=ornamentData.filter(x=>x.isValid),tG=valid.reduce((a,d)=>a+d.gross,0),tN=valid.reduce((a,d)=>a+d.netWeight,0),tD=valid.reduce((a,d)=>a+d.stone+d.wastage,0);
                        return (
                          <div style={{ marginTop:'14px', paddingTop:'16px', borderTop:`1px solid rgba(184,136,58,.2)` }}>
                            <div style={{ fontFamily:MONO, fontSize:'10px', fontWeight:500, letterSpacing:'0.14em', color:C.gold, marginBottom:'12px', display:'flex', alignItems:'center', gap:'8px' }}>
                              <span style={{ display:'inline-flex', alignItems:'center', justifyContent:'center', width:'20px', height:'20px', borderRadius:'50%', background:C.gold, color:C.white, fontFamily:SERIF, fontSize:'11px' }}>Σ</span>
                              TOTAL LOT
                            </div>
                            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', rowGap:'10px', columnGap:'18px' }}>
                              {[['Gross weight',`${fmt(tG)}g`],['Total deducted',`${fmt(tD)}g`],['Net weight',`${fmt(tN)}g`],['You receive',`₹${fmt(margin1.total,0)}`]].map(([l,v]) => (
                                <div key={l} style={{ display:'flex', flexDirection:'column', gap:'2px' }}>
                                  <span style={{ fontFamily:MONO, fontSize:'10px', color:C.mute, letterSpacing:'0.04em' }}>{l}</span>
                                  <span style={{ fontSize:'14px', color:C.ink, fontWeight:600, fontFamily:SERIF, letterSpacing:'-0.01em' }}>{v}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        );
                      })()}
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </Card>

        {margin1 !== null && (() => {
          const fairVal  = margin1.sales_total * 0.94;
          const youGet   = margin1.total;
          const diff     = fairVal - youGet;
          const short    = diff > 0;
          return (
            <Card style={{ marginBottom:'14px', animation:'fadeSlide .5s ease', textAlign:'center' }}>
              <Eyebrow>Your Gold's Fair Value</Eyebrow>
              <div style={{ fontFamily:SERIF, fontSize:'clamp(28px, 8vw, 68px)', fontWeight:350, letterSpacing:'-0.04em', color:C.plum, lineHeight:1, marginBottom:'6px', whiteSpace:'nowrap' }}>
                {fmtRange(fairVal)}
              </div>
              <div style={{ marginBottom:'14px' }}/>
              {short ? (
                <div style={{ padding:'12px 14px', background:'#FEE2E2', borderRadius:'6px', fontSize:'13px', color:'#991B1B', fontWeight:500, lineHeight:1.55 }}>
                  Your buyer is offering <b>₹{fmt(Math.abs(diff),0)} less</b> than a fair price.
                </div>
              ) : (
                <div style={{ padding:'12px 14px', background:'#DCFCE7', borderRadius:'6px', fontSize:'13px', color:'#15803D', fontWeight:500, lineHeight:1.55 }}>
                  Your buyer's offer is within the fair range.
                </div>
              )}
            </Card>
          );
        })()}

        {margin1 !== null && (
          <Card dark style={{ marginBottom:'14px', animation:'fadeSlide .55s ease', position:'relative', overflow:'hidden' }}>
            <div style={{ position:'absolute', top:'-50px', right:'-50px', width:'160px', height:'160px', borderRadius:'50%', background:`radial-gradient(circle,rgba(224,183,101,.15) 0%,transparent 70%)`, pointerEvents:'none' }}/>
            <div style={{ fontFamily:SERIF, fontSize:'26px', fontWeight:350, color:C.gold3, letterSpacing:'-0.02em', marginBottom:'10px', position:'relative' }}>Get the fair price from Carat Money</div>
            <div style={{ fontSize:'14px', color:`rgba(241,215,141,.6)`, lineHeight:1.6, marginBottom:'18px', position:'relative' }}>Share your number and we'll send you a quote on WhatsApp.</div>
            <div style={{ display:'flex', alignItems:'center', background:C.white, borderRadius:'4px', padding:'0 0 0 14px', overflow:'hidden', marginBottom:'14px', position:'relative' }}>
              <span style={{ fontSize:'16px', color:C.mute, fontWeight:500, paddingRight:'10px', borderRight:`1px solid rgba(26,20,38,.12)`, fontFamily:SANS }}>+91</span>
              <input type="tel" inputMode="numeric" placeholder="10-digit mobile number" value={mobile} onChange={e=>setMobileG(e.target.value)} style={{ flex:1, border:'none', background:'transparent', padding:'14px', fontSize:'16px', fontWeight:500, color:C.ink, outline:'none', minWidth:0, fontFamily:SANS }}/>
            </div>
            <BtnWhatsApp onClick={onCTA} disabled={!mobileValid}>
              <MessageCircle size={18}/> Get a better offer on WhatsApp
            </BtnWhatsApp>
            <div style={{ fontFamily:MONO, fontSize:'11px', color:`rgba(241,215,141,.35)`, marginTop:'12px', textAlign:'center', lineHeight:1.5, letterSpacing:'0.04em', position:'relative' }}>
              By submitting, you agree to be contacted about your gold sale.
            </div>
          </Card>
        )}

        {margin1 !== null && <ShareSection/>}

        {/* bottom padding keeps the last link clear of the floating Share button */}
        <div style={{ paddingBottom:'72px' }}>
          <RelatedArticles slugs={['why-gold-buyers-pay-less-than-spot', 'is-your-gold-buyer-cheating-you']} navigate={navigate} label="Learn more"/>
        </div>
      </div>

      <FloatingShareButton highlighted={shareHighlighted}/>
    </div>
  );
}

function PartnerRedirect() {
  useEffect(() => {
    window.location.replace('https://carat-money-partners.web.app/partner/');
  }, []);
  return (
    <div style={{ minHeight:'100dvh', background:C.paper, display:'flex', alignItems:'center', justifyContent:'center', fontFamily:SANS }}>
      <div style={{ textAlign:'center', padding:'40px 18px' }}>
        <CaratMark size={64} color={C.gold2}/>
        <div style={{ fontFamily:SERIF, fontSize:'22px', fontWeight:350, color:C.ink, marginTop:'16px' }}>
          Redirecting to Partner Portal…
        </div>
      </div>
    </div>
  );
}

// ─── Thank-you page (after a successful booking) ─────────────────────────────
const TY_WA_URL = "https://wa.me/918169874545?text=Hi%20Carat%20Money%2C%20I%27d%20like%20a%20valuation%20for%20my%20gold%20ornaments.";
function ThankYouPage({ navigate, spot }) {
  const { t } = useT();
  // generate_lead once per browser session, so refreshing this page doesn't double-count
  // generate_lead only after a real form submission (flag set by the booking form), then the
  // flag is cleared so a refresh or a direct visit to /thank-you never counts as a lead.
  useEffect(() => {
    let fromForm = false;
    try {
      fromForm = sessionStorage.getItem('cm_lead_ok') === '1';
      if (fromForm) sessionStorage.removeItem('cm_lead_ok');
    } catch { /* storage blocked: can't confirm a submission, so no event */ }
    if (fromForm) track('generate_lead', { method:'booking_form' });
  }, []);
  // keep this page out of search results (vercel.json also sends X-Robots-Tag)
  useEffect(() => {
    let m = document.querySelector('meta[name="robots"]');
    const prev = m ? m.getAttribute('content') : null;
    if (!m) { m = document.createElement('meta'); m.setAttribute('name', 'robots'); document.head.appendChild(m); }
    m.setAttribute('content', 'noindex, nofollow');
    const back = prev && !/noindex/i.test(prev) ? prev : 'max-image-preview:large';
    return () => { m.setAttribute('content', back); };
  }, []);
  const r24  = spot.display;
  const time = fmtTime(spot.updatedAt);
  return (
    <>
      <TopBar spot={spot} navigate={navigate} showLang/>
      <main style={{ paddingTop:'56px', background:C.paper, minHeight:'70vh' }}>
        <div className="cm-wrap ty-wrap">
          <div className="ty-card" role="status">
            <BankDrop/>
            <h1 className="ty-h1">{t('ty_title')}</h1>
            <p className="ty-sub">{t('ty_sub')}</p>
            <div className="ty-ctas">
              <a href={TY_WA_URL} target="_blank" rel="noreferrer" data-loc="thank_you" className="ty-btn ty-wa">
                <WhatsAppGlyph size={20} color={C.white}/> {t('ty_wa')}
              </a>
              <a href="tel:+918169874545" data-loc="thank_you" className="ty-btn ty-call">
                <Phone size={19}/> {t('ty_call')}
              </a>
            </div>
          </div>
          <div className="ty-rate">
            <span className="ty-rate-k"><span className="ty-dot" aria-hidden="true"/>{t('ty_rate')}</span>
            <span className="ty-rate-v">{r24 ? <>₹{fmt(r24, 0)}<small>/g</small></> : <RateWait/>}</span>
            <span className="ty-rate-t">{spot.error && !spot.updatedAt ? t('rate_unavailable') : time ? fill(t('rate_updated'), { time }) : t('rate_fetching')}</span>
          </div>
          <a href="/" className="ty-back">{t('ty_back')}</a>
        </div>
      </main>
      <SiteFooter navigate={navigate}/>
    </>
  );
}

// ─── 404 ──────────────────────────────────────────────────────────────────────
// Shown for any path that isn't a real page (Vercel also returns HTTP 404 with 404.html).
function NotFoundPage({ navigate, spot }) {
  useEffect(() => {
    const prevTitle = document.title;
    document.title = 'Page not found | Carat Money';
    document.querySelector('link[rel="canonical"]')?.remove();
    let m = document.querySelector('meta[name="robots"]');
    const prev = m ? m.getAttribute('content') : null;
    if (!m) { m = document.createElement('meta'); m.setAttribute('name', 'robots'); document.head.appendChild(m); }
    m.setAttribute('content', 'noindex');
    return () => {
      document.title = prevTitle;
      m.setAttribute('content', prev && !/noindex/i.test(prev) ? prev : 'max-image-preview:large');
    };
  }, []);
  const go = to => e => { e.preventDefault(); navigate(to); };
  return (
    <>
      <TopBar spot={spot} navigate={navigate}/>
      <main style={{ paddingTop:'56px', background:C.paper, minHeight:'70vh' }}>
        <div className="cm-wrap ty-wrap">
          <div className="ty-card">
            <div style={{ fontFamily:MONO, fontSize:'12px', letterSpacing:'0.16em', color:C.gold2 }}>404</div>
            <h1 className="ty-h1">Page not found</h1>
            <p className="ty-sub">The page you're looking for doesn't exist or has moved.</p>
            <div className="ty-ctas">
              <a href="/" onClick={go('/')} className="ty-btn ty-call">Go to homepage</a>
              <a href="/blog" onClick={go('/blog')} className="ty-btn" style={{ border:'1px solid rgba(224,183,101,.5)', color:C.gold3 }}>Read the blog</a>
            </div>
          </div>
        </div>
      </main>
      <SiteFooter navigate={navigate}/>
    </>
  );
}

// ─── App ──────────────────────────────────────────────────────────────────────
export default function App() {
  const { route, navigate, blogSlug } = useRoute();
  const spot = useSpotRate();
  const [lang, setLang] = useLangState();
  const isThanks = route === '/thank-you' || route === '/thank-you/';
  const isHome   = isHomePath(route);
  // Canonical: /hi, /mr, /kn are self-canonical; / and the sitelink paths point at /
  const homeCanon = normPath(route) in LANG_PATHS ? normPath(route) : '/';
  const PAGES = ['/sell', '/buy', '/margin', '/blog', '/partner'];
  const notFound = blogSlug ? !ARTICLES.some(a => a.slug === blogSlug) : !(isHome || isThanks || PAGES.includes(route));
  useSEO(blogSlug || notFound ? null : (isThanks ? '/thank-you' : isHome ? homeCanon : route), isHome ? lang : null);
  useEffect(() => { setHreflang(isHome); }, [isHome]);
  useClickTracking();

  // Language switch applies to the homepage family and the thank-you page; other pages stay English.
  const effLang = isHome || isThanks ? lang : 'en';
  useLayoutEffect(() => { document.documentElement.lang = effLang; }, [effLang]);
  const ctx = useMemo(() => ({ lang:effLang, setLang, t:makeT(effLang) }), [effLang, setLang]);

  let page;
  if      (notFound)          page = <NotFoundPage    navigate={navigate} spot={spot}/>;
  else if (route==='/sell')    page = <SellPage        navigate={navigate} spot={spot}/>;
  else if (route==='/buy')     page = <BuyPage         navigate={navigate} spot={spot}/>;
  else if (route==='/margin')  page = <MarginPage      navigate={navigate} spot={spot}/>;
  else if (route==='/blog')    page = <BlogIndexPage   navigate={navigate} spot={spot}/>;
  else if (route==='/partner') page = <PartnerRedirect/>;
  else if (isThanks)           page = <ThankYouPage    navigate={navigate} spot={spot}/>;
  else if (blogSlug)           page = <BlogArticlePage navigate={navigate} slug={blogSlug}/>;
  else                         page = <HomePage        navigate={navigate} spot={spot}/>;
  return <LangCtx.Provider value={ctx}><style>{GLOBAL_CSS}</style>{page}</LangCtx.Provider>;
}
