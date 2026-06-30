# 班级课表助手 - 链接导航问题修复 PRD

## Overview
- **Summary**: 修复用户报告的链接导航问题，包括点击链接跳转到错误页面或无法加载目标页面的问题。
- **Purpose**: 确保所有页面链接能够正确导航至预期页面，分享链接能够正常导入课程数据。
- **Target Users**: 所有使用班级课表助手的用户。

## Goals
- 修复 ErrorBoundary 组件中错误的跳转路径
- 修复 parseShareLink 函数中无法解析 HashRouter 格式 URL 的问题
- 修复 NotFound 页面显示错误路径信息的问题
- 验证所有链接导航功能正常工作

## Non-Goals (Out of Scope)
- 不修改项目的路由架构（继续使用 HashRouter）
- 不添加新的页面或功能
- 不修改数据库连接方案

## Background & Context
- 当前项目使用 React Router 的 HashRouter 进行路由管理
- 链接格式为 `/#/path` 形式
- 用户报告点击链接时出现错误跳转或无法加载页面的问题

## Functional Requirements
- **FR-1**: ErrorBoundary 组件的"返回首页"按钮应正确导航至首页
- **FR-2**: parseShareLink 函数应能正确解析 HashRouter 格式的分享链接
- **FR-3**: NotFound 页面应显示正确的访问路径信息

## Non-Functional Requirements
- **NFR-1**: 所有链接导航响应时间 < 100ms
- **NFR-2**: 修复后构建应无错误
- **NFR-3**: 修复后无安全漏洞

## Constraints
- **Technical**: React Router HashRouter 限制，URL 路由信息存储在 hash 中
- **Dependencies**: 无新增依赖

## Assumptions
- 用户使用支持 hash 路由的现代浏览器
- 分享链接格式为 `/#/share?data=...`

## Acceptance Criteria

### AC-1: ErrorBoundary 返回首页功能
- **Given**: 页面发生错误并显示 ErrorBoundary 错误页面
- **When**: 用户点击"返回首页"按钮
- **Then**: 页面应导航至首页（URL 变为 `/#/`）
- **Verification**: `programmatic`

### AC-2: 分享链接解析功能
- **Given**: 传入 HashRouter 格式的分享链接 `https://domain.com/#/share?data=...`
- **When**: 调用 parseShareLink 函数解析链接
- **Then**: 函数应正确返回解析后的课程数据
- **Verification**: `programmatic`

### AC-3: NotFound 页面路径显示
- **Given**: 用户访问无效路径 `/invalid-path`
- **When**: 显示 NotFound 页面
- **Then**: 页面应显示实际访问的 hash 路径（如 `/#/invalid-path`）
- **Verification**: `human-judgment`

### AC-4: 构建验证
- **Given**: 修改代码后运行构建命令
- **When**: 执行 `npm run build`
- **Then**: 构建应成功完成，无 TypeScript 错误
- **Verification**: `programmatic`

## Open Questions
- [ ] 无