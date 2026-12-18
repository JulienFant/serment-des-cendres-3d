@echo off
chcp 65001 >nul
cd /d "%~dp0\..\.."
echo Le Serment des Cendres - enregistrement du narrateur (gratuit, voix Microsoft Edge)
echo.
where py >nul 2>nul
if errorlevel 1 (
  echo Python n'est pas installe. Installez "Python 3" depuis le Microsoft Store, puis relancez ce fichier.
  pause
  exit /b
)
py -m pip install --user --quiet edge-tts
py outils\narration\generer_narration.py --voix henri
echo.
pause
