document.addEventListener("DOMContentLoaded", function () {
  var video = document.querySelector("video[data-hls]");
  var button = document.querySelector("[data-play-button]");

  if (!video) {
    return;
  }

  var src = video.getAttribute("data-hls");
  var hlsInstance = null;

  function attachSource() {
    if (!src || video.getAttribute("data-ready") === "true") {
      return;
    }

    if (window.Hls && window.Hls.isSupported()) {
      hlsInstance = new window.Hls({
        enableWorker: true,
        lowLatencyMode: true,
        backBufferLength: 90
      });
      hlsInstance.loadSource(src);
      hlsInstance.attachMedia(video);
    } else {
      video.src = src;
    }

    video.setAttribute("data-ready", "true");
  }

  function startPlay() {
    attachSource();
    var promise = video.play();
    if (promise && typeof promise.catch === "function") {
      promise.catch(function () {});
    }
  }

  attachSource();

  if (button) {
    button.addEventListener("click", startPlay);
    video.addEventListener("play", function () {
      button.classList.add("is-hidden");
    });
    video.addEventListener("pause", function () {
      if (!video.ended) {
        button.classList.remove("is-hidden");
      }
    });
  }

  video.addEventListener("click", function () {
    if (video.paused) {
      startPlay();
    }
  });

  window.addEventListener("beforeunload", function () {
    if (hlsInstance) {
      hlsInstance.destroy();
    }
  });
});
