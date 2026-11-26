@echo off
title 5. LOCATION-SERVICE (8083)
set "JAVA_HOME=C:\Program Files\Java\jdk-17"
set "PATH=C:\Program Files\Java\jdk-17\bin;%PATH%"
cd /d "C:\ds dev web\driveeasy-backend\location-service"
mvn spring-boot:run
pause
