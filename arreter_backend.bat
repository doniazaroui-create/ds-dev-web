@echo off
chcp 65001 >nul
title Arret de tous les services DriveEasy
echo Arret des processus Java et Node...
taskkill /F /IM java.exe 2>nul
taskkill /F /IM node.exe 2>nul
echo Tous les services sont arretes.
timeout /t 3
