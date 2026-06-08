(function () {
    function ready(fn) {
        if (document.readyState !== "loading") {
            fn();
        } else {
            document.addEventListener("DOMContentLoaded", fn);
        }
    }

    function setupNav() {
        var toggle = document.querySelector("[data-nav-toggle]");
        var menu = document.querySelector("[data-mobile-nav]");
        if (!toggle || !menu) {
            return;
        }
        toggle.addEventListener("click", function () {
            menu.classList.toggle("open");
        });
    }

    function setupHero() {
        var slider = document.querySelector("[data-hero-slider]");
        if (!slider) {
            return;
        }
        var slides = Array.prototype.slice.call(slider.querySelectorAll(".hero-slide"));
        var dots = Array.prototype.slice.call(slider.querySelectorAll(".hero-dot"));
        var prev = slider.querySelector("[data-hero-prev]");
        var next = slider.querySelector("[data-hero-next]");
        var index = 0;
        var timer = null;

        function show(nextIndex) {
            if (!slides.length) {
                return;
            }
            index = (nextIndex + slides.length) % slides.length;
            slides.forEach(function (slide, slideIndex) {
                slide.classList.toggle("active", slideIndex === index);
            });
            dots.forEach(function (dot, dotIndex) {
                dot.classList.toggle("active", dotIndex === index);
            });
        }

        function start() {
            stop();
            timer = window.setInterval(function () {
                show(index + 1);
            }, 5200);
        }

        function stop() {
            if (timer) {
                window.clearInterval(timer);
                timer = null;
            }
        }

        if (prev) {
            prev.addEventListener("click", function () {
                show(index - 1);
                start();
            });
        }
        if (next) {
            next.addEventListener("click", function () {
                show(index + 1);
                start();
            });
        }
        dots.forEach(function (dot, dotIndex) {
            dot.addEventListener("click", function () {
                show(dotIndex);
                start();
            });
        });
        slider.addEventListener("mouseenter", stop);
        slider.addEventListener("mouseleave", start);
        show(0);
        start();
    }

    function setupFilters() {
        var toolbars = Array.prototype.slice.call(document.querySelectorAll("[data-filter-toolbar]"));
        toolbars.forEach(function (toolbar) {
            var scope = toolbar.closest("main") || document;
            var cards = Array.prototype.slice.call(scope.querySelectorAll(".movie-card, .rank-item"));
            var buttons = Array.prototype.slice.call(toolbar.querySelectorAll("[data-filter]"));
            var input = toolbar.querySelector("[data-local-search]");
            var current = "all";

            function cardText(card) {
                return [
                    card.getAttribute("data-title"),
                    card.getAttribute("data-region"),
                    card.getAttribute("data-type"),
                    card.getAttribute("data-year"),
                    card.getAttribute("data-genre"),
                    card.textContent
                ].join(" ").toLowerCase();
            }

            function apply() {
                var keyword = input ? input.value.trim().toLowerCase() : "";
                cards.forEach(function (card) {
                    var content = cardText(card);
                    var matchFilter = current === "all" || content.indexOf(current.toLowerCase()) !== -1;
                    var matchKeyword = !keyword || content.indexOf(keyword) !== -1;
                    card.classList.toggle("hidden-card", !(matchFilter && matchKeyword));
                });
            }

            buttons.forEach(function (button) {
                button.addEventListener("click", function () {
                    buttons.forEach(function (item) {
                        item.classList.remove("active");
                    });
                    button.classList.add("active");
                    current = button.getAttribute("data-filter") || "all";
                    apply();
                });
            });

            if (input) {
                input.addEventListener("input", apply);
            }
        });
    }

    function escapeHtml(value) {
        return String(value || "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }

    function setupSearchPage() {
        var form = document.querySelector("[data-search-form]");
        var input = document.querySelector("[data-search-input]");
        var results = document.querySelector("[data-search-results]");
        if (!form || !input || !results || !window.MOVIE_SEARCH_INDEX) {
            return;
        }

        function render(query) {
            var q = String(query || "").trim().toLowerCase();
            var pool = window.MOVIE_SEARCH_INDEX;
            var matches = pool.filter(function (movie) {
                if (!q) {
                    return movie.featured;
                }
                return [movie.title, movie.region, movie.type, movie.year, movie.genre, movie.tags].join(" ").toLowerCase().indexOf(q) !== -1;
            }).slice(0, q ? 120 : 48);

            if (!matches.length) {
                results.innerHTML = '<div class="search-empty">暂无匹配结果，可尝试更换片名、地区或类型。</div>';
                return;
            }

            results.innerHTML = matches.map(function (movie) {
                return [
                    '<article class="movie-card">',
                    '<a class="poster-link" href="' + escapeHtml(movie.href) + '">',
                    '<img src="' + escapeHtml(movie.cover) + '" alt="' + escapeHtml(movie.title) + '" loading="lazy">',
                    '<span class="poster-badge">' + escapeHtml(movie.type) + '</span>',
                    '</a>',
                    '<div class="card-body">',
                    '<div class="card-meta"><span>' + escapeHtml(movie.year) + '</span><span>' + escapeHtml(movie.region) + '</span></div>',
                    '<h3><a href="' + escapeHtml(movie.href) + '">' + escapeHtml(movie.title) + '</a></h3>',
                    '<p>' + escapeHtml(movie.oneLine) + '</p>',
                    '<div class="tag-line"><span>' + escapeHtml(movie.category) + '</span></div>',
                    '</div>',
                    '</article>'
                ].join('');
            }).join('');
        }

        var params = new URLSearchParams(window.location.search);
        var initial = params.get("q") || "";
        input.value = initial;
        render(initial);

        form.addEventListener("submit", function (event) {
            event.preventDefault();
            var value = input.value.trim();
            var url = new URL(window.location.href);
            if (value) {
                url.searchParams.set("q", value);
            } else {
                url.searchParams.delete("q");
            }
            window.history.replaceState({}, "", url.toString());
            render(value);
        });

        input.addEventListener("input", function () {
            render(input.value);
        });
    }

    window.initMoviePlayer = function (videoId, coverId, source) {
        ready(function () {
            var video = document.getElementById(videoId);
            var cover = document.getElementById(coverId);
            var loaded = false;

            if (!video || !source) {
                return;
            }

            function attach() {
                if (loaded) {
                    return;
                }
                loaded = true;
                if (video.canPlayType("application/vnd.apple.mpegurl")) {
                    video.src = source;
                } else if (window.Hls && window.Hls.isSupported()) {
                    var hls = new window.Hls();
                    hls.loadSource(source);
                    hls.attachMedia(video);
                } else {
                    video.src = source;
                }
            }

            function play() {
                attach();
                if (cover) {
                    cover.classList.add("is-hidden");
                }
                var promise = video.play();
                if (promise && typeof promise.catch === "function") {
                    promise.catch(function () {});
                }
            }

            if (cover) {
                cover.addEventListener("click", play);
            }
            video.addEventListener("click", function () {
                if (video.paused) {
                    play();
                }
            });
            video.addEventListener("play", function () {
                if (cover) {
                    cover.classList.add("is-hidden");
                }
            });
        });
    };

    ready(function () {
        setupNav();
        setupHero();
        setupFilters();
        setupSearchPage();
    });
})();
