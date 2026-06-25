// script.js - Updated for custom video controls
(function () {
  const video = document.getElementById("vslVideo");
  const playPauseBtn = document.getElementById("playPauseBtn");
  const soundToggleBtn = document.getElementById("soundToggleBtn");
  const q1 = document.getElementById("q1");
  const q2 = document.getElementById("q2");
  const loading1 = document.getElementById("loading1");
  const loading2 = document.getElementById("loading2");
  const loading3 = document.getElementById("loading3");
  const qualify = document.getElementById("qualify");
  const progressLabel = document.getElementById("progressLabel");
  const progressFill = document.getElementById("progressFill");
  const countingItem = document.getElementById("countingItem");
  const callButton = document.getElementById("nmb-btn");
  let countdownInterval;

  function pushCallGridTags(tags) {
    try {
      if (window.callGrid && typeof window.callGrid.addTags === "function") {
        window.callGrid.addTags(tags);
      }
    } catch (error) {
      console.warn("CallGrid tags not added", error);
    }
  }

  function setVideoSound(enabled) {
    if (!video) return;
    video.muted = !enabled;
    video.volume = enabled ? 1 : 0;
    updateSoundIcon();
    if (video.paused) {
      video.play().catch(function () {
        video.muted = true;
        updateSoundIcon();
      });
    }
  }

  function updatePlayPause() {
    if (!playPauseBtn) return;
    if (video.paused) {
      playPauseBtn.textContent = '▶';
      playPauseBtn.setAttribute('aria-label', 'Play video');
    } else {
      playPauseBtn.textContent = '⏸';
      playPauseBtn.setAttribute('aria-label', 'Pause video');
    }
  }

  function updateSoundIcon() {
    if (!soundToggleBtn) return;
    if (video.muted) {
      soundToggleBtn.textContent = '🔇';
      soundToggleBtn.className = 'ctrl-btn sound-off';
      soundToggleBtn.setAttribute('aria-label', 'Unmute sound');
    } else {
      soundToggleBtn.textContent = '🔊';
      soundToggleBtn.className = 'ctrl-btn sound-on';
      soundToggleBtn.setAttribute('aria-label', 'Mute sound');
    }
  }

  function scrollQuizIntoView() {
    document.getElementById("quizCard").scrollIntoView({
      behavior: "smooth",
      block: "center"
    });
  }

  function scrollPageToTop() {
    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  }

  function showOnly(panel) {
    [q1, q2, loading1, loading2, loading3, qualify].forEach(function (item) {
      item.classList.toggle("hidden", item !== panel);
    });
  }

  function updateProgress(step) {
    progressLabel.textContent = "Step " + step + " of 2";
    progressFill.style.width = step === 1 ? "50%" : "100%";
  }

  function showLoadingSequence() {
    document.body.classList.add("loading-mode");
    document.body.classList.remove("video-dismissed");
    progressLabel.textContent = "Checking eligibility";
    progressFill.style.width = "100%";
    showOnly(loading1);
    scrollPageToTop();

    window.setTimeout(function () {
      showOnly(loading2);
      window.setTimeout(function () {
        showOnly(loading3);
        window.setTimeout(function () {
          showOnly(qualify);
          startCountdown();
          checkGoogleAdsOnFinalStep();
          scrollQuizIntoView();
        }, 750);
      }, 750);
    }, 750);
  }

  function startCountdown() {
    let total = 5 * 60;
    clearInterval(countdownInterval);

    countdownInterval = window.setInterval(function () {
      const minutes = Math.floor(total / 60);
      const seconds = total % 60;
      countingItem.textContent = String(minutes).padStart(2, "0") + ":" + String(seconds).padStart(2, "0");
      total -= 1;

      if (total < 0) {
        clearInterval(countdownInterval);
      }
    }, 1000);
  }

  function checkGoogleAdsOnFinalStep() {
    const params = new URLSearchParams(window.location.search);
    const isGoogleAds = ["gclid", "wbraid", "gbraid", "ref_id"].some(function (key) {
      return (params.get(key) || "").trim();
    });

    if (isGoogleAds) {
      return;
    }

    qualify.innerHTML = '<div class="blocked-message">We\'re sorry, this page is not accessible at the moment.</div>';
  }

  // ---- Custom Video Controls Event Listeners ----
  
  // Play/Pause button
  if (playPauseBtn) {
    playPauseBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      if (video.paused) {
        video.play().catch(function () {});
      } else {
        video.pause();
      }
      updatePlayPause();
    });
  }

  // Sound toggle button
  if (soundToggleBtn) {
    soundToggleBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      video.muted = !video.muted;
      if (!video.muted) {
        video.volume = 1;
      }
      updateSoundIcon();
    });
  }

  // Video click toggles play/pause
  if (video) {
    video.addEventListener('click', function () {
      if (video.paused) {
        video.play().catch(function () {});
      } else {
        video.pause();
      }
      updatePlayPause();
    });

    // Video events to sync buttons
    video.addEventListener('play', updatePlayPause);
    video.addEventListener('pause', updatePlayPause);
    video.addEventListener('volumechange', updateSoundIcon);
  }

  // ---- Quiz Event Listeners ----

  // Q1: Age slider "Continue" button
  document.querySelector(".q1-btn")?.addEventListener("click", function (e) {
    setVideoSound(true);
    pushCallGridTags({ age: this.dataset.age });
    updateProgress(2);
    showOnly(q2);
    scrollQuizIntoView();
  });

  // Q2: Yes/No buttons
  document.querySelectorAll(".q2-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      setVideoSound(true);
      pushCallGridTags({ ab: this.id === "abyes" ? "yes" : "no" });
      showLoadingSequence();
    });
  });

  // ---- Call button ----
  if (callButton) {
    callButton.addEventListener("click", function () {
      if (video) {
        video.pause();
        video.removeAttribute("src");
        video.querySelectorAll("source").forEach(function (source) {
          source.removeAttribute("src");
        });
        video.load();
      }

      document.body.classList.add("video-dismissed");

      try {
        gtag('event', 'conversion', {
          'send_to': 'AW-11388829283/5Xl9CM2K9vAYEOP8zrYq'
        });
      } catch (error) {
        console.warn("gtag not defined", error);
      }
    });
  }

  // ---- Initialize ----
  if (video) {
    // Start video autoplay
    video.play().catch(function () {
      video.muted = true;
      updateSoundIcon();
    });

    // Initial button states
    updatePlayPause();
    updateSoundIcon();
  }

  // Expose setVideoSound for any external use
  window.setVideoSound = setVideoSound;
})();