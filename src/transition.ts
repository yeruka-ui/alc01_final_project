/* ================================================================
   TRANSITION.TS — Full-screen video transition between screens
================================================================ */

let _overlay: HTMLElement | null = null;
let _video: HTMLVideoElement | null = null;
let _active = false;

const FADE_MS = 350;

/* ── Background music singleton ─────────────────────────────── */
let _bgMusic: HTMLAudioElement | null = null;
const BG_VOL = 0.35;         // normal playback volume
const BG_DUCK_MS = 300;      // fade-out duration when transition starts

/** Call once (after first user interaction) to start looping bg music. */
export function startBgMusic(): void {
  if (_bgMusic) return;
  _bgMusic = new Audio('assets/sounds/bg-music.mp3');
  _bgMusic.loop   = true;
  _bgMusic.volume = 0;
  _bgMusic.play().catch(() => {});
  // Fade in gently so it doesn't blast in
  const step = BG_VOL / 20;
  const ramp = setInterval(() => {
    if (!_bgMusic) { clearInterval(ramp); return; }
    _bgMusic.volume = Math.min(_bgMusic.volume + step, BG_VOL);
    if (_bgMusic.volume >= BG_VOL) clearInterval(ramp);
  }, BG_DUCK_MS / 20);
}

function duckBgMusic(): void {
  if (!_bgMusic || _bgMusic.paused) return;
  const step = _bgMusic.volume / 20;
  const ramp = setInterval(() => {
    if (!_bgMusic) { clearInterval(ramp); return; }
    _bgMusic.volume = Math.max(_bgMusic.volume - step, 0);
    if (_bgMusic.volume <= 0) { _bgMusic.pause(); clearInterval(ramp); }
  }, BG_DUCK_MS / 20);
}

function unduckBgMusic(): void {
  if (!_bgMusic) return;
  _bgMusic.volume = 0;
  _bgMusic.play().catch(() => {});
  const step = BG_VOL / 20;
  const ramp = setInterval(() => {
    if (!_bgMusic) { clearInterval(ramp); return; }
    _bgMusic.volume = Math.min(_bgMusic.volume + step, BG_VOL);
    if (_bgMusic.volume >= BG_VOL) clearInterval(ramp);
  }, BG_DUCK_MS / 20);
}

function ensureEls(): boolean {
  if (!_overlay) _overlay = document.getElementById('transition-overlay');
  if (!_video)   _video   = document.getElementById('transition-video') as HTMLVideoElement | null;
  return !!(_overlay && _video);
}

/** True while the overlay is covering the screen (including fade in/out). */
export function isTransitionActive(): boolean {
  return _active;
}

export function playTransition(onComplete: () => void): void {
  if (!ensureEls()) { onComplete(); return; }

  const overlay = _overlay!;
  const video   = _video!;

  _active = true;
  video.currentTime = 0;
  duckBgMusic();

  // Fade in — CSS transition on opacity handles the smooth appearance
  overlay.classList.add('active');

  const finish = () => {
    video.onended = null;
    // Fade video out first, then fade the overlay out behind it
    video.style.opacity = '0';
    overlay.classList.remove('active');
    setTimeout(() => {
      _active = false;
      unduckBgMusic();
      onComplete();
    }, FADE_MS);
  };

  // Wait for the overlay fade-in to complete before playing the video.
  setTimeout(() => {
    video.onended = finish;
    video.play().then(() => {
      // Fade the video in once playback has started
      video.style.opacity = '1';
    }).catch(() => {
      // Video unavailable or autoplay blocked — hold the black frame briefly
      setTimeout(finish, 600);
    });
  }, FADE_MS);
}
