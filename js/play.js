// The play page: puts a Unity build in the frame, or says plainly that the game is not there.
(function () {
    var builds = {
        'hampter-ball': { title: 'Hampter Ball', src: 'builds/Hampter_Ball/index_HB.html', page: 'projects/hampter-ball.html' }
    };
    var game = builds[new URLSearchParams(window.location.search).get('game')];
    var at = function (id) { return document.getElementById(id); };
    if (!game) { at('missing').hidden = false; return; }

    var title = at('game-title'), frame = at('game-frame'), full = at('fullscreen');
    title.removeAttribute('data-i18n');
    title.textContent = frame.title = game.title;
    document.querySelector('title').removeAttribute('data-i18n');
    document.title = game.title + ' - Shawn Zhang';
    at('detail-link').href = game.page;
    at('player').hidden = false;

    /* Unity adds its own fullscreen action once the game is ready. Until then the button stays off. */
    var unity = null;
    var wait = setInterval(function () {
        unity = frame.contentDocument && frame.contentDocument.getElementById('unity-fullscreen-button');
        if (unity && unity.onclick) { full.disabled = false; clearInterval(wait); }
    }, 400);
    full.addEventListener('click', function () { unity.click(); });

    /* The build is a fixed 960 by 638. It is scaled down where there is less room, never cut off. */
    var box = frame.parentNode;
    function fit() { box.style.setProperty('--fit', Math.min(1, box.clientWidth / 960)); }
    window.addEventListener('resize', fit);
    fit();
    frame.src = game.src;
})();
