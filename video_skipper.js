/**
 * 1. UI ACTIONS
 * Added Amazon-specific selectors for trailers and ads.
 */
const SkipActions = {
  selectors: [
    ".ytp-ad-skip-button", // YouTube
    ".atvwebplayersdk-skiptrailer-button", // Amazon Trailers/Recaps
    ".fu374p9", // Amazon Ad skip (frequently changes)
    "button.adSkipButton", // Amazon General
    ".ad-skip", // Generic
  ],

  tryClick() {
    for (const selector of this.selectors) {
      const btn = document.querySelector(selector);
      if (btn && btn.offsetParent !== null) {
        btn.click();
        return true;
      }
    }
    return false;
  },
};

/**
 * 2. RETRY LOGIC (The "Burst-Fire" Module)
 */
const AttemptLoop = {
  isRunning: false,
  start(times, interval) {
    if (this.isRunning) return;
    this.isRunning = true;
    let count = 0;
    const loop = setInterval(() => {
      const success = SkipActions.tryClick();
      count++;
      if (success || count >= times) {
        clearInterval(loop);
        this.isRunning = false;
        if (success)
          console.log(`[Skipper] Button clicked on attempt ${count}`);
      }
    }, interval);
  },
};

/**
 * 3. VIDEO CONTROL
 */
const VideoController = {
  speedUp(video) {
    // Amazon sometimes caps playbackRate; 16x might trigger a pause.
    // If it breaks, try 8.
    if (video.playbackRate < 16) {
      video.muted = true;
      video.playbackRate = 16;
    }
  },
  reset(video) {
    if (video.playbackRate > 1) {
      video.playbackRate = 1;
      video.muted = false;
    }
  },
};

/**
 * 4. ORCHESTRATOR
 * Updated to detect Amazon-specific ad containers.
 */
class AdEngine {
  checkState() {
    const video = document.querySelector("video");
    if (!video) return;

    // YouTube Detection
    const ytPlayer = document.querySelector(".html5-video-player");
    const isYTAd =
      ytPlayer &&
      (ytPlayer.classList.contains("ad-showing") ||
        ytPlayer.classList.contains("ad-interrupting"));

    // Amazon Detection
    // Amazon usually wraps ads in a specific container or shows an 'Ad' label
    const isAmazonAd =
      !!document.querySelector(".atvwebplayersdk-ad-container") ||
      !!document.querySelector(".ad-showing");

    if (isYTAd || isAmazonAd) {
      VideoController.speedUp(video);
      AttemptLoop.start(10, 1000); // Increased attempts for Amazon's longer ads
    } else {
      VideoController.reset(video);
    }
  }

  init() {
    console.log("Ad Skipper Active: Support for YouTube & Amazon enabled.");

    const trigger = () => this.checkState();

    // Amazon swaps video elements often, so we need a broad observer
    const observer = new MutationObserver(trigger);
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
    });

    // Fallback for players that don't trigger DOM mutations often
    setInterval(trigger, 1000);
  }
}

// EXECUTION
const host = window.location.hostname;
if (host.includes("youtube.com") || host.includes("amazon.")) {
  new AdEngine().init();
}
