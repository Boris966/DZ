@echo off
chcp 65001 >nul
setlocal

REM If "mysql" is not in PATH, uncomment and edit the line below (remove "REM " and set your path):
REM set "MYSQL_EXE=C:\xampp\mysql\bin\mysql.exe"
set "MYSQL_EXE="

if defined MYSQL_EXE goto :got_mysql

where mysql >nul 2>&1
if %errorlevel% equ 0 (
  set "MYSQL_EXE=mysql"
  goto :got_mysql
)

if exist "C:\xampp\mysql\bin\mysql.exe" set "MYSQL_EXE=C:\xampp\mysql\bin\mysql.exe"
if exist "C:\OpenServer\modules\database\MySQL-8.0\bin\mysql.exe" set "MYSQL_EXE=C:\OpenServer\modules\database\MySQL-8.0\bin\mysql.exe"
if exist "C:\OpenServer\modules\database\MySQL-5.7\bin\mysql.exe" set "MYSQL_EXE=C:\OpenServer\modules\database\MySQL-5.7\bin\mysql.exe"
if exist "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe" set "MYSQL_EXE=C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe"
if exist "C:\Program Files\MySQL\MySQL Server 5.7\bin\mysql.exe" set "MYSQL_EXE=C:\Program Files\MySQL\MySQL Server 5.7\bin\mysql.exe"
if exist "C:\Program Files (x86)\MySQL\MySQL Server 8.0\bin\mysql.exe" set "MYSQL_EXE=C:\Program Files (x86)\MySQL\MySQL Server 8.0\bin\mysql.exe"
if exist "C:\Program Files\MariaDB 10.6\bin\mysql.exe" set "MYSQL_EXE=C:\Program Files\MariaDB 10.6\bin\mysql.exe"
if exist "C:\mysql\bin\mysql.exe" set "MYSQL_EXE=C:\mysql\bin\mysql.exe"

if defined MYSQL_EXE goto :got_mysql

echo MySQL not found in PATH and in standard folders.
echo.
set /p MYSQL_EXE="Enter full path to mysql.exe (e.g. C:\xampp\mysql\bin\mysql.exe): "
set "MYSQL_EXE=%MYSQL_EXE:""=%"
if not exist "%MYSQL_EXE%" (
  echo File not found: %MYSQL_EXE%
  pause
  exit /b 1
)

:got_mysql
echo Creating database habitforge_db from schema.sql...
echo.

if not exist "schema.sql" (
  echo ERROR: schema.sql not found. Run this script from Habit_Forge folder.
  pause
  exit /b 1
)

set /p MYSQL_PASS="MySQL root password (press Enter if no password): "

if "%MYSQL_PASS%"=="" (
  "%MYSQL_EXE%" -u root < schema.sql
) else (
  "%MYSQL_EXE%" -u root -p%MYSQL_PASS% < schema.sql
)

if %errorlevel% equ 0 (
  echo.
  echo Database created successfully.
) else (
  echo.
  echo Failed. Check: 1^) MySQL server is running 2^) Password is correct.
)
pause
