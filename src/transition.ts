/* ================================================================
   TRANSITION.TS — Full-screen video transition between screens
================================================================ */

let _overlay: HTMLElement | null = null;
let _video: HTMLVideoElement | null = null;
let _active = false;

const FADE_MS = 350;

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

  // Fade in — CSS transition on opacity handles the smooth appearance
  overlay.classList.add('active');

  const finish = () => {
    video.onended = null;
    // Fade video out first, then fade the overlay out behind it
    video.style.opacity = '0';
    overlay.classList.remove('active');
    setTimeout(() => {
      _active = false;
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
