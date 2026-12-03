/**
 * ============================================================================
 * UNA EXPERIENCIA DE AMOR PARA MARISOL IRALA ARANCIBIA
 * Archivo principal de interactividad, animaciones y personalización.
 * ============================================================================
 */

/* ============================================================================
   1. CONFIGURACIÓN EDITABLE (Modifica aquí tu carta o tiempos fácilmente)
   ============================================================================ */
const CONFIG = {
  // Texto completo de la carta de amor (respetando saltos de línea y párrafos)
  carta: `Mi querida Marisol:

Hoy quise hacer algo diferente para ti. No quería regalarte solamente algo material, sino crear un pequeño espacio donde pudiera expresar lo importante que eres para mí.

A veces las palabras no alcanzan para explicar todo lo que uno siente, pero quiero que sepas que eres alguien extraordinariamente especial en mi vida.

Gracias por ser parte de mis días, por los momentos que compartimos, por las sonrisas, por los abrazos y por todas esas pequeñas cosas que hacen que nuestra historia sea única.

No importa cuántas páginas tenga nuestra historia, quiero seguir escribiéndolas contigo, construyendo recuerdos, superando dificultades y encontrando motivos para sonreír juntos.

Si pudiera volver al principio, volvería a buscarte, volvería a elegirte y volvería a enamorarme de ti.

Con todo mi amor, para ti, Marisol.`,

  // Velocidad de escritura progresiva de la carta (en milisegundos por carácter)
  typewriterDelayMs: 24,

  // Volumen inicial de la música de fondo (entre 0.0 y 1.0)
  audioDefaultVolume: 0.55
};

/* ============================================================================
   2. INICIALIZACIÓN GLOBAL
   ============================================================================ */
document.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const musicController = initMusicPlayer();
  initExperienceFlow(musicController, prefersReducedMotion);
  initNavigation();
  initLetter(prefersReducedMotion);
  initLightbox();

  if (!prefersReducedMotion) {
    initParticles();
    initPetals();
    initFinaleHearts();
    init3DCards();
  }

  initScrollAnimations(prefersReducedMotion);
});

/* ============================================================================
   3. FLUJO DE EXPERIENCIA (BIENVENIDA -> HISTORIA -> VOLVER AL INICIO)
   ============================================================================ */
function initExperienceFlow(musicController, prefersReducedMotion) {
  const startBtn = document.getElementById('startExperienceBtn');
  const replayBtn = document.getElementById('replayStoryBtn');
  const transitionCurtain = document.getElementById('sceneTransition');
  const chapterHeader = document.getElementById('chapterHeader');
  const musicPlayer = document.getElementById('musicPlayer');
  const storySection = document.getElementById('nuestra-historia');
  const heroSection = document.getElementById('bienvenida');

  let experienceStarted = false;

  const unlockUI = () => {
    document.body.classList.remove('experience-locked');
    chapterHeader.classList.add('is-visible');
    musicPlayer.classList.add('is-visible');
    experienceStarted = true;
  };

  // Transición cinematográfica hacia un destino
  const jumpToSection = (targetEl) => {
    const headerOffset = targetEl.id === 'bienvenida' ? 0 : 60;
    const top = Math.max(0, targetEl.getBoundingClientRect().top + window.scrollY - headerOffset);
    window.scrollTo({ top, behavior: 'instant' });
  };

  const runSceneTransition = (targetEl, onMidpoint) => {
    if (prefersReducedMotion) {
      if (onMidpoint) onMidpoint();
      jumpToSection(targetEl);
      return;
    }

    transitionCurtain.classList.add('is-active');
    setTimeout(() => {
      if (onMidpoint) onMidpoint();
      // Forzar recálculo del layout tras quitar experience-locked antes de desplazar
      void document.body.offsetHeight;
      jumpToSection(targetEl);

      // Refrescar ScrollTrigger tras desbloquear el scroll del body
      if (window.ScrollTrigger) {
        window.ScrollTrigger.refresh();
      }

      setTimeout(() => {
        transitionCurtain.classList.remove('is-active');
      }, 280);
    }, 620);
  };

  if (startBtn) {
    startBtn.addEventListener('click', () => {
      // Iniciar música dentro del gesto directo del usuario
      musicController.startWithFade();

      runSceneTransition(storySection, () => {
        if (!experienceStarted) {
          unlockUI();
        }
      });
    });
  }

  if (replayBtn) {
    replayBtn.addEventListener('click', () => {
      // Mantiene la música sonando sin interrupciones al volver al principio
      runSceneTransition(heroSection, () => {
        window.scrollTo({ top: 0, behavior: 'auto' });
      });
    });
  }

  // Si alguien navega directamente por ancla (#carta, etc.), desbloquea la vista
  if (window.location.hash && window.location.hash !== '#bienvenida') {
    unlockUI();
  }
}

