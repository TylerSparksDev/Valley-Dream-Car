/* ==========================================================================
   VALLEYDREAMCAR CENTRAL DATABASE LAYER (db.js)
   Manages localStorage syncing, default seeded collections, and database utilities.
   ========================================================================== */

const LOCAL_STORAGE_DB_KEY = 'vdc_central_db';

// 1. DEFAULT SEEDED DATABASE
const DEFAULT_DATABASE = {
  settings: {
    missionStatement: "From The Valley. For The Valley. Valley Dream Car is a premier Central Valley automotive community. We host family-friendly events, support local charities, and welcome all makes, models, and enthusiasts. We do not support street takeovers, reckless driving, or sideshows. Community comes before everything else.",
    branding: {
      title: "Valley Dream Car",
      tagline: "From The Valley. For The Valley.",
      logoText: "ValleyDreamCar"
    },
    contactInfo: {
      email: "info@valleydreamcar.com",
      discordInvite: "https://discord.gg/NwzWMrfEaR",
      instagram: "https://instagram.com/valleydreamcar",
      facebook: "https://facebook.com/valleydreamcar",
      tiktok: "https://tiktok.com/@valleydreamcar",
      youtube: "https://youtube.com/@valleydreamcar"
    },
    countdown: {
      enabled: true,
      targetDate: "2026-08-15T20:00:00",
      label: "Cruising McHenry Night Run"
    },
    banner: {
      enabled: true,
      text: "🚨 NEXT EVENT: McHenry Cruise Night on August 15th! RSVP now to secure your spot.",
      link: "#events"
    },
    colors: {
      accentYellow: "#ff9e00",
      accentOrange: "#ff6000",
      accentCyan: "#00f5ff",
      bgPrimary: "#0a0b0e",
      bgSecondary: "#12141a"
    },
    hero: {
      images: [
        "images/IMG_8472.webp",
        "images/IMG_8417.webp",
        "images/IMG_8377.webp"
      ],
      titleText: "VALLEY DREAMCAR",
      subtitleText: "The heartbeat of California's Central Valley car culture. Built by enthusiasts, for enthusiasts. Welcoming JDM, Muscle, Euro, Lowriders, and Classics."
    },
    visibleSections: {
      hero: true,
      banner: true,
      countdown: true,
      events: true,
      announcements: true,
      garage: true,
      merch: false,
      sponsors: true,
      about: true,
      contact: true
    }
  },
  events: [
    {
      id: "evt-graffiti-meet",
      title: "Graffiti USA Museum Meet",
      description: "Bringing the community back to where Modesto's cruising heritage was born. Co-hosted at the historic Graffiti USA Museum. Enjoy classic cars, food vendors, and a night to remember.",
      location: "Graffiti USA Museum, Modesto, CA",
      mapsLink: "https://maps.google.com/?q=Graffiti+USA+Museum,+Modesto,+CA",
      flyer: "images/IMG_6128.webp",
      date: "2026-07-12",
      time: "6:00 PM - 10:00 PM",
      rollInTime: "4:30 PM for registered builds",
      category: "meet",
      charitySupported: "Modesto Youth Automotive Training Program",
      registrationEnabled: true,
      featured: true,
      archived: false,
      gallery: [
        "images/IMG_8409.webp",
        "images/IMG_8377.webp",
        "images/IMG_8472.webp"
      ]
    },
    {
      id: "evt-mchenry-cruise",
      title: "Cruising McHenry Night Run",
      description: "A slow roll down Modesto's historic McHenry strip. Relive the golden age of American Graffiti in a massive collective cruise. Respect local business fronts, zero revving, and zero sideshow activity.",
      location: "McHenry Avenue (Start: McHenry Bowl), Modesto",
      mapsLink: "https://maps.google.com/?q=McHenry+Bowl,+Modesto,+CA",
      flyer: "images/IMG_8329.webp",
      date: "2026-08-15",
      time: "8:00 PM - Midnight",
      rollInTime: "7:30 PM",
      category: "cruise",
      charitySupported: "Valley Children's Hospital Foundation",
      registrationEnabled: true,
      featured: true,
      archived: false,
      gallery: []
    },
    {
      id: "evt-trunk-treat",
      title: "VDC Annual Trunk or Treat",
      description: "Hundreds of decorated builds, candy for the kids, sound system battles, and the famous VDC Car Limbo contest. Safe, family-friendly trick-or-treating in the Valley.",
      location: "Vintage Faire Mall, Modesto, CA",
      mapsLink: "https://maps.google.com/?q=Vintage+Faire+Mall,+Modesto,+CA",
      flyer: "images/IMG_8362.webp",
      date: "2026-10-31",
      time: "5:00 PM - 9:30 PM",
      rollInTime: "3:30 PM - 4:45 PM",
      category: "show",
      charitySupported: "Central Valley Food Bank",
      registrationEnabled: true,
      featured: false,
      archived: false,
      gallery: []
    },
    {
      id: "evt-spring-revival",
      title: "Spring Revival Car Show",
      description: "VDC's annual season opener showcasing the finest custom cars, imports, lowriders, trucks, and motorcycles in California. Over 30 trophies awarded.",
      location: "Stanislaus County Fairgrounds, Turlock, CA",
      mapsLink: "https://maps.google.com/?q=Stanislaus+County+Fairgrounds,+Turlock,+CA",
      flyer: "images/IMG_8385.webp",
      date: "2026-04-18",
      time: "10:00 AM - 4:00 PM",
      rollInTime: "7:00 AM - 9:30 AM",
      category: "show",
      charitySupported: "Turlock High School Auto Shop Grant",
      registrationEnabled: false,
      featured: false,
      archived: true,
      gallery: [
        "images/IMG_8409.webp",
        "images/IMG_8472.webp",
        "images/IMG_8377.webp"
      ]
    }
  ],
  garage: [
    {
      id: "car-r34-skyline",
      ownerName: "Keigo",
      nickname: "Midnight Godzilla",
      year: 1999,
      make: "Nissan",
      model: "Skyline GT-R R34",
      instagram: "Keigo_R34",
      buildDescription: "Nismo Z-Tune body panels, custom single-turbo conversion, titanium exhaust, HKS intercooler, Link G4+ ECU tuning.",
      mods: [
        "RB26DETT Twin-Turbo (Single Turbo Conversion)",
        "Volk Racing TE37 Forged Wheels (18x10.5)",
        "Ohlins Road & Track Coilovers",
        "HKS T51R Kai Single Turbo Kit",
        "Tuned to 620 whp on E85"
      ],
      awards: "Best JDM at VDC Spring Revival 2026",
      status: "Active",
      image: "images/IMG_8409.webp",
      gallery: [
        "images/IMG_8409.webp",
        "images/IMG_8417.webp"
      ],
      approved: true,
      featured: true,
      category: "jdm"
    },
    {
      id: "car-impala-64",
      ownerName: "Carlos",
      nickname: "Red Velvet",
      year: 1964,
      make: "Chevrolet",
      model: "Impala SS",
      instagram: "Carlos_64Impala",
      buildDescription: "Show-quality candy red paint with ghost pinstriping, custom biscuit-tuck interior, dual chrome alternators, reinforced X-frame, wrapped and molded arms.",
      mods: [
        "327 Chevy Small Block V8",
        "14-inch Chrome 100-Spoke Dayton Wire Wheels",
        "Custom 3-Pump Chrome Hydraulic Setup",
        "Full wrapped frame with custom chrome suspension arms",
        "Custom leather biscuit-tuck upholstery"
      ],
      awards: "Best Lowrider - Modesto Cruise Night 2025",
      status: "Active",
      image: "images/IMG_8472.webp",
      gallery: [
        "images/IMG_8472.webp",
        "images/IMG_8377.webp"
      ],
      approved: true,
      featured: false,
      category: "classic"
    },
    {
      id: "car-shelby-gt500",
      ownerName: "Sarah",
      nickname: "The Predator",
      year: 2021,
      make: "Ford",
      model: "Mustang Shelby GT500",
      instagram: "Sarah_Predator500",
      buildDescription: "Whipple 3.8L supercharger upgrade, carbon fiber track pack wing, custom widebody fenders, Kooks long-tube headers, custom E85 fuel system.",
      mods: [
        "5.2L Predator Supercharged V8",
        "Signature SV104 Forged Monoblock Wheels",
        "MagneRide Active Suspension System",
        "Whipple 3.8L Gen 5 Supercharger Kit",
        "Dyno tuned at 980 hp on E85"
      ],
      awards: "Top Dyno Run at Valley Performance Shootout",
      status: "Active",
      image: "images/IMG_8377.webp",
      gallery: [
        "images/IMG_8377.webp",
        "images/IMG_8417.webp"
      ],
      approved: true,
      featured: false,
      category: "muscle"
    },
    {
      id: "car-pending-supra",
      ownerName: "Marcus",
      nickname: "Silver Bullet",
      year: 1994,
      make: "Toyota",
      model: "Supra Turbo",
      instagram: "Marcus_2JZ",
      buildDescription: "Clean daily-drivable MK4 Supra build focusing on response and aesthetic. Single turbo conversion, stock body clean lines.",
      mods: [
        "2JZ-GTE Engine",
        "CCW Classic Wheels (18x9.5 / 18x11)",
        "Precision 6870 Single Turbo Kit",
        "HKS Silent Hi-Power Exhaust"
      ],
      awards: "",
      status: "Under Construction",
      image: "images/IMG_8385.webp",
      gallery: [],
      approved: false,
      featured: false,
      category: "jdm"
    }
  ],
  announcements: [
    {
      id: "ann-welcome",
      title: "VDC Portal Rebuild Complete!",
      content: "Welcome to the all-new Valley Dream Car online garage. All members' rides, events, calendar schedules, and merchandise are now fully dynamic. Explore, RSVP to events, and submit your vehicle directly from our homepage. Built from Modesto for the 209!",
      type: "Update",
      date: "2026-06-25",
      pinned: true,
      archived: false,
      scheduledDate: null
    },
    {
      id: "ann-toys-fortots",
      title: "VDC Toys for Tots Charity Drive Partners with Local Firehouses",
      content: "For this upcoming winter season, VDC is scaling our charity operations. We will be partnering with Modesto, Turlock, and Stockton fire stations for a collaborative Cruise Night Toy Drive. All proceeds and toys will go to under-privileged kids in the Central Valley. Details to follow in August.",
      type: "News",
      date: "2026-06-20",
      pinned: false,
      archived: false,
      scheduledDate: null
    },
    {
      id: "ann-sponsor-deal",
      title: "Sponsor Spotlight: 15% off at Detailing Studio 209",
      content: "We are thrilled to announce that Detailing Studio 209 is offering all active VDC members a 15% discount on full paint corrections and ceramic coatings. Make sure to show your dynamic RSVP ticket or club member profile at check-in!",
      type: "Sponsor",
      date: "2026-06-15",
      pinned: false,
      archived: false,
      scheduledDate: null
    }
  ],
  sponsors: [
    {
      id: "spn-detailing-209",
      name: "Detailing Studio 209",
      logo: "images/logo.png",
      description: "Modesto's premier paint correction and ceramic coating specialists. Keeping the Valley's cars glassy.",
      website: "https://example.com/detailing209",
      discounts: "15% off full detailing and paint corrections",
      socialLinks: {
        instagram: "detailing_studio_209"
      },
      sortOrder: 1,
      featured: true
    },
    {
      id: "spn-valley-perf",
      name: "Valley Performance",
      logo: "images/logo.png",
      description: "Dyno tuning, engine building, and custom turbo fabrication for domestic muscle and high-performance imports.",
      website: "https://example.com/valleyperformance",
      discounts: "10% off dyno tuning slots",
      socialLinks: {
        instagram: "valley_performance_tuning"
      },
      sortOrder: 2,
      featured: true
    },
    {
      id: "spn-mchenry-bowl",
      name: "McHenry Bowl Modesto",
      logo: "images/logo.png",
      description: "Proud hosts and friends of Modesto's cruise nights. Family bowling, food, and community gatherings since 1960.",
      website: "https://example.com/mchenrybowl",
      discounts: "Buy 1 game get 1 free on cruise event nights",
      socialLinks: {
        facebook: "mchenrybowl"
      },
      sortOrder: 3,
      featured: false
    }
  ],
  merchandise: [
    {
      id: "vdc-91-racing-tee",
      name: "Valley Dreamcar '91 Racing T-Shirt",
      description: "Retro layout featuring classic line-art sports car drafting blueprints and technical specifications. Heavyweight cotton.",
      price: 24.99,
      image: "images/logo.png",
      shopifyUrl: "https://shopify.com/vdc-91-racing-tee",
      enabled: true,
      featured: true
    },
    {
      id: "vdc-y2k-tee",
      name: "ValleyDreamCar Y2K Graphic Tee",
      description: "Cyberpunk-inspired aesthetic featuring a dual chrome logo on the chest and an oversized drift graphic layout on the back.",
      price: 31.99,
      image: "images/logo.png",
      shopifyUrl: "",
      enabled: true,
      featured: true
    },
    {
      id: "vdc-retro-gothic-tee",
      name: "Valley Graphic Gothic Tee",
      description: "A retro black metal gothic typography shirt spelling out 'Valley' in a custom metal logo styling. Heavy brushed wash finish.",
      price: 24.99,
      image: "images/logo.png",
      shopifyUrl: "",
      enabled: true,
      featured: false
    },
    {
      id: "vdc-whip-decal-pack",
      name: "\"Drip for the Whip\" Decal Pack",
      description: "High-quality die-cut vinyl stickers including our core script, badge, and gothic logos. UV-protected and weatherproof.",
      price: 9.99,
      image: "images/logo.png",
      shopifyUrl: "",
      enabled: true,
      featured: false
    }
  ],
  gallery: [
    {
      id: "gal-1",
      image: "images/IMG_8409.webp",
      caption: "VDC Skyline on McHenry Ave",
      tagEvent: "Cruising McHenry Night Run",
      tagVehicle: "1999 Nissan Skyline GT-R R34"
    },
    {
      id: "gal-2",
      image: "images/IMG_8472.webp",
      caption: "1964 Impala Lowrider hydraulic display",
      tagEvent: "Graffiti USA Museum Meet",
      tagVehicle: "1964 Chevrolet Impala SS"
    },
    {
      id: "gal-3",
      image: "images/IMG_8377.webp",
      caption: "Shelby GT500 parked at fairgrounds",
      tagEvent: "Spring Revival Car Show",
      tagVehicle: "2021 Ford Mustang Shelby GT500"
    }
  ],
  rsvps: [
    {
      id: "rsvp-1",
      eventId: "evt-graffiti-meet",
      eventName: "Graffiti USA Museum Meet",
      name: "Alex Johnson",
      email: "alex@example.com",
      car: "1993 Toyota MR2 Turbo",
      group: "MR2 Valley Crew",
      ticketId: "TKT-827361"
    },
    {
      id: "rsvp-2",
      eventId: "evt-mchenry-cruise",
      eventName: "Cruising McHenry Night Run",
      name: "Danny Ramirez",
      email: "danny@example.com",
      car: "1972 Chevrolet Chevelle",
      group: "Central Valley Muscle",
      ticketId: "TKT-192837"
    }
  ],
  analytics: {
    totalVisitors: 8432,
    uniqueSessionsCount: 1482,
    pageViews: {
      home: 24892,
      events: 14820,
      garage: 9104,
      announcements: 5218,
      gallery: 6842,
      merch: 4322,
      about: 3410,
      contact: 2890
    },
    popularVehicles: {
      "car-r34-skyline": 842,
      "car-impala-64": 528,
      "car-shelby-gt500": 612
    },
    registrations: {
      "evt-graffiti-meet": 142,
      "evt-mchenry-cruise": 88,
      "evt-trunk-treat": 210
    },
    memberGrowth: [
      { date: "Jan", count: 910 },
      { date: "Feb", count: 980 },
      { date: "Mar", count: 1040 },
      { date: "Apr", count: 1120 },
      { date: "May", count: 1190 },
      { date: "Jun", count: 1250 }
    ],
    dailyTraffic: [
      { date: "Jun 20", visits: 124, pageviews: 452 },
      { date: "Jun 21", visits: 138, pageviews: 489 },
      { date: "Jun 22", visits: 165, pageviews: 512 },
      { date: "Jun 23", visits: 182, pageviews: 610 },
      { date: "Jun 24", visits: 198, pageviews: 642 },
      { date: "Jun 25", visits: 215, pageviews: 710 },
      { date: "Jun 26", visits: 242, pageviews: 789 }
    ],
    pageVisitsLog: []
  }
};

