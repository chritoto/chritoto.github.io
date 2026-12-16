(() => {
    const section = document.querySelector('#films');
    const dialog = document.querySelector('#film-player');
    const title = section.querySelector('.film-title');
    const poster = section.querySelector('.film-poster');
    const picks = [...section.querySelectorAll('.film-pick')];
    const links = [...section.querySelectorAll('.film-actions a')];
    const modes = [...dialog.querySelectorAll('.film-modes button')];
    const video = dialog.querySelector('video');
    const failure = dialog.querySelector('p');
    const plainClick = e => e.button === 0 && !e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey;
    for (const pick of picks) {
        pick.addEventListener('click', event => {
            if (!plainClick(event)) return;
            event.preventDefault();
            for (const item of picks) item.setAttribute('aria-current', String(item === pick));
            title.textContent = pick.querySelector('.film-name').textContent;
            section.querySelector('.film-story').textContent = pick.dataset.story;
            poster.src = pick.dataset.poster;
            links[0].href = pick.href;
            links[1].href = pick.dataset.vfx;
            if (section.querySelector('.film-stage').getBoundingClientRect().top < 0)
                section.scrollIntoView({ block: 'start' });
        });
    }
    const navLink = document.querySelector('#nav a[href="#films"]');
    if (navLink && "IntersectionObserver" in window) {
        const observer = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) navLink.setAttribute("aria-current", "location");
            else navLink.removeAttribute("aria-current");
        }, { rootMargin: "-120px 0px -120px 0px" });
        observer.observe(section);
    }
    if (!dialog.showModal) return;
    const play = index => {
        if (dialog.open && modes[index].getAttribute('aria-pressed') === 'true') return;
        failure.hidden = true;
        dialog.querySelector('#playing-title').textContent = title.textContent;
        modes.forEach((button,i) => button.setAttribute('aria-pressed', String(i === index)));
        if (!dialog.open) dialog.showModal();
        video.setAttribute('aria-label', title.textContent + ' — ' + modes[index].textContent.trim());
        video.src = failure.querySelector('a').href = links[index].href;
        video.play().catch(() => { /* Native controls remain available if autoplay is blocked. */ });
    };
    links.forEach((link,index) => link.addEventListener('click', event => {
        if (!plainClick(event)) return;
        event.preventDefault();
        play(index);
    }));
    modes.forEach((mode,index) => mode.addEventListener('click', () => play(index)));
    video.addEventListener('error', () => { if (dialog.open && video.hasAttribute('src')) failure.hidden = false; });
    dialog.querySelector('.film-bar button').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', e => {
        if (e.target !== dialog) return;
        const r = dialog.getBoundingClientRect();
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
    });
    dialog.addEventListener('close', () => {
        video.pause();
        video.removeAttribute('src');
        video.load();
    });
})();
