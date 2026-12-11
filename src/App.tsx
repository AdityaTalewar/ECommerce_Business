import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { initHeroCanvas } from './webgl/heroCanvas';
import { initSpecsCanvas } from './webgl/specsCanvas';
import {
  CATALOG_PRODUCTS,
  CategoryId,
  EDITION_OPTIONS,
  EditionId,
  HERO_MEDIA,
  HERO_SPOTLIGHTS,
  ProductItem,
  SHOWCASE_STAGES,
  StoreId,
  formatINR,
} from './data/catalog';
import { ProductVisual } from './components/ProductVisual';

gsap.registerPlugin(ScrollTrigger);

interface BagItem {
  productId: string;
  name: string;
  imageSrc?: string;
  svgVariant?: 'keyboard' | 'kettle' | 'lamp';
  store: StoreId;
  edition: EditionId;
  unitPrice: number;
  qty: number;
}

type StoreFilter = 'all' | 'amazon-best' | 'flipkart-best';
type PaymentMethod = 'upi' | 'cod';

const CATEGORY_TABS: { id: CategoryId; label: string }[] = [
  { id: 'all', label: 'All Products' },
  { id: 'electronics', label: 'Electronics' },
  { id: 'home', label: 'Home & Kitchen' },
  { id: 'fashion', label: 'Fashion' },
  { id: 'audio', label: 'Audio' },
];

