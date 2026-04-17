/**
 * =============================================================
 *  Bank Run Simulator — Frontend Logic
 *  Handles player selection, API calls, result display,
 *  matrix highlighting, and game history.
 * =============================================================
 */

// ── Game State ──────────────────────────────────────────────────
let choiceA = null;  // Player A's current choice ('S' or 'W')
let choiceB = null;  // Player B's current choice ('S' or 'W')

// ── DOM References ──────────────────────────────────────────────
const btnAStay     = document.getElementById("btn-a-stay");
const btnAWithdraw = document.getElementById("btn-a-withdraw");
const btnBStay     = document.getElementById("btn-b-stay");
const btnBWithdraw = document.getElementById("btn-b-withdraw");
const btnReveal    = document.getElementById("btn-reveal");
const choiceAEl    = document.getElementById("choice-a");
const choiceBEl    = document.getElementById("choice-b");
const roundBadge   = document.getElementById("round-badge");
const resultSection = document.getElementById("result-section");
const historySection = document.getElementById("history-section");
const historyBody  = document.getElementById("history-body");

/**
 * Handle player strategy selection.
 * Called when a player clicks Stay or Withdraw.
 *
 * @param {string} player - 'A' or 'B'
 * @param {string} choice - 'S' (Stay) or 'W' (Withdraw)
 */
function selectChoice(player, choice) {
  if (player === "A") {
    choiceA = choice;

    // Update button styling — remove previous selection, add new
    btnAStay.classList.toggle("selected", choice === "S");
    btnAWithdraw.classList.toggle("selected", choice === "W");

    // Update the choice indicator text
    choiceAEl.innerHTML = `<span class="choice-text">✅ Choice locked</span>`;
    choiceAEl.classList.add("chosen");

  } else {
    choiceB = choice;

    btnBStay.classList.toggle("selected", choice === "S");
    btnBWithdraw.classList.toggle("selected", choice === "W");

    choiceBEl.innerHTML = `<span class="choice-text">✅ Choice locked</span>`;
    choiceBEl.classList.add("chosen");
  }

  // Enable the "Reveal Result" button only when BOTH players have chosen
  btnReveal.disabled = !(choiceA && choiceB);
}

/**
 * Send both players' choices to the Flask backend
 * and display the result.
 */
async function revealResult() {
  // Prevent double-click
  btnReveal.disabled = true;

  try {
    // ── Call the /play API ──────────────────────────────────────
    const response = await fetch("/play", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        playerA: choiceA,
        playerB: choiceB,
      }),
    });

    // Handle error response
    if (!response.ok) {
      const errData = await response.json();
      alert("Error: " + (errData.error || "Unknown error"));
      btnReveal.disabled = false;
      return;
    }

    const data = await response.json();

    // ── Display the result section ─────────────────────────────
    resultSection.classList.remove("hidden");

    // Update round title
    document.getElementById("result-title").textContent =
      `📋 Round ${data.round} Result`;

    // Update round badge in header
    roundBadge.textContent = `Round: ${data.round}`;

    // Choices
    document.getElementById("res-choice-a").textContent = data.playerA_choice;
    document.getElementById("res-choice-b").textContent = data.playerB_choice;

    // Colour the choice values
    const choiceValA = document.getElementById("res-choice-a");
    const choiceValB = document.getElementById("res-choice-b");
    choiceValA.style.color = data.playerA_choice === "Stay"
      ? "var(--accent-success)" : "var(--accent-danger)";
    choiceValB.style.color = data.playerB_choice === "Stay"
      ? "var(--accent-success)" : "var(--accent-danger)";

    // Payoffs
    document.getElementById("res-payoff-a").textContent = data.payoff_A;
    document.getElementById("res-payoff-b").textContent = data.payoff_B;

    // ── Nash Equilibrium Badge ─────────────────────────────────
    const nashResult = document.getElementById("nash-result");
    document.getElementById("nash-result-text").textContent = data.nash_label;

    // Clear old state
    nashResult.classList.remove("is-nash-cooperative", "is-nash-panic", "not-nash");

    if (data.is_nash) {
      if (choiceA === "S" && choiceB === "S") {
        nashResult.classList.add("is-nash-cooperative");
      } else {
        nashResult.classList.add("is-nash-panic");
      }
    } else {
      nashResult.classList.add("not-nash");
    }

    // ── Outcome Message ────────────────────────────────────────
    document.getElementById("outcome-text").textContent = data.outcome_message;

    // ── Highlight the corresponding matrix cell ─────────────────
    highlightMatrixCell(choiceA, choiceB);

    // ── Add to history table ────────────────────────────────────
    addHistoryRow(data);

    // ── Smooth-scroll to the result ─────────────────────────────
    resultSection.scrollIntoView({ behavior: "smooth", block: "start" });

  } catch (err) {
    console.error("Fetch error:", err);
    alert("Could not connect to the server. Is Flask running?");
    btnReveal.disabled = false;
  }
}

