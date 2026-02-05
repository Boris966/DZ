// ==================== КОНСТАНТЫ И ГЛОБАЛЬНЫЕ ПЕРЕМЕННЫЕ ====================

const MAX_CHALLENGES = 5;
const CHALLENGES_PER_PAGE = 5;
const MAX_PAGES = 10;
const DELETE_TIME_LIMIT = 12 * 60 * 60 * 1000;

const GROUP_CHALLENGE_ENTRY_FEE = 500;
const GROUP_CHALLENGE_BASE_PRIZE = 1500;
const GROUP_CHALLENGE_MAX_PARTICIPANTS = 10;

const BET_MIN = 500;
const BET_MAX = 1500;

// Глобальные переменные
let allChallenges = [];
let currentHabitIndex = -1;
let challengeToDeleteIndex = -1;
let currentFilter = 'all';
let currentPage = 1;
let totalPages = 1;
let currentGroupChallenge = null;

// Данные об упражнениях
const EXERCISE_INFO = {
  'Отжимания': {
    repsLabel: 'Повторений в подходе',
    repsMin: 1,
    repsMax: 30,
    setsLabel: 'Подходов за тренировку',
    setsMin: 1,
    setsMax: 15,
    daysLabel: 'Тренировок в неделю',
    daysMin: 3,
    daysMax: 6,
    note: 'Для начинающих рекомендуется начинать с 5-10 повторений.'
  },
  'Подтягивания': {
    repsLabel: 'Повторений в подходе',
    repsMin: 1,
    repsMax: 20,
    setsLabel: 'Подходов за тренировку',
    setsMin: 1,
    setsMax: 10,
    daysLabel: 'Тренировок в неделю',
    daysMin: 3,
    daysMax: 5,
    note: 'Упражнение высокой сложности. Можно использовать гравитрон или резинки для помощи.'
  },
  'Приседания': {
    repsLabel: 'Повторений в подходе',
    repsMin: 1,
    repsMax: 50,
    setsLabel: 'Подходов за тренировку',
    setsMin: 1,
    setsMax: 15,
    daysLabel: 'Тренировок в неделю',
    daysMin: 3,
    daysMax: 6,
    note: 'Можно добавлять вес (гантели, штанга) для увеличения сложности.'
  },
  'Планка': {
    repsLabel: 'Время (секунды в подходе)',
    repsMin: 10,
    repsMax: 180,
    setsLabel: 'Подходов за тренировку',
    setsMin: 1,
    setsMax: 10,
    daysLabel: 'Тренировок в неделю',
    daysMin: 3,
    daysMax: 6,
    note: 'Вместо повторений — время удержания. Можно выполнять на предплечьях или прямых руках.'
  },
  'Бег': {
    repsLabel: 'Время (минуты за тренировку)',
    repsMin: 10,
    repsMax: 60,
    setsLabel: 'Подходов (интервалов)',
    setsMin: 1,
    setsMax: 5,
    daysLabel: 'Тренировок в неделю',
    daysMin: 3,
    daysMax: 6,
    note: 'Можно заменить на дистанцию (например, 1-10 км) или интервальный бег.'
  },
  'Ходьба': {
    repsLabel: 'Время (минуты за тренировку)',
    repsMin: 15,
    repsMax: 120,
    setsLabel: 'Подходов (сессий)',
    setsMin: 1,
    setsMax: 3,
    daysLabel: 'Тренировок в неделю',
    daysMin: 3,
    daysMax: 7,
    note: 'Подходит для восстановления или низкоинтенсивных дней.'
  },
  'Пресс': {
    repsLabel: 'Повторений в подходе',
    repsMin: 1,
    repsMax: 50,
    setsLabel: 'Подходов за тренировку',
    setsMin: 1,
    setsMax: 15,
    daysLabel: 'Тренировок в неделю',
    daysMin: 3,
    daysMax: 6,
    note: 'Можно варьировать: прямые скручивания, боковые, с поднятыми ногами.'
  }
};

// ==================== УТИЛИТЫ ====================

function calculateMaxSkips(daysPerWeek) {
  const skipLimits = {
    6: 1,
    5: 2,
    4: 3,
    3: 4,
    2: 5,
    1: 6
  };
  return skipLimits[daysPerWeek] || 4;
}

function getCurrentMonthYear() {
  const now = new Date();
  return {
    month: now.getMonth(),
    year: now.getFullYear()
  };
}

