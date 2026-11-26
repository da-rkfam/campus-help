-- ============================================
-- 帮帮校园（校园互助平台）数据库脚本
-- 数据库: campus_help
-- 说明: 已去掉“信誉分”字段；U 盘演示时导入这一个文件即可
--
-- 导入方式（任选一种）：
--   1) phpMyAdmin：新建 campus_help → 导入本文件
--   2) 命令行：mysql -u root -p < campus_help.sql
--
-- 如果电脑里已经有旧库，只要执行这一句去掉信誉分：
--   ALTER TABLE `users` DROP COLUMN `credit`;
-- ============================================

-- 删除并重新创建数据库
DROP DATABASE IF EXISTS `campus_help`;
CREATE DATABASE `campus_help` 
CHARACTER SET utf8mb4 
COLLATE utf8mb4_unicode_ci;

USE `campus_help`;

-- ============================================
-- 1. 用户表
-- ============================================
DROP TABLE IF EXISTS `users`;
CREATE TABLE `users` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '用户ID',
  `username` varchar(50) NOT NULL COMMENT '用户名',
  `password` varchar(100) NOT NULL COMMENT '密码',
  `name` varchar(50) NOT NULL COMMENT '真实姓名',
  `student_id` varchar(20) NOT NULL COMMENT '学号',
  `phone` varchar(20) DEFAULT NULL COMMENT '手机号',
  `email` varchar(100) DEFAULT NULL COMMENT '邮箱',
  `avatar` varchar(255) DEFAULT NULL COMMENT '头像URL',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '注册时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_username` (`username`),
  UNIQUE KEY `uk_student_id` (`student_id`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户表';

-- 用户数据
INSERT INTO `users` (`id`, `username`, `password`, `name`, `student_id`, `phone`, `email`, `avatar`, `create_time`) VALUES
(1, 'zhangsan', '123456', '张三', '20240001', '13812340001', 'zhangsan@campus.com', NULL, '2026-05-06 08:40:25'),
(2, 'lisi', '123456', '李四', '20240002', '13812340002', 'lisi@campus.com', NULL, '2026-05-06 08:40:25'),
(3, 'wangwu', '123456', '王五', '20240003', '13812340003', 'wangwu@campus.com', NULL, '2026-05-06 08:40:25'),
(4, 'zhaoliu', '123456', '赵六', '20240004', '13812340004', 'zhaoliu@campus.com', NULL, '2026-05-06 08:40:25'),
(5, 'xiaoming', '123456', '小明', '20240005', '13812340005', 'xiaoming@campus.com', NULL, '2026-05-06 08:40:25'),
(6, 'xiaohong', '123456', '小红', '20240006', '13812340006', 'xiaohong@campus.com', NULL, '2026-05-06 08:40:25'),
(7, 'xiaogang', '123456', '小刚', '20240007', '13812340007', 'xiaogang@campus.com', NULL, '2026-05-06 08:40:25');

-- ============================================
-- 2. 求助任务表
-- ============================================
DROP TABLE IF EXISTS `tasks`;
CREATE TABLE `tasks` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '任务ID',
  `title` varchar(100) NOT NULL COMMENT '标题',
  `description` text COMMENT '描述',
  `category` varchar(20) DEFAULT '其他' COMMENT '分类',
  `location` varchar(100) DEFAULT NULL COMMENT '地点',
  `reward` varchar(50) DEFAULT '面议' COMMENT '报酬',
  `publisher_id` int NOT NULL COMMENT '发布者ID',
  `publisher_name` varchar(50) DEFAULT NULL COMMENT '发布者姓名',
  `helper_id` int DEFAULT NULL COMMENT '帮助者ID',
  `helper_name` varchar(50) DEFAULT NULL COMMENT '帮助者姓名',
  `status` varchar(20) DEFAULT '进行中' COMMENT '状态:进行中/申请完成/已完成',
  `views` int DEFAULT '0' COMMENT '浏览次数',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `deadline` datetime DEFAULT NULL COMMENT '截止时间',
  PRIMARY KEY (`id`),
  KEY `idx_publisher_id` (`publisher_id`),
  KEY `idx_helper_id` (`helper_id`),
  KEY `idx_status` (`status`),
  CONSTRAINT `tasks_ibfk_1` FOREIGN KEY (`publisher_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='求助任务表';

-- 任务数据
INSERT INTO `tasks` (`id`, `title`, `description`, `category`, `location`, `reward`, `publisher_id`, `publisher_name`, `helper_id`, `helper_name`, `status`, `views`, `create_time`, `deadline`) VALUES
(1, '求带饭 - 二食堂', '中午12点，二食堂，帮忙带份红烧肉盖饭，送到7号楼302，微信转账', '带饭', '二食堂 → 7号楼', '10元', 1, '张三', NULL, NULL, '进行中', 54, '2026-05-06 08:40:25', NULL),
(2, '帮忙取快递', '菜鸟驿站有3个快递，取件码1-2-3456、1-2-3457、1-2-3458，送到3号楼405', '取快递', '菜鸟驿站 → 3号楼', '5元/个', 2, '李四', NULL, NULL, '进行中', 35, '2026-05-06 08:40:25', NULL),
(3, '借高数笔记', '明天高数考试，急借上册笔记，复印后马上归还，请喝奶茶', '学习', '图书馆', '奶茶一杯', 3, '王五', NULL, NULL, '申请完成', 79, '2026-05-06 08:40:25', NULL),
(4, '帮忙搬行李', '周末搬家，需要男生帮忙搬行李到宿舍，有偿', '其他', '校门口 → 12号楼', '30元', 4, '赵六', NULL, NULL, '进行中', 23, '2026-05-06 08:40:25', NULL),
(5, '求二手自行车', '想买一辆二手自行车，预算200左右，要求能正常骑行', '二手', '校内', '200元', 5, '小明', NULL, NULL, '已完成', 56, '2026-05-06 08:40:25', NULL),
(6, '帮忙打印资料', '需要打印50页资料，图书馆太远了，求帮忙', '其他', '打印店 → 5号楼', '10元', 6, '小红', NULL, NULL, '进行中', 18, '2026-05-06 08:40:25', NULL);

-- ============================================
-- 3. 失物招领表
-- ============================================
DROP TABLE IF EXISTS `lost_items`;
CREATE TABLE `lost_items` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT 'ID',
  `title` varchar(100) NOT NULL COMMENT '标题',
  `description` text COMMENT '描述',
  `type` varchar(10) NOT NULL COMMENT '类型:丢失/捡到',
  `location` varchar(100) DEFAULT NULL COMMENT '地点',
  `contact` varchar(100) DEFAULT NULL COMMENT '联系方式',
  `publisher_id` int NOT NULL COMMENT '发布者ID',
  `publisher_name` varchar(50) DEFAULT NULL COMMENT '发布者姓名',
  `helper_id` int DEFAULT NULL COMMENT '帮助者ID',
  `helper_name` varchar(50) DEFAULT NULL COMMENT '帮助者姓名',
  `status` varchar(20) DEFAULT '寻找中' COMMENT '状态:寻找中/待认领/申请完成/已解决',
  `views` int DEFAULT '0' COMMENT '浏览次数',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_publisher_id` (`publisher_id`),
  KEY `idx_type` (`type`),
  CONSTRAINT `lost_items_ibfk_1` FOREIGN KEY (`publisher_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='失物招领表';

-- 失物数据
INSERT INTO `lost_items` (`id`, `title`, `description`, `type`, `location`, `contact`, `publisher_id`, `publisher_name`, `helper_id`, `helper_name`, `status`, `views`, `create_time`) VALUES
(1, '捡到学生卡', '在图书馆二楼自习区捡到学生卡，姓名：赵六，学号2024005，计算机学院', '捡到', '图书馆二楼', '图书馆前台', 5, '小明', NULL, NULL, '待认领', 56, '2026-05-06 08:40:25'),
(2, '丢失钥匙', '在操场丢失钥匙一串，有蓝色小熊挂件和U盘，捡到请联系', '丢失', '操场', '电话：13812340002', 2, '李四', NULL, NULL, '寻找中', 89, '2026-05-06 08:40:25'),
(3, '捡到笔记本', '在教三101捡到黑色笔记本，内有高数笔记，失主请描述特征', '捡到', '教三101', '交到教三值班室', 7, '小刚', NULL, NULL, '待认领', 34, '2026-05-06 08:40:25'),
(4, '丢失钱包', '在二食堂丢失棕色钱包一个，内有身份证和银行卡', '丢失', '二食堂', '联系QQ：12345678', 3, '王五', NULL, NULL, '申请完成', 67, '2026-05-06 08:40:25'),
(5, '捡到充电宝', '在7号教学楼捡到白色充电宝一个', '捡到', '7号教学楼203', '联系微信：zhangsan123', 1, '张三', NULL, NULL, '待认领', 28, '2026-05-06 08:40:25');

-- ============================================
-- 4. 二手交易表
-- ============================================
DROP TABLE IF EXISTS `secondhand_items`;
CREATE TABLE `secondhand_items` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '商品ID',
  `title` varchar(100) NOT NULL COMMENT '标题',
  `description` text COMMENT '描述',
  `price` decimal(10,2) NOT NULL COMMENT '价格',
  `category` varchar(20) DEFAULT '其他' COMMENT '分类',
  `item_condition` varchar(20) DEFAULT NULL COMMENT '成色',
  `location` varchar(100) DEFAULT NULL COMMENT '地点',
  `seller_id` int NOT NULL COMMENT '卖家ID',
  `seller_name` varchar(50) DEFAULT NULL COMMENT '卖家姓名',
  `buyer_id` int DEFAULT NULL COMMENT '买家ID',
  `buyer_name` varchar(50) DEFAULT NULL COMMENT '买家姓名',
  `status` varchar(20) DEFAULT '在售' COMMENT '状态:在售/申请购买/已售出',
  `views` int DEFAULT '0' COMMENT '浏览次数',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '发布时间',
  PRIMARY KEY (`id`),
  KEY `idx_seller_id` (`seller_id`),
  KEY `idx_status` (`status`),
  CONSTRAINT `secondhand_items_ibfk_1` FOREIGN KEY (`seller_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='二手交易表';

-- 二手数据
INSERT INTO `secondhand_items` (`id`, `title`, `description`, `price`, `category`, `item_condition`, `location`, `seller_id`, `seller_name`, `buyer_id`, `buyer_name`, `status`, `views`, `create_time`) VALUES
(1, '出售高数上册教材', '全新高数上册，第六版，带习题答案', 35.00, '教材', '全新', '6号楼', 1, '张三', NULL, NULL, '在售', 23, '2026-05-06 08:40:25'),
(2, '自行车出售', '山地车，九成新，骑了半年，考研结束出', 200.00, '交通工具', '九成新', '12号楼', 2, '李四', NULL, NULL, '申请购买', 67, '2026-05-06 08:40:25'),
(3, '英语四级真题', '全新未拆封，含光盘和答案解析', 25.00, '教材', '全新', '3号楼', 3, '王五', NULL, NULL, '在售', 34, '2026-05-06 08:40:25'),
(4, '台灯出售', 'LED护眼台灯，用了两个月，九成新', 40.00, '生活用品', '九成新', '7号楼', 4, '赵六', NULL, NULL, '在售', 45, '2026-05-06 08:40:25'),
(5, '鼠标键盘套装', '罗技键鼠套装，使用一年，功能正常', 80.00, '电子产品', '七成新', '9号楼', 5, '小明', NULL, NULL, '在售', 29, '2026-05-06 08:40:25'),
(6, '考研数学资料', '张宇全套考研数学资料，几乎全新', 60.00, '教材', '九五成新', '图书馆', 6, '小红', NULL, NULL, '在售', 52, '2026-05-06 08:40:25');

-- ============================================
-- 5. 学习小组表
-- ============================================
DROP TABLE IF EXISTS `study_groups`;
CREATE TABLE `study_groups` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '小组ID',
  `name` varchar(100) NOT NULL COMMENT '小组名称',
  `description` text COMMENT '小组描述',
  `category` varchar(20) DEFAULT '其他' COMMENT '分类',
  `location` varchar(100) DEFAULT NULL COMMENT '活动地点',
  `max_members` int DEFAULT '10' COMMENT '最大人数',
  `current_members` int DEFAULT '1' COMMENT '当前人数',
  `creator_id` int NOT NULL COMMENT '创建者ID',
  `creator_name` varchar(50) DEFAULT NULL COMMENT '创建者姓名',
  `members` text COMMENT '成员列表(JSON数组)',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_creator_id` (`creator_id`),
  CONSTRAINT `study_groups_ibfk_1` FOREIGN KEY (`creator_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='学习小组表';

-- 学习小组数据
INSERT INTO `study_groups` (`id`, `name`, `description`, `category`, `location`, `max_members`, `current_members`, `creator_id`, `creator_name`, `members`, `create_time`) VALUES
(1, '考研数学冲刺小组', '每天一起刷题、讨论难题，互相监督学习进度，目标冲刺140+', '考研', '图书馆自习室', 8, 3, 1, '张三', '["张三","李四","王五"]', '2026-05-06 08:40:25'),
(2, '英语四级备考群', '一起背单词、练习听力、模拟考试，每周组织一次模拟测试', '英语', '线上+线下', 10, 4, 2, '李四', '["李四","赵六","小明","小红"]', '2026-05-06 08:40:25'),
(3, 'Java学习小组', '从零开始学Java，一起做项目，互相答疑', '编程', '计信学院实验室', 6, 2, 3, '王五', '["王五","小刚"]', '2026-05-06 08:40:25'),
(4, '高数互助小组', '高数学习困难？一起讨论解题思路，分享学习方法', '高数', '教学楼A座', 8, 1, 4, '赵六', '["赵六"]', '2026-05-06 08:40:25');

-- ============================================
-- 6. 学习小组申请表
-- ============================================
DROP TABLE IF EXISTS `study_applications`;
CREATE TABLE `study_applications` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '申请ID',
  `group_id` int NOT NULL COMMENT '小组ID',
  `user_id` int NOT NULL COMMENT '申请人ID',
  `user_name` varchar(50) NOT NULL COMMENT '申请人姓名',
  `user_student_id` varchar(20) NOT NULL COMMENT '申请人学号',
  `status` varchar(20) DEFAULT 'pending' COMMENT '状态:pending/approved/rejected',
  `apply_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '申请时间',
  PRIMARY KEY (`id`),
  KEY `idx_group_id` (`group_id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_group_user` (`group_id`, `user_id`),
  KEY `idx_status` (`status`),
  CONSTRAINT `study_applications_ibfk_1` FOREIGN KEY (`group_id`) REFERENCES `study_groups` (`id`) ON DELETE CASCADE,
  CONSTRAINT `study_applications_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='学习小组申请表';

-- （初始无申请数据）

-- ============================================
-- 7. 评论表
-- ============================================
DROP TABLE IF EXISTS `comments`;
CREATE TABLE `comments` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '评论ID',
  `task_id` int DEFAULT NULL COMMENT '任务ID',
  `lost_id` int DEFAULT NULL COMMENT '失物ID',
  `secondhand_id` int DEFAULT NULL COMMENT '二手ID',
  `user_id` int NOT NULL COMMENT '评论用户ID',
  `user_name` varchar(50) DEFAULT NULL COMMENT '评论用户姓名',
  `content` text NOT NULL COMMENT '评论内容',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '评论时间',
  PRIMARY KEY (`id`),
  KEY `idx_task_id` (`task_id`),
  KEY `idx_lost_id` (`lost_id`),
  KEY `idx_secondhand_id` (`secondhand_id`),
  KEY `idx_user_id` (`user_id`),
  CONSTRAINT `comments_ibfk_1` FOREIGN KEY (`task_id`) REFERENCES `tasks` (`id`) ON DELETE CASCADE,
  CONSTRAINT `comments_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='评论表';

-- 评论数据
INSERT INTO `comments` (`id`, `task_id`, `lost_id`, `secondhand_id`, `user_id`, `user_name`, `content`, `create_time`) VALUES
(1, 1, NULL, NULL, 2, '李四', '我可以帮你带，加我微信', '2026-05-06 08:40:25'),
(2, 1, NULL, NULL, 3, '王五', '我也在二食堂，可以一起', '2026-05-06 08:40:25'),
(3, 2, NULL, NULL, 5, '小明', '我可以帮你取快递，几点？', '2026-05-06 08:40:25'),
(4, 3, NULL, NULL, 1, '张三', '我有笔记，怎么联系你？', '2026-05-06 08:40:25'),
(5, 4, NULL, NULL, 7, '小刚', '我可以帮忙搬，什么时间？', '2026-05-06 08:40:25');

-- ============================================
-- 数据统计
-- ============================================
SELECT '数据库导入完成！' AS message;
SELECT 
  (SELECT COUNT(*) FROM users) AS '用户数',
  (SELECT COUNT(*) FROM tasks) AS '任务数',
  (SELECT COUNT(*) FROM lost_items) AS '失物数',
  (SELECT COUNT(*) FROM secondhand_items) AS '二手数',
  (SELECT COUNT(*) FROM study_groups) AS '小组数',
  (SELECT COUNT(*) FROM comments) AS '评论数';