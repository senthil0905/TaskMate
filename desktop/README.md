# TaskMate Desktop Application

Electron-based desktop wrapper for the TaskMate React web application.

## 🚀 Quick Start

### Prerequisites
- **Node.js** 18+
- **npm** or **yarn**
- Built web client (`cd ../client && npm run build`)

### Development
```bash
# Install dependencies
npm install

# Start development (runs Vite + Electron concurrently)
npm run dev
```

### Production Build
```bash
# Build web client first
cd ../client && npm run build

# Build desktop app
cd ../desktop && npm run build
```

### Platform-Specific Builds
```bash
# Windows (NSIS installer)
npm run build -- --win

# macOS (DMG)
npm run build -- --mac

# Linux (AppImage)
npm run build -- --linux
```

## 📁 Project Structure
```
desktop/
├── main.js              # Main Electron process
├── preload.js           # Secure IPC bridge
├── package.json         # Config & build settings
├── assets/              # Icons & resources
│   ├── icon.png         # Default icon (512x512)
│   ├── icon.ico         # Windows icon (generate from PNG)
│   └── icon.icns        # macOS icon (generate from PNG)
└── .gitignore
```

## ⚙️ Configuration

### Main Process (`main.js`)
- Window management (size, position, title bar)
- Security settings (context isolation, CSP)
- Auto-updater integration
- IPC handlers for renderer communication
- External link handling

### Preload Script (`preload.js`)
- Secure bridge between main and renderer
- Exposes `window.electronAPI` with:
  - App info (version, platform)
  - Dialog helpers (save/open)
  - Window controls
  - Auto-updater events

### Build Config (`package.json` → `build`)
- **appId**: `com.taskmate.desktop`
- **Output**: `dist/` folder
- **Icons**: Platform-specific in `assets/`
- **Extra Resources**: Copies `../client/dist` as `client-dist`

## 🔧 Development Features

### Hot Reload
- Vite dev server runs on `http://localhost:5173`
- Electron loads from dev URL
- Changes in React code → instant refresh

### DevTools
- Opens automatically in development
- Detached window for better debugging

### Console Logging
- Renderer logs appear in terminal
- Main process logs in terminal

## 📦 Distribution

### Output Files
```
dist/
├── win-unpacked/           # Windows portable
├── TaskMate Setup 1.0.0.exe    # Windows installer
├── TaskMate-1.0.0.dmg          # macOS
├── TaskMate-1.0.0.AppImage     # Linux
└── builder-debug.yml           # Build metadata
```

### Auto-Updates
- Configured via `electron-updater`
- Checks GitHub Releases by default
- Customize `main.js` for custom update server

## 🎨 Icon Generation

Generate platform-specific icons from `assets/icon.png` (512x512 PNG):

```bash
# Install icon generator
npm install -g electron-icon-builder

# Generate all formats
electron-icon-builder --input=assets/icon.png --output=assets --flatten
```

Or use online tools:
- **ICO**: https://icoconvert.com/
- **ICNS**: https://iconverticons.com/online/

## 🔒 Security

- Context isolation enabled
- Node integration disabled
- Preload script for controlled IPC
- CSP headers (configure in `main.js`)
- External links open in default browser

## 🐛 Troubleshooting

### White Screen
- Ensure `base: './'` in `vite.config.js` for Electron builds
- Check `main.js` loads correct path: `file://${__dirname}/client-dist/index.html`

### Module Not Found
- Run `npm install` in desktop folder
- Ensure `../client/dist` exists (run `npm run build` in client)

### Build Fails
- Clear `dist/` and `node_modules/`
- Reinstall: `rm -rf node_modules package-lock.json && npm install`

## 📝 Scripts Reference

| Script | Description |
|--------|-------------|
| `npm run dev` | Start Vite + Electron (concurrent) |
| `npm run dev:vite` | Start only Vite dev server |
| `npm run dev:electron` | Start only Electron (waits for Vite) |
| `npm run build` | Build client + Electron app |
| `npm run build:dir` | Build unpacked (for testing) |
| `npm run preview` | Preview production build |
| `npm start` | Run built Electron app |

## 🔗 Integration with Main Repo

The desktop app reads the built web client from `../client/dist`. Ensure:
1. Client builds successfully: `cd ../client && npm run build`
2. Vite config has `base: './'` for Electron (set via `BUILD_TARGET=electron`)
3. Electron `main.js` points to `client-dist/index.html`

## 📄 License

MIT - Same as main TaskMate repository.