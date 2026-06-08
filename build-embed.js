const fs = require('fs');
const src = fs.readFileSync('IM - Usage Costs.html', 'utf8');

const styleMatch = src.match(/<style>([\s\S]*?)<\/style>/);
let css = styleMatch[1];

const bodyMatch = src.match(/<body>([\s\S]*?)<script>/);
let html = bodyMatch[1].trim();

css = css
  .replace(/\/\*[\s\S]*?\*\//g, '')
  .replace(/html,body\{[^}]+\}/, '')
  .replace(/\*,\*::before,\*::after\{box-sizing:border-box;margin:0;padding:0\}/, '')
  .replace(/:root\s*\{/, '.im-usage-calc {')
  .replace(/--sans:'DM Sans',sans-serif;/, "--font:'Fragment Mono',monospace;")
  .replace(/var\(--sans\)/g, 'var(--font)')
  .replace(/font-family:'DM Sans',sans-serif/g, "font-family:'Fragment Mono',monospace");

function prefixSelector(sel) {
  return sel
    .split(',')
    .map((s) => {
      s = s.trim();
      if (!s || s.startsWith('.im-usage-calc')) return s;
      return '.im-usage-calc ' + s;
    })
    .join(', ');
}

function scopeRuleBlock(block) {
  return block.replace(/([^{@]+)\{([^{}]*)\}/g, (full, sel, body) => {
    sel = sel.trim();
    if (!sel) return full;
    return prefixSelector(sel) + '{' + body + '}';
  });
}

function scopeCss(input) {
  let out = '';
  let i = 0;
  while (i < input.length) {
    const rest = input.slice(i).trimStart();
    i += input.slice(i).length - rest.length;
    if (rest.startsWith('@media')) {
      const open = input.indexOf('{', i);
      let depth = 0;
      let j = open;
      for (; j < input.length; j++) {
        if (input[j] === '{') depth++;
        else if (input[j] === '}') {
          depth--;
          if (depth === 0) {
            j++;
            break;
          }
        }
      }
      const header = input.slice(i, open + 1);
      const inner = input.slice(open + 1, j - 1);
      out += header + scopeRuleBlock(inner) + '}';
      i = j;
      continue;
    }
    const nextMedia = input.indexOf('@media', i);
    const chunkEnd = nextMedia === -1 ? input.length : nextMedia;
    out += scopeRuleBlock(input.slice(i, chunkEnd));
    i = chunkEnd;
  }
  return out.replace(/\n\s*\n/g, '\n').trim();
}

css = scopeCss(css);

const contentW = (css.match(/--content-w:([^;]+)/) || [])[1] || '75%';
const contentMax = (css.match(/--content-max:([^;]+)/) || [])[1] || '1200px';

const widthBlock = `/* ----- WIDTH: edit here ----- */
.im-usage-calc {
  --content-w: ${contentW.trim()};
  --content-max: ${contentMax.trim()};
  width: var(--content-w);
  max-width: var(--content-max);
}
.im-usage-calc .foot-inner {
  width: var(--content-w);
  max-width: var(--content-max);
}
/* ----- end width ----- */`;

const wrapper = `.im-usage-calc-wrap{width:100%;display:flex;justify-content:center}
.im-usage-calc,.im-usage-calc *,.im-usage-calc *::before,.im-usage-calc *::after{box-sizing:border-box;margin:0;padding:0}
.im-usage-calc{font-family:'Fragment Mono',monospace;font-size:16px;line-height:1.5;color:#202b30;-webkit-font-smoothing:antialiased;background:transparent;margin-left:auto;margin-right:auto;padding:0 24px}
.im-usage-calc .page{width:100%;padding:0 0 120px}
.im-usage-calc .foot{position:fixed;bottom:0;left:0;right:0;background:#202b30;padding:14px 24px;z-index:9999}`;

const mobileBlock = `@media(max-width:640px){
.im-usage-calc{width:100%;max-width:none;padding:0 8px}
.im-usage-calc .foot-inner{width:100%;max-width:none}
.im-usage-calc .page{padding:12px 0 118px}
.im-usage-calc .foot{padding:10px 8px calc(10px + env(safe-area-inset-bottom,0px))}
}`;

css = widthBlock + '\n' + wrapper + '\n' + css
  .replace(/\.im-usage-calc \.foot\{position:fixed;bottom:0;left:0;right:0;background:#202b30;padding:14px 24px\}/, '')
  .replace(/\.im-usage-calc \.page\{width:var\(--content-w\);max-width:[^;]+;margin:0 auto;padding:44px 24px 140px\}/, '.im-usage-calc .page{width:100%;padding:44px 0 140px}')
  .replace(/\.im-usage-calc \.page\{width:100%;max-width:none;padding:12px 8px 118px\}/, '.im-usage-calc .page{width:100%;max-width:none;padding:12px 0 118px}')
  .replace(/\.im-usage-calc \.foot-inner\{width:var\(--content-w\);max-width:[^;]+;margin:0 auto;/, '.im-usage-calc .foot-inner{margin:0 auto;')
  + '\n' + mobileBlock;

const scriptMatch = src.match(/<script>([\s\S]*?)<\/script>/);
const js = scriptMatch[1];

const embed = `<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Fragment+Mono:ital@0;1&display=swap" rel="stylesheet">
<style>
${css}
</style>
<div class="im-usage-calc-wrap">
<div class="im-usage-calc">
${html}
</div>
</div>
<script>
${js}
</script>`;

fs.writeFileSync('IM - Usage Costs - Embed.html', embed);
console.log('Done — width:', contentW.trim(), 'max:', contentMax.trim());
