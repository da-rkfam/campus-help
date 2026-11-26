<?php
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

// 处理预检请求
if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    http_response_code(200);
    exit();
}

// 用返回值判断错误（PHP 8.1+ 默认会抛异常，这里关掉以保证始终输出 JSON）
mysqli_report(MYSQLI_REPORT_OFF);

// 数据库连接配置集中在 config.php
$cfg = require __DIR__ . '/config.php';
$conn = null;
foreach ([$cfg['db_port'], $cfg['db_port'] == 3306 ? 3307 : 3306] as $port) {
    $c = @new mysqli($cfg['db_host'], $cfg['db_user'], $cfg['db_pass'], $cfg['db_name'], $port);
    if (!$c->connect_errno) { $conn = $c; break; }
}
if (!$conn) {
    echo json_encode(['success' => false, 'message' => '数据库连接失败，请先启动 MySQL 并导入 campus_help.sql']);
    exit;
}
$conn->set_charset("utf8mb4");

// 获取请求类型和方法
$method = $_SERVER['REQUEST_METHOD'];
$action = isset($_GET['action']) ? $_GET['action'] : '';

// ========== 路由处理 ==========
try {
    switch($action) {
        case 'stats':
            getStats($conn);
            break;
        case 'tasks':
            handleTasks($conn, $method, $_GET);
            break;
        case 'lost':
            handleLost($conn, $method, $_GET);
            break;
        case 'secondhand':
            handleSecondhand($conn, $method, $_GET);
            break;
        case 'login':
            if ($method == 'POST') login($conn);
            else echo json_encode(['success' => false, 'message' => '请求方法错误']);
            break;
        case 'register':
            if ($method == 'POST') register($conn);
            else echo json_encode(['success' => false, 'message' => '请求方法错误']);
            break;
        case 'study':
            handleStudy($conn, $method, $_GET);
            break;
        case 'getStudyGroups':
            if ($method == 'GET') getStudyGroups($conn);
            break;
        case 'applyJoinStudy':
            if ($method == 'POST') applyJoinStudy($conn);
            break;
        case 'getApplications':
            if ($method == 'GET') getApplications($conn);
            break;
        case 'auditApplication':
            if ($method == 'POST') auditApplication($conn);
            break;
        case 'leaveStudyGroup':
            if ($method == 'POST') leaveStudyGroup($conn);
            break;
        case 'deleteStudyGroup':
            if ($method == 'POST') deleteStudyGroup($conn);
            break;
        case 'updateProfile':
            if ($method == 'POST') updateProfile($conn);
            else echo json_encode(['success' => false, 'message' => '请求方法错误']);
            break;
        case 'completeTask':
            if ($method == 'POST') completeTask($conn);
            else echo json_encode(['success' => false, 'message' => '请求方法错误']);
            break;
        case 'confirmComplete':
            if ($method == 'POST') confirmComplete($conn);
            else echo json_encode(['success' => false, 'message' => '请求方法错误']);
            break;
        case 'completeLost':
            if ($method == 'POST') completeLost($conn);
            else echo json_encode(['success' => false, 'message' => '请求方法错误']);
            break;
        case 'confirmLostComplete':
            if ($method == 'POST') confirmLostComplete($conn);
            else echo json_encode(['success' => false, 'message' => '请求方法错误']);
            break;
        case 'completeSecondhand':
            if ($method == 'POST') completeSecondhand($conn);
            else echo json_encode(['success' => false, 'message' => '请求方法错误']);
            break;
        case 'confirmSecondhandComplete':
            if ($method == 'POST') confirmSecondhandComplete($conn);
            else echo json_encode(['success' => false, 'message' => '请求方法错误']);
            break;
        default:
            echo json_encode(['success' => false, 'message' => '未知操作']);
    }
} catch (Exception $e) {
    // 异常详情只写日志，前端只看到通用提示
    error_log('[api] ' . $e->getMessage());
    echo json_encode(['success' => false, 'message' => '服务器开小差了，请稍后重试']);
}

$conn->close();

