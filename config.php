<?php
/**
 * config.php —— 数据库与运行配置
 * 换电脑演示时只需要改这个文件，不要改 api.php。
 *
 * XAMPP 默认：主机 127.0.0.1，端口 3306，用户 root，密码为空
 * 如果本机 MySQL 用的是 3307 端口，改下面的 db_port 即可；
 * api.php 里也做了兼容：连不上会自动再试另一个常用端口。
 */
return [
    'db_host' => '127.0.0.1',
    'db_port' => 3306,
    'db_user' => 'root',
    'db_pass' => '',
    'db_name' => 'campus_help',
];