/**
 * Highlight the chosen cell in the payoff matrix.
 *
 * @param {string} a - Player A's choice ('S' or 'W')
 * @param {string} b - Player B's choice ('S' or 'W')
 */
function highlightMatrixCell(a, b) {
  // Remove previous highlights
  document.querySelectorAll(".payoff-matrix .cell").forEach((cell) => {
    cell.classList.remove("active-cell");
  });

  // Build the cell ID (e.g., "cell-SW")
  const cellId = `cell-${a}${b}`;
  const targetCell = document.getElementById(cellId);

  if (targetCell) {
    targetCell.classList.add("active-cell");
  }
}

/**
 * Add a row to the game history table.
 *
 * @param {Object} data - The response data from /play
 */
function addHistoryRow(data) {
  // Show history section
  historySection.classList.remove("hidden");

  const row = document.createElement("tr");
  row.innerHTML = `
    <td>${data.round}</td>
    <td style="color: ${data.playerA_choice === 'Stay' ? 'var(--accent-success)' : 'var(--accent-danger)'}">
      ${data.playerA_choice}
    </td>
    <td style="color: ${data.playerB_choice === 'Stay' ? 'var(--accent-success)' : 'var(--accent-danger)'}">
      ${data.playerB_choice}
    </td>
    <td style="color: var(--player-a)">${data.payoff_A}</td>
    <td style="color: var(--player-b)">${data.payoff_B}</td>
    <td class="${data.is_nash ? 'nash-yes' : 'nash-no'}">
      ${data.is_nash ? '✅ Yes' : '❌ No'}
    </td>
  `;

  // Insert at the top of the table body (newest first)
  historyBody.insertBefore(row, historyBody.firstChild);
}

/**
 * Reset the game — clear selections, hide results,
 * and reset the round counter on the server.
 */
async function resetGame() {
  // Reset local state
  choiceA = null;
  choiceB = null;

  // Reset button styles
  btnAStay.classList.remove("selected");
  btnAWithdraw.classList.remove("selected");
  btnBStay.classList.remove("selected");
  btnBWithdraw.classList.remove("selected");

  // Reset choice indicators
  choiceAEl.innerHTML = `<span class="choice-text">No choice yet</span>`;
  choiceBEl.innerHTML = `<span class="choice-text">No choice yet</span>`;
  choiceAEl.classList.remove("chosen");
  choiceBEl.classList.remove("chosen");

  // Disable reveal button
  btnReveal.disabled = true;

  // Hide result section
  resultSection.classList.add("hidden");

  // Clear matrix highlights
  document.querySelectorAll(".payoff-matrix .cell").forEach((cell) => {
    cell.classList.remove("active-cell");
  });

  // Hide and clear history
  historySection.classList.add("hidden");
  historyBody.innerHTML = "";

  // Reset round counter on backend
  try {
    const response = await fetch("/reset", { method: "POST" });
    const data = await response.json();
    roundBadge.textContent = `Round: ${data.round}`;
  } catch (err) {
    console.error("Reset error:", err);
    roundBadge.textContent = "Round: 0";
  }
}