// ========== 统计接口 ==========
function getStats($conn) {
    $taskResult = $conn->query("SELECT COUNT(*) as count FROM tasks WHERE status = '进行中'");
    $taskCount = $taskResult ? $taskResult->fetch_assoc()['count'] : 0;

    $lostResult = $conn->query("SELECT COUNT(*) as count FROM lost_items WHERE status != '已解决'");
    $lostCount = $lostResult ? $lostResult->fetch_assoc()['count'] : 0;

    $secondhandResult = $conn->query("SELECT COUNT(*) as count FROM secondhand_items WHERE status = '在售'");
    $secondhandCount = $secondhandResult ? $secondhandResult->fetch_assoc()['count'] : 0;

    $userResult = $conn->query("SELECT COUNT(*) as count FROM users");
    $userCount = $userResult ? $userResult->fetch_assoc()['count'] : 0;

    echo json_encode([
        'success' => true,
        'stats' => [
            'taskCount' => (int)$taskCount,
            'lostCount' => (int)$lostCount,
            'secondhandCount' => (int)$secondhandCount,
            'userCount' => (int)$userCount
        ]
    ]);
}

// ========== 任务处理 ==========
function handleTasks($conn, $method, $params) {
    if ($method == 'GET') {
        $id = isset($params['id']) ? (int)$params['id'] : null;
        if ($id) getTaskById($conn, $id);
        else getAllTasks($conn);
    } elseif ($method == 'POST') {
        createTask($conn);
    } elseif ($method == 'PUT') {
        $id = isset($params['id']) ? (int)$params['id'] : null;
        if ($id) updateTaskStatus($conn, $id);
        else echo json_encode(['success' => false, 'message' => '缺少任务ID']);
    } else {
        echo json_encode(['success' => false, 'message' => '不支持的请求方法']);
    }
}

function getAllTasks($conn) {
    $result = $conn->query("SELECT * FROM tasks ORDER BY create_time DESC");
    $tasks = [];
    if ($result) {
        while($row = $result->fetch_assoc()) {
            $tasks[] = $row;
        }
    }
    echo json_encode(['success' => true, 'tasks' => $tasks]);
}

function getTaskById($conn, $id) {
    $conn->query("UPDATE tasks SET views = views + 1 WHERE id = $id");
    $result = $conn->query("SELECT * FROM tasks WHERE id = $id");
    if ($result && $row = $result->fetch_assoc()) {
        echo json_encode(['success' => true, 'task' => $row]);
    } else {
        echo json_encode(['success' => false, 'message' => '任务不存在']);
    }
}

function createTask($conn) {
    $data = json_decode(file_get_contents('php://input'), true);
    if (!$data) {
        echo json_encode(['success' => false, 'message' => '无效的请求数据']);
        return;
    }

    $title = $conn->real_escape_string($data['title'] ?? '');
    $description = $conn->real_escape_string($data['description'] ?? '');
    $category = $conn->real_escape_string($data['category'] ?? '其他');
    $location = $conn->real_escape_string($data['location'] ?? '');
    $reward = $conn->real_escape_string($data['reward'] ?? '面议');
    $publisher_id = isset($data['publisherId']) ? (int)$data['publisherId'] : 0;
    $publisher_name = $conn->real_escape_string($data['publisherName'] ?? '');

    if (!$title || !$description) {
        echo json_encode(['success' => false, 'message' => '标题和描述不能为空']);
        return;
    }

    $sql = "INSERT INTO tasks (title, description, category, location, reward, publisher_id, publisher_name, status)
            VALUES ('$title', '$description', '$category', '$location', '$reward', $publisher_id, '$publisher_name', '进行中')";

    if ($conn->query($sql)) {
        $id = $conn->insert_id;
        $result = $conn->query("SELECT * FROM tasks WHERE id = $id");
        $task = $result->fetch_assoc();
        echo json_encode(['success' => true, 'message' => '发布成功', 'task' => $task]);
    } else {
        echo json_encode(['success' => false, 'message' => db_error('发布失败，请稍后重试', $conn)]);
    }
}

function updateTaskStatus($conn, $id) {
    $data = json_decode(file_get_contents('php://input'), true);
    $status = $conn->real_escape_string($data['status'] ?? '已完成');
    $helper_id = isset($data['helper_id']) ? (int)$data['helper_id'] : 0;
    $helper_name = $conn->real_escape_string($data['helper_name'] ?? '');

    if ($status == '申请完成') {
        $sql = "UPDATE tasks SET status = '申请完成', helper_id = $helper_id, helper_name = '$helper_name' WHERE id = $id";
    } else if ($status == '已完成') {
        $sql = "UPDATE tasks SET status = '已完成' WHERE id = $id";
    } else {
        $sql = "UPDATE tasks SET status = '$status' WHERE id = $id";
    }

    if ($conn->query($sql)) {
        $result = $conn->query("SELECT * FROM tasks WHERE id = $id");
        $task = $result->fetch_assoc();
        echo json_encode(['success' => true, 'message' => '状态更新成功', 'task' => $task]);
    } else {
        echo json_encode(['success' => false, 'message' => db_error('更新失败，请稍后重试', $conn)]);
    }
}

