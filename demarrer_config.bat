@echo off
title 2. CONFIG-SERVER (8888)
set "JAVA_HOME=C:\Program Files\Java\jdk-17"
set "PATH=C:\Program Files\Java\jdk-17\bin;%PATH%"
cd /d "C:\ds dev web\driveeasy-backend\config-server"
mvn spring-boot:run
pause
