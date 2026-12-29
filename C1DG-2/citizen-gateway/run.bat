@echo off
rem Citizen Gateway - double-click to run (easiest way)
cd /d %~dp0
powershell -ExecutionPolicy Bypass -File run.ps1
pause