function getMonthName(monthIndex) {
  const months = [
    'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
    'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'
  ];
  return months[monthIndex];
}

function isOver12Hours(challenge) {
  const now = new Date();
  const createdAt = new Date(challenge.createdAt);
  const timeDiff = now - createdAt;
  return timeDiff > DELETE_TIME_LIMIT;
}

function getRemainingTime(challenge) {
  const now = new Date();
  const createdAt = new Date(challenge.createdAt);
  const timeDiff = now - createdAt;
  const remainingTime = DELETE_TIME_LIMIT - timeDiff;
  
  if (remainingTime <= 0) return 0;
  
  const hours = Math.floor(remainingTime / (60 * 60 * 1000));
  const minutes = Math.floor((remainingTime % (60 * 60 * 1000)) / (60 * 1000));
  
  return { hours, minutes };
}

function formatTime(remainingTime) {
  if (remainingTime === 0) return 'истекло';
  
  const hoursText = remainingTime.hours === 1 ? 'час' : 
                   (remainingTime.hours >= 2 && remainingTime.hours <= 4 ? 'часа' : 'часов');
  const minutesText = remainingTime.minutes === 1 ? 'минута' : 
                     (remainingTime.minutes >= 2 && remainingTime.minutes <= 4 ? 'минуты' : 'минут');
  
  return `${remainingTime.hours} ${hoursText} ${remainingTime.minutes} ${minutesText}`;
}

function getWeekStart() {
  const now = new Date();
  const startOfWeek = new Date(now);
  
  const day = startOfWeek.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  startOfWeek.setDate(startOfWeek.getDate() + diff);
  
  startOfWeek.setHours(7, 0, 0, 0);
  
  return startOfWeek;
}

function getWeekEnd() {
  const startOfWeek = getWeekStart();
  const endOfWeek = new Date(startOfWeek);
  
  endOfWeek.setDate(endOfWeek.getDate() + 6);
  
  endOfWeek.setHours(23, 0, 0, 0);
  
  return endOfWeek;
}

function isGroupChallengeActive() {
  const now = new Date();
  const weekStart = getWeekStart();
  const weekEnd = getWeekEnd();
  
  return now >= weekStart && now <= weekEnd;
}

function formatGroupChallengeTime(remainingTime) {
  if (remainingTime <= 0) return 'завершён';
  
  const days = Math.floor(remainingTime / (24 * 60 * 60 * 1000));
  const hours = Math.floor((remainingTime % (24 * 60 * 60 * 1000)) / (60 * 60 * 1000));
  const minutes = Math.floor((remainingTime % (60 * 60 * 1000)) / (60 * 1000));
  
  const daysText = days === 1 ? 'день' : (days >= 2 && days <= 4 ? 'дня' : 'дней');
  const hoursText = hours === 1 ? 'час' : (hours >= 2 && hours <= 4 ? 'часа' : 'часов');
  const minutesText = minutes === 1 ? 'минута' : (minutes >= 2 && minutes <= 4 ? 'минуты' : 'минут');
  
  if (days > 0) {
    return `${days} ${daysText} ${hours} ${hoursText}`;
  } else if (hours > 0) {
    return `${hours} ${hoursText} ${minutes} ${minutesText}`;
  } else {
    return `${minutes} ${minutesText}`;
  }
}

// ==================== ОБЩИЙ ЧЕЛЛЕНДЖ ====================

