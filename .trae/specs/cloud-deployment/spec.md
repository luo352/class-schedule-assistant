# 班级课表助手 - 云端部署与零配置运行 PRD

## Overview
- **Summary**: 实现班级课表助手的零配置云端运行能力，支持一键部署到主流云平台（GitHub Pages、Vercel、Netlify、Docker等），消除本地运行依赖限制
- **Purpose**: 解决用户"点击链接无法访问"的根本问题，实现真正的零配置使用体验
- **Target Users**: 学生用户（无需任何技术知识即可使用）、开发人员（快速部署）、运维人员（云端管理）

## Goals
- 实现零配置云端部署，用户无需手动安装依赖或启动服务器
- 支持多种云端平台自动部署（GitHub Pages、Vercel、Netlify、Docker）
- 消除对本地运行环境的依赖，用户只需点击链接即可使用
- 确保云端环境下所有功能正常运行（课表展示、课程管理、分享等）
- 提供自动化的环境配置和资源管理机制

## Non-Goals (Out of Scope)
- 后端API服务开发（保持纯前端架构）
- 数据库服务部署（数据存储在浏览器localStorage）
- 复杂的用户认证系统（当前无用户系统）
- 高并发性能优化（当前用户规模较小）

## Background & Context
当前项目采用纯前端架构，数据存储在浏览器localStorage中。用户遇到"无法访问网站"的问题是因为：
1. 需要本地启动开发服务器
2. 缺少自动部署机制
3. 无云端访问入口

本方案旨在通过容器化和自动化部署实现零配置访问能力。

## Functional Requirements
- **FR-1**: 支持Docker容器化部署，一键启动
- **FR-2**: 支持GitHub Pages自动部署（已有基础配置）
- **FR-3**: 支持Vercel一键部署
- **FR-4**: 支持Netlify一键部署
- **FR-5**: 环境变量自动配置，无需手动设置
- **FR-6**: 端口自动检测和动态绑定
- **FR-7**: 启动脚本自动化，支持零配置启动

## Non-Functional Requirements
- **NFR-1**: 容器启动时间 ≤ 30秒
- **NFR-2**: 首次页面加载时间 ≤ 5秒
- **NFR-3**: 支持HTTPS访问
- **NFR-4**: 支持自定义域名绑定
- **NFR-5**: 资源占用优化（内存 ≤ 256MB）

## Constraints
- **Technical**: 纯前端架构，无后端依赖，Docker环境支持
- **Business**: 零成本或低成本部署
- **Dependencies**: Node.js 20+, Docker, 云平台账户

## Assumptions
- 用户拥有GitHub账户用于GitHub Pages部署
- 用户拥有Docker环境用于本地容器测试
- 云平台提供免费托管服务

## Acceptance Criteria

### AC-1: Docker容器化部署
- **Given**: 用户安装了Docker环境
- **When**: 执行 `docker-compose up -d`
- **Then**: 容器成功启动，网站可通过 http://localhost:8085 访问
- **Verification**: `programmatic`
- **Notes**: 容器应包含完整的构建产物，无需额外安装依赖

### AC-2: GitHub Pages自动部署
- **Given**: 用户将代码推送到GitHub仓库
- **When**: 触发GitHub Actions workflow
- **Then**: 自动完成构建和部署，生成可访问的Pages URL
- **Verification**: `programmatic`
- **Notes**: 需要在仓库设置中启用GitHub Pages

### AC-3: Vercel一键部署
- **Given**: 用户访问Vercel部署页面
- **When**: 点击"Deploy"按钮
- **Then**: 自动完成构建和部署，生成可访问的Vercel URL
- **Verification**: `human-judgment`

### AC-4: Netlify一键部署
- **Given**: 用户访问Netlify部署页面
- **When**: 点击"Deploy"按钮
- **Then**: 自动完成构建和部署，生成可访问的Netlify URL
- **Verification**: `human-judgment`

### AC-5: 零配置启动
- **Given**: 用户首次获取项目
- **When**: 执行启动脚本或访问部署链接
- **Then**: 无需任何手动配置，直接使用完整功能
- **Verification**: `human-judgment`

### AC-6: 环境变量自动配置
- **Given**: 在云端环境部署项目
- **When**: 启动应用
- **Then**: 自动检测环境并配置参数（端口、主机等）
- **Verification**: `programmatic`

## Open Questions
- [ ] 是否需要支持其他云平台（如Cloudflare Pages、Render）？
- [ ] 是否需要配置自定义域名自动绑定？
- [ ] 是否需要添加部署状态监控和告警？

---

## 安全审查范围
根据TRAE-security-review命令要求，本次审查范围包括：

### 审查对象
- Dockerfile及相关配置文件
- 部署脚本（start.sh, docker-compose.yml）
- 云平台部署配置文件（vercel.json, netlify.toml）
- GitHub Actions工作流配置

### 审查重点
1. **容器安全**：基础镜像选择、用户权限、敏感信息泄露
2. **部署安全**：工作流权限配置、密钥管理、环境变量安全
3. **静态资源安全**：文件完整性、XSS防护、CSP配置
4. **网络安全**：端口暴露、HTTPS配置、CORS策略

### 安全要求
- 禁止在镜像中包含敏感信息
- 禁止使用root用户运行容器
- 必须配置适当的安全权限
- 必须支持HTTPS访问
