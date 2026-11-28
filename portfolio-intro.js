const intro = document.querySelector("#portfolio-intro");
const video = document.querySelector("#intro-video");
const content = document.querySelector("#portfolio-content");
const header = content.querySelector(".portfolio-header");
const control = document.querySelector("#intro-control");
const skip = document.querySelector("#intro-skip");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

function goToHeader() {
  content.hidden = false;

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
  goToHeader();
}

function handleVideoError() {
  intro.hidden = true;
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
  video.currentTime = 0;
  playIntro();
});

skip.addEventListener("click", finishIntro);
video.addEventListener("ended", finishIntro);
video.addEventListener("error", handleVideoError);
video.querySelector("source").addEventListener("error", handleVideoError);

if (!video.error && video.networkState !== video.NETWORK_NO_SOURCE) {
  intro.hidden = false;
  content.hidden = true;
  playIntro();
}
