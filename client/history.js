const token = localStorage.getItem("token");

const API_BASE_URL =
    "https://skillhub-backend-cths.onrender.com/api";

const historyContainer =
    document.getElementById("historyContainer");

let historySummary = {
    exchanges: 0,
    goals: 0,
    sessions: 0
};


// ======================================
// AUTHENTICATION
// ======================================

if (!token) {
    window.location.href = "index.html";
}


// ======================================
// HELPERS
// ======================================

function parseHistoryToken() {
    try {
        const payload = token.split(".")[1];

        if (!payload) return null;

        const normalized = payload
            .replace(/-/g, "+")
            .replace(/_/g, "/");

        return JSON.parse(atob(normalized));
    } catch (error) {
        console.error("Token parsing error:", error);
        return null;
    }
}


function escapeHistoryHTML(value) {
    return String(value ?? "").replace(
        /[&<>"']/g,
        character => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[character]
    );
}


function getHistoryUserId(value) {
    if (!value) return "";

    if (typeof value === "object") {
        return String(value._id || value.id || "");
    }

    return String(value);
}


function formatHistoryDate(value) {
    if (!value) return "Date not available";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "Date not available";
    }

    return date.toLocaleDateString(undefined, {
        day: "numeric",
        month: "short",
        year: "numeric"
    });
}


function getAuthHeaders() {
    return {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json"
    };
}


function renderStars(rating) {
    const numericRating = Number(rating) || 0;

    if (numericRating <= 0) {
        return "No rating";
    }

    const safeRating = Math.min(
        5,
        Math.max(0, Math.round(numericRating))
    );

    return (
        "★".repeat(safeRating) +
        "☆".repeat(5 - safeRating) +
        ` (${numericRating}/5)`
    );
}


// ======================================
// LOAD HISTORY
// ======================================

document.addEventListener("DOMContentLoaded", () => {
    loadLearningHistory();
});


async function loadLearningHistory() {
    const user = parseHistoryToken();

    if (!user) {
        window.location.href = "index.html";
        return;
    }

    const currentUserId = String(
        user.id || user._id || user.userId || ""
    );

    if (!currentUserId) {
        showHistoryError("Unable to identify your account. Please log in again.");
        return;
    }

    try {
        const response = await fetch(
            `${API_BASE_URL}/swaps/my`,
            {
                method: "GET",
                headers: getAuthHeaders()
            }
        );

        if (response.status === 401) {
            window.location.href = "index.html";
            return;
        }

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.message || "Unable to load completed exchanges."
            );
        }

        if (!Array.isArray(data)) {
            throw new Error("Unexpected exchange data received.");
        }

        const completedExchanges = data.filter(
            swap => swap.status === "Completed"
        );

        historySummary.exchanges = completedExchanges.length;

        document.getElementById("historyTotal").textContent =
            completedExchanges.length;

        if (completedExchanges.length === 0) {
            renderEmptyHistory();
            return;
        }

        const results = await Promise.all(
            completedExchanges.map(async swap => {
                try {
                    const progressResponse = await fetch(
                        `${API_BASE_URL}/swaps/${encodeURIComponent(swap._id)}/progress`,
                        {
                            method: "GET",
                            headers: getAuthHeaders()
                        }
                    );

                    if (!progressResponse.ok) {
                        const errorData =
                            await progressResponse.json().catch(() => ({}));

                        throw new Error(
                            errorData.message ||
                            "Could not load this exchange's progress."
                        );
                    }

                    const progress = await progressResponse.json();

                    return {
                        swap,
                        progress,
                        error: null
                    };
                } catch (error) {
                    console.error(
                        "History progress loading error:",
                        swap._id,
                        error
                    );

                    return {
                        swap,
                        progress: null,
                        error: error.message
                    };
                }
            })
        );

        renderHistory(results);

    } catch (error) {
        console.error("Learning history error:", error);
        showHistoryError(
            error.message || "Unable to load your learning history."
        );
    }
}


// ======================================
// RENDER HISTORY
// ======================================

