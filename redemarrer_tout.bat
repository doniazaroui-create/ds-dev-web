@echo off
chcp 65001 >nul
title Redemarrage Propre des Microservices DriveEasy
echo ===============================================================
echo     REDEMARRAGE PROPRE DES MICROSERVICES DRIVEEASY
echo ===============================================================
echo.
echo [1/2] Arret des anciens processus Java...
taskkill /F /IM java.exe 2>nul
timeout /t 2 /nobreak >nul

echo [2/2] Lancement de tous les services...
call "C:\ds dev web\LANCER_TOUT.bat"
