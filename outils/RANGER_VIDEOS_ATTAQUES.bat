@echo off
chcp 65001 >nul
rem Copie les videos Canva "Serment des Cendres - attaque XXX.mp4" du dossier Telechargements
rem vers video\attaques\ avec le nom attendu par le jeu.
set "SRC=%USERPROFILE%\Downloads"
set "DST=%~dp0..\video\attaques"
if not exist "%DST%" mkdir "%DST%"
call :c "Lame" heros_lame
call :c "Eclaireur" heros_eclaireur
call :c "Lettre" heros_lettre
call :c "Beau-parleur" heros_parleur
call :c "Lysa" lysa
call :c "Brann" brann
call :c "Odo" odo
call :c "Dorran" dorran
call :c "Neris" neris
call :c "Braise" braise
echo.
call "%~dp0METTRE_A_JOUR_VIDEOS_ATTAQUES.bat"
echo Termine. Relancez le jeu.
pause
exit /b
:c
set "F="
for %%f in ("%SRC%\Serment des Cendres - attaque %~1*.mp4") do set "F=%%f"
if defined F (copy /y "%F%" "%DST%\%2.mp4" >nul & echo  OK  %~1 ^> %2.mp4) else (echo  --  %~1 introuvable)
exit /b