function completeTask($conn) {
    $data = json_decode(file_get_contents('php://input'), true);
    $task_id = isset($data['task_id']) ? (int)$data['task_id'] : 0;
    $helper_id = isset($data['helper_id']) ? (int)$data['helper_id'] : 0;
    $helper_name = $conn->real_escape_string($data['helper_name'] ?? '');

    // 只有“进行中”的任务才能被接单，防止重复接单把状态和接单人改乱
    $sql = "UPDATE tasks SET status = '申请完成', helper_id = $helper_id, helper_name = '$helper_name'
            WHERE id = $task_id AND status = '进行中'";

    if ($conn->query($sql)) {
        if ($conn->affected_rows === 0) {
            echo json_encode(['success' => false, 'message' => '该任务已被接单或状态已变化']);
            return;
        }
        echo json_encode(['success' => true, 'message' => '已申请完成任务，等待发布者确认']);
    } else {
        echo json_encode(['success' => false, 'message' => db_error('申请失败，请稍后重试', $conn)]);
    }
}

function confirmComplete($conn) {
    $data = json_decode(file_get_contents('php://input'), true);
    $task_id = isset($data['task_id']) ? (int)$data['task_id'] : 0;
    $accept = isset($data['accept']) ? (bool)$data['accept'] : false;

    if ($accept) {
        $sql = "UPDATE tasks SET status = '已完成' WHERE id = $task_id";
        $message = '已确认完成任务！';
    } else {
        $sql = "UPDATE tasks SET status = '进行中', helper_id = NULL, helper_name = NULL WHERE id = $task_id";
        $message = '已拒绝完成申请';
    }
    
    if ($conn->query($sql)) {
        $result = $conn->query("SELECT * FROM tasks WHERE id = $task_id");
        $task = $result->fetch_assoc();
        echo json_encode(['success' => true, 'message' => $message, 'task' => $task]);
    } else {
        echo json_encode(['success' => false, 'message' => db_error('操作失败，请稍后重试', $conn)]);
    }
}

// ========== 失物招领处理 ==========
function handleLost($conn, $method, $params) {
    if ($method == 'GET') {
        $id = isset($params['id']) ? (int)$params['id'] : null;
        if ($id) getLostById($conn, $id);
        else getAllLost($conn);
    } elseif ($method == 'POST') {
        createLost($conn);
    } else {
        echo json_encode(['success' => false, 'message' => '不支持的请求方法']);
    }
}

function getAllLost($conn) {
    $result = $conn->query("SELECT * FROM lost_items ORDER BY create_time DESC");
    $items = [];
    if ($result) {
        while($row = $result->fetch_assoc()) {
            $items[] = $row;
        }
    }
    echo json_encode(['success' => true, 'lostItems' => $items]);
}

function getLostById($conn, $id) {
    $conn->query("UPDATE lost_items SET views = views + 1 WHERE id = $id");
    $result = $conn->query("SELECT * FROM lost_items WHERE id = $id");
    if ($result && $row = $result->fetch_assoc()) {
        echo json_encode(['success' => true, 'lostItem' => $row]);
    } else {
        echo json_encode(['success' => false, 'message' => '信息不存在']);
    }
}

function createLost($conn) {
    $data = json_decode(file_get_contents('php://input'), true);
    $title = $conn->real_escape_string($data['title'] ?? '');
    $description = $conn->real_escape_string($data['description'] ?? '');
    $type = $conn->real_escape_string($data['type'] ?? '丢失');
    $location = $conn->real_escape_string($data['location'] ?? '');
    $contact = $conn->real_escape_string($data['contact'] ?? '');
    $publisher_id = isset($data['publisherId']) ? (int)$data['publisherId'] : 0;
    $publisher_name = $conn->real_escape_string($data['publisherName'] ?? '');
    $status = $type == '丢失' ? '寻找中' : '待认领';

    $sql = "INSERT INTO lost_items (title, description, type, location, contact, publisher_id, publisher_name, status)
            VALUES ('$title', '$description', '$type', '$location', '$contact', $publisher_id, '$publisher_name', '$status')";

    if ($conn->query($sql)) {
        $id = $conn->insert_id;
        $result = $conn->query("SELECT * FROM lost_items WHERE id = $id");
        $item = $result->fetch_assoc();
        echo json_encode(['success' => true, 'message' => '发布成功', 'lostItem' => $item]);
    } else {
        echo json_encode(['success' => false, 'message' => db_error('发布失败，请稍后重试', $conn)]);
    }
}