/* ============================================================================
   4. REPRODUCTOR DE MÚSICA ELEGANTE (audio/musica.mp3)
   ============================================================================ */
function initMusicPlayer() {
  const audio = document.getElementById('bgMusic');
  const player = document.getElementById('musicPlayer');
  const playPauseBtn = document.getElementById('playPauseBtn');
  const muteBtn = document.getElementById('muteBtn');
  const volumeSlider = document.getElementById('volumeSlider');
  const statusLabel = document.getElementById('musicStatus');

  let targetVolume = CONFIG.audioDefaultVolume;
  let fadeInterval = null;
  let audioAvailable = true;

  if (volumeSlider) {
    volumeSlider.value = String(targetVolume);
  }
  if (audio) {
    audio.volume = targetVolume;
  }

  const updateUI = () => {
    if (!audio || !player) return;
    const isPlaying = !audio.paused && !audio.ended;
    const isMuted = audio.muted || audio.volume === 0;

    player.classList.toggle('is-playing', isPlaying);
    player.classList.toggle('is-muted', isMuted);

    if (playPauseBtn) {
      playPauseBtn.setAttribute('aria-pressed', String(isPlaying));
    }
    if (muteBtn) {
      muteBtn.setAttribute('aria-pressed', String(isMuted));
    }
    if (statusLabel) {
      if (!audioAvailable) {
        statusLabel.textContent = 'Sin archivo de audio';
      } else if (isMuted && isPlaying) {
        statusLabel.textContent = 'Silenciada';
      } else {
        statusLabel.textContent = isPlaying ? 'Reproduciendo' : 'En pausa';
      }
    }
  };

  if (audio) {
    audio.addEventListener('play', updateUI);
    audio.addEventListener('pause', updateUI);
    audio.addEventListener('volumechange', updateUI);
    audio.addEventListener('error', () => {
      audioAvailable = false;
      updateUI();
    });
  }

  const startWithFade = () => {
    if (!audio || !audioAvailable) return;

    // Si ya está sonando, no interrumpir ni reiniciar
    if (!audio.paused) {
      updateUI();
      return;
    }

    clearInterval(fadeInterval);
    audio.volume = 0.02;

    const playPromise = audio.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          updateUI();
          fadeInterval = setInterval(() => {
            if (audio.volume + 0.04 >= targetVolume) {
              audio.volume = targetVolume;
              clearInterval(fadeInterval);
            } else {
              audio.volume = Math.min(1, audio.volume + 0.04);
            }
          }, 70);
        })
        .catch(() => {
          audio.volume = targetVolume;
          updateUI();
        });
    }
  };

  if (playPauseBtn && audio) {
    playPauseBtn.addEventListener('click', () => {
      clearInterval(fadeInterval);
      if (audio.paused) {
        audio.volume = targetVolume;
        audio.play().catch(() => {});
      } else {
        audio.pause();
      }
      updateUI();
    });
  }

  if (muteBtn && audio) {
    muteBtn.addEventListener('click', () => {
      audio.muted = !audio.muted;
      updateUI();
    });
  }

  if (volumeSlider && audio) {
    volumeSlider.addEventListener('input', (e) => {
      clearInterval(fadeInterval);
      targetVolume = parseFloat(e.target.value);
      audio.volume = targetVolume;
      if (targetVolume > 0 && audio.muted) {
        audio.muted = false;
      }
      updateUI();
    });
  }

  updateUI();

  return { startWithFade };
}

/* ============================================================================
   5. BARRA DE PROGRESO Y NAVEGACIÓN ACTIVA
   ============================================================================ */
function initNavigation() {
  const progressBar = document.getElementById('scrollProgressBar');
  const navLinks = Array.from(document.querySelectorAll('.nav-links a'));
  const sections = navLinks
    .map((link) => document.getElementById(link.dataset.section))
    .filter(Boolean);

  const updateProgress = () => {
    if (!progressBar) return;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100)) : 0;
    progressBar.style.width = `${progress}%`;
  };

  window.addEventListener('scroll', updateProgress, { passive: true });
  updateProgress();

  if ('IntersectionObserver' in window && sections.length > 0) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            navLinks.forEach((link) => {
              link.classList.toggle('is-active', link.dataset.section === entry.target.id);
            });
          }
        });
      },
      { rootMargin: '-40% 0px -45% 0px' }
    );

    sections.forEach((sec) => observer.observe(sec));
  }
}

