import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const publicDir = new URL('../public/', import.meta.url);
const input = new URL('urban-cinematic.html', publicDir);
const output = new URL('urban-homepage.html', publicDir);
const assetsDir = new URL('urban-assets/', publicDir);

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


/* Choose a native landscape hero for desktop and the original portrait film for mobile. */
.finished-hero::before{content:"";position:absolute;inset:-32px;background:linear-gradient(90deg,#211c17cc,#211c1773),url('/media/urban-walkthrough-poster.jpg') center/cover;filter:blur(28px);z-index:-3}
.finished-hero__media{object-fit:contain}
.finished-hero__media img{width:100%;height:100%;object-fit:contain;display:block}
.finished-hero__media[hidden]{display:none}
@media(min-width:900px){
 .finished-hero::before{display:none}
 .finished-hero__media,.finished-hero__media img{object-fit:cover;object-position:center}
 .finished-hero__copy{max-width:49vw}
 .finished-hero__copy h1{font-size:clamp(2.8rem,6.2vw,6.5rem)}
 .finished-hero__shade{background:linear-gradient(0deg,#17110ecc 0%,#17110e20 36%,transparent 72%),linear-gradient(90deg,#17110e60 0%,transparent 58%),linear-gradient(180deg,#17110e44,transparent 18%)}
}

.finished-story{position:relative;min-height:100svh;background:#211c17}
.finished-story.scroll-enabled{height:360svh}
.finished-story.scroll-enabled .finished-hero{position:sticky;top:0;height:100svh;min-height:0}
.finished-hero__video{opacity:0}
.finished-hero__video.is-ready{opacity:1}
.finished-hero__progress{position:absolute;right:6vw;bottom:28px;left:6vw;display:flex;align-items:center;gap:14px;font-size:10px;letter-spacing:.13em;text-transform:uppercase;color:#faf4e9}
.finished-hero__progress[hidden]{display:none}
.finished-hero__track{flex:1;height:2px;background:#fff6;overflow:hidden}
.finished-hero__track i{display:block;height:100%;width:100%;background:#f1d2ab;transform:scaleX(0);transform-origin:left}
.finished-hero__progress a{font-size:10px;color:#faf4e9;white-space:nowrap;text-decoration:underline;text-underline-offset:4px}
@media(max-width:899px){.finished-story.scroll-enabled{height:320svh}.finished-hero__progress{bottom:24px;gap:10px;letter-spacing:.07em}}
@media(max-height:620px){.finished-hero{padding-top:75px;padding-bottom:58px}.finished-hero__copy h1{font-size:clamp(2rem,5vw,3.5rem)}.finished-hero__actions{margin-top:12px}.finished-hero__progress{bottom:16px}}
@media(prefers-reduced-motion:reduce){.finished-story.scroll-enabled{height:100svh}.finished-story.scroll-enabled .finished-hero{position:relative}}
</style>`;

const hero = `<section id="transformation" class="finished-story" aria-label="Urban interior design showcase"><div class="finished-hero">
<picture class="finished-hero__media"><source media="(min-width: 900px)" srcset="/media/urban-landscape-enhanced-poster.jpg"><img id="film-fallback" src="/media/urban-walkthrough-poster.jpg" alt="Luxury home design inspiration preview" fetchpriority="high"></picture>
<video id="opening-film" class="finished-hero__media finished-hero__video" muted playsinline preload="auto" aria-label="Scroll-controlled luxury home design inspiration" hidden></video>
<div class="finished-hero__shade" aria-hidden="true"></div>
<div class="finished-hero__copy"><div class="eyebrow">Interior architecture / Gorakhpur</div><h1>Simply elegant.<br><em>Beautifully yours.</em></h1><p>Considered spaces. Refined materials. A home that feels like you.</p>
<div class="finished-hero__actions"><a href="#experience">Explore our interiors ↗</a><a href="#project">Plan your project ↗</a></div></div>
<div class="finished-hero__progress" id="film-progress" hidden><span id="film-instruction">Scroll to explore ↓</span><div class="finished-hero__track" aria-hidden="true"><i id="film-fill"></i></div><a href="#experience">Skip film ↗</a></div>
</div></section>`;

const player = `<script>
(() => {
  const film = document.getElementById('opening-film');
  const section = document.getElementById('transformation');
  const stage = section.querySelector('.finished-hero');
  const progress = document.getElementById('film-progress');
  const instruction = document.getElementById('film-instruction');
  const fill = document.getElementById('film-fill');
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const desktop = matchMedia('(min-width: 900px)');
  let raf = 0, failed = false;
  const enabled = () => !preference.matches && !failed;
  function draw() {
    raf = 0;
    if (!enabled()) return;
    const distance = Math.max(1, section.offsetHeight - stage.offsetHeight);
    const p = Math.max(0, Math.min(1, -section.getBoundingClientRect().top / distance));
    fill.style.transform = 'scaleX(' + p + ')';
    if (film.readyState < 1 || !Number.isFinite(film.duration) || film.seeking) return;
    const lastFrame = 1 / (desktop.matches ? 60 : 30);
    const target = p * Math.max(0, film.duration - lastFrame);
    if (Math.abs(film.currentTime - target) > lastFrame / 2) film.currentTime = target;
  }
  function schedule() { if (!raf) raf = requestAnimationFrame(draw); }
  function applyMode() {
    section.classList.toggle('scroll-enabled', enabled());
    progress.hidden = !enabled();
    film.hidden = !enabled();
    film.pause();
    schedule();
  }
  function chooseFilm() {
    const source = desktop.matches ? '/media/urban-landscape-kitchen-scroll-15s.mp4' : '/media/urban-portrait-kitchen-scroll.mp4';
    const poster = desktop.matches ? '/media/urban-landscape-enhanced-poster.jpg' : '/media/urban-walkthrough-poster.jpg';
    if (film.getAttribute('src') !== source && !preference.matches) {
      failed = false;
      film.classList.remove('is-ready');
      instruction.textContent = 'Loading film…';
      film.poster = poster;
      film.src = source;
    }
    applyMode();
  }
  film.muted = true;
  film.defaultMuted = true;
  film.loop = false;
  film.addEventListener('loadedmetadata', schedule);
  film.addEventListener('loadeddata', () => {
    film.classList.add('is-ready');
    instruction.textContent = 'Scroll to explore ↓';
    schedule();
  });
  film.addEventListener('seeked', schedule);
  film.addEventListener('play', () => film.pause());
  film.addEventListener('error', () => {
    failed = true;
    film.classList.remove('is-ready');
    applyMode();
  });
  window.addEventListener('scroll', schedule, {passive:true});
  window.addEventListener('resize', schedule, {passive:true});
  document.addEventListener('visibilitychange', schedule);
  desktop.addEventListener('change', chooseFilm);
  preference.addEventListener('change', chooseFilm);
  chooseFilm();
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
  // Keep the original design source intact, but do not block the homepage
  // and its scripts on several megabytes of base64-encoded images.
  // Hashing the original bytes deduplicates assets without changing quality.
  mkdirSync(assetsDir, { recursive: true });
  const written = new Set();
  html = html.replace(/data:image\/webp;base64,([A-Za-z0-9+/=]+)/g, (_, encoded) => {
    const bytes = Buffer.from(encoded, 'base64');
    const name = createHash('sha256').update(bytes).digest('hex').slice(0, 24) + '.webp';
    if (!written.has(name)) {
      writeFileSync(new URL(name, assetsDir), bytes);
      written.add(name);
    }
    return '/urban-assets/' + name;
  });
  writeFileSync(output, html);
  console.log(`Urban homepage: ${Buffer.byteLength(html)} bytes; ${written.size} original-quality image assets`);
}
