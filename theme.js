// ==================== АДМИН-ПАНЕЛЬ ====================

// Показать/скрыть админ-панель
function toggleAdminPanel() {
  const adminPanel = document.getElementById('admin-panel');
  const toggleBtn = document.getElementById('admin-toggle-btn');
  const adminOverlay = document.getElementById('admin-overlay');
  
  if (adminPanel.classList.contains('open')) {
    adminPanel.classList.remove('open');
    toggleBtn.classList.remove('open');
    adminOverlay.classList.remove('active');
  } else {
    adminPanel.classList.add('open');
    toggleBtn.classList.add('open');
    adminOverlay.classList.add('active');
  }
}

// Закрыть админ-панель при клике на оверлей
function initAdminOverlay() {
  const adminOverlay = document.getElementById('admin-overlay');
  if (adminOverlay) {
    adminOverlay.addEventListener('click', toggleAdminPanel);
  }
}

// Обновить статистику системы для админ-панели
function updateAdminStats() {
  const users = getAllUsers();
  const userCount = Object.keys(users).length;
  
  let totalBalance = 0;
  let totalChallenges = 0;
  let activeChallenges = 0;
  let completedChallenges = 0;
  let failedChallenges = 0;
  
  Object.values(users).forEach(user => {
    totalBalance += user.balance || 0;
    totalChallenges += user.challenges ? user.challenges.length : 0;
    
    if (user.challenges) {
      user.challenges.forEach(challenge => {
        if (challenge.isActive) {
          activeChallenges++;
        } else {
          // ИЗМЕНЕНО: Упрощенная логика определения статуса
          if (challenge.completedAsSuccess) {
            completedChallenges++;
          } else {
            failedChallenges++;
          }
        }
      });
    }
  });
  
  const statsContainer = document.getElementById('admin-stats');
  if (statsContainer) {
    statsContainer.innerHTML = `
      <div class="admin-stats-item">
        <span class="admin-stats-label"><i class="fas fa-users"></i> Пользователей:</span>
        <span class="admin-stats-value">${userCount}</span>
      </div>
      <div class="admin-stats-item">
        <span class="admin-stats-label"><i class="fas fa-wallet"></i> Общий баланс:</span>
        <span class="admin-stats-value">${totalBalance} ₽</span>
      </div>
      <div class="admin-stats-item">
        <span class="admin-stats-label"><i class="fas fa-trophy"></i> Всего челленджей:</span>
        <span class="admin-stats-value">${totalChallenges}</span>
      </div>
      <div class="admin-stats-item">
        <span class="admin-stats-label"><i class="fas fa-fire"></i> Активных:</span>
        <span class="admin-stats-value">${activeChallenges}</span>
      </div>
      <div class="admin-stats-item">
        <span class="admin-stats-label"><i class="fas fa-check"></i> Выполнено:</span>
        <span class="admin-stats-value">${completedChallenges}</span>
      </div>
      <div class="admin-stats-item">
        <span class="admin-stats-label"><i class="fas fa-skull"></i> Срывов:</span>
        <span class="admin-stats-value">${failedChallenges}</span>
      </div>
    `;
  }
  
  const systemInfo = document.getElementById('admin-system-info');
  if (systemInfo) {
    const now = new Date();
    systemInfo.innerHTML = `
      <div><i class="fas fa-code-branch"></i> Версия: 3.0</div>
      <div><i class="fas fa-calendar-alt"></i> Последнее обновление: ${now.toLocaleDateString('ru-RU')}</div>
      <div><i class="fas fa-database"></i> Всего данных: ${JSON.stringify(users).length} байт</div>
    `;
  }
}

// Обновить список пользователей в админ-панели
function updateAdminUserList() {
  const users = getAllUsers();
  const userListContainer = document.getElementById('admin-user-list');
  
  if (!userListContainer) return;
  
  if (Object.keys(users).length === 0) {
    userListContainer.innerHTML = '<div style="color: #bbdefb; text-align: center; padding: 15px;">Нет пользователей</div>';
    return;
  }
  
  let html = '';
  Object.values(users).forEach(user => {
    const isCurrentUser = user.email === getCurrentUser();
    html += `
      <div class="user-item ${isCurrentUser ? 'selected' : ''}" data-email="${user.email}">
        <div>
          <div style="font-weight: bold; font-size: 1rem;">@${user.username}</div>
          <div class="user-email">${user.email}</div>
        </div>
        <div class="user-balance">${user.balance || 0} ₽</div>
      </div>
    `;
  });
  
  userListContainer.innerHTML = html;
  
  userListContainer.querySelectorAll('.user-item').forEach(item => {
    item.addEventListener('click', () => {
      userListContainer.querySelectorAll('.user-item').forEach(i => {
        i.classList.remove('selected');
      });
      
      item.classList.add('selected');
      
      const email = item.dataset.email;
      document.getElementById('admin-user-email').value = email;
      
      showUserProfile(email);
    });
  });
}

