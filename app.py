"""
=============================================================
  Bank Run Simulator — Flask Backend
  Course  : Game Theory (B.Tech, Semester 6)
  Model   : Diamond–Dybvig Bank Run Game (2-Player, 2-Strategy)
=============================================================

GAME SETUP
----------
Players   : Player A (Depositor 1), Player B (Depositor 2)
Strategies: Withdraw (W), Stay (S)

Payoff Matrix (Player A, Player B):
              |   B: Stay   |  B: Withdraw
  -----------+--------------+--------------
  A: Stay    |  (60, 60)    |  (10, 50)
  A: Withdraw|  (50, 10)    |  (25, 25)

Nash Equilibria:
  1. (Stay, Stay)         — Both trust the bank → optimal outcome
  2. (Withdraw, Withdraw) — Both panic → bank collapses (coordination failure)

Real-World Analogy:
  This mirrors the 2008 financial crisis and classic bank runs
  where rational individual behaviour (withdrawing) leads to
  collective disaster when everyone does it simultaneously.
"""

from flask import Flask, render_template, request, jsonify
from flask_cors import CORS

# ── Initialise Flask App ──────────────────────────────────────
app = Flask(__name__)
CORS(app)  # Allow cross-origin requests from the frontend

# ── Payoff Matrix ─────────────────────────────────────────────
# Structure: PAYOFF_MATRIX[playerA_choice][playerB_choice] = (payoffA, payoffB)
PAYOFF_MATRIX = {
    "S": {
        "S": (60, 60),   # Both stay → bank thrives, full returns + interest
        "W": (10, 50),   # A stays, B withdraws → A loses big, B gets deposit back
    },
    "W": {
        "S": (50, 10),   # A withdraws, B stays → A gets deposit, B loses big
        "W": (25, 25),   # Both withdraw → bank collapses, partial recovery only
    },
}

# ── Nash Equilibria ───────────────────────────────────────────
# Pre-computed set of Nash Equilibrium strategy profiles
NASH_EQUILIBRIA = {("S", "S"), ("W", "W")}

# ── Round Counter (server-side state) ─────────────────────────
game_state = {
    "round": 0,
    "history": [],  # List of past round results
}


# ── Routes ────────────────────────────────────────────────────

@app.route("/")
def index():
    """Serve the main game page."""
    return render_template("index.html")


@app.route("/play", methods=["POST"])
def play():
    """
    Main game endpoint.

    Expects JSON body:
      { "playerA": "W" or "S", "playerB": "W" or "S" }

    Returns JSON:
      {
        "playerA_choice": str,
        "playerB_choice": str,
        "payoff_A": int,
        "payoff_B": int,
        "is_nash": bool,
        "nash_label": str,
        "outcome_message": str,
        "round": int
      }
    """
    data = request.get_json()

    # ── Validate input ────────────────────────────────────────
    player_a = data.get("playerA", "").upper()
    player_b = data.get("playerB", "").upper()

    if player_a not in ("W", "S") or player_b not in ("W", "S"):
        return jsonify({"error": "Invalid choices. Use 'W' or 'S'."}), 400

    # ── Look up payoffs ──────────────────────────────────────
    payoff_a, payoff_b = PAYOFF_MATRIX[player_a][player_b]

    # ── Check Nash Equilibrium ────────────────────────────────
    is_nash = (player_a, player_b) in NASH_EQUILIBRIA

    # ── Generate descriptive Nash label ───────────────────────
    if is_nash:
        if player_a == "S" and player_b == "S":
            nash_label = "✅ Nash Equilibrium — Cooperative (Trust Prevails)"
        else:
            nash_label = "⚠️ Nash Equilibrium — Bank Run (Panic Spiral)"
    else:
        nash_label = "❌ Not a Nash Equilibrium — One player has incentive to deviate"

    # ── Generate outcome message ──────────────────────────────
    if player_a == "S" and player_b == "S":
        outcome_message = "🏦 Bank Survives! Both depositors trusted the bank. Investments matured and everyone earns interest. This is the socially optimal outcome."
    elif player_a == "W" and player_b == "W":
        outcome_message = "💥 Bank Collapses! Both depositors panicked and withdrew. The bank had to liquidate assets at a loss. Everyone loses — a classic coordination failure."
    elif player_a == "W":
        outcome_message = "⚡ Bank Under Stress! Player A withdrew while Player B stayed. Player A secured their deposit, but Player B is left with scraps as the bank struggles."
    else:
        outcome_message = "⚡ Bank Under Stress! Player B withdrew while Player A stayed. Player B secured their deposit, but Player A is left with scraps as the bank struggles."

    # ── Update round counter ──────────────────────────────────
    game_state["round"] += 1
    game_state["history"].append({
        "round": game_state["round"],
        "playerA": player_a,
        "playerB": player_b,
        "payoff_A": payoff_a,
        "payoff_B": payoff_b,
        "is_nash": is_nash,
    })

    # ── Return the result ─────────────────────────────────────
    return jsonify({
        "playerA_choice": "Stay" if player_a == "S" else "Withdraw",
        "playerB_choice": "Stay" if player_b == "S" else "Withdraw",
        "payoff_A": payoff_a,
        "payoff_B": payoff_b,
        "is_nash": is_nash,
        "nash_label": nash_label,
        "outcome_message": outcome_message,
        "round": game_state["round"],
    })


@app.route("/reset", methods=["POST"])
def reset():
    """Reset the game state (round counter and history)."""
    game_state["round"] = 0
    game_state["history"] = []
    return jsonify({"message": "Game reset successfully.", "round": 0})


@app.route("/matrix", methods=["GET"])
def matrix():
    """Return the full payoff matrix as JSON for the frontend."""
    return jsonify({
        "matrix": {
            "S_S": {"payoff_A": 60, "payoff_B": 60, "is_nash": True},
            "S_W": {"payoff_A": 10, "payoff_B": 50, "is_nash": False},
            "W_S": {"payoff_A": 50, "payoff_B": 10, "is_nash": False},
            "W_W": {"payoff_A": 25, "payoff_B": 25, "is_nash": True},
        },
        "players": ["Player A (Depositor 1)", "Player B (Depositor 2)"],
        "strategies": ["Stay (S)", "Withdraw (W)"],
    })


# ── Run the App ───────────────────────────────────────────────
if __name__ == "__main__":
    print("\n[Bank Run Simulator] Server Starting...")
    print("   Open http://127.0.0.1:5000 in your browser\n")
    app.run(debug=True, port=5000)
