# 🏆 Leaderboard Feature — Technischer Plan

## Übersicht

Ein **Opt-In Leaderboard** in der Training Analytics Section, das zeigt wer im Gym am meisten trainiert.

**Referenz:** Tap In App (Molinaro BJJ)

### Entscheidungen
- ✅ Alle eingeloggten User können das Leaderboard **sehen**
- ✅ Nur Opted-In User **erscheinen** darin
- ✅ Einzige Metrik: **Most Sessions** (Anzahl Trainingseinheiten)
- ✅ Zeitraum-Filter: Last 7 Days / Last 30 Days / All Time
- ✅ Consent per In-App Modal + Bestätigungs-Email

---

## 🎨 UI-Mockup

```
Training Analytics
├── [Mat Log Tab]     ← bestehend
└── [Leaderboard Tab] ← NEU

─────────────────────────────────────────────
LEADERBOARD TAB (User ist NICHT opted-in)
─────────────────────────────────────────────

  🏆 Gym Leaderboard

  [Last 7 Days ▼]

  1 👑  Max M.          18  Sessions
  2     Sarah K.        15  Sessions
  3     Diego R.        12  Sessions
  4     Chris L.        10  Sessions
  5     Anna B.          8  Sessions

  ─────────────────────────────────────────
  Du bist noch nicht dabei.
  Mach mit und zeig was du drauf hast! 💪

  [🏆 Jetzt mitmachen]
  ─────────────────────────────────────────

─────────────────────────────────────────────
LEADERBOARD TAB (User ist opted-in)
─────────────────────────────────────────────

  🏆 Gym Leaderboard

  [Last 7 Days ▼]

  1 👑  Max M.          18  Sessions
  2     Sarah K.        15  Sessions
  3     Diego R.        12  Sessions
  4     Chris L.        10  Sessions
  5     Anna B.          8  Sessions

  ─────────────────────────────────────────
  42 📍 Du (Max M.)      8  Sessions
  ─────────────────────────────────────────

  [Leaderboard verlassen]
```

---

## 🗄️ Datenbankschema

### Neue Tabelle: `leaderboard_consent`

```sql
-- workers/schema-leaderboard.sql
CREATE TABLE IF NOT EXISTS leaderboard_consent (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_email TEXT NOT NULL UNIQUE,
  display_name TEXT NOT NULL,        -- "Max M." (vom User selbst gesetzt)
  consented_at TEXT NOT NULL,
  is_active INTEGER DEFAULT 1,       -- 0 = ausgetreten
  updated_at TEXT DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_leaderboard_consent_email
  ON leaderboard_consent(user_email);
CREATE INDEX IF NOT EXISTS idx_leaderboard_consent_active
  ON leaderboard_consent(is_active);
```

**Keine neue Tabelle für Rankings nötig** — Daten kommen aus der bestehenden `training_logs` Tabelle via JOIN + GROUP BY.

---

## 📡 API Endpoints (workers/auth-api.js)

### 1. `POST /api/leaderboard/join`
User tritt dem Leaderboard bei.

**Request:**
```json
{ "displayName": "Max M." }
```

**Logik:**
1. JWT validieren
2. `display_name` validieren (max 20 Zeichen, kein HTML)
3. INSERT OR REPLACE in `leaderboard_consent`
4. Bestätigungs-Email via Resend senden
5. Response: `{ success: true }`

---

### 2. `POST /api/leaderboard/leave`
User tritt aus dem Leaderboard aus.

**Logik:**
1. JWT validieren
2. UPDATE `leaderboard_consent` SET `is_active = 0`
3. Response: `{ success: true }`

---

### 3. `GET /api/leaderboard/rankings?period=7d`
Rankings abrufen.

**Query-Parameter:** `period` = `7d` | `30d` | `all`

**SQL:**
```sql
-- Für period=7d:
SELECT
  lc.display_name,
  COUNT(tl.id) as session_count,
  ROW_NUMBER() OVER (ORDER BY COUNT(tl.id) DESC) as rank
FROM leaderboard_consent lc
LEFT JOIN training_logs tl
  ON tl.user_email = lc.user_email
  AND tl.date >= date('now', '-7 days')
WHERE lc.is_active = 1
GROUP BY lc.user_email, lc.display_name
ORDER BY session_count DESC
LIMIT 50;
```

**Response:**
```json
{
  "rankings": [
    { "rank": 1, "displayName": "Max M.", "sessionCount": 18 },
    { "rank": 2, "displayName": "Sarah K.", "sessionCount": 15 }
  ],
  "period": "7d",
  "totalParticipants": 12
}
```

---

### 4. `GET /api/leaderboard/my-status`
Eigenen Status + Rang abrufen.

**Response (opted-in):**
```json
{
  "isOptedIn": true,
  "displayName": "Max M.",
  "myRank": 42,
  "mySessionCount": 8
}
```

**Response (nicht opted-in):**
```json
{ "isOptedIn": false }
```

---

## 📧 Consent-Bestätigungs-Email

Wird via Resend gesendet wenn User joined.

