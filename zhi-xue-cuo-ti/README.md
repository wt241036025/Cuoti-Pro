# 智学错题 - 前端项目

AI 驱动的个性化学习伴侣 - Vue3 前端完整代码

## 技术栈

- Vue 3.4 + Vite 5
- Vue Router 4（路由管理）
- Pinia 2（状态管理）
- Element Plus 2.7（UI 组件库）
- Axios 1.7（HTTP 请求）
- ECharts 5（数据可视化）
- Sass（样式预处理）

## 快速开始

```bash
# 1. 安装依赖
npm install

# 2. 启动开发服务器
npm run dev

# 3. 打包构建
npm run build
```

启动后浏览器访问 http://localhost:5173

## 项目结构

```
zhi-xue-cuo-ti/
├── index.html                  # HTML 入口
├── package.json                # 依赖配置
├── vite.config.js              # Vite 配置（含后端代理）
├── src/
│   ├── main.js                 # 应用入口
│   ├── App.vue                 # 根组件
│   ├── api/
│   │   └── index.js            # 所有 API 接口定义 ★连接后端的核心
│   ├── assets/
│   │   └── styles/
│   │       └── global.scss     # 全局样式 + 设计系统变量
│   ├── layouts/
│   │   └── MainLayout.vue      # 主布局（侧边栏 + 内容区）
│   ├── router/
│   │   └── index.js            # 路由配置 + 登录守卫
│   ├── stores/
│   │   └── user.js             # 用户状态管理（Pinia）
│   ├── utils/
│   │   └── request.js          # Axios 封装（拦截器、错误处理）
│   └── views/
│       ├── Login.vue           # 登录注册页
│       ├── Upload.vue          # 场景1: 作业上传与自动批改
│       ├── Knowledge.vue       # 场景2: 薄弱知识点强化
│       ├── Review.vue          # 场景3: 多周期学习复盘
│       ├── Assessment.vue      # 场景4: 阶段评估验证
│       ├── Tracking.vue        # 场景5: 长期缺漏追踪
│       └── Profile.vue         # 场景6: 个人中心
```

## 如何连接后端

### 第1步：修改代理地址

打开 `vite.config.js`，找到 proxy 配置，把 target 改成你的后端地址：

```js
proxy: {
  '/api': {
    target: 'http://localhost:8080',  // ← 改成你的后端地址
    changeOrigin: true
  }
}
```

### 第2步：确认 API 接口

所有接口定义在 `src/api/index.js`，后端需要实现以下接口：

| 模块 | 接口 | 方法 | 路径 |
|------|------|------|------|
| 认证 | 登录 | POST | /api/auth/login |
| 认证 | 注册 | POST | /api/auth/register |
| 认证 | 获取用户信息 | GET | /api/auth/userinfo |
| 上传 | 上传作业 | POST | /api/upload |
| 上传 | 获取批改结果 | GET | /api/upload/results |
| 上传 | 获取统计数据 | GET | /api/upload/stats |
| 知识强化 | 获取掌握度 | GET | /api/knowledge/mastery |
| 知识强化 | 获取练习题 | GET | /api/knowledge/questions |
| 知识强化 | 提交答案 | POST | /api/knowledge/submit |
| 复盘 | 获取统计 | GET | /api/review/stats |
| 复盘 | 错题趋势 | GET | /api/review/error-trend |
| 复盘 | 科目分布 | GET | /api/review/subject-distribution |
| 评估 | 生成试卷 | POST | /api/assessment/generate |
| 评估 | 成绩对比 | GET | /api/assessment/compare |
| 追踪 | 总览数据 | GET | /api/tracking/overview |
| 追踪 | 知识图谱 | GET | /api/tracking/knowledge-map |
| 追踪 | 复习计划 | GET | /api/tracking/review-plan |
| 个人中心 | 获取资料 | GET | /api/profile |
| 个人中心 | 更新资料 | PUT | /api/profile |

### 第3步：后端返回格式约定

后端需要统一返回以下 JSON 格式：

```json
{
  "code": 200,
  "data": {},
  "message": "成功"
}
```

- `code` 为 200 或 0 表示成功
- `code` 为 401 表示未授权（前端会自动跳转登录）
- `data` 是实际数据
- `message` 是提示信息

### 第4步：登录接口返回格式

登录/注册成功后，后端需要返回：

```json
{
  "code": 200,
  "data": {
    "token": "jwt-token-string",
    "user": {
      "id": 1,
      "nickname": "李同学",
      "grade": "初二 · 3班",
      "role": "student",
      "avatar": ""
    }
  }
}
```

## 演示模式

如果后端还没接通，前端会自动使用 mock 数据演示。登录时输入任意账号密码即可进入主界面。

## 设计系统

全局样式变量定义在 `src/assets/styles/global.scss`，包含：

- 色彩系统：靛蓝+紫罗兰渐变（#6366f1 → #8b5cf6）
- 多层阴影：xs/sm/md/lg/xl/glow
- 圆角：12/18/28/36px
- 间距：8pt 基准
- 毛玻璃效果：backdrop-filter: blur(20px)

修改这些变量可以一键切换整站风格。

## 常见问题

**Q: 启动报错 "npm not found"**
A: 需要先安装 Node.js（建议 18+），从 nodejs.org 下载

**Q: 页面空白/接口报错**
A: 后端未启动时会报错，这是正常的，前端会回退到 mock 数据

**Q: 如何修改端口**
A: 编辑 `vite.config.js` 中的 `server.port`

**Q: 如何部署上线**
A: 运行 `npm run build`，把生成的 `dist/` 文件夹部署到服务器
