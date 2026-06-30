@echo off
chcp 65001 >nul
echo ================================================
echo      班级课表助手 - 启动脚本
echo ================================================
echo.

where docker >nul 2>&1
if %errorlevel% equ 0 (
    where docker-compose >nul 2>&1
    if %errorlevel% equ 0 (
        echo [INFO] 检测到 Docker 环境，使用容器模式启动
        echo.
        
        if not exist dist\index.html (
            echo [INFO] 构建产物不存在，正在构建...
            if not exist node_modules (
                echo [INFO] 安装依赖...
                npm ci
            )
            npm run build
        )
        
        echo [INFO] 启动容器...
        docker-compose up -d
        
        echo.
        echo [SUCCESS] 服务已启动！
        echo 访问地址: http://localhost:8085/
        echo [INFO] 停止服务: docker-compose down
        pause
        exit /b 0
    )
)

echo [INFO] 未检测到 Docker 环境，使用本地模式启动
echo.

if not exist node_modules (
    echo [INFO] 正在安装依赖...
    npm ci
    if errorlevel 1 (
        echo [ERROR] 依赖安装失败，请检查网络连接
        pause
        exit /b 1
    )
    echo [SUCCESS] 依赖安装完成
    echo.
)

echo [INFO] 启动开发服务器...
echo [INFO] 服务器地址: http://localhost:8085/
echo.

npm run dev

pause