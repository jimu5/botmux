# Antigravity 换号与冷启动验收

适用于使用文件凭据的本地 Botmux 终端与 ACP 话题。先确认目标 Bot 的实际 HOME。桌面钥匙串、远程后端、外部 wrapper 及直接接管的进程可能使用其它认证来源，需要分别核验。

## 维护窗口内切换

1. 暂停新请求和计划唤醒，等在途工作结束。按 Bot 分别运行 `botmux suspend --bot <appId> --dry-run`，核对范围后去掉 `--dry-run`。只处理指定话题时改用 `botmux suspend <session-id>`。`--isolated` 按 `readIsolation=true` 筛选，可能漏掉目标话题，也可能挂起无关 Bot。
2. 再次预览，确认目标会话已无存活 CLI。排队、拒绝或状态未知都需要先处理。确认共用该 HOME 的其它 agy 实例和子进程也已退出。原子替换可能在隔离目录留下独立文件，原地写入可能沿链接改写共享凭据。仅重启 daemon 可能重连旧进程。
3. 在宿主确认目标账号。若原版本只支持旧文件名，以下账号命令用已构建候选目录下的 `bun dist/cli.js` 替换 `botmux`。已托管时用 `botmux agy-accounts list` 核对当前账号和活跃别名，按需执行 `botmux agy-accounts use <别名>`。刚在宿主登录的新账号可用 `botmux agy-accounts save <新别名> --activate` 纳管。若仍选中旧别名，启动前校准或 `sync` 可能恢复旧账号。未托管时可继续使用宿主登录。切换后再次核对 `list`。出现文件冲突提示时，等其它写入者退出并确认当前身份后再重试。不要在群内贴账号信息或凭据。
4. 若同时部署新版本，在已构建且验证通过的目标 checkout 依次执行 `bun run use:here`、`bun run daemon:restart`、`bun run daemon:status`。重启会影响该实例的全部 Bot，确认目标 daemon 在线并已连上飞书。部署失败时停止恢复，在保留的原 checkout 重新认领并重启。单纯换号无需重启 daemon。

## 先验收，再恢复

先选一个旧话题发一条无副作用的消息。确认原会话上下文延续、CLI 显示预期账号并成功回复，再逐批恢复。若仍有登录页、身份不符或限额错误，暂停批量操作，复查实际 HOME、托管活跃账号和旧进程。429 本身不能证明使用了哪个账号。

仅检查链接时，对当前 HOME 下 `~/.gemini/antigravity-cli/botmux-terminal/<session-id>/` 或 `botmux-acp/<session-id>/` 中两个凭据名分别运行 `readlink`，不要输出文件内容。冷启动优先选择共享目录的 `antigravity-oauth-token-unified`。统一登录时两个入口都指向 `../../antigravity-oauth-token-unified`，兼容仍读旧名的客户端。仅有旧凭据时使用 `../../antigravity-oauth-token`，清理话题内旧的 unified 入口。两份共享文件并存时，Botmux 保留另一份共享文件。直接运行的 agy 可能仍读旧名，应在目标话题内确认身份。切回旧版时，先确认宿主仅保留有效的旧版登录。两种共享凭据都缺失时，准备目录不会删除话题内可能仅存的凭据，先恢复宿主登录再唤醒会话。
