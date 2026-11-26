@echo off
title 1. EUREKA-SERVER (8761)
set "JAVA_HOME=C:\Program Files\Java\jdk-17"
set "PATH=C:\Program Files\Java\jdk-17\bin;%PATH%"
cd /d "C:\ds dev web\driveeasy-backend\service-registry"
mvn spring-boot:run
pause
