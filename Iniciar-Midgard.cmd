@echo off
setlocal
cd /d "%~dp0"
if defined DATABASE_URL goto project
if not exist "..\..\work\connection.txt" goto project
if not exist "..\..\work\venv\Scripts\python.exe" goto project
set /p DATABASE_URL=<"..\..\work\connection.txt"
set "PYTHON=..\..\work\venv\Scripts\python.exe"
"..\..\work\pg\bin\pg_ctl.exe" -D "..\..\work\db" status >nul
if errorlevel 1 "..\..\work\pg\bin\pg_ctl.exe" -D "..\..\work\db" -o "-p 55439 -h 127.0.0.1" -l "..\..\work\database.log" start
goto launch
:project
set "PYTHON=.venv\Scripts\python.exe"
if not defined DATABASE_URL goto help
if not exist "%PYTHON%" goto help
:launch
"%PYTHON%" -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8789/api/health',timeout=2)" >nul 2>nul
if not errorlevel 1 (
  start "" http://127.0.0.1:8789/
  exit /b 0
)
"%PYTHON%" -m backend.launch
if errorlevel 1 pause
exit /b
:help
echo Configure a .venv e DATABASE_URL conforme docs/backend.md ou abra offline.html
pause
