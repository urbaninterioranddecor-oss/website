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

/* The walkthrough is portrait; preserve the original composition instead of cropping it to a wide frame. */
.finished-hero::before{content:"";position:absolute;inset:-32px;background:linear-gradient(90deg,#211c17cc,#211c1773),url('/media/urban-walkthrough-poster.jpg') center/cover;filter:blur(28px);z-index:-3}
.finished-hero__media{object-fit:contain}
.finished-hero__media[hidden]{display:none}
@media(min-width:900px){
  .finished-hero__media{inset:0 6vw 0 auto;width:min(46vw,56.25svh);height:100%;object-fit:contain}
  .finished-hero__copy{max-width:49vw}
  .finished-hero__copy h1{font-size:clamp(2.8rem,6.2vw,6.5rem)}
  .finished-hero__shade{background:linear-gradient(90deg,#17110e96,transparent 67%),linear-gradient(0deg,#17110ebf,transparent 30%)}
}

/* Portrait film retained; wide desktop sides are AI-assisted panoramas timed to playback. */
.finished-hero__panoramas{display:none}
@media(min-width:900px){
  .finished-hero::before{z-index:-4}
  .finished-hero__panoramas{display:block;position:absolute;inset:0;overflow:hidden;z-index:-3;pointer-events:none;background:url('/media/urban-wide-1.webp') center/cover no-repeat}
  .finished-hero__panoramas img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transform:scale(1.025);filter:brightness(.90) saturate(.92) blur(1.5px);transition:opacity .9s ease,transform 8s ease-out}
  .finished-hero__panoramas img.is-active{opacity:1;transform:scale(1.065)}
  .finished-hero__media{inset:0 auto 0 50%;width:min(100%,56.25svh);height:100%;transform:translateX(-50%);object-fit:contain;mask-image:linear-gradient(90deg,transparent 0%,#000 9%,#000 91%,transparent 100%)}
  .finished-hero__shade{background:linear-gradient(90deg,#17110e73,transparent 67%),linear-gradient(0deg,#17110ee8 0%,#17110e30 42%,transparent 75%)}
}
@media(prefers-reduced-motion:reduce){.finished-hero__panoramas img{transition:none}}
</style>`;

const hero = `<section id="transformation" class="finished-hero" aria-label="Urban interior design showcase">
<div class="finished-hero__panoramas" id="film-panoramas" aria-hidden="true"></div>
<img id="film-fallback" class="finished-hero__media" src="/media/urban-walkthrough-poster.jpg" alt="Luxury home walkthrough preview" fetchpriority="high">
<video id="opening-film" class="finished-hero__media" src="/media/urban-walkthrough-web.mp4" poster="/media/urban-walkthrough-poster.jpg" muted playsinline loop preload="metadata" aria-label="Luxury home design inspiration walkthrough"></video>
<div class="finished-hero__shade" aria-hidden="true"></div>
<div class="finished-hero__copy"><div class="eyebrow">Interior architecture / Gorakhpur</div><h1>Simply elegant.<br><em>Beautifully yours.</em></h1><p>Considered spaces. Refined materials. A home that feels like you.</p>
<div class="finished-hero__actions"><a href="#experience">Explore our interiors ↗</a><a href="#project">Plan your project ↗</a><button id="film-toggle" type="button" hidden>Play film</button></div></div>
</section>`;

const player = `<script>
(() => {
  const film = document.getElementById('opening-film');
  const button = document.getElementById('film-toggle');
  const preference = matchMedia('(prefers-reduced-motion: reduce)');

  const panoramas = document.getElementById('film-panoramas');
  const desktop = matchMedia('(min-width: 900px)');
  const frames = [1,7,14,21,28,35,42,49];
  const times = [0,4.5,10.5,17.5,24.5,31.5,38.5,45.5];
  let panoramaLayers = [], activeScene = -1;
  function syncPanorama() {
    if (!desktop.matches) return;
    if (!panoramaLayers.length) {
      panoramaLayers = frames.map((anchor, i) => {
        const img = document.createElement('img');
        img.alt = '';
        img.decoding = 'async';
        img.fetchPriority = i === 0 ? 'high' : 'low';
        img.src = '/media/urban-wide-' + anchor + '.webp';
        panoramas.appendChild(img);
        return img;
      });
    }
    let current = 0;
    for (let i = 1; i < times.length; i++) if (film.currentTime >= times[i]) current = i;
    if (current !== activeScene) {
      panoramaLayers.forEach((img, i) => img.classList.toggle('is-active', i === current));
      activeScene = current;
      panoramas.dataset.scene = String(frames[current]);
    }
  }
  desktop.addEventListener('change', syncPanorama);
  film.addEventListener('timeupdate', syncPanorama);
  film.addEventListener('seeked', syncPanorama);
  syncPanorama();

  let visible = false, userPaused = false, manualPlay = false;
  const sync = () => { button.textContent = film.paused ? 'Play film' : 'Pause film'; };
  const update = () => {
    if (document.hidden || !visible || userPaused || (preference.matches && !manualPlay)) film.pause();
    else film.play().catch(sync);
  };
  film.muted = true;
  film.defaultMuted = true;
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
  const section = document.getElementById('transformation');
  const rect = section.getBoundingClientRect();
  visible = rect.bottom > 0 && rect.top < window.innerHeight;
  update();
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    }, { threshold: .15 }).observe(section);
  }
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
