@echo off
chcp 65001 >nul
title Lancement de la Plateforme DriveEasy Microservices

echo ===============================================================
echo     DEMARRAGE DE LA PLATEFORME MICROSERVICES DRIVEEASY
echo ===============================================================
echo.

set JAVA_HOME=C:\Program Files\Java\jdk-17
set Path=%JAVA_HOME%\bin;%Path%

echo [1/6] Demarrage de Eureka Service Registry (Port 8761)...
start "EUREKA-SERVER (Port 8761)" cmd /k "title EUREKA-SERVER (Port 8761) && set JAVA_HOME=C:\Program Files\Java\jdk-17 && set Path=C:\Program Files\Java\jdk-17\bin;%%Path%% && cd /d "C:\ds dev web\driveeasy-backend\service-registry" && mvn spring-boot:run"

echo En attente de l'initialisation d'Eureka (8 secondes)...
timeout /t 8 /nobreak >nul

echo [2/6] Demarrage de Config Server (Port 8888)...
start "CONFIG-SERVER (Port 8888)" cmd /k "title CONFIG-SERVER (Port 8888) && set JAVA_HOME=C:\Program Files\Java\jdk-17 && set Path=C:\Program Files\Java\jdk-17\bin;%%Path%% && cd /d "C:\ds dev web\driveeasy-backend\config-server" && mvn spring-boot:run"

echo En attente du Config Server (6 secondes)...
timeout /t 6 /nobreak >nul

echo [3/6] Demarrage de Vehicule Service (Port 8081)...
start "VEHICULE-SERVICE (Port 8081)" cmd /k "title VEHICULE-SERVICE (Port 8081) && set JAVA_HOME=C:\Program Files\Java\jdk-17 && set Path=C:\Program Files\Java\jdk-17\bin;%%Path%% && cd /d "C:\ds dev web\driveeasy-backend\vehicule-service" && mvn spring-boot:run"

echo [4/6] Demarrage de Client Service (Port 8082)...
start "CLIENT-SERVICE (Port 8082)" cmd /k "title CLIENT-SERVICE (Port 8082) && set JAVA_HOME=C:\Program Files\Java\jdk-17 && set Path=C:\Program Files\Java\jdk-17\bin;%%Path%% && cd /d "C:\ds dev web\driveeasy-backend\client-service" && mvn spring-boot:run"

echo [5/6] Demarrage de Location Service (Port 8083)...
start "LOCATION-SERVICE (Port 8083)" cmd /k "title LOCATION-SERVICE (Port 8083) && set JAVA_HOME=C:\Program Files\Java\jdk-17 && set Path=C:\Program Files\Java\jdk-17\bin;%%Path%% && cd /d "C:\ds dev web\driveeasy-backend\location-service" && mvn spring-boot:run"

echo En attente des microservices metier (6 secondes)...
timeout /t 6 /nobreak >nul

echo [6/6] Demarrage de l'API Gateway (Port 8080)...
start "API-GATEWAY (Port 8080)" cmd /k "title API-GATEWAY (Port 8080) && set JAVA_HOME=C:\Program Files\Java\jdk-17 && set Path=C:\Program Files\Java\jdk-17\bin;%%Path%% && cd /d "C:\ds dev web\driveeasy-backend\api-gateway" && mvn spring-boot:run"

echo.
echo ===============================================================
echo   TOUS LES MICROSERVICES ONT ETE LANCES AVEC SUCCES !
echo   - Eureka Dashboard  : http://localhost:8761
echo   - API Gateway       : http://localhost:8080
echo   - Frontend Angular  : http://localhost:4200
echo ===============================================================
pause
