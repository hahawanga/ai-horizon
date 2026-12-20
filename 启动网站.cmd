@echo off
setlocal
cd /d "%~dp0"
if exist ".venv\Scripts\python.exe" (
  ".venv\Scripts\python.exe" server.py --open
  goto :finish
)
if exist "%USERPROFILE%\.pyenv\pyenv-win\versions\3.11.9\python.exe" (
  "%USERPROFILE%\.pyenv\pyenv-win\versions\3.11.9\python.exe" server.py --open
  goto :finish
)
py -3 -c "import sys; sys.exit(sys.version_info<(3,11))" >nul 2>&1
if not errorlevel 1 (
  py -3 server.py --open
  goto :finish
)
python -c "import sys; sys.exit(sys.version_info<(3,11))" >nul 2>&1
if not errorlevel 1 (
  python server.py --open
  goto :finish
)
echo Python 3.11 or later is required. See README.md.
pause
exit /b 1
:finish
if errorlevel 1 pause
