# 🥋 BJJ Technique Locker — PRIMO BJJ München

> **Private Web-App** für PRIMO BJJ München zur Verwaltung, Anzeige und Analyse von Brazilian Jiu-Jitsu Techniken.

![PRIMO BJJ](https://img.shields.io/badge/PRIMO_BJJ-München-gold?style=for-the-badge)
![React](https://img.shields.io/badge/React-18-blue?style=for-the-badge&logo=react)
![Tailwind](https://img.shields.io/badge/Tailwind-CSS-38bdf8?style=for-the-badge&logo=tailwind-css)
![Cloudflare](https://img.shields.io/badge/Cloudflare-Workers%20%2B%20D1%20%2B%20R2-orange?style=for-the-badge&logo=cloudflare)
![Deployed](https://img.shields.io/badge/Deployed-Cloudflare_Pages-success?style=for-the-badge)

---

## 🏗️ High-Level Architektur

```
┌─────────────────────────────────────────────────────────────────────┐
│                        PRIMO BJJ App                                │
│                    (React 18 + Vite + Tailwind)                     │
│                    Deployed: Cloudflare Pages                       │
└──────────────────────────┬──────────────────────────────────────────┘
                           │
          ┌────────────────┼────────────────┐
          │                │                │
          ▼                ▼                ▼
┌─────────────────┐ ┌────────────┐ ┌──────────────────┐
│  Cloudflare R2  │ │  Cloudflare│ │  Cloudflare D1   │
│  (Video Storage)│ │  Workers   │ │  (SQLite DB)     │
│                 │ │  auth-api  │ │                  │
│ • BJJ Videos    │ │            │ │ • users          │
│   (.mp4 files)  │ │ REST API:  │ │ • sessions       │
│ • Public CDN    │ │ /api/auth/ │ │ • verification_  │
│   Streaming     │ │ /api/admin/│ │   codes          │
│                 │ │ /api/      │ │ • analytics_     │
└─────────────────┘ │ analytics/ │ │   events         │
                    │ /api/      │ │ • training_logs  │
                    │ training-  │ │ • newsletter_    │
                    │ log/       │ │   logs           │
                    └─────┬──────┘ └──────────────────┘
                          │
                          ▼
                  ┌───────────────┐
                  │  Resend API   │
                  │ (Email-Versand│
                  │  via resend.  │
                  │  com)         │
                  │               │
                  │ • Verify Code │
                  │ • Magic Link  │
                  │ • Admin Notif.│
                  │ • Newsletter  │
                  └───────────────┘

─────────────────────────────────────────────────────────────────────
FRONTEND KOMPONENTEN-STRUKTUR
─────────────────────────────────────────────────────────────────────

App.jsx
├── AuthProvider (AuthContext)
│   └── AuthenticatedApp
│       ├── SplashScreen          (einmalig pro Session)
│       ├── LoginScreen           (Email → Code → Magic Link)
│       │
│       ├── [View: main]
│       │   ├── Header            (Logo, Suche, User-Info)
│       │   ├── [Training Analytics Button]
│       │   ├── [Admin Dashboard Button]  ← nur für Admins
│       │   ├── IconNavigation    (Kategorie-Filter)
│       │   └── TechniqueProvider (TechniqueContext)
│       │       ├── Banner        (editierbar via GitHub)
│       │       ├── CategoryAccordion (Guard/Pass/Sweep/...)
│       │       │   └── TakeDownView  (nur für TakeDown)
│       │       │       ├── TakeDownFilter  (Hips/Arms/Legs/Sacrifice/Other)
│       │       │       └── TakeDownAccordion (gruppierte Varianten)
│       │       ├── TechniqueCard (Video-Player + Actions)
│       │       ├── Training Schedule (Bild)
│       │       └── UpcomingEvents (aus events.json)
│       │
│       ├── [View: training]      ← Admin only
│       │   └── TrainingLog       (Mat Log + Analytics Dashboard)
│       │
│       └── [View: admin]         ← Admin only
│           └── AdminDashboard    (User-Mgmt + Analytics + Newsletter)
```

---

## ✨ Features (aktueller Stand)

### 🔐 Authentifizierung & Sicherheit
| Feature | Status | Details |
|---------|--------|---------|
| Email-Verifizierung | ✅ | 6-stelliger Code, 15 Min gültig |
| Magic Link Login | ✅ | Nach Admin-Approval, 24h gültig, einmalig |
| JWT Sessions | ✅ | 60 Tage Gültigkeit |
| Admin-Approval Flow | ✅ | Neuer User → Code → Admin-Email → Approval → Magic Link |
| Namensfeld bei Registrierung | ✅ | Optional, hilft Admin bei Identifikation |
| Rate Limiting (Newsletter) | ✅ | Max 1 Newsletter/Stunde |

### 🥋 Techniken & Videos
| Feature | Status | Details |
|---------|--------|---------|
| **82 Techniken** gesamt | ✅ | Guard, Pass, Sweep, Mount, Side Control, Back, Submissions, TakeDown |
| Cloudflare R2 Video-Streaming | ✅ | CDN-optimiertes Streaming |
| Favoriten-System | ✅ | LocalStorage-basiert ❤️ |
| Bookmark-Funktion | ✅ | LocalStorage-basiert ⭐ |
| Download-Tracking | ✅ | Markierung als offline verfügbar ⬇️ |
| Suche | ✅ | Echtzeit-Suche über alle Techniken 🔍 |
| NEW Badge | ✅ | Automatisch für Techniken < 7 Tage alt |
| Tag-basierte Filterung | ✅ | Techniken erscheinen in mehreren Kategorien |

### 🥋 TakeDown-System (speziell)
| Feature | Status | Details |
|---------|--------|---------|
| Mechanik-Filter | ✅ | All / Hips / Arms / Legs / Sacrifice / Other |
| Gruppen-Accordion | ✅ | Techniken nach Name gruppiert (z.B. "Sumi Gaeshi") |
| Mechanik-Badges | ✅ | Farbkodiert pro Typ |
| NEW Badge auf Gruppen-Ebene | ✅ | Pulse-Animation wenn Gruppe < 7 Tage alt |
| **33 TakeDown-Techniken** | ✅ | Hips(2) / Arms(6) / Legs(7) / Sacrifice(4) / Other(14) |

### 📊 Training Analytics (Admin)
| Feature | Status | Details |
|---------|--------|---------|
| Mat Log / Training Diary | ✅ | Session-Typen: Gi Basic, Gi BJJ, Gi Takedown, Sparring, OpenMat, Custom |
| Donut Chart (Gi vs NoGi) | ✅ | SVG-basiert, keine externe Bibliothek |
| Monats-Timeline | ✅ | 6 Monate zurück + 6 Monate voraus |
| Kalorien-Berechnung | ✅ | ~700 kcal/h, manuell anpassbar |
| Cloudflare D1 Persistenz | ✅ | User-spezifische Logs |

### ⚙️ Admin Dashboard
| Feature | Status | Details |
|---------|--------|---------|
| User-Verwaltung | ✅ | Approve / Suspend / Delete / Extend Access |
| Activity Analytics | ✅ | app_open, video_view, category_view, login |
| Daily Active Users Chart | ✅ | Letzte 7 Tage |
| Newsletter-Versand | ✅ | HTML-Email an alle aktiven User via Resend |
| Newsletter History | ✅ | Alle Versendungen geloggt in D1 |
| Delete User | ✅ | Doppelte Bestätigung, löscht alle User-Daten |

### 🎨 UI/UX
| Feature | Status | Details |
|---------|--------|---------|
| Dark Theme | ✅ | PRIMO BJJ Branding (Schwarz/Gold/Rot) |
| Mobile-First | ✅ | Optimiert für Smartphones |
| Splash Screen | ✅ | Einmalig pro Browser-Session |
| Banner | ✅ | Editierbar direkt via GitHub |
| Upcoming Events | ✅ | Editierbar via `public/data/events.json` auf GitHub |
| Training Schedule | ✅ | Bild-basiert (`public/images/schedule.png`) |
| PWA-ready | ✅ | Installierbar auf Mobilgeräten |

---

## 🗂️ Projekt-Struktur

```
bjj-app/
├── src/
│   ├── App.jsx                          # Root: Auth-Flow, View-Routing
│   ├── main.jsx                         # Entry Point
│   ├── index.css                        # Tailwind Base Styles
│   │
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Header.jsx               # Logo, Suche, User-Info
│   │   │   └── IconNavigation.jsx       # Kategorie-Icons Navigation
│   │   ├── categories/
│   │   │   └── CategoryAccordion.jsx    # Ausklappbare Kategorien
│   │   ├── takedown/
│   │   │   ├── TakeDownView.jsx         # TakeDown Hauptansicht
│   │   │   ├── TakeDownFilter.jsx       # Mechanik-Filter Buttons
│   │   │   └── TakeDownAccordion.jsx    # Gruppen-Accordion mit Varianten
│   │   ├── techniques/
│   │   │   └── TechniqueCard.jsx        # Video-Karte + Actions + NEW Badge
│   │   ├── AdminDashboard.jsx           # User-Mgmt, Analytics, Newsletter
│   │   ├── TrainingLog.jsx              # Mat Log + Donut Chart + Timeline
│   │   ├── UpcomingEvents.jsx           # Events aus events.json
│   │   ├── Banner.jsx                   # Editierbares Banner
│   │   ├── LoginScreen.jsx              # Email → Code → Warten auf Approval
│   │   └── SplashScreen.jsx             # Intro-Animation
│   │
│   ├── context/
│   │   ├── AuthContext.jsx              # Auth-State, JWT, Magic Link
│   │   └── TechniqueContext.jsx         # Techniken-State, Filter, Suche
│   │
│   ├── data/
│   │   └── mockTechniques.js            # ← HIER Techniken bearbeiten!
│   │
│   └── utils/
│       └── analytics.js                 # Tracking-Hilfsfunktionen
│
├── workers/                             # Cloudflare Worker (Backend)
│   ├── auth-api.js                      # Haupt-API (alle Endpoints)
│   ├── wrangler.toml                    # Worker-Konfiguration
│   ├── schema.sql                       # D1 Basis-Schema
│   ├── schema-analytics.sql             # Analytics-Tabelle
│   ├── schema-analytics-update.sql      # Analytics metadata-Spalte
│   ├── schema-training-logs.sql         # Training Logs Tabelle
│   ├── schema-verification-codes-update.sql  # Verification metadata
│   └── migrations/
│       └── add-newsletter-logs.sql      # Newsletter Logs Tabelle
│
├── public/
│   ├── data/
│   │   └── events.json                  # ← Events hier bearbeiten (GitHub)
│   └── images/
│       ├── schedule.png                 # Trainingsplan-Bild
│       ├── logo_splas_neu.png           # Splash Screen Logo
│       ├── Mount.png                    # Kategorie-Icon
│       ├── Sweep.png                    # Kategorie-Icon
│       └── ...                          # Weitere Icons
│
├── index.html
├── vite.config.js
├── tailwind.config.js                   # PRIMO BJJ Farben
├── package.json
└── .env                                 # VITE_WORKER_URL (nicht committen!)
```

---

## 🚀 Schnellstart (Lokale Entwicklung)

### Voraussetzungen
- **Node.js** v18+ → [nodejs.org](https://nodejs.org/)

### Installation & Start

```bash
# 1. In den Projektordner wechseln
cd bjj-app

# 2. Dependencies installieren
npm install

# 3. Development Server starten
npm run dev
```

→ App läuft auf [http://localhost:5173](http://localhost:5173)

### Build für Production

```bash
npm run build    # Erstellt dist/ Ordner
npm run preview  # Lokale Vorschau des Builds
```

---

## 🌐 Deployment

### Frontend → Cloudflare Pages
- **Build command:** `npm run build`
- **Build output:** `dist`
- **Root directory:** `bjj-app` (falls im Unterordner)
- **Auto-Deploy:** Bei jedem Git Push auf `main`

### Backend → Cloudflare Worker
```bash
cd workers
wrangler deploy
```

### Datenbank-Migrationen (einmalig)
```bash
# Basis-Schema
wrangler d1 execute bjj-auth-db --file=./workers/schema.sql

# Analytics
wrangler d1 execute bjj-auth-db --file=./workers/schema-analytics.sql
wrangler d1 execute bjj-auth-db --file=./workers/schema-analytics-update.sql

# Training Logs
wrangler d1 execute bjj-auth-db --file=./workers/schema-training-logs.sql

# Newsletter Logs
wrangler d1 execute bjj-auth-db --file=./workers/migrations/add-newsletter-logs.sql
```

---

## 📹 Techniken hinzufügen

### Normale Techniken (Guard, Pass, Sweep, etc.)

Datei: **`src/data/mockTechniques.js`**

```javascript
{
  id: '86',                          // Nächste freie ID
  title: 'Deep Half - Technique 7',
  description: 'Kurze Beschreibung',
  category: 'guard',                 // guard | pass | sweep | mount | side | back | submissions | takedown
  subCategory: 'Deep Half',
  videoId: 'DeepHalf_Technique_7.mp4',
  videoUrl: `${R2_BASE_URL}/DeepHalf_Technique_7.mp4`,
  tags: ['Deep Half', 'Guard', 'Sweep'],
  dateAdded: '2026-12-30',           // Heutiges Datum → NEW Badge für 7 Tage
  month: '2026-12',
}
```

### TakeDown-Techniken (mit Mechanik-Filter)

**Wichtig:** Neue TakeDown-Techniken **ganz oben** einfügen (niedrige IDs = oben angezeigt)!

```javascript
{
  id: '1',                           // Neue Techniken bekommen IDs 1-X
  title: 'Sumi Gaeshi - Neue Variante',
  description: 'Beschreibung',
  category: 'takedown',
  subCategory: 'TakeDown',          // IMMER "TakeDown" — nicht den Technik-Namen!
  variant: 'Neue Variante',
  mechanicType: 'sacrifice',        // hips | arms | legs | sacrifice | uncategorized
  videoId: 'TakeDown_Technique_34.mp4',
  videoUrl: `${R2_BASE_URL}/TakeDown_Technique_34.mp4`,
  tags: ['TakeDown', 'Sumi Gaeshi', 'Sacrifice Technique'],
  dateAdded: '2026-12-30',
}
```

**Detaillierte Anleitung:** [`TAKEDOWN-WORKFLOW.md`](./TAKEDOWN-WORKFLOW.md)

---

## 📅 Events verwalten

Bearbeite direkt auf GitHub: **`public/data/events.json`**

```json
{
  "id": 5,
  "title": "New Year Open Mat",
  "date": "2027-01-05",
  "time": "11:00",
  "description": "Open Mat zum Jahresstart",
  "icon": "🎉",
  "color": "gold"
}
```

Farben: `red` | `gold` | `blue` | `green` | `purple`

**Anleitung:** [`EVENTS-GITHUB-ANLEITUNG.md`](./EVENTS-GITHUB-ANLEITUNG.md)

---

## 🎨 Kategorien

| Icon | Kategorie | Techniken | Unterkategorien |
|------|-----------|-----------|-----------------|
| 🛡️ | **GUARD** | ~20 | Z Guard, 50/50, Octopus, Half-lasso, Spider Lasso, Deep Half |
| 🏃 | **PASS** | ~10 | Toreando, Knee Slice, Leg Drag, etc. |
| 🔄 | **SWEEP** | ~8 | Aus verschiedenen Guards |
| 🏔️ | **MOUNT** | ~5 | Mount-Positionen |
| 🔄 | **SIDE CONTROL** | ~9 | Side Control, North South, Knee on Belly |
| 🔙 | **BACK** | ~4 | Back Control, Turtle |
| ⚔️ | **SUBMISSIONS** | ~8 | Armlocks, Chokes, Leglocks |
| 🥋 | **TAKEDOWN** | **33** | Hips(2) / Arms(6) / Legs(7) / Sacrifice(4) / Other(14) |

**Gesamt: 82 Techniken**

---

## 🔧 Tech-Stack

| Layer | Technologie | Zweck |
|-------|-------------|-------|
| **Frontend** | React 18 + Vite | UI Framework + Build Tool |
| **Styling** | Tailwind CSS v3 | Utility-First CSS |
| **Icons** | Lucide React | Icon-Bibliothek |
| **State** | React Context API | Globaler State (Auth + Techniken) |
| **Backend** | Cloudflare Workers | Serverless API |
| **Database** | Cloudflare D1 (SQLite) | User-Daten, Analytics, Logs |
| **Video/Files** | Cloudflare R2 | Video-Storage + CDN |
| **Email** | Resend API | Verifizierung, Magic Link, Newsletter |
| **Hosting** | Cloudflare Pages | Frontend-Deployment |
| **Auth** | JWT (HMAC SHA-256) | Sessions, Magic Links |
| **Persistence** | LocalStorage | Favoriten, Bookmarks, Downloads |

---

## 🔑 Environment Variables

Datei: **`.env`** (nicht ins Git committen!)

```env
VITE_WORKER_URL=https://bjj-auth-api.DEIN-ACCOUNT.workers.dev
```

Worker-Secrets (via `wrangler secret put`):
```
JWT_SECRET          # Für JWT Token Signierung
RESEND_API_KEY      # Für Email-Versand
ADMIN_EMAIL         # Admin-Benachrichtigungen
```

---

## 🗄️ Datenbank-Schema (Cloudflare D1)

```sql
users                  -- Email, Status (pending/active/suspended), isAdmin, Name
sessions               -- JWT Tokens, Expiry
verification_codes     -- 6-stellige Codes + metadata (Name, isNewUser)
analytics_events       -- event_type, user_email, date, metadata (JSON)
training_logs          -- user_email, date, session_type, duration, gi_type, calories
newsletter_logs        -- sent_at, subject, recipient_count, sent_by
```

---

## 📡 API Endpoints (Cloudflare Worker)

### Auth
| Method | Endpoint | Beschreibung |
|--------|----------|--------------|
| POST | `/api/auth/request-verification` | Verifizierungscode senden |
| POST | `/api/auth/verify-code` | Code prüfen + Session erstellen |
| POST | `/api/auth/check-status` | Session-Status prüfen (kein neuer Code) |
| GET | `/api/auth/magic-login` | Magic Link Token einlösen |
| POST | `/api/auth/validate` | JWT Token validieren |

### Admin
| Method | Endpoint | Beschreibung |
|--------|----------|--------------|
| GET | `/api/admin/users` | Alle User abrufen |
| POST | `/api/admin/approve-user` | User genehmigen + Magic Link senden |
| POST | `/api/admin/suspend-user` | User sperren |
| POST | `/api/admin/delete-user` | User permanent löschen |
| POST | `/api/admin/extend-access` | Zugang verlängern |
| GET | `/api/admin/analytics` | Analytics-Daten abrufen |
| POST | `/api/admin/send-newsletter` | Newsletter an alle aktiven User |
| GET | `/api/admin/newsletter-history` | Newsletter-Verlauf |

### Analytics
| Method | Endpoint | Beschreibung |
|--------|----------|--------------|
| POST | `/api/analytics/track` | Event tracken (app_open, video_view, etc.) |

### Training Log
| Method | Endpoint | Beschreibung |
|--------|----------|--------------|
| POST | `/api/training-log/add` | Training-Session hinzufügen |
| GET | `/api/training-log/list` | Sessions abrufen (mit `?month=YYYY-MM`) |
| GET | `/api/training-log/analytics` | Analytics-Daten (`?month=YYYY-MM`) |
| DELETE | `/api/training-log/delete` | Session löschen |

---

## 🆘 Troubleshooting

| Problem | Lösung |
|---------|--------|
| Videos laden nicht | R2 Bucket Public Access prüfen, `R2_BASE_URL` in `mockTechniques.js` |
| App startet nicht | `rm -rf node_modules && npm install && npm run dev` |
| Login funktioniert nicht | `VITE_WORKER_URL` in `.env` prüfen, Worker deployed? |
| Favoriten weg | LocalStorage im Browser geleert? (Inkognito-Modus?) |
| Worker-Fehler | `wrangler tail` für Live-Logs |

---

## 📚 Weitere Dokumentation

| Datei | Inhalt |
|-------|--------|
| [`CHANGELOG.md`](./CHANGELOG.md) | Vollständige Änderungshistorie |
| [`TAKEDOWN-WORKFLOW.md`](./TAKEDOWN-WORKFLOW.md) | TakeDown-Techniken hinzufügen |
| [`EVENTS-GITHUB-ANLEITUNG.md`](./EVENTS-GITHUB-ANLEITUNG.md) | Events verwalten |
| [`EMAIL-VERIFICATION-SETUP.md`](./EMAIL-VERIFICATION-SETUP.md) | Auth-System Setup |
| [`TRAINING-ANALYTICS-SETUP.md`](./TRAINING-ANALYTICS-SETUP.md) | Training Analytics Setup |
| [`NEWSLETTER-SYSTEM.md`](./NEWSLETTER-SYSTEM.md) | Newsletter-System |
| [`CLOUDFLARE-SETUP.md`](./CLOUDFLARE-SETUP.md) | Cloudflare R2 Setup |
| [`CLOUDFLARE-PAGES-DEPLOYMENT.md`](./CLOUDFLARE-PAGES-DEPLOYMENT.md) | Deployment-Anleitung |
| [`BANNER-ANLEITUNG.md`](./BANNER-ANLEITUNG.md) | Banner bearbeiten |
| [`USER-MANAGEMENT.md`](./USER-MANAGEMENT.md) | User-Verwaltung |
| [`SECURITY-IMPROVEMENTS.md`](./SECURITY-IMPROVEMENTS.md) | Sicherheitsanalyse |

---

## 🤝 PRIMO BJJ — AKXE GERMANY

**Standort:** München  
**Gegründet:** 2012  
**Motto:** *"Together we stand, united we fight"*

Diese App wurde speziell für PRIMO BJJ München entwickelt, um das Training zu unterstützen, Techniken zu dokumentieren und die Community zu verwalten.

---

© 2012–2026 PRIMO BJJ — AKXE GERMANY | EST. 2012
