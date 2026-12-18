@echo off
chcp 65001 >nul
cd /d "%~dp0"
del "%TEMP%\serment_port.txt" 2>nul
start "Le Serment des Cendres - serveur (fermer pour quitter)" /min powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0outils\serveur.ps1"
set /a n=0
:attente
timeout /t 1 /nobreak >nul
set /a n+=1
if exist "%TEMP%\serment_port.txt" goto pret
if %n% lss 15 goto attente
echo Le serveur local ne demarre pas. Ouvrez index.html directement.
pause
exit /b
:pret
set /p PORT=<"%TEMP%\serment_port.txt"
start "" msedge --app=http://localhost:%PORT%/ --start-fullscreen --autoplay-policy=no-user-gesture-required
