# MySQL 数据库连接方案 - 产品需求文档

## Overview
- **Summary**: 为班级课表助手应用提供多种后端 MySQL 数据库连接方案，替代当前纯前端 LocalStorage 存储方式，实现数据云端持久化和多设备同步
- **Purpose**: 解决当前纯前端应用数据无法跨设备共享、数据易丢失的问题，提供安全、稳定、可维护的数据库连接方案
- **Target Users**: 班级课表助手开发者、需要部署后端服务的运维人员

## Goals
- 提供至少3种不同的 MySQL 数据库连接方案
- 每种方案包含完整的实现步骤、代码示例和依赖说明
- 对比各方案与当前 LocalStorage 方式的优缺点
- 确保所有方案符合安全性、稳定性和可维护性要求

## Non-Goals (Out of Scope)
- 不修改现有前端代码结构
- 不实现完整的后端 API（仅提供连接示例）
- 不涉及数据库 Schema 设计（假设使用现有 STUINFO 数据库）

## Background & Context
当前应用技术栈：
- 前端：React 18 + TypeScript + Vite
- 样式：Tailwind CSS 3
- 状态管理：Zustand
- 数据存储：LocalStorage

数据库配置：
- URL: `jdbc:mysql://localhost:3306/STUINFO?useSSL=false&serverTimezone=UTC`
- 用户名: `root`
- 密码: `root`
- 驱动: MySQL 5.x (`com.mysql.jdbc.Driver`)

## Functional Requirements
- **FR-1**: 提供 Node.js + mysql2 原生驱动连接方案
- **FR-2**: 提供 Node.js + Sequelize ORM 连接方案
- **FR-3**: 提供 Python + SQLAlchemy ORM 连接方案
- **FR-4**: 每种方案需包含连接池配置、错误处理、安全措施

## Non-Functional Requirements
- **NFR-1**: 安全性：密码加密存储、SQL 注入防护、连接参数安全
- **NFR-2**: 稳定性：连接池管理、断线重连、异常捕获
- **NFR-3**: 可维护性：配置集中管理、代码结构清晰、日志记录

## Constraints
- **Technical**: MySQL 5.x 版本，驱动使用 `com.mysql.jdbc.Driver`
- **Business**: 需要保持与现有前端应用的兼容性
- **Dependencies**: 需要安装相应的数据库驱动包

## Assumptions
- MySQL 服务已在 localhost:3306 运行
- STUINFO 数据库已创建
- 用户具有足够的权限访问数据库

## Acceptance Criteria

### AC-1: Node.js + mysql2 原生驱动方案
- **Given**: 已安装 Node.js 环境
- **When**: 安装 mysql2 依赖并配置连接
- **Then**: 成功连接 MySQL 数据库并执行查询
- **Verification**: `programmatic`

### AC-2: Node.js + Sequelize ORM 方案
- **Given**: 已安装 Node.js 环境
- **When**: 安装 Sequelize 和 mysql2 依赖并配置模型
- **Then**: 成功通过 ORM 操作数据库
- **Verification**: `programmatic`

### AC-3: Python + SQLAlchemy 方案
- **Given**: 已安装 Python 环境
- **When**: 安装 SQLAlchemy 和 PyMySQL 依赖并配置连接
- **Then**: 成功通过 ORM 操作数据库
- **Verification**: `programmatic`

### AC-4: 安全性验证
- **Given**: 所有方案实现完成
- **When**: 检查代码中的安全措施
- **Then**: 密码不硬编码、使用参数化查询、有异常处理
- **Verification**: `human-judgment`

## Open Questions
- [ ] 是否需要实现完整的后端 API 接口？
- [ ] 是否需要身份认证功能？
- [ ] 是否需要部署到云端服务器？
