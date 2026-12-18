@echo off
chcp 65001 >nul
rem Recense les videos de video\attaques\ et met a jour js\attaques_videos.js
set "DIR=%~dp0..\video\attaques"
set "OUT=%~dp0..\js\attaques_videos.js"
> "%OUT%" echo /* Genere par outils/METTRE_A_JOUR_VIDEOS_ATTAQUES.bat : videos presentes dans video/attaques/ */
>> "%OUT%" echo window.VIDEOS_ATTAQUES = [
set N=0
for %%f in ("%DIR%\*.mp4") do (
  >> "%OUT%" echo   '%%~nf',
  set /a N+=1
)
>> "%OUT%" echo ];
echo %N% video(s) declaree(s) dans js\attaques_videos.js
