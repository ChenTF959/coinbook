# CoinBook 记账 APP

> 一款支持**支付宝/微信账单同步**的智能手机记账 APP，前后端分离架构

## 项目简介

CoinBook 是一款现代化的个人记账应用，核心特色是一键同步支付宝和微信账单，彻底告别手动记账的繁琐。除了同步功能外，还提供手动记账、分类管理、统计分析、预算管理、账户管理、数据导出等完整功能。

### 核心特性

- **账单同步**：支持支付宝、微信支付账单一键同步，自动分类、去重
- **手动记账**：快速录入支出/收入，支持自定义分类
- **统计分析**：月度收支概览、分类统计、趋势分析、预算管理
- **多账户管理**：现金、银行卡、支付宝、微信等多账户统一管理
- **数据导出**：支持 CSV/Excel 格式导出，云端/本地双重备份
- **深色模式**：支持深色/浅色主题切换
- **安全可靠**：JWT 无状态认证、AES 加密存储、Spring Security 全方位防护

## 技术架构

### 整体架构

```
┌────────────────┐      HTTPS/WSS      ┌────────────────┐
│  React Native  │ ──────────────────→ │  Spring Boot   │
│   (移动端)      │                     │   (后端服务)     │
└────────────────┘                     └────────┬───────┘
                                                │
                              ┌─────────────────┼─────────────────┐
                              ▼                 ▼                 ▼
                        ┌──────────┐      ┌──────────┐      ┌──────────┐
                        │  MySQL   │      │  Redis   │      │ RabbitMQ │
                        │  8.0     │      │  7.x     │      │  3.12    │
                        └──────────┘      └──────────┘      └──────────┘
```

### 技术栈

**移动端：**
- React Native 0.73
- TypeScript
- React Navigation 6
- Zustand（状态管理）
- Axios（HTTP 客户端）
- React Native Encrypted Storage（安全存储）

**后端：**
- Spring Boot 2.7.18
- MyBatis-Plus 3.5.5
- Spring Security + JWT
- MySQL 8.0
- Redis 7.x
- RabbitMQ 3.12
- 支付宝/微信 OpenSDK
- 阿里云 OSS

## 目录结构

```
coinbook/
├── coinbook-server/                  # 后端服务
│   ├── pom.xml
│   ├── sql/
│   │   └── init.sql                  # 数据库初始化脚本
│   └── src/main/
│       ├── java/com/coinbook/
│       │   ├── CoinBookApplication.java
│       │   ├── common/               # 统一响应、异常处理
│       │   │   ├── Result.java
│       │   │   ├── PageResult.java
│       │   │   └── exception/
│       │   ├── config/               # 配置类
│       │   ├── security/             # JWT、安全
│       │   ├── entity/               # 数据库实体 (9个)
│       │   ├── mapper/               # MyBatis Mapper (9个)
│       │   ├── dto/                  # 数据传输对象 (15个)
│       │   ├── service/              # 业务逻辑层 (7个)
│       │   │   └── impl/
│       │   └── controller/           # 控制器层 (8个)
│       └── resources/
│           ├── application.yml
│           └── mapper/               # MyBatis XML
│
└── coinbook-app/                     # 移动端 APP
    ├── package.json
    ├── tsconfig.json
    └── src/
        ├── App.tsx                   # 入口
        ├── types/                    # TypeScript 类型定义
        ├── navigation/               # 导航配置
        ├── services/                 # API 服务层
        ├── stores/                   # Zustand 状态管理
        ├── screens/                  # 页面组件
        ├── components/               # 共享组件
        └── utils/                    # 工具函数
```

## 数据库设计

共 9 张核心表：

| 表名 | 说明 |
|------|------|
| `tb_user` | 用户表 |
| `tb_auth_token` | 第三方授权 Token 表 |
| `tb_bill` | 账单表（核心） |
| `tb_sync_task` | 同步任务表 |
| `tb_category` | 分类表 |
| `tb_classify_rule` | 自动分类规则表 |
| `tb_sync_setting` | 同步设置表 |
| `tb_account` | 账户表 |
| `tb_budget` | 预算表 |

## 快速开始

### 环境要求

- JDK 11+
- Maven 3.6+
- MySQL 8.0+
- Redis 7.x
- Node.js 18+
- React Native CLI