// Создание случайного общего челленджа (1-3 челленджа)
function createRandomGroupChallenge() {
  const exercises = ['Отжимания', 'Подтягивания', 'Приседания', 'Планка', 'Бег', 'Ходьба', 'Пресс (скручивания)'];
  
  // Случайное количество челленджей от 1 до 3
  const numChallenges = Math.floor(Math.random() * 3) + 1;
  const challenges = [];
  
  for (let i = 0; i < numChallenges; i++) {
    const exercise = exercises[Math.floor(Math.random() * exercises.length)];
    
    const exerciseInfo = EXERCISE_INFO[exercise];
    const reps = Math.floor(Math.random() * (exerciseInfo.repsMax - exerciseInfo.repsMin + 1)) + exerciseInfo.repsMin;
    const sets = Math.floor(Math.random() * (exerciseInfo.setsMax - exerciseInfo.setsMin + 1)) + exerciseInfo.setsMin;
    const daysPerWeek = Math.floor(Math.random() * (exerciseInfo.daysMax - exerciseInfo.daysMin + 1)) + exerciseInfo.daysMin;
    
    const maxSkips = calculateMaxSkips(daysPerWeek);
    const habitText = `${exercise}: ${sets} подход(ов) по ${reps} раз, ${daysPerWeek} раз(а) в неделю`;
    
    challenges.push({
      exercise: exercise,
      reps: reps,
      sets: sets,
      daysPerWeek: daysPerWeek,
      maxSkips: maxSkips,
      title: habitText
    });
  }
  
  const weekStart = getWeekStart();
  const weekEnd = getWeekEnd();
  
  return {
    id: `group_${weekStart.getTime()}`,
    title: numChallenges === 1 ? challenges[0].title : `${numChallenges} разных челленджей`,
    challenges: challenges,
    startDate: weekStart.toISOString(),
    endDate: weekEnd.toISOString(),
    createdAt: weekStart.toISOString(),
    basePrize: GROUP_CHALLENGE_BASE_PRIZE,
    entryFee: GROUP_CHALLENGE_ENTRY_FEE,
    totalPrize: GROUP_CHALLENGE_BASE_PRIZE,
    participants: [],
    isActive: isGroupChallengeActive(),
    weekNumber: Math.floor(weekStart.getTime() / (7 * 24 * 60 * 60 * 1000))
  };
}

function getCurrentGroupChallenge() {
  if (window.USE_API) {
    const ud = getCurrentUserData();
    return (ud && ud.groupChallenge) || null;
  }
  const weekStart = getWeekStart();
  const allUsers = getAllUsers();
  let existingGroupChallenge = null;
  
  for (const email in allUsers) {
    const user = allUsers[email];
    if (user.groupChallenges && user.groupChallenges.length > 0) {
      const groupChallenge = user.groupChallenges.find(gc => gc.weekNumber === Math.floor(weekStart.getTime() / (7 * 24 * 60 * 60 * 1000)));
      if (groupChallenge) {
        existingGroupChallenge = groupChallenge;
        break;
      }
    }
  }
  
  if (!existingGroupChallenge) {
    existingGroupChallenge = createRandomGroupChallenge();
    for (const email in allUsers) {
      const user = allUsers[email];
      if (!user.groupChallenges) user.groupChallenges = [];
      user.groupChallenges = user.groupChallenges.filter(gc => {
        const gcDate = new Date(gc.createdAt);
        return (Date.now() - gcDate) < (28 * 24 * 60 * 60 * 1000);
      });
      const existingIndex = user.groupChallenges.findIndex(gc => gc.weekNumber === existingGroupChallenge.weekNumber);
      if (existingIndex === -1) user.groupChallenges.push({...existingGroupChallenge});
      else user.groupChallenges[existingIndex] = {...existingGroupChallenge};
    }
    saveAllUsers(allUsers);
  }
  
  existingGroupChallenge.isActive = isGroupChallengeActive();
  return existingGroupChallenge;
}

function isUserInGroupChallenge() {
  const userData = getCurrentUserData();
  if (!userData || !userData.groupChallenges) return false;
  
  const currentGroupChallenge = getCurrentGroupChallenge();
  const userGroupChallenge = userData.groupChallenges.find(gc => gc.weekNumber === currentGroupChallenge.weekNumber);
  
  return userGroupChallenge && userGroupChallenge.participants && 
         userGroupChallenge.participants.some(p => p.userId === userData.email);
}

function getUserGroupChallengeData() {
  const userData = getCurrentUserData();
  if (!userData || !userData.groupChallenges) return null;
  
  const currentGroupChallenge = getCurrentGroupChallenge();
  const userGroupChallenge = userData.groupChallenges.find(gc => gc.weekNumber === currentGroupChallenge.weekNumber);
  
  if (!userGroupChallenge || !userGroupChallenge.participants) return null;
  
  return userGroupChallenge.participants.find(p => p.userId === userData.email);
}

