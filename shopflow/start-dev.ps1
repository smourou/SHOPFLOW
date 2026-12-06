# ShopFlow - Script de démarrage développement
# Exécuter depuis le dossier shopflow/

Write-Host "Starting ShopFlow in development mode..." -ForegroundColor Cyan

# Démarrer le backend
Write-Host "Starting backend on port 9090..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd backend; mvn spring-boot:run -Dspring-boot.run.profiles=dev"

# Attendre que le backend démarre
Start-Sleep -Seconds 15

# Démarrer le frontend
Write-Host "Starting frontend on port 3000..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd frontend; npm run dev"

Write-Host ""
Write-Host "ShopFlow is starting!" -ForegroundColor Green
Write-Host "Backend:  http://localhost:9090" -ForegroundColor White
Write-Host "Frontend: http://localhost:3000" -ForegroundColor White
Write-Host "Swagger:  http://localhost:9090/swagger-ui.html" -ForegroundColor White
Write-Host "H2:       http://localhost:9090/h2-console" -ForegroundColor White
Write-Host ""
Write-Host "Demo accounts:" -ForegroundColor Cyan
Write-Host "  Admin:    admin@shopflow.com / Admin123!" -ForegroundColor White
Write-Host "  Seller:   seller@shopflow.com / Seller123!" -ForegroundColor White
Write-Host "  Customer: customer@shopflow.com / Customer123!" -ForegroundColor White
