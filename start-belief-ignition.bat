@echo off
chcp 65001 > nul
title 信念点火器

echo ========================================
echo        信念点火器 - 本地启动
echo ========================================
echo.

cd /d "%~dp0"

echo 正在检查依赖...
if not exist "node_modules" (
    echo 正在安装依赖...
    call npm install
) else (
    echo 依赖已存在，跳过安装
)

echo.
echo 正在启动开发服务器...
echo 预览地址: http://localhost:5173/
echo.

start http://localhost:5173/

npm run dev -- --host 127.0.0.1 --port 5173

pause