// Рассчитать статистику пользователя
function calculateUserStats(user) {
  const stats = {
    total: user.challenges ? user.challenges.length : 0,
    completed: 0,
    failed: 0,
    active: 0,
    totalCompletedDays: 0,
    totalSkippedDays: 0,
    totalBets: 0
  };
  
  if (user.challenges) {
    user.challenges.forEach(challenge => {
      if (challenge.isActive) {
        stats.active++;
      } else {
        // ИЗМЕНЕНО: Упрощенная логика определения статуса
        if (challenge.completedAsSuccess) {
          stats.completed++;
        } else {
          stats.failed++;
        }
      }
      
      stats.totalCompletedDays += challenge.totalCompleted || 0;
      stats.totalSkippedDays += challenge.totalSkipped || 0;
      stats.totalBets += challenge.bet || 0;
    });
  }
  
  const totalChallenges = stats.completed + stats.failed;
  stats.successRate = totalChallenges > 0 ? Math.round((stats.completed / totalChallenges) * 100) : 0;
  
  return stats;
}

// Показать профиль пользователя в админ-панели
function showUserProfile(email) {
  const users = getAllUsers();
  const user = users[email];
  
  if (!user) {
    hideUserProfile();
    return;
  }
  
  const profileContainer = document.getElementById('admin-user-profile');
  
  const stats = calculateUserStats(user);
  
  let html = `
    <div class="admin-profile-header" style="display: flex; align-items: center; gap: 15px; margin-bottom: 20px;">
      <div class="admin-profile-avatar" style="width: 60px; height: 60px; border-radius: 50%; overflow: hidden; display: flex; align-items: center; justify-content: center; background: rgba(255, 255, 255, 0.1);">
        ${user.avatar ? `<img src="${user.avatar}" alt="Аватар" style="width: 100%; height: 100%; border-radius: 50%;">` : '<i class="fas fa-user" style="font-size: 1.5rem;"></i>'}
      </div>
      <div class="admin-profile-info">
        <h4 style="margin: 0 0 5px 0; color: white; font-size: 1.1rem;">@${user.username}</h4>
        <p style="margin: 0 0 5px 0; color: rgba(255, 255, 255, 0.7); font-size: 0.9rem;">${user.email}</p>
        <p style="margin: 0; color: #4caf50; font-weight: bold; font-size: 1rem;">Баланс: ${user.balance || 0} ₽</p>
        <p style="font-size: 0.8rem; color: #bbdefb; margin-top: 5px;">Зарегистрирован: ${new Date(user.createdAt).toLocaleDateString('ru-RU')}</p>
      </div>
    </div>
    
    <div class="admin-profile-stats" style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; margin-bottom: 15px;">
      <div class="admin-profile-stat" style="background: rgba(255, 255, 255, 0.1); padding: 10px; border-radius: 8px; text-align: center;">
        <div class="admin-profile-stat-value" style="color: white; font-weight: bold; font-size: 1.2rem;">${stats.total}</div>
        <div class="admin-profile-stat-label" style="color: rgba(255, 255, 255, 0.7); font-size: 0.8rem;">Всего челленджей</div>
      </div>
      <div class="admin-profile-stat" style="background: rgba(255, 255, 255, 0.1); padding: 10px; border-radius: 8px; text-align: center;">
        <div class="admin-profile-stat-value" style="color: white; font-weight: bold; font-size: 1.2rem;">${stats.completed}</div>
        <div class="admin-profile-stat-label" style="color: rgba(255, 255, 255, 0.7); font-size: 0.8rem;">Выполнено</div>
      </div>
      <div class="admin-profile-stat" style="background: rgba(255, 255, 255, 0.1); padding: 10px; border-radius: 8px; text-align: center;">
        <div class="admin-profile-stat-value" style="color: white; font-weight: bold; font-size: 1.2rem;">${stats.failed}</div>
        <div class="admin-profile-stat-label" style="color: rgba(255, 255, 255, 0.7); font-size: 0.8rem;">Срывов</div>
      </div>
      <div class="admin-profile-stat" style="background: rgba(255, 255, 255, 0.1); padding: 10px; border-radius: 8px; text-align: center;">
        <div class="admin-profile-stat-value" style="color: white; font-weight: bold; font-size: 1.2rem;">${stats.active}</div>
        <div class="admin-profile-stat-label" style="color: rgba(255, 255, 255, 0.7); font-size: 0.8rem;">В процессе</div>
      </div>
    </div>
  `;
  
  if (user.challenges && user.challenges.length > 0) {
    html += '<div class="admin-profile-challenges"><h5 style="color: white; margin-bottom: 10px; font-size: 1rem;">Последние челленджи:</h5>';
    
    const recentChallenges = [...user.challenges]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 3);
    
    recentChallenges.forEach(challenge => {
      let status = '';
      let statusClass = '';
      let statusColor = '';
      
      if (challenge.isActive) {
        status = 'Активный';
        statusClass = 'active';
        statusColor = '#f59e0b';
      } else {
        // ИЗМЕНЕНО: Упрощенная логика определения статуса
        if (challenge.completedAsSuccess) {
          status = 'Выполнен';
          statusClass = 'completed';
          statusColor = '#10b981';
        } else {
          status = 'Срыв';
          statusClass = 'failed';
          statusColor = '#ef4444';
        }
      }
      
      html += `
        <div class="admin-profile-challenge" style="background: rgba(255, 255, 255, 0.05); padding: 10px; border-radius: 8px; margin-bottom: 8px; border-left: 3px solid ${statusColor};">
          <div class="admin-profile-challenge-title" style="color: white; font-weight: bold; font-size: 0.9rem; margin-bottom: 5px;">${challenge.exercise}</div>
          <div class="admin-profile-challenge-details" style="display: flex; justify-content: space-between; color: rgba(255, 255, 255, 0.7); font-size: 0.8rem;">
            <span>${challenge.bet} ₽</span>
            <span>${new Date(challenge.createdAt).toLocaleDateString('ru-RU')}</span>
          </div>
          <div class="admin-profile-challenge-status ${statusClass}" style="color: ${statusColor}; font-weight: bold; font-size: 0.8rem; text-align: right;">${status}</div>
        </div>
      `;
    });
    
    html += '</div>';
  }
  
  profileContainer.innerHTML = html;
  profileContainer.classList.add('show');
}

