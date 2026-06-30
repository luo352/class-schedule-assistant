# 班级课表助手 - 链接导航问题修复任务列表

## [x] Task 1: 修复 ErrorBoundary 组件的跳转路径
- **Priority**: high
- **Depends On**: None
- **Description**: 
  - 修改 ErrorBoundary.tsx 中的 `handleGoHome` 方法，将 `window.location.href = '/'` 改为 `window.location.href = '/#/'`，确保 HashRouter 能正确路由
- **Acceptance Criteria Addressed**: [AC-1]
- **Test Requirements**:
  - `programmatic` TR-1.1: 修改后的 ErrorBoundary 返回首页按钮能正确导航至 `/#/`
  - `human-judgment` TR-1.2: ErrorBoundary 页面显示正常，无样式问题

## [x] Task 2: 修复 parseShareLink 函数的 URL 解析逻辑
- **Priority**: high
- **Depends On**: None
- **Description**: 
  - 修改 shareUtils.ts 中的 `parseShareLink` 函数，使其能正确解析 HashRouter 格式的 URL（从 hash 部分提取 data 参数）
- **Acceptance Criteria Addressed**: [AC-2]
- **Test Requirements**:
  - `programmatic` TR-2.1: parseShareLink 能正确解析 `https://domain.com/#/share?data=...` 格式的链接
  - `programmatic` TR-2.2: parseShareLink 能正确解析 `https://domain.com/?data=...` 格式的链接
  - `programmatic` TR-2.3: parseShareLink 能正确解析 `https://domain.com/#/?data=...` 格式的链接

## [x] Task 3: 修复 NotFound 页面的路径显示
- **Priority**: medium
- **Depends On**: None
- **Description**: 
  - 修改 NotFound.tsx，将显示的路径从 `location.pathname` 改为 `window.location.hash`，确保显示实际访问的 hash 路径
- **Acceptance Criteria Addressed**: [AC-3]
- **Test Requirements**:
  - `human-judgment` TR-3.1: NotFound 页面显示正确的 hash 路径信息

## [x] Task 4: 构建验证
- **Priority**: high
- **Depends On**: Task 1, Task 2, Task 3
- **Description**: 
  - 运行 `npm run build` 验证构建是否成功
- **Acceptance Criteria Addressed**: [AC-4]
- **Test Requirements**:
  - `programmatic` TR-4.1: `npm run build` 构建成功，无 TypeScript 错误

## [x] Task 5: 安全审查
- **Priority**: medium
- **Depends On**: Task 1, Task 2, Task 3
- **Description**: 
  - 执行 TRAE-security-review 命令进行安全审查
- **Acceptance Criteria Addressed**: [NFR-3]
- **Test Requirements**:
  - `human-judgment` TR-5.1: 安全审查无严重漏洞

## [x] Task 6: 自动化测试
- **Priority**: high
- **Depends On**: Task 1, Task 2, Task 3
- **Description**: 
  - 编写自动化测试用例，覆盖分享链接解析、ErrorBoundary 导航和 NotFound 页面功能
- **Acceptance Criteria Addressed**: [AC-1, AC-2, AC-3]
- **Test Requirements**:
  - `programmatic` TR-6.1: 所有自动化测试用例通过