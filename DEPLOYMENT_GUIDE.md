# 部署说明

## 当前状态

您的爱心照片墙项目已经在本地服务器上运行（端口 8000）。

## 公网访问说明

当前运行环境是一个云端开发环境（Kubernetes pod），该环境没有独立的公网 IP 地址，因此无法直接创建公开可访问的链接。

## 解决方案

您可以选择以下任一方式将网站部署到公网：

### 方法 1：使用 Vercel（推荐，无需认证）

1. 在本地安装 Vercel CLI：
   ```bash
   npm install -g vercel
   ```

2. 在项目目录下运行：
   ```bash
   vercel
   ```

3. 按照提示操作即可获得公开 URL

### 方法 2：使用 Netlify Drop

1. 访问 https://app.netlify.com/drop
2. 直接拖拽 `/workspace` 文件夹到网页上
3. 即可获得公开 URL

### 方法 3：使用 GitHub Pages

1. 将项目推送到 GitHub 仓库
2. 在仓库 Settings > Pages 中启用 GitHub Pages
3. 选择 main 分支和 root 文件夹
4. 访问 `https://[username].github.io/[repo-name]`

### 方法 4：使用 ngrok（需要注册）

1. 注册 ngrok 账号：https://dashboard.ngrok.com/signup
2. 安装 ngrok 并配置 authtoken
3. 运行 `ngrok http 8000`
4. 获得公网 URL

## 本地访问

在当前环境中，您可以通过以下地址访问网站：

- 本地：http://localhost:8000
- 外部（同一网络）：http://[服务器IP]:8000
