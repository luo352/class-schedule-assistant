#!/usr/bin/env bash

# ==========================================================
# CloudStudio 全栈沙箱 — 一键启动脚本
# 自动安装依赖并同时启动前后端服务
# ==========================================================

set -e

echo "=========================================="
echo "  班级助手 - CloudStudio 部署启动脚本"
echo "=========================================="

PROJECT_ROOT=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
echo "项目根目录: $PROJECT_ROOT"

# 检查 Node.js 版本
echo ""
echo "[1/5] 检查 Node.js 环境..."
if command -v node >/dev/null 2>&1; then
    NODE_VERSION=$(node --version)
    echo "✓ Node.js 版本: $NODE_VERSION"
else
    echo "✗ 未安装 Node.js，请先安装 Node.js"
    exit 1
fi

# 安装前端依赖
echo ""
echo "[2/5] 安装前端依赖..."
cd "$PROJECT_ROOT"
if [ -f "package.json" ]; then
    if [ ! -d "node_modules" ]; then
        echo "正在安装前端依赖..."
        npm install
        echo "✓ 前端依赖安装完成"
    else
        echo "✓ 前端依赖已存在，跳过安装"
    fi
else
    echo "✗ 未找到 package.json"
    exit 1
fi

# 安装后端依赖
echo ""
echo "[3/5] 安装后端依赖..."
cd "$PROJECT_ROOT/backend"
if [ -f "package.json" ]; then
    if [ ! -d "node_modules" ]; then
        echo "正在安装后端依赖..."
        npm install
        echo "✓ 后端依赖安装完成"
    else
        echo "✓ 后端依赖已存在，跳过安装"
    fi
else
    echo "✗ 未找到 backend/package.json"
    exit 1
fi

# 构建前端项目
echo ""
echo "[4/5] 构建前端项目..."
cd "$PROJECT_ROOT"
npm run build
echo "✓ 前端项目构建完成"

# 启动服务
echo ""
echo "[5/5] 启动服务..."
echo ""

# 在后台启动后端服务
cd "$PROJECT_ROOT/backend"
node server.js &
BACKEND_PID=$!
echo "后端服务已启动 (PID: $BACKEND_PID)"

# 等待后端启动
sleep 2

# 检查后端是否启动成功
if curl -s http://localhost:3001/api/health > /dev/null; then
    echo "✓ 后端服务启动成功"
else
    echo "✗ 后端服务启动失败"
    kill $BACKEND_PID 2>/dev/null || true
    exit 1
fi

# 启动前端预览服务
cd "$PROJECT_ROOT"
npx vite preview --host 0.0.0.0 --port 8085 &
FRONTEND_PID=$!
echo "前端预览服务已启动 (PID: $FRONTEND_PID)"

echo ""
echo "=========================================="
echo "  服务启动完成！"
echo "=========================================="
echo ""
echo "前端访问地址: http://localhost:8085"
echo "后端API地址: http://localhost:3001/api"
echo ""
echo "按 Ctrl+C 停止所有服务"

# 等待用户中断
wait $FRONTEND_PID $BACKEND_PID