function completeLost($conn) {
    $data = json_decode(file_get_contents('php://input'), true);
    $lost_id = isset($data['lost_id']) ? (int)$data['lost_id'] : 0;
    $helper_id = isset($data['helper_id']) ? (int)$data['helper_id'] : 0;
    $helper_name = $conn->real_escape_string($data['helper_name'] ?? '');

    $sql = "UPDATE lost_items SET status = '申请完成', helper_id = $helper_id, helper_name = '$helper_name' WHERE id = $lost_id";
    
    if ($conn->query($sql)) {
        echo json_encode(['success' => true, 'message' => '已申请解决，等待发布者确认']);
    } else {
        echo json_encode(['success' => false, 'message' => db_error('申请失败，请稍后重试', $conn)]);
    }
}

function confirmLostComplete($conn) {
    $data = json_decode(file_get_contents('php://input'), true);
    $lost_id = isset($data['lost_id']) ? (int)$data['lost_id'] : 0;
    $accept = isset($data['accept']) ? (bool)$data['accept'] : false;

    if ($accept) {
        $sql = "UPDATE lost_items SET status = '已解决' WHERE id = $lost_id";
        $message = '已确认解决！';
    } else {
        $sql = "UPDATE lost_items SET status = '寻找中', helper_id = NULL, helper_name = NULL WHERE id = $lost_id";
        $message = '已拒绝申请';
    }
    
    if ($conn->query($sql)) {
        $result = $conn->query("SELECT * FROM lost_items WHERE id = $lost_id");
        $item = $result->fetch_assoc();
        echo json_encode(['success' => true, 'message' => $message, 'lostItem' => $item]);
    } else {
        echo json_encode(['success' => false, 'message' => db_error('操作失败，请稍后重试', $conn)]);
    }
}

// ========== 二手交易处理 ==========
function handleSecondhand($conn, $method, $params) {
    if ($method == 'GET') {
        $id = isset($params['id']) ? (int)$params['id'] : null;
        if ($id) getSecondhandById($conn, $id);
        else getAllSecondhand($conn);
    } elseif ($method == 'POST') {
        createSecondhand($conn);
    } else {
        echo json_encode(['success' => false, 'message' => '不支持的请求方法']);
    }
}

function getAllSecondhand($conn) {
    $result = $conn->query("SELECT * FROM secondhand_items ORDER BY create_time DESC");
    $items = [];
    if ($result) {
        while($row = $result->fetch_assoc()) {
            $items[] = $row;
        }
    }
    echo json_encode(['success' => true, 'secondhandItems' => $items]);
}

function getSecondhandById($conn, $id) {
    $conn->query("UPDATE secondhand_items SET views = views + 1 WHERE id = $id");
    $result = $conn->query("SELECT * FROM secondhand_items WHERE id = $id");
    if ($result && $row = $result->fetch_assoc()) {
        echo json_encode(['success' => true, 'secondhandItem' => $row]);
    } else {
        echo json_encode(['success' => false, 'message' => '物品不存在']);
    }
}

function createSecondhand($conn) {
    $data = json_decode(file_get_contents('php://input'), true);
    $title = $conn->real_escape_string($data['title'] ?? '');
    $description = $conn->real_escape_string($data['description'] ?? '');
    $price = isset($data['price']) ? (float)$data['price'] : 0;
    $category = $conn->real_escape_string($data['category'] ?? '其他');
    $condition = $conn->real_escape_string($data['condition'] ?? '');
    $location = $conn->real_escape_string($data['location'] ?? '');
    $seller_id = isset($data['sellerId']) ? (int)$data['sellerId'] : 0;
    $seller_name = $conn->real_escape_string($data['sellerName'] ?? '');

    $sql = "INSERT INTO secondhand_items (title, description, price, category, item_condition, location, seller_id, seller_name, status)
            VALUES ('$title', '$description', $price, '$category', '$condition', '$location', $seller_id, '$seller_name', '在售')";

    if ($conn->query($sql)) {
        $id = $conn->insert_id;
        $result = $conn->query("SELECT * FROM secondhand_items WHERE id = $id");
        $item = $result->fetch_assoc();
        echo json_encode(['success' => true, 'message' => '发布成功', 'secondhandItem' => $item]);
    } else {
        echo json_encode(['success' => false, 'message' => db_error('发布失败，请稍后重试', $conn)]);
    }
}

