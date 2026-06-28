# Valley Dream Car (VDC)

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

**Valley Dream Car (VDC)** is the premier car culture platform for California's Central Valley automotive community. Built by enthusiasts for enthusiasts, VDC hosts family-friendly meets, tracks members' builds in a virtual garage, supports local automotive charities, and fosters positive car culture (JDM, Muscle, Euro, Lowriders, and Classics) while actively opposing street takeovers and reckless driving.

---

## 🚀 Features

* **Interactive Event Registry**: Explore and RSVP for upcoming meets, cruises, and shows (e.g., Modesto's historic McHenry strip cruises).
* **Community Garage**: A showcase of custom member builds with spec sheets, descriptions, and galleries.
* **Announcements & Countdowns**: Dynamic countdown widgets and banner alerts highlighting the next major car culture event.
* **Admin Control Center**: Built-in administration dashboard (`admin.html`) enabling dynamic modification of events, announcements, site settings, and sponsor records.
* **Modern Aesthetic**: Dark-themed UI with custom cursors, glowing accents, neon status borders, and interactive transitions.
* **Local Persistence Layer**: Integrated database layer (`db.js`) that seeds default records and persists all administrative updates to browser `localStorage` dynamically.

---

## 🛠️ Tech Stack

* **Frontend Structure**: Semantic HTML5
* **Styling**: Vanilla CSS3 (Custom properties/variables, flexbox/grid, custom cursors, animations)
* **Client Logic**: Vanilla JavaScript (ES6+ Modules, state management, form handers, DOM manipulation)
* **Local Data**: `localStorage` (Structured seed data + read/write operations in `db.js`)

---

## 📁 Project Structure

```text
├── index.html           # Main visitor page (Hero, Events, Garage, About, Contact)
├── styles.css           # Styling for main visitor page
├── admin.html           # Management portal for events, builds, and settings
├── admin.js             # Client dashboard logic (event and data management)
├── admin-styles.css     # Styling for administration dashboard
├── app.js               # Visitor site logic (routing, localStorage sync, builds rendering)
├── db.js                # Database layer & default seed data
├── images/              # Media folder (logos, flyers, build images)
├── .gitignore           # Excludes local environments, logs, and temp archives
└── .env.example         # Template configuration for Supabase integration
```

---

## 💻 Getting Started

Since the application runs entirely in the browser, you can launch it locally without heavy compilation:

1. **Clone the Repository**:
   ```bash
   git clone https://github.com/TylerSparksDev/Valley-Dream-Car.git
   cd Valley-Dream-Car
   ```
2. **Launch the Application**:
   * Open [index.html](file:///index.html) directly in any modern browser.
   * *Alternatively*, run a local development server for a better experience:
     ```bash
     # Using Python
     python -m http.server 8000
     
     # Or using Node.js (npx)
     npx serve
     ```
3. **Access Admin Portal**:
   * Navigate to `admin.html` (e.g., `http://localhost:8000/admin.html`) to manage site state. Changes persist in your browser's local storage.

---

## 🔮 Future Milestones

* **Supabase Integration**: Move from local browser storage to a centralized Postgres database with Supabase. Integrate Supabase Auth to secure the administration portal.
* **Cloudflare Pages Deployment**: Connect the repository to Cloudflare Pages for global, low-latency, CDN-backed static hosting and automated CI/CD deployments on git push.

---

## 📄 License

Distributed under the MIT License. See [LICENSE](file:///LICENSE) for details.
