@echo off
setlocal
cd /d "%~dp0"
echo Installing CareerBridge dependencies...
call npm install
if errorlevel 1 goto error
if not exist .env.local copy .env.example .env.local >nul
echo.
echo Setup complete. Run start.bat to launch, then open http://localhost:3000
pause
exit /b 0
:error
echo Dependency installation failed. Please check your Node.js and npm installation or network access.
pause
exit /b 1
