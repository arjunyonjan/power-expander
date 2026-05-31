#!/bin/bash

set -e
echo "🚀 Installing Shortcut Expander (Breevy killer) for Linux..."

mkdir -p "$HOME/.shortcut-system"

# Copy the single shortcuts.sh file
cp shortcuts.sh "$HOME/.shortcut-system/"

# Copy shortcuts.json if exists
if [[ -f "shortcuts.json" ]]; then
    cp shortcuts.json "$HOME/.shortcut-system/"
else
    echo '{}' > "$HOME/.shortcut-system/shortcuts.json"
fi

# Add to .bashrc (only once)
BASHRC="$HOME/.bashrc"
if ! grep -q "shortcuts.sh" "$BASHRC"; then
    echo "" >> "$BASHRC"
    echo "# Shortcut Expander - TAB expansion" >> "$BASHRC"
    echo "source \"\$HOME/.shortcut-system/shortcuts.sh\"" >> "$BASHRC"
    echo "✅ Added to .bashrc"
else
    echo "Already in .bashrc"
fi

echo "✅ Installation complete. Restart shell or run: source ~/.bashrc"
echo "💡 Usage: Type an alias (e.g., g) and press TAB"