// 2. DATABASE HELPER CLASS
class VdcDatabase {
  constructor() {
    this.data = null;
    this.init();
  }

  init() {
    const saved = localStorage.getItem(LOCAL_STORAGE_DB_KEY);
    if (saved) {
      try {
        this.data = JSON.parse(saved);
        // Migration: Reset database if it contains legacy assets references
        const dataStr = JSON.stringify(this.data);
        if (dataStr.includes('assets/')) {
          console.warn("Legacy assets references detected in local storage. Resetting database to use images/ directory.");
          this.resetToDefaults();
          return;
        }
        let changed = false;
        if (this.data.settings && this.data.settings.contactInfo) {
          if (this.data.settings.contactInfo.discordInvite !== "https://discord.gg/NwzWMrfEaR") {
            this.data.settings.contactInfo.discordInvite = "https://discord.gg/NwzWMrfEaR";
            changed = true;
          }
        }
        if (this.data.settings && this.data.settings.visibleSections) {
          if (this.data.settings.visibleSections.merch !== false) {
            this.data.settings.visibleSections.merch = false;
            changed = true;
          }
        }
        Object.keys(DEFAULT_DATABASE).forEach(key => {
          if (!this.data[key]) {
            this.data[key] = DEFAULT_DATABASE[key];
            changed = true;
          }
        });
        if (changed) this.save();
      } catch (e) {
        console.error("Failed to parse VDC database. Resetting to defaults.", e);
        this.resetToDefaults();
      }
    } else {
      this.resetToDefaults();
    }
  }