```
Von: PRIMO BJJ <noreply@primo-bjj.com>
An: [user@email.com]
Betreff: ✅ Du bist jetzt im PRIMO BJJ Leaderboard!

Hallo [Vorname],

du nimmst jetzt am PRIMO BJJ Gym Leaderboard teil!

Dein Anzeigename: "[Max M.]"

Was das bedeutet:
• Deine Trainingsanzahl ist für andere Gym-Mitglieder sichtbar
• Nur dein Anzeigename wird gezeigt, nicht deine Email
• Du kannst jederzeit austreten

Leaderboard verlassen:
Training Analytics → Leaderboard Tab → "Leaderboard verlassen"

Viel Erfolg beim Training! 🥋
PRIMO BJJ München — Together we stand, united we fight
```

---

## 🧩 Frontend-Komponenten

### Dateistruktur (neu)
```
src/components/
└── leaderboard/
    ├── Leaderboard.jsx          # Haupt-Container
    ├── LeaderboardTable.jsx     # Rankings-Liste
    ├── LeaderboardOptIn.jsx     # Join-Button + Consent-Modal
    └── LeaderboardFilters.jsx   # Zeitraum-Filter
```

### Änderungen an bestehenden Dateien
- [`src/components/TrainingLog.jsx`](../src/components/TrainingLog.jsx) — neuer "Leaderboard" Tab

---

### `Leaderboard.jsx` — Haupt-Container

**State:**
```javascript
const [myStatus, setMyStatus] = useState(null);   // { isOptedIn, displayName, myRank, mySessionCount }
const [rankings, setRankings] = useState([]);
const [period, setPeriod] = useState('30d');
const [isLoading, setIsLoading] = useState(true);
const [showOptInModal, setShowOptInModal] = useState(false);
```

**Lifecycle:**
1. `useEffect` → `GET /api/leaderboard/my-status` + `GET /api/leaderboard/rankings?period=30d`
2. Bei Period-Wechsel → neue Rankings laden

---

### `LeaderboardTable.jsx` — Rankings-Liste

**Props:** `rankings`, `myStatus`, `period`

**Render-Logik:**
```
rankings.map((entry, index) => (
  <RankRow
    rank={entry.rank}
    displayName={entry.displayName}
    sessionCount={entry.sessionCount}
    isFirst={index === 0}          // 👑 Krone
    isMe={entry.displayName === myStatus?.displayName}
  />
))

// Eigener Rang am Ende (falls opted-in und nicht in Top 50)
{myStatus?.isOptedIn && myStatus.myRank > 50 && (
  <MyRankRow rank={myStatus.myRank} sessionCount={myStatus.mySessionCount} />
)}
```

---

### `LeaderboardOptIn.jsx` — Consent-Modal

**Zwei Zustände:**

**A) Nicht opted-in:**
```
"Du bist noch nicht dabei. Mach mit! 💪"
[🏆 Jetzt mitmachen] → öffnet Modal
```

**Modal:**
```
Anzeigename: [Max M.        ]  ← Input (vorausgefüllt mit "Vorname N.")
             (max 20 Zeichen, wird so im Leaderboard angezeigt)

"Deine Trainingsanzahl wird für andere
 Gym-Mitglieder sichtbar. Du kannst
 jederzeit wieder austreten."

[Abbrechen]  [✅ Mitmachen]
```

**B) Opted-in:**
```
[Leaderboard verlassen]  ← kleiner, dezenter Button
```

---

### `LeaderboardFilters.jsx` — Zeitraum-Filter

```
[Last 7 Days]  [Last 30 Days]  [All Time]
```

Einfache Button-Gruppe, kein Dropdown (nur 3 Optionen).

---

## 🔒 Sicherheit & Datenschutz

| Aspekt | Implementierung |
|--------|----------------|
| Nur Opt-In User sichtbar | `WHERE is_active = 1` in allen Queries |
| Kein voller Name | User wählt selbst Anzeigename (z.B. "Max M.") |
| Jederzeit austretbar | `leave` Endpoint, sofort wirksam |
| Consent dokumentiert | `consented_at` Timestamp in DB |
| Bestätigungs-Email | Nachweis + Erinnerung an Opt-Out Möglichkeit |
| JWT auf allen Endpoints | Nur eingeloggte User können Rankings sehen |
| Display Name Validierung | Max 20 Zeichen, kein HTML/Script |

---

## 📋 Implementierungs-Reihenfolge

```
Phase 1 — Backend (workers/)
  1. workers/schema-leaderboard.sql  ← neue Tabelle
  2. workers/auth-api.js             ← 4 neue Endpoints + Email-Template

Phase 2 — Frontend (src/)
  3. src/components/leaderboard/LeaderboardFilters.jsx
  4. src/components/leaderboard/LeaderboardTable.jsx
  5. src/components/leaderboard/LeaderboardOptIn.jsx
  6. src/components/leaderboard/Leaderboard.jsx
  7. src/components/TrainingLog.jsx  ← neuer Tab

Phase 3 — Deployment
  8. wrangler d1 execute bjj-auth-db --file=./workers/schema-leaderboard.sql
  9. cd workers && wrangler deploy
  10. npm run build + Cloudflare Pages Deploy
```

---

## ❓ Offene Punkte (bereits entschieden)

| Frage | Entscheidung |
|-------|-------------|
| Wer sieht das Leaderboard? | Alle eingeloggten User |
| Wer erscheint darin? | Nur Opted-In User |
| Metriken | Nur Most Sessions |
| Zeitraum-Filter | Last 7 Days / Last 30 Days / All Time |
| Consent-Flow | In-App Modal + Bestätigungs-Email |
| Datenspeicherung | Cloudflare D1 (neue Tabelle `leaderboard_consent`) |
