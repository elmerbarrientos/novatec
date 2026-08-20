document.addEventListener('DOMContentLoaded', () => {

    /* ==========================================================================
       1. INTERACTIVIDAD DEL MENÚ NAVEGACIÓN MÓVIL (TOGGLE)
       ========================================================================== */
    const menuToggle = document.querySelector('.menu-toggle');
    const navMenu = document.querySelector('.nav-menu');

    if (menuToggle && navMenu) {
        menuToggle.addEventListener('click', () => {
            const isExpanded = menuToggle.getAttribute('aria-expanded') === 'true';
            menuToggle.setAttribute('aria-expanded', !isExpanded);
            
            if (navMenu.style.display === 'block') {
                navMenu.style.display = 'none';
            } else {
                navMenu.style.display = 'block';
            }
        });

        navMenu.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                if (window.innerWidth <= 768) {
                    navMenu.style.display = 'none';
                    menuToggle.setAttribute('aria-expanded', 'false');
                }
            });
        });
    }

    /* ==========================================================================
       2. DESPLAZAMIENTO SUAVE (SMOOTH SCROLL) Y NAVEGACIÓN
       ========================================================================== */
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const targetId = this.getAttribute('href');
            if (targetId !== '#') {
                const targetElement = document.querySelector(targetId);
                if (targetElement) {
                    e.preventDefault();
                    targetElement.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                    targetElement.setAttribute('tabindex', '-1');
                    targetElement.focus({ preventScroll: true });
                }
            }
        });
    });

    /* ==========================================================================
       3. VISOR LIGHTBOX TRANSPARENTE PARA GALERÍA DE IMÁGENES
       ========================================================================== */
    const lightbox = document.getElementById('imageLightbox');
    const lightboxImg = document.getElementById('lightboxImg');
    const lightboxCaption = document.getElementById('lightboxCaption');
    const lightboxClose = document.getElementById('lightboxClose');
    const galleryContainers = document.querySelectorAll('.gallery-img-container');

    if (lightbox && lightboxImg && galleryContainers.length > 0) {
        galleryContainers.forEach(container => {
            const img = container.querySelector('.gallery-img');
            const parentCard = container.closest('.glass-image-card');
            const titleElem = parentCard ? parentCard.querySelector('.figure-caption h3') : null;
            const captionText = titleElem ? titleElem.textContent : (img ? img.alt : '');

            container.addEventListener('click', () => {
                if (img) {
                    lightboxImg.src = img.src;
                    lightboxImg.alt = img.alt;
                    lightboxCaption.textContent = captionText;
                    lightbox.removeAttribute('hidden');
                    lightboxClose.focus();
                    announceA11y(`Imagen ampliada: ${captionText}. Presione Escape para cerrar.`);
                }
            });
        });

        const closeLightboxModal = () => {
            lightbox.setAttribute('hidden', '');
            lightboxImg.src = '';
            announceA11y('Visor de imagen cerrado.');
        };

        if (lightboxClose) {
            lightboxClose.addEventListener('click', closeLightboxModal);
        }

        lightbox.addEventListener('click', (e) => {
            if (e.target === lightbox) {
                closeLightboxModal();
            }
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && !lightbox.hasAttribute('hidden')) {
                closeLightboxModal();
            }
        });
    }

    /* ==========================================================================
       4. GESTIÓN DE TESTIMONIOS: PUBLICACIÓN EN PÁGINA + APERTURA EN GMAIL WEB
       ========================================================================== */
    const testimonialForm = document.getElementById('testimonialForm');
    const testimonialsContainer = document.getElementById('testimonialsContainer');
    const testiResponse = document.getElementById('testiResponse');

    function getInitials(name) {
        const parts = name.trim().split(' ');
        if (parts.length >= 2) {
            return (parts[0][0] + parts[1][0]).toUpperCase();
        }
        return name.substring(0, 2).toUpperCase();
    }

    function loadSavedTestimonials() {
        if (!testimonialsContainer) return;
        const saved = localStorage.getItem('novatec_saved_testimonials');
        if (saved) {
            try {
                const list = JSON.parse(saved);
                list.forEach(data => {
                    renderTestimonialCard(data, false);
                });
            } catch (err) {
                console.error("Error al cargar testimonios guardados:", err);
            }
        }
    }

    function renderTestimonialCard(data, isNew = true) {
        if (!testimonialsContainer) return;

        const stars = '★'.repeat(data.rating) + '☆'.repeat(5 - data.rating);
        const initials = getInitials(data.name);

        const card = document.createElement('article');
        card.className = 'testimonial-card glass-card-inner';
        card.innerHTML = `
            <div class="testimonial-header-row">
                <div class="author-avatar gradient-1">${escapeHTML(initials)}</div>
                <div class="author-meta">
                    <h4 class="testimonial-author">${escapeHTML(data.name)}</h4>
                    <span class="verified-badge">✔ Cliente Verificado</span>
                </div>
            </div>
            <div class="testimonial-stars" aria-label="Calificación ${data.rating} de 5 estrellas">${stars}</div>
            <p class="testimonial-text">"${escapeHTML(data.comment)}"</p>
            <span class="testimonial-date">Publicado por el usuario</span>
        `;

        if (isNew) {
            testimonialsContainer.prepend(card);
        } else {
            testimonialsContainer.appendChild(card);
        }
    }

    if (testimonialForm) {
        testimonialForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const name = document.getElementById('testiName').value.trim();
            const ratingNum = parseInt(document.getElementById('testiRating').value);
            const comment = document.getElementById('testiComment').value.trim();

            if (!name || !comment) return;

            const newTestimonial = { name, rating: ratingNum, comment, date: new Date().toLocaleDateString() };

            // 1. Renderizar en pantalla y guardar en localStorage si existe el contenedor
            if (testimonialsContainer) {
                renderTestimonialCard(newTestimonial, true);
                const saved = localStorage.getItem('novatec_saved_testimonials');
                let list = saved ? JSON.parse(saved) : [];
                list.unshift(newTestimonial);
                localStorage.setItem('novatec_saved_testimonials', JSON.stringify(list));
            }

            // 2. Construir enlace directo a GMAIL WEB (redactar nuevo mensaje)
            const recipient = 'erbr2018@gmail.com';
            const subject = `Nuevo Testimonio para Novatec AyR - ${name}`;
            const body = `Nombre: ${name}\nCalificación: ${ratingNum} de 5 estrellas\n\nOpinión / Testimonio:\n${comment}`;

            const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(recipient)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
            const mailtoUrl = `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

            // 3. Abrir ventana emergente/pestaña nueva en Gmail Web
            window.open(gmailUrl, '_blank');

            // 4. Feedback en la página
            if (testiResponse) {
                testiResponse.hidden = false;
                testiResponse.style.marginTop = '15px';
                testiResponse.style.padding = '14px';
                testiResponse.style.borderRadius = '8px';
                testiResponse.style.background = 'rgba(16, 185, 129, 0.15)';
                testiResponse.style.border = '1px solid rgba(16, 185, 129, 0.4)';
                testiResponse.style.color = '#0b2545';
                testiResponse.innerHTML = `
                    ✅ ¡Gracias por tu opinión, <strong>${escapeHTML(name)}</strong>! Tu testimonio fue publicado en la página y se ha abierto una nueva ventana en <strong>Gmail Web</strong> para notificar a erbr2018@gmail.com.<br><br>
                    <small>¿No se abrió la ventana de Gmail? <a href="${gmailUrl}" target="_blank" rel="noopener" style="color:#0066ff; font-weight:bold; text-decoration:underline;">Haz clic aquí para abrir Gmail Web</a> o <a href="${mailtoUrl}" style="color:#0066ff; font-weight:bold; text-decoration:underline;">usa tu aplicación de correo tradicional</a>.</small>
                `;
            }

            testimonialForm.reset();
            announceA11y('Se abrió una nueva ventana en Gmail Web para enviar tu testimonio.');
        });

        loadSavedTestimonials();
    }

    /* Función para prevenir inyección de código mediante escape de caracteres */
    function escapeHTML(str) {
        return str.replace(/[&<>'"]/g, 
            tag => ({
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                "'": '&#39;',
                '"': '&quot;'
            }[tag] || tag)
        );
    }

    /* ==========================================================================
       5. ENVÍO DE FORMULARIO DE CONTACTO VÍA GMAIL WEB
       ========================================================================== */
    const contactForm = document.getElementById('contactForm');
    const formResponse = document.getElementById('formResponse');

    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const name = document.getElementById('name').value.trim();
            const email = document.getElementById('email').value.trim();
            const phone = document.getElementById('phone').value.trim();
            const message = document.getElementById('message').value.trim();

            const recipient = 'erbr2018@gmail.com';
            const subject = `Consulta de Servicio Técnico - ${name}`;
            const body = `Nombre: ${name}\nCorreo: ${email}\nTeléfono: ${phone}\n\nMensaje / Detalles de la Consulta:\n${message}`;

            // Construir enlace directo a Gmail Web (Redactar Correo)
            const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(recipient)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
            const mailtoUrl = `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

            // Abrir pestaña/ventana de Gmail Web en nueva ventana
            window.open(gmailUrl, '_blank');

            if (formResponse) {
                formResponse.hidden = false;
                formResponse.style.marginTop = '15px';
                formResponse.style.padding = '14px';
                formResponse.style.borderRadius = '8px';
                formResponse.style.background = 'rgba(16, 185, 129, 0.15)';
                formResponse.style.border = '1px solid rgba(16, 185, 129, 0.4)';
                formResponse.style.color = '#0b2545';
                formResponse.innerHTML = `
                    ✅ ¡Gracias por escribirnos, <strong>${escapeHTML(name)}</strong>! Se ha abierto una pestaña en <strong>Gmail Web</strong> con los datos listos para enviar a erbr2018@gmail.com.<br><br>
                    <small>¿No se abrió automáticamente Gmail? <a href="${gmailUrl}" target="_blank" rel="noopener" style="color:#0066ff; font-weight:bold; text-decoration:underline;">Haz clic aquí para abrir Gmail Web</a> o <a href="${mailtoUrl}" style="color:#0066ff; font-weight:bold; text-decoration:underline;">usar correo tradicional</a>.</small>
                `;
                announceA11y('Pestaña de Gmail Web abierta para enviar tu consulta.');
            }
        });
    }

    /* ==========================================================================
       6. CONTROLADOR DE ACCESIBILIDAD (A11Y) CON PERSISTENCIA EN LOCALSTORAGE
       ========================================================================== */
    const announcer = document.getElementById('a11y-status-announcer');
    let currentScale = 1.0;
    const MIN_SCALE = 0.8;
    const MAX_SCALE = 1.5;
    const STEP_SCALE = 0.1;

    function announceA11y(message) {
        if (announcer) {
            announcer.textContent = '';
            setTimeout(() => {
                announcer.textContent = message;
            }, 50);
        }
    }

    // A. Tamaño de Texto
    const btnTextIncrease = document.getElementById('a11y-text-increase');
    const btnTextDecrease = document.getElementById('a11y-text-decrease');
    const btnTextReset = document.getElementById('a11y-text-reset');

    function setFontScale(scale, notify = true) {
        currentScale = Math.min(Math.max(scale, MIN_SCALE), MAX_SCALE);
        document.documentElement.style.setProperty('--font-scale', currentScale.toFixed(2));
        localStorage.setItem('a11y_font_scale', currentScale.toFixed(2));
        if (notify) {
            announceA11y(`Tamaño de texto ajustado a ${Math.round(currentScale * 100)}%`);
        }
    }

    if (btnTextIncrease) btnTextIncrease.addEventListener('click', () => setFontScale(currentScale + STEP_SCALE));
    if (btnTextDecrease) btnTextDecrease.addEventListener('click', () => setFontScale(currentScale - STEP_SCALE));
    if (btnTextReset) btnTextReset.addEventListener('click', () => setFontScale(1.0));

    // B. Modos de Contraste (Normal, Alto Contraste, Modo Oscuro)
    const btnContrastNormal = document.getElementById('a11y-contrast-normal');
    const btnContrastHigh = document.getElementById('a11y-contrast-high');
    const btnContrastDark = document.getElementById('a11y-contrast-dark');

    function setContrastMode(mode, notify = true) {
        document.body.classList.remove('a11y-high-contrast', 'a11y-dark-mode');
        
        [btnContrastNormal, btnContrastHigh, btnContrastDark].forEach(btn => {
            if (btn) {
                btn.classList.remove('active');
                btn.setAttribute('aria-pressed', 'false');
            }
        });

        if (mode === 'high') {
            document.body.classList.add('a11y-high-contrast');
            if (btnContrastHigh) {
                btnContrastHigh.classList.add('active');
                btnContrastHigh.setAttribute('aria-pressed', 'true');
            }
            if (notify) announceA11y('Modo de alto contraste activado.');
        } else if (mode === 'dark') {
            document.body.classList.add('a11y-dark-mode');
            if (btnContrastDark) {
                btnContrastDark.classList.add('active');
                btnContrastDark.setAttribute('aria-pressed', 'true');
            }
            if (notify) announceA11y('Modo oscuro activado.');
        } else {
            if (btnContrastNormal) {
                btnContrastNormal.classList.add('active');
                btnContrastNormal.setAttribute('aria-pressed', 'true');
            }
            if (notify) announceA11y('Modo de contraste normal activado.');
        }

        localStorage.setItem('a11y_contrast_mode', mode);
    }

    if (btnContrastNormal) btnContrastNormal.addEventListener('click', () => setContrastMode('normal'));
    if (btnContrastHigh) btnContrastHigh.addEventListener('click', () => setContrastMode('high'));
    if (btnContrastDark) btnContrastDark.addEventListener('click', () => setContrastMode('dark'));

    // C. Resaltar Enlaces
    const btnToggleLinks = document.getElementById('a11y-toggle-links');
    function toggleHighlightLinks(notify = true) {
        const isActive = document.body.classList.toggle('a11y-highlight-links');
        if (btnToggleLinks) {
            btnToggleLinks.classList.toggle('active', isActive);
            btnToggleLinks.setAttribute('aria-pressed', isActive ? 'true' : 'false');
        }
        localStorage.setItem('a11y_highlight_links', isActive ? 'true' : 'false');
        if (notify) {
            announceA11y(isActive ? 'Resaltado de enlaces activado.' : 'Resaltado de enlaces desactivado.');
        }
    }
    if (btnToggleLinks) btnToggleLinks.addEventListener('click', () => toggleHighlightLinks());

    // D. Fuente Legible / Dislexia
    const btnToggleFont = document.getElementById('a11y-toggle-font');
    function toggleReadableFont(notify = true) {
        const isActive = document.body.classList.toggle('a11y-readable-font');
        if (btnToggleFont) {
            btnToggleFont.classList.toggle('active', isActive);
            btnToggleFont.setAttribute('aria-pressed', isActive ? 'true' : 'false');
        }
        localStorage.setItem('a11y_readable_font', isActive ? 'true' : 'false');
        if (notify) {
            announceA11y(isActive ? 'Fuente de alta legibilidad activada.' : 'Fuente por defecto restaurada.');
        }
    }
    if (btnToggleFont) btnToggleFont.addEventListener('click', () => toggleReadableFont());

    // E. Pausar Animaciones / Reducir Movimiento
    const btnToggleAnimations = document.getElementById('a11y-toggle-animations');
    function toggleReduceMotion(notify = true) {
        const isActive = document.body.classList.toggle('a11y-reduce-motion');
        if (btnToggleAnimations) {
            btnToggleAnimations.classList.toggle('active', isActive);
            btnToggleAnimations.setAttribute('aria-pressed', isActive ? 'true' : 'false');
        }
        localStorage.setItem('a11y_reduce_motion', isActive ? 'true' : 'false');
        if (notify) {
            announceA11y(isActive ? 'Animaciones pausadas.' : 'Animaciones activadas.');
        }
    }
    if (btnToggleAnimations) btnToggleAnimations.addEventListener('click', () => toggleReduceMotion());

    // F. Restablecer Todo
    const btnResetAll = document.getElementById('a11y-reset-all');
    if (btnResetAll) {
        btnResetAll.addEventListener('click', () => {
            setFontScale(1.0, false);
            setContrastMode('normal', false);
            
            if (document.body.classList.contains('a11y-highlight-links')) toggleHighlightLinks(false);
            if (document.body.classList.contains('a11y-readable-font')) toggleReadableFont(false);
            if (document.body.classList.contains('a11y-reduce-motion')) toggleReduceMotion(false);

            localStorage.removeItem('a11y_font_scale');
            localStorage.removeItem('a11y_contrast_mode');
            localStorage.removeItem('a11y_highlight_links');
            localStorage.removeItem('a11y_readable_font');
            localStorage.removeItem('a11y_reduce_motion');

            announceA11y('Todos los ajustes de accesibilidad han sido restablecidos.');
        });
    }

    // G. Botón Rápido Flotante para Saltar al Menú A11y
    const quickA11yToggle = document.getElementById('quickA11yToggle');
    if (quickA11yToggle) {
        quickA11yToggle.addEventListener('click', () => {
            const a11ySection = document.getElementById('accesibilidad');
            if (a11ySection) {
                a11ySection.scrollIntoView({ behavior: 'smooth', block: 'start' });
                a11ySection.setAttribute('tabindex', '-1');
                a11ySection.focus({ preventScroll: true });
                announceA11y('Navegado al menú de accesibilidad al final de la página.');
            }
        });
    }

    // H. Cargar Preferencias Guardadas en localStorage
    function loadSavedA11yPreferences() {
        const savedScale = localStorage.getItem('a11y_font_scale');
        if (savedScale) setFontScale(parseFloat(savedScale), false);

        const savedContrast = localStorage.getItem('a11y_contrast_mode');
        if (savedContrast) setContrastMode(savedContrast, false);

        if (localStorage.getItem('a11y_highlight_links') === 'true') toggleHighlightLinks(false);
        if (localStorage.getItem('a11y_readable_font') === 'true') toggleReadableFont(false);
        if (localStorage.getItem('a11y_reduce_motion') === 'true') toggleReduceMotion(false);
    }

    loadSavedA11yPreferences();
});
