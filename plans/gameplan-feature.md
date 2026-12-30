# 🗺️ Gameplan Feature — Technischer Plan

## Übersicht

Das Gameplan-Feature erlaubt Usern, ihren persönlichen BJJ-Gameplan zu erstellen und passende Videos aus der Bibliothek vorgeschlagen zu bekommen.

**Zwei Modi:**
1. **Gameplan Builder** — User baut seinen eigenen Flow: Position → Technik → Position → Submission
2. **Von A nach B** — User wählt Start- und Zielposition, App schlägt einen Pfad + Videos vor

---

## 🧠 Kernkonzept: BJJ als gerichteter Graph

BJJ-Positionen sind **Knoten**, Techniken sind **Kanten** zwischen Knoten.

```
[Standing]
    │
    ▼ TakeDown
[Guard Bottom] ◄──────────────────────────────┐
    │                                          │
    ▼ Guard Pass                               │ Sweep
[Side Control] ──► [North South]               │
    │                   │                      │
    ▼ Transition        ▼ Transition            │
[Knee on Belly]    [Mount] ◄───────────────────┘
    │                   │
    ▼ Transition        ▼ Transition
[Mount]            [Back Control]
    │                   │
    ▼ Submission        ▼ Submission
[Armbar / Choke]   [RNC / Bow & Arrow]
```

---

## 📁 Neue Dateien & Änderungen

### 1. `public/data/gameplan-graph.json` — Der BJJ-Positions-Graph

Definiert alle Positionen und ihre möglichen Verbindungen (welche Technik-Kategorie führt von A nach B).

```json
{
  "positions": [
    { "id": "standing",      "label": "Standing",       "type": "neutral" },
    { "id": "guard_bottom",  "label": "Guard (Bottom)", "type": "bottom" },
    { "id": "guard_top",     "label": "Guard (Top)",    "type": "top" },
    { "id": "side_control",  "label": "Side Control",   "type": "top" },
    { "id": "north_south",   "label": "North South",    "type": "top" },
    { "id": "knee_on_belly", "label": "Knee on Belly",  "type": "top" },
    { "id": "mount",         "label": "Mount",          "type": "top" },
    { "id": "back_control",  "label": "Back Control",   "type": "top" },
    { "id": "turtle",        "label": "Turtle",         "type": "bottom" },
    { "id": "submission",    "label": "Submission",     "type": "finish" }
  ],
  "edges": [
    { "from": "standing",      "to": "guard_bottom",  "techCategory": "takedown",    "label": "TakeDown" },
    { "from": "guard_bottom",  "to": "guard_top",     "techCategory": "pass",        "label": "Guard Pass" },
    { "from": "guard_bottom",  "to": "guard_bottom",  "techCategory": "sweep",       "label": "Sweep" },
    { "from": "guard_bottom",  "to": "submission",    "techCategory": "submissions", "label": "Submission" },
    { "from": "guard_top",     "to": "side_control",  "techCategory": "pass",        "label": "Guard Pass" },
    { "from": "side_control",  "to": "north_south",   "techCategory": "side",        "label": "Transition" },
    { "from": "side_control",  "to": "knee_on_belly", "techCategory": "side",        "label": "Transition" },
    { "from": "side_control",  "to": "mount",         "techCategory": "side",        "label": "Transition" },
    { "from": "side_control",  "to": "back_control",  "techCategory": "back",        "label": "Back Take" },
    { "from": "side_control",  "to": "submission",    "techCategory": "submissions", "label": "Submission" },
    { "from": "knee_on_belly", "to": "mount",         "techCategory": "side",        "label": "Transition" },
    { "from": "knee_on_belly", "to": "submission",    "techCategory": "submissions", "label": "Submission" },
    { "from": "mount",         "to": "back_control",  "techCategory": "mount",       "label": "Back Take" },
    { "from": "mount",         "to": "submission",    "techCategory": "submissions", "label": "Submission" },
    { "from": "back_control",  "to": "submission",    "techCategory": "submissions", "label": "Submission" },
    { "from": "north_south",   "to": "submission",    "techCategory": "submissions", "label": "Submission" },
    { "from": "turtle",        "to": "back_control",  "techCategory": "back",        "label": "Back Take" }
  ]
}
```

