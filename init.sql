-- ----------------------------------------------------------------------------
-- Supabase Init SQL - Fluid Transit Navigator
-- 用法：您可以直接将其粘贴至 Supabase 的 "SQL Editor" 中点 "Run" 运行。
-- ----------------------------------------------------------------------------

-- ==============================================
-- 1. 创建表结构
-- ==============================================

-- 附近的公交站点
CREATE TABLE IF NOT EXISTS bus_stops (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    distance TEXT NOT NULL,
    location TEXT NOT NULL,
    next_bus TEXT NOT NULL,
    routes TEXT NOT NULL -- 为了简单存储为逗号分隔字符串，例如 "204,284,617"
);

-- 路线/站点状态追踪
CREATE TABLE IF NOT EXISTS route_steps (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    time TEXT NOT NULL,
    status TEXT NOT NULL,
    is_current BOOLEAN DEFAULT FALSE,
    is_destination BOOLEAN DEFAULT FALSE,
    type TEXT NOT NULL
);

-- 推荐路线
CREATE TABLE IF NOT EXISTS suggested_routes (
    id TEXT PRIMARY KEY,
    duration INTEGER NOT NULL,
    start_time TEXT NOT NULL,
    end_time TEXT NOT NULL,
    tag TEXT
);

-- 推荐路线的具体每一小段 (如：步行、公交)
CREATE TABLE IF NOT EXISTS route_segments (
    id TEXT PRIMARY KEY,
    suggested_route_id TEXT REFERENCES suggested_routes(id) ON DELETE CASCADE,
    type TEXT NOT NULL,
    value TEXT NOT NULL,
    duration TEXT NOT NULL
);

-- ==============================================
-- 2. 插入初始化测试数据 (Mock Data)
-- ==============================================

-- 清理旧数据（可选，防止重复运行主键冲突）
TRUNCATE TABLE route_segments CASCADE;
TRUNCATE TABLE suggested_routes CASCADE;
TRUNCATE TABLE route_steps CASCADE;
TRUNCATE TABLE bus_stops CASCADE;

-- 插入：bus_stops
INSERT INTO bus_stops (id, name, distance, location, next_bus, routes) VALUES
('1', 'Bus Stop A', '300m away', 'Main Street', '4 min', '204,284,617'),
('2', 'North Square', '550m away', 'Station Road', '12 min', '101,N44');

-- 插入：route_steps
INSERT INTO route_steps (id, name, time, status, type, is_current, is_destination) VALUES
('s1', 'Donghu Station', '14:02', 'Departed 8 mins ago', 'stop', false, false),
('b1', 'H湖 Station', 'Arriving Now', 'Real-time tracking active', 'bus', true, false),
('s2', 'Neihu Sports Center', '14:14', '3 stops away', 'stop', false, false),
('s3', 'Gangqian Station', '14:18', 'Estimated', 'stop', false, false),
('s4', 'Xihu Station', '14:23', 'Moderate traffic predicted', 'stop', false, false),
('s5', 'Taipei Station', '14:45', 'Final Stop • Terminal', 'stop', false, true);

-- 插入：suggested_routes
INSERT INTO suggested_routes (id, duration, start_time, end_time, tag) VALUES
('r1', 25, '10:15 AM', '10:40 AM', 'FASTEST'),
('r2', 32, '10:12 AM', '10:44 AM', NULL),
('r3', 38, '10:20 AM', '10:58 AM', 'LEAST WALKING');

-- 插入：route_segments 
-- 这里为了 ID 唯一，采用简易前缀 `seg_` + 数字，也可使用 UUID
INSERT INTO route_segments (id, suggested_route_id, type, value, duration) VALUES
('seg_1', 'r1', 'walk', '4m', '4m'),
('seg_2', 'r1', 'bus', 'Line 42', '15m'),
('seg_3', 'r1', 'walk', '2m', '2m'),

('seg_4', 'r2', 'walk', '8m', '8m'),
('seg_5', 'r2', 'bus', 'Route X', '20m'),

('seg_6', 'r3', 'bus', 'Express 10', '35m'),
('seg_7', 'r3', 'walk', '1m', '1m');

-- ----------------------------------------------------------------------------
-- 初始化完毕！
-- ----------------------------------------------------------------------------
