// ==================== ПРОВЕРКА АВТОРИЗАЦИИ ====================

// Проверка статуса авторизации и отображение нужного экрана
function checkAuth() {
  const currentUser = getCurrentUser();
  const screenAuth = document.getElementById('screen-auth');
  const mainContainer = document.getElementById('main-container');
  const adminToggleBtn = document.getElementById('admin-toggle-btn');
  
  if (!currentUser) {
    // Пользователь не авторизован - показываем экран входа
    screenAuth.classList.remove('hidden');
    mainContainer.classList.add('hidden');
    if (adminToggleBtn) {
      adminToggleBtn.classList.add('hidden');
    }
  } else {
    // Пользователь авторизован - показываем главный контейнер
    screenAuth.classList.add('hidden');
    mainContainer.classList.remove('hidden');
    
    // Показываем кнопку админ-панели если пользователь админ
    if (isAdmin() && adminToggleBtn) {
      adminToggleBtn.classList.remove('hidden');
    }
    
    // Обновляем данные пользователя на экране
    updateUserDisplayData();
    
    // Инициализируем тему для текущего пользователя
    initTheme();
    
    // Инициализируем админ панель если юзер админ
    if (isAdmin()) {
      initAdminOverlay();
      updateAdminStats();
      updateAdminUserList();
    }
    
    // Показываем главный экран
    showScreen('start');
  }
}