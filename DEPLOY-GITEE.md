# 班级课表助手 - Gitee 部署指南

## 概述

本文档提供详细的 Gitee Pages 部署步骤，帮助您解决部署过程中可能遇到的访问问题。

---

## 一、准备工作

### 1.1 创建 Gitee 仓库

1. 登录 [Gitee](https://gitee.com)
2. 点击「+」→「新建仓库」
3. 填写仓库信息：
   - 仓库名称：`class-schedule-assistant`
   - 仓库描述：`班级课表助手 - 基于React的课表管理应用`
   - 仓库类型：公开
   - 初始化：不勾选「使用 README.md 初始化仓库」

### 1.2 配置 SSH Key（可选）

```bash
# 生成 SSH Key
ssh-keygen -t ed25519 -C "your_email@example.com"

# 复制公钥内容
cat ~/.ssh/id_ed25519.pub
```

在 Gitee → 设置 → SSH公钥 中添加公钥。

---

## 二、部署步骤

### 2.1 推送代码到 Gitee

```bash
# 添加远程仓库
git remote add gitee https://gitee.com/your_username/class-schedule-assistant.git

# 推送代码
git push -u gitee master
```

### 2.2 配置 Gitee Pages

1. 进入仓库 → 服务 → Gitee Pages
2. 配置选项：
   - 部署分支：`gh-pages`
   - 部署目录：`/`
   - 启用 HTTPS：勾选
3. 点击「启动」

### 2.3 配置 Secrets（Gitee Actions）

在 Gitee 仓库 → 设置 → Secrets 中添加以下环境变量：

| Secret 名称 | 值 | 说明 |
|------------|---|------|
| GITEE_USERNAME | 您的 Gitee 用户名 | Gitee 登录用户名 |
| GITEE_PASSWORD | 您的 Gitee 密码 | Gitee 登录密码 |
| GITEE_REPO | your_username/class-schedule-assistant | 仓库地址 |

---

## 三、常见问题排查

### 问题 1：Gitee Pages 显示空白页面

**原因分析：**
- 构建产物路径错误
- React Router 路由模式与 Gitee Pages 不兼容
- 资源文件引用路径错误

**解决方案：**

1. **检查构建配置**：确保 `vite.config.ts` 中设置了正确的 `base` 路径

```typescript
// vite.config.ts
export default defineConfig({
  base: '/class-schedule-assistant/',
})
```

2. **使用 Hash 路由模式**（已配置）：项目已使用 HashRouter，无需额外配置

3. **检查 dist 目录**：确保构建产物完整

```bash
npm run build
ls -la dist/
```

### 问题 2：Gitee Actions 部署失败

**原因分析：**
- Secrets 配置错误
- 网络连接问题
- 构建超时

**解决方案：**

1. **检查 Secrets**：确保 GITEE_USERNAME、GITEE_PASSWORD、GITEE_REPO 配置正确

2. **手动触发部署**：进入仓库 → Actions → 点击对应 workflow → 点击「Re-run jobs」

3. **查看日志**：点击失败的 job 查看详细错误信息

### 问题 3：访问时出现 404 错误

**原因分析：**
- 部署分支错误
- 部署目录错误
- 路由配置问题

**解决方案：**

1. **确认部署分支**：在 Gitee Pages 设置中确认部署分支为 `gh-pages`

2. **确认部署目录**：设置为 `/`（根目录）

3. **检查路由配置**：确保使用 HashRouter

### 问题 4：资源文件加载失败（403 错误）

**原因分析：**
- Gitee Pages 缓存问题
- 文件权限问题

**解决方案：**

1. **强制刷新缓存**：按 `Ctrl + Shift + R` 强制刷新页面

2. **重新部署**：重新运行 Gitee Actions

3. **检查文件权限**：确保所有文件权限正确

### 问题 5：HTTPS 证书问题

**原因分析：**
- Gitee Pages 证书未生效
- 浏览器缓存问题

**解决方案：**

1. **等待证书生效**：Gitee Pages HTTPS 证书通常需要几分钟到几小时生效

2. **清除浏览器缓存**：清除浏览器缓存后重新访问

---

## 四、备用部署方案

如果 Gitee Pages 部署遇到问题，可以尝试以下备用方案：

### 方案 1：Docker 容器部署

```bash
# 构建镜像
docker build -t class-schedule-assistant .

# 启动容器
docker run -d -p 8085:80 class-schedule-assistant

# 访问地址：http://localhost:8085/
```

### 方案 2：Vercel 一键部署

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/git/external?repository-url=https://gitee.com/your_username/class-schedule-assistant)

### 方案 3：Netlify 一键部署

[![Deploy to Netlify](https://www.netlify.com/img/deploy/button.svg)](https://app.netlify.com/start/deploy?repository=https://gitee.com/your_username/class-schedule-assistant)

### 方案 4：本地启动

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 访问地址：http://localhost:8085/
```

---

## 五、部署验证清单

- [ ] 代码已推送到 Gitee 仓库
- [ ] Gitee Pages 已配置并启动
- [ ] 部署分支为 `gh-pages`
- [ ] 部署目录为 `/`
- [ ] HTTPS 已启用
- [ ] 网站可正常访问
- [ ] 所有路由可正常导航
- [ ] 课程管理功能正常
- [ ] 分享链接功能正常

---

## 六、技术支持

如果您遇到无法解决的问题，请提供以下信息：

1. **平台信息**：
   - Gitee 仓库地址：
   - Gitee Pages 访问地址：

2. **错误信息**：
   - 具体错误截图：
   - 错误日志：

3. **已尝试的解决方案**：
   - 操作步骤：
   - 结果：

4. **环境信息**：
   - 操作系统：
   - Node.js 版本：
   - 浏览器：

---

**文档版本**：v1.0  
**创建日期**：2026-06-29
