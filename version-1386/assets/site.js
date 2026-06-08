document.addEventListener("DOMContentLoaded", function () {
  var menuButton = document.querySelector("[data-menu-button]");
  var mobileNav = document.querySelector("[data-mobile-nav]");

  if (menuButton && mobileNav) {
    menuButton.addEventListener("click", function () {
      mobileNav.classList.toggle("is-open");
    });
  }

  document.querySelectorAll("[data-hero-carousel]").forEach(function (carousel) {
    var slides = Array.prototype.slice.call(carousel.querySelectorAll("[data-hero-slide]"));
    var dots = Array.prototype.slice.call(carousel.querySelectorAll("[data-hero-dot]"));
    var index = 0;

    function showSlide(nextIndex) {
      if (!slides.length) {
        return;
      }
      index = (nextIndex + slides.length) % slides.length;
      slides.forEach(function (slide, slideIndex) {
        slide.classList.toggle("is-active", slideIndex === index);
      });
      dots.forEach(function (dot, dotIndex) {
        dot.classList.toggle("is-active", dotIndex === index);
      });
    }

    dots.forEach(function (dot, dotIndex) {
      dot.addEventListener("click", function () {
        showSlide(dotIndex);
      });
    });

    setInterval(function () {
      showSlide(index + 1);
    }, 5000);
  });

  document.querySelectorAll("[data-fill-from-query]").forEach(function (input) {
    var key = input.getAttribute("data-fill-from-query");
    var params = new URLSearchParams(window.location.search);
    if (key && params.get(key)) {
      input.value = params.get(key);
    }
  });

  document.querySelectorAll(".filter-section").forEach(function (section) {
    var input = section.querySelector("[data-live-search]");
    var list = section.querySelector("[data-filter-list]");

    if (!input || !list) {
      return;
    }

    var items = Array.prototype.slice.call(list.children);

    function applyFilter() {
      var value = input.value.trim().toLowerCase();
      items.forEach(function (item) {
        var text = (item.getAttribute("data-search") || item.textContent || "").toLowerCase();
        item.setAttribute("data-filter-hidden", value && text.indexOf(value) === -1 ? "true" : "false");
      });
    }

    input.addEventListener("input", applyFilter);
    applyFilter();
  });
});
