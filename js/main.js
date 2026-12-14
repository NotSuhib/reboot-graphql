import { signin, saveToken, getToken, getUserID, logout } from "./auth.js";
import { gql } from "./api.js";
import { USER_QUERY, XP_QUERY } from "./queries.js";
import { EVENT_PATH } from "./config.js";
import {
  totalXP,
  recentProjects,
  cumulativeXP,
  xpByProject,
  formatBytes,
} from "./transform.js";
import { xpOverTime, xpByProjectBars } from "./charts.js";

const form = document.getElementById("login-form");
const errorBox = document.getElementById("login-error");
const button = form.querySelector('button[type="submit"]');
const loginView = document.getElementById("login-view");
const profileView = document.getElementById("profile-view");
const statusBox = document.getElementById("status");
const profileData = document.getElementById("profile-data");

function showView() {
  const loggedIn = getToken() !== null;
  loginView.hidden = loggedIn;
  profileView.hidden = !loggedIn;
  if (loggedIn) loadProfile();
}

async function loadProfile() {
  profileData.hidden = true;
  statusBox.textContent = "Loading your Profile...";
  statusBox.classList.add("loading");

  try {
    const [userData, xpData] = await Promise.all([
      gql(USER_QUERY),
      gql(XP_QUERY, { userId: getUserID(), eventPath: EVENT_PATH }),
    ]);
    renderProfile(userData.user[0], xpData.transaction);
    statusBox.textContent = "";
    profileData.hidden = false;
  } catch (err) {
    if (getToken()) {
      statusBox.textContent = err.message;
    } else {
      // gql cleard dead token , send the user back to login
      showView();
      errorBox.textContent = err.message;
    }
  } finally {
    statusBox.classList.remove("loading");
  }
}

function renderProfile(user, rows) {
  document.getElementById("welcome").textContent = user.login;
  document.getElementById("user-id").textContent = `User #${user.id}`;
  document.getElementById("total-xp").textContent =
    `${totalXP(rows).toLocaleString()} XP`;
  document.getElementById("audit-ratio").textContent = (
    user.auditRatio ?? 0
  ).toFixed(1);
  document.getElementById("audit-detail").textContent =
    `Done ${formatBytes(user.totalUp)} · Received ${formatBytes(user.totalDown)}`;
  const names = recentProjects(rows);
  const items = (names.length ? names : ["No projects yet"]).map((name) => {
    const li = document.createElement("li");
    li.textContent = name;
    return li;
  });
  document.getElementById("recent-projects").replaceChildren(...items);
  const empty = "No XP yet!";
  document
    .getElementById("xp-chart")
    .replaceChildren(rows.length ? xpOverTime(cumulativeXP(rows)) : empty);
  document
    .getElementById("project-chart")
    .replaceChildren(rows.length ? xpByProjectBars(xpByProject(rows)) : empty);
}
// submit handler
form.addEventListener("submit", async (event) => {
  event.preventDefault();
  errorBox.textContent = "";
  button.disabled = true;

  const data = new FormData(form);
  const identifier = data.get("identifier").trim();
  const password = data.get("password");

  try {
    saveToken(await signin(identifier, password));
    form.reset();
    showView();
  } catch (err) {
    errorBox.textContent = err.message;
  } finally {
    button.disabled = false;
  }
});

document.getElementById("logout").addEventListener("click", () => {
  logout();
  showView();
});

showView(); // ask is user logged in already in case of refresh
