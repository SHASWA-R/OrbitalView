const KEY = "user";

let cache = null;
let loaded = false;

const read = () => {
  if (loaded) {
    return cache;
  }

  loaded = true;

  try {
    const raw = localStorage.getItem(KEY);
    cache = raw ? JSON.parse(raw) : null;
  } catch (error) {
    cache = null;
  }

  return cache;
};

export const getSession = () => read();

export const getToken = () => {
  return read()?.token || null;
};

export const saveSession = (session) => {
  cache = session || null;
  loaded = true;

  try {
    if (session) {
      localStorage.setItem(KEY, JSON.stringify(session));
    } else {
      localStorage.removeItem(KEY);
    }
  } catch (error) {
    // Keep the in-memory session if localStorage is unavailable.
  }
};

export const clearSession = () => {
  saveSession(null);
};