---

### 2. `src/data/gameplans.js` — Vordefinierte Beispiel-Gameplans

Gibt Usern Inspiration und zeigt wie das Feature funktioniert.

```javascript
export const EXAMPLE_GAMEPLANS = [
  {
    id: 'top_game_classic',
    name: 'Classic Top Game',
    description: 'TakeDown → Side Control → Knee on Belly → Armbar',
    steps: ['standing', 'guard_top', 'side_control', 'knee_on_belly', 'submission']
  },
  {
    id: 'guard_player',
    name: 'Guard Player',
    description: 'Guard → Sweep → Mount → Submission',
    steps: ['guard_bottom', 'mount', 'submission']
  },
  {
    id: 'back_taker',
    name: 'Back Taker',
    description: 'Side Control → Back Control → RNC',
    steps: ['side_control', 'back_control', 'submission']
  }
];
```

---

### 3. `src/components/gameplan/GameplanView.jsx` — Haupt-Container

```
GameplanView
├── Modus-Auswahl (Tab: "Mein Gameplan" | "Von A nach B")
├── [Modus 1] GameplanBuilder
└── [Modus 2] GameplanSuggester
```

**State:**
- `mode`: `'builder'` | `'suggester'`
- `savedGameplans`: Array aus LocalStorage

---

### 4. `src/components/gameplan/GameplanBuilder.jsx` — Modus 1

**UI-Flow:**
```
[+ Position hinzufügen]
        │
        ▼
┌─────────────────────────────────────────┐
│  Schritt 1: [Side Control ▼]            │
│  → Videos: SideControl_Technique_1-9   │
│    [▶ Video 1] [▶ Video 2] ...          │
│                                         │
│  Schritt 2: [Knee on Belly ▼]           │
│  → Videos: SideControl_Technique_...   │
│                                         │
│  Schritt 3: [Submission ▼]              │
│  → Videos: Submissions_Technique_...   │
│                                         │
│  [💾 Gameplan speichern]                │
│  [🗑️ Zurücksetzen]                      │
└─────────────────────────────────────────┘
```

**Logik:**
- User klickt Positionen in Reihenfolge
- Für jeden Schritt: Videos aus `mockTechniques` gefiltert nach `category` der Edge
- Videos als horizontale Scroll-Liste angezeigt (wie TechniqueCard)
- Gameplan wird in LocalStorage gespeichert

---

### 5. `src/components/gameplan/GameplanSuggester.jsx` — Modus 2

**UI-Flow:**
```
Von: [Guard Bottom ▼]    Nach: [Submission ▼]
              [🔍 Pfad finden]
                    │
                    ▼
┌─────────────────────────────────────────┐
│  Vorgeschlagener Pfad:                  │
│                                         │
│  Guard Bottom                           │
│      │ Guard Pass → [Videos: Pass]      │
│      ▼                                  │
│  Side Control                           │
│      │ Transition → [Videos: Side]      │
│      ▼                                  │
│  Knee on Belly                          │
│      │ Submission → [Videos: Submissions]│
│      ▼                                  │
│  ✅ Submission                          │
│                                         │
│  [💾 Als Gameplan speichern]            │
└─────────────────────────────────────────┘
```

**Algorithmus:** Breadth-First Search (BFS) auf dem `gameplan-graph.json`
- Findet kürzesten Pfad von Start zu Ziel
- Für jeden Edge: passende Videos aus Bibliothek laden

---

### 6. `src/components/gameplan/SavedGameplans.jsx` — Gespeicherte Gameplans

```
Meine Gameplans:
┌─────────────────────────────────────────┐
│  🗺️ Classic Top Game          [▶] [🗑️]  │
│  Side Control → KoB → Armbar            │
├─────────────────────────────────────────┤
│  🗺️ Guard Player              [▶] [🗑️]  │
│  Guard → Sweep → Mount → Sub            │
└─────────────────────────────────────────┘
```

---

### 7. Änderungen an `src/App.jsx`

