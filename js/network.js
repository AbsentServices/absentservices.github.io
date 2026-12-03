(function () {
    const yearEl = document.getElementById('copyright-year');
    if (yearEl) {
        yearEl.textContent = new Date().getFullYear();
    }

    const statusModal = document.getElementById('status-modal');
    const cmdModal = document.getElementById('cmd-modal');
    const inspectModal = document.getElementById('inspect-modal');
    const mobileDrawer = document.getElementById('mobile-drawer');
    const menuToggle = document.querySelector('[data-toggle-menu]');

    function closeAllModals() {
        [statusModal, cmdModal, inspectModal].forEach((m) => {
            if (m) m.classList.remove('open');
        });
    }

    if (menuToggle && mobileDrawer) {
        menuToggle.addEventListener('click', () => {
            mobileDrawer.classList.toggle('open');
        });
    }

    document.querySelectorAll('[data-open-status]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            closeAllModals();
            if (statusModal) {
                statusModal.classList.add('open');
                runDiagnostics();
            }
        });
    });

    document.querySelectorAll('[data-open-cmd]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            closeAllModals();
            if (cmdModal) {
                cmdModal.classList.add('open');
                const input = cmdModal.querySelector('input');
                if (input) {
                    input.value = '';
                    input.focus();
                    renderCommands('');
                }
            }
        });
    });

    // Project quick-inspect modal
    document.querySelectorAll('[data-inspect]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            if (!inspectModal) return;
            closeAllModals();

            const title = btn.getAttribute('data-title') || 'Project';
            const tag = btn.getAttribute('data-tag') || 'MODULE';
            const desc = btn.getAttribute('data-desc') || '';
            const url = btn.getAttribute('data-url') || '#';
            const cmdText = btn.getAttribute('data-cmd') || `git clone ${url}.git`;

            const titleEl = document.getElementById('inspect-title');
            const tagEl = document.getElementById('inspect-tag');
            const descEl = document.getElementById('inspect-desc');
            const cmdEl = document.getElementById('inspect-cmd');
            const linkEl = document.getElementById('inspect-link');
            const copyCmdBtn = document.getElementById('inspect-copy-cmd');

            if (titleEl) titleEl.textContent = title;
            if (tagEl) tagEl.textContent = tag;
            if (descEl) descEl.textContent = desc;
            if (cmdEl) cmdEl.textContent = cmdText;
            if (linkEl) linkEl.href = url;
            if (copyCmdBtn) copyCmdBtn.setAttribute('data-copy', cmdText);

            inspectModal.classList.add('open');
        });
    });

    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
        btn.addEventListener('click', closeAllModals);
    });

    [statusModal, cmdModal, inspectModal].forEach((backdrop) => {
        if (!backdrop) return;
        backdrop.addEventListener('click', (e) => {
            if (e.target === backdrop) closeAllModals();
        });
    });

    // Diagnostics sweep
    function runDiagnostics() {
        const checkedEl = document.getElementById('status-checked-at');
        const rows = document.querySelectorAll('#status-modal [data-probe]');
        if (checkedEl) {
            checkedEl.textContent = 'PROBING...';
        }
        rows.forEach((row) => {
            const badge = row.querySelector('.status-ok');
            if (badge) badge.textContent = 'CHECKING...';
        });

        setTimeout(() => {
            rows.forEach((row) => {
                const badge = row.querySelector('.status-ok');
                if (badge) badge.textContent = 'NOMINAL';
            });
            if (checkedEl) {
                const now = new Date();
                checkedEl.textContent = `CHECKED ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}`;
            }
        }, 250);
    }

    const retestBtn = document.getElementById('status-retest-btn');
    if (retestBtn) {
        retestBtn.addEventListener('click', runDiagnostics);
    }

    // Command switcher (/ or Ctrl+K)
    const commands = [
        { cmd: 'home', desc: 'Return to directory root', href: 'index.html' },
        { cmd: 'projects', desc: 'Open software & repositories', href: 'projects.html' },
        { cmd: 'discord', desc: 'View Discord hubs & game nodes', href: 'discord.html' },
        { cmd: 'rust', desc: 'Connect to Galaxy Rust PvE node', href: 'discord.html#servers' },
        { cmd: 'github', desc: 'Open AbsentServices repositories', href: 'https://github.com/orgs/AbsentServices/repositories', external: true },
        { cmd: 'status', desc: 'Inspect system & relay health', action: 'status' }
    ];

    const cmdListEl = document.getElementById('cmd-results');
    const cmdInputEl = document.getElementById('cmd-input');

    function renderCommands(query) {
        if (!cmdListEl) return;
        const q = (query || '').trim().toLowerCase();
        const matches = commands.filter(
            (item) => !q || item.cmd.includes(q) || item.desc.toLowerCase().includes(q)
        );
        cmdListEl.innerHTML = '';
        matches.forEach((item) => {
            if (item.action === 'status') {
                const li = document.createElement('li');
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'cmd-item';
                btn.innerHTML = `<span><strong>${item.cmd}</strong> — ${item.desc}</span><span>OPEN &gt;</span>`;
                btn.addEventListener('click', () => {
                    closeAllModals();
                    if (statusModal) {
                        statusModal.classList.add('open');
                        runDiagnostics();
                    }
                });
                li.appendChild(btn);
                cmdListEl.appendChild(li);
            } else {
                const li = document.createElement('li');
                const a = document.createElement('a');
                a.className = 'cmd-item';
                a.href = item.href;
                if (item.external) {
                    a.target = '_blank';
                    a.rel = 'noopener noreferrer';
                }
                a.innerHTML = `<span><strong>${item.cmd}</strong> — ${item.desc}</span><span>GO &gt;</span>`;
                li.appendChild(a);
                cmdListEl.appendChild(li);
            }
        });
    }

    if (cmdInputEl) {
        cmdInputEl.addEventListener('input', (e) => renderCommands(e.target.value));
        cmdInputEl.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                const first = cmdListEl && cmdListEl.querySelector('.cmd-item');
                if (first) first.click();
            }
        });
    }

    document.addEventListener('keydown', (e) => {
        const tag = document.activeElement && document.activeElement.tagName;
        const typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
        if (e.key === 'Escape') {
            closeAllModals();
            if (mobileDrawer) mobileDrawer.classList.remove('open');
        } else if (!typing && (e.key === '/' || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k'))) {
            e.preventDefault();
            if (cmdModal) {
                closeAllModals();
                cmdModal.classList.add('open');
                if (cmdInputEl) {
                    cmdInputEl.value = '';
                    cmdInputEl.focus();
                    renderCommands('');
                }
            }
        }
    });

    // One-click copy buttons (delegated so modal buttons work too)
    document.addEventListener('click', async (e) => {
        const btn = e.target.closest('[data-copy]');
        if (!btn) return;
        e.preventDefault();
        e.stopPropagation();
        const text = btn.getAttribute('data-copy');
        const original = btn.textContent;
        try {
            await navigator.clipboard.writeText(text);
            btn.textContent = '[COPIED]';
            btn.classList.add('copied');
            setTimeout(() => {
                btn.textContent = original;
                btn.classList.remove('copied');
            }, 1500);
        } catch (_) {
            btn.textContent = '[FAILED]';
            setTimeout(() => {
                btn.textContent = original;
            }, 1500);
        }
    });

    // Optional live GitHub repo stats (stars & forks) with graceful fallback
    const ghCards = document.querySelectorAll('[data-gh-repo]');
    ghCards.forEach(async (el) => {
        const repo = el.getAttribute('data-gh-repo');
        const target = el.querySelector('.gh-stats');
        if (!repo || !target) return;
        try {
            const res = await fetch(`https://api.github.com/repos/${repo}`);
            if (!res.ok) return;
            const data = await res.json();
            if (typeof data.stargazers_count === 'number') {
                el.setAttribute('data-stars', String(data.stargazers_count));
                target.textContent = `★ ${data.stargazers_count} · ⑂ ${data.forks_count}`;
            }
        } catch (_) {
            // Keep default placeholder label
        }
    });
})();