// Скрыть профиль пользователя в админ-панели
function hideUserProfile() {
  const profileContainer = document.getElementById('admin-user-profile');
  profileContainer.classList.remove('show');
}

// Поиск пользователя в админ-панели
function searchAdminUser() {
  const searchTerm = document.getElementById('admin-search-user').value.toLowerCase().trim();
  
  if (!searchTerm) {
    updateAdminUserList();
    hideUserProfile();
    return;
  }
  
  const users = getAllUsers();
  const userListContainer = document.getElementById('admin-user-list');
  
  let html = '';
  let found = false;
  let foundUser = null;
  
  Object.values(users).forEach(user => {
    if (user.email.toLowerCase().includes(searchTerm) || 
        user.username.toLowerCase().includes(searchTerm)) {
      const isCurrentUser = user.email === getCurrentUser();
      html += `
        <div class="user-item ${isCurrentUser ? 'selected' : ''}" data-email="${user.email}">
          <div>
            <div style="font-weight: bold; font-size: 1rem;">@${user.username}</div>
            <div class="user-email">${user.email}</div>
          </div>
          <div class="user-balance">${user.balance || 0} ₽</div>
        </div>
      `;
      found = true;
      foundUser = user;
    }
  });
  
  if (!found) {
    html = '<div style="color: #bbdefb; text-align: center; padding: 15px;">Пользователи не найдены</div>';
    hideUserProfile();
  }
  
  userListContainer.innerHTML = html;
  
  if (foundUser) {
    userListContainer.querySelectorAll('.user-item').forEach(item => {
      item.addEventListener('click', () => {
        userListContainer.querySelectorAll('.user-item').forEach(i => {
          i.classList.remove('selected');
        });
        
        item.classList.add('selected');
        
        const email = item.dataset.email;
        document.getElementById('admin-user-email').value = email;
        
        showUserProfile(email);
      });
    });
    
    const firstFoundEmail = Object.values(users).find(user => 
      user.email.toLowerCase().includes(searchTerm) || 
      user.username.toLowerCase().includes(searchTerm)
    )?.email;
    
    if (firstFoundEmail) {
      showUserProfile(firstFoundEmail);
      document.getElementById('admin-user-email').value = firstFoundEmail;
    }
  }
}

