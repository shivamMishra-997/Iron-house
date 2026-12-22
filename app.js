// Put your WhatsApp number here: country code + number, digits only.
// Example: 91XXXXXXXXXX
const WHATSAPP = '9863242498';

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const root = document.documentElement;

const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

// Menu
const nav = $('nav');
const menu = $('#menu');

$$('nav a').forEach((link, index) => {
  link.style.setProperty('--i', index);
});

function setMenu(open) {
  nav?.classList.toggle('open', open);
  menu?.setAttribute('aria-expanded', String(open));
  if (menu) {
    menu.textContent = open ? 'Close' : 'Menu';
  }
}

menu?.addEventListener('click', () => {
  setMenu(!nav?.classList.contains('open'));
});

addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    setMenu(false);
  }
});

// Page transition
addEventListener('click', (event) => {
  const link = event.target.closest('a[href]');

  if (
    still ||
    !link ||
    event.button ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey ||
    link.target === '_blank'
  ) {
    return;
  }

  const url = new URL(link.href);
  const isInternalPage =
    url.protocol === location.protocol &&
    url.host === location.host &&
    url.pathname.endsWith('.html') &&
    url.pathname !== location.pathname;

  if (!isInternalPage) {
    return;
  }

  event.preventDefault();
  root.classList.add('leaving');
  setTimeout(() => {
    location.href = link.href;
  }, 450);
});

addEventListener('pageshow', () => {
  root.classList.remove('leaving');
  setMenu(false);
});

// Scroll progress
function updateProgress() {
  const scrollRange = Math.max(1, root.scrollHeight - innerHeight);
  $('header')?.style.setProperty('--p', String(scrollY / scrollRange));
}

addEventListener('scroll', updateProgress, { passive: true });
updateProgress();

// Reveal and count-up animations
if (!still) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries
        .filter((entry) => entry.isIntersecting)
        .forEach((entry, index) => {
          const element = entry.target;
          observer.unobserve(element);

          if (element.matches('.stats b')) {
            const match = element.textContent.match(/^(\d+)(.*)$/);
            if (!match) {
              return;
            }

            let startTime;

            requestAnimationFrame(function countUp(timestamp) {
              startTime ??= timestamp;
              const progress = Math.min(1, (timestamp - startTime) / 1200);
              const easedProgress = 1 - (1 - progress) ** 3;

              element.textContent =
                `${Math.round(Number(match[1]) * easedProgress)}${match[2]}`;

              if (progress < 1) {
                requestAnimationFrame(countUp);
              }
            });
          } else {
            setTimeout(() => element.classList.add('in'), index * 90);
          }
        });
    },
    { threshold: 0.15 },
  );

  $$('h2,figure,.coach,.text>div,.time li,details').forEach((element) => {
    element.classList.add('rv');
    observer.observe(element);
  });

  $$('.stats b').forEach((element) => observer.observe(element));

  // Card tilt toward the pointer
  if (fine) {
    $$('figure,.coach').forEach((card) => {
      card.onpointermove = (event) => {
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;

        card.style.transform =
          `perspective(700px) rotateX(${-y * 9}deg) rotateY(${x * 9}deg)`;
      };

      card.onpointerleave = () => {
        card.style.transform = '';
      };
    });
  }
}

// Headline weight effect
const headline = $('.lift');

if (headline && !still) {
  headline.setAttribute(
    'aria-label',
    headline.textContent.replace(/strength/, ' strength ').trim(),
  );

  let characterIndex = 0;

  [...headline.childNodes].forEach((node) => {
    if (node.nodeType !== Node.TEXT_NODE) {
      return;
    }

    const fragment = document.createDocumentFragment();

    for (const character of node.textContent) {
      const span = document.createElement('span');
      span.textContent = character;
      span.ariaHidden = 'true';
      span.style.setProperty('--i', characterIndex++);
      fragment.append(span);
    }

    node.replaceWith(fragment);
  });

  const headlineLetters = $$('.lift span');

  const updateWeight = (event) => {
    headlineLetters.forEach((letter) => {
      const rect = letter.getBoundingClientRect();
      const distance = Math.hypot(
        event.clientX - rect.x - rect.width / 2,
        event.clientY - rect.y - rect.height / 2,
      );

      letter.style.fontWeight =
        String(900 - Math.min(distance / 400, 1) * 650);
    });
  };

  $('.hero')?.addEventListener('pointermove', updateWeight);
  $('.hero')?.addEventListener('pointerleave', () => {
    headlineLetters.forEach((letter) => {
      letter.style.fontWeight = '900';
    });
  });

  headline.addEventListener('click', () => {
    headlineLetters.forEach((letter) => {
      letter.getAnimations().forEach((animation) => {
        animation.cancel();
        animation.play();
      });
    });
  });
}

// Video controls
const video = $('video');
const pauseButton = $('#pause');

if (video) {
  pauseButton?.addEventListener('click', () => {
    if (video.paused) {
      video.play();
    } else {
      video.pause();
    }
  });

  video.onpause = () => {
    if (pauseButton) {
      pauseButton.textContent = 'Play video';
    }
  };

  video.onplay = () => {
    if (pauseButton) {
      pauseButton.textContent = 'Pause video';
    }
  };

  if (still) {
    video.removeAttribute('autoplay');
    video.pause();
    if (pauseButton) {
      pauseButton.textContent = 'Play video';
    }
  }
}

// WhatsApp form
const form = $('#form');

if (form) {
  form.coach.value =
    new URLSearchParams(location.search).get('coach') || '';

  form.onsubmit = (event) => {
    event.preventDefault();

    const message = (
      `Hi Iron House, I am ${form.elements.name.value}. ` +
      `Goal: ${form.goal.value}. ` +
      `Coach: ${form.coach.value || 'any'}. ` +
      form.msg.value
    );

    const whatsappUrl =
      `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(message)}`;

    window.open(whatsappUrl, '_blank', 'noopener');

    const note = $('#note');
    if (note) {
      note.innerHTML =
        'If WhatsApp did not open, ' +
        `<a target="_blank" rel="noopener" href="${whatsappUrl}">` +
        'open it here</a>.';
    }
  };
}
