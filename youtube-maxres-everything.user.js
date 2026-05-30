// ==UserScript==
// @name         YouTube MaxRes Everything (with Fallback)
// @namespace    https://youtube.com/
// @version      6.0
// @description  Forces max resolution with automatic fallback for missing high-res assets.
// @author       Gemini
// @match        https://www.youtube.com/*
// @grant        none
// @run-at       document-start
// ==/UserScript==

(function () {
  'use strict';

  const THUMB_REGEX = /\/(hqdefault|mqdefault|default|hq720)\.jpg/;
  const GG_PHT_REGEX = /s\d+-c-k-c0x00ffffff-no-rj/;
  const MAX_THUMB = '/maxresdefault.jpg';
  const SAFE_THUMB = '/hqdefault.jpg'; // Reliable fallback
  const MAX_AVATAR = 's1080-c-k-c0x00ffffff-no-rj';

  function upgrade(img) {
    const src = img.src;
    if (!src || img.dataset.failed === 'true') return;

    let newSrc = src;

    if (src.includes('ytimg.com/vi/')) {
      if (!src.includes(MAX_THUMB)) {
        // Store original just in case, though hqdefault is a safer fallback
        img.dataset.original = src;
        newSrc = src.replace(THUMB_REGEX, MAX_THUMB);
      }
    } else if (src.includes('yt3.ggpht.com')) {
      if (GG_PHT_REGEX.test(src)) {
        img.dataset.original = src;
        newSrc = src.replace(GG_PHT_REGEX, MAX_AVATAR);
      }
    }

    if (newSrc !== src) {
      // Set up the fallback mechanism before changing the src
      img.onerror = function () {
        if (this.src.includes('maxresdefault.jpg')) {
          this.src = this.src.replace('maxresdefault.jpg', 'hqdefault.jpg');
        } else if (this.dataset.original) {
          this.src = this.dataset.original;
        }
        this.dataset.failed = 'true'; // Mark so we don't loop
        this.onerror = null; // Prevent infinite error loops
      };
      img.removeAttribute('srcset');
      img.src = newSrc;
    }
  }

  // Capture phase listener for efficiency
  window.addEventListener('load', (e) => {
    if (e.target.tagName === 'IMG') upgrade(e.target);
  }, true);

  // Observer for dynamic scrolling
  const observer = new MutationObserver((mutations) => {
    const process = () => {
      for (let i = 0; i < mutations.length; i++) {
        const m = mutations[i];
        if (m.addedNodes.length > 0) {
          for (let j = 0; j < m.addedNodes.length; j++) {
            const node = m.addedNodes[j];
            if (node.nodeType === 1) {
              if (node.tagName === 'IMG') upgrade(node);
              else {
                const imgs = node.getElementsByTagName('img');
                for (let k = 0; k < imgs.length; k++) upgrade(imgs[k]);
              }
            }
          }
        } else if (m.type === 'attributes' && !isUpdating) {
          upgrade(m.target);
        }
      }
    };

    if (window.requestIdleCallback) requestIdleCallback(process);
    else process();
  });

  let isUpdating = false;

  observer.observe(document.documentElement, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['src'],
  });
})();