// Добавить баланс пользователю (админ)
function adminAddBalance() {
  if (!isAdmin()) {
    showNotification('Доступ запрещён!', 'danger');
    return;
  }
  
  const email = document.getElementById('admin-user-email').value.trim();
  const amount = parseInt(document.getElementById('admin-amount').value);
  
  if (!email) {
    showNotification('Введите email пользователя', 'warning');
    return;
  }
  
  if (!amount || amount <= 0) {
    showNotification('Введите корректную сумму', 'warning');
    return;
  }
  
  const users = getAllUsers();
  if (!users[email]) {
    showNotification('Пользователь не найден', 'danger');
    return;
  }
  
  users[email].balance = (users[email].balance || 0) + amount;
  saveAllUsers(users);
  
  showNotification(`Баланс пользователя ${email} увеличен на ${amount} ₽. Новый баланс: ${users[email].balance} ₽`, 'success');
  
  updateAdminStats();
  updateAdminUserList();
  
  showUserProfile(email);
  
  document.getElementById('admin-amount').value = '';
}

// Вычесть баланс у пользователя (админ)
function adminSubtractBalance() {
  if (!isAdmin()) {
    showNotification('Доступ запрещён!', 'danger');
    return;
  }
  
  const email = document.getElementById('admin-user-email').value.trim();
  const amount = parseInt(document.getElementById('admin-amount').value);
  
  if (!email) {
    showNotification('Введите email пользователя', 'warning');
    return;
  }
  
  if (!amount || amount <= 0) {
    showNotification('Введите корректную сумму', 'warning');
    return;
  }
  
  const users = getAllUsers();
  if (!users[email]) {
    showNotification('Пользователь не найден', 'danger');
    return;
  }
  
  const currentBalance = users[email].balance || 0;
  if (currentBalance < amount) {
    showNotification(`Недостаточно средств. Текущий баланс: ${currentBalance} ₽`, 'warning');
    return;
  }
  
  users[email].balance = currentBalance - amount;
  saveAllUsers(users);
  
  showNotification(`Баланс пользователя ${email} уменьшен на ${amount} ₽. Новый баланс: ${users[email].balance} ₽`, 'success');
  
  updateAdminStats();
  updateAdminUserList();
  
  showUserProfile(email);
  
  document.getElementById('admin-amount').value = '';
}

// Установить баланс пользователя (админ)
function adminSetBalance() {
  if (!isAdmin()) {
    showNotification('Доступ запрещён!', 'danger');
    return;
  }
  
  const email = document.getElementById('admin-user-email').value.trim();
  const amount = parseInt(document.getElementById('admin-amount').value);
  
  if (!email) {
    showNotification('Введите email пользователя', 'warning');
    return;
  }
  
  if (!amount || amount < 0) {
    showNotification('Введите корректную сумму', 'warning');
    return;
  }
  
  const users = getAllUsers();
  if (!users[email]) {
    showNotification('Пользователь не найден', 'danger');
    return;
  }
  
  const oldBalance = users[email].balance || 0;
  users[email].balance = amount;
  saveAllUsers(users);
  
  showNotification(`Баланс пользователя ${email} установлен на ${amount} ₽. Старый баланс: ${oldBalance} ₽`, 'success');
  
  updateAdminStats();
  updateAdminUserList();
  
  showUserProfile(email);
  
  document.getElementById('admin-amount').value = '';
}

// Очистить все данные (админ)
function adminClearAllData() {
  if (!isAdmin()) {
    showNotification('Доступ запрещён!', 'danger');
    return;
  }
  
  if (!confirm('ВНИМАНИЕ! Вы собираетесь удалить ВСЕ данные приложения. Это действие нельзя отменить. Продолжить?')) {
    return;
  }
  
  if (!confirm('Последнее предупреждение! Все пользователи, челленджи и настройки будут удалены. Продолжить?')) {
    return;
  }
  
  localStorage.removeItem('habitforge-users');
  localStorage.removeItem('habitforge-current-user');
  localStorage.removeItem('habitforge-theme');
  
  showNotification('Все данные приложения удалены. Страница будет перезагружена.', 'warning');
  
  setTimeout(() => {
    location.reload();
  }, 2000);
}

