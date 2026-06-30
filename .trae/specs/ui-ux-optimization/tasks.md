# 班级课表助手 UI/UX 系统性优化 - 实施计划

## [ ] Task 1: 作业填写交互优化 - 草稿保存与关闭确认
- **Priority**: high
- **Depends On**: None
- **Description**:
  - 为作业表单添加草稿自动保存功能（localStorage临时存储）
  - 实现关闭确认对话框，提供"保存草稿"、"丢弃内容"、"继续编辑"三个选项
  - 下次打开表单时自动恢复草稿内容
  - 添加草稿保存成功的Toast提示
- **Acceptance Criteria Addressed**: AC-1
- **Test Requirements**:
  - `programmatic` TR-1.1: 输入部分内容后关闭，再次打开应恢复上次内容
  - `programmatic` TR-1.2: 点击"丢弃内容"后，再次打开应为空表单
  - `programmatic` TR-1.3: 提交成功后，草稿应被清除
  - `human-judgement` TR-1.4: 确认对话框布局合理，三个选项清晰可辨
- **Notes**: 同时更新 index-standalone.html 和 src/components/AssignmentList.tsx

## [ ] Task 2: 选课周期自定义设置功能
- **Priority**: high
- **Depends On**: None
- **Description**:
  - 在设置页面增加总周数调整控件（数字输入+增减按钮）
  - 总周数范围限制为1-30周
  - 课程表单的周次选择器根据总周数动态渲染
  - 周视图的前后切换受总周数限制
  - 修改总周数时自动钳位当前周到有效范围
- **Acceptance Criteria Addressed**: AC-2
- **Test Requirements**:
  - `programmatic` TR-2.1: 设置总周数为N后，周次选择器显示1到N周
  - `programmatic` TR-2.2: 总周数小于当前周时，当前周自动调整为总周数
  - `programmatic` TR-2.3: 总周数输入超出1-30范围时被拒绝或钳位
  - `human-judgement` TR-2.4: 周数调整控件直观易用
- **Notes**: 更新 settingsStore 和相关UI组件

## [ ] Task 3: 页面布局与美观度全面提升 - 设计系统重构
- **Priority**: high
- **Depends On**: None
- **Description**:
  - 建立薰衣草紫设计语言的CSS变量系统（主色、辅助色、强调色、中性色）
  - 重构全局样式：字体、间距、圆角、阴影等设计token
  - 重新设计导航栏/页头，增加品牌感
  - 优化卡片组件样式（分层阴影、圆角、内边距）
  - 升级按钮组件（主按钮、次要按钮、幽灵按钮、危险按钮）
  - 升级输入框和表单样式（焦点状态、错误状态）
  - 优化周视图网格的视觉呈现
  - 添加微交互动画（hover、active、过渡效果）
  - 完善响应式布局适配
- **Acceptance Criteria Addressed**: AC-3
- **Test Requirements**:
  - `human-judgement` TR-3.1: 整体视觉风格统一，符合薰衣草紫设计语言
  - `human-judgement` TR-3.2: 卡片、按钮、输入框等组件样式一致且有质感
  - `human-judgement` TR-3.3: 页面层次清晰，信息优先级明确
  - `human-judgement` TR-3.4: 移动端、平板、桌面端布局正常
  - `programmatic` TR-3.5: 色彩对比度符合WCAG AA标准
- **Notes**: 这是最大的任务，需要同时更新独立版本和源码版本

## [ ] Task 4: 功能规范与输入验证增强
- **Priority**: medium
- **Depends On**: None
- **Description**:
  - 为课程表单添加完整的输入验证（名称、教师、教室的长度限制和必填验证）
  - 为作业表单添加完整的输入验证（标题、内容长度限制）
  - 为考试表单添加完整的输入验证
  - 为设置页面的总周数添加验证
  - 统一错误提示样式（红色文字+图标）
  - 输入框错误状态视觉反馈（红色边框）
  - 添加字符计数提示（接近上限时显示）
- **Acceptance Criteria Addressed**: AC-4
- **Test Requirements**:
  - `programmatic` TR-4.1: 表单验证不通过时无法提交
  - `programmatic` TR-4.2: 课程名称超过20字符被截断或提示
  - `programmatic` TR-4.3: 所有必填字段为空时显示错误提示
  - `human-judgement` TR-4.4: 错误提示清晰友好，不干扰用户操作
- **Notes**: 验证逻辑应在表单提交和输入时都触发

## [ ] Task 5: 系统稳定性与性能优化
- **Priority**: medium
- **Depends On**: None
- **Description**:
  - 为所有localStorage读写操作添加try-catch异常处理
  - 实现数据损坏检测和恢复机制
  - 优化渲染性能，合理使用useMemo/useCallback
  - 为html2canvas图片生成添加loading状态和错误处理
  - 添加路由参数非法时的404降级处理
  - 为频繁操作添加防抖处理（如草稿自动保存）
  - 实现数据导出/导入备份功能
- **Acceptance Criteria Addressed**: AC-5
- **Test Requirements**:
  - `programmatic` TR-5.1: localStorage异常时应用不崩溃
  - `programmatic` TR-5.2: 非法路由参数显示友好的404页面
  - `programmatic` TR-5.3: 图片生成失败时有错误提示
  - `human-judgement` TR-5.4: 页面切换流畅，无明显卡顿
- **Notes**: 稳定性是基础，确保不引入新bug

## 实施顺序说明
1. 优先执行 Task 1 和 Task 2（用户反馈最直接的交互问题）
2. 然后执行 Task 3（最大的UI重构任务）
3. 接着执行 Task 4（功能规范与验证）
4. 最后执行 Task 5（稳定性优化）

每个任务完成后需同步更新 index-standalone.html 和 src/ 源码两个版本，保持功能一致。
