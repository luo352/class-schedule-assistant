#!/usr/bin/env bash

set -e

GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

PROJECT_ROOT=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)

echo -e "${GREEN}==========================================${NC}"
echo -e "${GREEN}  班级助手 - CloudStudio 一键部署脚本${NC}"
echo -e "${GREEN}==========================================${NC}"
echo ""

echo -e "${YELLOW}[1/5] 检查 Node.js 环境...${NC}"
if command -v node >/dev/null 2>&1; then
    NODE_VERSION=$(node --version)
    echo -e "${GREEN}✓ Node.js 版本: $NODE_VERSION${NC}"
else
    echo -e "${RED}✗ 未安装 Node.js${NC}"
    exit 1
fi

echo ""
echo -e "${YELLOW}[2/5] 安装前端依赖...${NC}"
cd "$PROJECT_ROOT"
if [ -f "package.json" ]; then
    if [ ! -d "node_modules" ]; then
        echo "正在安装前端依赖..."
        npm install --registry=https://registry.npmmirror.com
        echo -e "${GREEN}✓ 前端依赖安装完成${NC}"
    else
        echo -e "${GREEN}✓ 前端依赖已存在${NC}"
    fi
else
    echo -e "${RED}✗ 未找到 package.json${NC}"
    exit 1
fi

echo ""
echo -e "${YELLOW}[3/5] 安装后端依赖...${NC}"
cd "$PROJECT_ROOT/backend"
if [ -f "package.json" ]; then
    if [ ! -d "node_modules" ]; then
        echo "正在安装后端依赖..."
        npm install --registry=https://registry.npmmirror.com
        echo -e "${GREEN}✓ 后端依赖安装完成${NC}"
    else
        echo -e "${GREEN}✓ 后端依赖已存在${NC}"
    fi
else
    echo -e "${RED}✗ 未找到 backend/package.json${NC}"
    exit 1
fi

echo ""
echo -e "${YELLOW}[4/5] 构建前端项目...${NC}"
cd "$PROJECT_ROOT"
npm run build
echo -e "${GREEN}✓ 前端项目构建完成${NC}"

echo ""
echo -e "${YELLOW}[5/5] 启动服务...${NC}"
echo ""

cd "$PROJECT_ROOT/backend"
PORT=8085 node server.js &
SERVER_PID=$!
echo -e "${GREEN}服务已启动 (PID: $SERVER_PID)${NC}"

sleep 3

if curl -s http://localhost:8085/api/health > /dev/null; then
    echo -e "${GREEN}✓ 服务启动成功${NC}"
else
    echo -e "${RED}✗ 服务启动失败${NC}"
    kill $SERVER_PID 2>/dev/null || true
    exit 1
fi

echo ""
echo -e "${GREEN}==========================================${NC}"
echo -e "${GREEN}  部署完成！${NC}"
echo -e "${GREEN}==========================================${NC}"
echo ""
echo -e "${YELLOW}访问地址:${NC}"
echo -e "  前端页面: http://localhost:8085"
echo -e "  后端API:  http://localhost:8085/api"
echo ""
echo -e "${YELLOW}在 CloudStudio 中打开预览:${NC}"
echo -e "  1. 点击左侧端口面板"
echo -e "  2. 找到端口 8085"
echo -e "  3. 点击预览按钮"
echo ""
echo -e "${YELLOW}停止服务:${NC}"
echo -e "  kill $SERVER_PID"
echo ""
echo -e "${YELLOW}按 Ctrl+C 停止所有服务${NC}"

wait $SERVER_PID