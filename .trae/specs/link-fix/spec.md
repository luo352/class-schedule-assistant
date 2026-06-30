# 班级课表助手 - 链接跳转问题修复 PRD

## Overview

* **Summary**: 修复用户点击链接时出现的错误跳转问题，确保分享链接能正确导航至预期页面，并验证在不同环境下的一致性表现。

* **Purpose**: 用户报告点击指定链接后被导航至非预期的网页，需要全面检查链接目标URL配置、重定向逻辑和事件绑定，确保链接功能正常工作。

* **Target Users**: 所有使用班级课表助手的用户，特别是通过分享链接访问的用户。

## Goals

* 修复分享链接生成函数，确保生成的链接符合 HashRouter 路由格式

* 修复 useShareData hook 中的 URL 处理逻辑，确保数据导入后正确更新 URL

* 验证所有页面链接在不同浏览器和设备上的一致性表现

* 提供测试结果报告，确保修复后链接功能正常

## Non-Goals (Out of Scope)

* 不修改项目的整体架构设计

* 不添加新的功能模块

* 不修改课程数据的存储结构

## Background & Context

* 当前项目使用 React Router 的 HashRouter 作为路由方案

* 分享链接生成函数 `generateShareLink` 生成的链接格式为 `/share?data=...`，不符合 HashRouter 的 `/#/share?data=...` 格式

* `useShareData` hook 在处理完数据后使用 `window.location.pathname` 修改 URL，对于 HashRouter 应该使用 `window.location.hash`

## Functional Requirements

* **FR-1**: 分享链接生成函数应生成符合 HashRouter 格式的链接（`/#/share?data=...`）

* **FR-2**: useShareData hook 应正确处理 HashRouter 的 URL 参数，导入数据后正确清理 URL

* **FR-3**: 所有页面的导航链接应能正确跳转至预期页面

* **FR-4**: 分享链接在不同浏览器和设备上应表现一致

## Non-Functional Requirements

* **NFR-1**: 链接跳转响应时间 < 100ms

* **NFR-2**: 分享链接在 Chrome、Firefox、Safari、Edge 最新版本上正常工作

* **NFR-3**: 分享链接在移动端和桌面端表现一致

## Constraints

* **Technical**: 必须保持与现有 HashRouter 路由方案兼容

* **Dependencies**: 不引入新的第三方依赖库

## Assumptions

* 用户使用现代浏览器（Chrome 90+、Firefox 88+、Safari 14+、Edge 90+）

* 用户网络连接正常

* 用户未修改浏览器的默认安全设置

## Acceptance Criteria

### AC-1: 分享链接格式正确

* **Given**: 用户在分享页面点击"生成链接"按钮

* **When**: 系统生成分享链接

* **Then**: 生成的链接格式应为 `https://domain.com/#/share?data=...`（包含 `/#/`）

* **Verification**: `programmatic`

* **Notes**: 链接应包含正确的 hash 路由前缀

### AC-2: 分享链接能正确导入数据

* **Given**: 用户收到分享链接 `https://domain.com/#/?data=[课程数据]`

* **When**: 用户点击链接访问应用

* **Then**: 应用应自动识别 URL 参数并导入课程数据，显示成功提示

* **Verification**: `programmatic`

* **Notes**: 数据导入后应自动清理 URL 中的 data 参数

### AC-3: 页面导航链接正常工作

* **Given**: 用户在首页点击"课程管理"按钮

* **When**: 系统执行导航操作

* **Then**: 用户应被正确导航至 `/#/manage` 页面

* **Verification**: `human-judgment`

### AC-4: 课程详情链接正常工作

* **Given**: 用户在课程管理页面点击"编辑"按钮

* **When**: 系统执行导航操作

* **Then**: 用户应被正确导航至 `/#/course/{id}?edit=true` 页面

* **Verification**: `human-judgment`

### AC-5: 无效路由显示 404 页面

* **Given**: 用户访问不存在的路由 `/#/invalid-path`

* **When**: 系统处理路由请求

* **Then**: 应显示 404 页面，提供返回首页选项

* **Verification**: `human-judgment`

## Open Questions

* [ ] 是否需要支持旧格式的分享链接（不带 `/#/` 前缀）？

* [ ] 是否需要添加链接有效性验证功能？