  save() {
    localStorage.setItem(LOCAL_STORAGE_DB_KEY, JSON.stringify(this.data));
  }

  resetToDefaults() {
    this.data = JSON.parse(JSON.stringify(DEFAULT_DATABASE));
    this.save();
  }

  exportBackup() {
    return JSON.stringify(this.data, null, 2);
  }

  importBackup(jsonString) {
    try {
      const parsed = JSON.parse(jsonString);
      if (parsed.settings && parsed.events && parsed.garage) {
        this.data = parsed;
        this.save();
        return true;
      }
      return false;
    } catch (e) {
      console.error("Invalid backup format", e);
      return false;
    }
  }

  // --- COLLECTION CRUD HELPERS ---

  // Settings
  getSettings() {
    return this.data.settings;
  }
  updateSettings(newSettings) {
    this.data.settings = { ...this.data.settings, ...newSettings };
    this.save();
    return this.data.settings;
  }

  // Events
  getEvents(includeArchived = true) {
    if (includeArchived) return this.data.events;
    return this.data.events.filter(e => !e.archived);
  }
  getEventById(id) {
    return this.data.events.find(e => e.id === id);
  }
  addEvent(event) {
    event.id = event.id || `evt-${Date.now()}`;
    this.data.events.push(event);
    this.save();
    return event;
  }
  updateEvent(id, updatedFields) {
    const idx = this.data.events.findIndex(e => e.id === id);
    if (idx !== -1) {
      this.data.events[idx] = { ...this.data.events[idx], ...updatedFields };
      this.save();
      return this.data.events[idx];
    }
    return null;
  }
  deleteEvent(id) {
    const initialLen = this.data.events.length;
    this.data.events = this.data.events.filter(e => e.id !== id);
    this.save();
    return this.data.events.length < initialLen;
  }

