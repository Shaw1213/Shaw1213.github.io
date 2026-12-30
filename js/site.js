// Shared by every page: nav, clips that only play on screen, and the small touches.
(function () {
    var calm = window.matchMedia('(prefers-reduced-motion: reduce)');
    var saving = navigator.connection && navigator.connection.saveData;

    /* Nav gets a solid background once the page moves */
    var nav = document.querySelector('.top-nav');
    function solid() { nav.classList.toggle('solid', window.scrollY > 40); }
    if (nav) { solid(); window.addEventListener('scroll', solid, { passive: true }); }

    var zh = function () { return document.documentElement.lang === 'zh-CN'; };

    /* The pill rests on the section this page belongs to, and slides to the link under the cursor */
    var links = document.querySelector('.nav-links');
    if (links) {
        var pill = document.createElement('i');
        pill.className = 'nav-pill';
        links.prepend(pill);
        var here = links.querySelector('[aria-current]');
        var go = function (a) {
            pill.style.opacity = a ? 1 : 0;
            if (!a) return;
            pill.style.width = a.offsetWidth + 'px';
            pill.style.transform = 'translateX(' + a.offsetLeft + 'px)';
        };
        var rest = function () { go(here); };
        links.querySelectorAll('a').forEach(function (a) {
            a.addEventListener('pointerenter', function () { go(a); });
            a.addEventListener('focus', function () { go(a); });
        });
        links.addEventListener('pointerleave', rest);
        links.addEventListener('focusout', rest);
        document.addEventListener('langchange', rest);
        if (document.fonts) document.fonts.ready.then(rest);
        rest();
    }

    /* A button that stops and starts a moving picture. Its name says what a press will do. */
    window.clipButton = function (isStopped, set) {
        var button = document.createElement('button');
        button.type = 'button';
        button.className = 'clip-stop';
        function show() {
            button.classList.toggle('stopped', isStopped());
            button.setAttribute('aria-label', isStopped() ? (zh() ? '播放动画' : 'Play clip') : (zh() ? '暂停动画' : 'Pause clip'));
        }
        button.addEventListener('click', function () { set(!isStopped()); show(); });
        document.addEventListener('langchange', show);
        show();
        return button;
    };

    /* Clips: loaded when they come near, played while on screen, stoppable */
    var clips = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            var video = entry.target;
            if (entry.isIntersecting) {
                if (!video.src) video.src = video.dataset.src;
                if (!video.stopped) video.play().catch(function () {});
            } else if (video.src) {
                video.pause();
            }
        });
    }, { rootMargin: '120px 0px' });

    document.querySelectorAll('video[data-src]').forEach(function (video) {
        video.muted = true;
        video.stopped = Boolean(calm.matches || saving);
        var button = window.clipButton(function () { return video.stopped; }, function (value) {
            video.stopped = value;
            if (value) video.pause();
            else { if (!video.src) video.src = video.dataset.src; video.play().catch(function () {}); }
        });
        /* A hero's picture lies under its text, so its button goes on the hero itself */
        (video.closest('.hero') || video.parentNode).append(button);
        clips.observe(video);
    });

    /* Main buttons lean towards the cursor */
    if (!calm.matches && window.matchMedia('(hover: hover)').matches) {
        document.addEventListener('pointermove', function (event) {
            document.querySelectorAll('.btn-primary').forEach(function (button) {
                var box = button.getBoundingClientRect();
                var x = event.clientX - (box.left + box.width / 2);
                var y = event.clientY - (box.top + box.height / 2);
                var near = Math.abs(x) < box.width / 2 + 34 && Math.abs(y) < box.height / 2 + 34;
                button.style.translate = near ? (x * 0.14).toFixed(1) + 'px ' + (y * 0.2).toFixed(1) + 'px' : '';
            });
        }, { passive: true });

        /* Pictures lean with the speed of the cursor, as they do in DevBoard */
        document.querySelectorAll('[data-tilt]').forEach(function (node) {
            var last = null, frame = 0, aim = [0, 0], now = [0, 0];
            function step() {
                frame = 0;
                var sum = 0;
                [0, 1].forEach(function (k) {
                    now[k] += (aim[k] - now[k]) * 0.16;
                    aim[k] *= 0.9;
                    sum += Math.abs(now[k]) + Math.abs(aim[k]);
                });
                node.style.transform = sum > 0.05 ? 'perspective(1400px) rotateX(' + now[0].toFixed(2) + 'deg) rotateY(' + now[1].toFixed(2) + 'deg)' : '';
                if (sum > 0.05) frame = requestAnimationFrame(step);
            }
            node.addEventListener('pointermove', function (event) {
                if (last && event.timeStamp > last[2]) {
                    var dt = event.timeStamp - last[2];
                    var limit = function (v) { return Math.max(-5, Math.min(5, v)); };
                    aim[0] = limit(aim[0] * 0.5 - (event.clientY - last[1]) / dt * 3);
                    aim[1] = limit(aim[1] * 0.5 + (event.clientX - last[0]) / dt * 3);
                    if (!frame) frame = requestAnimationFrame(step);
                }
                last = [event.clientX, event.clientY, event.timeStamp];
            }, { passive: true });
            node.addEventListener('pointerleave', function () { last = null; });
        });
    }
})();
