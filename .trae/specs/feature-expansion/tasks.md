# 班级管理助手功能扩展 - 实现计划

## [x] Task 1: 用户认证模块 - 后端API
- **Priority**: high
- **Depends On**: None
- **Description**: 
  - 创建用户表（users），包含id、username、password_hash、role、created_at字段
  - 实现注册API（POST /api/auth/register）
  - 实现登录API（POST /api/auth/login），返回JWT Token
  - 实现JWT中间件验证
  - 密码使用bcrypt加密存储
- **Acceptance Criteria Addressed**: AC-1
- **Test Requirements**:
  - `programmatic` TR-1.1: POST /api/auth/register 注册成功返回200和用户信息
  - `programmatic` TR-1.2: POST /api/auth/login 登录成功返回200和JWT Token
  - `programmatic` TR-1.3: 无Token访问需要认证的接口返回401
  - `human-judgment` TR-1.4: 密码存储为bcrypt哈希值，不可逆转
- **Notes**: 使用jsonwebtoken库生成JWT，bcryptjs加密密码

## [x] Task 2: 用户认证模块 - 前端页面
- **Priority**: high
- **Depends On**: Task 1
- **Description**: 
  - 创建登录页面（Login.tsx）
  - 创建注册页面（Register.tsx）
  - 在Zustand store中添加auth状态管理
  - 在request工具中添加Token自动携带
  - 添加登录状态检查路由守卫
- **Acceptance Criteria Addressed**: AC-1
- **Test Requirements**:
  - `programmatic` TR-2.1: 登录成功后Token存储在localStorage
  - `programmatic` TR-2.2: 登录后自动跳转到首页
  - `human-judgment` TR-2.3: 登录/注册表单验证完善，错误提示友好
- **Notes**: 使用react-router-dom的Navigate组件实现路由守卫

## [ ] Task 3: 数据加密与同步模块 - 后端
- **Priority**: high
- **Depends On**: Task 1
- **Description**: 
  - 创建用户数据存储表（user_data），使用AES加密存储用户数据
  - 实现数据上传API（POST /api/sync/upload）
  - 实现数据下载API（GET /api/sync/download）
  - 实现数据备份API（POST /api/sync/backup）
  - 实现数据恢复API（POST /api/sync/restore）
- **Acceptance Criteria Addressed**: AC-2, AC-6
- **Test Requirements**:
  - `programmatic` TR-3.1: POST /api/sync/upload 上传数据成功返回200
  - `programmatic` TR-3.2: GET /api/sync/download 下载数据成功返回加密数据
  - `programmatic` TR-3.3: 数据库中数据为加密状态
- **Notes**: 使用crypto-js库实现AES加密

## [ ] Task 4: 数据加密与同步模块 - 前端
- **Priority**: high
- **Depends On**: Task 2, Task 3
- **Description**: 
  - 创建同步状态管理store（syncStore.ts）
  - 实现自动同步机制（页面切换时触发）
  - 实现手动同步按钮
  - 实现数据备份与恢复界面
  - 在App.tsx中集成同步逻辑
- **Acceptance Criteria Addressed**: AC-2, AC-6
- **Test Requirements**:
  - `programmatic` TR-4.1: 登录后自动触发数据同步
  - `human-judgment` TR-4.2: 同步状态显示清晰（同步中、成功、失败）
  - `human-judgment` TR-4.3: 备份恢复流程操作简单
- **Notes**: 使用dayjs记录上次同步时间，避免频繁同步

## [ ] Task 5: 响应式界面优化
- **Priority**: medium
- **Depends On**: None
- **Description**: 
  - 优化首页布局，适配移动端
  - 优化课程管理页面布局
  - 优化周视图组件，支持触摸滑动
  - 添加移动端专用导航栏（底部Tab）
  - 添加下拉刷新功能
- **Acceptance Criteria Addressed**: AC-3
- **Test Requirements**:
  - `human-judgment` TR-5.1: iPhone SE尺寸下界面布局合理
  - `human-judgment` TR-5.2: iPad尺寸下界面布局合理
  - `human-judgment` TR-5.3: 滑动切换周次流畅
  - `human-judgment` TR-5.4: 底部Tab导航在移动端显示
- **Notes**: 使用Tailwind CSS的响应式断点（sm、md、lg、xl）

## [x] Task 6: 推送通知功能
- **Priority**: medium
- **Depends On**: Task 2
- **Description**: 
  - 创建useNotification hook，封装浏览器通知API
  - 请求用户通知权限
  - 实现作业逾期通知
  - 实现考试临近通知（提前3天）
  - 在设置页面添加通知开关
