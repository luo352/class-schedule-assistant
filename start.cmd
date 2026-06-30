@echo off
chcp 65001 >nul
echo ==========================================
echo   班级助手 - 一键启动脚本
echo ==========================================
echo.

cd /d "%~dp0"

echo [1/5] 检查 Node.js 环境...
where node >nul 2>&1
if %errorlevel% neq 0 (
    echo ✗ 未安装 Node.js，请先安装 Node.js
    pause
    exit /b 1
)
node --version
echo ✓ Node.js 环境正常
echo.

echo [2/5] 安装前端依赖...
if not exist "node_modules" (
    echo 正在安装前端依赖...
    npm install
    if %errorlevel% neq 0 (
        echo ✗ 前端依赖安装失败
        pause
        exit /b 1
    )
    echo ✓ 前端依赖安装完成
) else (
    echo ✓ 前端依赖已存在，跳过安装
)
echo.

echo [3/5] 安装后端依赖...
cd backend
if not exist "node_modules" (
    echo 正在安装后端依赖...
    npm install
    if %errorlevel% neq 0 (
        echo ✗ 后端依赖安装失败
        pause
        exit /b 1
    )
    echo ✓ 后端依赖安装完成
) else (
    echo ✓ 后端依赖已存在，跳过安装
)
cd ..
echo.

echo [4/5] 构建前端项目...
npm run build
if %errorlevel% neq 0 (
    echo ✗ 前端项目构建失败
    pause
    exit /b 1
)
echo ✓ 前端项目构建完成
echo.

echo [5/5] 启动服务...
echo 正在启动后端服务...
start "后端服务" cmd /k "cd backend && node server.js"
timeout /t 3 /nobreak >nul

echo 正在启动前端预览服务...
start "前端服务" cmd /k "npx vite preview --host 0.0.0.0 --port 8085"
echo.

echo ==========================================
echo   服务启动完成！
echo ==========================================
echo.
echo 前端访问地址: http://localhost:8085
echo 后端API地址: http://localhost:3001/api
echo.
echo 按任意键退出...
pause >nul