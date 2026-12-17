+++
title = "kingbase sys_rman 备份及恢复"
date = 2026-12-17T14:46:00+08:00
slug = "kingbase-sys-rman"
description = "sys_rman 是 KingbaseES 的物理备份还原工具：四种备份类型的取舍、备份与还原的完整步骤，以及常用命令速查。"
categories = ["database"]
tags = ["Kingbase", "数据库", "备份恢复"]
draft = false
+++

sys_rman 是 KingbaseES 数据库的核心物理备份还原工具，通过拷贝物理文件并结合 WAL 日志归档实现高效备份与恢复，支持全量、差异、增量和块增量等多种备份类型，适用于单机及集群环境。

## 一、sys_rman 备份原理

### 物理备份机制

- **核心原理**：直接拷贝数据库实例的物理文件（数据文件、控制文件、WAL 日志等）形成备份集，结合归档日志实现数据库还原。
- **PITR 支持**：支持时间点恢复（Point-in-Time Recovery），可恢复至任意历史时间点，提供更优的 RPO 与 RTO。
- **优势**：直接操作物理文件，备份还原效率远高于逻辑备份方式，特别适合大数据量场景和核心业务数据库。

### 备份类型

- **全量备份**：对所有数据文件做完整拷贝，产生的备份集可独立构成还原基础。
- **差异备份**：依赖上一次全量备份，仅备份自上次全量以来发生变化的数据文件。
- **增量备份**（文件粒度）：依赖上一次全量及中间的变化备份，针对上一个备份中有变化的数据文件进行备份。
- **块增量备份**（块粒度）：依赖上一次全量及中间的变化备份，仅备份发生变化的数据块，需要开启 ktrack 插件。

层级关系是层层依赖的：全量是地基，差异只认上一次全量，增量只认上一个备份，块增量把粒度从文件缩到数据块。恢复时要把这条链上的备份集凑齐，缺一环就回不去。

## 二、备份步骤

### 前置准备

1. **开启归档模式**：确保 `kingbase.conf` 中配置 `archive_mode = on`（或 `always`），并设置 `archive_command`。

   ```ini
   archive_mode = on
   archive_command = 'cp %p /backup/archive/%f'
   ```

2. **重启数据库**：执行 `sys_ctl -D data restart` 使配置生效。
3. **准备配置文件**：复制 `$KINGBASE_HOME/share/sys_backup.conf` 到 `$KINGBASE_HOME/bin` 目录并按环境修改。

### 初始化配置

- **执行初始化**：在 REPO 节点上运行 `sys_backup.sh init`。
- **关键检查**：初始化过程会检查数据库实例的未归档 WAL 数量、配置 REPO 节点的运行时配置文件等。
- **自动启用归档**：初始化后由 sys_rman 统一管理归档日志和备份集，无需人工干预。

### 手动备份流程

一次基础备份的执行顺序：

1. 调用 `sys_start_backup()` 开始备份，做创建基础备份的准备工作：
   - 判断 WAL 归档是否已开启
   - 强制进入全页写模式
   - 创建检查点
   - 查看当前 WAL 日志文件及 LSN
2. 执行系统层面的文件拷贝，实际备份数据文件。
3. 调用 `sys_stop_backup()` 结束备份，并执行 WAL 日志文件归档。

### 自动备份配置

- **启动定时任务**：执行 `sys_backup.sh start` 开启自动定时备份。
- **配置备份周期**：在 `sys_backup.conf` 中设置 `crond_full_days`、`crond_diff_days`、`crond_incr_days` 等参数。
- **停止 / 暂停任务**：使用 `sys_backup.sh stop` 或 `sys_backup.sh pause`。

## 三、恢复步骤

### 还原（Restore）

1. **停止实例**：先停止目标数据库实例。

   ```bash
   sys_ctl -D /数据目录 stop
   ```

2. **执行还原命令**：将备份集还原到 data 目录。
3. **关键点**：还原操作只能在数据库节点上进行，且需确保 kingbase 进程已停止。

### 恢复（Recovery）

1. **启动实例**：还原后启动数据库。

   ```bash
   sys_ctl start -D /数据目录
   ```

2. **应用归档日志**：数据库启动后自动应用归档 WAL 日志，恢复到一致性状态。
3. **验证恢复**：检查数据完整性，确认恢复成功。

### 恢复后处理

- **清除临时参数**：及时手动清除 `kingbase.auto.conf` 文件中还原过程写入的相关参数。
- **重新配置集群**：若为集群环境，还原后的节点将成为新主节点，需重做备库。
- **执行全量备份**：恢复成功后，建议立即做一次全量物理备份。

## 四、常用命令

下面的命令都以 `--config=/backup/rman/sys_rman.conf --stanza=kingbase` 为前提，实际环境按自己的路径和 stanza 名替换。

### 备份命令

```bash
# 全量备份
sys_rman --config=/backup/rman/sys_rman.conf --stanza=kingbase --archive-copy --type=full backup

# 差异备份
sys_rman --config=/backup/rman/sys_rman.conf --stanza=kingbase --archive-copy --type=diff backup

# 增量备份（文件粒度）
sys_rman --config=/backup/rman/sys_rman.conf --stanza=kingbase --archive-copy --type=incr backup

# 块增量备份（块粒度，需开启 ktrack）
sys_rman --config=/backup/rman/sys_rman.conf --stanza=kingbase --archive-copy --type=page backup
```

### 备份管理

```bash
# 查看备份集
sys_rman --config=/backup/rman/sys_rman.conf --stanza=kingbase info

# 验证备份
sys_rman --config=/backup/rman/sys_rman.conf --stanza=kingbase validate

# 清除过期备份
sys_rman --config=/backup/rman/sys_rman.conf --stanza=kingbase expire
```

### 恢复命令

```bash
# 基于最新备份还原
sys_rman --config=/backup/rman/sys_rman.conf --stanza=kingbase restore

# 指定备份集还原
sys_rman --config=/backup/rman/sys_rman.conf --stanza=kingbase --set='20200519-031336F' restore

# 指定时间点还原（PITR）
sys_rman --config=/backup/rman/sys_rman.conf --stanza=kingbase --type=time --target='2020-05-07 16:28:17' restore

# 指定事务 ID 还原
sys_rman --config=/backup/rman/sys_rman.conf --stanza=kingbase --type=xid --target='445566' --set='20210611-011416F_20210611-023050I' restore
```

### 恢复后处理

```bash
# 启动实例
sys_ctl start -D /数据目录

# 验证恢复的数据
ksql -Usystem -d数据库名
```

三个还原入口记住区别就够了：不带参数取最新备份，`--set` 指定某个备份集，`--type=time` 按时间点、`--type=xid` 按事务 ID 走 PITR。PITR 的前提是归档日志完整，所以 `archive_command` 配好之后先跑一次 `validate`，比事后翻日志省事。
