/**
 * 1. UI ACTIONS
 * Responsibility: Executing the physical click and finding elements.
 */
const SkipActions = {
  selectors: [
    ".ytp-ad-skip-button",
    ".ytp-ad-skip-button-modern",
    ".ytp-skip-ad-button",
    ".ytp-ad-skip-button-slot",
  ],

  tryClick() {
    for (const selector of this.selectors) {
      const btn = document.querySelector(selector);
      if (btn && btn.offsetParent !== null) {
        // offsetParent check ensures button is visible
        btn.click();
        return true;
      }
    }
    return false;
  },
};

/**
 * 2. RETRY LOGIC (The "Burst-Fire" Module)
 * Responsibility: Managing the 7-second attempt loop.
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

      // Stop if clicked or reached max attempts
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
 * Responsibility: Handling playback speed and volume.
 */
const VideoController = {
  speedUp(video) {
    if (video.playbackRate !== 16) {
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
 * Responsibility: Detecting ad state and delegating tasks.
 */
class AdEngine {
  constructor() {
    this.player = document.querySelector(".html5-video-player");
  }

  checkState() {
    const video = document.querySelector("video");
    this.player = this.player || document.querySelector(".html5-video-player");

    if (!video || !this.player) return;

    const isAd =
      this.player.classList.contains("ad-showing") ||
      this.player.classList.contains("ad-interrupting");

    if (isAd) {
      // 1. Fast forward immediately
      VideoController.speedUp(video);

      // 2. Trigger the 7-second skip attempt loop
      AttemptLoop.start(7, 1000);
    } else {
      VideoController.reset(video);
    }
  }

  init() {
    console.log("Ad Skipper Active: Burst-fire mode enabled.");

    // Listen to video time updates and DOM changes
    const trigger = () => this.checkState();
    document.addEventListener("timeupdate", trigger, true);

    const observer = new MutationObserver(trigger);
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
    });
  }
}

// EXECUTION
if (window.location.hostname.includes("youtube.com")) {
  new AdEngine().init();
}
