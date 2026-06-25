-- =====================================================
-- CoinBook 记账APP 数据库初始化脚本
-- =====================================================

CREATE DATABASE IF NOT EXISTS coinbook DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE coinbook;

-- 用户表
CREATE TABLE IF NOT EXISTS tb_user (
    id              BIGINT PRIMARY KEY AUTO_INCREMENT  COMMENT '用户ID',
    phone           VARCHAR(20)  NOT NULL              COMMENT '手机号',
    password_hash   VARCHAR(128) NOT NULL              COMMENT '密码哈希',
    nickname        VARCHAR(50)  DEFAULT ''            COMMENT '昵称',
    avatar_url      VARCHAR(255) DEFAULT ''            COMMENT '头像URL',
    email           VARCHAR(100) DEFAULT ''            COMMENT '邮箱',
    status          TINYINT      DEFAULT 1             COMMENT '状态: 1正常 0禁用',
    last_login_at   DATETIME                           COMMENT '最后登录时间',
    last_login_ip   VARCHAR(50)                        COMMENT '最后登录IP',
    created_at      DATETIME     DEFAULT CURRENT_TIMESTAMP,
    updated_at      DATETIME     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at      DATETIME                           COMMENT '软删除标记',
    UNIQUE KEY uk_phone (phone),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表';

-- 授权Token表
CREATE TABLE IF NOT EXISTS tb_auth_token (
    id              BIGINT PRIMARY KEY AUTO_INCREMENT  COMMENT 'Token ID',
    user_id         BIGINT       NOT NULL              COMMENT '用户ID',
    platform        VARCHAR(20)  NOT NULL              COMMENT '平台: ALIPAY/WECHAT',
    access_token    TEXT         NOT NULL              COMMENT '访问令牌(AES加密存储)',
    refresh_token   TEXT                               COMMENT '刷新令牌(AES加密存储)',
    expires_at      DATETIME     NOT NULL              COMMENT 'Token过期时间',
    refresh_expires_at DATETIME                        COMMENT 'RefreshToken过期时间',
    scope           VARCHAR(255)                       COMMENT '授权范围',
    platform_user_id VARCHAR(100)                      COMMENT '平台用户标识',
    status          TINYINT      DEFAULT 1             COMMENT '状态: 1有效 0过期 2已撤销',
    created_at      DATETIME     DEFAULT CURRENT_TIMESTAMP,
    updated_at      DATETIME     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_user_platform (user_id, platform),
    INDEX idx_expires_at (expires_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='第三方授权Token表';

-- 账单表
CREATE TABLE IF NOT EXISTS tb_bill (
    id              BIGINT PRIMARY KEY AUTO_INCREMENT  COMMENT '账单ID',
    user_id         BIGINT       NOT NULL              COMMENT '用户ID',
    account_id      BIGINT                             COMMENT '关联账户ID',
    category_id     INT                                COMMENT '分类ID',
    amount          DECIMAL(12,2) NOT NULL             COMMENT '金额',
    trans_type      TINYINT      NOT NULL              COMMENT '类型: 1支出 2收入',
    trans_time      DATETIME     NOT NULL              COMMENT '交易时间',
    merchant        VARCHAR(200) DEFAULT ''            COMMENT '商户名称',
    remark          VARCHAR(500) DEFAULT ''            COMMENT '备注',
    source          TINYINT      NOT NULL              COMMENT '来源: 1手动 2支付宝同步 3微信同步',
    platform        VARCHAR(20)                        COMMENT '平台: ALIPAY/WECHAT',
    ext_order_no    VARCHAR(100)                       COMMENT '外部订单号(去重键)',
    ext_trans_id    VARCHAR(100)                       COMMENT '外部交易流水号',
    status          TINYINT      DEFAULT 1             COMMENT '状态: 1待确认 2已确认 3异常',
    sync_task_id    BIGINT                             COMMENT '同步任务ID',
    created_at      DATETIME     DEFAULT CURRENT_TIMESTAMP,
    updated_at      DATETIME     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at      DATETIME                           COMMENT '软删除',
    INDEX idx_user_trans_time (user_id, trans_time),
    INDEX idx_user_category (user_id, category_id),
    INDEX idx_user_type (user_id, trans_type),
    INDEX idx_user_source (user_id, source),
    INDEX idx_ext_order_no (ext_order_no),
    INDEX idx_user_status (user_id, status),
    INDEX idx_user_trans_month (user_id, trans_time, trans_type, amount)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='账单表';

-- 同步任务表
CREATE TABLE IF NOT EXISTS tb_sync_task (
    id              BIGINT PRIMARY KEY AUTO_INCREMENT  COMMENT '任务ID',
    user_id         BIGINT       NOT NULL              COMMENT '用户ID',
    platform        VARCHAR(20)  NOT NULL              COMMENT '平台: ALIPAY/WECHAT',
    status          VARCHAR(20)  NOT NULL              COMMENT '状态',
    time_range_start DATETIME                          COMMENT '同步起始时间',
    time_range_end  DATETIME                           COMMENT '同步结束时间',
    total_fetched   INT          DEFAULT 0             COMMENT '拉取总数',
    imported_count  INT          DEFAULT 0             COMMENT '成功导入数',
    duplicate_count INT          DEFAULT 0             COMMENT '重复记录数',
    abnormal_count  INT          DEFAULT 0             COMMENT '异常记录数',
    progress_percent TINYINT     DEFAULT 0             COMMENT '进度百分比',
    error_message   TEXT                               COMMENT '错误信息',
    started_at      DATETIME                           COMMENT '开始时间',
    finished_at     DATETIME                           COMMENT '完成时间',
    created_at      DATETIME     DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_user_platform (user_id, platform),
    INDEX idx_user_status (user_id, status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='同步任务表';

-- 分类表
CREATE TABLE IF NOT EXISTS tb_category (
    id              INT PRIMARY KEY AUTO_INCREMENT     COMMENT '分类ID',
    user_id         BIGINT                             COMMENT '用户ID(NULL为系统分类)',
    parent_id       INT          DEFAULT 0             COMMENT '父分类ID',
    name            VARCHAR(50)  NOT NULL              COMMENT '分类名称',
    icon            VARCHAR(50)  DEFAULT ''            COMMENT '图标标识',
    trans_type      TINYINT      NOT NULL              COMMENT '适用类型: 1支出 2收入',
    sort_order      INT          DEFAULT 0             COMMENT '排序',
    is_system       TINYINT      DEFAULT 0             COMMENT '是否系统预置',
    created_at      DATETIME     DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_user_type (user_id, trans_type),
    INDEX idx_parent (parent_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='分类表';

-- 自动分类规则表
CREATE TABLE IF NOT EXISTS tb_classify_rule (
    id              BIGINT PRIMARY KEY AUTO_INCREMENT  COMMENT '规则ID',
    user_id         BIGINT       NOT NULL              COMMENT '用户ID',
    rule_name       VARCHAR(100) NOT NULL              COMMENT '规则名称',
    match_type      TINYINT      NOT NULL              COMMENT '匹配类型: 1关键词 2金额范围',
    match_keywords  VARCHAR(500)                       COMMENT '匹配关键词(逗号分隔)',
    amount_min      DECIMAL(12,2)                      COMMENT '金额范围-最小值',
    amount_max      DECIMAL(12,2)                      COMMENT '金额范围-最大值',
    target_category_id INT NOT NULL                    COMMENT '目标分类ID',
    priority        INT          DEFAULT 0             COMMENT '优先级(越大越先匹配)',
    is_enabled      TINYINT      DEFAULT 1             COMMENT '是否启用',
    created_at      DATETIME     DEFAULT CURRENT_TIMESTAMP,
    updated_at      DATETIME     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_user_enabled (user_id, is_enabled),
    INDEX idx_user_priority (user_id, priority DESC)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='自动分类规则表';

-- 同步设置表
CREATE TABLE IF NOT EXISTS tb_sync_setting (
    id              BIGINT PRIMARY KEY AUTO_INCREMENT  COMMENT '设置ID',
    user_id         BIGINT       NOT NULL              COMMENT '用户ID',
    sync_frequency  TINYINT      DEFAULT 1             COMMENT '同步频率: 1手动 2每日 3每周',
    sync_day        TINYINT      DEFAULT 1             COMMENT '同步日(每周:1-7)',
    sync_time       TIME         DEFAULT '08:00:00'    COMMENT '同步时间',
    sync_transfer   TINYINT      DEFAULT 1             COMMENT '是否同步转账',
    sync_refund     TINYINT      DEFAULT 1             COMMENT '是否同步退款',
    sync_redpacket  TINYINT      DEFAULT 0             COMMENT '是否同步红包',
    sync_investment TINYINT      DEFAULT 0             COMMENT '是否同步理财',
    auto_confirm    TINYINT      DEFAULT 0             COMMENT '自动确认同步账单',
    created_at      DATETIME     DEFAULT CURRENT_TIMESTAMP,
    updated_at      DATETIME     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='同步设置表';

-- 账户表
CREATE TABLE IF NOT EXISTS tb_account (
    id              BIGINT PRIMARY KEY AUTO_INCREMENT  COMMENT '账户ID',
    user_id         BIGINT       NOT NULL              COMMENT '用户ID',
    name            VARCHAR(50)  NOT NULL              COMMENT '账户名称',
    type            TINYINT      NOT NULL              COMMENT '类型: 1现金 2银行卡 3支付宝 4微信 5其他',
    platform_account VARCHAR(100)                      COMMENT '平台关联账户标识',
    balance         DECIMAL(12,2) DEFAULT 0            COMMENT '账户余额',
    icon            VARCHAR(50)  DEFAULT ''            COMMENT '图标',
    is_default      TINYINT      DEFAULT 0             COMMENT '是否默认账户',
    sort_order      INT          DEFAULT 0             COMMENT '排序',
    created_at      DATETIME     DEFAULT CURRENT_TIMESTAMP,
    updated_at      DATETIME     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_user (user_id),
    INDEX idx_user_default (user_id, is_default)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='账户表';

-- 预算表
CREATE TABLE IF NOT EXISTS tb_budget (
    id              BIGINT PRIMARY KEY AUTO_INCREMENT  COMMENT '预算ID',
    user_id         BIGINT       NOT NULL              COMMENT '用户ID',
    category_id     INT                                COMMENT '分类ID(NULL为总预算)',
    amount          DECIMAL(12,2) NOT NULL             COMMENT '预算金额',
    month           VARCHAR(7)   NOT NULL              COMMENT '预算月份(YYYY-MM)',
    used_amount     DECIMAL(12,2) DEFAULT 0            COMMENT '已使用金额',
    is_over         TINYINT      DEFAULT 0             COMMENT '是否超支',
    created_at      DATETIME     DEFAULT CURRENT_TIMESTAMP,
    updated_at      DATETIME     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_user_month_category (user_id, month, category_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='预算表';

-- 系统预置分类数据
INSERT INTO tb_category (user_id, name, icon, trans_type, sort_order, is_system) VALUES
(NULL, '餐饮美食', 'food', 1, 1, 1),
(NULL, '交通出行', 'transport', 1, 2, 1),
(NULL, '购物消费', 'shopping', 1, 3, 1),
(NULL, '住房物业', 'house', 1, 4, 1),
(NULL, '娱乐休闲', 'entertainment', 1, 5, 1),
(NULL, '医疗健康', 'medical', 1, 6, 1),
(NULL, '教育学习', 'education', 1, 7, 1),
(NULL, '人情往来', 'social', 1, 8, 1),
(NULL, '通讯网络', 'communication', 1, 9, 1),
(NULL, '其他支出', 'other_expense', 1, 10, 1),
(NULL, '工资收入', 'salary', 2, 1, 1),
(NULL, '投资收益', 'investment', 2, 2, 1),
(NULL, '兼职收入', 'parttime', 2, 3, 1),
(NULL, '红包收入', 'redpacket', 2, 4, 1),
(NULL, '其他收入', 'other_income', 2, 5, 1);