  // Garage (Member cars)
  getGarageCars(approvedOnly = true) {
    if (approvedOnly) return this.data.garage.filter(c => c.approved);
    return this.data.garage;
  }
  getCarById(id) {
    return this.data.garage.find(c => c.id === id);
  }
  addCar(car) {
    car.id = car.id || `car-${Date.now()}`;
    this.data.garage.push(car);
    this.save();
    return car;
  }
  updateCar(id, updatedFields) {
    const idx = this.data.garage.findIndex(c => c.id === id);
    if (idx !== -1) {
      this.data.garage[idx] = { ...this.data.garage[idx], ...updatedFields };
      this.save();
      return this.data.garage[idx];
    }
    return null;
  }
  deleteCar(id) {
    const initialLen = this.data.garage.length;
    this.data.garage = this.data.garage.filter(c => c.id !== id);
    this.save();
    return this.data.garage.length < initialLen;
  }

  // Announcements
  getAnnouncements(includeArchived = false) {
    if (includeArchived) return this.data.announcements;
    return this.data.announcements.filter(a => !a.archived);
  }
  addAnnouncement(ann) {
    ann.id = ann.id || `ann-${Date.now()}`;
    this.data.announcements.push(ann);
    this.save();
    return ann;
  }
  updateAnnouncement(id, updatedFields) {
    const idx = this.data.announcements.findIndex(a => a.id === id);
    if (idx !== -1) {
      this.data.announcements[idx] = { ...this.data.announcements[idx], ...updatedFields };
      this.save();
      return this.data.announcements[idx];
    }
    return null;
  }
  deleteAnnouncement(id) {
    this.data.announcements = this.data.announcements.filter(a => a.id !== id);
    this.save();
  }

