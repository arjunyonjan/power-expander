#!/bin/bash
# Cross-platform launcher for Shortcut Expander (Linux/macOS/WSL)
cd "$(dirname "$0")"
echo "🚀 Starting Shortcut Expander web UI..."
node server.js &
sleep 2
echo "✅ Server running at http://localhost:3000"
echo "💡 TAB expansion active in this shell (source ~/.bashrc if needed)"