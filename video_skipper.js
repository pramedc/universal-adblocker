// --- CONFIGURATION ---
const SITES = {
  YOUTUBE: "youtube",
  DISNEY: "disneyplus",
  PARAMOUNT: "paramountplus",
};

// Identify current site
const hostname = window.location.hostname;
let currentSite = "";

if (hostname.includes("youtube.com")) currentSite = SITES.YOUTUBE;
else if (hostname.includes("disneyplus.com")) currentSite = SITES.DISNEY;
else if (hostname.includes("paramountplus.com")) currentSite = SITES.PARAMOUNT;

console.log(`Ad Skipper active for: ${currentSite}`);

// --- MAIN LOOP ---
setInterval(() => {
  switch (currentSite) {
    case SITES.YOUTUBE:
      handleYouTube();
      break;
    case SITES.DISNEY:
      handleDisney();
      break;
    case SITES.PARAMOUNT:
      handleParamount();
      break;
  }
}, 500);

// --- HANDLERS ---

function handleYouTube() {
  const video = document.querySelector("video");
  const skipBtn =
    document.querySelector(".ytp-ad-skip-button") ||
    document.querySelector(".ytp-ad-skip-button-modern");

  // 1. Click skip if available
  if (skipBtn) skipBtn.click();

  // 2. Fast forward if ad is showing (and no skip button yet)
  const player = document.querySelector(".html5-video-player");
  if (player && player.classList.contains("ad-showing") && video) {
    fastForwardVideo(video);
    setTimeout(() => skipBtn.click(), 500);
  }

  // 3. Remove overlay banners
  document
    .querySelectorAll(".ytp-ad-overlay-container")
    .forEach((el) => (el.style.display = "none"));
}

function handleDisney() {
  // Disney+ specific selector for the ad timer/counter
  // Note: These class names are often obfuscated, so we look for the overlay container presence
  const adOverlay = document.querySelector(".hudson-container");
  // Or look for specific duration text patterns if classes fail

  const video = document.querySelector("video");

  if (video && adOverlay) {
    // Double check: Disney puts ads in the same video tag.
    // Usually the timeline color changes or specific "Ad" text appears.
    // We look for the "Ad" text in the overlay
    if (
      document.body.innerText.includes("Ad ") ||
      adOverlay.innerText.includes("Ad")
    ) {
      fastForwardVideo(video);
    } else {
      restoreVideo(video);
    }
  }
}

function handleParamount() {
  const video = document.querySelector("video");
  // Paramount often uses a specific container for ads
  const adContainer =
    document.querySelector(".ad-player-container") ||
    document.querySelector(".ads-overlay");

  if (video && adContainer && adContainer.style.display !== "none") {
    fastForwardVideo(video);
  } else if (video) {
    restoreVideo(video);
  }
}

// --- UTILITIES ---

function fastForwardVideo(video) {
  if (!video) return;

  // Only apply if not already applied to avoid console spam
  if (video.playbackRate !== 16) {
    console.log("Skipping Ad -> Speed 16x");
    video.playbackRate = 16;
    video.muted = true;
  }
}

function restoreVideo(video) {
  if (!video) return;

  // Only restore if we previously messed with it
  if (video.playbackRate === 16) {
    console.log("Ad Over -> Restoring Speed 1x");
    video.playbackRate = 1;
    video.muted = false;
  }
}