export default function App() {
  const [theme, setTheme] = useState<'dark' | 'light'>('light');
  const [heroIdx, setHeroIdx] = useState<number>(0);

  const [selectedProductId, setSelectedProductId] = useState<string>(
    CATALOG_PRODUCTS[0].id
  );
  const [selectedStore, setSelectedStore] = useState<StoreId>('amazon');
  const [selectedEdition, setSelectedEdition] = useState<EditionId>('standard');

  const [categoryFilter, setCategoryFilter] = useState<CategoryId>('all');
  const [storeFilter, setStoreFilter] = useState<StoreFilter>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const [activeStage, setActiveStage] = useState<number>(0);
  const [captionBlur, setCaptionBlur] = useState<boolean>(false);
  const [splitPct, setSplitPct] = useState<number>(50);
  const [splitAnimate, setSplitAnimate] = useState<boolean>(false);

  const [bag, setBag] = useState<BagItem[]>([]);
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('upi');
  const [orderReceipt, setOrderReceipt] = useState<{
    orderId: string;
    total: number;
    count: number;
    payment: PaymentMethod;
  } | null>(null);

  const heroCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const specsCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const heroStageRef = useRef<HTMLDivElement | null>(null);
  const tiltWrapRef = useRef<HTMLDivElement | null>(null);
  const shadowRef = useRef<HTMLDivElement | null>(null);
  const showcaseRef = useRef<HTMLElement | null>(null);
  const frameRefs = useRef<(HTMLElement | null)[]>([]);
  const bentoGridRef = useRef<HTMLDivElement | null>(null);
  const compWrapRef = useRef<HTMLDivElement | null>(null);
  const isDraggingRef = useRef<boolean>(false);
  const stageIdxRef = useRef<number>(0);
  const stageTimerRef = useRef<number | null>(null);
  const lenisRef = useRef<InstanceType<typeof Lenis> | null>(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    const cleanupHeroGl = initHeroCanvas(heroCanvasRef.current);
    const cleanupSpecsGl = initSpecsCanvas(specsCanvasRef.current);

    let lenis: InstanceType<typeof Lenis> | null = null;
    let lenisTicker: ((time: number) => void) | null = null;
    if (!prefersReduced) {
      lenis = new Lenis({
        duration: 1.05,
        easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
      });
      lenisRef.current = lenis;
      lenis.on('scroll', ScrollTrigger.update);
      lenisTicker = (time: number) => {
        lenis?.raf(time * 1000);
      };
      gsap.ticker.add(lenisTicker);
      gsap.ticker.lagSmoothing(0);
    }

    let targetRotX = 0;
    let targetRotY = 0;
    let curRotX = 0;
    let curRotY = 0;
    let velX = 0;
    let velY = 0;
    let tiltTicker: (() => void) | null = null;

    const heroStage = heroStageRef.current;
    const onHeroMove = (e: PointerEvent) => {
      if (!heroStage) return;
      const rect = heroStage.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      targetRotY = nx * 10;
      targetRotX = -ny * 7;
    };
    const onHeroLeave = () => {
      targetRotX = 0;
      targetRotY = 0;
    };

    if (heroStage && tiltWrapRef.current && !prefersReduced) {
      heroStage.addEventListener('pointermove', onHeroMove);
      heroStage.addEventListener('pointerleave', onHeroLeave);
      tiltTicker = () => {
        const ax = (targetRotX - curRotX) * 0.08;
        const ay = (targetRotY - curRotY) * 0.08;
        velX = (velX + ax) * 0.82;
        velY = (velY + ay) * 0.82;
        curRotX += velX;
        curRotY += velY;
        if (tiltWrapRef.current) {
          tiltWrapRef.current.style.transform = `rotateX(${curRotX.toFixed(2)}deg) rotateY(${curRotY.toFixed(2)}deg)`;
        }
        if (shadowRef.current) {
          shadowRef.current.style.transform = `translateX(${(-curRotY * 1.4).toFixed(1)}px) scale(${1 - Math.abs(curRotX) * 0.01})`;
        }
      };
      gsap.ticker.add(tiltTicker);
    }

    const gsapCtx = gsap.context(() => {
      if (prefersReduced) return;

      const frames = frameRefs.current.filter(
        (el): el is HTMLElement => el !== null
      );
      if (showcaseRef.current && frames.length === 4) {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: showcaseRef.current,
            start: 'top top',
            end: '+=280%',
            pin: true,
            scrub: 0.65,
            onUpdate: (self: { progress: number }) => {
              const t = self.progress * 3.5;
              let nextIdx = 0;
              if (t >= 3.07) nextIdx = 3;
              else if (t >= 2.02) nextIdx = 2;
              else if (t >= 0.97) nextIdx = 1;

              if (nextIdx !== stageIdxRef.current) {
                stageIdxRef.current = nextIdx;
                setCaptionBlur(true);
                if (stageTimerRef.current !== null) {
                  window.clearTimeout(stageTimerRef.current);
                }
                stageTimerRef.current = window.setTimeout(() => {
                  stageTimerRef.current = null;
                  setActiveStage(nextIdx);
                  setCaptionBlur(false);
                }, 100);
              }
            },
          },
        });

        const wipeStarts = [0.25, 1.3, 2.35];
        frames.forEach((frame, i) => {
          if (i === 0) return;
          tl.fromTo(
            frame,
            { clipPath: 'inset(0 0 0 100%)' },
            { clipPath: 'inset(0 0 0 0%)', ease: 'none', duration: 0.8 },
            wipeStarts[i - 1]
          );
        });
        tl.set({}, {}, 3.5);
      }

      if (bentoGridRef.current) {
        gsap.from('.reveal-tile', {
          y: 28,
          scale: 0.96,
          opacity: 0,
          duration: 0.65,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: bentoGridRef.current,
            start: 'top 82%',
            once: true,
          },
        });
      }
    });

    return () => {
      if (stageTimerRef.current !== null) {
        window.clearTimeout(stageTimerRef.current);
        stageTimerRef.current = null;
      }
      cleanupHeroGl();
      cleanupSpecsGl();
      gsapCtx.revert();
      if (tiltTicker) gsap.ticker.remove(tiltTicker);
      if (lenisTicker) gsap.ticker.remove(lenisTicker);
      lenis?.destroy();
      lenisRef.current = null;
      heroStage?.removeEventListener('pointermove', onHeroMove);
      heroStage?.removeEventListener('pointerleave', onHeroLeave);
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && drawerOpen) {
        setDrawerOpen(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen]);

  const scrollToSection = (id: string) => {
    const target = document.getElementById(id);
    if (!target) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, { offset: -64 });
    } else {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const selectStage = (idx: number) => {
    stageIdxRef.current = idx;
    setCaptionBlur(true);
    if (stageTimerRef.current !== null) {
      window.clearTimeout(stageTimerRef.current);
    }
    stageTimerRef.current = window.setTimeout(() => {
      stageTimerRef.current = null;
      setActiveStage(idx);
      setCaptionBlur(false);
    }, 110);
    frameRefs.current.forEach((frame, i) => {
      if (!frame) return;
      frame.style.clipPath =
        i <= idx ? 'inset(0 0 0 0%)' : 'inset(0 0 0 100%)';
    });
  };

  const updateSplit = (pct: number, animate: boolean) => {
    const clamped = Math.max(0, Math.min(100, pct));
    setSplitAnimate(animate);
    setSplitPct(clamped);
  };

  const handleCompPointerDown = (e: {
    currentTarget: HTMLDivElement;
    pointerId: number;
    clientX: number;
  }) => {
    isDraggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    const rect = e.currentTarget.getBoundingClientRect();
    updateSplit(((e.clientX - rect.left) / rect.width) * 100, false);
  };

  const handleCompPointerMove = (e: {
    currentTarget: HTMLDivElement;
    clientX: number;
  }) => {
    if (!isDraggingRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    updateSplit(((e.clientX - rect.left) / rect.width) * 100, false);
  };

  const handleCompPointerUp = () => {
    isDraggingRef.current = false;
  };

  const activeProduct = useMemo(
    () =>
      CATALOG_PRODUCTS.find((p) => p.id === selectedProductId) ??
      CATALOG_PRODUCTS[0],
    [selectedProductId]
  );

  const activeEditionMeta = useMemo(
    () =>
      EDITION_OPTIONS.find((e) => e.id === selectedEdition) ??
      EDITION_OPTIONS[0],
    [selectedEdition]
  );

  const configuredBasePrice =
    selectedStore === 'amazon'
      ? activeProduct.amazonPrice
      : activeProduct.flipkartPrice;
  const alternatePrice =
    selectedStore === 'amazon'
      ? activeProduct.flipkartPrice
      : activeProduct.amazonPrice;
  const configuredPrice = configuredBasePrice + activeEditionMeta.priceDelta;
  const priceSavings = alternatePrice - configuredBasePrice;

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return CATALOG_PRODUCTS.filter((p) => {
      if (categoryFilter !== 'all' && p.category !== categoryFilter) {
        return false;
      }
      if (storeFilter === 'amazon-best' && p.amazonPrice > p.flipkartPrice) {
        return false;
      }
      if (storeFilter === 'flipkart-best' && p.flipkartPrice >= p.amazonPrice) {
        return false;
      }
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.categoryLabel.toLowerCase().includes(q) ||
        p.tagline.toLowerCase().includes(q)
      );
    });
  }, [categoryFilter, storeFilter, searchQuery]);

  const addProductToBag = (
    product: ProductItem,
    store: StoreId,
    edition: EditionId
  ) => {
    setOrderReceipt(null);
    const editionObj =
      EDITION_OPTIONS.find((e) => e.id === edition) ?? EDITION_OPTIONS[0];
    const base =
      store === 'amazon' ? product.amazonPrice : product.flipkartPrice;
    const unitPrice = base + editionObj.priceDelta;

    setBag((prev) => {
      const idx = prev.findIndex(
        (item) =>
          item.productId === product.id &&
          item.store === store &&
          item.edition === edition
      );
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], qty: next[idx].qty + 1 };
        return next;
      }
      return [
        ...prev,
        {
          productId: product.id,
          name: product.name,
          imageSrc: product.imageSrc,
          svgVariant: product.svgVariant,
          store,
          edition,
          unitPrice,
          qty: 1,
        },
      ];
    });
    setDrawerOpen(true);
  };

  const configureProduct = (product: ProductItem) => {
    const bestStore: StoreId =
      product.amazonPrice <= product.flipkartPrice ? 'amazon' : 'flipkart';
    setSelectedProductId(product.id);
    setSelectedStore(bestStore);
    setSelectedEdition('standard');
    scrollToSection('order');
  };

  const updateBagQty = (idx: number, delta: number) => {
    setOrderReceipt(null);
    setBag((prev) => {
      const next = [...prev];
      const updatedQty = next[idx].qty + delta;
      if (updatedQty <= 0) {
        next.splice(idx, 1);
      } else {
        next[idx] = { ...next[idx], qty: updatedQty };
      }
      return next;
    });
  };

  const totalQty = bag.reduce((sum, item) => sum + item.qty, 0);
  const totalPrice = bag.reduce(
    (sum, item) => sum + item.unitPrice * item.qty,
    0
  );

  const handleCheckout = () => {
    if (bag.length === 0) return;
    setOrderReceipt({
      orderId: `CL-${Math.floor(4000 + Math.random() * 5999)}`,
      total: totalPrice,
      count: totalQty,
      payment: paymentMethod,
    });
    setBag([]);
  };

  const activeHero = HERO_SPOTLIGHTS[heroIdx];

  return (
    <>
      <div className="grain-overlay" aria-hidden="true" />

      {/* Strictly compliant 3-Zone Top Bar Contract */}
      <header className="site-header" id="site-header">
        <div className="container header-inner">
          <a href="#hero" className="brand-lockup" aria-label="Cartloom Home">
            <svg
              className="brand-mark"
              width="22"
              height="18"
              viewBox="0 0 24 20"
              fill="none"
              aria-hidden="true"
            >
              <rect
                x="2"
                y="5"
                width="20"
                height="13"
                rx="2.5"
                stroke="currentColor"
                strokeWidth="2"
              />
              <path
                d="M7 5V4C7 2.34315 8.34315 1 10 1H14C15.6569 1 17 2.34315 17 4V5"
                stroke="currentColor"
                strokeWidth="2"
              />
            </svg>
            <span>Cartloom</span>
          </a>

          <nav className="header-nav" aria-label="Primary">
            <a href="#showcase" className="nav-link">
              Showcase
            </a>
            <a href="#compare" className="nav-link">
              Compare
            </a>
            <a href="#collections" className="nav-link">
              Collections
            </a>
            <a href="#catalog-grid" className="nav-link">
              Catalog
            </a>
          </nav>

          <div className="header-action">
            <button
              type="button"
              className="bag-cta-btn"
              id="bag-trigger"
              aria-label="Open shopping bag"
              onClick={() => setDrawerOpen(true)}
            >
              <span>Bag</span>
              <span className="bag-count-inline" id="bag-count">
                {totalQty}
              </span>
            </button>
          </div>
        </div>
      </header>

      <main>
        {/* SECTION 1: Asymmetric Split Hero */}
        <section id="hero" className="hero">
          <canvas
            ref={heroCanvasRef}
            id="hero-gl-canvas"
            className="hero-canvas"
            aria-hidden="true"
          />

          <div className="container hero-grid">
            <div className="hero-copy">
              <div className="hero-kicker">
                <span>Amazon.in</span>
                <span aria-hidden="true">·</span>
                <span>Flipkart</span>
                <span aria-hidden="true">·</span>
                <span>Unified Marketplace</span>
              </div>
              <h1 className="hero-title">
                Shop Amazon &amp; Flipkart. In one place.
              </h1>
              <p className="hero-sub">
                Browse curated electronics, home appliances, audio, and everyday
                carry across both marketplaces—compare real-time prices and
                delivery speeds before checking out in one cart.
              </p>

              <div className="hero-actions">
                <a href="#catalog-grid" className="btn btn-primary">
                  Browse Catalog
                </a>
                <a href="#compare" className="btn btn-ghost">
                  Compare Stores
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 256 256"
                    fill="none"
                    aria-hidden="true"
                  >
                    <line
                      x1="64"
                      y1="64"
                      x2="192"
                      y2="192"
                      stroke="currentColor"
                      strokeWidth="20"
                      strokeLinecap="round"
                    />
                    <polyline
                      points="88 192 192 192 192 88"
                      stroke="currentColor"
                      strokeWidth="20"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </a>
              </div>

              <div className="hero-store-summary">
                <div>
                  <span className="hero-stat-label">
                    Verified catalog synced daily
                  </span>
                  <strong className="hero-stat-value">
                    14,200+ Listings
                  </strong>
                </div>
                <div>
                  <span className="hero-stat-label">
                    Avg. cross-store savings (Q4 2026)
                  </span>
                  <strong className="hero-stat-value">18% Lower Total</strong>
                </div>
              </div>
            </div>

            <div className="hero-stage" ref={heroStageRef} id="hero-stage">
              <div
                className="flask-tilt-wrap"
                ref={tiltWrapRef}
                id="flask-tilt-wrap"
              >
                <div className="hero-frame-card">
                  <ProductVisual
                    src={activeHero.src}
                    alt={activeHero.alt}
                    className="hero-stage-img"
                    title={activeHero.name}
                  />
                  <div className="hero-stage-scrim">
                    <div>
                      <div className="hero-stage-name">{activeHero.name}</div>
                      <div className="hero-stage-stores">
                        {activeHero.stores}
                      </div>
                    </div>
                    <div className="hero-stage-prices">
                      <span>
                        Amazon {formatINR(activeHero.amazonPrice)}
                      </span>
                      <strong>
                        Flipkart {formatINR(activeHero.flipkartPrice)}
                      </strong>
                    </div>
                  </div>
                </div>
              </div>
              <div
                className="flask-shadow"
                ref={shadowRef}
                aria-hidden="true"
              />

              <div
                className="hero-swatches"
                role="tablist"
                aria-label="Featured storefront categories"
              >
                {HERO_SPOTLIGHTS.map((item, idx) => {
                  const isActive = heroIdx === idx;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      className={`swatch-btn${isActive ? ' is-active' : ''}`}
                      aria-selected={isActive}
                      onClick={() => setHeroIdx(idx)}
                    >
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 2: Pinned 4-Angle Marketplace Showcase */}
        <section id="showcase" ref={showcaseRef} className="showcase-pin">
          <div className="showcase-viewport" id="showcase-viewport">
            <div className="showcase-frames" id="showcase-frames">
              {SHOWCASE_STAGES.map((stage, i) => (
                <figure
                  key={stage.title}
                  ref={(el: HTMLElement | null) => {
                    frameRefs.current[i] = el;
                  }}
                  className={`showcase-frame${i === 0 ? ' is-active' : ''}`}
                  data-index={i}
                >
                  <img
                    src={stage.src}
                    alt={stage.alt}
                    className="showcase-img"
                    referrerPolicy="no-referrer"
                  />
                </figure>
              ))}
            </div>

            <div className="showcase-hud">
              <div
                className={`showcase-caption${captionBlur ? ' is-blurring' : ''}`}
                id="showcase-caption"
              >
                <h2 className="caption-title" id="caption-title">
                  {SHOWCASE_STAGES[activeStage].title}
                </h2>
                <p className="caption-sub" id="caption-sub">
                  {SHOWCASE_STAGES[activeStage].sub}
                </p>
              </div>

              <div
                className="showcase-dots"
                role="tablist"
                aria-label="Marketplace showcase categories"
              >
                {SHOWCASE_STAGES.map((stage, i) => (
                  <button
                    key={stage.title}
                    type="button"
                    role="tab"
                    aria-selected={activeStage === i}
                    className={`stage-dot${activeStage === i ? ' is-active' : ''}`}
                    aria-label={stage.title}
                    onClick={() => selectStage(i)}
                  />
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 3: Interactive Amazon vs. Flipkart Comparison Slider */}
        <section id="compare" className="thermal-section">
          <div className="container thermal-grid">
            <div
              className="comparison-wrap"
              ref={compWrapRef}
              id="comparison-wrap"
              onPointerDown={handleCompPointerDown}
              onPointerMove={handleCompPointerMove}
              onPointerUp={handleCompPointerUp}
              onPointerCancel={handleCompPointerUp}
            >
              <div className="comparison-layer comparison-hot">
                <img
                  src={HERO_MEDIA.home}
                  alt="Home and kitchen setup sourced via Flipkart Plus Assured"
                  className="comparison-img"
                  referrerPolicy="no-referrer"
                />
                <span className="comparison-label comparison-label-right">
                  Flipkart Plus · Home &amp; Living
                </span>
              </div>

              <div
                className="comparison-layer comparison-cold"
                id="comparison-cold"
                style={{
                  clipPath: `inset(0 ${100 - splitPct}% 0 0)`,
                  transition: splitAnimate
                    ? 'clip-path 380ms var(--ease-out)'
                    : 'none',
                }}
              >
                <img
                  src={HERO_MEDIA.electronics}
                  alt="Electronics workstation setup fulfilled via Amazon Prime"
                  className="comparison-img"
                  referrerPolicy="no-referrer"
                />
                <span className="comparison-label comparison-label-left">
                  Amazon Prime · Electronics
                </span>
              </div>

              <div
                className={`comparison-handle${
                  splitPct <= 2 || splitPct >= 98 ? ' is-edge' : ''
                }`}
                id="comparison-handle"
                role="slider"
                tabIndex={0}
                aria-label="Compare Amazon and Flipkart collections"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(splitPct)}
                style={{
                  left: `clamp(22px, ${splitPct}%, calc(100% - 22px))`,
                  transition: splitAnimate
                    ? 'left 380ms var(--ease-out)'
                    : 'none',
                }}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowLeft') updateSplit(splitPct - 8, true);
                  if (e.key === 'ArrowRight') updateSplit(splitPct + 8, true);
                }}
              >
                <div className="handle-line" />
                <div className="handle-knob">
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 256 256"
                    fill="none"
                    aria-hidden="true"
                  >
                    <polyline
                      points="176 144 208 176 176 208"
                      stroke="currentColor"
                      strokeWidth="20"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <line
                      x1="48"
                      y1="176"
                      x2="208"
                      y2="176"
                      stroke="currentColor"
                      strokeWidth="20"
                      strokeLinecap="round"
                    />
                    <polyline
                      points="80 112 48 80 80 48"
                      stroke="currentColor"
                      strokeWidth="20"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <line
                      x1="208"
                      y1="80"
                      x2="48"
                      y2="80"
                      stroke="currentColor"
                      strokeWidth="20"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>
              </div>
            </div>

            <div className="thermal-copy">
              <h2 className="section-title">
                Amazon or Flipkart. Pick the best offer.
              </h2>
              <p className="section-sub">
                Slide across storefronts to weigh Prime next-day dispatch against
                Flipkart Plus Assured pricing, instant bank offers, and verified
                replacement terms.
              </p>

              <div
                className="segmented-control"
                role="tablist"
                aria-label="Marketplace comparison focus"
              >
                <button
                  type="button"
                  role="tab"
                  className={`seg-btn${splitPct >= 98 ? ' is-active' : ''}`}
                  aria-selected={splitPct >= 98}
                  onClick={() => updateSplit(100, true)}
                >
                  Amazon Picks
                </button>
                <button
                  type="button"
                  role="tab"
                  className={`seg-btn${splitPct <= 2 ? ' is-active' : ''}`}
                  aria-selected={splitPct <= 2}
                  onClick={() => updateSplit(0, true)}
                >
                  Flipkart Picks
                </button>
              </div>

              <div className="thermal-metrics">
                <div className="metric-item">
                  <span className="metric-value">24h</span>
                  <span className="metric-label">Express dispatch window</span>
                </div>
                <div className="metric-item">
                  <span className="metric-value">100%</span>
                  <span className="metric-label">Brand warranty verified</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 4: Asymmetric 3-Tile Editorial Bento */}
        <section id="collections" className="bento-section">
          <div className="container">
            <div className="section-header-stack">
              <h2 className="section-title">Curated across categories.</h2>
            </div>

            <div className="bento-grid" ref={bentoGridRef}>
              <button
                type="button"
                className="bento-tile bento-tall reveal-tile"
                onClick={() => {
                  setCategoryFilter('audio');
                  scrollToSection('catalog-grid');
                }}
              >
                <img
                  src={HERO_MEDIA.headphones}
                  alt="Matte slate wireless studio headphones on travertine stone"
                  className="bento-img"
                  referrerPolicy="no-referrer"
                />
                <div className="bento-footer">
                  <h3 className="bento-title">Studio Audio &amp; Acoustics</h3>
                  <p className="bento-sub">
                    Active noise-canceling headphones and DAC gear across both
                    stores
                  </p>
                </div>
              </button>

              <button
                type="button"
                className="bento-tile bento-top reveal-tile"
                onClick={() => {
                  setCategoryFilter('electronics');
                  scrollToSection('catalog-grid');
                }}
              >
                <img
                  src={HERO_MEDIA.watch}
                  alt="Titanium smartwatch with olive woven strap and wireless dock"
                  className="bento-img"
                  referrerPolicy="no-referrer"
                />
                <div className="bento-footer">
                  <h3 className="bento-title">Wearables &amp; Smart Tech</h3>
                  <p className="bento-sub">
                    Titanium watches, workstations, and mechanical peripherals
                  </p>
                </div>
              </button>

              <article className="bento-tile bento-bottom reveal-tile">
                <canvas
                  ref={specsCanvasRef}
                  id="specs-gl-canvas"
                  className="specs-canvas"
                  aria-hidden="true"
                />
                <div className="bento-footer bento-footer-specs">
                  <div>
                    <h3 className="bento-title">Multi-Store Routing</h3>
                    <p className="bento-sub">
                      Amazon.in &amp; Flipkart inventory synced live
                    </p>
                  </div>
                  <span className="bento-meta-text tabular-nums">
                    2 Stores · 1 Bag
                  </span>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* SECTION 5: Interactive Marketplace Configurator & All-Product Catalog */}
        <section id="order" className="order-section">
          <div className="container">
            <div className="order-grid">
              <div className="order-preview" id="order-preview">
                <div
                  className="order-preview-scale-wrap"
                  style={{
                    transform: `scale(${activeEditionMeta.scale})`,
                  }}
                >
                  <ProductVisual
                    src={activeProduct.imageSrc}
                    svgVariant={activeProduct.svgVariant}
                    alt={activeProduct.imageAlt}
                    className="order-preview-img"
                    title={activeProduct.name}
                  />
                </div>
              </div>

              <div className="order-panel">
                <div className="order-kicker">
                  <span>{activeProduct.categoryLabel}</span>
                  <span aria-hidden="true"> · </span>
                  <span>Direct Storefront Configurator</span>
                </div>
                <h2 className="section-title">{activeProduct.name}</h2>
                <div className="order-price-row">
                  <p className="order-price" id="order-price">
                    {formatINR(configuredPrice)}
                  </p>
                  <span className="order-savings-note">
                    {priceSavings > 0
                      ? `Saves ${formatINR(priceSavings)} vs. ${
                          selectedStore === 'amazon' ? 'Flipkart' : 'Amazon.in'
                        }`
                      : priceSavings === 0
                        ? 'Same price on both stores'
                        : `${formatINR(Math.abs(priceSavings))} lower on ${
                            selectedStore === 'amazon'
                              ? 'Flipkart'
                              : 'Amazon.in'
                          }`}
                  </span>
                </div>

                <div className="config-group">
                  <span className="config-label">Marketplace Channel</span>
                  <div className="option-row">
                    <button
                      type="button"
                      className={`pill-option${
                        selectedStore === 'amazon' ? ' is-active' : ''
                      }`}
                      onClick={() => setSelectedStore('amazon')}
                    >
                      Amazon.in · {formatINR(activeProduct.amazonPrice)}
                    </button>
                    <button
                      type="button"
                      className={`pill-option${
                        selectedStore === 'flipkart' ? ' is-active' : ''
                      }`}
                      onClick={() => setSelectedStore('flipkart')}
                    >
                      Flipkart · {formatINR(activeProduct.flipkartPrice)}
                    </button>
                  </div>
                </div>

                <div className="config-group">
                  <span className="config-label">Edition</span>
                  <div className="option-row">
                    {EDITION_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        className={`pill-option${
                          selectedEdition === opt.id ? ' is-active' : ''
                        }`}
                        onClick={() => setSelectedEdition(opt.id)}
                      >
                        {opt.label}
                        {opt.priceDelta > 0
                          ? ` (+${formatINR(opt.priceDelta)})`
                          : ''}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="spec-list">
                  <div className="spec-row">
                    <span className="spec-key">Fulfillment ETA</span>
                    <span className="spec-val">
                      {selectedStore === 'amazon'
                        ? activeProduct.amazonEta
                        : activeProduct.flipkartEta}
                    </span>
                  </div>
                  <div className="spec-row">
                    <span className="spec-key">Return Window</span>
                    <span className="spec-val">
                      {activeProduct.returnPolicy}
                    </span>
                  </div>
                  <div className="spec-row">
                    <span className="spec-key">Warranty</span>
                    <span className="spec-val">{activeProduct.warranty}</span>
                  </div>
                </div>

                <button
                  type="button"
                  className="btn btn-primary btn-full"
                  id="add-to-bag-btn"
                  onClick={() =>
                    addProductToBag(
                      activeProduct,
                      selectedStore,
                      selectedEdition
                    )
                  }
                >
                  Add to Bag — {formatINR(configuredPrice)}
                </button>
              </div>
            </div>

            {/* All-Product Catalog Grid */}
            <div id="catalog-grid" className="catalog-divider">
              <div className="section-header-stack">
                <div>
                  <h2 className="section-title">All Products</h2>
                  <p className="section-sub">
                    Compare every product across Amazon.in and Flipkart. Select
                    any item to customize or add the lowest-priced option
                    directly to your bag.
                  </p>
                </div>
              </div>

              <div className="catalog-toolbar">
                <div
                  className="catalog-tabs"
                  role="tablist"
                  aria-label="Filter products by category"
                >
                  {CATEGORY_TABS.map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={categoryFilter === tab.id}
                      className={`catalog-tab-btn${
                        categoryFilter === tab.id ? ' is-active' : ''
                      }`}
                      onClick={() => setCategoryFilter(tab.id)}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                <div className="catalog-search-row">
                  <div className="catalog-tabs" role="group" aria-label="Filter by store advantage">
                    <button
                      type="button"
                      className={`catalog-tab-btn${
                        storeFilter === 'all' ? ' is-active' : ''
                      }`}
                      onClick={() => setStoreFilter('all')}
                    >
                      All Deals
                    </button>
                    <button
                      type="button"
                      className={`catalog-tab-btn${
                        storeFilter === 'amazon-best' ? ' is-active' : ''
                      }`}
                      onClick={() => setStoreFilter('amazon-best')}
                    >
                      Amazon Lowest
                    </button>
                    <button
                      type="button"
                      className={`catalog-tab-btn${
                        storeFilter === 'flipkart-best' ? ' is-active' : ''
                      }`}
                      onClick={() => setStoreFilter('flipkart-best')}
                    >
                      Flipkart Lowest
                    </button>
                  </div>

                  <div className="search-input-wrap">
                    <svg
                      className="search-icon"
                      width="16"
                      height="16"
                      viewBox="0 0 256 256"
                      fill="none"
                      aria-hidden="true"
                    >
                      <circle
                        cx="116"
                        cy="116"
                        r="84"
                        stroke="currentColor"
                        strokeWidth="20"
                      />
                      <line
                        x1="175.4"
                        y1="175.4"
                        x2="224"
                        y2="224"
                        stroke="currentColor"
                        strokeWidth="20"
                        strokeLinecap="round"
                      />
                    </svg>
                    <input
                      type="search"
                      className="catalog-search-input"
                      placeholder="Search products..."
                      aria-label="Search products"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              {filteredProducts.length === 0 ? (
                <div className="catalog-empty">
                  <p>No products match your current filters.</p>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    style={{ marginTop: 16 }}
                    onClick={() => {
                      setCategoryFilter('all');
                      setStoreFilter('all');
                      setSearchQuery('');
                    }}
                  >
                    Reset Filters
                  </button>
                </div>
              ) : (
                <div className="catalog-grid">
                  {filteredProducts.map((product) => {
                    const bestStore: StoreId =
                      product.amazonPrice <= product.flipkartPrice
                        ? 'amazon'
                        : 'flipkart';
                    const bestPrice =
                      bestStore === 'amazon'
                        ? product.amazonPrice
                        : product.flipkartPrice;

                    return (
                      <article key={product.id} className="product-card">
                        <div className="product-card-media">
                          <ProductVisual
                            src={product.imageSrc}
                            svgVariant={product.svgVariant}
                            alt={product.imageAlt}
                            title={product.name}
                          />
                        </div>

                        <div className="product-card-body">
                          <div className="product-card-meta">
                            <span>{product.categoryLabel}</span>
                            <span aria-hidden="true">·</span>
                            <span>
                              {bestStore === 'amazon'
                                ? 'Lowest on Amazon'
                                : 'Lowest on Flipkart'}
                            </span>
                          </div>

                          <h3 className="product-card-title">{product.name}</h3>

                          <div className="product-price-compare">
                            <div
                              className={`store-quote${
                                bestStore === 'amazon' ? ' is-best' : ''
                              }`}
                            >
                              <span className="store-quote-name">
                                Amazon.in · {product.amazonEta}
                              </span>
                              <span className="store-quote-price">
                                {formatINR(product.amazonPrice)}
                              </span>
                            </div>
                            <div
                              className={`store-quote${
                                bestStore === 'flipkart' ? ' is-best' : ''
                              }`}
                            >
                              <span className="store-quote-name">
                                Flipkart · {product.flipkartEta}
                              </span>
                              <span className="store-quote-price">
                                {formatINR(product.flipkartPrice)}
                              </span>
                            </div>
                          </div>

                          <div className="product-card-actions">
                            <button
                              type="button"
                              className="btn btn-ghost btn-sm"
                              onClick={() => configureProduct(product)}
                            >
                              Configure
                            </button>
                            <button
                              type="button"
                              className="btn btn-primary btn-sm"
                              onClick={() =>
                                addProductToBag(product, bestStore, 'standard')
                              }
                            >
                              Add · {formatINR(bestPrice)}
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <div className="footer-left">
            <span className="footer-brand">Cartloom</span>
            <span>Unified Amazon &amp; Flipkart Shopping</span>
          </div>
          <div className="footer-right">
            <button
              type="button"
              className="theme-switch-btn"
              id="theme-toggle"
              aria-label="Toggle color theme"
              onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
            >
              <span>{theme === 'light' ? 'Dark Mode' : 'Light Mode'}</span>
            </button>
            <span>© 2026 Cartloom</span>
          </div>
        </div>
      </footer>

      {/* Slide-Over Shopping Bag Drawer */}
      <div
        className="drawer-backdrop"
        id="drawer-backdrop"
        hidden={!drawerOpen}
        onClick={() => setDrawerOpen(false)}
      />
      <aside
        className="bag-drawer"
        id="bag-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawer-title"
        hidden={!drawerOpen}
      >
        <div className="drawer-header">
          <h2 id="drawer-title" className="drawer-title">
            Shopping Bag
          </h2>
          <button
            type="button"
            className="icon-btn"
            id="drawer-close"
            aria-label="Close bag"
            onClick={() => setDrawerOpen(false)}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 256 256"
              fill="none"
              aria-hidden="true"
            >
              <line
                x1="200"
                y1="56"
                x2="56"
                y2="200"
                stroke="currentColor"
                strokeWidth="20"
                strokeLinecap="round"
              />
              <line
                x1="200"
                y1="200"
                x2="56"
                y2="56"
                stroke="currentColor"
                strokeWidth="20"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>

        <div className="drawer-body" id="drawer-body">
          {orderReceipt ? (
            <div className="order-confirmed-card">
              <h3 className="order-confirmed-title">
                Order #{orderReceipt.orderId} Confirmed
              </h3>
              <p className="order-confirmed-sub">
                Preparing multi-store dispatch for {orderReceipt.count}{' '}
                {orderReceipt.count === 1 ? 'item' : 'items'} totaling{' '}
                <strong className="tabular-nums">
                  {formatINR(orderReceipt.total)}
                </strong>{' '}
                via{' '}
                {orderReceipt.payment === 'cod'
                  ? 'Cash on Delivery'
                  : 'UPI / Card'}
                .
              </p>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                style={{ marginTop: 18 }}
                onClick={() => {
                  setOrderReceipt(null);
                  setDrawerOpen(false);
                }}
              >
                Continue Shopping
              </button>
            </div>
          ) : bag.length === 0 ? (
            <div className="drawer-empty" id="drawer-empty">
              <p>Your unified shopping bag is empty.</p>
              <a
                href="#catalog-grid"
                className="btn btn-primary btn-sm"
                id="drawer-empty-cta"
                onClick={() => setDrawerOpen(false)}
              >
                Browse Catalog
              </a>
            </div>
          ) : (
            <div className="drawer-items" id="drawer-items">
              {bag.map((item, idx) => {
                const edLabel =
                  EDITION_OPTIONS.find((e) => e.id === item.edition)?.label ??
                  'Standard';
                return (
                  <div
                    key={`${item.productId}-${item.store}-${item.edition}`}
                    className="bag-item"
                  >
                    <div className="bag-item-thumb-wrap">
                      <ProductVisual
                        src={item.imageSrc}
                        svgVariant={item.svgVariant}
                        alt={item.name}
                        className="bag-item-thumb"
                        title={item.name}
                      />
                    </div>
                    <div className="bag-item-info">
                      <div className="bag-item-name">{item.name}</div>
                      <div className="bag-item-meta">
                        {item.store === 'amazon' ? 'Amazon.in' : 'Flipkart'} ·{' '}
                        {edLabel} · {formatINR(item.unitPrice)}
                      </div>
                      <div className="bag-qty-row">
                        <button
                          type="button"
                          className="qty-btn"
                          aria-label="Decrease quantity"
                          onClick={() => updateBagQty(idx, -1)}
                        >
                          -
                        </button>
                        <span className="bag-qty">{item.qty}</span>
                        <button
                          type="button"
                          className="qty-btn"
                          aria-label="Increase quantity"
                          onClick={() => updateBagQty(idx, 1)}
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div
          className="drawer-footer"
          id="drawer-footer"
          hidden={bag.length === 0}
        >
          <div className="checkout-payment-group">
            <span className="checkout-payment-label">Payment Terms</span>
            <div className="option-row">
              <button
                type="button"
                className={`pill-option${
                  paymentMethod === 'upi' ? ' is-active' : ''
                }`}
                style={{ minHeight: 36, padding: '6px 14px', fontSize: 13 }}
                onClick={() => setPaymentMethod('upi')}
              >
                UPI / Card
              </button>
              <button
                type="button"
                className={`pill-option${
                  paymentMethod === 'cod' ? ' is-active' : ''
                }`}
                style={{ minHeight: 36, padding: '6px 14px', fontSize: 13 }}
                onClick={() => setPaymentMethod('cod')}
              >
                Cash on Delivery
              </button>
            </div>
          </div>

          <div className="drawer-total-row">
            <span>Subtotal</span>
            <span className="drawer-total" id="drawer-total">
              {formatINR(totalPrice)}
            </span>
          </div>
          <p className="drawer-delivery-note">
            {totalPrice >= 999
              ? 'Free express delivery unlocked across Amazon & Flipkart.'
              : `Add ${formatINR(999 - totalPrice)} more for free express shipping.`}
          </p>
          <button
            type="button"
            className="btn btn-primary btn-full"
            id="checkout-btn"
            onClick={handleCheckout}
          >
            Place Order · {formatINR(totalPrice)}
          </button>
        </div>
      </aside>
    </>
  );
}