function completeSecondhand($conn) {
    $data = json_decode(file_get_contents('php://input'), true);
    $item_id = isset($data['item_id']) ? (int)$data['item_id'] : 0;
    $buyer_id = isset($data['buyer_id']) ? (int)$data['buyer_id'] : 0;
    $buyer_name = $conn->real_escape_string($data['buyer_name'] ?? '');

    $sql = "UPDATE secondhand_items SET status = '申请购买', buyer_id = $buyer_id, buyer_name = '$buyer_name' WHERE id = $item_id";
    
    if ($conn->query($sql)) {
        echo json_encode(['success' => true, 'message' => '已申请购买，等待卖家确认']);
    } else {
        echo json_encode(['success' => false, 'message' => db_error('申请失败，请稍后重试', $conn)]);
    }
}

function confirmSecondhandComplete($conn) {
    $data = json_decode(file_get_contents('php://input'), true);
    $item_id = isset($data['item_id']) ? (int)$data['item_id'] : 0;
    $accept = isset($data['accept']) ? (bool)$data['accept'] : false;

    if ($accept) {
        $sql = "UPDATE secondhand_items SET status = '已售出' WHERE id = $item_id";
        $message = '已确认交易完成！';
    } else {
        $sql = "UPDATE secondhand_items SET status = '在售', buyer_id = NULL, buyer_name = NULL WHERE id = $item_id";
        $message = '已拒绝购买申请';
    }
    
    if ($conn->query($sql)) {
        $result = $conn->query("SELECT * FROM secondhand_items WHERE id = $item_id");
        $item = $result->fetch_assoc();
        echo json_encode(['success' => true, 'message' => $message, 'secondhandItem' => $item]);
    } else {
        echo json_encode(['success' => false, 'message' => db_error('操作失败，请稍后重试', $conn)]);
    }
}

// ========== 学习小组基础接口 ==========
function handleStudy($conn, $method, $params) {
    if ($method == 'GET') {
        $result = $conn->query("SELECT * FROM study_groups ORDER BY create_time DESC");
        $groups = [];
        if ($result) {
            while($row = $result->fetch_assoc()) {
                if ($row['members'] == null || $row['members'] == '') {
                    $row['members'] = '[]';
                }
                $groups[] = $row;
            }
        }
        echo json_encode(['success' => true, 'studyGroups' => $groups]);
    } elseif ($method == 'POST') {
        $data = json_decode(file_get_contents('php://input'), true);
        $name = $conn->real_escape_string($data['name'] ?? '');
        $description = $conn->real_escape_string($data['description'] ?? '');
        $category = $conn->real_escape_string($data['category'] ?? '其他');
        $location = $conn->real_escape_string($data['location'] ?? '');
        $max_members = isset($data['maxMembers']) ? (int)$data['maxMembers'] : 10;
        $creator_id = isset($data['creatorId']) ? (int)$data['creatorId'] : 0;
        $creator_name = $conn->real_escape_string($data['creatorName'] ?? '');
        
        $members = json_encode([$creator_name]);

        $sql = "INSERT INTO study_groups (name, description, category, location, max_members, creator_id, creator_name, members)
                VALUES ('$name', '$description', '$category', '$location', $max_members, $creator_id, '$creator_name', '$members')";

        if ($conn->query($sql)) {
            echo json_encode(['success' => true, 'message' => '创建成功']);
        } else {
            echo json_encode(['success' => false, 'message' => db_error('创建失败，请稍后重试', $conn)]);
        }
    } else {
        echo json_encode(['success' => false, 'message' => '不支持的请求方法']);
    }
}

// ========== 学习小组专用接口 ==========