function renderHistory(results) {
    let totalGoals = 0;
    let totalSessions = 0;

    results.forEach(result => {
        if (!result.progress) return;

        totalGoals += Array.isArray(result.progress.goals)
            ? result.progress.goals.length
            : 0;

        totalSessions += Array.isArray(result.progress.sessionLogs)
            ? result.progress.sessionLogs.length
            : 0;
    });

    historySummary.goals = totalGoals;
    historySummary.sessions = totalSessions;

    document.getElementById("historyGoals").textContent =
        totalGoals;

    document.getElementById("historySessions").textContent =
        totalSessions;

    historyContainer.innerHTML = `
        <div class="history-list">
            ${results.map(renderHistoryCard).join("")}
        </div>
    `;
}


// ======================================
// RENDER ONE EXCHANGE
// ======================================

function renderHistoryCard(result) {
    const { swap, progress, error } = result;

    const sender =
        swap.sender && typeof swap.sender === "object"
            ? swap.sender
            : {};

    const receiver =
        swap.receiver && typeof swap.receiver === "object"
            ? swap.receiver
            : {};

    const senderName =
        sender.name || "Sender";

    const receiverName =
        receiver.name || "Receiver";

    const currentUser = parseHistoryToken();

    const currentUserId = String(
        currentUser?.id ||
        currentUser?._id ||
        currentUser?.userId ||
        ""
    );

    const senderId = getHistoryUserId(swap.sender);
    const receiverId = getHistoryUserId(swap.receiver);

    const isSender = senderId === currentUserId;

    const partnerName = isSender
        ? receiverName
        : senderName;

    const goals = Array.isArray(progress?.goals)
        ? progress.goals
        : [];

    const sessionLogs = Array.isArray(progress?.sessionLogs)
        ? progress.sessionLogs
        : [];

    const percentage = progress
        ? Math.min(
            100,
            Math.max(0, Number(progress.progressPercentage) || 0)
        )
        : 0;

    const completedGoals = goals.filter(
        goal => goal.completed
    ).length;

    const completedSessions = sessionLogs.filter(
        log => log.completed
    ).length;

    const progressHTML = progress
        ? `
            <div class="history-progress-section">
                <div class="history-progress-heading">
                    <span>Overall Learning Progress</span>
                    <strong>${percentage}%</strong>
                </div>

                <div class="history-progress-track">
                    <div class="history-progress-fill"
                         style="width: ${percentage}%"></div>
                </div>

                <div class="history-progress-counts">
                    <span>
                        <i class="fa-solid fa-bullseye"></i>
                        ${completedGoals}/${goals.length} goals completed
                    </span>

                    <span>
                        <i class="fa-solid fa-calendar-check"></i>
                        ${completedSessions}/${sessionLogs.length} sessions completed
                    </span>
                </div>
            </div>
        `
        : `
            <div class="history-progress-section">
                <p class="history-empty-small">
                    Progress details could not be loaded:
                    ${escapeHistoryHTML(error || "Unknown error")}
                </p>
            </div>
        `;

    return `
        <article class="history-card">

            <div class="history-card-header">
                <div class="history-partner">
                    <h3>
                        <i class="fa-solid fa-user-group"></i>
                        ${escapeHistoryHTML(partnerName)}
                    </h3>

                    <p>
                        Completed on
                        ${escapeHistoryHTML(
                            formatHistoryDate(swap.updatedAt || swap.createdAt)
                        )}
                    </p>
                </div>

                <span class="history-completed-badge">
                    <i class="fa-solid fa-circle-check"></i>
                    Completed
                </span>
            </div>

            <div class="history-skills">
                <span class="history-skill">
                    <strong>Teaching:</strong>
                    ${escapeHistoryHTML(swap.teachSkill || "Not specified")}
                </span>

                <span class="history-skill">
                    <strong>Learning:</strong>
                    ${escapeHistoryHTML(swap.learnSkill || "Not specified")}
                </span>
            </div>

            ${progressHTML}

            <div class="history-details-grid">

                <section class="history-detail-section">
                    <h4>
                        <i class="fa-solid fa-bullseye"></i>
                        Learning Goals (${goals.length})
                    </h4>

                    <div class="history-detail-list">
                        ${renderGoals(goals)}
                    </div>
                </section>

                <section class="history-detail-section">
                    <h4>
                        <i class="fa-solid fa-calendar-check"></i>
                        Practice Sessions (${sessionLogs.length})
                    </h4>

                    <div class="history-detail-list">
                        ${renderSessionLogs(sessionLogs)}
                    </div>
                </section>

            </div>

            <section class="history-reviews">
                <h4>
                    <i class="fa-solid fa-star"></i>
                    Reviews and Ratings
                </h4>

                ${renderReview(
                    senderName,
                    swap.senderRating,
                    swap.senderReview
                )}

                ${renderReview(
                    receiverName,
                    swap.receiverRating,
                    swap.receiverReview
                )}
            </section>

        </article>
    `;
}


