@echo off
title 3. VEHICULE-SERVICE (8081)
set "JAVA_HOME=C:\Program Files\Java\jdk-17"
set "PATH=C:\Program Files\Java\jdk-17\bin;%PATH%"
cd /d "C:\ds dev web\driveeasy-backend\vehicule-service"
mvn spring-boot:run
pause
