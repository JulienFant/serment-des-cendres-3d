@echo off
chcp 65001 >nul
cd /d "%~dp0.."
py -c "import rembg" 2>nul || py -m pip install --user "rembg[cpu]" pillow
py outils\detourer_portraits.py
pause
