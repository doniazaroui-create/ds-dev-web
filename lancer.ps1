Write-Host "===============================================================" -ForegroundColor Cyan
Write-Host "    DEMARRAGE COMPLET - DRIVEEASY MICROSERVICES + FRONTEND     " -ForegroundColor Cyan
Write-Host "===============================================================" -ForegroundColor Cyan
Write-Host ""

$jdk = "C:\Program Files\Java\jdk-17"

# 1. Eureka
Write-Host "[1/7] Demarrage de Eureka Service Registry (Port 8761)..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "`$host.ui.RawUI.WindowTitle='1. EUREKA-SERVER (8761)'; cd 'C:\ds dev web\driveeasy-backend\service-registry'; cmd /c `"set JAVA_HOME=$jdk&& mvn spring-boot:run`""
Start-Sleep -Seconds 10

# 2. Config Server
Write-Host "[2/7] Demarrage de Config Server (Port 8888)..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "`$host.ui.RawUI.WindowTitle='2. CONFIG-SERVER (8888)'; cd 'C:\ds dev web\driveeasy-backend\config-server'; cmd /c `"set JAVA_HOME=$jdk&& mvn spring-boot:run`""
Start-Sleep -Seconds 6

# 3. Vehicule Service
Write-Host "[3/7] Demarrage de Vehicule Service (Port 8081)..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "`$host.ui.RawUI.WindowTitle='3. VEHICULE-SERVICE (8081)'; cd 'C:\ds dev web\driveeasy-backend\vehicule-service'; cmd /c `"set JAVA_HOME=$jdk&& mvn spring-boot:run`""

# 4. Client Service
Write-Host "[4/7] Demarrage de Client Service (Port 8082)..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "`$host.ui.RawUI.WindowTitle='4. CLIENT-SERVICE (8082)'; cd 'C:\ds dev web\driveeasy-backend\client-service'; cmd /c `"set JAVA_HOME=$jdk&& mvn spring-boot:run`""

# 5. Location Service
Write-Host "[5/7] Demarrage de Location Service (Port 8083)..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "`$host.ui.RawUI.WindowTitle='5. LOCATION-SERVICE (8083)'; cd 'C:\ds dev web\driveeasy-backend\location-service'; cmd /c `"set JAVA_HOME=$jdk&& mvn spring-boot:run`""
Start-Sleep -Seconds 6

# 6. API Gateway
Write-Host "[6/7] Demarrage de API Gateway (Port 8080)..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "`$host.ui.RawUI.WindowTitle='6. API-GATEWAY (8080)'; cd 'C:\ds dev web\driveeasy-backend\api-gateway'; cmd /c `"set JAVA_HOME=$jdk&& mvn spring-boot:run`""
Start-Sleep -Seconds 6

# 7. Frontend
Write-Host "[7/7] Demarrage du Frontend Angular (Port 4200)..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "`$host.ui.RawUI.WindowTitle='7. FRONTEND-ANGULAR (4200)'; cd 'C:\ds dev web\driveeasy-frontend'; npm start"

Write-Host ""
Write-Host "Tous les microservices ont ete lances avec succes !" -ForegroundColor Green
Write-Host "Ouverture du navigateur dans 10 secondes..." -ForegroundColor Green
Start-Sleep -Seconds 10
Start-Process "http://localhost:4200"