  // Sponsors
  getSponsors() {
    return [...this.data.sponsors].sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
  }
  addSponsor(sponsor) {
    sponsor.id = sponsor.id || `spn-${Date.now()}`;
    sponsor.sortOrder = sponsor.sortOrder || (this.data.sponsors.length + 1);
    this.data.sponsors.push(sponsor);
    this.save();
    return sponsor;
  }
  updateSponsor(id, updatedFields) {
    const idx = this.data.sponsors.findIndex(s => s.id === id);
    if (idx !== -1) {
      this.data.sponsors[idx] = { ...this.data.sponsors[idx], ...updatedFields };
      this.save();
      return this.data.sponsors[idx];
    }
    return null;
  }
  deleteSponsor(id) {
    this.data.sponsors = this.data.sponsors.filter(s => s.id !== id);
    this.save();
  }

  // Merchandise
  getMerch(enabledOnly = true) {
    if (enabledOnly) return this.data.merchandise.filter(m => m.enabled);
    return this.data.merchandise;
  }
  addMerchItem(item) {
    item.id = item.id || `merch-${Date.now()}`;
    this.data.merchandise.push(item);
    this.save();
    return item;
  }
  updateMerchItem(id, updatedFields) {
    const idx = this.data.merchandise.findIndex(m => m.id === id);
    if (idx !== -1) {
      this.data.merchandise[idx] = { ...this.data.merchandise[idx], ...updatedFields };
      this.save();
      return this.data.merchandise[idx];
    }
    return null;
  }
  deleteMerchItem(id) {
    this.data.merchandise = this.data.merchandise.filter(m => m.id !== id);
    this.save();
  }

