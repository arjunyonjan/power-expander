# PSExpand – Breevy Killer

## One-line philosophy
**TAB triggers fresh JSON read → expands → copies to clipboard. No cache. No complexity.**

## Project Structure
\\\
shortcut-system/
├── shortcuts.json          # 📦 Single source of truth (UTF-8 no BOM)
├── shortcuts.ps1           # 🪟 PowerShell expander + TAB binding
├── shortcuts.sh            # 🐧 Linux/macOS expander + TAB binding
├── server.js               # 🌐 Node.js web server (zero deps)
├── index.html              # 🎨 Gemini-style CRUD UI
├── run.ps1 / run.sh        # 🚀 Cross-platform launchers
├── install-linux.sh        # 📀 One-command Linux setup
└── README.md               # 📖 This file
\\\

## Quick Start
**Windows:** .\run.ps1 + add to $PROFILE  
**Linux:** ./install-linux.sh && source ~/.bashrc && ./run.sh  
**Test:** Type g + TAB → expands to https://google.com

## Architecture Principles
- **Single source of truth** – shortcuts.json
- **Eventual consistency** – TAB re-reads JSON every press
- **Polyglot runtime** – PowerShell + Bash + Node.js
- **Separation of concerns** – Shell (TAB) vs UI (CRUD) vs Data (JSON)
- **Zero dependencies** – No npm, no pip, only built-ins

## Web UI

ode server.js → http://localhost:3000

## License
MIT – Surgical patches only. UTF-8 no BOM enforced.