function getStudyGroups($conn) {
    $result = $conn->query("SELECT * FROM study_groups ORDER BY create_time DESC");
    $groups = [];
    if ($result) {
        while($row = $result->fetch_assoc()) {
            if ($row['members'] == null || $row['members'] == '') {
                $row['members'] = '[]';
            }
            $groups[] = $row;
        }
    }
    echo json_encode(['success' => true, 'studyGroups' => $groups]);
}

function applyJoinStudy($conn) {
    $data = json_decode(file_get_contents('php://input'), true);
    
    $group_id = isset($data['group_id']) ? (int)$data['group_id'] : 0;
    $user_id = isset($data['user_id']) ? (int)$data['user_id'] : 0;
    $user_name = $conn->real_escape_string($data['user_name'] ?? '');
    $user_student_id = $conn->real_escape_string($data['user_student_id'] ?? '');
    
    // 检查是否已申请
    $check = $conn->query("SELECT * FROM study_applications WHERE group_id = $group_id AND user_id = $user_id AND status = 'pending'");
    if ($check && $check->num_rows > 0) {
        echo json_encode(['success' => false, 'message' => '已申请过，请等待审核']);
        return;
    }
    
    // 检查是否已是成员
    $groupResult = $conn->query("SELECT members, current_members, max_members FROM study_groups WHERE id = $group_id");
    if ($groupResult && $row = $groupResult->fetch_assoc()) {
        $members = json_decode($row['members'], true) ?: [];
        if (in_array($user_name, $members)) {
            echo json_encode(['success' => false, 'message' => '您已是小组成员']);
            return;
        }
    }
    
    $sql = "INSERT INTO study_applications (group_id, user_id, user_name, user_student_id, status) 
            VALUES ($group_id, $user_id, '$user_name', '$user_student_id', 'pending')";
    
    if ($conn->query($sql)) {
        echo json_encode(['success' => true, 'message' => '申请已提交，等待组长审核']);
    } else {
        echo json_encode(['success' => false, 'message' => db_error('申请失败，请稍后重试', $conn)]);
    }
}

function getApplications($conn) {
    $group_id = isset($_GET['group_id']) ? (int)$_GET['group_id'] : 0;
    $result = $conn->query("SELECT * FROM study_applications WHERE group_id = $group_id AND status = 'pending' ORDER BY apply_time DESC");
    $applications = [];
    if ($result) {
        while($row = $result->fetch_assoc()) {
            $applications[] = $row;
        }
    }
    echo json_encode(['success' => true, 'applications' => $applications]);
}

function auditApplication($conn) {
    $data = json_decode(file_get_contents('php://input'), true);
    
    $application_id = isset($data['application_id']) ? (int)$data['application_id'] : 0;
    $status = $conn->real_escape_string($data['status'] ?? '');
    
    // 获取申请信息
    $appResult = $conn->query("SELECT * FROM study_applications WHERE id = $application_id");
    if ($appResult && $row = $appResult->fetch_assoc()) {
        $group_id = $row['group_id'];
        $user_name = $row['user_name'];
        
        if ($status == 'approved') {
            // 添加到成员列表
            $groupResult = $conn->query("SELECT members, current_members, max_members FROM study_groups WHERE id = $group_id");
            if ($groupResult && $group = $groupResult->fetch_assoc()) {
                $members = json_decode($group['members'], true) ?: [];
                if (!in_array($user_name, $members) && $group['current_members'] < $group['max_members']) {
                    $members[] = $user_name;
                    $newMembers = json_encode($members);
                    $newCount = count($members);
                    $conn->query("UPDATE study_groups SET members = '$newMembers', current_members = $newCount WHERE id = $group_id");
                }
            }
        }
        
        // 更新申请状态
        $conn->query("UPDATE study_applications SET status = '$status' WHERE id = $application_id");
        echo json_encode(['success' => true, 'message' => $status == 'approved' ? '已同意加入' : '已拒绝申请']);
    } else {
        echo json_encode(['success' => false, 'message' => '申请不存在']);
    }
}

function leaveStudyGroup($conn) {
    $data = json_decode(file_get_contents('php://input'), true);
    
    $group_id = isset($data['group_id']) ? (int)$data['group_id'] : 0;
    $user_name = $conn->real_escape_string($data['user_name'] ?? '');
    
    $result = $conn->query("SELECT members FROM study_groups WHERE id = $group_id");
    if ($result && $row = $result->fetch_assoc()) {
        $members = json_decode($row['members'], true) ?: [];
        if (($key = array_search($user_name, $members)) !== false) {
            unset($members[$key]);
            $members = array_values($members);
            $newMembers = json_encode($members);
            $newCount = count($members);
            $conn->query("UPDATE study_groups SET members = '$newMembers', current_members = $newCount WHERE id = $group_id");
            echo json_encode(['success' => true, 'message' => '已退出小组']);
        } else {
            echo json_encode(['success' => false, 'message' => '您不是小组成员']);
        }
    } else {
        echo json_encode(['success' => false, 'message' => '小组不存在']);
    }
}