- **Acceptance Criteria Addressed**: AC-7
- **Test Requirements**:
  - `human-judgment` TR-6.1: 首次访问时请求通知权限
  - `human-judgment` TR-6.2: 作业逾期时显示通知
  - `human-judgment` TR-6.3: 考试临近时显示通知
- **Notes**: 使用Notification API，需要HTTPS环境

## [x] Task 7: OCR图片识别模块
- **Priority**: medium
- **Depends On**: None
- **Description**: 
  - 创建OCR服务模块（使用百度OCR或免费API）
  - 创建图片上传组件（支持拍照、相册、截图）
  - 创建OCR识别结果预览组件
  - 实现课程数据解析算法
  - 在课程管理页面添加OCR导入入口
- **Acceptance Criteria Addressed**: AC-4
- **Test Requirements**:
  - `human-judgment` TR-7.1: 支持拍照上传图片
  - `human-judgment` TR-7.2: 支持相册选择图片
  - `human-judgment` TR-7.3: 识别结果预览清晰，可编辑
  - `human-judgment` TR-7.4: 课程表图片识别准确率 > 80%
- **Notes**: 先使用免费OCR服务，后续可切换为其他服务

## [ ] Task 8: 高德地图集成模块
- **Priority**: medium
- **Depends On**: None
- **Description**: 
  - 创建地图服务模块，集成高德地图API
  - 创建地点管理store（locationStore.ts）
  - 创建地图展示组件（MapView.tsx）
  - 实现位置定位功能
  - 实现路径规划功能（步行、骑行、公交、驾车）
  - 创建地点管理页面
- **Acceptance Criteria Addressed**: AC-5
- **Test Requirements**:
  - `programmatic` TR-8.1: 位置定位成功返回坐标
  - `human-judgment` TR-8.2: 地图显示正常，可缩放拖动
  - `human-judgment` TR-8.3: 路径规划显示清晰
  - `human-judgment` TR-8.4: 四种出行方式切换正常
- **Notes**: 需要用户申请高德地图API Key

## [ ] Task 9: 路径分享与导航功能
- **Priority**: low
- **Depends On**: Task 8
- **Description**: 
  - 实现路线分享功能（生成分享链接）
  - 实现路线保存功能（保存到本地）
  - 实现外部导航跳转（调用高德地图App）
  - 在课程详情页面添加导航按钮
- **Acceptance Criteria Addressed**: AC-5
- **Test Requirements**:
  - `human-judgment` TR-9.1: 路线分享链接生成成功
  - `human-judgment` TR-9.2: 路线保存后下次可直接使用
  - `human-judgment` TR-9.3: 外部导航跳转正常
- **Notes**: 使用高德地图URI Scheme实现外部跳转

## [x] Task 10: 系统性能优化
- **Priority**: low
- **Depends On**: All
- **Description**: 
  - 优化页面加载速度（代码分割、懒加载）
  - 优化图片加载（使用webp格式、懒加载）
  - 添加请求缓存策略
  - 优化移动端数据加载（按需加载）
  - 代码审查和重构
- **Acceptance Criteria Addressed**: NFR-1
- **Test Requirements**:
  - `programmatic` TR-10.1: 首页加载时间 < 2秒
  - `programmatic` TR-10.2: API响应时间 < 500ms
  - `human-judgment` TR-10.3: 页面切换流畅无卡顿
- **Notes**: 使用Vite的代码分割功能，React.lazy实现组件懒加载

## [ ] Task 11: 测试用例编写
- **Priority**: medium
- **Depends On**: All
- **Description**: 
  - 编写用户认证模块单元测试
  - 编写数据同步模块单元测试
  - 编写地图服务模块单元测试
  - 编写OCR服务模块单元测试
  - 编写响应式布局测试
- **Acceptance Criteria Addressed**: All
- **Test Requirements**:
  - `programmatic` TR-11.1: 单元测试覆盖率 > 80%
  - `programmatic` TR-11.2: 所有测试通过
- **Notes**: 使用Vitest编写单元测试

## [ ] Task 12: 部署与文档更新
- **Priority**: low
- **Depends On**: All
- **Description**: 
  - 更新Dockerfile添加新依赖
  - 更新部署文档
  - 更新API文档
  - 更新用户手册
  - 测试云端部署
- **Acceptance Criteria Addressed**: All
- **Test Requirements**:
  - `human-judgment` TR-12.1: Docker部署成功
  - `human-judgment` TR-12.2: 文档完整清晰
- **Notes**: 更新README.md和部署方案文档