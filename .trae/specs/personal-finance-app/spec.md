# 个人记账本 - 产品需求文档

## Overview
- **Summary**: 基于React + TypeScript + Vite技术栈开发的个人记账本应用，支持收支记录管理、分类统计分析、数据可视化展示、预算设置与提醒等核心功能。
- **Purpose**: 帮助职场新人、学生、自由职业者快速记录日常收支并通过报表了解消费结构，实现个人财务的高效管理。
- **Target Users**: 职场新人、学生、自由职业者等需要管理个人财务的用户群体。

## Goals
- 实现收支记录的增删改查功能
- 提供分类统计分析和数据可视化展示
- 支持预算设置与超支提醒
- 提供响应式界面，适配桌面端和移动端
- 确保数据安全和隐私保护

## Non-Goals (Out of Scope)
- 不支持多人协作记账
- 不支持银行账户自动同步
- 不支持投资理财产品管理
- 不支持多币种记账

## Background & Context
本项目基于现有班级课表助手应用进行扩展，复用已有的React + TypeScript + Vite技术栈、Zustand状态管理、TailwindCSS样式框架以及Express后端架构。项目已具备完整的用户认证系统（登录/注册/JWT）和SQLite数据库基础。

## Functional Requirements

### FR-1: 用户认证
- **FR-1.1**: 用户注册 - 支持用户名、邮箱、密码注册
- **FR-1.2**: 用户登录 - 支持用户名/邮箱+密码登录
- **FR-1.3**: JWT认证 - 使用JSON Web Token进行身份验证

### FR-2: 收支记录管理
- **FR-2.1**: 添加收支记录 - 支持输入金额、分类、日期、类型（收入/支出）、备注
- **FR-2.2**: 编辑收支记录 - 修改已有记录的各项信息
- **FR-2.3**: 删除收支记录 - 删除不需要的记录
- **FR-2.4**: 记录列表展示 - 按时间顺序展示收支记录
- **FR-2.5**: 记录搜索筛选 - 按日期范围、分类、类型筛选记录

### FR-3: 分类管理
- **FR-3.1**: 默认分类 - 提供预设的收入和支出分类
- **FR-3.2**: 自定义分类 - 支持用户添加自定义分类

### FR-4: 统计分析
- **FR-4.1**: 月度统计 - 展示当月收入、支出、结余
- **FR-4.2**: 分类统计 - 按分类统计收入/支出占比
- **FR-4.3**: 趋势分析 - 展示月度收支趋势

### FR-5: 数据可视化
- **FR-5.1**: 饼图展示 - 展示分类占比的饼图
- **FR-5.2**: 柱状图展示 - 展示月度收支趋势的柱状图

### FR-6: 预算管理
- **FR-6.1**: 设置预算 - 为不同分类设置月度预算
- **FR-6.2**: 预算提醒 - 当支出接近或超过预算时提醒用户
- **FR-6.3**: 预算统计 - 展示预算使用情况

## Non-Functional Requirements

### NFR-1: 性能
- 首屏加载时间 ≤ 2秒
- 页面响应时间 ≤ 300ms
- 数据加载时间 ≤ 500ms

### NFR-2: 可用性
- 支持Chrome、Firefox、Edge、Safari主流浏览器
- 支持响应式布局，适配桌面端和移动端
- 支持离线操作，数据本地持久化

### NFR-3: 安全性
- 用户密码加密存储（bcrypt）
- 使用JWT进行身份验证
- 敏感数据传输加密
- 防止SQL注入和XSS攻击

### NFR-4: 可靠性
- 数据自动保存，刷新不丢失
- 支持数据备份和恢复
- 错误处理和异常捕获

## Constraints
- **Technical**: React 18 + TypeScript + Vite 5 + Zustand + TailwindCSS 3
- **Business**: 单用户个人记账应用，不支持多用户
- **Dependencies**: 使用Lucide React图标库、Chart.js进行数据可视化

## Assumptions
- 用户已完成注册和登录流程
- 用户数据存储在SQLite数据库中
- 用户使用现代浏览器访问应用

## Acceptance Criteria

### AC-1: 用户注册成功
- **Given**: 用户进入注册页面
- **When**: 填写有效的用户名、邮箱和密码并提交
- **Then**: 用户成功注册并自动登录
- **Verification**: `programmatic`

### AC-2: 用户登录成功
- **Given**: 用户进入登录页面
- **When**: 输入正确的用户名/邮箱和密码并提交
- **Then**: 用户成功登录并跳转到首页
- **Verification**: `programmatic`

### AC-3: 添加收支记录
- **Given**: 用户已登录进入记账页面
- **When**: 填写金额、选择分类、日期、类型并提交
- **Then**: 记录成功保存并显示在列表中
- **Verification**: `programmatic`

### AC-4: 编辑收支记录
- **Given**: 用户已登录，列表中存在记录
- **When**: 点击编辑按钮，修改信息并保存
- **Then**: 记录成功更新
- **Verification**: `programmatic`

### AC-5: 删除收支记录
- **Given**: 用户已登录，列表中存在记录
- **When**: 点击删除按钮并确认
- **Then**: 记录成功删除，从列表中消失
- **Verification**: `programmatic`

### AC-6: 搜索筛选记录
- **Given**: 用户已登录，列表中存在多条记录
- **When**: 设置日期范围或选择分类筛选
- **Then**: 列表只显示符合条件的记录
- **Verification**: `programmatic`

### AC-7: 月度统计展示
- **Given**: 用户已登录，存在本月收支记录
- **When**: 进入统计页面
- **Then**: 显示当月总收入、总支出和结余
- **Verification**: `programmatic`

### AC-8: 分类统计展示
- **Given**: 用户已登录，存在多条不同分类的记录
- **When**: 进入统计页面
- **Then**: 显示各分类收入/支出占比
- **Verification**: `human-judgment`

### AC-9: 数据可视化图表
- **Given**: 用户已登录，存在足够的数据
- **When**: 进入统计页面
- **Then**: 饼图和柱状图正确显示数据
- **Verification**: `human-judgment`

### AC-10: 设置预算
- **Given**: 用户已登录，进入预算设置页面
- **When**: 为分类设置预算金额并保存
- **Then**: 预算成功保存
- **Verification**: `programmatic`

### AC-11: 预算提醒
- **Given**: 用户已设置预算，支出接近预算
- **When**: 添加新的支出记录
- **Then**: 显示预算提醒通知
- **Verification**: `programmatic`

### AC-12: 响应式适配
- **Given**: 用户在不同设备上访问应用
- **When**: 调整浏览器窗口大小或使用移动设备
- **Then**: 界面自动适配，布局合理
- **Verification**: `human-judgment`

## Open Questions
- [ ] 是否需要支持数据导入/导出功能？
- [ ] 是否需要支持标签功能来标记记录？
- [ ] 是否需要支持多账户管理？