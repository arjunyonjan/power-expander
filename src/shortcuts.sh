#!/bin/bash

# ============================================
# Shortcut Expander - Linux/macOS (merged)
# ============================================

SHORTCUT_DIR="$HOME/.shortcut-system"
JSON_FILE="$SHORTCUT_DIR/shortcuts.json"

# Core expand function
function expand() {
    local alias="$1"
    if [[ -f "$JSON_FILE" ]]; then
        if command -v jq &> /dev/null; then
            local value=$(jq -r ".\"$alias\"" "$JSON_FILE" 2>/dev/null)
            if [[ "$value" != "null" ]]; then
                echo -n "$value"
                return 0
            fi
        else
            local value=$(grep -o "\"$alias\": \"[^\"]*\"" "$JSON_FILE" | head -1 | sed 's/.*: "\(.*\)"/\1/')
            if [[ -n "$value" ]]; then
                echo -n "$value"
                return 0
            fi
        fi
    fi
    return 1
}

# TAB key override (bash only)
_expand_current_word() {
    local line="$READLINE_LINE"
    local pos="$READLINE_POINT"
    local word=$(echo "${line:0:$pos}" | awk '{print $NF}')
    local expansion=$(expand "$word")
    if [[ -n "$expansion" ]]; then
        local new_line="${line:0:$((pos - ${#word}))}${expansion}${line:$pos}"
        READLINE_LINE="$new_line"
        READLINE_POINT=$((pos - ${#word} + ${#expansion}))
    fi
}

# Only bind TAB if running in bash (not zsh or sh)
if [[ -n "$BASH" ]]; then
    bind -x '"\t": _expand_current_word'
fi