### 后端启动

```bash
# 1. 进入后端目录
cd coinbook-server

# 2. 初始化数据库
mysql -u root -p < sql/init.sql

# 3. 修改 application.yml 中的数据库连接信息
#    spring.datasource.username / password

# 4. 启动服务
mvn spring-boot:run
```

服务启动后访问：http://localhost:8080

### 前端启动

```bash
# 1. 进入前端目录
cd coinbook-app

# 2. 安装依赖
npm install

# 3. 启动 Metro
npm start

# 4. 运行 Android
npx react-native run-android

# 5. 运行 iOS
npx react-native run-ios
```

## API 接口

### 认证模块 `/api/v1/auth`

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/login` | 手机号+验证码登录 |
| POST | `/register` | 用户注册 |
| POST | `/refresh` | 刷新 Token |
| POST | `/send-code` | 发送验证码 |
| POST | `/logout` | 登出 |

### 账单模块 `/api/v1/bills`

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/` | 创建账单 |
| GET | `/` | 分页查询账单 |
| GET | `/{id}` | 获取账单详情 |
| PUT | `/{id}` | 更新账单 |
| DELETE | `/{id}` | 删除账单 |
| POST | `/batch` | 批量操作 |

### 同步模块 `/api/v1/sync`

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/execute` | 执行同步任务 |
| GET | `/progress/{taskId}` | 查询同步进度 |
| GET | `/result/{taskId}` | 查询同步结果 |
| GET | `/history` | 同步历史记录 |
| GET/PUT | `/settings` | 同步设置 |
| GET/POST/PUT/DELETE | `/classify-rules` | 分类规则管理 |

### 统计模块 `/api/v1/stats`

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/overview` | 月度收支概览 |
| GET | `/category` | 分类统计 |
| GET | `/trend` | 趋势分析 |

### 其他模块

- 分类管理：`/api/v1/categories`
- 账户管理：`/api/v1/accounts`
- 预算管理：`/api/v1/budgets`
- 用户管理：`/api/v1/user`

## 核心流程

### 账单同步流程

```
用户点击同步
    ↓
唤起支付宝/微信 APP（OAuth 授权）
    ↓
用户确认授权 → 自动返回 APP
    ↓
后端用授权码换取 access_token（加密存储）
    ↓
调用平台 API 拉取账单数据
    ↓
本地去重（ext_order_no）
    ↓
应用自动分类规则
    ↓
写入数据库（待确认状态）
    ↓
用户查看、编辑、确认
```

## 开发规范

### 后端

- 使用 MyBatis-Plus，参数化查询禁止 `${}`
- 统一使用 `Result<T>` 包装响应
- 业务异常使用 `BusinessException` + `ErrorCode`
- Service 层 `@Transactional` 控制事务
- 关键方法编写单元测试

### 前端

- TypeScript 严格模式
- 状态管理使用 Zustand
- API 请求统一在 `services/api.ts`
- 共享组件放在 `components/`
- 屏幕级组件放在 `screens/`

### Git 提交规范

```
feat: 新功能
fix: 修复
refactor: 重构
perf: 性能优化
docs: 文档
test: 测试
chore: 构建/工具
```

## 安全设计

- **密码**：BCrypt 哈希存储
- **第三方 Token**：AES-256-GCM 加密存储
- **传输**：全链路 HTTPS
- **认证**：JWT 无状态认证，2 小时 Access Token + 30 天 Refresh Token
- **限流**：基于 Redis 令牌桶
- **防注入**：MyBatis 参数化查询
- **审计日志**：所有敏感操作记录到审计日志

## 路线图

- [x] 基础架构搭建
- [x] 用户认证 + 手动记账
- [x] 支付宝账单同步
- [x] 微信账单同步
- [x] 统计分析 + 预算管理
- [x] 数据导出 + 备份恢复
- [ ] 智能推荐分类
- [ ] 多人共享账本
- [ ] 图表 AI 分析
- [ ] 小程序版本

## 许可证

MIT License

## 联系方式

- 提交 Issue：[GitHub Issues](../../issues)
- 邮箱：support@coinbook.com

---

**让记账变得简单，让生活更有条理。**
