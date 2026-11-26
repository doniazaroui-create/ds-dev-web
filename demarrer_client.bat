@echo off
title 4. CLIENT-SERVICE (8082)
set "JAVA_HOME=C:\Program Files\Java\jdk-17"
set "PATH=C:\Program Files\Java\jdk-17\bin;%PATH%"
cd /d "C:\ds dev web\driveeasy-backend\client-service"
mvn spring-boot:run
pause
