// ==================== API-слой для Habit_Forge (MySQL бэкенд) ====================
// Подключается когда window.USE_API === true и window.API_BASE задан.

(function() {
  if (!window.USE_API || !window.API_BASE) return;

  const BASE = window.API_BASE;
  function getToken() {
    return localStorage.getItem('habitforge-token') || '';
  }
  function authHeaders() {
    const t = getToken();
    return { 'Content-Type': 'application/json', ...(t ? { 'Authorization': 'Bearer ' + t } : {}) };
  }

  window.__userCache = null;

  window.fetchMe = async function() {
    const token = getToken();
    if (!token) return null;
    try {
      const r = await fetch(BASE + '/auth/me', { headers: { 'Authorization': 'Bearer ' + token } });
      if (!r.ok) return null;
      const user = await r.json();
      window.__userCache = user;
      return user;
    } catch (e) {
      return null;
    }
  };

  // Переопределяем функции из app.js при работе с API
  window.getCurrentUser = function() {
    return localStorage.getItem('habitforge-current-user');
  };

  window.getCurrentUserData = function() {
    return window.__userCache || null;
  };

  window.saveCurrentUserData = async function(userData) {
    if (!userData) return;
    try {
      const body = {};
      if (userData.username !== undefined) body.username = userData.username;
      if (userData.avatar !== undefined) body.avatar = userData.avatar;
      if (userData.theme !== undefined) body.theme = userData.theme;
      if (userData.lastLoginChange !== undefined) body.lastLoginChange = userData.lastLoginChange;
      const r = await fetch(BASE + '/auth/me', {
        method: 'PATCH',
        headers: authHeaders(),
        body: JSON.stringify(body)
      });
      if (!r.ok) return;
      const fullUser = await r.json();
      window.__userCache = fullUser;
    } catch (e) {
      console.error('saveCurrentUserData API error', e);
    }
  };

  window.getAllUsers = async function() {
    try {
      const r = await fetch(BASE + '/admin/users', { headers: authHeaders() });
      if (!r.ok) return {};
      return await r.json();
    } catch (e) {
      return {};
    }
  };

  window.registerUser = async function(username, email, password) {
    try {
      const r = await fetch(BASE + '/auth/register', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ username, email, password })
      });
      const data = await r.json();
      if (data.success) {
        localStorage.setItem('habitforge-token', data.token);
        localStorage.setItem('habitforge-current-user', data.email);
        await window.fetchMe();
      }
      return data;
    } catch (e) {
      return { success: false, message: 'Ошибка сети' };
    }
  };

  window.loginUser = async function(email, password) {
    try {
      const r = await fetch(BASE + '/auth/login', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ email, password })
      });
      const data = await r.json();
      if (data.success) {
        localStorage.setItem('habitforge-token', data.token);
        localStorage.setItem('habitforge-current-user', data.email);
        await window.fetchMe();
      }
      return data;
    } catch (e) {
      return { success: false, message: 'Ошибка сети' };
    }
  };

  window.logoutUser = function() {
    localStorage.removeItem('habitforge-token');
    localStorage.removeItem('habitforge-current-user');
    window.__userCache = null;
  };

  window.updateUserBalance = async function(amount) {
    const user = window.__userCache;
    if (!user) return false;
    user.balance = (user.balance || 0) + amount;
    window.__userCache = user;
    return true;
  };

  window.setUserBalance = async function(email, amount) {
    try {
      const r = await fetch(BASE + '/admin/users/' + encodeURIComponent(email) + '/balance', {
        method: 'PATCH',
        headers: authHeaders(),
        body: JSON.stringify({ amount: parseInt(amount, 10), action: 'set' })
      });
      const data = await r.json();
      return data.success;
    } catch (e) {
      return false;
    }
  };

  // ——— Челленджи ———
  window.apiCreateChallenge = async function(params) {
    try {
      const r = await fetch(BASE + '/challenges', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify(params)
      });
      const data = await r.json();
      if (data.user) window.__userCache = data.user;
      return data;
    } catch (e) {
      return { success: false, message: 'Ошибка сети' };
    }
  };

  window.apiMarkChallengeDay = async function(challengeId, date, status) {
    try {
      const r = await fetch(BASE + '/challenges/' + challengeId + '/day', {
        method: 'PATCH',
        headers: authHeaders(),
        body: JSON.stringify({ date, status })
      });
      const data = await r.json();
      if (data.user) window.__userCache = data.user;
      return data;
    } catch (e) {
      return { success: false, message: 'Ошибка сети' };
    }
  };

  window.apiDeleteChallenge = async function(challengeId) {
    try {
      const r = await fetch(BASE + '/challenges/' + challengeId, { method: 'DELETE', headers: authHeaders() });
      const data = await r.json();
      if (data.user) window.__userCache = data.user;
      return data;
    } catch (e) {
      return { success: false };
    }
  };

  window.apiGiveUpChallenge = async function(challengeId) {
    try {
      const r = await fetch(BASE + '/challenges/' + challengeId + '/give-up', {
        method: 'POST',
        headers: authHeaders()
      });
      const data = await r.json();
      if (data.user) window.__userCache = data.user;
      return data;
    } catch (e) {
      return { success: false };
    }
  };

  window.apiJoinGroupChallenge = async function() {
    try {
      const r = await fetch(BASE + '/group-challenges/current/join', {
        method: 'POST',
        headers: authHeaders()
      });
      const data = await r.json();
      if (data.user) window.__userCache = data.user;
      return data;
    } catch (e) {
      return { success: false, message: 'Ошибка сети' };
    }
  };

  window.apiMarkGroupDay = async function(status, date) {
    try {
      const r = await fetch(BASE + '/group-challenges/current/mark-day', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ status, date })
      });
      const data = await r.json();
      if (data.user) window.__userCache = data.user;
      return data;
    } catch (e) {
      return { success: false, message: 'Ошибка сети' };
    }
  };

  window.fetchGroupChallengeCurrent = async function() {
    try {
      const r = await fetch(BASE + '/group-challenges/current', { headers: authHeaders() });
      if (!r.ok) return;
      const data = await r.json();
      window.__groupChallengeCurrent = data.groupChallenge;
      window.__groupChallengeParticipants = data.participants || [];
    } catch (e) {}
  };
})();
