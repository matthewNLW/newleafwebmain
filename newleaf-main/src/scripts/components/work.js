/**
 * Work Page Interactions
 * Handles the slide-over Project Details Drawer and keyboard navigation.
 */

export function initWorkInteractions() {
    const rows = Array.from(document.querySelectorAll('.nl-case-row'));
    const drawer = document.getElementById('nl-case-drawer');
    const backdrop = document.getElementById('nl-case-backdrop');

    if (rows.length === 0 || !drawer || !backdrop) {
        return;
    }

    const closeBtn = document.getElementById('nl-drawer-close');
    const scrollArea = document.getElementById('nl-drawer-scroll');
    const stepEl = document.getElementById('nl-drawer-step');
    const catEl = document.getElementById('nl-drawer-cat');
    const titleEl = document.getElementById('nl-drawer-title');
    const domainEl = document.getElementById('nl-drawer-domain');
    const imgEl = document.getElementById('nl-drawer-img');
    const logoWrapEl = document.getElementById('nl-drawer-logo-wrap');
    const logoEl = document.getElementById('nl-drawer-logo');
    const bodyEl = document.getElementById('nl-drawer-body');
    const liveLinkEl = document.getElementById('nl-drawer-live');
    const prevBtn = document.getElementById('nl-drawer-prev');
    const nextBtn = document.getElementById('nl-drawer-next');

    let activeRow = null;
    let lastFocusedEl = null;

    function padTwo(num) {
        return String(num).padStart(2, '0');
    }

    function populateDrawer(row) {
        if (!row) return;
        activeRow = row;

        const pos = Math.max(0, rows.indexOf(row));
        const total = rows.length;

        const title = row.querySelector('.nl-case-title')?.textContent?.trim() || 'Project Overview';
        const cat = row.querySelector('.nl-case-cat')?.textContent?.trim() || '';
        const year = row.querySelector('.nl-case-year')?.textContent?.trim() || '';
        const shotImg = row.querySelector('.nl-showcase-shot');
        const caseData = row.querySelector('.nl-case-data');

        if (stepEl) stepEl.textContent = `${padTwo(pos + 1)} / ${padTwo(total)}`;
        if (catEl) catEl.textContent = [cat, year].filter(Boolean).join(' · ');
        if (titleEl) titleEl.textContent = title;

        if (domainEl) {
            domainEl.textContent = row.dataset.domain || '';
        }

        if (imgEl) {
            imgEl.src = row.dataset.screenshot || shotImg?.getAttribute('src') || '';
            imgEl.alt = shotImg?.getAttribute('alt') || `${title} landing page`;
        }

        if (logoWrapEl && logoEl) {
            const logoSrc = row.dataset.logo || '';
            if (logoSrc) {
                logoEl.src = logoSrc;
                logoEl.alt = '';
                logoWrapEl.hidden = false;
            } else {
                logoWrapEl.hidden = true;
            }
        }

        if (bodyEl && caseData) {
            bodyEl.innerHTML = caseData.innerHTML;
        }

        if (liveLinkEl) {
            liveLinkEl.href = row.dataset.liveUrl || '#';
        }

        if (prevBtn) {
            prevBtn.disabled = pos <= 0;
        }

        if (nextBtn) {
            const nextRow = rows[pos + 1];
            if (nextRow) {
                nextBtn.textContent = 'Next Project →';
                nextBtn.dataset.action = 'next';
            } else {
                nextBtn.textContent = 'Explore Our Process →';
                nextBtn.dataset.action = 'process';
            }
        }

        if (scrollArea) {
            scrollArea.scrollTop = 0;
        }
    }

    function openDrawer(row, triggerEl) {
        if (!row) return;
        lastFocusedEl = triggerEl || document.activeElement;
        populateDrawer(row);

        document.body.classList.add('is-drawer-open');
        backdrop.classList.add('is-open');
        drawer.classList.add('is-open');
        drawer.setAttribute('aria-hidden', 'false');
        backdrop.setAttribute('aria-hidden', 'false');

        if (closeBtn) {
            setTimeout(() => closeBtn.focus({ preventScroll: true }), 50);
        }
    }

    function closeDrawer() {
        if (!drawer.classList.contains('is-open')) return;

        drawer.classList.remove('is-open');
        backdrop.classList.remove('is-open');
        document.body.classList.remove('is-drawer-open');
        drawer.setAttribute('aria-hidden', 'true');
        backdrop.setAttribute('aria-hidden', 'true');

        if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
            lastFocusedEl.focus({ preventScroll: true });
        }
    }

    rows.forEach((row) => {
        const btn = row.querySelector('.nl-open-drawer-btn');
        const frame = row.querySelector('.nl-open-drawer-trigger');

        if (btn) {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                openDrawer(row, btn);
            });
        }

        if (frame) {
            frame.addEventListener('click', (e) => {
                e.preventDefault();
                openDrawer(row, frame);
            });

            frame.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    openDrawer(row, frame);
                }
            });
        }
    });

    if (closeBtn) {
        closeBtn.addEventListener('click', closeDrawer);
    }

    backdrop.addEventListener('click', closeDrawer);

    document.addEventListener('keydown', (e) => {
        if (!drawer.classList.contains('is-open')) return;

        if (e.key === 'Escape') {
            e.preventDefault();
            closeDrawer();
        } else if (e.key === 'ArrowLeft') {
            const pos = rows.indexOf(activeRow);
            if (pos > 0) populateDrawer(rows[pos - 1]);
        } else if (e.key === 'ArrowRight') {
            const pos = rows.indexOf(activeRow);
            if (pos >= 0 && pos < rows.length - 1) populateDrawer(rows[pos + 1]);
        }
    });

    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            const pos = rows.indexOf(activeRow);
            if (pos > 0) populateDrawer(rows[pos - 1]);
        });
    }

    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            if (nextBtn.dataset.action === 'process') {
                window.location.href = '/process';
                return;
            }
            const pos = rows.indexOf(activeRow);
            if (pos >= 0 && pos < rows.length - 1) {
                populateDrawer(rows[pos + 1]);
            }
        });
    }
}
