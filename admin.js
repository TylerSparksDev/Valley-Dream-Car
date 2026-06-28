/* ==========================================================================
   VALLEYDREAMCAR ADMIN CONTROLLER LOGIC (admin.js)
   Handles password gating, dashboard tabs, charts, CRUD operations, image compression,
   and JSON database backups.
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // Ensure database is available
  if (!window.VDC_DB) {
    console.error("VDC Database module not loaded.");
    return;
  }

  const DB = window.VDC_DB;

  // ==========================================
  // 1. PASSWORD SECURITY GATE
  // ==========================================
  const AUTH_KEY = 'vdc_admin_auth';
  const loginOverlay = document.getElementById('admin-login-overlay');
  const adminLayout = document.getElementById('admin-layout-wrapper');
  const loginForm = document.getElementById('admin-login-form');
  const passwordInput = document.getElementById('admin-password-input');

  const checkAuth = () => {
    const isAuthed = sessionStorage.getItem(AUTH_KEY) === 'true';
    if (isAuthed) {
      document.body.classList.remove('admin-state-locked');
      document.body.classList.add('admin-state-unlocked');
      initDashboard();
    } else {
      document.body.classList.remove('admin-state-unlocked');
      document.body.classList.add('admin-state-locked');
    }
  };

  if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const pwd = passwordInput.value;
      if (pwd === 'vdc4ever') {
        sessionStorage.setItem(AUTH_KEY, 'true');
        showToast("🔓 Unlocked the Garage! Welcome, Admin.");
        passwordInput.value = '';
        checkAuth();
      } else {
        showToast("❌ Invalid security passcode. Access Denied.", false);
        passwordInput.value = '';
        // Add shake animation to login card
        const card = document.querySelector('.admin-login-card');
        card.style.animation = 'none';
        setTimeout(() => {
          card.style.animation = 'shake 0.4s ease-in-out';
        }, 10);
      }
    });
  }

  // Logout Trigger
  const logoutBtn = document.getElementById('sidebar-logout-btn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', (e) => {
      e.preventDefault();
      if (confirm("Lock the admin control panel?")) {
        sessionStorage.setItem(AUTH_KEY, 'false');
        window.location.reload();
      }
    });
  }

  // Initial Auth Check
  checkAuth();

  // Toast notifier
  function showToast(message, isSuccess = true) {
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
  }

  // ==========================================
  // 2. IMAGE COMPRESSION PIPELINE (CANVAS API)
  // ==========================================
  const compressImage = (file, maxWidth, quality, callback) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        if (width <= 0 || height <= 0) return;

        if (width > maxWidth) {
          height *= maxWidth / width;
          width = maxWidth;
        }

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        callback(dataUrl);
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  };

  // ==========================================
  // 3. ADMIN PANEL ROUTER (TABS)
  // ==========================================
  const adminNavLinks = document.querySelectorAll('.admin-nav-item[data-admin-tab]');
  const adminTabPanels = document.querySelectorAll('.admin-tab-content');

  const switchAdminTab = (tabId) => {
    adminTabPanels.forEach(panel => panel.classList.remove('active'));
    adminNavLinks.forEach(link => link.classList.remove('active'));

    const activePanel = document.getElementById(`admin-tab-${tabId}`);
    if (activePanel) activePanel.classList.add('active');

    const activeLink = document.querySelector(`.admin-nav-item[data-admin-tab="${tabId}"]`);
    if (activeLink) activeLink.classList.add('active');

    // Run tab-specific triggers
    if (tabId === 'overview') renderOverviewStats();
    if (tabId === 'events') renderEventsTable();
    if (tabId === 'announcements') renderAnnouncementsList();
    if (tabId === 'garage') renderGarageModeration();
    if (tabId === 'sponsors') renderSponsorsList();
    if (tabId === 'gallery') renderGalleryList();
    if (tabId === 'customizer') renderCustomizerFields();

  };

  adminNavLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const tabId = link.getAttribute('data-admin-tab');
      switchAdminTab(tabId);
    });
  });

  // ==========================================
  // 4. OVERVIEW DASHBOARD & ANALYTICS CHARTS
  // ==========================================
  const renderOverviewStats = () => {
    const analytics = DB.getAnalytics();
    if (!analytics) return;

    // Stat counters
    const viewsCountEl = document.getElementById('stat-total-visits');
    const sessionsCountEl = document.getElementById('stat-unique-visitors');
    const garageCountEl = document.getElementById('stat-total-cars');
    const pendingCountEl = document.getElementById('stat-pending-count');

    const cars = DB.getGarageCars(false);
    const pendingCars = cars.filter(c => !c.approved);

    if (viewsCountEl) viewsCountEl.innerText = analytics.totalVisitors || 0;
    if (sessionsCountEl) sessionsCountEl.innerText = analytics.uniqueSessionsCount || 0;
    if (garageCountEl) garageCountEl.innerText = cars.filter(c => c.approved).length;
    if (pendingCountEl) pendingCountEl.innerText = pendingCars.length;

    // Red badges count in sidebar nav
    const sidebarBadge = document.getElementById('sidebar-pending-badge');
    if (sidebarBadge) {
      if (pendingCars.length > 0) {
        sidebarBadge.style.display = 'inline-block';
        sidebarBadge.innerText = pendingCars.length;
      } else {
        sidebarBadge.style.display = 'none';
      }
    }

    // 1. Weekly Traffic Column Bar Chart
    const trafficChart = document.getElementById('traffic-chart-container');
    if (trafficChart && analytics.dailyTraffic && analytics.dailyTraffic.length > 0) {
      trafficChart.innerHTML = '';
      const traffic = analytics.dailyTraffic;
      const maxVal = Math.max(...traffic.map(t => Math.max(t.visits || 0, t.pageviews || 0)), 1);

      traffic.forEach(day => {
        const visitsPercent = ((day.visits || 0) / maxVal) * 100;
        const viewsPercent = ((day.pageviews || 0) / maxVal) * 100;
        
        const col = document.createElement('div');
        col.className = 'traffic-col';
        col.innerHTML = `
          <div class="traffic-bars">
            <div class="traffic-bar visits" style="height: ${visitsPercent}%" data-val="${day.visits} unique sessions"></div>
            <div class="traffic-bar views" style="height: ${viewsPercent}%" data-val="${day.pageviews} pageviews"></div>
          </div>
          <span class="traffic-date">${day.date}</span>
        `;
        trafficChart.appendChild(col);
      });
    }

    // 2. CSS Chart: Site Pageviews Distribution
    const pageviewsChart = document.getElementById('pageviews-chart-container');
    if (pageviewsChart && analytics.pageViews) {
      pageviewsChart.innerHTML = '';
      const views = analytics.pageViews;
      const maxVal = Math.max(...Object.values(views), 1);

      // Sort views largest first
      const sortedViews = Object.entries(views).sort((a, b) => b[1] - a[1]);

      sortedViews.forEach(([page, val]) => {
        const percent = (val / maxVal) * 100;
        const row = document.createElement('div');
        row.className = 'bar-chart-row';
        row.innerHTML = `
          <span class="bar-chart-label">${page.toUpperCase()}</span>
          <div class="bar-chart-track">
            <div class="bar-chart-fill orange" style="width: ${percent}%"></div>
          </div>
          <span class="bar-chart-value">${val}</span>
        `;
        pageviewsChart.appendChild(row);
      });
    }

    // 3. Live Visits Feed Log
    const visitsLogBody = document.getElementById('admin-visits-log-tbody');
    if (visitsLogBody && analytics.pageVisitsLog) {
      visitsLogBody.innerHTML = '';
      const logs = [...analytics.pageVisitsLog].reverse().slice(0, 10); // Show last 10 visits

      if (logs.length === 0) {
        visitsLogBody.innerHTML = `
          <tr>
            <td colspan="3" style="text-align: center; color: var(--text-secondary); padding: 20px;">
              No visits logged yet. Browse the public site to generate views.
            </td>
          </tr>
        `;
      } else {
        logs.forEach(log => {
          const dateObj = new Date(log.timestamp);
          const timeStr = dateObj.toLocaleTimeString('en-US', { hour12: false });
          const dateStr = dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
          const displayPath = `/${log.pagePath}`;
          
          const tr = document.createElement('tr');
          tr.innerHTML = `
            <td style="padding: 10px 8px; color: var(--text-secondary); font-family: var(--font-heading);">${dateStr} ${timeStr}</td>
            <td style="padding: 10px 8px; font-weight: bold; color: var(--text-primary);">${displayPath}</td>
            <td style="padding: 10px 8px;">
              <span class="admin-table-badge" style="font-size: 0.6rem; background: ${log.isNewSession ? 'rgba(0, 245, 255, 0.15)' : 'rgba(255, 255, 255, 0.05)'}; color: ${log.isNewSession ? 'var(--accent-cyan)' : 'var(--text-secondary)'};">
                ${log.isNewSession ? 'New Session' : 'Repeat'}
              </span>
            </td>
          `;
          visitsLogBody.appendChild(tr);
        });
      }
    }

    // 4. Recent Changes Log list
    const logList = document.getElementById('recent-changes-log-list');
    if (logList) {
      const activeEventsCount = DB.getEvents().filter(e => !e.archived).length;
      const totalSponsorsCount = DB.getSponsors().length;
      
      logList.innerHTML = `
        <div class="log-item">
          <span>✔️ Database loaded with ${activeEventsCount} active events.</span>
          <span class="log-time">Just Now</span>
        </div>
        <div class="log-item">
          <span>✔️ Sponsors registry loaded with ${totalSponsorsCount} partners.</span>
          <span class="log-time">Just Now</span>
        </div>
        <div class="log-item">
          <span>🚗 Pending queue: ${pendingCars.length} member build applications.</span>
          <span class="log-time">Just Now</span>
        </div>
      `;
    }
  };

  // ==========================================
  // 5. EVENTS MANAGER (CRUD)
  // ==========================================
  const eventsTableBody = document.getElementById('admin-events-table-body');
  const eventForm = document.getElementById('admin-event-form');
  const eventFormTitle = document.getElementById('admin-event-form-title');
  const eventFlyerInput = document.getElementById('admin-event-flyer');
  const eventFlyerPreview = document.getElementById('admin-event-flyer-preview');
  let eventFlyerBase64 = '';

  if (eventFlyerInput) {
    eventFlyerInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (file) {
        compressImage(file, 800, 0.65, (dataUrl) => {
          eventFlyerBase64 = dataUrl;
          if (eventFlyerPreview) {
            eventFlyerPreview.src = dataUrl;
            eventFlyerPreview.style.display = 'block';
          }
        });
      }
    });
  }

  const renderEventsTable = () => {
    if (!eventsTableBody) return;
    eventsTableBody.innerHTML = '';

    const events = DB.getEvents(true); // include archived
    if (events.length === 0) {
      eventsTableBody.innerHTML = `
        <tr>
          <td colspan="4" style="text-align: center; color: var(--text-secondary); padding: 30px;">
            No events scheduled. Use the form below to publish an event.
          </td>
        </tr>
      `;
      return;
    }

    // Sort chronological
    const sorted = [...events].sort((a, b) => new Date(a.date) - new Date(b.date));

    sorted.forEach(evt => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>
          <strong style="font-size: 1rem; color: var(--text-primary);">${evt.title}</strong>
          <div style="font-size: 0.75rem; color: var(--text-secondary); margin-top: 4px;">
            <span class="admin-table-badge ${evt.category}">${evt.category}</span>
            <span style="margin-left: 8px;">${evt.date} | ${evt.time}</span>
          </div>
        </td>
        <td>
          <span style="font-size: 0.85rem;">${evt.location}</span>
          <div style="font-size: 0.75rem; color: var(--text-muted); margin-top: 2px;">Supports: ${evt.charitySupported || 'N/A'}</div>
        </td>
        <td>
          <span class="admin-table-badge ${evt.archived ? 'cruise' : 'meet'}" style="background: ${evt.archived ? 'rgba(255, 62, 62, 0.15)' : 'rgba(0, 245, 255, 0.15)'}; color: ${evt.archived ? '#ff3e3e' : 'var(--accent-cyan)'}">
            ${evt.archived ? 'Archived' : 'Active'}
          </span>
          ${evt.featured ? `<span class="admin-table-badge show" style="margin-left: 6px;">Featured</span>` : ''}
        </td>
        <td>
          <div style="display: flex; gap: 8px;">
            <button class="btn btn-card edit-event-btn" data-id="${evt.id}" style="padding: 6px 12px; font-size: 0.75rem;">Edit</button>
            <button class="btn btn-card dup-event-btn" data-id="${evt.id}" style="padding: 6px 12px; font-size: 0.75rem; border-color: var(--accent-yellow); color: var(--accent-yellow)">Dup</button>
            <button class="btn btn-card delete-event-btn" data-id="${evt.id}" style="padding: 6px 12px; font-size: 0.75rem; border-color: #ff3e3e; color: #ff3e3e">Delete</button>
          </div>
        </td>
      `;
      eventsTableBody.appendChild(tr);
    });
  };

  // Event Form Submit (Add / Edit)
  if (eventForm) {
    eventForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const editingId = eventForm.getAttribute('data-editing-id');
      const title = document.getElementById('admin-event-title').value.trim();
      const category = document.getElementById('admin-event-category').value;
      const date = document.getElementById('admin-event-date').value;
      const time = document.getElementById('admin-event-time').value.trim();
      const rollIn = document.getElementById('admin-event-rollin').value.trim();
      const location = document.getElementById('admin-event-location').value.trim();
      const mapsLink = document.getElementById('admin-event-maps').value.trim();
      const charity = document.getElementById('admin-event-charity').value.trim();
      const desc = document.getElementById('admin-event-desc').value.trim();
      const registration = document.getElementById('admin-event-registration').checked;
      const featured = document.getElementById('admin-event-featured').checked;
      const archived = document.getElementById('admin-event-archived').checked;

      const eventPayload = {
        title,
        category,
        date,
        time,
        rollInTime: rollIn,
        location,
        mapsLink: mapsLink || `https://maps.google.com/?q=${encodeURIComponent(location)}`,
        charitySupported: charity,
        description: desc,
        registrationEnabled: registration,
        featured,
        archived
      };

      if (eventFlyerBase64) {
        eventPayload.flyer = eventFlyerBase64;
      }

      if (editingId) {
        // Update
        DB.updateEvent(editingId, eventPayload);
        showToast(`Updated event: "${title}"`);
        eventForm.removeAttribute('data-editing-id');
        if (eventFormTitle) eventFormTitle.innerText = "Publish A New Event";
      } else {
        // Create
        eventPayload.flyer = eventPayload.flyer || 'images/logo.png'; // default placeholder
        DB.addEvent(eventPayload);
        showToast(`Published event: "${title}"`);
      }

      eventForm.reset();
      eventFlyerBase64 = '';
      if (eventFlyerPreview) eventFlyerPreview.style.display = 'none';
      renderEventsTable();
    });
  }

  // Row edit/delete click triggers
  if (eventsTableBody) {
    eventsTableBody.addEventListener('click', (e) => {
      const editBtn = e.target.closest('.edit-event-btn');
      const deleteBtn = e.target.closest('.delete-event-btn');
      const dupBtn = e.target.closest('.dup-event-btn');

      if (editBtn) {
        const id = editBtn.getAttribute('data-id');
        const evt = DB.getEventById(id);
        if (evt) {
          document.getElementById('admin-event-title').value = evt.title;
          document.getElementById('admin-event-category').value = evt.category;
          document.getElementById('admin-event-date').value = evt.date;
          document.getElementById('admin-event-time').value = evt.time;
          document.getElementById('admin-event-rollin').value = evt.rollInTime || '';
          document.getElementById('admin-event-location').value = evt.location;
          document.getElementById('admin-event-maps').value = evt.mapsLink;
          document.getElementById('admin-event-charity').value = evt.charitySupported || '';
          document.getElementById('admin-event-desc').value = evt.description;
          document.getElementById('admin-event-registration').checked = evt.registrationEnabled;
          document.getElementById('admin-event-featured').checked = evt.featured;
          document.getElementById('admin-event-archived').checked = evt.archived;

          if (evt.flyer && !evt.flyer.startsWith('images/')) {
            eventFlyerBase64 = evt.flyer;
            if (eventFlyerPreview) {
              eventFlyerPreview.src = evt.flyer;
              eventFlyerPreview.style.display = 'block';
            }
          }

          eventForm.setAttribute('data-editing-id', id);
          if (eventFormTitle) eventFormTitle.innerText = `Editing Event: "${evt.title}"`;
          document.getElementById('admin-event-title').focus();
        }
      }

      if (deleteBtn) {
        const id = deleteBtn.getAttribute('data-id');
        const evt = DB.getEventById(id);
        if (evt && confirm(`Are you sure you want to delete event "${evt.title}"?`)) {
          DB.deleteEvent(id);
          showToast(`Deleted event: "${evt.title}"`, false);
          renderEventsTable();
        }
      }

      if (dupBtn) {
        const id = dupBtn.getAttribute('data-id');
        const evt = DB.getEventById(id);
        if (evt) {
          const dup = { ...evt };
          delete dup.id;
          dup.title = `${dup.title} (Copy)`;
          DB.addEvent(dup);
          showToast(`Duplicated: "${evt.title}"`);
          renderEventsTable();
        }
      }
    });
  }

  // ==========================================
  // 6. ANNOUNCEMENTS MANAGER (CRUD)
  // ==========================================
  const annsTableBody = document.getElementById('admin-announcements-table-body');
  const annForm = document.getElementById('admin-announcement-form');
  const annFormTitle = document.getElementById('admin-announcement-form-title');

  const renderAnnouncementsList = () => {
    if (!annsTableBody) return;
    annsTableBody.innerHTML = '';

    const list = DB.getAnnouncements(true); // include archived
    if (list.length === 0) {
      annsTableBody.innerHTML = `
        <tr>
          <td colspan="4" style="text-align: center; color: var(--text-secondary); padding: 30px;">
            No news announcements posted.
          </td>
        </tr>
      `;
      return;
    }

    const sorted = [...list].sort((a, b) => new Date(b.date) - new Date(a.date));

    sorted.forEach(ann => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>
          <strong style="color: var(--text-primary); font-size: 0.95rem;">${ann.title}</strong>
          <div style="font-size: 0.75rem; color: var(--text-secondary); margin-top: 4px;">
            <span class="admin-table-badge ${ann.type.toLowerCase()}">${ann.type}</span>
            <span style="margin-left: 8px;">Date: ${ann.date}</span>
          </div>
        </td>
        <td>
          <span style="font-size: 0.8rem; color: var(--text-secondary); display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;">
            ${ann.content}
          </span>
        </td>
        <td>
          ${ann.pinned ? `<span class="admin-table-badge show">Pinned</span>` : ''}
          ${ann.archived ? `<span class="admin-table-badge cruise">Archived</span>` : `<span class="admin-table-badge meet">Active</span>`}
        </td>
        <td>
          <div style="display: flex; gap: 8px;">
            <button class="btn btn-card edit-ann-btn" data-id="${ann.id}" style="padding: 6px 12px; font-size: 0.75rem;">Edit</button>
            <button class="btn btn-card delete-ann-btn" data-id="${ann.id}" style="padding: 6px 12px; font-size: 0.75rem; border-color: #ff3e3e; color: #ff3e3e">Delete</button>
          </div>
        </td>
      `;
      annsTableBody.appendChild(tr);
    });
  };

  if (annForm) {
    annForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const editingId = annForm.getAttribute('data-editing-id');
      const title = document.getElementById('admin-ann-title').value.trim();
      const type = document.getElementById('admin-ann-type').value;
      const content = document.getElementById('admin-ann-content').value.trim();
      const date = document.getElementById('admin-ann-date').value || new Date().toISOString().split('T')[0];
      const pinned = document.getElementById('admin-ann-pinned').checked;
      const archived = document.getElementById('admin-ann-archived').checked;

      const payload = { title, type, content, date, pinned, archived };

      if (editingId) {
        DB.updateAnnouncement(editingId, payload);
        showToast(`Updated announcement: "${title}"`);
        annForm.removeAttribute('data-editing-id');
        if (annFormTitle) annFormTitle.innerText = "Publish A News Update";
      } else {
        DB.addAnnouncement(payload);
        showToast(`Published announcement: "${title}"`);
      }

      annForm.reset();
      renderAnnouncementsList();
    });
  }

  if (annsTableBody) {
    annsTableBody.addEventListener('click', (e) => {
      const editBtn = e.target.closest('.edit-ann-btn');
      const deleteBtn = e.target.closest('.delete-ann-btn');

      if (editBtn) {
        const id = editBtn.getAttribute('data-id');
        const list = DB.getAnnouncements(true);
        const ann = list.find(a => a.id === id);
        if (ann) {
          document.getElementById('admin-ann-title').value = ann.title;
          document.getElementById('admin-ann-type').value = ann.type;
          document.getElementById('admin-ann-content').value = ann.content;
          document.getElementById('admin-ann-date').value = ann.date;
          document.getElementById('admin-ann-pinned').checked = ann.pinned;
          document.getElementById('admin-ann-archived').checked = ann.archived;

          annForm.setAttribute('data-editing-id', id);
          if (annFormTitle) annFormTitle.innerText = `Editing Update: "${ann.title}"`;
          document.getElementById('admin-ann-title').focus();
        }
      }

      if (deleteBtn) {
        const id = deleteBtn.getAttribute('data-id');
        const list = DB.getAnnouncements(true);
        const ann = list.find(a => a.id === id);
        if (ann && confirm(`Are you sure you want to delete news post "${ann.title}"?`)) {
          DB.deleteAnnouncement(id);
          showToast(`Deleted post: "${ann.title}"`, false);
          renderAnnouncementsList();
        }
      }
    });
  }

  // ==========================================
  // 7. COMMUNITY GARAGE QUEUE (MODERATION)
  // ==========================================
  const pendingGrid = document.getElementById('admin-pending-cars-grid');
  const approvedGrid = document.getElementById('admin-approved-cars-grid');

  const renderGarageModeration = () => {
    if (!pendingGrid || !approvedGrid) return;
    pendingGrid.innerHTML = '';
    approvedGrid.innerHTML = '';

    const allCars = DB.getGarageCars(false); // get ALL cars (approved + pending)
    const pendingCars = allCars.filter(c => !c.approved);
    const approvedCars = allCars.filter(c => c.approved);

    // 1. Render Pending queue
    if (pendingCars.length === 0) {
      pendingGrid.innerHTML = `<p style="color: var(--text-secondary); width: 100%; grid-column: 1/-1; padding: 20px 0;">No vehicles currently waiting in the validation queue. Good job!</p>`;
    } else {
      pendingCars.forEach(car => {
        const card = document.createElement('div');
        card.className = 'pending-card';
        card.innerHTML = `
          <div class="pending-card-image">
            <img src="${car.image}" alt="${car.make} ${car.model}" class="pending-card-img">
            <span class="pending-card-meta">${car.category.toUpperCase()}</span>
          </div>
          <div class="pending-card-body">
            <h3 class="pending-card-title">${car.year} ${car.make} ${car.model}</h3>
            <span class="pending-card-owner">Owner: ${car.ownerName} (@${car.instagram})</span>
            <p class="pending-card-desc"><strong>Nickname:</strong> "${car.nickname || 'N/A'}"</p>
            <p class="pending-card-desc">${car.buildDescription}</p>
            <div class="pending-card-specs">
              <strong>Modifications List:</strong>
              ${car.mods.map(m => `• ${m}`).join('<br>') || 'None listed'}
            </div>
          </div>
          <div class="pending-card-actions">
            <button class="btn btn-approve approve-car-btn" data-id="${car.id}">Approve Ride</button>
            <button class="btn btn-deny deny-car-btn" data-id="${car.id}">Deny Ride</button>
          </div>
        `;
        pendingGrid.appendChild(card);
      });
    }

    // 2. Render Approved database
    if (approvedCars.length === 0) {
      approvedGrid.innerHTML = `<p style="color: var(--text-secondary); width: 100%; grid-column: 1/-1; padding: 20px 0;">No approved vehicles. Seed the database or approve items from the validation queue.</p>`;
    } else {
      approvedCars.forEach(car => {
        const card = document.createElement('div');
        card.className = 'pending-card';
        card.style.borderColor = 'var(--border-light)';
        card.innerHTML = `
          <div class="pending-card-image" style="height: 140px;">
            <img src="${car.image}" alt="${car.make} ${car.model}" class="pending-card-img">
            <span class="pending-card-meta" style="background: rgba(0, 245, 255, 0.2); color: var(--accent-cyan);">${car.category.toUpperCase()}</span>
          </div>
          <div class="pending-card-body" style="padding: 15px; gap: 6px;">
            <h4 style="font-family: var(--font-heading); color: var(--text-primary); margin: 0; font-size: 0.95rem;">${car.year} ${car.make} ${car.model}</h4>
            <span style="font-size: 0.8rem; color: var(--text-secondary);">Owner: @${car.instagram}</span>
            <div style="font-size: 0.75rem; margin-top: 4px; display: flex; gap: 8px;">
              <span class="admin-table-badge" style="background: rgba(255, 96, 0, 0.1); color: var(--accent-orange);">${car.status}</span>
              ${car.featured ? `<span class="admin-table-badge show">Featured Spotlight</span>` : ''}
            </div>
          </div>
          <div class="pending-card-actions" style="padding: 12px; gap: 8px; background: none;">
            <button class="btn btn-secondary edit-car-btn" data-id="${car.id}" style="padding: 6px; font-size: 0.75rem;">Edit Specs</button>
            <button class="btn btn-deny delete-car-btn" data-id="${car.id}" style="padding: 6px; font-size: 0.75rem;">Delete</button>
          </div>
        `;
        approvedGrid.appendChild(card);
      });
    }

    // Refresh red notification counter badge
    const sidebarBadge = document.getElementById('sidebar-pending-badge');
    const overviewBadge = document.getElementById('stat-pending-count');
    if (sidebarBadge) {
      if (pendingCars.length > 0) {
        sidebarBadge.style.display = 'inline-block';
        sidebarBadge.innerText = pendingCars.length;
      } else {
        sidebarBadge.style.display = 'none';
      }
    }
    if (overviewBadge) overviewBadge.innerText = pendingCars.length;
  };

  // Moderation click controllers
  document.addEventListener('click', (e) => {
    const approveBtn = e.target.closest('.approve-car-btn');
    const denyBtn = e.target.closest('.deny-car-btn');
    const deleteCarBtn = e.target.closest('.delete-car-btn');
    const editCarBtn = e.target.closest('.edit-car-btn');

    if (approveBtn) {
      const id = approveBtn.getAttribute('data-id');
      const car = DB.getCarById(id);
      if (car) {
        DB.updateCar(id, { approved: true });
        showToast(`Approved build: "${car.year} ${car.make} ${car.model}" by @${car.instagram}!`);
        renderGarageModeration();
      }
    }

    if (denyBtn) {
      const id = denyBtn.getAttribute('data-id');
      const car = DB.getCarById(id);
      if (car && confirm(`Reject build application for "${car.year} ${car.make} ${car.model}" by ${car.ownerName}?`)) {
        DB.deleteCar(id);
        showToast(`Rejected & Deleted build application`, false);
        renderGarageModeration();
      }
    }

    if (deleteCarBtn) {
      const id = deleteCarBtn.getAttribute('data-id');
      const car = DB.getCarById(id);
      if (car && confirm(`Delete "${car.year} ${car.make} ${car.model}" by @${car.instagram} permanently from database?`)) {
        DB.deleteCar(id);
        showToast(`Deleted vehicle build`, false);
        renderGarageModeration();
      }
    }

    if (editCarBtn) {
      const id = editCarBtn.getAttribute('data-id');
      const car = DB.getCarById(id);
      if (car) {
        const awards = prompt("Enter awards for this vehicle build:", car.awards || '');
        const isFeatured = confirm(`Feature this build on the homepage? (Only one vehicle can be featured at a time)`);
        
        if (awards !== null) {
          // If set to featured, make sure we toggle feature state off for all other cars
          if (isFeatured) {
            DB.getGarageCars(false).forEach(c => {
              if (c.id !== id && c.featured) {
                DB.updateCar(c.id, { featured: false });
              }
            });
          }
          DB.updateCar(id, { awards: awards.trim(), featured: isFeatured });
          showToast("Build specs updated!");
          renderGarageModeration();
        }
      }
    }
  });

  // ==========================================
  // 8. SPONSORS MANAGER
  // ==========================================
  const sponsorsListContainer = document.getElementById('admin-sponsors-sortable-list');
  const sponsorForm = document.getElementById('admin-sponsor-form');
  const sponsorLogoInput = document.getElementById('admin-sponsor-logo');
  const sponsorLogoPreview = document.getElementById('admin-sponsor-logo-preview');
  let sponsorLogoBase64 = '';

  if (sponsorLogoInput) {
    sponsorLogoInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (file) {
        compressImage(file, 300, 0.7, (dataUrl) => {
          sponsorLogoBase64 = dataUrl;
          if (sponsorLogoPreview) {
            sponsorLogoPreview.src = dataUrl;
            sponsorLogoPreview.style.display = 'block';
          }
        });
      }
    });
  }

  const renderSponsorsList = () => {
    if (!sponsorsListContainer) return;
    sponsorsListContainer.innerHTML = '';

    const list = DB.getSponsors();
    if (list.length === 0) {
      sponsorsListContainer.innerHTML = `<p style="color: var(--text-secondary); padding: 20px 0;">No sponsor cards added. Add partners below.</p>`;
      return;
    }

    sponsorsListContainer.innerHTML = list.map(spn => `
      <div class="sortable-item" data-id="${spn.id}">
        <span class="sort-drag-handle">::</span>
        <img src="${spn.logo}" alt="${spn.name}" class="sort-logo">
        <div class="sort-name">${spn.name}</div>
        <div style="font-size: 0.75rem; color: var(--text-secondary); margin-right: 16px;">
          ${spn.featured ? '<span class="admin-table-badge show">Featured</span>' : ''}
          Order: ${spn.sortOrder}
        </div>
        <div style="display: flex; gap: 8px;">
          <button class="btn btn-card spn-move-up-btn" data-id="${spn.id}" style="padding: 4px 8px; font-size: 0.7rem;">▲</button>
          <button class="btn btn-card spn-move-down-btn" data-id="${spn.id}" style="padding: 4px 8px; font-size: 0.7rem;">▼</button>
          <button class="btn btn-card spn-edit-btn" data-id="${spn.id}" style="padding: 4px 8px; font-size: 0.7rem; border-color: var(--accent-cyan); color: var(--accent-cyan)">Edit</button>
          <button class="btn btn-card spn-delete-btn" data-id="${spn.id}" style="padding: 4px 8px; font-size: 0.7rem; border-color: #ff3e3e; color: #ff3e3e">Delete</button>
        </div>
      </div>
    `).join('');
  };

  // Sponsor Form Submit
  if (sponsorForm) {
    sponsorForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const editingId = sponsorForm.getAttribute('data-editing-id');
      const name = document.getElementById('admin-spn-name').value.trim();
      const desc = document.getElementById('admin-spn-desc').value.trim();
      const website = document.getElementById('admin-spn-web').value.trim();
      const discounts = document.getElementById('admin-spn-discount').value.trim();
      const ig = document.getElementById('admin-spn-instagram').value.trim().replace('@', '');
      const featured = document.getElementById('admin-spn-featured').checked;

      const payload = {
        name,
        description: desc,
        website: website || '#',
        discounts: discounts || '',
        socialLinks: { instagram: ig },
        featured
      };

      if (sponsorLogoBase64) {
        payload.logo = sponsorLogoBase64;
      }

      if (editingId) {
        DB.updateSponsor(editingId, payload);
        showToast(`Updated Sponsor: "${name}"`);
        sponsorForm.removeAttribute('data-editing-id');
        document.getElementById('admin-sponsor-form-title').innerText = "Add Sponsor Partnership";
      } else {
        payload.logo = payload.logo || 'images/logo.png'; // fallback
        DB.addSponsor(payload);
        showToast(`Added Sponsor Partner: "${name}"`);
      }

      sponsorForm.reset();
      sponsorLogoBase64 = '';
      if (sponsorLogoPreview) sponsorLogoPreview.style.display = 'none';
      renderSponsorsList();
    });
  }

  // Sponsor list row controls (Up/Down order, Delete, Edit)
  document.addEventListener('click', (e) => {
    const upBtn = e.target.closest('.spn-move-up-btn');
    const downBtn = e.target.closest('.spn-move-down-btn');
    const editBtn = e.target.closest('.spn-edit-btn');
    const deleteBtn = e.target.closest('.spn-delete-btn');

    if (upBtn || downBtn) {
      const id = (upBtn || downBtn).getAttribute('data-id');
      const sponsors = DB.getSponsors();
      const idx = sponsors.findIndex(s => s.id === id);
      if (idx !== -1) {
        const swapIdx = upBtn ? idx - 1 : idx + 1;
        if (swapIdx >= 0 && swapIdx < sponsors.length) {
          // Swap sortOrders
          const tempOrder = sponsors[idx].sortOrder;
          DB.updateSponsor(sponsors[idx].id, { sortOrder: sponsors[swapIdx].sortOrder });
          DB.updateSponsor(sponsors[swapIdx].id, { sortOrder: tempOrder });
          renderSponsorsList();
        }
      }
    }

    if (editBtn) {
      const id = editBtn.getAttribute('data-id');
      const spn = DB.getSponsors().find(s => s.id === id);
      if (spn) {
        document.getElementById('admin-spn-name').value = spn.name;
        document.getElementById('admin-spn-desc').value = spn.description;
        document.getElementById('admin-spn-web').value = spn.website;
        document.getElementById('admin-spn-discount').value = spn.discounts || '';
        document.getElementById('admin-spn-instagram').value = spn.socialLinks?.instagram || '';
        document.getElementById('admin-spn-featured').checked = spn.featured;

        if (spn.logo && !spn.logo.startsWith('images/')) {
          sponsorLogoBase64 = spn.logo;
          if (sponsorLogoPreview) {
            sponsorLogoPreview.src = spn.logo;
            sponsorLogoPreview.style.display = 'block';
          }
        }

        sponsorForm.setAttribute('data-editing-id', id);
        document.getElementById('admin-sponsor-form-title').innerText = `Editing Sponsor: "${spn.name}"`;
        document.getElementById('admin-spn-name').focus();
      }
    }

    if (deleteBtn) {
      const id = deleteBtn.getAttribute('data-id');
      const spn = DB.getSponsors().find(s => s.id === id);
      if (spn && confirm(`Remove sponsor card for "${spn.name}"?`)) {
        DB.deleteSponsor(id);
        showToast("Removed sponsor card", false);
        renderSponsorsList();
      }
    }
  });

  // Merchandise shop manager disabled.

  // ==========================================
  // 10. GALLERY MANAGER (BULK UPLOAD)
  // ==========================================
  const galleryGrid = document.getElementById('admin-gallery-grid');
  const bulkFileInput = document.getElementById('admin-gallery-bulk-files');
  const uploadZone = document.getElementById('admin-upload-zone');
  const uploadThumbnails = document.getElementById('admin-upload-thumbnails-preview');
  let bulkImagesToUpload = []; // Stores Base64 strings to save

  if (uploadZone && bulkFileInput) {
    uploadZone.addEventListener('click', () => bulkFileInput.click());
    
    // Simple drag over styles
    uploadZone.addEventListener('dragover', (e) => {
      e.preventDefault();
      uploadZone.style.borderColor = 'var(--accent-orange)';
    });
    uploadZone.addEventListener('dragleave', () => {
      uploadZone.style.borderColor = 'var(--border-light)';
    });
    uploadZone.addEventListener('drop', (e) => {
      e.preventDefault();
      uploadZone.style.borderColor = 'var(--border-light)';
      handleFilesSelected(e.dataTransfer.files);
    });

    bulkFileInput.addEventListener('change', (e) => {
      handleFilesSelected(e.target.files);
    });
  }

  const handleFilesSelected = (filesList) => {
    const files = Array.from(filesList);
    if (files.length === 0) return;

    files.forEach(file => {
      compressImage(file, 800, 0.65, (dataUrl) => {
        bulkImagesToUpload.push(dataUrl);
        
        // Add thumbnail preview card
        const card = document.createElement('div');
        card.className = 'upload-thumb-card';
        card.innerHTML = `
          <img src="${dataUrl}" class="upload-thumb-img">
          <button class="upload-thumb-remove">✕</button>
        `;
        
        // Remove individual thumb trigger
        card.querySelector('.upload-thumb-remove').addEventListener('click', (e) => {
          e.stopPropagation();
          const idx = bulkImagesToUpload.indexOf(dataUrl);
          if (idx !== -1) bulkImagesToUpload.splice(idx, 1);
          card.remove();
        });
        
        if (uploadThumbnails) uploadThumbnails.appendChild(card);
      });
    });
  };

  // Bulk Upload Form submit
  const galleryUploadForm = document.getElementById('admin-gallery-upload-form');
  if (galleryUploadForm) {
    galleryUploadForm.addEventListener('submit', (e) => {
      e.preventDefault();

      if (bulkImagesToUpload.length === 0) {
        showToast("⚠️ Select or drop images to upload first.", false);
        return;
      }

      const tagEvent = document.getElementById('admin-gallery-tag-event').value.trim();
      const tagVehicle = document.getElementById('admin-gallery-tag-vehicle').value.trim();
      const caption = document.getElementById('admin-gallery-caption').value.trim();

      bulkImagesToUpload.forEach(base64 => {
        DB.addGalleryPhoto({
          image: base64,
          caption: caption || "Valley Dream Car Meet",
          tagEvent: tagEvent || "General Meet",
          tagVehicle: tagVehicle || "Community Member"
        });
      });

      showToast(`📸 Bulk uploaded ${bulkImagesToUpload.length} photos to gallery database!`);
      
      // Reset
      bulkImagesToUpload = [];
      if (uploadThumbnails) uploadThumbnails.innerHTML = '';
      galleryUploadForm.reset();
      renderGalleryList();
    });
  }

  const renderGalleryList = () => {
    if (!galleryGrid) return;
    galleryGrid.innerHTML = '';

    const list = DB.getGalleryPhotos();
    if (list.length === 0) {
      galleryGrid.innerHTML = `<p style="color: var(--text-secondary); grid-column: 1/-1;">No photos in database. Add them in the upload center above.</p>`;
      return;
    }

    list.forEach(photo => {
      const card = document.createElement('div');
      card.className = 'upload-thumb-card';
      card.style.width = '120px';
      card.style.height = '120px';
      card.innerHTML = `
        <img src="${photo.image}" class="upload-thumb-img">
        <button class="upload-thumb-remove delete-gal-photo" data-id="${photo.id}">✕</button>
      `;
      galleryGrid.appendChild(card);
    });
  };

  // Delete photo
  document.addEventListener('click', (e) => {
    const delBtn = e.target.closest('.delete-gal-photo');
    if (delBtn) {
      const id = delBtn.getAttribute('data-id');
      if (confirm("Delete this image from the public gallery folder?")) {
        DB.deleteGalleryPhoto(id);
        showToast("Image removed from gallery database", false);
        renderGalleryList();
      }
    }
  });

  // ==========================================
  // 11. HOMEPAGE CUSTOMIZER & DATABASE SETTINGS
  // ==========================================
  const customizerForm = document.getElementById('admin-customizer-form');
  const logoInput = document.getElementById('admin-logo-upload');
  const logoPreview = document.getElementById('admin-logo-preview');
  let logoBase64 = '';

  if (logoInput) {
    logoInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (file) {
        compressImage(file, 200, 0.7, (dataUrl) => {
          logoBase64 = dataUrl;
          if (logoPreview) {
            logoPreview.src = dataUrl;
            logoPreview.style.display = 'block';
          }
        });
      }
    });
  }

  const renderCustomizerFields = () => {
    if (!customizerForm) return;

    const settings = DB.getSettings();
    if (!settings) return;

    // Fill settings inputs
    document.getElementById('custom-mission').value = settings.missionStatement;
    document.getElementById('custom-logo-text').value = settings.branding?.logoText || 'ValleyDreamCar';
    document.getElementById('custom-email').value = settings.contactInfo.email;
    document.getElementById('custom-discord').value = settings.contactInfo.discordInvite;
    document.getElementById('custom-instagram').value = settings.contactInfo.instagram || '';
    
    // Countdown details
    document.getElementById('custom-countdown-label').value = settings.countdown?.label || '';
    document.getElementById('custom-countdown-date').value = settings.countdown?.targetDate || '';
    document.getElementById('custom-countdown-enabled').checked = settings.countdown?.enabled || false;

    // Header Announcements Banner
    document.getElementById('custom-banner-text').value = settings.banner?.text || '';
    document.getElementById('custom-banner-enabled').checked = settings.banner?.enabled || false;

    // Colors
    document.getElementById('custom-color-accent-orange').value = settings.colors?.accentOrange || '#ff6000';
    document.getElementById('custom-color-accent-cyan').value = settings.colors?.accentCyan || '#00f5ff';
    document.getElementById('custom-color-bg-primary').value = settings.colors?.bgPrimary || '#0a0b0e';

    // Section visibility toggles
    const sections = settings.visibleSections || {};
    Object.keys(sections).forEach(secKey => {
      const checkbox = document.getElementById(`toggle-sec-${secKey}`);
      if (checkbox) checkbox.checked = sections[secKey];
    });
  };

  // Customizer form submit
  if (customizerForm) {
    customizerForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const missionStatement = document.getElementById('custom-mission').value.trim();
      const logoText = document.getElementById('custom-logo-text').value.trim();
      const email = document.getElementById('custom-email').value.trim();
      const discordInvite = document.getElementById('custom-discord').value.trim();
      const instagram = document.getElementById('custom-instagram').value.trim();

      const countdownLabel = document.getElementById('custom-countdown-label').value.trim();
      const countdownDate = document.getElementById('custom-countdown-date').value;
      const countdownEnabled = document.getElementById('custom-countdown-enabled').checked;

      const bannerText = document.getElementById('custom-banner-text').value.trim();
      const bannerEnabled = document.getElementById('custom-banner-enabled').checked;

      const accentOrange = document.getElementById('custom-color-accent-orange').value;
      const accentCyan = document.getElementById('custom-color-accent-cyan').value;
      const bgPrimary = document.getElementById('custom-color-bg-primary').value;

      // Compile settings updates
      const settingsUpdates = {
        missionStatement,
        branding: {
          logoText,
          logoImage: logoBase64 || DB.getSettings().branding?.logoImage || ''
        },
        contactInfo: {
          email,
          discordInvite,
          instagram,
          facebook: DB.getSettings().contactInfo.facebook,
          tiktok: DB.getSettings().contactInfo.tiktok,
          youtube: DB.getSettings().contactInfo.youtube
        },
        countdown: {
          enabled: countdownEnabled,
          targetDate: countdownDate,
          label: countdownLabel
        },
        banner: {
          enabled: bannerEnabled,
          text: bannerText,
          link: "#events"
        },
        colors: {
          accentOrange,
          accentCyan,
          accentYellow: DB.getSettings().colors.accentYellow,
          bgPrimary,
          bgSecondary: DB.getSettings().colors.bgSecondary
        },
        visibleSections: {
          hero: document.getElementById('toggle-sec-hero')?.checked ?? true,
          banner: document.getElementById('toggle-sec-banner')?.checked ?? true,
          countdown: document.getElementById('toggle-sec-countdown')?.checked ?? true,
          events: document.getElementById('toggle-sec-events')?.checked ?? true,
          announcements: document.getElementById('toggle-sec-announcements')?.checked ?? true,
          garage: document.getElementById('toggle-sec-garage')?.checked ?? true,
          merch: false,
          sponsors: document.getElementById('toggle-sec-sponsors')?.checked ?? true,
          about: document.getElementById('toggle-sec-about')?.checked ?? true,
          contact: document.getElementById('toggle-sec-contact')?.checked ?? true
        }
      };

      DB.updateSettings(settingsUpdates);
      showToast("💾 Homepage customizer settings saved successfully!");
      
      // Apply theme colors locally in admin immediately
      const root = document.documentElement;
      root.style.setProperty('--accent-orange', accentOrange);
      root.style.setProperty('--accent-cyan', accentCyan);
      root.style.setProperty('--bg-primary', bgPrimary);
    });
  }

  // Preset color clicks
  document.querySelectorAll('.color-preset-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const orangeVal = btn.getAttribute('data-orange');
      const cyanVal = btn.getAttribute('data-cyan');
      
      document.getElementById('custom-color-accent-orange').value = orangeVal;
      document.getElementById('custom-color-accent-cyan').value = cyanVal;
    });
  });

  // ==========================================
  // 12. BACKUP & DATABASE UTILITIES
  // ==========================================
  const exportBtn = document.getElementById('admin-backup-export-btn');
  const importFileInput = document.getElementById('admin-backup-import-file');
  const resetDbBtn = document.getElementById('admin-db-reset-btn');

  // Export JSON file
  if (exportBtn) {
    exportBtn.addEventListener('click', (e) => {
      e.preventDefault();
      const backupString = DB.exportBackup();
      const blob = new Blob([backupString], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      
      const link = document.createElement('a');
      link.href = url;
      link.download = `VDC_Database_Backup_${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      showToast("💾 Database backup file generated and downloaded.");
    });
  }

  // Import JSON file
  if (importFileInput) {
    importFileInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (event) => {
        const text = event.target.result;
        if (confirm("WARNING: Importing this backup file will completely overwrite your current website database. Do you wish to continue?")) {
          const success = DB.importBackup(text);
          if (success) {
            showToast("✅ Database restored successfully! Reloading portal...");
            setTimeout(() => window.location.reload(), 1500);
          } else {
            showToast("❌ Restore failed. Invalid backup file schema.", false);
          }
        }
        importFileInput.value = ''; // clear
      };
      reader.readAsText(file);
    });
  }

  // Reset database back to default seed
  if (resetDbBtn) {
    resetDbBtn.addEventListener('click', (e) => {
      e.preventDefault();
      if (confirm("CAUTION: This will delete all custom events, members, announcements, and configurations and restore the default VDC demo site. Continue?")) {
        DB.resetToDefaults();
        showToast("🧹 Database wiped. Reloading demo site...", false);
        setTimeout(() => window.location.reload(), 1500);
      }
    });
  }

  // ==========================================
  // 13. DASHBOARD INITIALIZATION
  // ==========================================
  function initDashboard() {
    const renderSafe = (name, fn) => {
      try {
        fn();
      } catch (err) {
        console.error(`Error rendering dashboard section [${name}]:`, err);
      }
    };

    renderSafe('overview', renderOverviewStats);
    renderSafe('events', renderEventsTable);
    renderSafe('announcements', renderAnnouncementsList);
    renderSafe('garage', renderGarageModeration);
    renderSafe('sponsors', renderSponsorsList);
    renderSafe('gallery', renderGalleryList);
    renderSafe('customizer', renderCustomizerFields);
  }
});
