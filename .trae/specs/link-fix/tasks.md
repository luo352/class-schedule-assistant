# 班级课表助手 - 链接跳转问题修复实现计划

## [x] Task 1: 修复分享链接生成函数
- **Priority**: high
- **Depends On**: None
- **Description**: 
  - 修改 `src/utils/shareUtils.ts` 中的 `generateShareLink` 函数
  - 将链接格式从 `/share?data=...` 修改为 `/#/share?data=...`
  - 确保生成的链接符合 HashRouter 路由格式
- **Acceptance Criteria Addressed**: AC-1
- **Test Requirements**:
  - `programmatic` TR-1.1: 生成的链接应包含 `/#/` 前缀
  - `programmatic` TR-1.2: 链接应能被 HashRouter 正确解析
  - `human-judgment` TR-1.3: 用户点击生成的链接应能正确导航至分享页面
- **Notes**: 需要使用 `window.location.origin` + `/#/share` 的格式

## [x] Task 2: 修复 useShareData hook 的 URL 处理逻辑
- **Priority**: high
- **Depends On**: Task 1
- **Description**: 
  - 修改 `src/hooks/useShareData.ts` 中的 URL 处理逻辑
  - 正确处理 HashRouter 的 URL 参数（通过 `window.location.hash` 获取）
  - 导入数据后正确清理 URL 中的 data 参数
- **Acceptance Criteria Addressed**: AC-2
- **Test Requirements**:
  - `programmatic` TR-2.1: 能正确解析 `/#/?data=...` 格式的 URL 参数
  - `programmatic` TR-2.2: 数据导入成功后 URL 中的 data 参数应被移除
  - `human-judgment` TR-2.3: 用户点击分享链接应能自动导入课程数据并显示成功提示
- **Notes**: 需要区分 HashRouter 和 BrowserRouter 的 URL 处理方式

## [x] Task 3: 验证页面导航链接
- **Priority**: medium
- **Depends On**: Task 1, Task 2
- **Description**: 
  - 检查所有页面的导航链接（首页、课程管理、分享页面、课程详情）
  - 确保使用 React Router 的 `Link` 组件或 `navigate` 函数进行导航
  - 验证链接目标路径正确
- **Acceptance Criteria Addressed**: AC-3, AC-4
- **Test Requirements**:
  - `human-judgment` TR-3.1: 首页"课程管理"按钮能正确导航至 `/#/manage`
  - `human-judgment` TR-3.2: 课程管理页面"编辑"按钮能正确导航至 `/#/course/{id}?edit=true`
  - `human-judgment` TR-3.3: 分享页面"返回"按钮能正确导航至首页
- **Notes**: 当前代码已使用 `useNavigate` hook，需要验证路径是否正确

## [x] Task 4: 验证无效路由处理
- **Priority**: medium
- **Depends On**: Task 1, Task 2
- **Description**: 
  - 验证访问无效路由时是否显示 404 页面
  - 确保 404 页面提供清晰的错误信息和返回首页选项
- **Acceptance Criteria Addressed**: AC-5
- **Test Requirements**:
  - `human-judgment` TR-4.1: 访问 `/#/invalid-path` 应显示 404 页面
  - `human-judgment` TR-4.2: 404 页面的"返回首页"按钮能正确导航至首页
  - `human-judgment` TR-4.3: 404 页面的"返回上一页"按钮能正常工作
- **Notes**: 当前代码已配置 404 路由，需要验证其正确性

## [x] Task 5: 构建并测试部署
- **Priority**: high
- **Depends On**: Task 1, Task 2, Task 3, Task 4
- **Description**: 
  - 运行 `npm run build` 验证构建是否成功
  - 启动本地预览服务器测试所有链接功能
  - 生成测试结果报告
- **Acceptance Criteria Addressed**: AC-1, AC-2, AC-3, AC-4, AC-5
- **Test Requirements**:
  - `programmatic` TR-5.1: 构建成功，无 TypeScript 错误
  - `human-judgment` TR-5.2: 所有页面链接能正常跳转
  - `human-judgment` TR-5.3: 分享链接能正确导入数据
- **Notes**: 需要确保构建产物正确生成，且本地预览验证通过