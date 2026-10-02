@echo off
cd /d "%~dp0"
echo Starting the updated Bunkbuddy at http://localhost:3012
echo If port 3012 is busy, stop the old server with Ctrl+C first.
node node_modules/next/dist/bin/next start -p 3012
pause
