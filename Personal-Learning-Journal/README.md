# Personal Learning Journal

交互式学习档案，区分练习完成、已讨论、学习中、待巩固和计划。不估算学习时长或掌握百分比。

- 双击 `index.html` 离线打开，支持搜索、主题/状态筛选、日期选择、证据展开、深色模式和 JSON 导出。GitHub 文件浏览页展示源码；本仓库未启用 Pages，下载 HTML 后打开即可。
- [精简汇总](SUMMARY.md) / [JSON 快照](data/journal.json) / [完整维护提示词](AUTOMATION-PROMPT.md)
- 权威数据是 `data/days/YYYY-MM-DD.json`，`data/meta.json` 保存覆盖范围与来源边界；生成文件不作为手工编辑入口。
- `python scripts/build.py` 重建 HTML、快照与汇总，`python scripts/build.py --check` 校验一致性，`python scripts/test_data.py` 验证幂等及冲突。
- `python scripts/merge_day.py data/days/YYYY-MM-DD.json incoming.json` 合并增量；同 id 不同内容会拒绝覆盖。若是有证据的更正，应人工核对，保留新旧来源后修改原条目再重建。
- 单个日期文件内 id 不含日期，算法轮次 id 为 `leetcode-题号-attempt-次数`，全局不重复。同轮改错不增次数。
- 对跨日补录使用事实发生日；原记录只记日期就不补时分。无资料日期不代表没学习。

## 来源与当前限制

初次导入覆盖 2026-11-21 至 2026-12-04，其中仓库带日期算法记录 10 条、本地已读取聊天中的其他记录 7 条。没有日期的历史完成项不强行分配到此窗口。JSON 证据中仓库链接固定到原始提交；Codex 聊天链接只有在对应本机/账号中才可访问，摘录为脱敏摘要，不发布原聊天全文。

算法笔记与本地聊天显示有回溯参数自增问题的复测经历；该问题不等于整个回溯专题尚未学习。Linux 学习进度以用户确认的“信号部分”为准，数电题目讲解不算独立检测通过。

用户已提供原每日复盘提示词，完整保留在 AUTOMATION-PROMPT.md 开头。当前会话没有云端 Automations 读取/更新工具，尚未更新云端任务，名称、时间与状态待原任务界面核实。本地同名旧任务处于暂停状态，未改动，未创建新任务。

## 每日提交规则

先生成完整中文聊天报告及独立 HTML 报告，再读写仓库。合并按日增量，重建并验证生成文件，以最新根树与 HEAD 创建一个提交，使用 expected_sha 防止并发覆盖。冲突重新读取合并，最多 3 次；不 force。超时先回读，未变化不提交。提交后按 SHA 回读确认，并报告真实提交链接。详见维护提示词。
