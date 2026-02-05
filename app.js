// ==================== СИСТЕМА АУТЕНТИФИКАЦИИ ====================

// Хэширование пароля (упрощённое, для демонстрации)
function hashPassword(password) {
  let hash = 0;
  for (let i = 0; i < password.length; i++) {
    const char = password.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return hash.toString(36);
}

// Получение всех пользователей из localStorage
function getAllUsers() {
  const users = localStorage.getItem('habitforge-users');
  return users ? JSON.parse(users) : {};
}

// Сохранение пользователей в localStorage
function saveAllUsers(users) {
  localStorage.setItem('habitforge-users', JSON.stringify(users));
}

// Регистрация нового пользователя
function registerUser(username, email, password) {
  const users = getAllUsers();
  
  // Проверка, существует ли уже пользователь с таким email
  if (users[email]) {
    return { success: false, message: 'Пользователь с таким email уже существует' };
  }
  
  // Проверка, существует ли уже пользователь с таким логином
  const existingUserWithUsername = Object.values(users).find(user => user.username === username);
  if (existingUserWithUsername) {
    return { success: false, message: 'Пользователь с таким логином уже существует' };
  }
  
  // Проверка длины пароля
  if (password.length < 6) {
    return { success: false, message: 'Пароль должен содержать минимум 6 символов' };
  }
  
  // Проверка длины логина
  if (username.length < 3) {
    return { success: false, message: 'Логин должен содержать минимум 3 символа' };
  }
  
  // Проверка, что логин содержит только буквы и цифры
  if (!/^[a-zA-Z0-9_]+$/.test(username)) {
    return { success: false, message: 'Логин может содержать только буквы, цифры и символ подчеркивания' };
  }
  
  // Создание пользователя
  users[email] = {
    username: username,
    email: email,
    passwordHash: hashPassword(password),
    createdAt: new Date().toISOString(),
    balance: 1000, // Начальный баланс
    lastLoginChange: null,
    avatar: null,
    challenges: [],
    groupChallenges: [],
    theme: 'light'
  };
  
  saveAllUsers(users);
  return { success: true, message: 'Регистрация успешна!' };
}

// Вход пользователя (по email)
function loginUser(email, password) {
  const users = getAllUsers();
  
  // Проверка существования пользователя
  if (!users[email]) {
    return { success: false, message: 'Пользователь не найден' };
  }
  
  // Проверка пароля
  if (users[email].passwordHash !== hashPassword(password)) {
    return { success: false, message: 'Неверный пароль' };
  }
  
  // Установка текущего пользователя
  localStorage.setItem('habitforge-current-user', email);
  return { success: true, message: 'Вход выполнен успешно' };
}

// Получение текущего пользователя
function getCurrentUser() {
  return localStorage.getItem('habitforge-current-user');
}

// Получение данных текущего пользователя
function getCurrentUserData() {
  const email = getCurrentUser();
  if (!email) return null;
  
  const users = getAllUsers();
  return users[email] || null;
}

// Сохранение данных текущего пользователя
function saveCurrentUserData(userData) {
  const email = getCurrentUser();
  if (!email) return;
  
  const users = getAllUsers();
  users[email] = userData;
  saveAllUsers(users);
}

// Выход пользователя
function logoutUser() {
  localStorage.removeItem('habitforge-current-user');
}

// Проверка, можно ли изменить логин (раз в 2 недели)
function canChangeLogin() {
  const userData = getCurrentUserData();
  if (!userData || !userData.lastLoginChange) return true;
  
  const now = new Date();
  const lastChange = new Date(userData.lastLoginChange);
  const twoWeeksInMs = 14 * 24 * 60 * 60 * 1000;
  
  return (now - lastChange) >= twoWeeksInMs;
}

// Получение оставшегося времени до возможности изменения логина
function getTimeUntilLoginChange() {
  const userData = getCurrentUserData();
  if (!userData || !userData.lastLoginChange) return null;
  
  const now = new Date();
  const lastChange = new Date(userData.lastLoginChange);
  const twoWeeksInMs = 14 * 24 * 60 * 60 * 1000;
  const timePassed = now - lastChange;
  const timeRemaining = twoWeeksInMs - timePassed;
  
  if (timeRemaining <= 0) return null;
  
  const days = Math.floor(timeRemaining / (24 * 60 * 60 * 1000));
  const hours = Math.floor((timeRemaining % (24 * 60 * 60 * 1000)) / (60 * 60 * 1000));
  const minutes = Math.floor((timeRemaining % (60 * 60 * 1000)) / (60 * 1000));
  
  return { days, hours, minutes };
}

// Форматирование времени для отображения
function formatTimeRemaining(time) {
  if (!time) return null;
  
  const parts = [];
  if (time.days > 0) {
    const daysText = time.days === 1 ? 'день' : 
                    (time.days >= 2 && time.days <= 4 ? 'дня' : 'дней');
    parts.push(`${time.days} ${daysText}`);
  }
  if (time.hours > 0) {
    const hoursText = time.hours === 1 ? 'час' : 
                     (time.hours >= 2 && time.hours <= 4 ? 'часа' : 'часов');
    parts.push(`${time.hours} ${hoursText}`);
  }
  if (time.minutes > 0) {
    const minutesText = time.minutes === 1 ? 'минута' : 
                       (time.minutes >= 2 && time.minutes <= 4 ? 'минуты' : 'минут');
    parts.push(`${time.minutes} ${minutesText}`);
  }
  
  return parts.join(' ');
}

// Изменение логина пользователя
async function changeUsername(newUsername) {
  const userData = getCurrentUserData();
  if (!userData) return { success: false, message: 'Пользователь не найден' };
  
  if (newUsername.length < 3) {
    return { success: false, message: 'Логин должен содержать минимум 3 символа' };
  }
  
  if (!/^[a-zA-Z0-9_]+$/.test(newUsername)) {
    return { success: false, message: 'Логин может содержать только буквы, цифры и символ подчеркивания' };
  }
  
  if (!canChangeLogin()) {
    const timeRemaining = getTimeUntilLoginChange();
    const formattedTime = formatTimeRemaining(timeRemaining);
    return { success: false, message: `Изменение логина будет доступно через ${formattedTime}` };
  }
  
  const users = await Promise.resolve(getAllUsers());
  const existingUserWithUsername = Object.values(users || {}).find(user => 
    user.username === newUsername && user.email !== userData.email
  );
  if (existingUserWithUsername) {
    return { success: false, message: 'Пользователь с таким логином уже существует' };
  }
  
  userData.username = newUsername;
  userData.lastLoginChange = new Date().toISOString();
  
  const save = saveCurrentUserData(userData);
  if (save && typeof save.then === 'function') await save;
  
  return { success: true, message: 'Логин успешно изменён' };
}

// Получение баланса пользователя
function getUserBalance() {
  const userData = getCurrentUserData();
  return userData ? (userData.balance || 0) : 0;
}

// Обновление баланса пользователя
function updateUserBalance(amount) {
  const userData = getCurrentUserData();
  if (!userData) return false;
  
  userData.balance = (userData.balance || 0) + amount;
  saveCurrentUserData(userData);
  return true;
}

// Установка баланса пользователя
function setUserBalance(email, amount) {
  const users = getAllUsers();
  if (!users[email]) return false;
  
  users[email].balance = amount;
  saveAllUsers(users);
  return true;
}

// Проверка, достаточно ли средств
function hasSufficientFunds(amount) {
  return getUserBalance() >= amount;
}

// Проверка, является ли текущий пользователь администратором
function isAdmin() {
  const currentUser = getCurrentUser();
  const adminEmails = ['zod3707@gmail.com', 'dav04010@gmail.com', 'fhhffhfhf247@gmail.com'];
  return adminEmails.includes(currentUser);
}