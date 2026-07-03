@echo off
setlocal
cd /d "%~dp0"
if not defined SWARMOS_ROOT set SWARMOS_ROOT=%~dp0..\..
if not defined SWARMOS_DASHBOARD_PORT set SWARMOS_DASHBOARD_PORT=8000
python -m uvicorn main:app --host 0.0.0.0 --port %SWARMOS_DASHBOARD_PORT% --app-dir "%~dp0"