  // Gallery
  getGalleryPhotos() {
    return this.data.gallery;
  }
  addGalleryPhoto(photo) {
    photo.id = photo.id || `gal-${Date.now()}`;
    this.data.gallery.push(photo);
    this.save();
    return photo;
  }
  deleteGalleryPhoto(id) {
    this.data.gallery = this.data.gallery.filter(g => g.id !== id);
    this.save();
  }

  // RSVPs
  getRSVPs() {
    return this.data.rsvps;
  }
  addRSVP(rsvp) {
    rsvp.id = rsvp.id || `rsvp-${Date.now()}`;
    rsvp.ticketId = rsvp.ticketId || `TKT-${Math.floor(100000 + Math.random() * 900000)}`;
    this.data.rsvps.push(rsvp);
    if (this.data.analytics && this.data.analytics.registrations) {
      this.data.analytics.registrations[rsvp.eventId] = (this.data.analytics.registrations[rsvp.eventId] || 0) + 1;
    }
    this.save();
    return rsvp;
  }

  // Analytics
  getAnalytics() {
    return this.data.analytics;
  }
  trackVisit(pagePath, isNewSession) {
    if (!this.data.analytics) {
      this.data.analytics = {
        totalVisitors: 0,
        uniqueSessionsCount: 0,
        pageViews: {},
        popularVehicles: {},
        registrations: {},
        memberGrowth: [],
        dailyTraffic: [],
        pageVisitsLog: []
      };
    }
    
    // Safety checks
    if (!this.data.analytics.pageViews) this.data.analytics.pageViews = {};
    if (!this.data.analytics.dailyTraffic) this.data.analytics.dailyTraffic = [];
    if (!this.data.analytics.pageVisitsLog) this.data.analytics.pageVisitsLog = [];

    // Increment pageviews and visitors
    this.data.analytics.pageViews[pagePath] = (this.data.analytics.pageViews[pagePath] || 0) + 1;
    this.data.analytics.totalVisitors = (this.data.analytics.totalVisitors || 0) + 1;

    if (isNewSession) {
      this.data.analytics.uniqueSessionsCount = (this.data.analytics.uniqueSessionsCount || 0) + 1;
    }

    // Log the visit with timestamp
    const now = new Date();
    const timestamp = now.toISOString();
    this.data.analytics.pageVisitsLog.push({
      timestamp,
      pagePath,
      isNewSession: !!isNewSession
    });

    // Keep log limited to last 500 visits to save storage
    if (this.data.analytics.pageVisitsLog.length > 500) {
      this.data.analytics.pageVisitsLog.shift();
    }

    // Update daily traffic for today
    const dateStr = now.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); // e.g. "Jun 27"
    let todayTraffic = this.data.analytics.dailyTraffic.find(t => t.date === dateStr);

    if (todayTraffic) {
      todayTraffic.pageviews += 1;
      if (isNewSession) todayTraffic.visits += 1;
    } else {
      this.data.analytics.dailyTraffic.push({
        date: dateStr,
        visits: isNewSession ? 1 : 0,
        pageviews: 1
      });
      if (this.data.analytics.dailyTraffic.length > 7) {
        this.data.analytics.dailyTraffic.shift();
      }
    }

    this.save();
  }
  trackVehicleView(carId) {
    if (this.data.analytics && this.data.analytics.popularVehicles) {
      this.data.analytics.popularVehicles[carId] = (this.data.analytics.popularVehicles[carId] || 0) + 1;
      this.save();
    }
  }
}

window.VDC_DB = new VdcDatabase();
