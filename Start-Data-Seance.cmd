@echo off
rem Starts only the included local build; requires Node.js and no internet access.
cd /d "%~dp0"
node tools\serve.mjs
pause