// Экспорт данных (админ)
function adminExportData() {
  if (!isAdmin()) {
    showNotification('Доступ запрещён!', 'danger');
    return;
  }
  
  const data = {
    users: getAllUsers(),
    exportDate: new Date().toISOString(),
    version: '3.0'
  };
  
  const dataStr = JSON.stringify(data, null, 2);
  const dataBlob = new Blob([dataStr], {type: 'application/json'});
  const url = URL.createObjectURL(dataBlob);
  
  const a = document.createElement('a');
  a.href = url;
  a.download = `habitforge-backup-${new Date().toISOString().split('T')[0]}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  
  URL.revokeObjectURL(url);
  
  showNotification('Данные успешно экспортированы', 'success');
}

// Экспорт пользователей (админ)
function adminExportUsers() {
  if (!isAdmin()) {
    showNotification('Доступ запрещён!', 'danger');
    return;
  }
  
  const users = getAllUsers();
  const usersData = {
    users: Object.values(users).map(user => ({
      username: user.username,
      email: user.email,
      balance: user.balance || 0,
      createdAt: user.createdAt,
      challengesCount: user.challenges ? user.challenges.length : 0
    })),
    exportDate: new Date().toISOString()
  };
  
  const dataStr = JSON.stringify(usersData, null, 2);
  const dataBlob = new Blob([dataStr], {type: 'application/json'});
  const url = URL.createObjectURL(dataBlob);
  
  const a = document.createElement('a');
  a.href = url;
  a.download = `habitforge-users-${new Date().toISOString().split('T')[0]}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  
  URL.revokeObjectURL(url);
  
  showNotification('Список пользователей успешно экспортирован', 'success');
}

// Импорт данных (админ)
function adminImportData() {
  if (!isAdmin()) {
    showNotification('Доступ запрещён!', 'danger');
    return;
  }
  
  const fileInput = document.getElementById('admin-import-file');
  const file = fileInput.files[0];
  
  if (!file) {
    showNotification('Выберите файл для импорта', 'warning');
    return;
  }
  
  if (!confirm('ВНИМАНИЕ! Импорт данных заменит текущие данные. Продолжить?')) {
    return;
  }
  
  const reader = new FileReader();
  reader.onload = function(e) {
    try {
      const data = JSON.parse(e.target.result);
      
      if (!data.users) {
        showNotification('Неверный формат файла', 'danger');
        return;
      }
      
      saveAllUsers(data.users);
      
      showNotification(`Данные успешно импортированы. Загружено ${Object.keys(data.users).length} пользователей. Страница будет перезагружена.`, 'success');
      
      setTimeout(() => {
        location.reload();
      }, 2000);
      
    } catch (error) {
      showNotification('Ошибка при чтении файла: ' + error.message, 'danger');
    }
  };
  
  reader.readAsText(file);
}

// Инициализировать админ-панель
function initAdminPanel() {
  const currentUser = getCurrentUser();
  
  const adminToggleBtn = document.getElementById('admin-toggle-btn');
  const adminPanel = document.getElementById('admin-panel');
  
  if (isAdmin()) {
    adminToggleBtn.classList.remove('hidden');
    adminPanel.classList.remove('hidden');
    
    // Обновляем статистику
    updateAdminStats();
    updateAdminUserList();
  } else {
    adminToggleBtn.classList.add('hidden');
    adminPanel.classList.add('hidden');
  }
}

// ==================== УПРАВЛЕНИЕ ТЕМОЙ ====================

// Получение сохранённой темы
function getSavedTheme() {
  return localStorage.getItem('habitforge-theme') || 'light';
}

// Сохранение темы
function saveTheme(theme) {
  localStorage.setItem('habitforge-theme', theme);
}

// Применение темы
function applyTheme(theme) {
  if (theme === 'dark') {
    document.body.classList.add('dark-theme');
  } else {
    document.body.classList.remove('dark-theme');
  }
}

// Инициализация темы
function initTheme() {
  const savedTheme = getSavedTheme();
  applyTheme(savedTheme);
  
  // Обновляем кнопки выбора темы
  updateThemeButtons(savedTheme);
  
  // Добавляем обработчики для кнопок выбора темы
  const themeOptions = document.querySelectorAll('.theme-option');
  themeOptions.forEach(option => {
    option.addEventListener('click', () => {
      const theme = option.dataset.theme;
      saveTheme(theme);
      applyTheme(theme);
      updateThemeButtons(theme);
      showNotification(`Тема изменена на ${theme === 'dark' ? 'тёмную' : 'светлую'}`, 'success');
    });
  });
}

// Обновление кнопок выбора темы
function updateThemeButtons(activeTheme) {
  const themeOptions = document.querySelectorAll('.theme-option');
  themeOptions.forEach(option => {
    if (option.dataset.theme === activeTheme) {
      option.classList.add('active');
    } else {
      option.classList.remove('active');
    }
  });
}