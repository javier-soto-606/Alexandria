/* =====================================================================
   Alexandria — Archivo Educativo
   Vanilla JS, no dependencies. Shared across all pages.
   - Reusable notification component (queue, slide-down, auto-dismiss)
   - Submision form validation + max-5 tag input
   - Search & filter view (simulated dataset, sort, vertical tag filter)
   - Sign-up validation (gender "other" reveal, ToS blocking)
   All persistent features are SIMULATED (demo only).
   ===================================================================== */
(function () {
    'use strict';

    /* ------------------------------------------------------------------
       1) NOTIFICATION COMPONENT (site-wide, reusable)
       Behavior: QUEUE — one toast visible at a time. Each auto-dismisses
       after ~4s; the next queued toast then appears. Close button works.
       Overlay is position:fixed (CSS) so it does NOT push page content.
       ------------------------------------------------------------------ */
    const Toast = (function () {
        const host = () => document.getElementById('toast-host');
        const queue = [];
        let active = null;

        function render(title, message, type) {
            const hostEl = host();
            if (!hostEl) return;

            const toast = document.createElement('div');
            toast.className = 'toast';
            toast.setAttribute('role', 'alert');
            toast.setAttribute('aria-live', 'polite');
            // type is used only to pick a title prefix; title bar color is fixed per spec
            toast.innerHTML =
                '<div class="toast-title">' + escapeHtml(title) +
                '<button class="toast-close" type="button" aria-label="Cerrar">×</button>' +
                '</div>' +
                '<div class="toast-body">' + escapeHtml(message) + '</div>';

            const closeBtn = toast.querySelector('.toast-close');
            closeBtn.addEventListener('click', () => hide(toast));

            hostEl.appendChild(toast);
            active = toast;
            // auto-dismiss after ~4 seconds
            toast._timer = setTimeout(() => hide(toast), 4000);
        }

        function hide(toast) {
            if (!toast || toast._hiding) return;
            toast._hiding = true;
            clearTimeout(toast._timer);
            toast.classList.add('is-hiding');
            // remove after slide-up animation completes
            setTimeout(() => {
                if (toast.parentNode) toast.parentNode.removeChild(toast);
                if (active === toast) active = null;
                drain();
            }, 320);
        }

        function drain() {
            if (active) return;          // still showing one
            if (queue.length === 0) return;
            const next = queue.shift();
            render(next.title, next.message, next.type);
        }

        function show(title, message, type) {
            queue.push({ title, message, type: type || 'info' });
            drain();
        }

        function escapeHtml(s) {
            return String(s)
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;');
        }

        return { show };
    })();

    // Expose for debugging / reuse (still no external deps)
    window.AlexandriaToast = Toast;

    /* ------------------------------------------------------------------
       2) Submision FORM (Submision.html)
       Fields: file (PDF/PPT/PPTX/MP4/MOV/AVI), publisher*, author (opt),
       date*, title*, tags* (max 5, min 1). Demo only — no real Submision.
       ------------------------------------------------------------------ */
    function initSubmisionForm() {
        const form = document.getElementById('Submision-form');
        if (!form) return;

        const tagInput = document.getElementById('up-tag-input');
        const tagList = document.getElementById('tag-list');
        const tagCounter = document.getElementById('tag-counter');
        const MAX_TAGS = 5;
        const tags = [];

        function refreshTags() {
            tagList.innerHTML = '';
            tags.forEach((tag, i) => {
                const li = document.createElement('li');
                const pill = document.createElement('span');
                pill.className = 'tag-pill';
                pill.textContent = tag;
                const rm = document.createElement('button');
                rm.type = 'button';
                rm.setAttribute('aria-label', 'Quitar etiqueta ' + tag);
                rm.textContent = '×';
                rm.addEventListener('click', () => {
                    tags.splice(i, 1);
                    refreshTags();
                });
                pill.appendChild(rm);
                li.appendChild(pill);
                tagList.appendChild(li);
            });
            tagCounter.textContent = tags.length + '/' + MAX_TAGS;
            tagInput.disabled = tags.length >= MAX_TAGS;
            if (tags.length >= MAX_TAGS) {
                tagInput.placeholder = 'Máximo de 5 etiquetas alcanzado';
            } else {
                tagInput.placeholder = 'Ej.: History';
            }
        }

        function addTag(raw) {
            const tag = raw.trim();
            if (!tag) return;
            if (tags.length >= MAX_TAGS) {
                Toast.show('Límite alcanzado',
                    'Solo se permiten ' + MAX_TAGS + ' etiquetas.', 'warning');
                return;
            }
            // case-insensitive duplicate check
            if (tags.some(t => t.toLowerCase() === tag.toLowerCase())) {
                Toast.show('Etiqueta duplicada',
                    'La etiqueta "' + tag + '" ya fue añadida.', 'warning');
                return;
            }
            tags.push(tag);
            tagInput.value = '';
            refreshTags();
        }

        tagInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ',') {
                e.preventDefault();
                addTag(tagInput.value);
            }
        });

        // Allowed extensions
        const ALLOWED = ['.pdf', '.ppt', '.pptx', '.mp4', '.mov', '.avi'];

        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const fileInput = document.getElementById('up-file');
            const publisher = document.getElementById('up-publisher').value.trim();
            const dateVal = document.getElementById('up-date').value;
            const title = document.getElementById('up-title').value.trim();

            if (!fileInput.files || fileInput.files.length === 0) {
                return Toast.show('Archivo requerido',
                    'Selecciona un archivo PDF, PowerPoint o video.', 'error');
            }
            const fname = fileInput.files[0].name.toLowerCase();
            const ok = ALLOWED.some(ext => fname.endsWith(ext));
            if (!ok) {
                return Toast.show('Tipo de archivo no válido',
                    'Solo se aceptan PDF, PPT/PPTX o video MP4/MOV/AVI.', 'error');
            }
            if (!publisher) {
                return Toast.show('Falta el publicador',
                    'El nombre del publicador es obligatorio.', 'error');
            }
            if (!dateVal) {
                return Toast.show('Falta la fecha',
                    'La fecha de publicación es obligatoria.', 'error');
            }
            if (!title) {
                return Toast.show('Falta el título',
                    'El título del archivo es obligatorio.', 'error');
            }
            if (tags.length === 0) {
                return Toast.show('Etiquetas requeridas',
                    'Añade al menos una etiqueta (máximo 5).', 'error');
            }

            // Simulated success (no real Submision)
            Toast.show('Material enviado (demo)',
                'Tu material fue validado. No se subió a ningún servidor (solo demostración).',
                'success');
            form.reset();
            tags.length = 0;
            refreshTags();
        });

        refreshTags();
    }

    /* ------------------------------------------------------------------
       3) SEARCH & FILTER (search.html)
       Simulated dataset. Centered results, sort (Relevant | Most viewed),
       vertical tag dropdown with 8+ tags. File links #007e8b (CSS).
       ------------------------------------------------------------------ */
    const TAG_OPTIONS = [
        'English', 'Spanish', 'Science', 'Math',
        'History', 'Art', 'Technology', 'Other'
    ];

    const SAMPLE_MATERIALS = [
        {
            id: 1, title: 'Revolución Industrial — Apuntes', author: 'María López',
            publisher: 'Dept. Historia', date: '2023-04-12', type: 'PDF', views: 1280,
            tags: ['History', 'Spanish']
        },
        {
            id: 2, title: 'Photosynthesis Lab Report', author: 'John Smith',
            publisher: 'Bio Lab', date: '2022-11-03', type: 'PDF', views: 940,
            tags: ['Science', 'English']
        },
        {
            id: 3, title: 'Álgebra lineal — Presentación', author: '',
            publisher: 'Prof. Rivera', date: '2024-02-20', type: 'PPTX', views: 2100,
            tags: ['Math', 'Spanish']
        },
        {
            id: 4, title: 'Impressionism Overview', author: 'A. Dubois',
            publisher: 'Art Dept.', date: '2021-09-15', type: 'PDF', views: 560,
            tags: ['Art', 'English']
        },
        {
            id: 5, title: 'Intro to Algorithms (video)', author: 'CS Club',
            publisher: 'Technology Club', date: '2023-08-01', type: 'MP4', views: 3300,
            tags: ['Technology', 'English']
        },
        {
            id: 6, title: 'Historia de Puerto Rico', author: 'L. Rivera',
            publisher: 'Dept. Historia', date: '2020-05-10', type: 'PDF', views: 1750,
            tags: ['History', 'Spanish']
        },
        {
            id: 7, title: 'Statistics Cheat Sheet', author: '',
            publisher: 'Math Tutoring', date: '2024-01-09', type: 'PDF', views: 820,
            tags: ['Math', 'English']
        },
        {
            id: 8, title: 'Célula — Video explicativo', author: 'Sra. Gómez',
            publisher: 'Ciencias', date: '2023-10-22', type: 'MOV', views: 1450,
            tags: ['Science', 'Spanish']
        }
    ];

    function initSearch() {
        const form = document.getElementById('search-form');
        if (!form) return;

        const queryEl = document.getElementById('search-query');
        const resultsEl = document.getElementById('results');
        const tagToggle = document.getElementById('tag-filter-toggle');
        const tagListEl = document.getElementById('tag-filter-list');
        const tagCountEl = document.getElementById('tag-filter-count');
        const resetBtn = document.getElementById('search-reset');
        const selectedTags = new Set();

        // Build vertical tag dropdown
        TAG_OPTIONS.forEach(tag => {
            const li = document.createElement('li');
            const label = document.createElement('label');
            const cb = document.createElement('input');
            cb.type = 'checkbox';
            cb.value = tag;
            cb.addEventListener('change', () => {
                if (cb.checked) selectedTags.add(tag);
                else selectedTags.delete(tag);
                tagCountEl.textContent = '(' + selectedTags.size + ' seleccionadas)';
                renderResults();
            });
            label.appendChild(cb);
            label.appendChild(document.createTextNode(' ' + tag));
            li.appendChild(label);
            tagListEl.appendChild(li);
        });

        tagToggle.addEventListener('click', () => {
            const open = tagToggle.getAttribute('aria-expanded') === 'true';
            tagToggle.setAttribute('aria-expanded', String(!open));
            tagListEl.hidden = open;
        });

        function currentSort() {
            const checked = form.querySelector('input[name="sort"]:checked');
            return checked ? checked.value : 'relevant';
        }

        function scoreRelevance(item, q) {
            if (!q) return 0;
            let s = 0;
            const hay = (item.title + ' ' + item.author + ' ' + item.publisher + ' ' +
                item.tags.join(' ')).toLowerCase();
            if (hay.includes(q)) s += 3;
            item.tags.forEach(t => { if (t.toLowerCase().includes(q)) s += 2; });
            return s;
        }

                function renderResults() {
            const q = queryEl.value.trim().toLowerCase();
            let list = SAMPLE_MATERIALS.slice();

            // 1) Query filter: match if query is in the TITLE **or** in any TAG.
            //    Empty query -> no filtering at this step.
            if (q) {
                list = list.filter(item => {
                    const titleMatch = item.title.toLowerCase().includes(q);
                    const tagMatch = item.tags.some(t => t.toLowerCase().includes(q));
                    return titleMatch || tagMatch;
                });
            }

            // 2) Checkbox tag filter (AND semantics, applied on top)
            if (selectedTags.size > 0) {
                list = list.filter(item =>
                    [...selectedTags].every(t => item.tags.includes(t)));
            }

            // Sort
            if (currentSort() === 'views') {
                list.sort((a, b) => b.views - a.views);
            } else {
                // Relevant: keyword score desc, then title A-Z
                list.sort((a, b) => {
                    const d = scoreRelevance(b, q) - scoreRelevance(a, q);
                    return d !== 0 ? d : a.title.localeCompare(b.title);
                });
            }

            resultsEl.innerHTML = '';
            if (list.length === 0) {
                const p = document.createElement('p');
                p.className = 'no-results';
                p.textContent = 'No se encontraron materiales con esos filtros.';
                resultsEl.appendChild(p);
                return;
            }

            list.forEach(item => {
                const card = document.createElement('article');
                card.className = 'result-card';

                const h3 = document.createElement('h3');
                h3.textContent = item.title;

                const author = document.createElement('p');
                author.className = 'result-meta';
                author.textContent = 'Autor: ' + (item.author || 'No especificado');

                const pub = document.createElement('p');
                pub.className = 'result-meta';
                pub.textContent = 'Publicador: ' + item.publisher +
                    ' · Fecha: ' + item.date;

                const views = document.createElement('p');
                views.className = 'result-meta';
                views.innerHTML = 'Vistas: <span class="result-views">' +
                    item.views + '</span>';

                const fileLink = document.createElement('a');
                fileLink.className = 'file-link';
                fileLink.href = '#';
                fileLink.textContent = '📄 ' + item.type + ' — Abrir archivo (demo)';
                fileLink.addEventListener('click', (e) => {
                    e.preventDefault();
                    Toast.show('Archivo simulado',
                        'Este enlace es de demostración; no hay archivo real almacenado.',
                        'info');
                });

                const tagsWrap = document.createElement('div');
                tagsWrap.className = 'result-tags';
                item.tags.forEach(t => {
                    const span = document.createElement('span');
                    span.className = 'result-tag';
                    span.textContent = t;
                    tagsWrap.appendChild(span);
                });

                card.appendChild(h3);
                card.appendChild(author);
                card.appendChild(pub);
                card.appendChild(views);
                card.appendChild(fileLink);
                card.appendChild(tagsWrap);
                resultsEl.appendChild(card);
            });
        }

        form.addEventListener('submit', (e) => {
            e.preventDefault();
            renderResults();
        });

        form.querySelectorAll('input[name="sort"]').forEach(r =>
            r.addEventListener('change', renderResults));

        resetBtn.addEventListener('click', () => {
            queryEl.value = '';
            selectedTags.clear();
            tagListEl.querySelectorAll('input[type="checkbox"]').forEach(cb => cb.checked = false);
            tagCountEl.textContent = '(0 seleccionadas)';
            form.querySelector('input[name="sort"][value="relevant"]').checked = true;
            renderResults();
        });

        renderResults(); // initial render
    }

    /* ------------------------------------------------------------------
       4) SIGN-UP FORM (signup.html)
       Username*, email* (validated), password* (min 8), gender* (radio,
       "Otro" reveals required text), ToS checkbox* (demo, blocks submit).
       ------------------------------------------------------------------ */
    function initSignup() {
        const form = document.getElementById('signup-form');
        if (!form) return;

        const otherRadio = document.getElementById('gender-other-radio');
        const otherWrap = document.getElementById('gender-other-wrap');
        const otherInput = document.getElementById('su-gender-other');

        form.querySelectorAll('input[name="gender"]').forEach(r => {
            r.addEventListener('change', () => {
                const isOther = otherRadio.checked;
                otherWrap.classList.toggle('hidden', !isOther);
                otherWrap.setAttribute('aria-hidden', String(!isOther));
                otherInput.required = isOther;
                if (isOther) otherInput.focus();
                else otherInput.value = '';
            });
        });

        form.addEventListener('submit', (e) => {
            e.preventDefault();

            const username = document.getElementById('su-username').value.trim();
            const email = document.getElementById('su-email').value.trim();
            const password = document.getElementById('su-password').value;
            const gender = form.querySelector('input[name="gender"]:checked');
            const tos = document.getElementById('su-tos');

            if (!username || username.length < 3) {
                return Toast.show('Usuario inválido',
                    'El nombre de usuario debe tener al menos 3 caracteres.', 'error');
            }
            // simple email validation
            const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
            if (!emailOk) {
                return Toast.show('Correo inválido',
                    'Ingresa un correo electrónico válido.', 'error');
            }
            if (!password || password.length < 8) {
                return Toast.show('Contraseña corta',
                    'La contraseña debe tener al menos 8 caracteres.', 'error');
            }
            if (!gender) {
                return Toast.show('Género requerido',
                    'Selecciona una opción de identificación de género.', 'error');
            }
            if (gender.value === 'other' && !otherInput.value.trim()) {
                return Toast.show('Especifica tu género',
                    'Has elegido "Otro"; por favor especifica.', 'error');
            }
            if (!tos.checked) {
                return Toast.show('Términos no aceptados',
                    'Debes aceptar los Términos de Servicio (demo) para continuar.', 'error');
            }

            Toast.show('Cuenta creada (demo)',
                'Registro simulado con éxito. No se almacenaron datos reales.', 'success');
            form.reset();
            otherWrap.classList.add('hidden');
            otherWrap.setAttribute('aria-hidden', 'true');
            otherInput.required = false;
        });
        const loginBtn = document.getElementById('login-cta-btn');
        if (loginBtn) {
            loginBtn.addEventListener('click', () => {
                Toast.show(
                    'Inicio de sesión (demo)',
                    'Esta función es solo demostración; no hay autenticación real.',
                    'info'
                );
            });
        }
    }

    /* ------------------------------------------------------------------
       5) INIT
       ------------------------------------------------------------------ */
    document.addEventListener('DOMContentLoaded', () => {
        initSubmisionForm();
        initSearch();
        initSignup();
    });
})();
