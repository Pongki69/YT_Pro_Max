# YouTube MaxRes Everything

A Tampermonkey userscript that automatically upgrades YouTube thumbnails, channel avatars, and other images to the highest available resolution — with a smart fallback if the max-res version doesn't exist.

---

## What It Does

| Asset | Upgraded To |
|---|---|
| Video thumbnails | `maxresdefault.jpg` (falls back to `hqdefault.jpg`) |
| Channel avatars | `s1080` resolution |
| Other `yt3.ggpht.com` images | `s1080` resolution |

- Works on dynamically loaded content (infinite scroll, lazy loading)
- Uses a `MutationObserver` to catch images added after page load
- Automatically falls back to `hqdefault.jpg` if `maxresdefault.jpg` is missing
- Zero dependencies, no external requests

---

## Installation

### Requirements
- A browser extension that runs userscripts:
  - [Tampermonkey](https://www.tampermonkey.net/) (recommended — Chrome, Firefox, Edge, Safari)
  - [Violentmonkey](https://violentmonkey.github.io/) (open source alternative)

### Install the Script

**Option A — One-click install (easiest)**

1. Make sure Tampermonkey is installed in your browser
2. Click the raw file link:  
   [`youtube-maxres-everything.user.js`](https://raw.githubusercontent.com/YOUR_USERNAME/youtube-maxres-userscript/main/youtube-maxres-everything.user.js)
3. Tampermonkey will detect the `.user.js` file and show an install prompt
4. Click **Install**

> Replace `YOUR_USERNAME` with your actual GitHub username after uploading.

**Option B — Manual install**

1. Open Tampermonkey → Dashboard → **+** (New Script)
2. Delete the default template
3. Paste the contents of `youtube-maxres-everything.user.js`
4. Press **Ctrl+S** to save

---

## How It Works

```
Page loads / new image appears
        ↓
Script checks if it's a YouTube thumbnail or avatar
        ↓
Replaces URL with max-res version
        ↓
If image fails to load → falls back to hqdefault.jpg
If that also fails → restores original URL
```

The script runs at `document-start` and uses a `MutationObserver` to watch for any images added dynamically as you scroll or navigate YouTube's single-page app.

---

## Compatibility

| Browser | Status |
|---|---|
| Chrome | ✅ Works |
| Firefox | ✅ Works |
| Edge | ✅ Works |
| Safari | ✅ Works (with Tampermonkey) |

---

## License

MIT — free to use, modify, and share.
