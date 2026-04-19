/**
 * controller.js
 * A bridge to interact with the DOM, console, and UI elements.
 */

window.controller = {
  click: (uid) => {
    const el = document.querySelector(`[data-uid="${uid}"]`) || document.getElementById(uid);
    if (!el) return { status: 'error', message: 'Element not found' };
    
    const beforeText = el.innerText;
    const beforeColor = window.getComputedStyle(el).backgroundColor;
    el.click();
    const afterColor = window.getComputedStyle(el).backgroundColor;
    const afterText = el.innerText;
    
    return {
      status: 'success',
      message: beforeColor !== afterColor ? 'button turned color' : 'did nothing / action performed',
      beforeColor,
      afterColor,
      textChanged: beforeText !== afterText,
      beforeText,
      afterText
    };
  },

  scroll: (amount = 100) => {
    window.scrollBy(0, amount);
    return { status: 'success', scrollY: window.scrollY, message: `Scrolled by ${amount}px` };
  },

  checkConsole: () => {
    return { status: 'success', logs: window._capturedLogs || [] };
  },

  getText: () => {
    return { status: 'success', text: document.body.innerText };
  },

  getGui: () => {
    const elements = Array.from(document.querySelectorAll('button, input, a, div[role="button"]'));
    return elements.map(el => {
      const rect = el.getBoundingClientRect();
      return {
        text: el.innerText || el.value,
        pos: { x: rect.left, y: rect.top, width: rect.width, height: rect.height },
        color: window.getComputedStyle(el).backgroundColor,
        tag: el.tagName
      };
    });
  },

  autoClicker: (uid, interval = 1000) => {
    if (window._autoClicker) clearInterval(window._autoClicker);
    window._autoClicker = setInterval(() => {
      const el = document.querySelector(`[data-uid="${uid}"]`) || document.getElementById(uid);
      if (el) el.click();
    }, interval);
    return { status: 'started', interval };
  },

  waitFor: (selector, timeout = 5000) => {
    return new Promise((resolve) => {
      const start = Date.now();
      const check = setInterval(() => {
        const el = document.querySelector(selector);
        if (el) { clearInterval(check); resolve(true); }
        if (Date.now() - start > timeout) { clearInterval(check); resolve(false); }
      }, 100);
    });
  },

  getStyles: (uid) => {
    const el = document.querySelector(`[data-uid="${uid}"]`) || document.getElementById(uid);
    if (!el) return null;
    const style = window.getComputedStyle(el);
    return {
      opacity: style.opacity,
      display: style.display,
      visibility: style.visibility,
      pointerEvents: style.pointerEvents
    };
  },

  monitorChanges: (uid) => {
    const el = document.querySelector(`[data-uid="${uid}"]`) || document.getElementById(uid);
    if (!el) return { status: 'error' };
    const observer = new MutationObserver(() => {
      console.log(`Update on ${uid}: ${el.innerText}`);
    });
    observer.observe(el, { childList: true, subtree: true, characterData: true });
    return { status: 'monitoring' };
  }
};

// Simple console capture
window._capturedLogs = [];
const originalLog = console.log;
console.log = (...args) => {
  window._capturedLogs.push(args.join(' '));
  originalLog.apply(console, args);
};
