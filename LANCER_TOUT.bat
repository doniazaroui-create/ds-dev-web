@echo off
chcp 65001 >nul
title Lancement Complet DriveEasy Microservices

echo ===============================================================
echo     DEMARRAGE DE LA FLOTTE MICROSERVICES DRIVEEASY
echo ===============================================================
echo.

echo [1/7] Lancement de Eureka Server (Port 8761)...
start "Eureka" cmd /k "%~dp0demarrer_eureka.bat"
echo En attente d'Eureka (10 secondes)...
timeout /t 10 /nobreak >nul

echo [2/7] Lancement de Config Server (Port 8888)...
start "Config" cmd /k "%~dp0demarrer_config.bat"
echo En attente de Config Server (6 secondes)...
timeout /t 6 /nobreak >nul

echo [3/7] Lancement de Vehicule Service (Port 8081)...
start "Vehicule" cmd /k "%~dp0demarrer_vehicule.bat"

echo [4/7] Lancement de Client Service (Port 8082)...
start "Client" cmd /k "%~dp0demarrer_client.bat"

echo [5/7] Lancement de Location Service (Port 8083)...
start "Location" cmd /k "%~dp0demarrer_location.bat"
echo En attente des microservices metier (6 secondes)...
timeout /t 6 /nobreak >nul

echo [6/7] Lancement de API Gateway (Port 8080)...
start "Gateway" cmd /k "%~dp0demarrer_gateway.bat"
echo En attente de la Gateway (6 secondes)...
timeout /t 6 /nobreak >nul

echo [7/7] Lancement du Frontend Angular (Port 4200)...
start "Frontend" cmd /k "%~dp0demarrer_frontend.bat"

echo.
echo ===============================================================
echo   TOUTES LES SERVICES ONT ETE LANCEES AVEC SUCCES !
echo ===============================================================
echo Ouverture de l'application dans votre navigateur...
timeout /t 10 /nobreak >nul
start http://localhost:4200