// ======================================
// RENDER GOALS
// ======================================

function renderGoals(goals) {
    if (!goals.length) {
        return `
            <p class="history-empty-small">
                No learning goals were saved.
            </p>
        `;
    }

    return goals.map(goal => `
        <div class="history-detail-item">
            <strong>${escapeHistoryHTML(goal.title)}</strong>

            <p>
                ${escapeHistoryHTML(
                    goal.description || "No description added."
                )}
            </p>

            <span class="history-item-status ${goal.completed ? "" : "pending"}">
                ${goal.completed ? "✓ Completed" : "Not completed"}
            </span>

            ${
                goal.completed && goal.completedAt
                    ? `
                        <p>
                            Completed:
                            ${escapeHistoryHTML(
                                formatHistoryDate(goal.completedAt)
                            )}
                        </p>
                    `
                    : ""
            }
        </div>
    `).join("");
}


// ======================================
// RENDER SESSION LOGS
// ======================================

function renderSessionLogs(logs) {
    if (!logs.length) {
        return `
            <p class="history-empty-small">
                No practice sessions were saved.
            </p>
        `;
    }

    return logs.map(log => `
        <div class="history-detail-item">
            <strong>${escapeHistoryHTML(log.title)}</strong>

            <p>
                ${escapeHistoryHTML(
                    log.notes || "No session notes added."
                )}
            </p>

            <p>
                Session date:
                ${escapeHistoryHTML(
                    formatHistoryDate(log.sessionDate)
                )}
            </p>

            <span class="history-item-status ${log.completed ? "" : "pending"}">
                ${log.completed ? "✓ Completed" : "Not completed"}
            </span>

            ${
                log.completed && log.completedAt
                    ? `
                        <p>
                            Completed:
                            ${escapeHistoryHTML(
                                formatHistoryDate(log.completedAt)
                            )}
                        </p>
                    `
                    : ""
            }
        </div>
    `).join("");
}


// ======================================
// RENDER REVIEWS
// ======================================

function renderReview(name, rating, review) {
    const reviewText =
        typeof review === "string" ? review.trim() : "";

    const ratingHTML = renderStars(rating);

    return `
        <div class="history-review">
            <strong>
                Review by ${escapeHistoryHTML(name)}
            </strong>

            <div class="history-review-rating">
                ${escapeHistoryHTML(ratingHTML)}
            </div>

            <p>
                ${escapeHistoryHTML(
                    reviewText || "No written review was provided."
                )}
            </p>
        </div>
    `;
}


// ======================================
// EMPTY / ERROR STATES
// ======================================

function renderEmptyHistory() {
    document.getElementById("historyGoals").textContent = "0";
    document.getElementById("historySessions").textContent = "0";

    historyContainer.innerHTML = `
        <div class="history-state">
            <i class="fa-regular fa-folder-open"></i>
            <p>You don't have any completed exchanges yet.</p>
        </div>
    `;
}


function showHistoryError(message) {
    historyContainer.innerHTML = `
        <div class="history-state history-error">
            <i class="fa-solid fa-circle-exclamation"></i>
            <p>${escapeHistoryHTML(message)}</p>
        </div>
    `;
}