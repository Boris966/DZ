-- ==================== HABIT_FORGE — MySQL SCHEMA ====================
-- База данных для сайта HabitForge (челленджи, баланс, групповые челленджи)

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ----------------------------
-- База данных
-- ----------------------------
CREATE DATABASE IF NOT EXISTS habitforge_db
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
USE habitforge_db;

-- ----------------------------
-- Таблица пользователей
-- ----------------------------
DROP TABLE IF EXISTS users;
CREATE TABLE users (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) NOT NULL,
  email VARCHAR(100) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  balance INT UNSIGNED NOT NULL DEFAULT 1000,
  last_login_change DATETIME NULL,
  avatar TEXT NULL,
  theme VARCHAR(20) NOT NULL DEFAULT 'light',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uk_users_email (email),
  UNIQUE KEY uk_users_username (username),
  KEY idx_users_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- Таблица челленджей (личные)
-- ----------------------------
DROP TABLE IF EXISTS challenges;
CREATE TABLE challenges (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  exercise VARCHAR(100) NOT NULL,
  reps INT UNSIGNED NOT NULL,
  sets INT UNSIGNED NOT NULL,
  days_per_week INT UNSIGNED NOT NULL,
  bet INT UNSIGNED NOT NULL,
  mode ENUM('charity', 'pot') NOT NULL DEFAULT 'pot',
  max_skips INT UNSIGNED NOT NULL,
  total_completed INT UNSIGNED NOT NULL DEFAULT 0,
  total_skipped INT UNSIGNED NOT NULL DEFAULT 0,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  completed_as_success TINYINT(1) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_challenges_user (user_id),
  KEY idx_challenges_user_active (user_id, is_active),
  KEY idx_challenges_created (created_at),
  CONSTRAINT fk_challenges_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- История дней челленджа
-- ----------------------------
DROP TABLE IF EXISTS challenge_history;
CREATE TABLE challenge_history (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  challenge_id INT UNSIGNED NOT NULL,
  date DATE NOT NULL,
  status ENUM('completed', 'skipped') NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uk_challenge_date (challenge_id, date),
  KEY idx_challenge_history_challenge (challenge_id),
  CONSTRAINT fk_challenge_history_challenge FOREIGN KEY (challenge_id) REFERENCES challenges (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- Групповые челленджи (недельные)
-- ----------------------------
DROP TABLE IF EXISTS group_challenges;
CREATE TABLE group_challenges (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  week_number INT UNSIGNED NOT NULL,
  title VARCHAR(200) NOT NULL,
  max_skips INT UNSIGNED NOT NULL DEFAULT 3,
  total_prize INT UNSIGNED NOT NULL DEFAULT 0,
  challenges_config JSON NULL COMMENT 'Массив под-челленджей: title, exercise, maxSkips и т.д.',
  start_date DATETIME NULL,
  end_date DATETIME NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uk_group_challenges_week (week_number),
  KEY idx_group_challenges_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- Участники группового челленджа
-- ----------------------------
DROP TABLE IF EXISTS group_challenge_participants;
CREATE TABLE group_challenge_participants (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  group_challenge_id INT UNSIGNED NOT NULL,
  user_id INT UNSIGNED NOT NULL,
  days_done INT UNSIGNED NOT NULL DEFAULT 0,
  days_skipped INT UNSIGNED NOT NULL DEFAULT 0,
  joined_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  UNIQUE KEY uk_group_participant (group_challenge_id, user_id),
  KEY idx_group_participants_group (group_challenge_id),
  KEY idx_group_participants_user (user_id),
  CONSTRAINT fk_group_participants_challenge FOREIGN KEY (group_challenge_id) REFERENCES group_challenges (id) ON DELETE CASCADE,
  CONSTRAINT fk_group_participants_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- История дней группового челленджа (по участнику)
-- ----------------------------
DROP TABLE IF EXISTS group_challenge_history;
CREATE TABLE group_challenge_history (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  participant_id INT UNSIGNED NOT NULL,
  date DATE NOT NULL,
  status ENUM('completed', 'skipped') NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uk_group_participant_date (participant_id, date),
  KEY idx_group_history_participant (participant_id),
  CONSTRAINT fk_group_history_participant FOREIGN KEY (participant_id) REFERENCES group_challenge_participants (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- Справочник упражнений (опционально, для совместимости с exercise.json)
-- ----------------------------
DROP TABLE IF EXISTS exercises;
CREATE TABLE exercises (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  reps_label VARCHAR(100) NULL,
  reps_min INT UNSIGNED NULL,
  reps_max INT UNSIGNED NULL,
  sets_label VARCHAR(100) NULL,
  sets_min INT UNSIGNED NULL,
  sets_max INT UNSIGNED NULL,
  days_label VARCHAR(100) NULL,
  days_min INT UNSIGNED NULL,
  days_max INT UNSIGNED NULL,
  note TEXT NULL,
  UNIQUE KEY uk_exercises_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Начальные данные: упражнения из exercise.json
INSERT INTO exercises (name, reps_label, reps_min, reps_max, sets_label, sets_min, sets_max, days_label, days_min, days_max, note) VALUES
('Отжимания', 'Повторений в подходе', 1, 30, 'Подходов за тренировку', 1, 15, 'Тренировок в неделю', 3, 6, 'Для начинающих рекомендуется начинать с 5-10 повторений.'),
('Подтягивания', 'Повторений в подходе', 1, 20, 'Подходов за тренировку', 1, 10, 'Тренировок в неделю', 3, 5, 'Упражнение высокой сложности. Можно использовать гравитрон или резинки для помощи.'),
('Приседания', 'Повторений в подходе', 1, 50, 'Подходов за тренировку', 1, 15, 'Тренировок в неделю', 3, 6, 'Можно добавлять вес (гантели, штанга) для увеличения сложности.'),
('Планка', 'Время (секунды в подходе)', 10, 180, 'Подходов за тренировку', 1, 10, 'Тренировок в неделю', 3, 6, 'Вместо повторений — время удержания. Можно выполнять на предплечьях или прямых руках.'),
('Бег', 'Время (минуты за тренировку)', 10, 60, 'Подходов (интервалов)', 1, 5, 'Тренировок в неделю', 3, 6, 'Можно заменить на дистанцию (например, 1-10 км) или интервальный бег.'),
('Ходьба', 'Время (минуты за тренировку)', 15, 120, 'Подходов (сессий)', 1, 3, 'Тренировок в неделю', 3, 7, 'Подходит для восстановления или низкоинтенсивных дней.'),
('Пресс', 'Повторений в подходе', 1, 50, 'Подходов за тренировку', 1, 15, 'Тренировок в неделю', 3, 6, 'Скручивания, подъёмы ног, планка на пресс.');

SET FOREIGN_KEY_CHECKS = 1;

-- ==================== КОНЕЦ СХЕМЫ ====================
