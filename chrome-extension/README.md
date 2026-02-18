# TabFlow — Smart Tab Manager

A Chrome extension that helps you search, organize, and manage browser tabs with keyboard shortcuts.

![Manifest V3](https://img.shields.io/badge/Manifest-V3-blue)
![Chrome Extension](https://img.shields.io/badge/Chrome-Extension-green)

## Features

- **Instant Tab Search** — Find any tab by title or URL with real-time filtering
- **Duplicate Detection** — Automatically detects and highlights duplicate tabs with one-click cleanup
- **Group by Domain** — Organize tabs by website domain for better overview
- **Keyboard Navigation** — Full keyboard support (↑↓ navigate, Enter to switch, Ctrl+Del to close, Esc to dismiss)
- **Quick Actions** — Close duplicates, close other tabs, switch tabs instantly
- **Dark UI** — Clean, modern dark theme interface

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl+Shift+F` | Open TabFlow popup |
| `↑` / `↓` | Navigate tabs |
| `Enter` | Switch to selected tab |
| `Ctrl+Delete` | Close selected tab |
| `Esc` | Clear search / Close popup |

## Installation (Developer Mode)

1. Clone this repository
2. Open `chrome://extensions/` in Chrome
3. Enable "Developer mode" (top right)
4. Click "Load unpacked" and select this folder
5. Open `icons/generate-icons.html` in browser to generate icons, then save them as `icon16.png`, `icon48.png`, `icon128.png`

## Tech Stack

- **Manifest V3** — Latest Chrome extension platform
- **Vanilla JavaScript** — Zero dependencies, fast load
- **Chrome Tabs API** — Direct browser tab management
- **Chrome Tab Groups API** — Native tab grouping support

## Project Structure

```
chrome-extension/
├── manifest.json          # Extension manifest (V3)
├── popup.html             # Popup UI
├── css/
│   └── popup.css          # Dark theme styles
├── js/
│   └── popup.js           # Tab management logic
└── icons/
    ├── generate-icons.html # Icon generator
    ├── icon16.png
    ├── icon48.png
    └── icon128.png
```

## Screenshots

*Open the extension with Ctrl+Shift+F to search and manage all open tabs.*

Built with vanilla JavaScript — zero dependencies, instant load.
