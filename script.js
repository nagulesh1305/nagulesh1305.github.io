const menu = document.querySelector('#menu');
const links = document.querySelector('#links');
const navAnchors = [...links.querySelectorAll('a')];

menu.addEventListener('click', () => {
  const open = links.classList.toggle('open');
  menu.setAttribute('aria-expanded', String(open));
});

navAnchors.forEach((a) =>
  a.addEventListener('click', () => {
    links.classList.remove('open');
    menu.setAttribute('aria-expanded', 'false');
  })
);

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && links.classList.contains('open')) {
    links.classList.remove('open');
    menu.setAttribute('aria-expanded', 'false');
    menu.focus();
  }
});

document.querySelector('#year').textContent = new Date().getFullYear();

const prefersReducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

if (!prefersReducedMotion) {
  // 1. Multi-phrase typing loop setup (triggered as portal reveals the hero)
  const typingTarget = document.querySelector('#typing');
  const phrases = [
    typingTarget.textContent.trim(),
    'Full-Stack Web Developer',
    'Python & DSA Enthusiast',
    'Problem Solver'
  ];
  typingTarget.classList.add('typing-active');
  typingTarget.textContent = '';

  let phraseIndex = 0;
  let charIndex = 0;
  let deleting = false;
  let typingStarted = false;

  const tickTyping = () => {
    const current = phrases[phraseIndex];
    if (!deleting) {
      charIndex += 1;
      typingTarget.textContent = current.slice(0, charIndex);
      if (charIndex >= current.length) {
        deleting = true;
        setTimeout(tickTyping, 1800);
        return;
      }
      setTimeout(tickTyping, 58);
    } else {
      charIndex -= 1;
      typingTarget.textContent = current.slice(0, charIndex);
      if (charIndex <= 0) {
        deleting = false;
        phraseIndex = (phraseIndex + 1) % phrases.length;
        setTimeout(tickTyping, 340);
        return;
      }
      setTimeout(tickTyping, 30);
    }
  };

  let heroStarted = false;
  const startHeroReveal = () => {
    if (heroStarted) return;
    heroStarted = true;
    document.body.classList.add('hero-ready');
    if (!typingStarted) {
      typingStarted = true;
      setTimeout(tickTyping, 220);
    }
  };

  // 0. Opening NS screen-split intro
  const introOverlay = document.querySelector('#intro-overlay');
  const introLeft = document.querySelector('.intro-left');
  const introRight = document.querySelector('.intro-right');
  const introN = document.querySelector('.intro-n');
  const introS = document.querySelector('.intro-s');
  const introSeam = document.querySelector('.intro-seam');

  if (introOverlay && introLeft && introRight && introN && introS && introSeam) {
    const clamp01 = (v) => Math.max(0, Math.min(1, v));
    const lerp = (a, b, t) => a + (b - a) * t;
    const easeInOutCubic = (t) => {
      const x = clamp01(t);
      return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
    };
    const easeOutCubic = (t) => 1 - Math.pow(1 - clamp01(t), 3);

    let introStart = null;
    let introFinished = false;

    const finishIntro = () => {
      if (introFinished) return;
      introFinished = true;
      introOverlay.classList.add('done');
      startHeroReveal();
    };

    const renderIntro = (ts) => {
      if (introFinished) return;
      if (introStart === null) introStart = ts;
      const t = (ts - introStart) / 1000;

      // Phase 1 (0 - 0.45s): NS fades in & settles centered
      const fadeIn = easeOutCubic(t / 0.45);
      const baseScale = lerp(0.88, 1.06, easeInOutCubic(t / 1.15));

      // Phase 2 (0.85 - 1.2s): Glowing seam ignites between N and S
      const seamGrow = easeOutCubic((t - 0.8) / 0.42);
      const seamFade = 1 - easeOutCubic((t - 1.25) / 0.35);
      introSeam.style.opacity = String(clamp01(seamGrow * seamFade));
      introSeam.style.transform = `translateX(-50%) scaleY(${seamGrow})`;

      // Phase 3 (1.15 - 2.55s): N & S split the screen horizontally
      if (t >= 1.15) {
        introOverlay.classList.add('splitting');
      }
      if (t >= 1.55) {
        startHeroReveal();
      }

      const splitT = easeInOutCubic((t - 1.15) / 1.35);
      const slidePct = lerp(0, 104, splitT);
      const letterSplitScale = baseScale + splitT * 0.16;
      const letterFade = 1 - clamp01((t - 2.15) / 0.35);

      introLeft.style.transform = `translate3d(-${slidePct}%, 0, 0)`;
      introRight.style.transform = `translate3d(${slidePct}%, 0, 0)`;

      introN.style.opacity = String(clamp01(fadeIn * letterFade));
      introS.style.opacity = String(clamp01(fadeIn * letterFade));
      introN.style.transform = `scale(${letterSplitScale})`;
      introS.style.transform = `scale(${letterSplitScale})`;

      if (t >= 2.55) {
        finishIntro();
        return;
      }
      requestAnimationFrame(renderIntro);
    };

    introOverlay.addEventListener('click', finishIntro);
    requestAnimationFrame(renderIntro);
  } else {
    startHeroReveal();
  }

  // 2. Scroll progress bar, sticky header state, active nav link, and orb parallax
  const progressBar = document.querySelector('.scroll-progress');
  const header = document.querySelector('header');
  const sections = [...document.querySelectorAll('main section[id]')];
  const bgOrbs = document.querySelector('.bg-orbs');

  const updateScrollUI = () => {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
    progressBar.style.transform = `scaleX(${ratio})`;
    header.classList.toggle('scrolled', window.scrollY > 24);

    if (bgOrbs) {
      bgOrbs.style.transform = `translate3d(0, ${-window.scrollY * 0.08}px, 0)`;
    }

    const probeY = window.scrollY + 140;
    let activeId = sections[0]?.id || 'home';
    for (const sec of sections) {
      if (sec.offsetTop <= probeY) {
        activeId = sec.id;
      }
    }
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 10) {
      activeId = sections[sections.length - 1]?.id || activeId;
    }
    navAnchors.forEach((a) => {
      a.classList.toggle('active', a.getAttribute('href') === `#${activeId}`);
    });
  };

  let scrollTicking = false;
  window.addEventListener(
    'scroll',
    () => {
      if (!scrollTicking) {
        scrollTicking = true;
        requestAnimationFrame(() => {
          updateScrollUI();
          scrollTicking = false;
        });
      }
    },
    { passive: true }
  );
  updateScrollUI();

  // 3. Scroll-triggered section & staggered card reveals
  if ('IntersectionObserver' in window) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            sectionObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );

    document.querySelectorAll('main section:not(.hero)').forEach((section) => {
      section.classList.add('reveal');
      sectionObserver.observe(section);

      const cards = section.querySelectorAll('article');
      cards.forEach((card, idx) => {
        card.classList.add('reveal-card');
        card.style.setProperty('--stagger', `${idx * 90}ms`);
        sectionObserver.observe(card);
      });
    });
  }

  // 4. Interactive terminal replay on click
  const terminal = document.querySelector('.terminal');
  if (terminal) {
    terminal.addEventListener('click', () => {
      const codeLines = terminal.querySelectorAll('.code-line');
      codeLines.forEach((line) => {
        line.style.animation = 'none';
        void line.offsetWidth;
        line.style.animation = '';
      });
    });
  }

  // 5. Click ripple effect on buttons and cards
  document.querySelectorAll('.btn, article').forEach((el) => {
    el.addEventListener('pointerdown', (e) => {
      const rect = el.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height) * 0.7;
      const ripple = document.createElement('span');
      ripple.className = 'ripple-wave';
      ripple.style.width = `${size}px`;
      ripple.style.height = `${size}px`;
      ripple.style.left = `${e.clientX - rect.left - size / 2}px`;
      ripple.style.top = `${e.clientY - rect.top - size / 2}px`;
      el.appendChild(ripple);
      ripple.addEventListener('animationend', () => ripple.remove(), { once: true });
    });
  });

  // 6. Fine-pointer interactions: cursor glow aura, magnetic buttons, 3D card tilt
  if (matchMedia('(pointer: fine)').matches) {
    const cursorGlow = document.querySelector('#cursor-glow');
    let targetX = -999;
    let targetY = -999;
    let glowX = -999;
    let glowY = -999;

    window.addEventListener(
      'mousemove',
      (e) => {
        targetX = e.clientX - 210;
        targetY = e.clientY - 210;
      },
      { passive: true }
    );

    const animateGlow = () => {
      if (cursorGlow) {
        glowX += (targetX - glowX) * 0.14;
        glowY += (targetY - glowY) * 0.14;
        cursorGlow.style.transform = `translate3d(${glowX}px, ${glowY}px, 0)`;
      }
      requestAnimationFrame(animateGlow);
    };
    requestAnimationFrame(animateGlow);

    // Magnetic buttons
    document.querySelectorAll('.magnetic').forEach((btn) => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const dx = (e.clientX - rect.left - rect.width / 2) * 0.24;
        const dy = (e.clientY - rect.top - rect.height / 2) * 0.28;
        btn.style.transform = `translate(${dx}px, ${dy - 3}px)`;
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.transform = '';
      });
    });

    // Cursor spotlight & 3D tilt on cards and terminal
    document.querySelectorAll('article, .terminal').forEach((el) => {
      const isTerminal = el.classList.contains('terminal');

      el.addEventListener('mousemove', (e) => {
        const rect = el.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        el.style.setProperty('--mx', `${x}px`);
        el.style.setProperty('--my', `${y}px`);

        const rotateY = (x / rect.width - 0.5) * (isTerminal ? 8 : 7);
        const rotateX = (y / rect.height - 0.5) * (isTerminal ? -8 : -7);
        el.classList.add('tilted');
        if (isTerminal) {
          el.style.animationPlayState = 'paused';
          el.style.transform = `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px)`;
        } else {
          el.style.transform = `perspective(700px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-7px)`;
        }
      });

      el.addEventListener('mouseleave', () => {
        el.style.transform = '';
        if (isTerminal) {
          el.style.animationPlayState = 'running';
        }
      });
    });
  }

  // 7. Multi-hue floating particle constellation background
  const canvas = document.querySelector('#bg-canvas');
  const ctx = canvas?.getContext('2d');
  if (canvas && ctx) {
    let width = 0;
    let height = 0;
    let particles = [];
    let animId = null;
    const mouse = { x: -9999, y: -9999 };
    const palette = ['0, 245, 212', '255, 60, 172', '155, 93, 229', '112, 214, 255'];

    const initParticles = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.min(54, Math.max(20, Math.floor((width * height) / 25000)));
      particles = Array.from({ length: count }, (_, idx) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.38,
        vy: (Math.random() - 0.5) * 0.38,
        r: Math.random() * 1.8 + 0.9,
        rgb: palette[idx % palette.length]
      }));
    };

    const drawParticles = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.rgb}, 0.52)`;
        ctx.fill();

        for (let j = i + 1; j < particles.length; j += 1) {
          const q = particles[j];
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 135) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = `rgba(${p.rgb}, ${(1 - dist / 135) * 0.16})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }

        const mdx = p.x - mouse.x;
        const mdy = p.y - mouse.y;
        const mDist = Math.hypot(mdx, mdy);
        if (mDist < 165) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.strokeStyle = `rgba(0, 245, 212, ${(1 - mDist / 165) * 0.32})`;
          ctx.lineWidth = 1.1;
          ctx.stroke();
        }
      }

      animId = requestAnimationFrame(drawParticles);
    };

    window.addEventListener('resize', initParticles, { passive: true });
    window.addEventListener(
      'mousemove',
      (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
      },
      { passive: true }
    );
    window.addEventListener(
      'mouseleave',
      () => {
        mouse.x = -9999;
        mouse.y = -9999;
      },
      { passive: true }
    );

    document.addEventListener('visibilitychange', () => {
      if (document.hidden && animId) {
        cancelAnimationFrame(animId);
        animId = null;
      } else if (!document.hidden && !animId) {
        drawParticles();
      }
    });

    initParticles();
    drawParticles();
  }
}