function getAllGroupChallengeParticipants() {
  if (window.USE_API && window.__groupChallengeParticipants) {
    return window.__groupChallengeParticipants.map(p => ({
      username: p.username,
      email: p.email,
      daysDone: p.daysDone || 0,
      daysSkipped: p.daysSkipped || 0,
      history: p.history || [],
      isActive: p.isActive !== false,
      joinedAt: p.joinedAt
    }));
  }
  const allUsers = getAllUsers();
  const currentGroupChallenge = getCurrentGroupChallenge();
  const participants = [];
  
  for (const email in allUsers) {
    const user = allUsers[email];
    if (user.groupChallenges) {
      const userGroupChallenge = user.groupChallenges.find(gc => gc.weekNumber === currentGroupChallenge.weekNumber);
      if (userGroupChallenge && userGroupChallenge.participants) {
        const userParticipant = userGroupChallenge.participants.find(p => p.userId === email);
        if (userParticipant) {
          participants.push({
            username: user.username,
            email: email,
            daysDone: userParticipant.daysDone || 0,
            daysSkipped: userParticipant.daysSkipped || 0,
            history: userParticipant.history || [],
            isActive: userParticipant.isActive !== false,
            joinedAt: userParticipant.joinedAt
          });
        }
      }
    }
  }
  
  return participants;
}

function isGroupChallengeFull() {
  const participants = getAllGroupChallengeParticipants();
  return participants.length >= GROUP_CHALLENGE_MAX_PARTICIPANTS;
}

function calculateTotalPrize() {
  const participants = getAllGroupChallengeParticipants();
  return GROUP_CHALLENGE_BASE_PRIZE + (participants.length * GROUP_CHALLENGE_ENTRY_FEE);
}

function getGroupChallengeRemainingTime() {
  const currentGroupChallenge = getCurrentGroupChallenge();
  const now = new Date();
  const endDate = new Date(currentGroupChallenge.endDate);
  const remainingTime = endDate - now;
  
  return Math.max(0, remainingTime);
}

// ==================== ФУНКЦИИ ДЛЯ РАБОТЫ С ЧЕЛЛЕНДЖАМИ ====================

function getCompletionDate(challenge) {
  if (challenge.history && challenge.history.length > 0) {
    const sortedHistory = [...challenge.history].sort((a, b) => 
      new Date(b.timestamp) - new Date(a.timestamp)
    );
    return new Date(sortedHistory[0].timestamp);
  }
  return new Date(challenge.createdAt);
}

function isChallengeInCurrentMonth(challenge) {
  const completionDate = getCompletionDate(challenge);
  const current = getCurrentMonthYear();
  return completionDate.getMonth() === current.month && 
         completionDate.getFullYear() === current.year;
}

function filterChallenges(challenges) {
  let filtered = challenges;
  
  switch(currentFilter) {
    case 'all':
      break;
    case 'active':
      filtered = filtered.filter(challenge => challenge.isActive);
      break;
    case 'completed':
      filtered = filtered.filter(challenge => {
        if (!challenge.isActive) {
          // Упрощенная логика - если челлендж успешно завершен
          return challenge.completedAsSuccess === true && isChallengeInCurrentMonth(challenge);
        }
        return false;
      });
      break;
    case 'failed':
      filtered = filtered.filter(challenge => {
        if (!challenge.isActive) {
          // Упрощенная логика - если челлендж провален (срыв)
          return challenge.completedAsSuccess === false && isChallengeInCurrentMonth(challenge);
        }
        return false;
      });
      break;
  }
  
  return filtered;
}

function limitInputValue(inputElement, min, max, showWarning = true) {
  let value = parseInt(inputElement.value) || min;
  let showWarningMessage = false;
  
  if (value < min) {
    value = min;
  } else if (value > max) {
    value = max;
    showWarningMessage = showWarning;
  }
  
  inputElement.value = value;
  
  if (inputElement.id === 'bet-input' && showWarningMessage) {
    const warningElement = document.getElementById('bet-limit-warning');
    if (warningElement) {
      warningElement.style.display = 'block';
      setTimeout(() => {
        warningElement.style.display = 'none';
      }, 4000);
    }
  }
  
  return value;
}

function updateBalanceDisplay() {
  const balance = getUserBalance();
  const balanceAmount = document.getElementById('balance-amount');
  const profileBalanceAmount = document.getElementById('profile-balance-amount');
  
  if (balanceAmount) {
    balanceAmount.textContent = balance;
  }
  
  if (profileBalanceAmount) {
    profileBalanceAmount.textContent = balance;
  }
  
  updateBalanceIndicator();
}

