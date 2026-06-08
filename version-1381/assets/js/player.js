(function () {
  'use strict';

  function initHlsVideo(video) {
    var source = video.getAttribute('data-src');
    var message = document.querySelector('.js-player-message');

    if (!source) {
      return;
    }

    function showMessage(text) {
      if (message) {
        message.textContent = text;
        message.classList.add('is-visible');
      }
    }

    if (window.Hls && window.Hls.isSupported()) {
      var hls = new window.Hls({
        enableWorker: true,
        lowLatencyMode: false,
        backBufferLength: 90
      });
      hls.loadSource(source);
      hls.attachMedia(video);
      hls.on(window.Hls.Events.MANIFEST_PARSED, function () {
        if (message) {
          message.classList.remove('is-visible');
          message.textContent = '';
        }
      });
      hls.on(window.Hls.Events.ERROR, function (eventName, data) {
        if (data && data.fatal) {
          showMessage('视频加载失败，请刷新页面或稍后重试。');
        }
      });
      window.addEventListener('pagehide', function () {
        hls.destroy();
      }, { once: true });
      return;
    }

    if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = source;
      return;
    }

    video.src = source;
    showMessage('当前浏览器可能不支持 HLS 播放，建议使用新版 Chrome、Safari、Edge 或 Firefox。');
  }

  function initPlayOverlay(video) {
    var overlay = document.querySelector('.js-play-button');
    if (!overlay) {
      return;
    }

    function updateOverlay() {
      overlay.classList.toggle('is-hidden', !video.paused);
    }

    overlay.addEventListener('click', function () {
      var playPromise = video.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(function () {
          overlay.classList.remove('is-hidden');
        });
      }
    });

    video.addEventListener('click', function () {
      if (video.paused) {
        video.play();
      } else {
        video.pause();
      }
    });
    video.addEventListener('play', updateOverlay);
    video.addEventListener('pause', updateOverlay);
    video.addEventListener('ended', updateOverlay);
    updateOverlay();
  }

  document.addEventListener('DOMContentLoaded', function () {
    var video = document.querySelector('.js-player');
    if (!video) {
      return;
    }
    initHlsVideo(video);
    initPlayOverlay(video);
  });
}());
