@echo off
rem Klik dua kali untuk menjalankan CareConnect di laptop.
cd /d "%~dp0"
title CareConnect
set "PHP_INI_SCAN_DIR=%~dp0php"

findstr /b /c:"DB_CONNECTION=sqlite" .env >nul
if errorlevel 1 goto web
echo Database masih yang di laptop. Isi kata sandi Supabase untuk pindah,
echo atau tekan Enter saja untuk tetap memakai database laptop.
echo.
php artisan supabase:connect
echo.

:web
if not exist public\build\manifest.json call npm run build
echo Web dibuka di http://127.0.0.1:8000. Tutup jendela ini untuk berhenti.
start "" /b cmd /c "ping -n 4 127.0.0.1 >nul & start http://127.0.0.1:8000"
php artisan serve --host=127.0.0.1 --port=8000
pause
