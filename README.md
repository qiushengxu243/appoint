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

1. 打开[系统首页](http://127.0.0.1:5173)，使用 `demo-user@example.local` 登录。初始密码取自根目录 `.env.demo` 的 `LOCAL_SEED_PASSWORD`，各角色账号见[登录账号与密码](#登录账号与密码)。
2. 在「就诊人」添加一条[演示资料](docs/patient-examples.md)。回到预约页，选择医院、科室、医生和可预约场次。
3. 提交预约并点击「模拟支付」。预约详情会显示确认状态和就诊序号。
4. 打开「消息中心」查看「预约成功」通知；签到和接诊后会出现对应消息。

执行 `python3 scripts/local_env.py stop demo` 停止前后端。每次启动 demo 后端都会重建 demo 数据并使旧登录失效。

## 登录账号与密码

三套环境各自有一套预置账号。同一环境内，预置管理员、医生和演示用户的初始密码相同，均取自 `.env.<环境>` 的 `LOCAL_SEED_PASSWORD`。

| 环境 | 管理员 | 医生 | 演示用户 |
| --- | --- | --- | --- |
| `demo`（默认） | `demo-admin@example.local` | `demo-doctor-001@example.local` 至 `demo-doctor-018@example.local` | `demo-user@example.local` |
| `dev` | `dev-admin@example.local` | `dev-doctor-001@example.local` 至 `dev-doctor-018@example.local` | 无，可自行注册 |
| `test` | `test-admin@example.local` | `test-doctor-001@example.local` 至 `test-doctor-018@example.local` | 无，可自行注册 |

密码不写死在文档中，以当前环境的配置文件为准：

```bash
grep '^LOCAL_SEED_PASSWORD=' .env.demo
```

- 首次 `init` 从已提交的 `.env.<环境>.example` 复制生成配置文件；未修改过模板时，模板中的值就是初始密码。
- 同一邮箱在不同环境是独立账号。登录时前后端必须运行同一环境，切换环境后先停止当前应用。
- 修改 `.env.<环境>` 的 `LOCAL_SEED_PASSWORD` 后：demo 执行 `start demo` 重建数据即生效；dev/test 普通启动保留已有账号密码，需要执行 `reset` 才会按新密码重建。
- 医生邮箱按预置顺序编号，实际账号与医生档案的绑定在管理员登录后的「管理工作台 → 医生账号查询」查看（[截图](docs/screenshots/05-admin-doctor-accounts.png)）。管理员删除样例医生档案后，普通启动不会重新创建对应医生账号。
- dev/test 自行注册时，验证码在 [Mailpit](http://127.0.0.1:8025) 查看，按 `[dev]`、`[test]` 标题前缀和收件人过滤。
- 重置环境、数据保留和账号生命周期见[环境指南](docs/environments.md#预置目录和账号)。

### 基础设施账号

MySQL、Redis、RabbitMQ、Mailpit 和 SeaweedFS 的凭据保存在根目录 `compose.env`，与环境业务账号分开：

| 组件 | 地址 | 账号与凭据 |
| --- | --- | --- |
| MySQL | `127.0.0.1:3306` | root 密码取 `MYSQL_ROOT_PASSWORD`；环境库账号取 `.env.<环境>` 的 `MYSQL_USER` / `MYSQL_PASSWORD` |
| Redis | `127.0.0.1:6379` | 无认证 |
| RabbitMQ 管理台 | [15672](http://127.0.0.1:15672) | `RABBITMQ_DEFAULT_USER` / `RABBITMQ_DEFAULT_PASS` |
| SeaweedFS S3 | `127.0.0.1:8333` | `SEAWEEDFS_ACCESS_KEY` / `SEAWEEDFS_SECRET_KEY` |
| Mailpit | [8025](http://127.0.0.1:8025) | 无认证，SMTP 为 `127.0.0.1:1025` |

`compose.env` 默认值见 [compose.env.example](compose.env.example)。已有 Docker 数据卷沿用初始化时的凭据，修改 `compose.env` 不会改写卷内账号。

### 本地服务地址

| 服务 | 地址 |
| --- | --- |
| 前端页面 | [http://127.0.0.1:5173](http://127.0.0.1:5173) |
| 后端 API | [http://127.0.0.1:8080](http://127.0.0.1:8080) |
| Mailpit 邮件 | [http://127.0.0.1:8025](http://127.0.0.1:8025) |
| RabbitMQ 管理台 | [http://127.0.0.1:15672](http://127.0.0.1:15672) |
| MySQL / Redis / SeaweedFS S3 | `3306` / `6379` / `8333` |

## test 环境业务调时

业务调时只适用于 test 环境，可把下单、支付、过期扫描和签到推进到指定时刻。test 就绪后在项目根目录运行：

```bash
python3 scripts/local_env.py clock test get
python3 scripts/local_env.py clock test set --instant 2026-11-20T07:20:00+08:00
python3 scripts/local_env.py clock test reset
```

- 设定后业务时钟从该时刻继续走秒。调时会影响下单、支付、过期扫描和签到，已有待支付预约可能立即到期。
- Redis 有效期和 JWT 使用真实时间；回拨时间不会撤销已提交的操作结果。
- 后端重启或执行 `clock test reset` 后恢复实时。
- 脚本使用 `test-admin@example.local` 和 `.env.test` 的 `LOCAL_SEED_PASSWORD` 登录。改过该账号密码时，需使用有效管理员凭据直接调用[调时 API](docs/openapi/README.md)（`TestClock`）。
- 原理、影响范围和接口细节见[环境指南](docs/environments.md#test-业务调时)。

## 常见问题

- **登录失败或账号不存在**：先确认前后端运行同一环境，同一邮箱跨环境不通用。用 `python3 scripts/local_env.py status <环境>` 查看脚本托管的进程，日志位于 `.local-env/<环境>-backend.log`。
- **demo 重启后提示重新登录**：demo 每次启动都会重建数据并轮换 JWT 密钥，旧登录失效属于预期。
- **端口被占用**：三套环境共用 5173 和 8080，切换前先执行 `stop <环境>`；通过 IDE 或 npm 单独启动的应用需从原入口停止。
- **调时脚本报错**：确认当前运行的是 test 环境，且 `.env.test` 的 `LOCAL_SEED_PASSWORD` 与 test 管理员当前密码一致。
- **修改 `compose.env` 后密码不生效**：已有数据卷沿用初始化时的账号，需重建对应卷；重建会丢失该卷数据。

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
