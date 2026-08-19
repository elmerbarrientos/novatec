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
       2. DESPLAZAMIENTO SUAVE (SMOOTH SCROLL) Y NAVEGACIÓN DENTRO DE LA PÁGINA
       ========================================================================== */
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const targetId = this.getAttribute('href');
            if (targetId && targetId !== '#') {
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
                    if (lightboxClose) lightboxClose.focus();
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
       4. GESTIÓN DINÁMICA DE TESTIMONIOS (PUBLICACIÓN LOCAL + APERTURA EN GMAIL WEB)
       ========================================================================== */
    const testimonialForm = document.getElementById('testimonialForm');
    const testimonialsContainer = document.getElementById('testimonialsContainer');
    const testiResponse = document.getElementById('testiResponse');
    const STORAGE_KEY_TESTIMONIALS = 'novatec_user_testimonials';

    function createTestimonialCard(name, ratingNum, comment) {
        const stars = '★'.repeat(ratingNum) + '☆'.repeat(5 - ratingNum);
        const card = document.createElement('article');
        card.className = 'testimonial-card glass-card-inner';
        card.innerHTML = `
            <div class="testimonial-stars" aria-label="Calificación ${ratingNum} de 5 estrellas">${stars}</div>
            <p class="testimonial-text">"${escapeHTML(comment)}"</p>
            <h4 class="testimonial-author">— ${escapeHTML(name)}</h4>
        `;
        return card;
    }

    function loadSavedTestimonials() {
        if (!testimonialsContainer) return;
        try {
            const saved = JSON.parse(localStorage.getItem(STORAGE_KEY_TESTIMONIALS) || '[]');
            saved.forEach(item => {
                const card = createTestimonialCard(item.name, item.rating, item.comment);
                testimonialsContainer.prepend(card);
            });
        } catch (err) {
            console.error('Error al cargar testimonios guardados:', err);
        }
    }

    loadSavedTestimonials();

    if (testimonialForm && testimonialsContainer) {
        testimonialForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const nameInput = document.getElementById('testiName');
            const ratingInput = document.getElementById('testiRating');
            const commentInput = document.getElementById('testiComment');

            const name = nameInput.value.trim();
            const ratingNum = parseInt(ratingInput.value, 10);
            const comment = commentInput.value.trim();

            if (!name || !comment || isNaN(ratingNum)) return;

            // 1. Mostrar testimonio de inmediato en pantalla
            const card = createTestimonialCard(name, ratingNum, comment);
            testimonialsContainer.prepend(card);

            // 2. Guardar en localStorage
            try {
                const saved = JSON.parse(localStorage.getItem(STORAGE_KEY_TESTIMONIALS) || '[]');
                saved.push({ name, rating: ratingNum, comment });
                localStorage.setItem(STORAGE_KEY_TESTIMONIALS, JSON.stringify(saved));
            } catch (err) {
                console.error('Error al guardar testimonio:', err);
            }

            // 3. Abrir ventana de redacción de Gmail
            const starsText = '★'.repeat(ratingNum) + '☆'.repeat(5 - ratingNum) + ` (${ratingNum}/5)`;
            const subject = encodeURIComponent(`Nuevo Testimonio de Cliente - ${name}`);
            const body = encodeURIComponent(
                `Hola equipo de Novatec AyR,\n\n` +
                `Deseo compartir mi experiencia y testimonio sobre el servicio técnico:\n\n` +
                `👤 Cliente: ${name}\n` +
                `⭐ Calificación: ${starsText}\n` +
                `💬 Testimonio:\n${comment}\n\n` +
                `---\nEnviado desde el sitio web de Novatec AyR`
            );

            const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=erbr2018@gmail.com&su=${subject}&body=${body}`;
            window.open(gmailUrl, '_blank', 'noopener,noreferrer');

            if (testiResponse) {
                testiResponse.hidden = false;
                testiResponse.style.marginTop = '15px';
                testiResponse.style.padding = '12px';
                testiResponse.style.borderRadius = '8px';
                testiResponse.style.background = 'rgba(16, 185, 129, 0.15)';
                testiResponse.style.border = '1px solid rgba(16, 185, 129, 0.4)';
                testiResponse.style.color = '#0b2545';
                testiResponse.style.fontWeight = 'bold';
                testiResponse.textContent = '¡Tu opinión se ha publicado en el sitio y se ha abierto Gmail para completar el envío!';
            }

            testimonialForm.reset();
            announceA11y('Testimonio publicado en la web y ventana de Gmail abierta.');
        });
    }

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

            const subject = encodeURIComponent(`Consulta de Servicio Técnico - ${name}`);
            const body = encodeURIComponent(
                `Hola equipo de Novatec AyR,\n\n` +
                `Solicito información / soporte para el siguiente requerimiento:\n\n` +
                `👤 Nombre: ${name}\n` +
                `✉️ Correo de contacto: ${email}\n` +
                `📞 Teléfono / Celular: ${phone || 'No especificado'}\n\n` +
                `📌 Detalle de la consulta / Problema:\n${message}\n\n` +
                `---\nEnviado desde el portal web de Novatec AyR`
            );

            // Apertura directa en el compositor web de Gmail
            const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=erbr2018@gmail.com&su=${subject}&body=${body}`;
            window.open(gmailUrl, '_blank', 'noopener,noreferrer');

            if (formResponse) {
                formResponse.hidden = false;
                formResponse.style.marginTop = '15px';
                formResponse.style.padding = '12px';
                formResponse.style.borderRadius = '8px';
                formResponse.style.background = 'rgba(16, 185, 129, 0.15)';
                formResponse.style.border = '1px solid rgba(16, 185, 129, 0.4)';
                formResponse.style.color = '#0b2545';
                formResponse.style.fontWeight = 'bold';
                formResponse.textContent = 'Se ha abierto la ventana de redacción de Gmail con los datos de tu consulta. ¡Gracias por contactar a Novatec AyR!';
                announceA11y('Ventana de Gmail abierta para enviar tu consulta.');
            }
        });
    }

    /* ==========================================================================
       6. CONTROLADOR DE ACCESIBILIDAD (A11Y) CON LOCALSTORAGE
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

    // B. Modos de Contraste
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

    // D. Fuente Legible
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

    // E. Pausar Animaciones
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

    // G. Cargar Preferencias Guardadas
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