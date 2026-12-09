import { signin, saveToken, getToken, getUserID, logout } from "./auth.js";

const form = document.getElementById("login-form");
const errorBox = document.getElementById("login-error");
const button = form.querySelector('button[type="submit"]');
const loginView = document.getElementById("login-view");
const profileView = document.getElementById("profile-view");

function showView() {
  const loggedIn = getToken() !== null;
  loginView.hidden = loggedIn;
  profileView.hidden = !loggedIn;
  if (loggedIn) {
    document.getElementById("welcome").textContent =
      `Signed in as user ${getUserID()}`;
  }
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
