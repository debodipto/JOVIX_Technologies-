/* -------------------------------------------------------------------------- */
/* JOVIX TECHNOLOGIES - ADVANCED INTERACTIVE ENGINE                           */
/* -------------------------------------------------------------------------- */

document.addEventListener('DOMContentLoaded', () => {
  initMouseGlow();
  initBackgroundCanvas();
  initHeader();
  initThemeToggle();
  initCounters();
  initEstimator();
  initTechFilter();
});

/* -------------------------------------------------------------------------- */
/* 1. MOUSE CURSOR LIGHT FLARE SPOTLIGHT                                      */
/* -------------------------------------------------------------------------- */

function initMouseGlow() {
  const glow = document.getElementById('mouse-glow');
  if (!glow) return;

  window.addEventListener('mousemove', (e) => {
    glow.style.left = e.clientX + 'px';
    glow.style.top = e.clientY + 'px';
  });
}

/* -------------------------------------------------------------------------- */
/* 2. DYNAMIC PARTICLE NETWORK CANVAS BACKGROUND                              */
/* -------------------------------------------------------------------------- */

function initBackgroundCanvas() {
  const canvas = document.getElementById('canvas-bg');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let width = canvas.width = window.innerWidth;
  let height = canvas.height = window.innerHeight;

  window.addEventListener('resize', () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  });

  const particleCount = Math.floor(width < 768 ? 35 : 70);
  const particles = [];

  for (let i = 0; i < particleCount; i++) {
    particles.push({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.7,
      vy: (Math.random() - 0.5) * 0.7,
      radius: Math.random() * 2.2 + 1,
    });
  }

  function animate() {
    ctx.clearRect(0, 0, width, height);

    const isDark = document.documentElement.getAttribute('data-theme') !== 'light';
    const nodeColor = isDark ? 'rgba(0, 102, 255, ' : 'rgba(0, 82, 204, ';
    const lineColor = isDark ? 'rgba(0, 194, 255, ' : 'rgba(2, 132, 199, ';

    for (let i = 0; i < particles.length; i++) {
      let p = particles[i];
      p.x += p.vx;
      p.y += p.vy;

      if (p.x < 0 || p.x > width) p.vx *= -1;
      if (p.y < 0 || p.y > height) p.vy *= -1;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = nodeColor + '0.65)';
      ctx.fill();

      for (let j = i + 1; j < particles.length; j++) {
        let p2 = particles[j];
        let dx = p.x - p2.x;
        let dy = p.y - p2.y;
        let dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < 140) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.strokeStyle = lineColor + (1 - dist / 140) * 0.28 + ')';
          ctx.lineWidth = 0.85;
          ctx.stroke();
        }
      }
    }

    requestAnimationFrame(animate);
  }

  animate();
}

/* -------------------------------------------------------------------------- */
/* 3. HEADER SCROLL & MOBILE MENU                                             */
/* -------------------------------------------------------------------------- */

function initHeader() {
  const header = document.getElementById('header');
  const mobileBtn = document.getElementById('mobile-menu-btn');
  const navLinks = document.getElementById('nav-links');

  window.addEventListener('scroll', () => {
    if (window.scrollY > 40) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }

    highlightActiveNavLink();
  });

  if (mobileBtn && navLinks) {
    mobileBtn.addEventListener('click', () => {
      navLinks.classList.toggle('active');
      const icon = mobileBtn.querySelector('i');
      if (navLinks.classList.contains('active')) {
        icon.className = 'fa-solid fa-xmark';
      } else {
        icon.className = 'fa-solid fa-bars';
      }
    });

    document.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('active');
        if (mobileBtn.querySelector('i')) {
          mobileBtn.querySelector('i').className = 'fa-solid fa-bars';
        }
      });
    });
  }
}

function highlightActiveNavLink() {
  const sections = document.querySelectorAll('section[id]');
  const scrollY = window.pageYOffset;

  sections.forEach(current => {
    const sectionHeight = current.offsetHeight;
    const sectionTop = current.offsetTop - 130;
    const sectionId = current.getAttribute('id');
    const navLink = document.querySelector(`.nav-links a[href*=${sectionId}]`);

    if (navLink) {
      if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
        document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
        navLink.classList.add('active');
      }
    }
  });
}

/* -------------------------------------------------------------------------- */
/* 4. LIGHT / DARK THEME TOGGLER                                              */
/* -------------------------------------------------------------------------- */

