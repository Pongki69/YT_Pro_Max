<p align="center">
  <img src="assets/banner.svg" alt="YT Pro Max" width="100%">
</p>

<p align="center">
  <a href="https://raw.githubusercontent.com/Pongki69/youtube-thumbnail-enhancer/main/yt-pro-max.user.js"><img src="https://img.shields.io/badge/Install-YT%20Pro%20Max-E8A7B7?style=for-the-badge&logo=tampermonkey&logoColor=white" alt="Install YT Pro Max"></a>
  <a href="https://www.youtube.com/@Pongki22/videos"><img src="https://img.shields.io/badge/YouTube-@Pongki22-FF0000?style=for-the-badge&logo=youtube&logoColor=white" alt="YouTube channel @Pongki22"></a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/version-7.0-AE9CCD?style=flat-square" alt="Version 7.0">
  <img src="https://img.shields.io/badge/Tampermonkey-supported-00485B?style=flat-square&logo=tampermonkey&logoColor=white" alt="Tampermonkey">
  <img src="https://img.shields.io/badge/Violentmonkey-supported-1E8E3E?style=flat-square" alt="Violentmonkey">
  <img src="https://img.shields.io/badge/JavaScript-userscript-F7DF1E?style=flat-square&logo=javascript&logoColor=black" alt="JavaScript">
  <img src="https://img.shields.io/badge/license-MIT-blue?style=flat-square" alt="MIT license">
</p>

<p align="center">
  A userscript that makes YouTube look its best automatically.<br>
  Made by <a href="https://www.youtube.com/@Pongki22/videos"><img src="assets/avatar.png" alt="" width="18" align="center"> <b>Pongki</b></a>
</p>

---

## ✨ Features at a glance

| | Feature | What it does |
|:---:|---|---|
| 🖼️ | **Max-res thumbnails** | Every video and Shorts thumbnail is upgraded to `maxresdefault.jpg` |
| 👤 | **Full-size avatars and banners** | Channel avatars, banners and post images load at original size |
| 🎬 | **Max video quality** | Videos play at the highest quality available, up to **8K** |
| 📱 | **Shorts support** | Every Short you swipe to plays at max quality |
| 🚫 | **Ads left alone** | Ad images and ad playback are never touched |
| ⚡ | **Lightweight** | No dependencies, no data sent anywhere |

---

## 🖼️ Max-res images

| Asset | Upgraded to |
|---|---|
| 🎞️ Video and Shorts thumbnails (`hqdefault`, `mqdefault`, `hq720`, `sddefault`, `oar2`, …) | `maxresdefault.jpg` |
| 👤 Channel avatars, banners, post images (`yt3.ggpht.com` / `googleusercontent.com`) | Original full size (`s0`) |
| 🏞️ Cropped banners (`fcrop64`) | `w2560` width |

- ✅ Before a thumbnail is swapped, the script checks that `maxresdefault.jpg` actually exists. If it doesn't, the original stays, so you never get a broken gray placeholder.
- 💾 Results are cached per video, so each thumbnail is only checked once.
- 🚫 Images inside ad containers or from ad domains (`doubleclick`, `googlesyndication`, …) are skipped.

## 🎬 Max video quality (videos and Shorts)

Picks the best quality the video offers, in this order:

<p align="center">
  <img src="https://img.shields.io/badge/8K-highres-B00020?style=flat-square" alt="8K">
  <img src="https://img.shields.io/badge/4K-2160p-D32F2F?style=flat-square" alt="4K">
  <img src="https://img.shields.io/badge/QHD-1440p-E53935?style=flat-square" alt="1440p">
  <img src="https://img.shields.io/badge/FHD-1080p-F4511E?style=flat-square" alt="1080p">
  <img src="https://img.shields.io/badge/HD-720p-FB8C00?style=flat-square" alt="720p">
  <img src="https://img.shields.io/badge/SD-480p%20and%20below-757575?style=flat-square" alt="480p and below">
</p>

- 📺 Works on the watch page, the miniplayer and the **Shorts** player.
- 🔁 Applies the quality again if YouTube lowers it, after an ad finishes, and on every new Short.
- ⏸️ Does nothing while an ad is playing.

## ⚡ Built for YouTube's single-page app

- 🚀 Runs at `document-start`.
- 👀 A `MutationObserver` catches new images and players as you scroll or navigate.
- 🧭 Listens for `yt-navigate-finish` and checks again periodically, so Shorts swipes are covered.
- 🔒 The only extra request is the `maxresdefault.jpg` check to YouTube's own image server.

---

## 📥 Installation

### 1. Get a userscript manager

