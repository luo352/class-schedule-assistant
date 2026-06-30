# 班级课表助手 - 链接导航问题修复实现计划

## [x] Task 1: 修复 useShareData hook 的 URL 参数解析逻辑
- **Priority**: high
- **Depends On**: None
- **Description**: 
  - 增强 `src/hooks/useShareData.ts` 中的 URL 参数解析逻辑
  - 支持从 search 和 hash 中提取 data 参数
  - 支持多种链接格式：`/?data=...`、`/#/?data=...`、`/#/share?data=...`
  - 添加链接有效性验证功能
- **Acceptance Criteria Addressed**: AC-5, AC-6, AC-7
- **Test Requirements**:
  - `human-judgment` TR-1.1: 能正确解析 `https://domain.com/?data=...` 格式的链接
  - `human-judgment` TR-1.2: 能正确解析 `https://domain.com/#/?data=...` 格式的链接
  - `human-judgment` TR-1.3: 能正确解析 `https://domain.com/#/share?data=...` 格式的链接
  - `human-judgment` TR-1.4: 无效数据格式能被正确处理并显示错误提示
- **Notes**: 需要确保 URL 参数解析逻辑具有健壮性

## [x] Task 2: 修复 URL 参数清理逻辑
- **Priority**: high
- **Depends On**: Task 1
- **Description**: 
  - 修复 `src/hooks/useShareData.ts` 中的 URL 参数清理逻辑
  - 确保数据导入成功后正确清理 URL 中的 data 参数
  - 支持清理 search 和 hash 中的 data 参数
  - 确保清理后不会导致导航异常
- **Acceptance Criteria Addressed**: AC-5, AC-6, AC-7
- **Test Requirements**:
  - `human-judgment` TR-2.1: 数据导入成功后 URL 中的 data 参数应被移除
  - `human-judgment` TR-2.2: URL 参数清理后页面不会跳转或刷新
  - `human-judgment` TR-2.3: 清理后的 URL 保持正确的路由格式
- **Notes**: 需要避免使用会触发页面刷新的 URL 修改方式

## [x] Task 3: 添加链接有效性验证组件
- **Priority**: medium
- **Depends On**: Task 1, Task 2
- **Description**: 
  - 创建链接有效性验证组件，在页面加载时检查链接格式
  - 对无效链接显示友好的错误提示
  - 提供返回首页的选项
- **Acceptance Criteria Addressed**: AC-8
- **Test Requirements**:
  - `human-judgment` TR-3.1: 无效链接显示友好的错误提示
  - `human-judgment` TR-3.2: 错误提示页面提供返回首页选项
  - `human-judgment` TR-3.3: 有效链接正常加载页面
- **Notes**: 当前已存在 NotFound 页面，需要确保其能正确处理各种无效链接

## [x] Task 4: 验证所有页面导航链接
- **Priority**: medium
- **Depends On**: Task 1, Task 2, Task 3
- **Description**: 
  - 检查所有页面的导航链接（首页、课程管理、分享页面、课程详情）
  - 确保使用 React Router 的 `useNavigate` hook 进行导航
  - 验证链接目标路径正确
  - 测试导航流程是否正常
- **Acceptance Criteria Addressed**: AC-1, AC-2, AC-3, AC-4
- **Test Requirements**:
  - `human-judgment` TR-4.1: 首页"课程管理"按钮能正确导航至 `/#/manage`
  - `human-judgment` TR-4.2: 课程管理页面"返回首页"按钮能正确导航至首页
  - `human-judgment` TR-4.3: 课程管理页面"编辑"按钮能正确导航至 `/#/course/{id}?edit=true`
  - `human-judgment` TR-4.4: 分享页面"返回"按钮能正确导航至首页
  - `human-judgment` TR-4.5: 课程详情页面"返回"按钮能正确导航至首页
- **Notes**: 当前代码已使用 `useNavigate` hook，需要验证路径是否正确

## [x] Task 5: 构建并测试部署
- **Priority**: high
- **Depends On**: Task 1, Task 2, Task 3, Task 4
- **Description**: 
  - 运行 `npm run build` 验证构建是否成功
  - 启动本地预览服务器测试所有链接功能
  - 在不同浏览器中测试链接导航功能
  - 生成测试结果报告
- **Acceptance Criteria Addressed**: AC-1, AC-2, AC-3, AC-4, AC-5, AC-6, AC-7, AC-8
- **Test Requirements**:
  - `programmatic` TR-5.1: 构建成功，无 TypeScript 错误
  - `human-judgment` TR-5.2: 所有页面链接能正常跳转
  - `human-judgment` TR-5.3: 分享链接能正确导入数据
  - `human-judgment` TR-5.4: 在 Chrome 浏览器中所有链接正常工作
  - `human-judgment` TR-5.5: 在 Firefox 浏览器中所有链接正常工作
- **Notes**: 需要确保构建产物正确生成，且本地预览验证通过