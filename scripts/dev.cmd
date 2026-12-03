@echo off
rem Double-click to run werewolf-fe locally (Windows).
cd /d "%~dp0.."
where node >nul 2>nul
if errorlevel 1 (
  echo Chua cai Node.js. Tai Node.js 22+ tai https://nodejs.org roi chay lai.
  pause
  exit /b 1
)
node scripts\dev.mjs
if errorlevel 1 pause
