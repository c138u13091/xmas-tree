@echo off
chcp 65001 >nul
title 拾光圣诞 - 本地服务（关闭此窗口即停止）
cd /d "%~dp0"

where python >nul 2>nul
if errorlevel 1 goto nopython

echo.
echo   ============================================
echo      拾光圣诞 - 3D 手势粒子圣诞树
echo   ============================================
echo.
echo   正在启动本地服务，浏览器会自动打开...
echo   不想用了，直接关掉这个黑色窗口即可。
echo.
python start_server.py
echo.
echo   服务已停止。
pause
exit /b 0

:nopython
echo.
echo   [!] 没有找到 Python，无法启动本地服务。
echo       请先安装 Python 3（安装时勾选 Add to PATH），
echo       或直接访问线上版：https://guoshanshan520.github.io/
echo.
pause
exit /b 1