/* ============================================================================
   6. CARTA INTERACTIVA (SOBRE VINTAGE + ESCRITURA PROGRESIVA)
   ============================================================================ */
function initLetter(prefersReducedMotion) {
  const envelope = document.getElementById('vintageEnvelope');
  const openBtn = document.getElementById('openLetterBtn');
  const parchment = document.getElementById('parchmentLetter');
  const letterBody = document.getElementById('letterBody');
  const letterSignature = document.getElementById('letterSignature');
  const completeBtn = document.getElementById('completeLetterBtn');
  const replayBtn = document.getElementById('replayLetterBtn');
  const closeBtn = document.getElementById('closeLetterBtn');

  if (!envelope || !openBtn || !parchment || !letterBody) return;

  let typingTimer = null;
  let isTyping = false;

  const finishTyping = () => {
    clearTimeout(typingTimer);
    isTyping = false;
    letterBody.textContent = CONFIG.carta;
    if (letterSignature) letterSignature.classList.add('is-visible');
    if (completeBtn) completeBtn.hidden = true;
    if (replayBtn) replayBtn.hidden = false;
  };

  const startTypewriter = () => {
    clearTimeout(typingTimer);

    if (prefersReducedMotion) {
      finishTyping();
      return;
    }

    isTyping = true;
    if (letterSignature) letterSignature.classList.remove('is-visible');
    if (completeBtn) completeBtn.hidden = false;
    if (replayBtn) replayBtn.hidden = true;

    const fullText = CONFIG.carta;
    let index = 0;

    const textNode = document.createTextNode('');
    const cursorSpan = document.createElement('span');
    cursorSpan.className = 'typing-cursor';
    cursorSpan.setAttribute('aria-hidden', 'true');

    letterBody.innerHTML = '';
    letterBody.appendChild(textNode);
    letterBody.appendChild(cursorSpan);

    const step = () => {
      if (!isTyping) return;
      if (index < fullText.length) {
        const char = fullText[index];
        textNode.nodeValue += char;
        index += 1;

        // Pausa ligera después de puntos o saltos de línea para ritmo natural
        let delay = CONFIG.typewriterDelayMs;
        if (char === '\n') delay = CONFIG.typewriterDelayMs * 5;
        else if (char === '.' || char === ':') delay = CONFIG.typewriterDelayMs * 4;
        else if (char === ',') delay = CONFIG.typewriterDelayMs * 2;

        typingTimer = setTimeout(step, delay);
      } else {
        cursorSpan.remove();
        finishTyping();
      }
    };

    step();
  };

  openBtn.addEventListener('click', () => {
    openBtn.setAttribute('aria-expanded', 'true');
    envelope.classList.add('is-opening');

    const revealDelay = prefersReducedMotion ? 50 : 650;
    setTimeout(() => {
      envelope.classList.add('is-opened');
      parchment.hidden = false;

      requestAnimationFrame(() => {
        parchment.classList.add('is-visible');
        startTypewriter();
        if (window.ScrollTrigger) window.ScrollTrigger.refresh();
      });
    }, revealDelay);
  });

  if (completeBtn) {
    completeBtn.addEventListener('click', finishTyping);
  }

  if (replayBtn) {
    replayBtn.addEventListener('click', startTypewriter);
  }

  if (closeBtn) {
    closeBtn.addEventListener('click', () => {
      clearTimeout(typingTimer);
      isTyping = false;
      parchment.classList.remove('is-visible');
      openBtn.setAttribute('aria-expanded', 'false');

      setTimeout(() => {
        parchment.hidden = true;
        envelope.classList.remove('is-opened', 'is-opening');
        if (window.ScrollTrigger) window.ScrollTrigger.refresh();
      }, prefersReducedMotion ? 0 : 450);
    });
  }
}

/* ============================================================================
   7. VISOR DE FOTOGRAFÍAS (LIGHTBOX)
   ============================================================================ */
