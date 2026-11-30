import { useEffect } from 'react';

const clamp = (v, min, max) => (v < min ? min : v > max ? max : v);
const easeOutQuart = (t) => 1 - Math.pow(1 - t, 4);

let activeCancel = null;
let syncTargetFn = null;

export function smoothScrollTo(target, { offset = -84, duration = 920 } = {}) {
  const maxScroll = Math.max(
    0,
    document.documentElement.scrollHeight - window.innerHeight
  );

  let destY = 0;
  if (typeof target === 'number') {
    destY = clamp(target, 0, maxScroll);
  } else if (typeof target === 'string') {
    if (target === '#' || target === '#top') {
      destY = 0;
    } else {
      const el = document.querySelector(target);
      if (!el) return;
      const rect = el.getBoundingClientRect();
      destY = clamp(window.scrollY + rect.top + offset, 0, maxScroll);
    }
  } else if (target instanceof Element) {
    const rect = target.getBoundingClientRect();
    destY = clamp(window.scrollY + rect.top + offset, 0, maxScroll);
  }

  if (activeCancel) {
    activeCancel();
    activeCancel = null;
  }

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || duration <= 0) {
    window.scrollTo(0, destY);
    if (syncTargetFn) syncTargetFn(destY);
    return;
  }

  const startY = window.scrollY || window.pageYOffset || 0;
  const delta = destY - startY;
  if (Math.abs(delta) < 1) {
    if (syncTargetFn) syncTargetFn(destY);
    return;
  }

  const startTime = performance.now();
  let rafId = null;
  let cancelled = false;

  const cancel = () => {
    cancelled = true;
    if (rafId) cancelAnimationFrame(rafId);
  };
  activeCancel = cancel;

  const step = (now) => {
    if (cancelled) return;
    const elapsed = now - startTime;
    const t = clamp(elapsed / duration, 0, 1);
    const nextY = startY + delta * easeOutQuart(t);
    window.scrollTo(0, nextY);
    if (syncTargetFn) syncTargetFn(nextY);

    if (t < 1) {
      rafId = requestAnimationFrame(step);
    } else {
      activeCancel = null;
    }
  };

  rafId = requestAnimationFrame(step);
}

function hasInnerScroll(target, deltaX, deltaY) {
  let el = target instanceof Element ? target : null;
  while (el && el !== document.body && el !== document.documentElement) {
    if (el.hasAttribute('data-native-scroll')) return true;
    const style = window.getComputedStyle(el);
    if (Math.abs(deltaY) >= Math.abs(deltaX)) {
      const oy = style.overflowY;
      if ((oy === 'auto' || oy === 'scroll') && el.scrollHeight > el.clientHeight + 2) {
        const atTop = el.scrollTop <= 0 && deltaY < 0;
        const atBottom =
          el.scrollTop + el.clientHeight >= el.scrollHeight - 1 && deltaY > 0;
        if (!atTop && !atBottom) return true;
      }
    } else {
      const ox = style.overflowX;
      if ((ox === 'auto' || ox === 'scroll') && el.scrollWidth > el.clientWidth + 2) {
        return true;
      }
    }
    el = el.parentElement;
  }
  return false;
}

export function useSmoothScroll({ locked = false } = {}) {
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isTouchPrimary = window.matchMedia('(pointer: coarse)').matches;

    let currentY = window.scrollY || window.pageYOffset || 0;
    let targetY = currentY;
    let wheelRaf = null;
    let lastTime = performance.now();
    let isProgrammatic = false;

    syncTargetFn = (y) => {
      currentY = y;
      targetY = y;
    };

    const stopWheelRaf = () => {
      if (wheelRaf) {
        cancelAnimationFrame(wheelRaf);
        wheelRaf = null;
      }
    };

    const tickWheel = (now) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const maxScroll = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight
      );
      targetY = clamp(targetY, 0, maxScroll);

      const diff = targetY - currentY;
      if (Math.abs(diff) < 0.35) {
        currentY = targetY;
        isProgrammatic = true;
        window.scrollTo(0, currentY);
        isProgrammatic = false;
        wheelRaf = null;
        return;
      }

      const factor = 1 - Math.exp(-11.5 * dt);
      currentY += diff * factor;
      isProgrammatic = true;
      window.scrollTo(0, currentY);
      isProgrammatic = false;

      wheelRaf = requestAnimationFrame(tickWheel);
    };

    const onWheel = (e) => {
      if (reduce || isTouchPrimary || locked || e.ctrlKey || e.metaKey) return;
      if (hasInnerScroll(e.target, e.deltaX, e.deltaY)) return;

      e.preventDefault();

      if (activeCancel) {
        activeCancel();
        activeCancel = null;
      }

      let delta = e.deltaY;
      if (e.deltaMode === 1) delta *= 36;
      else if (e.deltaMode === 2) delta *= window.innerHeight;

      const maxScroll = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight
      );
      if (!wheelRaf) {
        currentY = window.scrollY || window.pageYOffset || 0;
        targetY = currentY;
      }
      targetY = clamp(targetY + delta, 0, maxScroll);

      if (!wheelRaf) {
        lastTime = performance.now();
        wheelRaf = requestAnimationFrame(tickWheel);
      }
    };

    const onNativeScroll = () => {
      if (isProgrammatic) return;
      const y = window.scrollY || window.pageYOffset || 0;
      if (!wheelRaf) {
        currentY = y;
        targetY = y;
      }
    };

    const onAnchorClick = (e) => {
      const anchor = e.target instanceof Element ? e.target.closest('a[href^="#"]') : null;
      if (!anchor) return;
      const href = anchor.getAttribute('href');
      if (!href || href.length < 1) return;
      if (href === '#main') return;

      const targetEl = href === '#' ? document.body : document.querySelector(href);
      if (!targetEl) return;

      e.preventDefault();
      stopWheelRaf();
      smoothScrollTo(href === '#' ? 0 : href, { offset: -84, duration: 920 });
      if (window.history && window.history.pushState) {
        window.history.pushState(null, '', href);
      }
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('scroll', onNativeScroll, { passive: true });
    document.addEventListener('click', onAnchorClick);

    return () => {
      stopWheelRaf();
      if (activeCancel) {
        activeCancel();
        activeCancel = null;
      }
      syncTargetFn = null;
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('scroll', onNativeScroll);
      document.removeEventListener('click', onAnchorClick);
    };
  }, [locked]);
}
