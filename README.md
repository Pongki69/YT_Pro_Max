# YT Pro Max

A Tampermonkey userscript that makes YouTube look its best automatically:

- **Max-resolution images**: thumbnails, channel avatars, banners and other images are upgraded to the highest resolution available.
- **Max playback quality**: regular videos and **YouTube Shorts** are switched to the highest quality available (up to 8K) as soon as they play.
- **Ads are skipped**: ad images and ad playback are left alone.

---

## Features

### 🖼️ Max-res images

| Asset | Upgraded to |
|---|---|
| Video and Shorts thumbnails (`hqdefault`, `mqdefault`, `hq720`, `sddefault`, `oar2`, …) | `maxresdefault.jpg` |
| Channel avatars, banners, post images (`yt3.ggpht.com` / `googleusercontent.com`) | Original full size (`s0`) |
| Cropped banners (`fcrop64`) | `w2560` width |

- Before a thumbnail is swapped, the script checks that `maxresdefault.jpg` actually exists. If it doesn't, the original thumbnail stays, so you never get a broken gray placeholder.
- Results are cached per video, so each thumbnail is only checked once.
- Images inside ad containers or from ad domains (`doubleclick`, `googlesyndication`, …) are never touched.

### 🎬 Max video quality (videos and Shorts)

- Picks the best quality the video offers, in this order: `8K → 4K → 1440p → 1080p → 720p → 480p → …`
- Works on the watch page, the miniplayer, and the **Shorts** player.
- Applies the quality again if YouTube lowers it, after an ad finishes, and on every new Short you swipe to.
- Does nothing while an ad is playing.

### ⚡ Built for YouTube's single-page app

- Runs at `document-start`.
- A `MutationObserver` catches new images and players as you scroll or navigate.
- Listens for `yt-navigate-finish` and checks again periodically, so Shorts swipes are covered.
- No dependencies and no data sent anywhere: the only extra request is the `maxresdefault.jpg` check to YouTube's own image server.

---

## Installation

### Requirements

A browser extension that runs userscripts:
- [Tampermonkey](https://www.tampermonkey.net/) (recommended for Chrome, Firefox, Edge and Safari)
- [Violentmonkey](https://violentmonkey.github.io/) (open-source alternative)

### Option A: One-click install (easiest)

1. Make sure Tampermonkey is installed.
2. Open the raw script:
   [`yt-pro-max.user.js`](https://raw.githubusercontent.com/Pongki69/youtube-thumbnail-enhancer/main/yt-pro-max.user.js)
3. Tampermonkey detects the `.user.js` file and shows an install prompt.
4. Click **Install**.

Tampermonkey will then check this repo for new versions automatically.

### Option B: Manual install

1. Open Tampermonkey → Dashboard → **+** (New Script).
2. Delete the default template.
3. Paste the contents of `yt-pro-max.user.js`.
4. Press **Ctrl+S** to save.

> **Upgrading from "YouTube MaxRes Everything"?** Disable or delete the old script in the Tampermonkey Dashboard so the two don't run at the same time.

---

## How it works

```
Image added or changed on the page
        ↓
Ad image? ──yes──► leave it alone
        ↓ no
Avatar or banner ──► rewrite URL to full size (s0)
Thumbnail ─────────► check that maxresdefault.jpg exists
                        ├─ exists  → swap every matching thumbnail on the page
                        └─ missing → keep the original

Video or Short starts playing / buffering
        ↓
Ad playing? ──yes──► wait
        ↓ no
Read available quality levels → set the highest one
```

---

## Compatibility

| Browser | Status |
|---|---|
| Chrome | ✅ Works |
| Firefox | ✅ Works |
| Edge | ✅ Works |
| Safari | ✅ Works (with Tampermonkey) |

> Max quality is limited by what the video was uploaded in and what your connection and screen can handle. If a video has no 4K version, you get the best one it has.

---

## Changelog

### v7.0: YT Pro Max
- Renamed from **YouTube MaxRes Everything** to **YT Pro Max**.
- **New:** automatically sets the highest playback quality on videos and Shorts.
- **New:** ad images and ad playback are left alone.
- Upgrades every Google-hosted YouTube image (avatars, banners, posts), not just thumbnails.
- Checks that the max-res thumbnail exists before swapping, instead of falling back after an error.
- Supports more thumbnail types (`sddefault`, `oar2`, `oardefault`, WebP).
- Runs on all YouTube subdomains, including `m.youtube.com`.
- Adds auto-update URLs for Tampermonkey.

### v6.0
- First release: max-res thumbnails and avatars with fallback.

---

## License

MIT: free to use, modify and share.
