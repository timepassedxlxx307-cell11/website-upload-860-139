(function () {
  'use strict';

  function $(selector, root) {
    return (root || document).querySelector(selector);
  }

  function $all(selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  }

  function normalize(value) {
    return String(value || '').trim().toLowerCase();
  }

  function initMobileMenu() {
    var button = $('.menu-toggle');
    if (!button) {
      return;
    }

    button.addEventListener('click', function () {
      var opened = document.body.classList.toggle('is-menu-open');
      button.setAttribute('aria-expanded', opened ? 'true' : 'false');
    });
  }

  function initHeroCarousel() {
    var carousel = $('.hero-carousel');
    if (!carousel) {
      return;
    }

    var slides = $all('.hero-slide', carousel);
    var dots = $all('.hero-dot', carousel);
    if (slides.length <= 1) {
      return;
    }

    var activeIndex = 0;
    var timer = null;

    function setActive(index) {
      activeIndex = (index + slides.length) % slides.length;
      slides.forEach(function (slide, current) {
        slide.classList.toggle('is-active', current === activeIndex);
      });
      dots.forEach(function (dot, current) {
        dot.classList.toggle('is-active', current === activeIndex);
        dot.setAttribute('aria-pressed', current === activeIndex ? 'true' : 'false');
      });
    }

    function restart() {
      if (timer) {
        window.clearInterval(timer);
      }
      timer = window.setInterval(function () {
        setActive(activeIndex + 1);
      }, 5200);
    }

    dots.forEach(function (dot, index) {
      dot.addEventListener('click', function () {
        setActive(index);
        restart();
      });
    });

    setActive(0);
    restart();
  }

  function initCardFiltering() {
    var panel = $('.js-filter-panel');
    var grid = $('.js-filter-grid');
    if (!panel || !grid) {
      return;
    }

    var search = $('.js-filter-search', panel);
    var region = $('.js-filter-region', panel);
    var type = $('.js-filter-type', panel);
    var year = $('.js-filter-year', panel);
    var reset = $('.js-filter-reset', panel);
    var countLabel = $('.js-result-count');
    var cards = $all('.movie-card', grid);

    function fillQueryFromUrl() {
      if (!search) {
        return;
      }
      var params = new URLSearchParams(window.location.search);
      var q = params.get('q');
      if (q) {
        search.value = q;
      }
    }

    function update() {
      var q = normalize(search && search.value);
      var selectedRegion = normalize(region && region.value);
      var selectedType = normalize(type && type.value);
      var selectedYear = normalize(year && year.value);
      var visible = 0;

      cards.forEach(function (card) {
        var haystack = normalize(card.getAttribute('data-search'));
        var cardRegion = normalize(card.getAttribute('data-region'));
        var cardType = normalize(card.getAttribute('data-type'));
        var cardYear = normalize(card.getAttribute('data-year'));
        var matched = true;

        if (q && haystack.indexOf(q) === -1) {
          matched = false;
        }
        if (selectedRegion && cardRegion !== selectedRegion) {
          matched = false;
        }
        if (selectedType && cardType !== selectedType) {
          matched = false;
        }
        if (selectedYear && cardYear !== selectedYear) {
          matched = false;
        }

        card.classList.toggle('is-hidden', !matched);
        if (matched) {
          visible += 1;
        }
      });

      if (countLabel) {
        countLabel.textContent = '当前显示 ' + visible + ' 部，共 ' + cards.length + ' 部';
      }
    }

    [search, region, type, year].forEach(function (control) {
      if (control) {
        control.addEventListener('input', update);
        control.addEventListener('change', update);
      }
    });

    if (reset) {
      reset.addEventListener('click', function () {
        if (search) {
          search.value = '';
        }
        if (region) {
          region.value = '';
        }
        if (type) {
          type.value = '';
        }
        if (year) {
          year.value = '';
        }
        update();
      });
    }

    fillQueryFromUrl();
    update();
  }

  function initImageFallback() {
    $all('img').forEach(function (image) {
      image.addEventListener('error', function () {
        image.style.opacity = '0.18';
        image.closest('.poster-link, .detail-cover, .hero-slide, .player-shell')?.classList.add('image-not-found');
      }, { once: true });
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initMobileMenu();
    initHeroCarousel();
    initCardFiltering();
    initImageFallback();
  });
}());
