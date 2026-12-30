// Checks the site before it is published: node tools/check.js
// - every local link, picture, clip and script exists, and links to #ids land somewhere
// - every data-i18n key has Chinese text, and every page loads the same version of the shared files
// - spacing, borders and corners in style.css come from the tokens at its top
// - lang/zh.json is rewritten from js/i18n.js, so the two never drift apart
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const read = p => fs.readFileSync(path.join(root, p), 'utf8');
const problems = [];

const zh = new Function('return ' + read('js/i18n.js').match(/var translations = (\{[\s\S]*?\n    \});/)[1])();
fs.writeFileSync(path.join(root, 'lang/zh.json'), JSON.stringify(zh, null, 2) + '\n');

const pages = ['index.html', 'play.html', '404.html', 'contact.html', ...fs.readdirSync(path.join(root, 'projects')).filter(f => f.endsWith('.html')).map(f => 'projects/' + f)];
const versions = {};
const used = new Set();

function checkFile(page, ref) {
    const [file, hash] = ref.split('#');
    let target = file.startsWith('/') ? path.join(root, file.split('?')[0]) : path.join(root, path.dirname(page), decodeURIComponent(file.split('?')[0]));
    if (!file) target = path.join(root, page);
    if (!fs.existsSync(target)) return problems.push(`${page}: missing ${ref}`);
    if (fs.statSync(target).isDirectory()) target = path.join(target, 'index.html');
    if (hash && target.endsWith('.html') && !fs.readFileSync(target, 'utf8').includes(`id="${hash}"`)) problems.push(`${page}: nothing has the id in ${ref}`);
    used.add(path.relative(root, target).replace(/\\/g, '/'));
}

for (const page of pages) {
    const html = read(page);
    for (const [, ref] of html.matchAll(/(?:href|src|poster|data-src|data-zh-href)="([^"]*)"/g)) {
        if (!ref || /^(https?:|mailto:|data:)/.test(ref)) continue;
        checkFile(page, ref);
        const v = ref.match(/([\w-]+\.(?:js|css))\?v=(\d+)/);
        if (v) (versions[v[1]] ||= {})[v[2]] = page;
    }
    if (/mailto:|[\w.+-]+@[\w-]+\.\w/.test(html)) problems.push(`${page}: shows an email address. The contact form keeps it private`);
    for (const [tag] of html.matchAll(/<img[^>]*alt="[^"]+"[^>]*>/g)) if (!tag.includes('data-i18n-alt=')) problems.push(`${page}: a picture description has no Chinese: ${tag.slice(0, 80)}`);
    if (page !== 'contact.html') for (const slug of fs.readdirSync(path.join(root, 'projects'))) if (!html.includes('projects/' + slug + '"')) problems.push(`${page}: the list of all work is missing ${slug}`);
    for (const [, key] of html.matchAll(/data-i18n(?:-alt|-aria-label|-title)?="([^"]+)"/g)) if (!zh[key]) problems.push(`${page}: no Chinese for ${key}`);
}
for (const [file, seen] of Object.entries(versions)) if (Object.keys(seen).length > 1) problems.push(`${file} is loaded in different versions: ${JSON.stringify(seen)}`);

const window = {};
new Function('window', read('js/games.js'))(window);
for (const [id, game] of Object.entries(window.GAMES)) {
    for (const file of [`Images/stage/${id}.webp`, `Images/stage/${id}-t.webp`, ...(game.video ? [`Images/web/${game.video}.mp4`, `Images/web/${game.video}.webp`] : [])]) checkFile('index.html', file);
    for (const [label, href] of game.links) {
        if (!label.en || !label.zh) problems.push(`games.js: ${id} has a link without both languages`);
        if (!/^https/.test(href)) checkFile('index.html', href);
    }
    for (const field of ['status', 'line', 'meta']) if (!game[field].en || !game[field].zh) problems.push(`games.js: ${id} needs ${field} in both languages`);
}

// The design system: outside the token list, spacing, borders and corners use tokens.
// Lines that draw a shape or place the homepage stage are listed here on purpose.
const css = read('style.css').replace(/\/\*[\s\S]*?\*\//g, m => m.replace(/[^\n]/g, ' '));
const drawing = /status\.(done|wip) i|clip-stop.*::before|\.cut|\.roster|\.stage-copy|\.stage-controls|:root|\.btn-primary/;
let rule = '';
css.split('\n').forEach((line, n) => {
    const open = line.match(/^\s*([^{}@]+)\{/);
    if (open) rule = open[1];
    if (drawing.test(rule)) return;
    for (const [, name, value] of line.matchAll(/(?:^|[\s;{])((?:margin|padding)[\w-]*|(?:row-|column-)?gap|border(?:-(?:top|right|bottom|left))?|border-radius)\s*:\s*([^;}]+)/g)) {
        const rest = value.replace(/var\([^)]*\)|1px solid transparent|50%/g, '');
        if (/\d*\.?\d+(px|em|rem|vw)/.test(rest) && !/^\s*1px\s*$/.test(rest)) problems.push(`style.css:${n + 1}: ${name}: ${value.trim()} is not a spacing token`);
    }
});

console.log(problems.length ? problems.join('\n') : `All good: ${pages.length} pages, ${Object.keys(zh).length} Chinese texts, ${Object.keys(window.GAMES).length} games.`);
process.exitCode = problems.length ? 1 : 0;
