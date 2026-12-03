const intro = document.querySelector("#portfolio-intro");
const video = document.querySelector("#intro-video");
const content = document.querySelector("#portfolio-content");
const header = content.querySelector(".portfolio-header");
const control = document.querySelector("#intro-control");
const skip = document.querySelector("#intro-skip");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

const desktopSource = video.querySelector("source");
const phonePortrait = window.matchMedia("(orientation: portrait) and (max-width: 600px)");
const tabletPortrait = window.matchMedia("(orientation: portrait) and (max-width: 1100px)");

function selectIntroSource() {
  const variant = phonePortrait.matches ? "phone" : tabletPortrait.matches ? "tablet" : "desktop";
  if (video.dataset.variant === variant) return;
  video.dataset.variant = variant;
  const url = variant === "phone" ? video.dataset.phoneSrc :
    variant === "tablet" ? video.dataset.tabletSrc : desktopSource.getAttribute("src");
  if (url) video.src = url;
}

let bannerSlide;
function goToHeader(swipe = false) {
  content.hidden = false;
  header.hidden = false;
  bannerSlide?.cancel();
  if (swipe && !reducedMotion.matches && typeof header.animate === "function") {
    bannerSlide = header.animate(
      [{ transform: "translateY(-105%)" }, { transform: "translateY(0)" }],
      { duration: 520, easing: "cubic-bezier(.22,.8,.22,1)" }
    );
  }

  requestAnimationFrame(() => {
    header.tabIndex = -1;
    header.focus({ preventScroll: true });

    const finDelVideo = window.scrollY + intro.getBoundingClientRect().bottom;

    window.scrollTo({
      top: finDelVideo,
      behavior: reducedMotion.matches ? "instant" : "smooth"
    });
  });
}

function finishIntro() {
  video.pause();
  skip.hidden = true;
  control.textContent = "↻ Repetir intro";
  control.hidden = false;
  goToHeader(true);
}

function handleVideoError() {
  intro.hidden = true;
  header.hidden = false;
  if (content.hidden) goToHeader();
}

async function playIntro() {
  control.hidden = true;
  skip.hidden = false;

  try {
    await video.play();
  } catch (error) {
    if (error.name === "AbortError") return;

    if (error.name === "NotAllowedError") {
      control.textContent = "▶ Reproducir intro";
      control.hidden = false;
    } else {
      handleVideoError();
    }
  }
}

control.addEventListener("click", () => {
  selectIntroSource();
  header.hidden = true;
  if (video.readyState > 0) video.currentTime = 0;
  playIntro();
});

skip.addEventListener("click", finishIntro);
video.addEventListener("ended", finishIntro);
video.addEventListener("error", handleVideoError);
video.querySelector("source").addEventListener("error", handleVideoError);

if (["#cuenta", "#comentarios"].includes(location.hash)) {
  intro.hidden = true;
  content.hidden = false;
} else if (!video.error && video.networkState !== video.NETWORK_NO_SOURCE) {
  intro.hidden = false;
  content.hidden = true;
  selectIntroSource();
  playIntro();
}
