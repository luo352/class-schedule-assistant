# 班级管理助手功能扩展 - 产品需求文档

## Overview
- **Summary**: 对现有班级课表助手应用进行功能扩展，新增云端数据同步、移动端优化、图片OCR识别、高德地图集成等核心功能，打造完整的智慧校园学习助手。
- **Purpose**: 提升应用的实用性和用户体验，满足学生在多设备环境下的学习管理需求，支持智能数据录入和校园导航功能。
- **Target Users**: 学生用户、班级管理员、教师

## Goals
- 实现安全的云端数据存储与同步系统，支持多设备数据共享
- 提供完整的移动端优化体验，支持手势操作和响应式布局
- 集成图片OCR识别功能，支持从图片中提取课程和学生信息
- 集成高德地图API，实现校园路径规划和导航功能
- 确保所有新增功能与现有系统架构的兼容性和稳定性

## Non-Goals (Out of Scope)
- 不开发原生移动App（iOS/Android），仅优化Web端移动端体验
- 不实现实时推送通知服务（使用浏览器通知API替代）
- 不开发第三方支付功能
- 不支持离线地图功能

## Background & Context
- 现有应用采用 React + TypeScript + Vite 技术栈，使用 Zustand 状态管理，数据存储于 localStorage 和 SQLite
- 已实现课程管理、作业管理、考试管理、课表分享等核心功能
- 后端采用 Express + SQLite，支持 RESTful API
- 支持云端部署（Docker、Vercel、Netlify）

## Functional Requirements

### FR-1: 云端数据存储与同步
- **FR-1.1**: 用户账户注册与登录功能
- **FR-1.2**: 数据加密传输（HTTPS）与存储（AES加密）
- **FR-1.3**: 数据自动同步机制（本地与云端双向同步）
- **FR-1.4**: 数据备份与恢复功能
- **FR-1.5**: 多设备数据共享

### FR-2: 用户认证与权限管理
- **FR-2.1**: JWT Token认证机制
- **FR-2.2**: 密码加密存储（bcrypt）
- **FR-2.3**: 用户角色管理（学生、管理员、教师）
- **FR-2.4**: 权限控制（不同角色访问不同功能）

### FR-3: 移动端访问支持
- **FR-3.1**: 响应式界面设计，适配各种屏幕尺寸
- **FR-3.2**: 移动端手势操作（滑动切换周次、下拉刷新）
- **FR-3.3**: 浏览器推送通知API集成
- **FR-3.4**: 移动端数据加载优化（懒加载、缓存策略）

### FR-4: 图片智能识别导入
- **FR-4.1**: 集成OCR API，支持从图片提取文本
- **FR-4.2**: 数据识别结果预览界面
- **FR-4.3**: 支持拍照、相册选择、截图导入
- **FR-4.4**: 课程表格式识别优化

### FR-5: 高德地图API集成
- **FR-5.1**: 用户当前位置自动定位
- **FR-5.2**: 常用地点管理（教室、图书馆等）
- **FR-5.3**: 路径规划算法（步行、骑行、公交、驾车）
- **FR-5.4**: 路线导航与分享功能

## Non-Functional Requirements

### NFR-1: 性能要求
- **NFR-1.1**: 页面加载时间 < 2秒（移动端）
- **NFR-1.2**: API响应时间 < 500ms
- **NFR-1.3**: 图片识别响应时间 < 3秒

### NFR-2: 安全性要求
- **NFR-2.1**: 所有数据传输使用HTTPS
- **NFR-2.2**: 用户密码使用bcrypt加密存储
- **NFR-2.3**: 敏感数据使用AES加密存储
- **NFR-2.4**: JWT Token设置合理过期时间（24小时）

### NFR-3: 兼容性要求
- **NFR-3.1**: 支持iOS Safari 15+
- **NFR-3.2**: 支持Android Chrome 90+
- **NFR-3.3**: 支持桌面端Chrome、Firefox、Edge

### NFR-4: 可用性要求
- **NFR-4.1**: 系统可用性 > 99%
- **NFR-4.2**: 数据同步成功率 > 99%

## Constraints
- **Technical**: React 18 + TypeScript + Vite，Express + SQLite
- **Business**: 免费使用，无商业盈利需求
- **Dependencies**: 需要申请高德地图API Key、OCR服务API Key

## Assumptions
- 用户拥有智能手机并安装现代浏览器
- 用户允许应用获取位置信息
- 用户允许浏览器发送通知
- 用户可以连接到互联网进行云端同步

## Acceptance Criteria

### AC-1: 用户注册与登录
- **Given**: 系统处于未登录状态
- **When**: 用户输入用户名和密码进行注册/登录
- **Then**: 用户成功注册/登录，获得JWT Token
- **Verification**: `programmatic`
- **Notes**: 注册时密码强度验证，登录失败显示错误信息

### AC-2: 数据同步
- **Given**: 用户已登录，本地有课程数据
- **When**: 用户触发同步操作
- **Then**: 数据成功上传至云端，返回同步成功提示
- **Verification**: `programmatic`
- **Notes**: 支持自动同步和手动同步两种模式

### AC-3: 响应式界面
- **Given**: 在不同设备上访问应用
- **When**: 调整屏幕尺寸
- **Then**: 界面自适应显示，布局合理
- **Verification**: `human-judgment`
- **Notes**: 测试iPhone SE、iPad、桌面端三种尺寸

### AC-4: 图片OCR识别
- **Given**: 用户上传包含课程表的图片
- **When**: 系统识别图片内容
- **Then**: 显示识别结果预览，用户可编辑确认
- **Verification**: `human-judgment`
- **Notes**: 支持拍照、相册选择、截图三种方式

### AC-5: 地图定位与路径规划
- **Given**: 用户允许位置权限
- **When**: 用户选择目标地点
- **Then**: 显示当前位置到目标地点的最短路径
- **Verification**: `programmatic`
- **Notes**: 支持步行、骑行、公交、驾车四种方式

### AC-6: 数据备份与恢复
- **Given**: 用户已登录且有云端数据
- **When**: 用户执行备份/恢复操作
- **Then**: 数据成功备份到云端/从云端恢复
- **Verification**: `programmatic`

### AC-7: 推送通知
- **Given**: 用户允许通知权限
- **When**: 作业逾期或考试临近
- **Then**: 浏览器弹出通知提醒用户
- **Verification**: `human-judgment`

## Open Questions
- [ ] OCR服务选择：使用百度OCR、腾讯OCR还是其他免费服务？
- [ ] 高德地图API Key获取方式（需要用户自行申请还是集成到应用中？）
- [ ] 数据加密密钥管理方案
- [ ] 多设备冲突解决策略（同一数据在不同设备上被修改）