function initLightbox() {
  const cards = Array.from(document.querySelectorAll('.gallery-card'));
  const lightbox = document.getElementById('photoLightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const closeBtn = document.getElementById('lightboxClose');
  const prevBtn = document.getElementById('lightboxPrev');
  const nextBtn = document.getElementById('lightboxNext');
  const backdrop = lightbox ? lightbox.querySelector('.lightbox-backdrop') : null;

  if (!lightbox || cards.length === 0) return;

  let currentIndex = 0;

  const showPhoto = (idx) => {
    currentIndex = (idx + cards.length) % cards.length;
    const card = cards[currentIndex];
    const img = card.querySelector('img');
    const phrase = card.querySelector('.caption-phrase');

    if (img && lightboxImg) {
      lightboxImg.src = img.src;
      lightboxImg.alt = img.alt;
    }
    if (phrase && lightboxCaption) {
      lightboxCaption.textContent = phrase.textContent;
    }
  };

  const openLightbox = (idx) => {
    showPhoto(idx);
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    if (closeBtn) closeBtn.focus();
  };

  const closeLightbox = () => {
    lightbox.hidden = true;
    if (!document.body.classList.contains('experience-locked')) {
      document.body.style.overflow = '';
    }
  };

  cards.forEach((card, idx) => {
    card.addEventListener('click', () => openLightbox(idx));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLightbox(idx);
      }
    });
  });

  if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
  if (backdrop) backdrop.addEventListener('click', closeLightbox);
  if (prevBtn) prevBtn.addEventListener('click', () => showPhoto(currentIndex - 1));
  if (nextBtn) nextBtn.addEventListener('click', () => showPhoto(currentIndex + 1));

  document.addEventListener('keydown', (e) => {
    if (lightbox.hidden) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') showPhoto(currentIndex - 1);
    if (e.key === 'ArrowRight') showPhoto(currentIndex + 1);
  });

  // Soporte táctil para deslizar fotos en móvil
  let touchStartX = 0;
  lightbox.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
  }, { passive: true });

  lightbox.addEventListener('touchend', (e) => {
    const diff = e.changedTouches[0].screenX - touchStartX;
    if (Math.abs(diff) > 45) {
      showPhoto(diff > 0 ? currentIndex - 1 : currentIndex + 1);
    }
  }, { passive: true });
}

/* ============================================================================
   8. ANIMACIONES CON GSAP + SCROLLTRIGGER (Con respaldo nativo)
   ============================================================================ */
function initScrollAnimations(prefersReducedMotion) {
  if (prefersReducedMotion) return;

  if (window.gsap && window.ScrollTrigger) {
    window.gsap.registerPlugin(window.ScrollTrigger);

    // Revelado suave de encabezados y bloques generales
    window.gsap.utils.toArray('.reveal-up').forEach((el) => {
      window.gsap.from(el, {
        y: 34,
        opacity: 0,
        duration: 1.05,
        ease: 'power3.out',
        clearProps: 'transform',
        scrollTrigger: {
          trigger: el,
          start: 'top 86%',
          once: true
        }
      });
    });

    // Galería: entrada escalonada cinematográfica
    window.gsap.from('.reveal-card', {
      y: 42,
      opacity: 0,
      scale: 0.97,
      duration: 0.95,
      stagger: 0.12,
      ease: 'power3.out',
      clearProps: 'transform',
      scrollTrigger: {
        trigger: '#storyGallery',
        start: 'top 82%',
        once: true
      }
    });

    // Frases de "Lo que significas para mí" apareciendo progresivamente
    window.gsap.from('.meaning-phrase-item', {
      x: -24,
      opacity: 0,
      duration: 0.85,
      stagger: 0.18,
      ease: 'power2.out',
      clearProps: 'transform',
      scrollTrigger: {
        trigger: '.meaning-phrases',
        start: 'top 82%',
        once: true
      }
    });

    // Tarjetas 3D de detalles
    window.gsap.from('.detail-card', {
      y: 36,
      opacity: 0,
      rotateX: 12,
      duration: 0.9,
      stagger: 0.14,
      ease: 'power3.out',
      clearProps: 'transform',
      scrollTrigger: {
        trigger: '.details-grid',
        start: 'top 84%',
        once: true
      }
    });

    window.addEventListener('load', () => {
      if (window.ScrollTrigger) window.ScrollTrigger.refresh();
    });

    // Parallax sutil al desplazarse
    window.gsap.utils.toArray('[data-parallax]').forEach((layer) => {
      const speed = parseFloat(layer.dataset.parallax || '0.12');
      window.gsap.to(layer, {
        yPercent: speed * 45,
        ease: 'none',
        scrollTrigger: {
          trigger: layer.parentElement,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true
        }
      });
    });

    return;
  }

  // Respaldo elegante con IntersectionObserver si no cargó GSAP
  const targets = document.querySelectorAll('.reveal-up, .reveal-card, .meaning-phrase-item, .detail-card');
  if ('IntersectionObserver' in window) {
    targets.forEach((el) => el.classList.add('reveal-pending'));
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    targets.forEach((el) => io.observe(el));
  }
}

