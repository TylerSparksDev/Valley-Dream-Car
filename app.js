/* ==========================================================================
   VALLEYDREAMCAR PUBLIC FRONTEND CONTROL (app.js)
   Renders pages dynamically from the central local database (VDC_DB).
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // Ensure database is available
  if (!window.VDC_DB) {
    console.error("VDC Database module not loaded.");
    return;
  }

  const DB = window.VDC_DB;

  // Session detection & Page Visit Tracking on load
  let isNewSession = false;
  if (sessionStorage.getItem('vdc_session_active') !== 'true') {
    isNewSession = true;
    sessionStorage.setItem('vdc_session_active', 'true');
  }
  DB.trackVisit('home', isNewSession);

  // ==========================================
  // 1. APPLY CUSTOM THEME COLORS
  // ==========================================
  const applyThemeColors = () => {
    const settings = DB.getSettings();
    if (settings && settings.colors) {
      const root = document.documentElement;
      const colors = settings.colors;
      if (colors.accentOrange) root.style.setProperty('--accent-orange', colors.accentOrange);
      if (colors.accentYellow) root.style.setProperty('--accent-yellow', colors.accentYellow);
      if (colors.accentCyan) root.style.setProperty('--accent-cyan', colors.accentCyan);
      if (colors.bgPrimary) root.style.setProperty('--bg-primary', colors.bgPrimary);
      if (colors.bgSecondary) root.style.setProperty('--bg-secondary', colors.bgSecondary);
    }
  };
  applyThemeColors();

  // ==========================================
  // 2. NAVIGATION & TAB ROUTING
  // ==========================================
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('main > section');

  const switchTab = (targetTabId) => {
    // Hide all sections
    sections.forEach(sec => sec.classList.remove('active'));
    
    // Deactivate all links
    navLinks.forEach(link => link.classList.remove('active'));

    // Handle scroll context
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // Show active sections
    if (targetTabId === 'home') {
      document.getElementById('hero').classList.add('active');
      document.getElementById('home-featured-section').classList.add('active');
      document.getElementById('join-crew-section').classList.add('active');
      
      // Update links
      document.querySelector('[data-tab="home"]').classList.add('active');
      DB.trackVisit('home', false); // repeat pageview
    } else {
      const activeSection = document.getElementById(targetTabId);
      if (activeSection) {
        activeSection.classList.add('active');
        DB.trackVisit(targetTabId, false); // repeat pageview
      }
      
      const activeLink = document.querySelector(`[data-tab="${targetTabId}"]`);
      if (activeLink) activeLink.classList.add('active');
    }

    // Close mobile menu if open
    const menuToggle = document.getElementById('menu-toggle-btn');
    const navMenu = document.getElementById('nav-menu');
    if (menuToggle && navMenu) {
      menuToggle.classList.remove('active');
      navMenu.classList.remove('open');
    }
  };

  // Nav link click events
  navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const tabId = link.getAttribute('data-tab');
      switchTab(tabId);
    });
  });

  // Mobile menu trigger
  const menuToggle = document.getElementById('menu-toggle-btn');
  const navMenu = document.getElementById('nav-menu');
  if (menuToggle && navMenu) {
    menuToggle.addEventListener('click', () => {
      menuToggle.classList.toggle('active');
      navMenu.classList.toggle('open');
    });
  }

  // Handle logo click to home
  const logoLink = document.getElementById('logo-link');
  if (logoLink) {
    logoLink.addEventListener('click', (e) => {
      e.preventDefault();
      switchTab('home');
    });
  }

  // Handle footer links navigation
  document.addEventListener('click', (e) => {
    const footerLink = e.target.closest('.footer-nav-link');
    if (footerLink) {
      e.preventDefault();
      const tabId = footerLink.getAttribute('data-tab');
      switchTab(tabId);
    }
  });

  // ==========================================
  // 3. TOAST NOTIFICATIONS SYSTEM
  // ==========================================
  const showToast = (message, isSuccess = true) => {
    const existing = document.querySelector('.toast-notice');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.className = 'toast-notice';
    if (!isSuccess) {
      toast.style.borderColor = '#ff3e3e';
      toast.style.boxShadow = '0 0 15px rgba(255, 62, 62, 0.4)';
    }

    const svgIcon = isSuccess 
      ? `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>`
      : `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>`;

    toast.innerHTML = `${svgIcon} <span>${message}</span>`;
    document.body.appendChild(toast);
    
    setTimeout(() => toast.classList.add('show'), 50);
    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 400);
    }, 3000);
  };

  // ==========================================
  // 4. HEADER BANNER & SETTINGS
  // ==========================================
  const renderGeneralSettings = () => {
    const settings = DB.getSettings();
    if (!settings) return;

    // Header Announcement Banner
    const bannerContainer = document.getElementById('announcement-banner-container');
    if (bannerContainer) {
      if (settings.banner && settings.banner.enabled) {
        bannerContainer.style.display = 'block';
        bannerContainer.querySelector('.banner-text').innerHTML = settings.banner.text;
      } else {
        bannerContainer.style.display = 'none';
      }
    }

    // Branding / Logo text
    const logoTitle = document.getElementById('header-logo-text');
    if (logoTitle && settings.branding) {
      logoTitle.innerText = settings.branding.logoText || "ValleyDreamCar";
    }

    // Mission Statement
    const missionParagraphs = document.querySelectorAll('.mission-statement-text');
    if (missionParagraphs.length > 0 && settings.missionStatement) {
      missionParagraphs.forEach(p => p.innerText = settings.missionStatement);
    }

    // Discord links
    const discordButtons = document.querySelectorAll('.discord-link-btn');
    if (discordButtons.length > 0 && settings.contactInfo.discordInvite) {
      discordButtons.forEach(btn => btn.setAttribute('href', settings.contactInfo.discordInvite));
    }

    // Contact info in Footer
    const footerEmail = document.getElementById('footer-email-link');
    if (footerEmail && settings.contactInfo.email) {
      footerEmail.href = `mailto:${settings.contactInfo.email}`;
      footerEmail.innerText = settings.contactInfo.email;
    }
  };
  renderGeneralSettings();

  // ==========================================
  // 5. HERO IMAGES CAROUSEL & COUNTDOWN
  // ==========================================
  const renderHeroCarousel = () => {
    const settings = DB.getSettings();
    const heroSec = document.getElementById('hero');
    if (!settings || !heroSec) return;

    const heroImages = settings.hero.images || [];
    if (heroImages.length === 0) return;

    // Apply first hero background image
    let currentIdx = 0;
    heroSec.style.backgroundImage = `url(${heroImages[currentIdx]})`;

    // Overwrite titles dynamically
    const heroTitle = heroSec.querySelector('.hero-title');
    const heroSubtitle = heroSec.querySelector('.hero-subtitle');
    if (heroTitle && settings.hero.titleText) heroTitle.innerHTML = settings.hero.titleText.replace("DREAMCAR", '<span class="text-glow-yellow">DREAMCAR</span>');
    if (heroSubtitle && settings.hero.subtitleText) heroSubtitle.innerText = settings.hero.subtitleText;

    // Rotating backgrounds every 6 seconds
    if (heroImages.length > 1) {
      setInterval(() => {
        currentIdx = (currentIdx + 1) % heroImages.length;
        // Fade transition effect (simulate with opacity overlay switch)
        const overlay = document.querySelector('.hero-background-overlay');
        if (overlay) {
          overlay.style.opacity = '1';
          setTimeout(() => {
            heroSec.style.backgroundImage = `url(${heroImages[currentIdx]})`;
            overlay.style.opacity = '0.4';
          }, 300);
        } else {
          heroSec.style.backgroundImage = `url(${heroImages[currentIdx]})`;
        }
      }, 6000);
    }
  };
  renderHeroCarousel();

  // Next Major Event Countdown
  const initCountdown = () => {
    const settings = DB.getSettings();
    const timerContainer = document.getElementById('event-countdown-container');
    if (!settings || !timerContainer) return;

    const cData = settings.countdown;
    if (!cData || !cData.enabled) {
      timerContainer.style.display = 'none';
      return;
    }

    timerContainer.style.display = 'block';
    const countdownLabel = document.getElementById('countdown-event-label');
    if (countdownLabel) countdownLabel.innerText = cData.label;

    const daysVal = document.getElementById('countdown-days');
    const hoursVal = document.getElementById('countdown-hours');
    const minutesVal = document.getElementById('countdown-minutes');
    const secondsVal = document.getElementById('countdown-seconds');

    const updateTimer = () => {
      const targetTime = new Date(cData.targetDate).getTime();
      const now = new Date().getTime();
      const diff = targetTime - now;

      if (diff <= 0) {
        timerContainer.innerHTML = `<div class="countdown-completed-banner font-heading">🔥 ${cData.label} is LIVE now! See you there.</div>`;
        return;
      }

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      if (daysVal) daysVal.innerText = String(days).padStart(2, '0');
      if (hoursVal) hoursVal.innerText = String(hours).padStart(2, '0');
      if (minutesVal) minutesVal.innerText = String(minutes).padStart(2, '0');
      if (secondsVal) secondsVal.innerText = String(seconds).padStart(2, '0');
    };

    updateTimer();
    setInterval(updateTimer, 1000);
  };
  initCountdown();

  // ==========================================
  // 6. HOMEPAGE PREVIEW SECTIONS
  // ==========================================
  const renderHomepagePreviews = () => {
    // 1. Featured Member Ride Preview
    const featuredCarContainer = document.getElementById('featured-car-spotlight-container');
    if (featuredCarContainer) {
      const cars = DB.getGarageCars(true);
      const featuredCar = cars.find(c => c.featured) || cars[0];

      if (featuredCar) {
        featuredCarContainer.innerHTML = `
          <div class="featured-build-card">
            <div class="featured-build-image">
              <img src="${featuredCar.image}" alt="${featuredCar.make} ${featuredCar.model}" loading="lazy">
              <div class="build-award-badge font-accent">🏆 Featured Build: ${featuredCar.nickname || 'Member Ride'}</div>
            </div>
            <div class="featured-build-details">
              <span class="build-cat-tag font-heading">${featuredCar.category}</span>
              <h3 class="build-name">${featuredCar.year} ${featuredCar.make} ${featuredCar.model}</h3>
              <span class="build-owner-tag">Owner: @${featuredCar.instagram}</span>
              <p class="build-summary">${featuredCar.buildDescription}</p>
              
              <div class="build-highlight-specs">
                <strong>Key Modifications:</strong>
                <ul>
                  ${featuredCar.mods.slice(0, 3).map(m => `<li>${m}</li>`).join('')}
                </ul>
              </div>
              <button class="btn btn-secondary view-build-details-trigger" data-car-id="${featuredCar.id}">Full Spec Sheet</button>
            </div>
          </div>
        `;
      }
    }

    // 2. Latest Announcement Preview
    const homeAnnouncementContainer = document.getElementById('home-latest-announcement-container');
    if (homeAnnouncementContainer) {
      const anns = DB.getAnnouncements(false);
      const latestAnn = anns.find(a => a.pinned) || anns[0];

      if (latestAnn) {
        homeAnnouncementContainer.innerHTML = `
          <div class="announcement-preview-card">
            <span class="announcement-type-badge ${latestAnn.type.toLowerCase()}">${latestAnn.type}</span>
            <span class="announcement-preview-date">${latestAnn.date}</span>
            <h3 class="announcement-preview-title">${latestAnn.title}</h3>
            <p class="announcement-preview-excerpt">${latestAnn.content.substring(0, 160)}...</p>
            <button class="btn btn-card read-announcement-trigger" data-ann-id="${latestAnn.id}">Read Announcement</button>
          </div>
        `;
      } else {
        homeAnnouncementContainer.innerHTML = `<p style="color: var(--text-secondary)">Check back soon for club updates!</p>`;
      }
    }

    // 3. Sponsors Logos Banner
    const sponsorsLogoContainer = document.getElementById('sponsors-carousel-container');
    if (sponsorsLogoContainer) {
      const sponsors = DB.getSponsors();
      sponsorsLogoContainer.innerHTML = sponsors.map(spn => `
        <div class="sponsor-logo-card" data-spn-id="${spn.id}">
          <img src="${spn.logo}" alt="${spn.name}" class="sponsor-logo-img">
          <span class="sponsor-logo-name font-heading">${spn.name}</span>
        </div>
      `).join('');
    }

    // 4. Quick Stats
    const totalEventsVal = document.getElementById('stat-events-count');
    if (totalEventsVal) {
      // Dynamic counter of actual events inputted into the calendar (both active and archived)
      totalEventsVal.innerText = DB.getEvents(true).length;
    }
  };
  renderHomepagePreviews();

  // ==========================================
  // 7. EVENTS TAB (CALENDAR & LIST VIEW)
  // ==========================================
  const eventsGridContainer = document.getElementById('events-grid-container');
  let selectedCategoryFilter = 'all';

  const renderEventList = () => {
    if (!eventsGridContainer) return;
    eventsGridContainer.innerHTML = '';

    const events = DB.getEvents(true); // Get all events
    const nowStr = new Date().toISOString().split('T')[0];

    // Archive past events automatically
    events.forEach(evt => {
      if (evt.date < nowStr && !evt.archived) {
        DB.updateEvent(evt.id, { archived: true });
      }
    });

    const activeEvents = events.filter(evt => !evt.archived);
    const filtered = activeEvents.filter(evt => selectedCategoryFilter === 'all' || evt.category === selectedCategoryFilter);

    if (filtered.length === 0) {
      eventsGridContainer.innerHTML = `
        <div class="panel-empty-state" style="grid-column: 1 / -1; width: 100%;">
          <p class="panel-empty-text">No active ${selectedCategoryFilter !== 'all' ? selectedCategoryFilter + 's' : 'events'} currently scheduled. Check back soon!</p>
        </div>
      `;
      return;
    }

    filtered.forEach(evt => {
      // Date Parsing
      const dateParts = evt.date.split('-');
      const dateObj = new Date(dateParts[0], dateParts[1] - 1, dateParts[2]);
      const day = dateObj.getDate();
      const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const month = monthNames[dateObj.getMonth()];

      const card = document.createElement('div');
      card.className = 'event-card fade-in-up';
      card.innerHTML = `
        <div class="event-image-wrapper">
          <img src="${evt.flyer || 'images/logo.png'}" alt="${evt.title}" class="event-flyer-img" loading="lazy">
          <div class="event-date-badge">
            <span class="day">${day}</span>
            <span class="month">${month}</span>
          </div>
          <div class="event-card-overlay"></div>
          <div class="event-category-tag">${evt.category}</div>
        </div>
        <div class="event-info">
          <h3 class="event-name">${evt.title}</h3>
          <p class="event-location">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="mini-icon"><path d="M12 2a8 8 0 0 0-8 8c0 5.25 8 12 8 12s8-6.75 8-12a8 8 0 0 0-8-8z"></path><circle cx="12" cy="10" r="3"></circle></svg>
            <a href="${evt.mapsLink}" target="_blank" rel="noopener">${evt.location}</a>
          </p>
          <p class="event-time">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="mini-icon"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
            ${evt.time}
          </p>
          <p class="event-charity">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="mini-icon"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>
            Supports: ${evt.charitySupported || "VDC Charity Fund"}
          </p>
          <p class="event-desc">${evt.description}</p>
          <div class="event-roll-in"><strong>Roll-in:</strong> ${evt.rollInTime || "N/A"}</div>
          
          ${evt.registrationEnabled 
            ? `<button class="btn btn-card rsvp-trigger-btn" data-event-id="${evt.id}">RSVP Free Parking</button>` 
            : `<button class="btn btn-card btn-disabled" disabled>Spectators Welcome</button>`
          }
        </div>
      `;
      eventsGridContainer.appendChild(card);
    });
  };

  // Calendar Engine
  let calMonthDate = new Date();
  const renderCalendarWidget = () => {
    const monthLabel = document.getElementById('calendar-month-year-label');
    const daysGrid = document.getElementById('calendar-days-grid-container');
    if (!monthLabel || !daysGrid) return;

    daysGrid.innerHTML = '';
    const year = calMonthDate.getFullYear();
    const month = calMonthDate.getMonth();
    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    monthLabel.innerText = `${monthNames[month]} ${year}`;

    const firstDay = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();
    const prevMonthTotal = new Date(year, month, 0).getDate();

    const formatDateStr = (y, m, d) => {
      return `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    };

    // 1. Previous month padded days
    for (let i = firstDay - 1; i >= 0; i--) {
      const cell = document.createElement('div');
      cell.className = 'calendar-day-cell adjacent-month';
      cell.innerHTML = `<span class="calendar-day-num">${prevMonthTotal - i}</span>`;
      daysGrid.appendChild(cell);
    }

    const todayStr = formatDateStr(new Date().getFullYear(), new Date().getMonth(), new Date().getDate());
    const activeEvents = DB.getEvents().filter(e => !e.archived);

    // 2. Current Month days
    for (let d = 1; d <= totalDays; d++) {
      const cellDateStr = formatDateStr(year, month, d);
      const cell = document.createElement('div');
      cell.className = 'calendar-day-cell current-month';
      cell.setAttribute('data-date', cellDateStr);

      if (cellDateStr === todayStr) cell.classList.add('today');

      cell.innerHTML = `<span class="calendar-day-num">${d}</span>`;

      // Highlight events matching this date
      const dayEvents = activeEvents.filter(e => e.date === cellDateStr);
      if (dayEvents.length > 0) {
        const indicators = document.createElement('div');
        indicators.className = 'calendar-event-indicators';
        dayEvents.forEach(evt => {
          const dot = document.createElement('span');
          dot.className = `calendar-event-dot ${evt.category}`;
          indicators.appendChild(dot);
        });
        cell.appendChild(indicators);
      }

      cell.addEventListener('click', () => {
        document.querySelectorAll('.calendar-day-cell.selected').forEach(c => c.classList.remove('selected'));
        cell.classList.add('selected');
        renderCalendarDetails(cellDateStr);
      });

      daysGrid.appendChild(cell);
    }

    // 3. Next month padded days
    const totalCells = firstDay + totalDays;
    const remaining = 42 - totalCells;
    for (let i = 1; i <= remaining; i++) {
      const cell = document.createElement('div');
      cell.className = 'calendar-day-cell adjacent-month';
      cell.innerHTML = `<span class="calendar-day-num">${i}</span>`;
      daysGrid.appendChild(cell);
    }
  };

  const renderCalendarDetails = (dateStr) => {
    const label = document.getElementById('calendar-selected-date-label');
    const list = document.getElementById('calendar-panel-events-list');
    if (!label || !list) return;

    const dateParts = dateStr.split('-');
    const dateObj = new Date(dateParts[0], dateParts[1] - 1, dateParts[2]);
    label.innerText = dateObj.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

    const dayEvents = DB.getEvents().filter(e => e.date === dateStr && !e.archived);
    list.innerHTML = '';

    if (dayEvents.length === 0) {
      list.innerHTML = `
        <div class="panel-empty-state">
          <p class="panel-empty-text">No meets scheduled for this date. Cruising solo tonight?</p>
        </div>
      `;
      return;
    }

    dayEvents.forEach(evt => {
      const item = document.createElement('div');
      item.className = `mini-event-item ${evt.category}-type`;
      item.innerHTML = `
        <h4 class="mini-event-name">${evt.title}</h4>
        <div class="mini-event-meta">
          <span><strong>Time:</strong> ${evt.time}</span>
          <span><strong>Location:</strong> ${evt.location}</span>
        </div>
        <p class="mini-event-desc">${evt.description}</p>
        ${evt.registrationEnabled 
          ? `<button class="btn btn-card rsvp-trigger-btn" data-event-id="${evt.id}" style="margin-top: 10px; font-size: 0.75rem; padding: 6px 12px; width: auto;">RSVP Parking Spot</button>` 
          : `<button class="btn btn-card btn-disabled" disabled style="margin-top: 10px; font-size: 0.75rem; padding: 6px 12px; width: auto;">Spectators Welcome</button>`
        }
      `;
      list.appendChild(item);
    });
  };

  // Event category toggles
  const categoryFilters = document.querySelectorAll('#event-filters .filter-btn');
  categoryFilters.forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelector('#event-filters .filter-btn.active').classList.remove('active');
      btn.classList.add('active');
      selectedCategoryFilter = btn.getAttribute('data-filter');
      renderEventList();
    });
  });

  // Calendar View Toggles
  const viewToggles = document.querySelectorAll('#event-view-modes .filter-btn');
  const cardLayout = document.getElementById('events-grid-container');
  const calendarLayout = document.getElementById('events-calendar-container');
  const catFilterBox = document.getElementById('event-filters');

  viewToggles.forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelector('#event-view-modes .filter-btn.active').classList.remove('active');
      btn.classList.add('active');
      const view = btn.getAttribute('data-view');

      if (view === 'card') {
        cardLayout.style.display = 'grid';
        calendarLayout.style.display = 'none';
        catFilterBox.style.opacity = '1';
        catFilterBox.style.pointerEvents = 'auto';
        renderEventList();
      } else {
        cardLayout.style.display = 'none';
        calendarLayout.style.display = 'grid';
        catFilterBox.style.opacity = '0.3';
        catFilterBox.style.pointerEvents = 'none';
        renderCalendarWidget();
        
        // Auto select today
        const pad = num => String(num).padStart(2, '0');
        const todayStr = `${new Date().getFullYear()}-${pad(new Date().getMonth() + 1)}-${pad(new Date().getDate())}`;
        renderCalendarDetails(todayStr);
      }
    });
  });

  // Calendar navigation
  const prevMonthBtn = document.getElementById('calendar-prev-month-btn');
  const nextMonthBtn = document.getElementById('calendar-next-month-btn');
  if (prevMonthBtn) {
    prevMonthBtn.addEventListener('click', () => {
      calMonthDate.setMonth(calMonthDate.getMonth() - 1);
      renderCalendarWidget();
    });
  }
  if (nextMonthBtn) {
    nextMonthBtn.addEventListener('click', () => {
      calMonthDate.setMonth(calMonthDate.getMonth() + 1);
      renderCalendarWidget();
    });
  }

  // Load initial active views
  renderEventList();

  // ==========================================
  // 8. COMMUNITY GARAGE TAB (SEARCH & SUBMIT)
  // ==========================================
  const carsGridContainer = document.getElementById('cars-grid-container');
  let selectedStyleFilter = 'all';

  const renderGarageCars = () => {
    if (!carsGridContainer) return;
    carsGridContainer.innerHTML = '';

    const approvedCars = DB.getGarageCars(true);
    const searchVal = (document.getElementById('garage-search-input')?.value || '').toLowerCase().trim();

    const filtered = approvedCars.filter(car => {
      // Style Category Filter
      if (selectedStyleFilter !== 'all' && car.category !== selectedStyleFilter) return false;

      // Text Search: Make, Model, Year, Owner Name, Nickname, Color
      if (searchVal) {
        const matchesText = 
          car.make.toLowerCase().includes(searchVal) ||
          car.model.toLowerCase().includes(searchVal) ||
          car.year.toString().includes(searchVal) ||
          car.ownerName.toLowerCase().includes(searchVal) ||
          (car.nickname && car.nickname.toLowerCase().includes(searchVal)) ||
          (car.color && car.color.toLowerCase().includes(searchVal));

        if (!matchesText) return false;
      }
      return true;
    });

    if (filtered.length === 0) {
      carsGridContainer.innerHTML = `
        <div class="panel-empty-state" style="grid-column: 1 / -1; width: 100%;">
          <p class="panel-empty-text">No matching vehicles found. Submit your ride to join the garage!</p>
        </div>
      `;
      return;
    }

    filtered.forEach(car => {
      const card = document.createElement('div');
      card.className = 'car-card fade-in-up';
      card.setAttribute('data-id', car.id);
      card.innerHTML = `
        <div class="car-image-wrapper">
          <img src="${car.image}" alt="${car.year} ${car.make} ${car.model}" class="car-image" loading="lazy">
          <div class="car-card-overlay">
            <span class="view-build-btn">View Build Specs</span>
          </div>
          <div class="car-category-tag font-accent">${car.category}</div>
          <div class="car-status-tag ${car.status.toLowerCase().replace(' ', '-')}">${car.status}</div>
        </div>
        <div class="car-info">
          <div class="car-meta">
            <span class="car-owner">Owner: @${car.instagram || car.ownerName}</span>
          </div>
          <h3 class="car-name">${car.year} ${car.make} ${car.model}</h3>
          ${car.nickname ? `<span class="car-nickname">"${car.nickname}"</span>` : ''}
        </div>
      `;

      card.addEventListener('click', () => {
        openCarDetailModal(car.id);
      });

      carsGridContainer.appendChild(card);
    });
  };

  // Search input listeners
  const garageSearch = document.getElementById('garage-search-input');
  if (garageSearch) {
    garageSearch.addEventListener('input', renderGarageCars);
  }

  // Style buttons
  const styleFilters = document.querySelectorAll('#car-filters .filter-btn');
  styleFilters.forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelector('#car-filters .filter-btn.active').classList.remove('active');
      btn.classList.add('active');
      selectedStyleFilter = btn.getAttribute('data-filter');
      renderGarageCars();
    });
  });

  // Modal spec triggers (for dynamically rendered search grid and spotlight card)
  const carModalOverlay = document.getElementById('car-modal-overlay');
  const carModalCloseBtn = document.getElementById('car-modal-close-btn');

  const openCarDetailModal = (carId) => {
    const car = DB.getCarById(carId);
    if (!car) return;

    // Track favorite view count
    DB.trackVehicleView(carId);

    const mImg = document.getElementById('modal-car-image');
    const mCat = document.getElementById('modal-car-category-tag');
    const mTitle = document.getElementById('modal-car-title-val');
    const mOwner = document.getElementById('modal-car-owner-val');
    const mDesc = document.getElementById('modal-car-desc');
    const mStatus = document.getElementById('modal-car-status-val');
    const mInstagram = document.getElementById('modal-car-instagram-link');
    const mAwards = document.getElementById('modal-car-awards-val');
    const mModsList = document.getElementById('modal-car-mods-ul');
    const mGallery = document.getElementById('modal-car-gallery-grid');

    if (mImg) mImg.src = car.image;
    if (mCat) mCat.innerText = car.category;
    if (mTitle) mTitle.innerText = `${car.year} ${car.make} ${car.model} ${car.nickname ? `"${car.nickname}"` : ''}`;
    if (mOwner) mOwner.innerText = `Owner: ${car.ownerName}`;
    if (mDesc) mDesc.innerText = car.buildDescription;
    if (mStatus) mStatus.className = `car-status-tag ${car.status.toLowerCase().replace(' ', '-')}`;
    if (mStatus) mStatus.innerText = car.status;
    
    if (mInstagram) {
      mInstagram.href = `https://instagram.com/${car.instagram}`;
      mInstagram.innerText = `@${car.instagram}`;
    }

    if (mAwards) {
      if (car.awards) {
        document.getElementById('modal-awards-section').style.display = 'block';
        mAwards.innerText = car.awards;
      } else {
        document.getElementById('modal-awards-section').style.display = 'none';
      }
    }

    if (mModsList) {
      mModsList.innerHTML = car.mods.map(mod => `<li>${mod}</li>`).join('');
    }

    // Mini Gallery in specifications modal
    if (mGallery) {
      const photos = car.gallery || [];
      if (photos.length > 0) {
        mGallery.style.display = 'grid';
        mGallery.innerHTML = photos.map(ph => `
          <div class="mini-gallery-thumb">
            <img src="${ph}" alt="Build detail" class="mini-gallery-img">
          </div>
        `).join('');
      } else {
        mGallery.style.display = 'none';
      }
    }

    if (carModalOverlay) carModalOverlay.classList.add('open');
  };

  if (carModalCloseBtn) {
    carModalCloseBtn.addEventListener('click', () => carModalOverlay.classList.remove('open'));
  }
  if (carModalOverlay) {
    carModalOverlay.addEventListener('click', (e) => {
      if (e.target === carModalOverlay) carModalOverlay.classList.remove('open');
    });
  }

  // Handle click on the Home Spotlight card specs
  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('.view-build-details-trigger');
    if (trigger) {
      const carId = trigger.getAttribute('data-car-id');
      openCarDetailModal(carId);
    }
  });

  // Submission Form for Members
  const submitRideForm = document.getElementById('garage-submit-ride-form');
  const userRidePhotoInput = document.getElementById('submit-ride-photo');
  let ridePhotoBase64 = "images/logo.png"; // Fallback placeholder

  if (userRidePhotoInput) {
    userRidePhotoInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
          // Simple image compression using canvas
          const img = new Image();
          img.onload = () => {
            const canvas = document.createElement('canvas');
            const MAX_WIDTH = 800;
            let width = img.width;
            let height = img.height;
            if (width <= 0 || height <= 0) return;
            if (width > MAX_WIDTH) {
              height *= MAX_WIDTH / width;
              width = MAX_WIDTH;
            }
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, width, height);
            ridePhotoBase64 = canvas.toDataURL('image/jpeg', 0.65);
          };
          img.src = event.target.result;
        };
        reader.readAsDataURL(file);
      }
    });
  }

  if (submitRideForm) {
    submitRideForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const owner = document.getElementById('submit-owner-name').value.trim();
      const ig = document.getElementById('submit-instagram').value.trim().replace('@', '');
      const year = parseInt(document.getElementById('submit-year').value);
      const make = document.getElementById('submit-make').value.trim();
      const model = document.getElementById('submit-model').value.trim();
      const nickname = document.getElementById('submit-nickname').value.trim();
      const status = document.getElementById('submit-status').value;
      const category = document.getElementById('submit-category').value;
      const description = document.getElementById('submit-desc').value.trim();
      const rawMods = document.getElementById('submit-mods').value.split('\n').map(m => m.trim()).filter(Boolean);

      const newCar = {
        ownerName: owner,
        nickname: nickname,
        year: year,
        make: make,
        model: model,
        instagram: ig,
        buildDescription: description,
        mods: rawMods,
        awards: "",
        status: status,
        image: ridePhotoBase64,
        gallery: [ridePhotoBase64],
        approved: false, // Moderated - Pending approval in dashboard
        featured: false,
        category: category
      };

      DB.addCar(newCar);
      submitRideForm.reset();
      ridePhotoBase64 = "images/logo.png"; // Reset
      showToast("🚗 Build application submitted! Awaiting administrator approval.");
    });
  }

  renderGarageCars();

  // ==========================================
  // 9. ANNOUNCEMENTS TAB (NEWS FEED)
  // ==========================================
  const newsFeedContainer = document.getElementById('announcements-feed-container');

  const renderAnnouncements = () => {
    if (!newsFeedContainer) return;
    newsFeedContainer.innerHTML = '';

    const list = DB.getAnnouncements(false); // Only unarchived
    if (list.length === 0) {
      newsFeedContainer.innerHTML = `<p style="color: var(--text-secondary)">No announcements posted yet. Check back soon!</p>`;
      return;
    }

    // Pinned ones first
    const sorted = [...list].sort((a, b) => {
      if (a.pinned && !b.pinned) return -1;
      if (!a.pinned && b.pinned) return 1;
      return new Date(b.date) - new Date(a.date);
    });

    sorted.forEach(ann => {
      const card = document.createElement('article');
      card.className = `announcement-feed-card ${ann.pinned ? 'pinned-ann' : ''}`;
      card.innerHTML = `
        ${ann.pinned ? `<div class="announcement-pin-label">📌 PINNED POST</div>` : ''}
        <div class="ann-meta-row">
          <span class="announcement-type-badge ${ann.type.toLowerCase()}">${ann.type}</span>
          <span class="ann-date-stamp">${ann.date}</span>
        </div>
        <h3 class="ann-title">${ann.title}</h3>
        <p class="ann-content-excerpt">${ann.content.substring(0, 200)}${ann.content.length > 200 ? '...' : ''}</p>
        <button class="btn btn-card read-announcement-trigger" data-ann-id="${ann.id}">Read Full Post</button>
      `;
      newsFeedContainer.appendChild(card);
    });
  };

  // Open Full Announcement Modal
  const annModalOverlay = document.getElementById('announcement-modal-overlay');
  const annModalCloseBtn = document.getElementById('announcement-modal-close-btn');

  const openAnnouncementModal = (annId) => {
    const ann = DB.getAnnouncements(true).find(a => a.id === annId);
    if (!ann) return;

    const mType = document.getElementById('modal-ann-type');
    const mDate = document.getElementById('modal-ann-date');
    const mTitle = document.getElementById('modal-ann-title');
    const mBody = document.getElementById('modal-ann-body');

    if (mType) {
      mType.innerText = ann.type;
      mType.className = `announcement-type-badge ${ann.type.toLowerCase()}`;
    }
    if (mDate) mDate.innerText = ann.date;
    if (mTitle) mTitle.innerText = ann.title;
    if (mBody) mBody.innerText = ann.content;

    if (annModalOverlay) annModalOverlay.classList.add('open');
  };

  // Event Delegation for announcement modal triggers (since they are generated dynamically across different tabs)
  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('.read-announcement-trigger');
    if (trigger) {
      const annId = trigger.getAttribute('data-ann-id');
      openAnnouncementModal(annId);
    }
  });

  if (annModalCloseBtn) {
    annModalCloseBtn.addEventListener('click', () => annModalOverlay.classList.remove('open'));
  }
  if (annModalOverlay) {
    annModalOverlay.addEventListener('click', (e) => {
      if (e.target === annModalOverlay) annModalOverlay.classList.remove('open');
    });
  }

  renderAnnouncements();

  // ==========================================
  // 10. GALLERY TAB (LIGHTBOX VIEWER)
  // ==========================================
  const galleryGridContainer = document.getElementById('gallery-grid-container');
  let selectedGalleryTag = 'all';

  const renderGallery = () => {
    if (!galleryGridContainer) return;
    galleryGridContainer.innerHTML = '';

    const photos = DB.getGalleryPhotos();
    if (photos.length === 0) {
      galleryGridContainer.innerHTML = `<p style="color: var(--text-secondary)">No photos added to the community gallery yet. Check back soon!</p>`;
      return;
    }

    // Render Event Tags Filter buttons dynamically
    const galleryTagsContainer = document.getElementById('gallery-tags-filter-bar');
    if (galleryTagsContainer) {
      const tags = ['all', ...new Set(photos.map(p => p.tagEvent).filter(Boolean))];
      galleryTagsContainer.innerHTML = tags.map(tag => `
        <button class="filter-btn ${selectedGalleryTag === tag ? 'active' : ''}" data-tag="${tag}">
          ${tag}
        </button>
      `).join('');
    }

    const filtered = photos.filter(p => selectedGalleryTag === 'all' || p.tagEvent === selectedGalleryTag);

    filtered.forEach((photo, idx) => {
      const card = document.createElement('div');
      card.className = 'gallery-photo-card fade-in-up';
      card.innerHTML = `
        <div class="gallery-photo-wrapper">
          <img src="${photo.image}" alt="${photo.caption}" class="gallery-img" loading="lazy">
          <div class="gallery-photo-overlay">
            <span class="gallery-open-lightbox-btn" data-index="${idx}">View Photo</span>
          </div>
        </div>
        <div class="gallery-photo-caption">
          <p class="photo-caption-text">${photo.caption || 'Valley Dream Car Meet'}</p>
          <span class="photo-tag-badge">${photo.tagEvent || 'Community'}</span>
        </div>
      `;
      galleryGridContainer.appendChild(card);
    });
  };

  // Filter click binding
  document.addEventListener('click', (e) => {
    const filterBtn = e.target.closest('#gallery-tags-filter-bar .filter-btn');
    if (filterBtn) {
      document.querySelectorAll('#gallery-tags-filter-bar .filter-btn').forEach(b => b.classList.remove('active'));
      filterBtn.classList.add('active');
      selectedGalleryTag = filterBtn.getAttribute('data-tag');
      renderGallery();
    }
  });

  // Lightbox view manager
  const lightboxOverlay = document.getElementById('gallery-lightbox-overlay');
  const lightboxImg = document.getElementById('lightbox-image');
  const lightboxCap = document.getElementById('lightbox-caption');
  const lightboxTag = document.getElementById('lightbox-tag');
  const lightboxClose = document.getElementById('lightbox-close-btn');
  const lightboxPrev = document.getElementById('lightbox-prev-btn');
  const lightboxNext = document.getElementById('lightbox-next-btn');
  const lightboxDownload = document.getElementById('lightbox-download-btn');
  let lightboxCurrentIndex = 0;
  let activeLightboxPhotos = [];

  const openLightbox = (index) => {
    const photos = DB.getGalleryPhotos();
    activeLightboxPhotos = photos.filter(p => selectedGalleryTag === 'all' || p.tagEvent === selectedGalleryTag);
    lightboxCurrentIndex = parseInt(index);
    updateLightbox();
    if (lightboxOverlay) lightboxOverlay.classList.add('open');
  };

  const updateLightbox = () => {
    const photo = activeLightboxPhotos[lightboxCurrentIndex];
    if (!photo) return;

    if (lightboxImg) lightboxImg.src = photo.image;
    if (lightboxCap) lightboxCap.innerText = photo.caption || '';
    if (lightboxTag) lightboxTag.innerText = `Tag: ${photo.tagEvent || 'General'}`;
    
    // Download attribute assignment
    if (lightboxDownload) {
      lightboxDownload.href = photo.image;
      lightboxDownload.download = `VDC_Gallery_${photo.id}.jpg`;
    }
  };

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.gallery-open-lightbox-btn');
    if (btn) {
      openLightbox(btn.getAttribute('data-index'));
    }
  });

  if (lightboxClose) {
    lightboxClose.addEventListener('click', () => lightboxOverlay.classList.remove('open'));
  }

  if (lightboxOverlay) {
    lightboxOverlay.addEventListener('click', (e) => {
      if (e.target === lightboxOverlay) lightboxOverlay.classList.remove('open');
    });
  }

  if (lightboxPrev) {
    lightboxPrev.addEventListener('click', () => {
      lightboxCurrentIndex = (lightboxCurrentIndex - 1 + activeLightboxPhotos.length) % activeLightboxPhotos.length;
      updateLightbox();
    });
  }

  if (lightboxNext) {
    lightboxNext.addEventListener('click', () => {
      lightboxCurrentIndex = (lightboxCurrentIndex + 1) % activeLightboxPhotos.length;
      updateLightbox();
    });
  }

  renderGallery();

  // ==========================================
  // 11. SPONSORS TAB
  // ==========================================
  const sponsorsGridContainer = document.getElementById('sponsors-cards-grid');

  const renderSponsors = () => {
    if (!sponsorsGridContainer) return;
    sponsorsGridContainer.innerHTML = '';

    const list = DB.getSponsors();
    if (list.length === 0) {
      sponsorsGridContainer.innerHTML = `<p style="color: var(--text-secondary)">We are proud to work with local business. Check back for discount partnerships.</p>`;
      return;
    }

    sponsorsGridContainer.innerHTML = list.map(spn => `
      <div class="sponsor-detail-card fade-in-up">
        <div class="spn-banner-bg">
          <img src="${spn.logo}" alt="${spn.name}" class="spn-detail-logo">
        </div>
        <div class="spn-detail-body">
          <h3 class="spn-detail-name">${spn.name}</h3>
          <p class="spn-detail-desc">${spn.description}</p>
          
          ${spn.discounts 
            ? `
              <div class="spn-detail-discount-box">
                <span class="spn-discount-badge">CLUB DISCOUNT</span>
                <p class="spn-discount-text">${spn.discounts}</p>
              </div>
            ` 
            : ''
          }
          
          <div class="spn-detail-footer">
            <a href="${spn.website}" target="_blank" rel="noopener" class="btn btn-card w-full-btn" style="margin-top: 10px;">Visit Website</a>
            ${spn.socialLinks && spn.socialLinks.instagram 
              ? `<a href="https://instagram.com/${spn.socialLinks.instagram}" target="_blank" rel="noopener" class="spn-social-ig">Instagram: @${spn.socialLinks.instagram}</a>`
              : ''
            }
          </div>
        </div>
      </div>
    `).join('');
  };

  renderSponsors();

  // ==========================================
  // 12. MERCHANDISE TAB & DRAWER CART STATE
  // ==========================================
  // Leftover cart handlers disabled.

  // ==========================================
  // 13. RSVP MODALS & RESERVATIONS SYSTEM
  // ==========================================
  const rsvpModalOverlay = document.getElementById('rsvp-modal-overlay');
  const rsvpModalCloseBtn = document.getElementById('rsvp-modal-close-btn');
  const rsvpEventTitleSpan = document.getElementById('rsvp-event-title-span');
  const rsvpHiddenEventId = document.getElementById('rsvp-hidden-event-id');
  const rsvpHiddenEventName = document.getElementById('rsvp-hidden-event-name');

  const rsvpFormContainer = document.getElementById('rsvp-form-container');
  const rsvpSuccessContainer = document.getElementById('rsvp-success-container');
  const rsvpEventForm = document.getElementById('rsvp-event-form');

  const ticketEventName = document.getElementById('ticket-event-name-val');
  const ticketAttendeeName = document.getElementById('ticket-attendee-val');
  const ticketRide = document.getElementById('ticket-ride-val');
  const ticketCode = document.getElementById('ticket-barcode-id');
  const closeRsvpSuccessBtn = document.getElementById('close-rsvp-success-btn');

  // Trigger RSVP Modal open
  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('.rsvp-trigger-btn');
    if (trigger) {
      const eventId = trigger.getAttribute('data-event-id');
      const evt = DB.getEventById(eventId);
      if (evt) {
        if (rsvpEventTitleSpan) rsvpEventTitleSpan.innerText = evt.title;
        if (rsvpHiddenEventId) rsvpHiddenEventId.value = evt.id;
        if (rsvpHiddenEventName) rsvpHiddenEventName.value = evt.title;

        // Reset RSVP dialog layout
        if (rsvpFormContainer) rsvpFormContainer.style.display = 'block';
        if (rsvpSuccessContainer) rsvpSuccessContainer.style.display = 'none';
        if (rsvpEventForm) rsvpEventForm.reset();

        if (rsvpModalOverlay) rsvpModalOverlay.classList.add('open');
      }
    }
  });

  const closeRSVPModal = () => {
    if (rsvpModalOverlay) rsvpModalOverlay.classList.remove('open');
  };

  if (rsvpModalCloseBtn) rsvpModalCloseBtn.addEventListener('click', closeRSVPModal);
  if (closeRsvpSuccessBtn) closeRsvpSuccessBtn.addEventListener('click', closeRSVPModal);
  if (rsvpModalOverlay) {
    rsvpModalOverlay.addEventListener('click', (e) => {
      if (e.target === rsvpModalOverlay) closeRSVPModal();
    });
  }

  // RSVP Form submit handler
  if (rsvpEventForm) {
    rsvpEventForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const eventId = rsvpHiddenEventId.value;
      const eventName = rsvpHiddenEventName.value;
      const name = document.getElementById('rsvp-name').value.trim();
      const email = document.getElementById('rsvp-email').value.trim();
      const car = document.getElementById('rsvp-car').value.trim();
      const group = document.getElementById('rsvp-group').value.trim();

      const newRsvp = {
        eventId,
        eventName,
        name,
        email,
        car,
        group
      };

      const savedRsvp = DB.addRSVP(newRsvp);

      // Populate Ticket overlay card details
      if (ticketEventName) ticketEventName.innerText = eventName;
      if (ticketAttendeeName) ticketAttendeeName.innerText = name;
      if (ticketRide) ticketRide.innerText = car;
      if (ticketCode) ticketCode.innerText = savedRsvp.ticketId;

      // Swap views
      if (rsvpFormContainer) rsvpFormContainer.style.display = 'none';
      if (rsvpSuccessContainer) rsvpSuccessContainer.style.display = 'flex';

      showToast(`RSVP Confirmed! ticket ID: ${savedRsvp.ticketId}`);
    });
  }

  // ==========================================
  // 14. ABOUT FAQ ACCORDION TIMELINE
  // ==========================================
  const faqQuestions = document.querySelectorAll('.faq-question-btn');
  faqQuestions.forEach(btn => {
    btn.addEventListener('click', () => {
      const panel = btn.nextElementSibling;
      const isOpen = btn.classList.contains('active');
      
      // Close all open panels
      document.querySelectorAll('.faq-question-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.faq-answer-panel').forEach(p => p.style.maxHeight = null);

      if (!isOpen) {
        btn.classList.add('active');
        panel.style.maxHeight = panel.scrollHeight + "px";
      }
    });
  });

  // ==========================================
  // 15. CONTACT SUBMISSION HANDLERS
  // ==========================================
  const generalContactForm = document.getElementById('general-contact-form');
  if (generalContactForm) {
    generalContactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      showToast("📩 Message sent successfully! Our team will get back to you shortly.");
      generalContactForm.reset();
    });
  }

  // ==========================================
  // 16. USER NEWSLETTER FORM
  // ==========================================
  const newsletterForm = document.getElementById('join-newsletter-form');
  if (newsletterForm) {
    newsletterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = newsletterForm.querySelector('input').value;
      showToast(`🔥 Subscribed ${email} to VDC apparel & meet news drops!`);
      newsletterForm.reset();
    });
  }

  // Custom cursor follow lag accent
  const cursor = document.getElementById('custom-cursor');
  const cursorGlow = document.getElementById('custom-cursor-glow');

  if (cursor && cursorGlow) {
    document.addEventListener('mousemove', (e) => {
      cursor.style.left = `${e.clientX}px`;
      cursor.style.top = `${e.clientY}px`;
      
      cursorGlow.animate({
        left: `${e.clientX}px`,
        top: `${e.clientY}px`
      }, { duration: 400, fill: 'forwards' });
    });

    const bindCursorHover = () => {
      const elements = document.querySelectorAll('a, button, .car-card, .filter-btn, input, select, textarea');
      elements.forEach(el => {
        el.addEventListener('mouseenter', () => {
          cursor.style.width = '35px';
          cursor.style.height = '35px';
          cursor.style.backgroundColor = 'rgba(255, 96, 0, 0.08)';
          cursor.style.borderColor = 'var(--accent-cyan)';
        });
        el.addEventListener('mouseleave', () => {
          cursor.style.width = '20px';
          cursor.style.height = '20px';
          cursor.style.backgroundColor = 'transparent';
          cursor.style.borderColor = 'var(--accent-orange)';
        });
      });
    };
    bindCursorHover();

    // Rebind on dynamic render triggers
    document.addEventListener('click', bindCursorHover);
  }
});
