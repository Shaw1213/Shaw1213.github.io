/* The contact form. A Cloudflare Worker at /api/contact delivers the message,
   so no email address appears in this site or its repository. */
(function () {
    var form = document.getElementById('contact');
    var sent = document.querySelector('.sent');
    var button = form.querySelector('button');

    function show(state) {
        form.querySelectorAll('[data-state]').forEach(function (note) { note.hidden = note.dataset.state !== state; });
    }

    form.addEventListener('submit', function (event) {
        event.preventDefault();
        if (button.disabled) return;
        button.disabled = true;
        show('sending');
        fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(20000) })
            .then(function (reply) { if (!reply.ok) throw new Error(reply.status); return reply.json(); })
            .then(function (result) {
                if (!result.sent) throw new Error('not sent');
                form.hidden = true;
                sent.hidden = false;
                sent.focus();
            })
            .catch(function () { show('failed'); })
            .finally(function () { button.disabled = false; });
    });
})();