/* ============================================================================
   9. EFECTO 3D SUTIL EN TARJETAS DE DETALLES
   ============================================================================ */
function init3DCards() {
  const isTouch = window.matchMedia('(pointer: coarse)').matches;
  if (isTouch) return;

  const cards = document.querySelectorAll('.detail-card');
  cards.forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;

      const rotateY = (x - 0.5) * 12;
      const rotateX = (0.5 - y) * 12;

      card.style.setProperty('--mx', `${x * 100}%`);
      card.style.setProperty('--my', `${y * 100}%`);
      card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
}

/* ============================================================================
   10. PARTÍCULAS DORADAS FLOTANDO (CANVAS LIGERO)
   ============================================================================ */
function initParticles() {
  const canvas = document.getElementById('goldParticles');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let particles = [];
  const colors = ['rgba(197, 164, 119, ', 'rgba(232, 220, 203, ', 'rgba(245, 239, 229, '];

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const count = width < 640 ? 26 : 48;
    particles = Array.from({ length: count }, () => createParticle(true));
  };

  const createParticle = (randomY = false) => ({
    x: Math.random() * width,
    y: randomY ? Math.random() * height : height + 10,
    radius: Math.random() * 2.1 + 0.7,
    speedY: Math.random() * 0.35 + 0.14,
    driftPhase: Math.random() * Math.PI * 2,
    driftSpeed: Math.random() * 0.012 + 0.005,
    alpha: Math.random() * 0.45 + 0.18,
    colorBase: colors[Math.floor(Math.random() * colors.length)]
  });

  const render = () => {
    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < particles.length; i += 1) {
      const p = particles[i];
      p.y -= p.speedY;
      p.driftPhase += p.driftSpeed;
      p.x += Math.sin(p.driftPhase) * 0.28;

      if (p.y < -12) {
        particles[i] = createParticle(false);
      }

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = `${p.colorBase}${p.alpha})`;
      ctx.fill();
    }

    requestAnimationFrame(render);
  };

  resize();
  window.addEventListener('resize', resize, { passive: true });
  requestAnimationFrame(render);
}

/* ============================================================================
   11. PÉTALOS VINTAGE Y CORAZONES DELICADOS
   ============================================================================ */
function initPetals() {
  const container = document.getElementById('petalsContainer');
  if (!container) return;

  const isMobile = window.innerWidth < 640;
  const count = isMobile ? 8 : 14;
  const palette = ['#D6BFA5', '#C5A477', '#A9684F', '#E8DCCB'];

  for (let i = 0; i < count; i += 1) {
    const petal = document.createElement('span');
    petal.className = 'petal';
    const size = 9 + Math.random() * 8;

    petal.style.left = `${Math.random() * 100}%`;
    petal.style.width = `${size}px`;
    petal.style.height = `${size * 1.28}px`;
    petal.style.background = `linear-gradient(135deg, ${palette[i % palette.length]}, rgba(245, 239, 229, 0.7))`;
    petal.style.setProperty('--dur', `${15 + Math.random() * 12}s`);
    petal.style.setProperty('--delay', `${-Math.random() * 18}s`);
    petal.style.setProperty('--sway', `${(Math.random() - 0.5) * 110}px`);
    petal.style.setProperty('--max-op', String(0.32 + Math.random() * 0.28));

    container.appendChild(petal);
  }
}

function initFinaleHearts() {
  const container = document.getElementById('finaleHearts');
  if (!container) return;

  const count = window.innerWidth < 640 ? 10 : 18;
  for (let i = 0; i < count; i += 1) {
    const heart = document.createElement('span');
    heart.className = 'floating-heart';
    heart.textContent = '♥';
    heart.style.left = `${6 + Math.random() * 88}%`;
    heart.style.fontSize = `${0.75 + Math.random() * 0.85}rem`;
    heart.style.color = i % 2 === 0 ? '#C5A477' : '#A9684F';
    heart.style.setProperty('--dur', `${7 + Math.random() * 6}s`);
    heart.style.setProperty('--delay', `${-Math.random() * 9}s`);
    heart.style.setProperty('--drift', `${(Math.random() - 0.5) * 60}px`);

    container.appendChild(heart);
  }
}