| | Extension | |
|:---:|---|---|
| <img src="https://img.shields.io/badge/-Tampermonkey-00485B?style=flat-square&logo=tampermonkey&logoColor=white" alt="Tampermonkey"> | [Tampermonkey](https://www.tampermonkey.net/) | ⭐ Recommended (Chrome, Firefox, Edge, Safari) |
| <img src="https://img.shields.io/badge/-Violentmonkey-1E8E3E?style=flat-square" alt="Violentmonkey"> | [Violentmonkey](https://violentmonkey.github.io/) | Open-source alternative |

### 2. Install the script

**🖱️ Option A: One-click install (easiest)**

1. Click the button:

   <a href="https://raw.githubusercontent.com/Pongki69/youtube-thumbnail-enhancer/main/yt-pro-max.user.js"><img src="https://img.shields.io/badge/Install-YT%20Pro%20Max-E8A7B7?style=for-the-badge&logo=tampermonkey&logoColor=white" alt="Install YT Pro Max"></a>

2. Tampermonkey shows an install prompt.
3. Click **Install**. Tampermonkey will then check this repo for updates automatically. 🔄

**📋 Option B: Manual install**

1. Open Tampermonkey → Dashboard → **+** (New Script).
2. Delete the default template.
3. Paste the contents of [`yt-pro-max.user.js`](yt-pro-max.user.js).
4. Press **Ctrl+S** to save.

---

## 🔧 How it works

```
🖼️ Image added or changed on the page
        ↓
Ad image? ──yes──► 🚫 leave it alone
        ↓ no
Avatar or banner ──► rewrite URL to full size (s0)
Thumbnail ─────────► check that maxresdefault.jpg exists
                        ├─ ✅ exists  → swap every matching thumbnail on the page
                        └─ ❌ missing → keep the original

🎬 Video or Short starts playing / buffering
        ↓
Ad playing? ──yes──► ⏸️ wait
        ↓ no
Read available quality levels → set the highest one
```

---

## 🌐 Compatibility

| Browser | Status |
|---|:---:|
| <img src="https://img.shields.io/badge/-Chrome-4285F4?style=flat-square&logo=googlechrome&logoColor=white" alt="Chrome"> | ✅ |
| <img src="https://img.shields.io/badge/-Firefox-FF7139?style=flat-square&logo=firefoxbrowser&logoColor=white" alt="Firefox"> | ✅ |
| <img src="https://img.shields.io/badge/-Edge-0078D7?style=flat-square&logo=microsoftedge&logoColor=white" alt="Edge"> | ✅ |
| <img src="https://img.shields.io/badge/-Safari-006CFF?style=flat-square&logo=safari&logoColor=white" alt="Safari"> | ✅ (with Tampermonkey) |

> ℹ️ Max quality is limited by what the video was uploaded in and what your connection and screen can handle. If a video has no 4K version, you get the best one it has.

---

## 📝 Changelog

### 🔥 v7.0: YT Pro Max
- 🏷️ Renamed from **YouTube MaxRes Everything** to **YT Pro Max**.
- 🆕 Automatically sets the highest playback quality on videos and Shorts.
- 🆕 Ad images and ad playback are left alone.
- 🖼️ Upgrades every Google-hosted YouTube image (avatars, banners, posts), not just thumbnails.
- ✅ Checks that the max-res thumbnail exists before swapping.
- 🎞️ Supports more thumbnail types (`sddefault`, `oar2`, `oardefault`, WebP).
- 📱 Runs on all YouTube subdomains, including `m.youtube.com`.
- 🔄 Adds auto-update URLs for Tampermonkey.

### v6.0
- First release: max-res thumbnails and avatars with fallback.

---

## 📺 Creator

<p align="center">
  <a href="https://www.youtube.com/@Pongki22/videos"><img src="assets/avatar.png" alt="Pongki" width="140"></a>
</p>

<h3 align="center">Pongki</h3>

<p align="center">
  <b>@Pongki22</b> · 🎮 Gaming videos in max quality
</p>

<p align="center">
  I mostly play these games, and YT Pro Max was made so they always look their best:
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Genshin%20Impact-F4A9C0?style=flat-square" alt="Genshin Impact">
  <img src="https://img.shields.io/badge/Zenless%20Zone%20Zero-AE9CCD?style=flat-square" alt="Zenless Zone Zero">
  <img src="https://img.shields.io/badge/Wuthering%20Waves-9D86D6?style=flat-square" alt="Wuthering Waves">
  <img src="https://img.shields.io/badge/Honkai%3A%20Star%20Rail-E8A7B7?style=flat-square" alt="Honkai: Star Rail">
  <img src="https://img.shields.io/badge/and%20more-6E5A8A?style=flat-square" alt="and more">
</p>

<p align="center">
  <a href="https://www.youtube.com/@Pongki22/videos"><img src="https://img.shields.io/badge/Watch%20on%20YouTube-@Pongki22-FF0000?style=for-the-badge&logo=youtube&logoColor=white" alt="Watch @Pongki22 on YouTube"></a>
  <a href="https://www.youtube.com/@Pongki22/shorts"><img src="https://img.shields.io/badge/Shorts-@Pongki22-E8A7B7?style=for-the-badge&logo=youtubeshorts&logoColor=white" alt="Pongki22 Shorts"></a>
</p>

---

## 📄 License

MIT: free to use, modify and share.
