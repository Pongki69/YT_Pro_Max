// ==UserScript==
// @name         YT Pro Max
// @namespace    https://github.com/Pongki69/youtube-thumbnail-enhancer
// @version      7.0
// @description  Upgrades all non-ad YouTube images to max resolution and automatically forces the highest playback quality on videos and Shorts
// @author       Pongki69
// @match        *://*.youtube.com/*
// @grant        none
// @run-at       document-start
// @homepageURL  https://github.com/Pongki69/youtube-thumbnail-enhancer
// @updateURL    https://raw.githubusercontent.com/Pongki69/youtube-thumbnail-enhancer/main/yt-pro-max.user.js
// @downloadURL  https://raw.githubusercontent.com/Pongki69/youtube-thumbnail-enhancer/main/yt-pro-max.user.js
// ==/UserScript==

(function () {
    'use strict';

    // =========================================================================
    // PART 1: MAX-RES IMAGES (ALL NON-AD IMAGES)
    // =========================================================================

    const statusCache = new Map();

    const AD_CONTAINER_SELECTOR = [
        'ytd-ad-slot-renderer',
        'ytd-display-ad-renderer',
        'ytd-companion-slot-renderer',
        'ytd-in-feed-ad-layout-renderer',
        'ytd-promoted-sparkles-web-renderer',
        'ytd-promoted-video-renderer',
        'ytd-banner-promo-renderer',
        'ytd-statement-banner-renderer',
        'ytm-promoted-sparkles-web-renderer',
        '#masthead-ad',
        '#player-ads',
        '.ytp-ad-module',
        '.ytd-merch-shelf-renderer'
    ].join(', ');

    const AD_URL_REGEX = /(doubleclick\.net|googlesyndication\.com|googleadservices\.com|\/an_webp\/|\/ad_status|pagead)/i;
    const THUMB_REGEX = /^https:\/\/i\.ytimg\.com\/vi(?:_webp)?\/([^\/]+)\/(hqdefault|mqdefault|default|hq720|sddefault|oar2|oardefault)\.(jpg|webp)/;
    const GOOGLE_IMG_REGEX = /^(https:\/\/(?:yt3|lh3)\.(?:ggpht|googleusercontent)\.com\/[^=]+)=(.*)$/;

    function isAdImage(img) {
        if (!img || !img.src) return true;
        if (AD_URL_REGEX.test(img.src)) return true;
        if (img.closest(AD_CONTAINER_SELECTOR)) return true;
        return false;
    }

    function getMaxResThumbUrl(videoId) {
        return `https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`;
    }

    function applySrc(img, url) {
        if (img.src !== url) {
            img.src = url;
        }
        if (img.hasAttribute('srcset')) {
            img.removeAttribute('srcset');
        }
    }

    function applyToAllMatchingThumbs(videoId) {
        const maxResUrl = getMaxResThumbUrl(videoId);
        document.querySelectorAll('img').forEach((el) => {
            if (isAdImage(el)) return;
            const match = el.src.match(THUMB_REGEX);
            if (match && match[1] === videoId) {
                applySrc(el, maxResUrl);
            }
        });
    }

    function upgradeGoogleHostedImage(img, baseUrl, params) {
        let upgradedParams;
        if (params.includes('fcrop64=')) {
            upgradedParams = params.replace(/([whs])\d+/g, (match, prefix) => {
                return prefix === 'w' ? 'w2560' : match;
            });
            if (!/w\d+/.test(upgradedParams)) {
                upgradedParams = `w2560-${upgradedParams}`;
            }
        } else if (/[whs]\d+/.test(params)) {
            upgradedParams = params
                .replace(/\bs\d+\b/g, 's0')
                .replace(/\bw\d+-h\d+\b/g, 's0')
                .replace(/\bw\d+\b/g, 's0');
        } else {
            upgradedParams = 's0';
        }

        applySrc(img, `${baseUrl}=${upgradedParams}`);
    }

    function upgradeImage(img) {
        if (!img || !img.src || isAdImage(img)) return;

        const googleMatch = img.src.match(GOOGLE_IMG_REGEX);
        if (googleMatch) {
            upgradeGoogleHostedImage(img, googleMatch[1], googleMatch[2]);
            return;
        }

        const thumbMatch = img.src.match(THUMB_REGEX);
        if (!thumbMatch) return;

        const videoId = thumbMatch[1];
        const status = statusCache.get(videoId);

        if (status === 'valid') {
            applySrc(img, getMaxResThumbUrl(videoId));
            return;
        }

        if (status === 'invalid' || status === 'pending') {
            return;
        }

        statusCache.set(videoId, 'pending');
        const maxResUrl = getMaxResThumbUrl(videoId);

        const tester = new Image();
        tester.onload = () => {
            if (tester.naturalWidth > 120) {
                statusCache.set(videoId, 'valid');
                applyToAllMatchingThumbs(videoId);
            } else {
                statusCache.set(videoId, 'invalid');
            }
        };
        tester.onerror = () => {
            statusCache.set(videoId, 'invalid');
        };
        tester.src = maxResUrl;
    }

    // =========================================================================
    // PART 2: AUTO MAX PLAYBACK QUALITY (VIDEOS & SHORTS)
    // =========================================================================

    // Ordered from highest to lowest YouTube internal quality tokens
    const QUALITY_ORDER = [
        'highres', // 8K / 4320p+
        'hd2160',  // 4K / 2160p
        'hd1440',  // 1440p
        'hd1080',  // 1080p
        'hd720',   // 720p
        'large',   // 480p
        'medium',  // 360p
        'small',   // 240p
        'tiny'     // 144p
    ];

    let lastAppliedVideoId = null;

    function enforceMaxVideoQuality(player) {
        if (!player || typeof player.getAvailableQualityLevels !== 'function') return;

        // Skip while an ad is actively playing
        if (player.classList && player.classList.contains('ad-showing')) return;

        const available = player.getAvailableQualityLevels();
        if (!available || available.length === 0) return;

        // Pick the highest quality available in QUALITY_ORDER, or fallback to available[0]
        const bestQuality = QUALITY_ORDER.find((q) => available.includes(q)) || available[0];
        if (!bestQuality || bestQuality === 'auto') return;

        const videoData = typeof player.getVideoData === 'function' ? player.getVideoData() : null;
        const currentVideoId = videoData?.video_id || 'unknown';
        const currentQuality = typeof player.getPlaybackQuality === 'function' ? player.getPlaybackQuality() : null;

        // Apply if we haven't set it for this video yet, or if YouTube dropped it back down
        if (lastAppliedVideoId !== currentVideoId || currentQuality !== bestQuality) {
            if (typeof player.setPlaybackQualityRange === 'function') {
                player.setPlaybackQualityRange(bestQuality, bestQuality);
            }
            if (typeof player.setPlaybackQuality === 'function') {
                player.setPlaybackQuality(bestQuality);
            }
            lastAppliedVideoId = currentVideoId;
        }
    }

    function checkPlayers() {
        // #movie_player handles regular watch pages & miniplayer; #shorts-player handles Shorts
        const players = document.querySelectorAll('#movie_player, #shorts-player');
        players.forEach((player) => {
            enforceMaxVideoQuality(player);

            // Attach a one-time state listener so quality re-applies after ads finish or new Shorts load
            if (!player.dataset.maxResHooked) {
                player.dataset.maxResHooked = 'true';
                if (typeof player.addEventListener === 'function') {
                    player.addEventListener('onStateChange', (state) => {
                        // 1 = PLAYING, 3 = BUFFERING
                        if (state === 1 || state === 3) {
                            enforceMaxVideoQuality(player);
                        }
                    });
                }
            }
        });
    }

    // =========================================================================
    // PART 3: OBSERVERS & NAVIGATION HOOKS
    // =========================================================================

    const observer = new MutationObserver((mutations) => {
        for (const mutation of mutations) {
            if (mutation.type === 'childList') {
                for (const node of mutation.addedNodes) {
                    if (node.nodeType === 1) {
                        if (node.tagName === 'IMG') {
                            upgradeImage(node);
                        } else if (node.querySelectorAll) {
                            node.querySelectorAll('img').forEach(upgradeImage);
                        }

                        if (node.id === 'movie_player' || node.id === 'shorts-player' || node.querySelector?.('#movie_player, #shorts-player')) {
                            checkPlayers();
                        }
                    }
                }
            } else if (
                mutation.type === 'attributes' &&
                (mutation.attributeName === 'src' || mutation.attributeName === 'srcset')
            ) {
                upgradeImage(mutation.target);
            }
        }
    });

    observer.observe(document.documentElement, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['src', 'srcset']
    });

    // Trigger on YouTube SPA page transitions and Shorts swipes
    window.addEventListener('yt-navigate-finish', () => {
        lastAppliedVideoId = null;
        checkPlayers();
    });

    window.addEventListener('DOMContentLoaded', () => {
        document.querySelectorAll('img').forEach(upgradeImage);
        checkPlayers();
    });

    // Periodic fallback check for Shorts feed swiping (which swaps video streams without full navigation)
    setInterval(checkPlayers, 1500);
})();