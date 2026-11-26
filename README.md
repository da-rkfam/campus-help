# 帮帮校园 · 校园互助微信小程序

一个面向高校学生的互助服务平台微信小程序，包含求助接单、失物招领、二手交易、学习小组四大板块，支持登录注册、发布、评论、接单、审核与个人中心等完整业务流程。

小程序端为微信小程序原生开发，服务端为 PHP + MySQL，无第三方框架依赖，按下方步骤即可本地运行。

## 功能模块

| 模块 | 主要功能 |
| --- | --- |
| 求助任务 | 发布求助、浏览筛选、接单、确认完成 |
| 失物招领 | 发布失物/拾物、浏览详情、评论、标记完成 |
| 二手交易 | 发布商品、浏览筛选、查看详情、标记已出 |
| 学习小组 | 创建小组、申请加入、组长审核、成员退出 |
| 用户 | 注册登录、资料修改、我的发布、我的小组 |
| 首页 | 数据统计卡片 + 四大板块最新列表 |

## 技术栈

- 前端：微信小程序原生（WXML / WXSS / JavaScript），自定义导航栏组件
- 后端：PHP（原生，单文件路由 + 函数分模块）
- 数据库：MySQL 8（utf8mb4），7 张表
- 工具：微信开发者工具、XAMPP、Postman、Git

## 目录结构

```
campus-help/
├── miniprogram-1/        小程序源码（用微信开发者工具导入此目录）
│   ├── config.js         接口地址配置
│   ├── app.js / app.json / app.wxss
│   ├── pages/            13 个页面
│   ├── components/       自定义导航栏
│   └── utils/            请求封装、工具函数
├── api.php               全部接口（20 个 action）
├── config.php            数据库配置
├── campus_help.sql       建库建表 + 演示数据
├── docs/                 系统功能图、流程图、ER 图
└── README.md
```

## 本地运行

### 1. 启动 Apache 与 MySQL

使用 XAMPP 启动 Apache 和 MySQL（默认端口 80 / 3306）。

### 2. 导入数据库

浏览器打开 `http://127.0.0.1/phpmyadmin/`，新建数据库 `campus_help`（排序规则 `utf8mb4_unicode_ci`），导入根目录下的 `campus_help.sql`。

导入成功后应看到 7 张表：`users`、`tasks`、`lost_items`、`secondhand_items`、`study_groups`、`study_applications`、`comments`。

### 3. 放置服务端代码

把 `api.php` 和 `config.php` 一起复制到 XAMPP 的 `htdocs` 目录（两个文件必须在同一层，否则会提示数据库连接失败）。

### 4. 导入小程序

微信开发者工具 → 导入项目 → 目录选 `miniprogram-1/`。

右上角「详情 → 本地设置」勾选 **不校验合法域名、web-view（业务域名）、TLS 版本以及 HTTPS 证书**。

### 5. 确认接口地址

打开 `miniprogram-1/config.js`，按运行场景修改 `HOST`：

| 场景 | 填写 |
| --- | --- |
| 开发者工具演示 | `127.0.0.1:8080`（Apache 用 80 端口则填 `127.0.0.1`） |
| 手机真机预览（同一 WiFi） | 电脑局域网 IP，如 `192.168.1.100:8080` |

### 演示账号

| 用户名 | 密码 | 姓名 |
| --- | --- | --- |
| zhangsan | 123456 | 张三 |
| lisi | 123456 | 李四 |
| wangwu | 123456 | 王五 |

## 系统设计图

**系统功能分解**

![系统功能分解图](docs/fig1-system-functions.png)

**数据库 ER 图**

![系统ER图](docs/fig7-er-diagram.png)

**微信授权登录流程**

![微信授权登录流程图](docs/fig2-login-flow.png)

## 数据库设计

| 表名 | 说明 |
| --- | --- |
| users | 用户信息、学号、登录态 |
| tasks | 求助任务、接单人、状态 |
| lost_items | 失物/拾物信息与状态 |
| secondhand_items | 二手商品、价格、状态 |
| study_groups | 学习小组、组长、人数上限 |
| study_applications | 入组申请与审核状态 |
| comments | 评论（关联失物与二手） |

ER 图与业务流程图见 `docs/` 目录。

## 实现要点

- **配置外置**：接口地址与数据库连接参数分别抽到 `config.js` 和 `config.php`，换机器只改配置不改代码。
- **接口防重复接单**：接单前校验任务状态，只有「进行中」的任务可被接单，避免重复点击导致接单人与状态错乱。
- **错误信息隔离**：服务端异常统一捕获并写入日志，接口只向客户端返回友好提示，不暴露 SQL 错误细节。
- **查询索引**：为 `comments.lost_id`、`comments.secondhand_id`、`study_applications(group_id, user_id)` 建立索引，优化详情页评论与入组申请的查询。
- **连接容错**：配置端口连接失败时自动尝试另一个常用端口（3306 / 3307）。

## 说明

本项目为个人独立完成的课程实训作品，用于学习与演示，未上线正式环境。
