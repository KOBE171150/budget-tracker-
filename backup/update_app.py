import re

with open("index.html", "r", encoding="utf-8") as f:
    content = f.read()

new_css = """<style>
/* Reset & Base */
:root {
  --bg-base: #f7f7f7;
  --bg-elevated: #ffffff;
  --surface: #ffffff;
  --surface-soft: #f2f2f2;
  --ink: #111111;
  --ink-sub: #555555;
  --muted: #888888;
  --accent: #111111;
  --accent-soft: #555555;
  --danger: #d9534f;
  --success: #5cb85c;
  --border: rgba(0,0,0,0.05);
  --shadow: 0 10px 30px rgba(0,0,0,0.03);
  --hero-text: #ffffff;
}
[data-theme="dark"] {
  --bg-base: #0c0c0c;
  --bg-elevated: #151515;
  --surface: #1e1e1e;
  --surface-soft: #282828;
  --ink: #ffffff;
  --ink-sub: #bbbbbb;
  --muted: #777777;
  --accent: #ffffff;
  --accent-soft: #888888;
  --danger: #ff6b6b;
  --success: #69dbb6;
  --border: rgba(255,255,255,0.05);
  --shadow: 0 10px 30px rgba(0,0,0,0.3);
  --hero-text: #000000;
}
* { box-sizing: border-box; margin: 0; padding: 0; font-family: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; -webkit-tap-highlight-color: transparent; }
body {
  background: var(--bg-base);
  color: var(--ink);
  min-height: 100vh;
  padding-bottom: calc(120px + env(safe-area-inset-bottom, 20px));
  transition: background-color 0.3s ease, color 0.3s ease;
}
.app-container { max-width: 600px; margin: 0 auto; padding: 20px 16px 12px; }
main { padding-bottom: 8px; }

/* Cards & Components */
.card {
  background: var(--surface); border-radius: 24px; border: 1px solid var(--border); box-shadow: var(--shadow);
  padding: 20px; margin-bottom: 24px; color: var(--ink); transition: 0.3s;
}
.hero-card {
  background: var(--accent); color: var(--hero-text); border-radius: 28px;
  border: 1px solid var(--border); box-shadow: var(--shadow); padding: 28px;
}
.hero-card .home-muted { color: var(--hero-text) !important; opacity: 0.8 !important; }
.hero-card div { color: var(--hero-text) !important; }
.interactive { transition: transform 0.2s ease-out, opacity 0.2s; cursor: pointer; }
.interactive:active { transform: scale(0.98); opacity: 0.9; }

/* Inputs & Buttons */
.input-light {
  border: 1px solid var(--border); background: var(--surface-soft); border-radius: 14px;
  padding: 14px; font-size: 15px; outline: none; transition: 0.2s; width: 100%; color: var(--ink);
}
.input-light:focus { border-color: var(--accent); }
.input-light::placeholder { color: var(--muted); }
.btn-dark {
  background: var(--accent); color: var(--bg-base); border: none; border-radius: 14px;
  padding: 0 18px; font-size: 15px; font-weight: 700; box-shadow: var(--shadow);
}
.btn-dark:hover { opacity: 0.9; }

/* Tab Bar */
.tab-bar {
  position: fixed; bottom: calc(24px + env(safe-area-inset-bottom, 0px));
  left: 20px; right: 20px; height: 72px; background: var(--surface); border-radius: 36px;
  border: 1px solid var(--border); box-shadow: var(--shadow); display: flex;
  justify-content: space-around; align-items: center; padding: 0 12px; z-index: 1000; transition: 0.3s;
}
.tab {
  position: relative; overflow: hidden; color: var(--muted); display: flex; flex-direction: column;
  align-items: center; justify-content: center; gap: 4px; font-size: 11px; font-weight: 600;
  text-decoration: none; background: transparent; border: none; cursor: pointer;
  transition: 0.3s; padding: 10px 12px; border-radius: 16px; width: 64px;
}
.tab span { display: none; }
.tab svg { width: 24px; height: 24px; stroke: currentColor; fill: none; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
.tab.active { color: var(--accent); }

.chip { background: var(--surface-soft); color: var(--ink); padding: 8px 20px; border-radius: 24px; font-size: 14px; font-weight: 600; border: 1px solid var(--border); box-shadow: none; }
.chip.active { background: var(--accent); color: var(--bg-base); border-color: transparent; }
.progress-bg { height: 8px; background: var(--border); border-radius: 4px; overflow: hidden; margin-top: 6px; }
.progress-fill { height: 100%; background: var(--hero-text); border-radius: 4px; transition: width 0.4s; }
.checkbox { width: 24px; height: 24px; border-radius: 8px; border: 2px solid var(--border); display: flex; align-items: center; justify-content: center; color: transparent; font-size: 14px; transition: 0.2s; cursor: pointer; }
.checkbox.checked { background: var(--accent); border-color: var(--accent); color: var(--bg-base); }
h1, h2, h3 { color: var(--ink); letter-spacing: -0.02em; font-weight: 700; }
.bank-top { margin-bottom: 18px; }
.bank-topbar { display: flex; align-items: center; gap: 10px; margin-bottom: 14px; }
.bank-avatar { width: 36px; height: 36px; border-radius: 50%; background: var(--surface); border: 1px solid var(--border); color: var(--ink); display: flex; align-items: center; justify-content: center; font-size: 14px; font-weight: 700; box-shadow: var(--shadow); }
.bank-search { flex: 1; height: 40px; border-radius: 20px; background: var(--surface); border: 1px solid var(--border); color: var(--ink); padding: 0 14px; font-size: 14px; outline: none; box-shadow: var(--shadow); }
.bank-search::placeholder { color: var(--muted); }
.bank-icon { width: 40px; height: 40px; border-radius: 50%; background: var(--surface); border: 1px solid var(--border); color: var(--ink); display: flex; align-items: center; justify-content: center; font-size: 18px; cursor: pointer; box-shadow: var(--shadow); transition: 0.2s; }
.bank-icon:active { transform: scale(0.95); }
.home-wallet { border-radius: 26px; padding: 20px; margin-bottom: 14px; background: var(--surface); border: 1px solid var(--border); box-shadow: var(--shadow); color: var(--ink); }
.home-muted { color: var(--muted); font-size:13px; }
.home-wallet-amount { font-size: 40px; font-weight: 800; letter-spacing: -0.03em; margin: 12px 0 4px; }
.home-grid-2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; margin-bottom: 14px; }
.home-mini { border-radius: 18px; padding: 14px; background: var(--surface); border: 1px solid var(--border); color: var(--ink); box-shadow: var(--shadow); }
.home-mini-title { font-size: 12px; color: var(--muted); }
.home-mini-amount { margin-top: 8px; font-size: 19px; font-weight: 700; }
.service-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; margin-bottom: 14px; }
.service-tile { border-radius: 18px; padding: 14px; min-height: 82px; background: var(--surface); border: 1px solid var(--border); color: var(--ink); box-shadow: var(--shadow); }
.service-icon { width: 34px; height: 34px; border-radius: 10px; background: var(--surface-soft); display: flex; align-items: center; justify-content: center; font-size: 16px; margin-bottom: 8px; }
.home-panel { border-radius: 20px; padding: 16px; margin-bottom: 14px; background: var(--surface); border: 1px solid var(--border); color: var(--ink); box-shadow: var(--shadow); }
.home-list-item { display: flex; justify-content: space-between; align-items: center; padding: 9px 0; border-bottom: 1px solid var(--border); font-size: 14px; }
.home-list-item:last-child { border-bottom: 0; }
.dark-segment { display:flex; background: var(--surface-soft); border: 1px solid var(--border); border-radius: 16px; padding: 4px; margin-bottom: 16px; }
.dark-segment-item { flex: 1; text-align: center; padding: 8px; border-radius: 12px; color: var(--ink-sub); font-weight: 500; font-size: 14px; transition: 0.2s; }
.dark-segment-item.active { background: var(--accent); color: var(--bg-base); font-weight: 600; box-shadow: var(--shadow); }
.chat-shell { display:flex; flex-direction:column; height:100%; }
.chat-list { display:flex; flex-direction:column; gap:10px; margin-bottom:14px; max-height: calc(100vh - 290px); overflow-y:auto; padding-right:4px; }
.chat-row { display:flex; align-items:flex-end; gap:8px; }
.chat-row.mine { justify-content:flex-end; }
.chat-row.theirs { justify-content:flex-start; }
.chat-avatar { width:28px; height:28px; border-radius:14px; background: var(--surface); border:1px solid var(--border); color: var(--ink); display:flex; align-items:center; justify-content:center; font-size:12px; font-weight:700; flex-shrink:0; }
.chat-bubble { max-width:78%; padding:10px 12px; border-radius:18px; line-height:1.35; font-size:14px; border:1px solid var(--border); box-shadow: var(--shadow); }
.chat-bubble.mine { background: var(--accent); color: var(--bg-base); border-bottom-right-radius:4px; }
.chat-bubble.theirs { background: var(--surface); color: var(--ink); border-bottom-left-radius:4px; }
.chat-img { width: 180px; max-width: 100%; border-radius: 12px; display:block; margin-top:8px; border:1px solid var(--border); }
.chat-meta { margin-top:6px; font-size:11px; color: var(--muted); text-align:right; }
.chat-composer { display:flex; gap:8px; margin-top:auto; align-items:center; }
.chat-icon-btn { width:44px; height:44px; border-radius:50%; border:1px solid var(--border); background: var(--surface); color: var(--ink); display:flex; align-items:center; justify-content:center; font-size:17px; cursor:pointer; box-shadow: var(--shadow); }
.chat-preview { margin-bottom:8px; padding:8px 10px; border-radius:12px; background: var(--surface); border:1px solid var(--border); color: var(--ink); font-size:12px; }
</style>"""

