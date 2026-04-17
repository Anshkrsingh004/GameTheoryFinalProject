# 🏦 Bank Run Simulator — Game Theory Project

**Course:** Game Theory | **Semester:** 6th (B.Tech)  
**Model:** Diamond–Dybvig Bank Run Game (1983)  
**Tech Stack:** Python (Flask) + HTML/CSS/JS

---

## 📂 Project Structure

```
bank-run-simulator/
├── app.py                # Flask backend — API endpoints & game logic
├── requirements.txt      # Python dependencies
├── README.md             # This file
├── templates/
│   └── index.html        # Main game UI
└── static/
    ├── style.css          # Dark fintech theme (glassmorphism)
    └── script.js          # Frontend logic (fetch API, DOM updates)
```

---

## 🎯 Game Theory Specification

### Players
| Player    | Role         |
|-----------|-------------|
| Player A  | Depositor 1 |
| Player B  | Depositor 2 |

### Strategies
- **Stay (S)** — Trust the bank, keep your deposit
- **Withdraw (W)** — Panic, withdraw your deposit immediately

### Payoff Matrix

|           | B: Stay (S)  | B: Withdraw (W) |
|-----------|:------------:|:----------------:|
| **A: Stay (S)**    | **(60, 60)** ⭐ | (10, 50) |
| **A: Withdraw (W)**| (50, 10)        | **(25, 25)** ⭐ |

*(Player A payoff, Player B payoff) — ⭐ = Nash Equilibrium*

### Payoff Intuition

| Outcome | Payoffs | Explanation |
|---------|---------|-------------|
| (S, S) | 60, 60 | Both trust → bank invests long-term → returns mature → interest earned |
| (S, W) | 10, 50 | A trusts, B panics → bank stressed → B gets deposit, A left with scraps |
| (W, S) | 50, 10 | A panics, B trusts → A secures deposit, B suffers |
| (W, W) | 25, 25 | Both panic → bank collapses → fire-sale liquidation → everyone loses |

### Nash Equilibria

**1. (Stay, Stay) — Cooperative Equilibrium**
- If A plays Stay, B's best response: Stay (60) > Withdraw (50) → B stays
- If B plays Stay, A's best response: Stay (60) > Withdraw (50) → A stays
- Neither player has incentive to deviate → **Nash Equilibrium** ✅
- This is the **socially optimal** outcome

**2. (Withdraw, Withdraw) — Bank Run Equilibrium**
- If A plays Withdraw, B's best response: Withdraw (25) > Stay (10) → B withdraws
- If B plays Withdraw, A's best response: Withdraw (25) > Stay (10) → A withdraws
- Neither player has incentive to deviate → **Nash Equilibrium** ✅
- This is the **coordination failure** / panic outcome

### Real-World Relevance
- **Great Depression (1930s):** Thousands of US banks collapsed due to mass withdrawals
- **Northern Rock (2007):** UK's first bank run in 150 years
- **Silicon Valley Bank (2023):** $42B withdrawn in a single day via digital banking
- **The Diamond-Dybvig model** shows why deposit insurance (FDIC) exists — it eliminates the panic equilibrium

---

## 🚀 How to Run

### Prerequisites
- Python 3.8+ installed
- pip (Python package manager)

### Step-by-Step

```bash
# 1. Navigate to the project folder
cd bank-run-simulator

# 2. (Optional) Create and activate virtual environment
python -m venv venv
venv\Scripts\activate        # Windows
# source venv/bin/activate   # macOS/Linux

# 3. Install dependencies
pip install -r requirements.txt

# 4. Run the Flask server
python app.py

# 5. Open your browser
#    Go to: http://127.0.0.1:5000
```

---

## 🔌 API Endpoints

| Method | Endpoint  | Description |
|--------|----------|-------------|
| GET    | `/`       | Serves the main game page |
| POST   | `/play`   | Submit player choices, get payoffs |
| POST   | `/reset`  | Reset game state (round counter) |
| GET    | `/matrix` | Get the full payoff matrix as JSON |

### Example `/play` Request

```json
POST /play
{
  "playerA": "S",
  "playerB": "W"
}
```

### Example Response

```json
{
  "playerA_choice": "Stay",
  "playerB_choice": "Withdraw",
  "payoff_A": 10,
  "payoff_B": 50,
  "is_nash": false,
  "nash_label": "❌ Not a Nash Equilibrium — One player has incentive to deviate",
  "outcome_message": "⚡ Bank Under Stress! Player B withdrew while Player A stayed...",
  "round": 1
}
```

---

## 🔄 Data Flow

```
 Player clicks button
        │
        ▼
  selectChoice() in script.js
        │
        ▼
  "Reveal Result" clicked
        │
        ▼
  fetch("/play", { POST })  ──→  Flask app.py
        │                              │
        │                       Lookup payoff matrix
        │                       Check Nash equilibrium
        │                       Update round counter
        │                              │
        ◀───── JSON response ◀─────────┘
        │
        ▼
  Update DOM:
  - Show choices & payoffs
  - Display Nash badge
  - Show outcome message
  - Highlight matrix cell
  - Add history row
```

---

## ✨ Features

- ✅ Two-player interactive gameplay
- ✅ Real-time payoff calculation
- ✅ Nash equilibrium detection & explanation
- ✅ Animated payoff matrix with cell highlighting
- ✅ Round counter & game history table
- ✅ Bank status messages (survives / stressed / collapses)
- ✅ Reset game functionality
- ✅ Dark fintech theme with glassmorphism
- ✅ Responsive design (works on mobile)
- ✅ Smooth animations & hover effects

---

## 📝 License

Educational project — free to use for academic purposes.
