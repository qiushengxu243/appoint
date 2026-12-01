# 医院预约系统

医院预约系统提供预约挂号、模拟支付、到院签到、医生接诊和站内消息中心。管理员维护医院、科室、医生档案、挂号费和每场容量。项目使用 Spring Boot、Vue 3、MySQL、Redis、RabbitMQ、Mailpit 和 SeaweedFS，适用于本地演示和开发。

## 页面预览

点击图片查看原图。

<table>
  <tr>
    <td width="50%" valign="top">
      <a href="docs/screenshots/01-login.png">
        <img src="docs/screenshots/01-login.png" alt="登录页面" width="100%">
      </a>
      <br><sub>登录</sub>
    </td>
    <td width="50%" valign="top">
      <a href="docs/screenshots/18-booking-home.png?v=2">
        <img src="docs/screenshots/18-booking-home.png?v=2" alt="预约挂号页面" width="100%">
      </a>
      <br><sub>预约挂号</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="docs/screenshots/21-schedules-selected.png?v=2">
        <img src="docs/screenshots/21-schedules-selected.png?v=2" alt="场次选择页面" width="100%">
      </a>
      <br><sub>场次选择</sub>
    </td>
    <td width="50%" valign="top">
      <a href="docs/screenshots/23-confirm.png?v=2">
        <img src="docs/screenshots/23-confirm.png?v=2" alt="核对预约页面" width="100%">
      </a>
      <br><sub>核对下单</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="docs/screenshots/26-appointment-paid.png?v=2">
        <img src="docs/screenshots/26-appointment-paid.png?v=2" alt="预约详情与支付页面" width="100%">
      </a>
      <br><sub>预约详情与支付</sub>
    </td>
    <td width="50%" valign="top">
      <a href="docs/screenshots/14-patients.png">
        <img src="docs/screenshots/14-patients.png" alt="就诊人管理页面" width="100%">
      </a>
      <br><sub>就诊人</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="docs/screenshots/44-notifications-complete.png?v=2">
        <img src="docs/screenshots/44-notifications-complete.png?v=2" alt="消息中心页面" width="100%">
      </a>
      <br><sub>消息中心</sub>
    </td>
    <td width="50%" valign="top">
      <a href="docs/screenshots/16-account-avatar.png?v=2">
        <img src="docs/screenshots/16-account-avatar.png?v=2" alt="个人信息页面" width="100%">
      </a>
      <br><sub>个人信息</sub>
    </td>
  </tr>
</table>

完整验收截图见[截图索引](docs/screenshots/README.md)。

## 快速启动

在 Linux 或 WSL2 中准备 Git、JDK 21、Python 3、Node.js `>=24.12.0 <25`（含 npm）和支持 `docker compose up --wait` 的 Docker Compose。Windows 使用 Docker Desktop 时，在 Docker Desktop 启用当前 WSL 发行版的集成。首次启动需要下载依赖和镜像。

克隆仓库后，在项目根目录执行：

```bash
python3 scripts/local_env.py init
npm ci --prefix frontend
python3 scripts/local_env.py start demo
```

1. 打开[系统首页](http://127.0.0.1:5173)，使用 `demo-user@example.local` 登录。初始密码取自根目录 `.env.demo` 的 `LOCAL_SEED_PASSWORD`。
2. 在「就诊人」添加一条[演示资料](docs/patient-examples.md)。回到预约页，选择医院、科室、医生和可预约场次。
3. 提交预约并点击「模拟支付」。预约详情会显示确认状态和就诊序号。
4. 打开「消息中心」查看「预约成功」通知；签到和接诊后会出现对应消息。

执行 `python3 scripts/local_env.py stop demo` 停止前后端。每次启动 demo 后端都会重建 demo 数据并使旧登录失效。

## 文档

### 了解项目

先看[业务流程](docs/business-flow.md)了解下单、支付、过期、签到、接诊和站内通知，再看[模块设计](docs/module-design.md)定位代码、事务和数据关系。业务术语见[术语表](GLOSSARY.md)。

### 按任务查阅

| 想做什么 | 阅读入口 |
| --- | --- |
| 填写演示就诊人 | [就诊人示例](docs/patient-examples.md) |
| 查看完整页面截图 | [截图索引](docs/screenshots/README.md) |
| 通用约定与业务规则 | [REST API](docs/api.md) |
| 联调或导入 API 契约 | [OpenAPI 契约](docs/openapi/README.md) |
| 切换或重置环境、调时或查日志 | [本地环境指南](docs/environments.md) |
| 执行压测或查看容量报告 | [压测说明](loadtest/README.md) |
| 单独开发或构建前端 | [前端说明](frontend/README.md) |
| 了解 Agent 协作约定 | [Agent 协作说明](AGENTS.md) |

## 自动化测试

从项目根目录运行：

```bash
./mvnw clean test                         # 后端单元、Mock 和 H2/MockMvc
./mvnw -Pmysql-it clean verify             # Testcontainers MySQL 和 Redis 集成测试
./mvnw -Prabbit-it clean verify            # Testcontainers RabbitMQ 通知投递、幂等和死信测试
npm test --prefix frontend                # 前端 Vitest
python3 -B -m unittest discover -s src/test/python  # 环境脚本回归
```

三类后端测试使用互相隔离的资源：

- `./mvnw clean test`：H2 和内存 Redis，不连接 RabbitMQ，不需要 Docker。
- `./mvnw -Pmysql-it clean verify`：Testcontainers 临时启动 MySQL 和 Redis，不连接 RabbitMQ，需要 Docker。
- `./mvnw -Prabbit-it clean verify`：Testcontainers 临时启动 MySQL、Redis 和 RabbitMQ，验证通知投递、幂等和死信，需要 Docker。

临时容器由 Testcontainers 自动创建和销毁；只需本机 Docker 可用，不需要手动启动 compose 中的 MySQL、Redis 或 RabbitMQ。各套测试使用独立的数据库/Redis 命名空间和临时 Broker，不会影响 demo、dev、test 常驻资源。
