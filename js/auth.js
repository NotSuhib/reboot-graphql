import { SIGNIN_URL } from "./config.js";

const TOKEN_KEY = "jwt";

export function saveToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function logout() {
  localStorage.removeItem(TOKEN_KEY);
}

// read the payload only, only the server can verify its signature
export function decodeJWT(token) {
  try {
    // base64url ot base64 as atob only understand base64
    const base64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    return null;
  }
}

// return the token only if its there and not expired otherwiese it clears it
export function getToken() {
  const token = localStorage.getItem(TOKEN_KEY);
  const payload = token && decodeJWT(token);
  if (!payload || payload.exp * 1000 <= Date.now()) {
    logout();
    return null;
  }
  return token;
}

export function getUserID() {
  const token = getToken();
  return token ? Number(decodeJWT(token).sub) : null;
}

export async function signin(identifier, password) {
  //encode to utf-8, arabic letters ,emoji would throw

  const bytes = new TextEncoder().encode(`${identifier}:${password}`);
  const credentials = btoa(String.fromCharCode(...bytes));

  let res;
  try {
    res = await fetch(SIGNIN_URL, {
      method: "POST",
      headers: { Authorization: `Basic ${credentials}` },
    });
  } catch {
    throw new Error("Network error. check your connection and try again!");
  }
  if (res.status === 401 || res.status === 403) {
    throw new Error("Wrong username/email or password");
  }
  if (!res.ok) {
    throw new Error(`Sign-in failed - HTTP ${res.status}, Try again later`);
  }
  return res.json();
}