Neuer View `'gameplan'` hinzufügen:

```jsx
// Neuer Button in der Button-Leiste
<button onClick={() => setCurrentView('gameplan')}>
  🗺️ Gameplan Builder
</button>

// Neuer View
if (currentView === 'gameplan') {
  return <GameplanView onBack={() => setCurrentView('main')} />;
}
```

---

## 🗄️ Datenstruktur: Gespeicherter Gameplan (LocalStorage)

```json
{
  "id": "uuid-1234",
  "name": "Mein Top Game",
  "createdAt": "2026-12-30",
  "steps": [
    {
      "position": "side_control",
      "label": "Side Control",
      "videos": ["SideControl_Technique_1.mp4", "SideControl_Technique_3.mp4"]
    },
    {
      "position": "knee_on_belly",
      "label": "Knee on Belly",
      "videos": ["SideControl_Technique_7.mp4"]
    },
    {
      "position": "submission",
      "label": "Submission",
      "videos": ["Submissions_Technique_2.mp4"]
    }
  ]
}
```

---

## 🎨 UI/UX Design-Entscheidungen

### Positions-Farbkodierung (analog zu den Referenz-Bildern)
| Position-Typ | Farbe | Tailwind |
|---|---|---|
| Neutral (Standing) | Grau | `bg-gray-600` |
| Bottom Game | Blau | `bg-blue-700` |
| Top Game | Orange | `bg-orange-700` |
| Submission | Rot | `bg-red-700` |
| Finish | Grün | `bg-green-700` |

### Flow-Darstellung
- Positionen als **Karten mit Pfeil nach unten** (kein echter Graph-Editor — zu komplex für Mobile)
- Videos als **horizontale Scroll-Liste** unter jeder Position
- **Mobile-First**: Vertikaler Stack, kein Drag & Drop

---

## 📋 Implementierungs-Reihenfolge

```
Phase 1 — Daten (kein UI nötig)
  1. gameplan-graph.json erstellen
  2. gameplans.js mit Beispielen erstellen

Phase 2 — Modus 1: Builder (einfacher)
  3. GameplanBuilder.jsx
  4. SavedGameplans.jsx
  5. GameplanView.jsx (nur Modus 1)
  6. App.jsx Button + View

Phase 3 — Modus 2: Suggester (komplexer)
  7. BFS-Algorithmus implementieren
  8. GameplanSuggester.jsx
  9. GameplanView.jsx (beide Modi)
```

---

## ❓ Offene Fragen / Design-Entscheidungen

1. **Soll der Gameplan auch für normale User (nicht nur Admin) verfügbar sein?**
   - Empfehlung: Ja, für alle eingeloggten User

2. **Sollen Gameplans in der D1-Datenbank gespeichert werden (persistent über Geräte) oder nur LocalStorage?**
   - Phase 1: LocalStorage (einfach, sofort)
   - Phase 2 optional: D1 für geräteübergreifende Sync

3. **Soll es einen "Gi" vs "NoGi" Filter im Gameplan geben?**
   - Könnte Videos nach Gi/NoGi filtern

4. **Sollen User eigene Positions-Namen definieren können?**
   - Oder nur aus vordefinierten Positionen wählen?
   - Empfehlung: Vordefinierte Liste (einfacher, konsistenter)

5. **Video-Matching: Wie genau?**
   - Option A: Nur nach `category` (grob, aber sofort funktionierend)
   - Option B: Nach `category` + `subCategory` (präziser)
   - Option C: Neue `fromPosition`/`toPosition` Felder in mockTechniques.js (präzisest, aber viel Arbeit)

---

## 🚀 Empfehlung: MVP-Scope

Für einen schnellen ersten Wurf:

- ✅ Modus 1 (Builder): Positionen klicken, Videos werden nach `category` gematcht
- ✅ LocalStorage für gespeicherte Gameplans
- ✅ 3-5 Beispiel-Gameplans vordefiniert
- ✅ Neuer Button in App.jsx
- ⏳ Modus 2 (Suggester): In Phase 2

Das gibt sofort einen Mehrwert ohne zu viel Komplexität.