function updateBalanceIndicator() {
  const fundsIndicator = document.getElementById('funds-indicator');
  const betInput = document.getElementById('bet-input');
  
  if (!fundsIndicator || !betInput) return;
  
  const currentBalance = getUserBalance();
  const betAmount = parseInt(betInput.value) || BET_MIN;
  
  if (betAmount > 0) {
    fundsIndicator.style.display = 'block';
    
    if (currentBalance >= betAmount) {
      fundsIndicator.style.background = 'linear-gradient(135deg, rgba(16, 185, 129, 0.15), rgba(5, 150, 105, 0.1))';
      fundsIndicator.style.borderLeft = '5px solid var(--success)';
      fundsIndicator.innerHTML = `<i class="fas fa-check-circle"></i> Средств достаточно. Останется: <strong>${currentBalance - betAmount} ₽</strong>`;
    } else {
      fundsIndicator.style.background = 'linear-gradient(135deg, rgba(239, 68, 68, 0.15), rgba(220, 38, 38, 0.1))';
      fundsIndicator.style.borderLeft = '5px solid var(--danger)';
      fundsIndicator.innerHTML = `<i class="fas fa-exclamation-circle"></i> Недостаточно средств. Не хватает: <strong>${betAmount - currentBalance} ₽</strong>`;
    }
  } else {
    fundsIndicator.style.display = 'none';
  }
}

function updateSkipLimitInfo() {
  const daysInput = document.getElementById('days-input');
  const skipLimitInfo = document.getElementById('skip-limit-info');
  const daysPerWeek = parseInt(daysInput.value) || 3;
  const maxSkips = calculateMaxSkips(daysPerWeek);
  
  // ИСПРАВЛЕНО: Используем textContent вместо innerHTML
  const skipIcon = document.createElement('i');
  skipIcon.className = 'fas fa-exclamation-circle';
  
  const span = document.createElement('span');
  span.appendChild(skipIcon);
  span.appendChild(document.createTextNode(` Допустимо пропусков: ${maxSkips}`));
  
  skipLimitInfo.innerHTML = '';
  skipLimitInfo.appendChild(span);
}

function updateExerciseInfo() {
  const exerciseSelect = document.getElementById('exercise-select');
  const selectedExercise = exerciseSelect.value;
  const exerciseInfo = EXERCISE_INFO[selectedExercise];
  
  if (!exerciseInfo) return;
  
  document.getElementById('reps-label').textContent = exerciseInfo.repsLabel;
  document.getElementById('sets-label').textContent = exerciseInfo.setsLabel;
  document.getElementById('days-label').textContent = exerciseInfo.daysLabel;
  
  const repsInput = document.getElementById('reps-input');
  const setsInput = document.getElementById('sets-input');
  const daysInput = document.getElementById('days-input');
  
  repsInput.min = exerciseInfo.repsMin;
  repsInput.max = exerciseInfo.repsMax;
  
  setsInput.min = exerciseInfo.setsMin;
  setsInput.max = exerciseInfo.setsMax;
  
  daysInput.min = exerciseInfo.daysMin;
  daysInput.max = exerciseInfo.daysMax;
  
  if (parseInt(repsInput.value) < exerciseInfo.repsMin) repsInput.value = exerciseInfo.repsMin;
  if (parseInt(repsInput.value) > exerciseInfo.repsMax) repsInput.value = exerciseInfo.repsMax;
  
  if (parseInt(setsInput.value) < exerciseInfo.setsMin) setsInput.value = exerciseInfo.setsMin;
  if (parseInt(setsInput.value) > exerciseInfo.setsMax) setsInput.value = exerciseInfo.setsMax;
  
  if (parseInt(daysInput.value) < exerciseInfo.daysMin) daysInput.value = exerciseInfo.daysMin;
  if (parseInt(daysInput.value) > exerciseInfo.daysMax) daysInput.value = exerciseInfo.daysMax;
  
  document.getElementById('reps-limit-info').textContent = `Лимит: ${exerciseInfo.repsMin}-${exerciseInfo.repsMax}`;
  document.getElementById('sets-limit-info').textContent = `Лимит: ${exerciseInfo.setsMin}-${exerciseInfo.setsMax}`;
  document.getElementById('days-limit-info').textContent = `Лимит: ${exerciseInfo.daysMin}-${exerciseInfo.daysMax}`;
  
  updateSkipLimitInfo();
  
  const exerciseInfoDiv = document.getElementById('exercise-info');
  if (exerciseInfo.note) {
    let html = `<div class="exercise-note"><i class="fas fa-lightbulb"></i> ${exerciseInfo.note}</div>`;
    exerciseInfoDiv.innerHTML = html;
    exerciseInfoDiv.classList.add('show');
  } else {
    exerciseInfoDiv.classList.remove('show');
    exerciseInfoDiv.innerHTML = '';
  }
}