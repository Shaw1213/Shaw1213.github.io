// The homepage stage. Picking a game lands like a hit: everything stops for 0.06 s
// (the hit-stop length from the Greatsword demo), a cut crosses the screen, and the
// next game opens out of it. Without this file the roster is a row of plain links. With it, each
// tile only picks a game, and the buttons in the copy are the only way to open one.
(function () {
    var HIT_STOP = 60;
    var IMG = 'Images/stage/';
    var WEB = 'Images/web/';

    /* The games and their text live in games.js */
    var games = window.GAMES;

    var stage = document.querySelector('.stage');
    if (!stage || !games) return;
    var media = stage.querySelector('.stage-media');
    var copy = stage.querySelector('.stage-copy');
    var cut = stage.querySelector('.cut');
    var picks = Array.prototype.map.call(stage.querySelectorAll('.pick'), function (link) {
        var pick = document.createElement('button');
        pick.type = 'button';
        pick.className = 'pick';
        pick.dataset.game = link.dataset.game;
        pick.style.cssText = link.style.cssText;
        pick.setAttribute('aria-pressed', String(link.hasAttribute('aria-current')));
        pick.append.apply(pick, Array.prototype.slice.call(link.childNodes));
        link.replaceWith(pick);
        return pick;
    });
    var calm = window.matchMedia('(prefers-reduced-motion: reduce)');
    var saving = navigator.connection && navigator.connection.saveData;
    var current = null;
    var turn = 0;
    var stopped = false;
    var said = stage.appendChild(make('p', 'sr'));
    said.setAttribute('role', 'status');

    function lang() { return document.documentElement.lang === 'zh-CN' ? 'zh' : 'en'; }
    function make(tag, name, text) {
        var node = document.createElement(tag);
        if (name) node.className = name;
        if (text) node.textContent = text;
        return node;
    }

    function write(id) {
        var game = games[id], l = lang();
        var status = make('p', 'status ' + (game.wip ? 'wip' : 'done'));
        status.append(make('i'), game.status[l]);
        var title = make('h2', 'stage-title');
        var name = l === 'zh' && game.titleZh || game.title;
        name.forEach(function (part, i) {
            if (i) title.append(' ');
            title.append(make('span', '', part));
        });
        var actions = make('div', 'actions');
        game.links.forEach(function (link, i) {
            var a = make('a', i ? 'btn' : 'btn btn-primary', link[0][l]);
            a.href = link[1];
            if (/^https/.test(link[1])) { a.target = '_blank'; a.rel = 'noopener'; }
            actions.append(a);
        });
        copy.replaceChildren(status, title, make('p', 'stage-line', game.line[l]), make('p', 'stage-meta', game.meta[l]), actions);
        stage.style.setProperty('--tint', game.tint);
        said.textContent = name.join(' ');
        return title;
    }

    function addVideo(layer, game) {
        stage.classList.toggle('has-clip', Boolean(game.video) && !calm.matches && !saving);
        if (!game.video || calm.matches || saving) return;
        var video = make('video');
        video.muted = true;
        video.loop = true;
        video.playsInline = true;
        video.src = WEB + game.video + '.mp4';
        video.addEventListener('playing', function () { video.classList.add('live'); }, { once: true });
        layer.append(video);
        if (onScreen && !stopped) video.play().catch(function () {});
    }

    function makeLayer(id) {
        var layer = make('div', 'layer');
        layer.style.setProperty('--at', games[id].at);
        var img = make('img');
        img.alt = '';
        img.src = IMG + id + '.webp';
        layer.append(img);
        return { node: layer, img: img };
    }

    function mark(id) {
        picks.forEach(function (pick) {
            if (pick.dataset.game === id) {
                pick.setAttribute('aria-pressed', 'true');
                var list = pick.closest('.roster'), item = pick.parentNode;
                list.scrollTo({ left: item.offsetLeft - (list.clientWidth - item.offsetWidth) / 2, behavior: calm.matches ? 'auto' : 'smooth' });
            } else pick.setAttribute('aria-pressed', 'false');
        });
    }

    function wait(ms) { return new Promise(function (done) { setTimeout(done, ms); }); }

    async function select(id) {
        if (id === current || !games[id]) return;
        var mine = ++turn;
        current = id;
        mark(id);

        var next = makeLayer(id);
        await Promise.race([next.img.decode().catch(function () {}), wait(1200)]);
        if (mine !== turn) return;

        media.querySelectorAll('video').forEach(function (video) { video.pause(); });

        if (calm.matches) {
            media.replaceChildren(next.node);
            write(id);
            return;
        }

        /* The hit: the old picture is frozen, the cut lands, and nothing moves for 0.06 s */
        stage.style.setProperty('--tint', games[id].tint);
        cut.animate([{ scale: '1 0' }, { scale: '1 1' }], { duration: 70, easing: 'ease-in', fill: 'forwards' });
        await wait(70 + HIT_STOP);
        if (mine !== turn) return;

        /* The next game opens out of the cut */
        media.append(next.node);
        var opening = next.node.animate([
            { clipPath: 'polygon(75% 0, 75% 0, 25% 100%, 25% 100%)' },
            { clipPath: 'polygon(-60% 0, 210% 0, 160% 100%, -110% 100%)' }
        ], { duration: 620, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' });
        cut.animate([{ scale: '1 1', opacity: 1 }, { scale: '0 1', opacity: 0 }], { duration: 260, easing: 'ease-out', fill: 'forwards' });
        media.animate([
            { transform: 'translate(0, 0) scale(1.03)' }, { transform: 'translate(-9px, 5px) scale(1.03)' },
            { transform: 'translate(6px, -3px) scale(1.02)' }, { transform: 'none' }
        ], { duration: 240, easing: 'ease-out' });

        var title = write(id);
        var narrow = parseFloat(getComputedStyle(title).fontStretch) || 70;
        title.animate([{ fontStretch: '50%', transform: 'translateX(-26px)' }, { fontStretch: narrow + '%', transform: 'none' }],
            { duration: 560, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' });

        addVideo(next.node, games[id]);
        await opening.finished.catch(function () {});
        if (mine === turn) media.replaceChildren(next.node);
    }

    picks.forEach(function (pick) {
        pick.addEventListener('click', function () { select(pick.dataset.game); });
    });

    function move(by) {
        var at = picks.findIndex(function (pick) { return pick.dataset.game === current; });
        var to = (at + by + picks.length) % picks.length;
        if (picks.indexOf(document.activeElement) > -1) picks[to].focus({ preventScroll: true });
        select(picks[to].dataset.game);
    }

    /* The arrow keys work once the visitor is on the stage, and the buttons do the same job in plain sight */
    stage.addEventListener('keydown', function (event) {
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        event.preventDefault();
        move(event.key === 'ArrowRight' ? 1 : -1);
    });

    var words = { back: { en: 'Previous', zh: '上一个' }, on: { en: 'Next', zh: '下一个' } };
    var controls = make('div', 'stage-controls');
    var back = make('button', 'btn'), on = make('button', 'btn');
    back.type = on.type = 'button';
    back.addEventListener('click', function () { move(-1); });
    on.addEventListener('click', function () { move(1); });
    var stop = window.clipButton(function () { return stopped; }, function (value) {
        stopped = value;
        media.querySelectorAll('video').forEach(function (video) { if (stopped) video.pause(); else video.play().catch(function () {}); });
    });
    function label() {
        back.textContent = words.back[lang()];
        on.textContent = words.on[lang()];
    }
    controls.append(stop, back, on);
    stage.append(controls);

    /* No video plays while the stage is scrolled away */
    var onScreen = true;
    new IntersectionObserver(function (entries) {
        onScreen = entries[0].isIntersecting;
        media.querySelectorAll('video').forEach(function (video) {
            if (onScreen && !stopped) video.play().catch(function () {}); else video.pause();
        });
    }).observe(stage);

    document.addEventListener('langchange', function () { write(current); label(); });
    label();

    current = 'obf';
    if (lang() === 'zh') write(current);
})();