content = re.sub(r'<style>.*?</style>', new_css, content, flags=re.DOTALL)

# Header update: Add theme toggle icon
# Instead of hard replacing the topbar string, which has dynamic JS, we can target it safely.
# Look for: <div class="bank-topbar">...</div>
header_pattern = r'(<div class="bank-topbar">.*?)(<input class="bank-search"[^>]*>)(.*?</div>)'
replacement_html = r'\1\2\n        <div class="bank-icon interactive" id="theme-toggle" title="Toggle Theme">🔆</div>\3'
content = re.sub(header_pattern, replacement_html, content, flags=re.DOTALL)

# Clean up hardcoded style="color:#xxx;" inside the JS templates to inherit CSS variables
content = re.sub(r'color:\s*#[a-fA-F0-9]{3,6};?', 'color: var(--ink);', content)
content = re.sub(r'color:\s*rgba\([^)]+\);?', 'color: var(--muted);', content)
content = re.sub(r'border-bottom:\s*[^;]+;?', 'border-bottom: 1px solid var(--border);', content)
content = re.sub(r'border:\s*1px\s+solid\s+rgba\([^)]+\);?', 'border: 1px solid var(--border);', content)
content = re.sub(r'background:\s*rgba\([^)]+\);?', 'background: var(--surface-soft);', content)

# Keep the background gradient replacements clean
content = re.sub(r"btn\.style\.background.*?=.*?'.*?';", "btn.style.background = 'var(--success)';", content)

# Theme JS toggler
theme_js = """
function initTheme() {
  const prefersDarkScheme = window.matchMedia('(prefers-color-scheme: dark)');
  function setTheme(isDark) {
    if (isDark) {
      document.documentElement.setAttribute('data-theme', 'dark');
      if(q('#theme-toggle')) q('#theme-toggle').innerText = '🌙';
    } else {
      document.documentElement.removeAttribute('data-theme');
      if(q('#theme-toggle')) q('#theme-toggle').innerText = '🔆';
    }
  }
  setTheme(prefersDarkScheme.matches);
  prefersDarkScheme.addEventListener('change', (e) => setTheme(e.matches));
  
  document.addEventListener('click', (e) => {
    if (e.target.closest('#theme-toggle')) {
        const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        setTheme(!isDark);
    }
  });
}
initTheme();
"""
content = content.replace('// Init', theme_js + '\n// Init')

with open("index.html", "w", encoding="utf-8") as f:
    f.write(content)

