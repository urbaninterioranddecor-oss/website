import { readFileSync, writeFileSync } from 'node:fs';

const publicDir = new URL('../public/', import.meta.url);
const input = new URL('urban-cinematic.html', publicDir);
const output = new URL('urban-homepage.html', publicDir);

const css = `<style>
.finished-hero{position:relative;min-height:100svh;isolation:isolate;overflow:hidden;display:flex;align-items:flex-end;background:#211c17;color:#faf4e9;padding:110px 6vw 92px}
.finished-hero__media,.finished-hero__shade{position:absolute;inset:0;width:100%;height:100%}
.finished-hero__media{object-fit:cover;object-position:center;z-index:-2}
.finished-hero__shade{z-index:-1;pointer-events:none;background:linear-gradient(0deg,#17110eef,#17110e4d 48%,transparent 78%),linear-gradient(90deg,#120e0b80,transparent 82%)}
.finished-hero__copy{max-width:48rem}.finished-hero__copy h1{font:clamp(2.8rem,8vw,7rem)/.96 Georgia,serif;letter-spacing:-.055em;margin:.2em 0}.finished-hero__copy em{color:#f1d2ab}.finished-hero__copy p{line-height:1.55}
.finished-hero__actions{display:flex;gap:12px 20px;align-items:center;flex-wrap:wrap;margin-top:22px}
.finished-hero__actions a,.finished-hero__actions button{padding:10px 14px;text-decoration:none;border:1px solid #f0dfc6;color:#faf4e9;background:#211c17cc}.finished-hero__actions a:first-child{color:#231b14;background:#f0dfc6}
.finished-hero__actions [hidden]{display:none}
@media(prefers-reduced-motion:reduce){.finished-hero *{scroll-behavior:auto}}
</style>`;

const hero = `<section id="transformation" class="finished-hero" aria-label="Finished living room concept">
<img id="film-fallback" class="finished-hero__media" src="/media/urban-living-poster.jpg" alt="Warm contemporary living room design concept" fetchpriority="high">
<video id="opening-film" class="finished-hero__media" src="/media/urban-living-film.mp4" poster="/media/urban-living-poster.jpg" muted playsinline loop preload="metadata" aria-label="Animated living room concept"></video>
<div class="finished-hero__shade" aria-hidden="true"></div>
<div class="finished-hero__copy"><div class="eyebrow">Interior architecture / Gorakhpur</div><h1>Simply elegant.<br><em>Beautifully yours.</em></h1><p>Considered spaces. Refined materials. A home that feels like you.</p>
<div class="finished-hero__actions"><a href="#experience">Explore our interiors ↗</a><a href="#project">Plan your project ↗</a><button id="film-toggle" type="button" hidden>Play film</button></div></div>
</section>`;

const player = `<script>
(() => {
  const film = document.getElementById('opening-film');
  const button = document.getElementById('film-toggle');
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  let visible = false, userPaused = false, manualPlay = false;
  const sync = () => { button.textContent = film.paused ? 'Play film' : 'Pause film'; };
  const update = () => {
    if (document.hidden || !visible || userPaused || (preference.matches && !manualPlay)) film.pause();
    else film.play().catch(sync);
  };
  film.addEventListener('play', sync);
  film.addEventListener('pause', sync);
  film.addEventListener('error', () => { film.hidden = true; button.hidden = true; });
  button.hidden = Boolean(film.error);
  if (film.error) film.hidden = true;
  button.addEventListener('click', () => {
    userPaused = !film.paused; manualPlay = !userPaused;
    if (userPaused) film.pause(); else film.play().catch(sync);
  });
  preference.addEventListener('change', () => { manualPlay = false; update(); });
  document.addEventListener('visibilitychange', update);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; update(); }, { threshold: .15 })
    .observe(document.getElementById('transformation'));
})();
</script>`;

function replaceExactlyOnce(html, marker, value) {
  if (Array.from(html.matchAll(marker)).length !== 1) throw new Error('Homepage source structure changed: ' + marker.source);
  return html.replace(marker, () => value);
}

export function buildHomepage() {
  let html = readFileSync(input, 'utf8');
  html = replaceExactlyOnce(html, /<section id="transformation" class="build-story"[^>]*>[\s\S]*?<\/section>/g, hero);
  html = replaceExactlyOnce(html, /\/\/ Construction is rendered from one aligned architectural concept,[\s\S]*?(?=<\/script><\/body>)/g, '');
  html = replaceExactlyOnce(html, /<\/head>/g, css + '</head>');
  html = replaceExactlyOnce(html, /<\/body>/g, player + '</body>');
  writeFileSync(output, html);
}