function deleteStudyGroup($conn) {
    $data = json_decode(file_get_contents('php://input'), true);
    
    $group_id = isset($data['group_id']) ? (int)$data['group_id'] : 0;
    $creator_id = isset($data['creator_id']) ? (int)$data['creator_id'] : 0;
    
    $conn->query("DELETE FROM study_applications WHERE group_id = $group_id");
    $conn->query("DELETE FROM study_groups WHERE id = $group_id AND creator_id = $creator_id");
    
    echo json_encode(['success' => true, 'message' => '小组已解散']);
}

// ========== 用户资料更新 ==========
function updateProfile($conn) {
    $data = json_decode(file_get_contents('php://input'), true);
    $user_id = isset($data['userId']) ? (int)$data['userId'] : 0;
    $name = $conn->real_escape_string($data['name'] ?? '');
    $phone = $conn->real_escape_string($data['phone'] ?? '');
    $email = $conn->real_escape_string($data['email'] ?? '');

    $sql = "UPDATE users SET name = '$name', phone = '$phone', email = '$email' WHERE id = $user_id";
    
    if ($conn->query($sql)) {
        echo json_encode(['success' => true, 'message' => '更新成功']);
    } else {
        echo json_encode(['success' => false, 'message' => db_error('更新失败，请稍后重试', $conn)]);
    }
}

// ========== 用户认证接口 ==========
function login($conn) {
    $data = json_decode(file_get_contents('php://input'), true);
    $username = $conn->real_escape_string($data['username'] ?? '');
    $password = $conn->real_escape_string($data['password'] ?? '');

    $result = $conn->query("SELECT id, username, name, student_id, phone, email FROM users WHERE username = '$username' AND password = '$password'");

    if ($result && $row = $result->fetch_assoc()) {
        echo json_encode(['success' => true, 'message' => '登录成功', 'user' => $row]);
    } else {
        echo json_encode(['success' => false, 'message' => '用户名或密码错误']);
    }
}

function register($conn) {
    $data = json_decode(file_get_contents('php://input'), true);
    $username = $conn->real_escape_string($data['username'] ?? '');
    $password = $conn->real_escape_string($data['password'] ?? '');
    $name = $conn->real_escape_string($data['name'] ?? '');
    $student_id = $conn->real_escape_string($data['studentId'] ?? '');
    $phone = $conn->real_escape_string($data['phone'] ?? '');
    $email = $conn->real_escape_string($data['email'] ?? '');

    $check = $conn->query("SELECT id FROM users WHERE username = '$username'");
    if ($check && $check->num_rows > 0) {
        echo json_encode(['success' => false, 'message' => '用户名已存在']);
        return;
    }

    // 学号有唯一约束，提前查一次，避免把数据库原始报错抛给用户
    $checkSid = $conn->query("SELECT id FROM users WHERE student_id = '$student_id'");
    if ($checkSid && $checkSid->num_rows > 0) {
        echo json_encode(['success' => false, 'message' => '该学号已被注册']);
        return;
    }

    $sql = "INSERT INTO users (username, password, name, student_id, phone, email)
            VALUES ('$username', '$password', '$name', '$student_id', '$phone', '$email')";

    if ($conn->query($sql)) {
        $id = $conn->insert_id;
        $result = $conn->query("SELECT id, username, name, student_id, phone, email FROM users WHERE id = $id");
        $user = $result->fetch_assoc();
        echo json_encode(['success' => true, 'message' => '注册成功', 'user' => $user]);
    } else {
        echo json_encode(['success' => false, 'message' => db_error('注册失败，请检查学号是否已被注册', $conn)]);
    }
}

// 数据库错误统一处理：SQL 详情写日志，前端只看到友好提示
function db_error($message, $conn = null) {
    if ($conn && $conn->error) {
        error_log('[api] ' . $message . ' | ' . $conn->error);
    }
    return $message;
}

?>