function initThemeToggle() {
  const toggleBtn = document.getElementById('theme-toggle');
  const themeIcon = document.getElementById('theme-icon');
  
  const savedTheme = localStorage.getItem('jovix_theme') || 'dark';
  setTheme(savedTheme);

  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      const currentTheme = document.documentElement.getAttribute('data-theme');
      const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
      setTheme(newTheme);
    });
  }

  function setTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('jovix_theme', theme);

    if (themeIcon) {
      if (theme === 'light') {
        themeIcon.className = 'fa-solid fa-sun';
        toggleBtn.style.color = '#f59e0b';
      } else {
        themeIcon.className = 'fa-solid fa-moon';
        toggleBtn.style.color = 'var(--text-primary)';
      }
    }
  }
}

/* -------------------------------------------------------------------------- */
/* 5. STATS COUNTER ANIMATION                                                 */
/* -------------------------------------------------------------------------- */

function initCounters() {
  const counters = document.querySelectorAll('.counter');
  let animated = false;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !animated) {
        animated = true;
        counters.forEach(counter => {
          const target = parseFloat(counter.getAttribute('data-target'));
          const duration = 2000;
          const stepTime = 30;
          const steps = duration / stepTime;
          const increment = target / steps;
          let current = 0;

          const timer = setInterval(() => {
            current += increment;
            if (current >= target) {
              counter.innerText = target % 1 === 0 ? target + '+' : target + '%';
              clearInterval(timer);
            } else {
              counter.innerText = target % 1 === 0 ? Math.floor(current) + '+' : current.toFixed(1) + '%';
            }
          }, stepTime);
        });
      }
    });
  }, { threshold: 0.5 });

  const heroStats = document.querySelector('.hero-stats');
  if (heroStats) observer.observe(heroStats);
}

/* -------------------------------------------------------------------------- */
/* 6. ABOUT TAB PILLARS                                                       */
/* -------------------------------------------------------------------------- */

function switchAboutTab(tabId) {
  const btns = document.querySelectorAll('.about-tab-btn');
  const contents = document.querySelectorAll('.about-tab-content');

  btns.forEach(btn => btn.classList.remove('active'));
  contents.forEach(content => content.classList.remove('active'));

  event.currentTarget.classList.add('active');
  const targetContent = document.getElementById('tab-' + tabId);
  if (targetContent) targetContent.classList.add('active');
}

/* -------------------------------------------------------------------------- */
/* 7. INTERACTIVE PROJECT ESTIMATOR                                           */
/* -------------------------------------------------------------------------- */

let currentEstimation = {
  platform: 'Web Platform',
  costBase: 4000,
  timeBase: 4,
  features: ['Auth & SSO', 'Payments'],
  featureCost: 2000,
  featureTime: 2,
  sla: 'Standard Cloud',
  slaCost: 1000,
  slaTime: 1
};

function initEstimator() {
  const platformCards = document.querySelectorAll('#platform-options .option-card');
  const featureCards = document.querySelectorAll('#feature-options .option-card');
  const slaCards = document.querySelectorAll('#sla-options .option-card');

  platformCards.forEach(card => {
    card.addEventListener('click', () => {
      platformCards.forEach(c => c.classList.remove('selected'));
      card.classList.add('selected');
      currentEstimation.platform = card.querySelector('span').innerText;
      currentEstimation.costBase = parseInt(card.getAttribute('data-cost'));
      currentEstimation.timeBase = parseInt(card.getAttribute('data-time'));
      updateEstimatorUI();
    });
  });

  featureCards.forEach(card => {
    card.addEventListener('click', () => {
      card.classList.toggle('selected');
      recalculateFeatures();
      updateEstimatorUI();
    });
  });

  slaCards.forEach(card => {
    card.addEventListener('click', () => {
      slaCards.forEach(c => c.classList.remove('selected'));
      card.classList.add('selected');
      currentEstimation.sla = card.querySelector('span').innerText;
      currentEstimation.slaCost = parseInt(card.getAttribute('data-cost'));
      currentEstimation.slaTime = parseInt(card.getAttribute('data-time'));
      updateEstimatorUI();
    });
  });

  function recalculateFeatures() {
    const selectedFeatures = document.querySelectorAll('#feature-options .option-card.selected');
    currentEstimation.features = [];
    currentEstimation.featureCost = 0;
    currentEstimation.featureTime = 0;

    selectedFeatures.forEach(card => {
      currentEstimation.features.push(card.querySelector('span').innerText);
      currentEstimation.featureCost += parseInt(card.getAttribute('data-cost'));
      currentEstimation.featureTime += parseInt(card.getAttribute('data-time'));
    });
  }

  updateEstimatorUI();
}

function updateEstimatorUI() {
  const totalCost = currentEstimation.costBase + currentEstimation.featureCost + currentEstimation.slaCost;
  const totalWeeks = currentEstimation.timeBase + currentEstimation.featureTime + currentEstimation.slaTime;

  const minCost = Math.round(totalCost * 0.9 / 500) * 500;
  const maxCost = Math.round(totalCost * 1.25 / 500) * 500;

  document.getElementById('est-platform-name').innerText = currentEstimation.platform;
  document.getElementById('est-feature-count').innerText = currentEstimation.features.length + ' Selected';
  document.getElementById('est-sla-name').innerText = currentEstimation.sla;
  document.getElementById('est-timeframe').innerText = `${totalWeeks} - ${totalWeeks + 3} Weeks`;
  document.getElementById('est-price').innerText = `$${minCost.toLocaleString()} - $${maxCost.toLocaleString()}`;
}

function useEstimationInForm() {
  const projectTypeSelect = document.getElementById('project-type');
  const messageInput = document.getElementById('message');
  const contactSection = document.getElementById('contact');

  if (projectTypeSelect) {
    if (currentEstimation.platform.includes('Web')) projectTypeSelect.value = 'Custom Software Development';
    else if (currentEstimation.platform.includes('Mobile')) projectTypeSelect.value = 'Mobile Application';
    else if (currentEstimation.platform.includes('AI')) projectTypeSelect.value = 'AI & Machine Learning';
    else projectTypeSelect.value = 'Custom Software Development';
  }

  if (messageInput) {
    const costText = document.getElementById('est-price').innerText;
    const weeksText = document.getElementById('est-timeframe').innerText;
    const featuresList = currentEstimation.features.join(', ') || 'Core Platform Only';

    messageInput.value = `[Estimator Pre-fill]\nRequired Solution: ${currentEstimation.platform}\nIncluded Modules: ${featuresList}\nInfrastructure: ${currentEstimation.sla}\nEstimated Range: ${costText} (${weeksText})\n\nAdditional Notes: `;
  }

  if (contactSection) {
    contactSection.scrollIntoView({ behavior: 'smooth' });
  }
}

/* -------------------------------------------------------------------------- */
/* 8. TECH STACK FILTER                                                       */
/* -------------------------------------------------------------------------- */

function initTechFilter() {
  const tabs = document.querySelectorAll('.tech-tab');
  const items = document.querySelectorAll('.tech-item');

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      const cat = tab.getAttribute('data-category');

      items.forEach(item => {
        const itemCat = item.getAttribute('data-category');
        if (cat === 'all' || itemCat === cat) {
          item.style.display = 'block';
          item.style.opacity = '1';
          item.style.transform = 'scale(1)';
        } else {
          item.style.opacity = '0';
          item.style.transform = 'scale(0.8)';
          setTimeout(() => { item.style.display = 'none'; }, 200);
        }
      });
    });
  });
}

/* -------------------------------------------------------------------------- */
/* 9. FAQ ACCORDION TOGGLER                                                  */
/* -------------------------------------------------------------------------- */

function toggleFaq(headerElem) {
  const item = headerElem.parentElement;
  const isAlreadyActive = item.classList.contains('active');

  document.querySelectorAll('.faq-item').forEach(i => i.classList.remove('active'));

  if (!isAlreadyActive) {
    item.classList.add('active');
  }
}

/* -------------------------------------------------------------------------- */
/* 10. MODALS & UTILITY FUNCTIONS                                            */
/* -------------------------------------------------------------------------- */

function openServiceModal(title, description) {
  document.getElementById('modal-title').innerText = title;
  document.getElementById('modal-description').innerText = description;
  document.getElementById('info-modal').classList.add('active');
}

function openPortfolioModal(title, description) {
  document.getElementById('modal-title').innerText = title;
  document.getElementById('modal-description').innerText = description;
  document.getElementById('info-modal').classList.add('active');
}

function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) modal.classList.remove('active');
}

function copyEmailToClipboard() {
  navigator.clipboard.writeText('jovixtechnologies@gmail.com');
  openServiceModal('Email Copied!', 'The email address jovixtechnologies@gmail.com has been copied to your clipboard.');
}

function handleFormSubmit(event) {
  event.preventDefault();
  const name = document.getElementById('name').value;
  
  openServiceModal(
    'Consultation Request Received!',
    `Thank you ${name}. Senior technology advisors from JOViX Technologies will review your requirements and reach out via email within 24 business hours.`
  );

  document.getElementById('contact-form').reset();
}
