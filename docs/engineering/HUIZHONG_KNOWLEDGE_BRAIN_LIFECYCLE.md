# 惠众知识库思考大脑生命周期

## 范围

负责人为本会话 `/root`，分支 `codex/huizong-knowledge-brain-thinking-20261105`。仅修改知识库专属 `knowledge-brain-scene` 客户端插件、定向回归和本文档。子代理只读审查 DSH 标记、布局和连接日志，发布脚本只在独立 output 目录准备；不并行编辑产品文件。

用户要求真实 DeepSeek Harness 思考期间以大脑替换思考文字；正文开始后向上缩小，正文结束后用 1 秒动画消散。无思考流的直接回答不展示大脑；换会话清理旧动画。

## 2026-12-13 真实流式复核与停靠修复

此前 `8def1ea6` 已发布单一 brain bundle，SHA256 为 `97f9bf144e7992cc7b75f2e11dd2960f81d314df9ba693c8ad0cab5315b91347`。真实管理员登录复核发现发送回滚源于过期 session：`remote.mux` 返回 401；正常重新登录后恢复，未改认证代码或服务。

真实数学问答捕捉到 thinking → answering → settling → idle。结束淡出约 1001ms，但长回答自动滚动把位于思考行的小大脑移到屏幕外，无法看到消散。修复在 `.wSkVaW_body` 使用独立 flex 占位，回答/消散时固定停靠在聊天视口顶部；原思考行不保留重复空间。最大高度 112px，矮屏最多占可用高度三分之一。正文滚动区域位于其下，输入框保持原生位置。思考重开、结束、换会话及销毁均清理停靠。

定向 phase、progress、enterprise-tree、isolation 回归、插件构建和语法检查通过。内部布局夹具在 390×844、414×896、768×1024、1440×900 验证无横向溢出，大脑底部不超过正文滚动区起点，结束后 dock/slot 清除。夹具不是用户交付页面，不代替真实流式验收。

发布仅允许原子替换实际挂载 `knowledge-harness/client-plugins/knowledge-brain-scene/lib/client.js`；持 `.huizong-deploy.lock`，完整备份当前 release 和 knowledge-harness，只重建 knowledge-web。其他文件、配置、镜像、挂载及容器身份须校验不变；失败恢复旧 bundle 并重建同一服务。数据库、知识文件、官网、认证、普通/闪念 Harness 和其他企业不在发布范围。

## 发布与真实流式验收结果

停靠修复提交 `3786711db87ac4b0dae2602693dfd959346a6386` 已部署，实际 bundle SHA256 为 `0c401d1db50253d6f1595c6b936cde74917b86dfb83e4e2a8cc6d0b3a77a7eb6`。仅 knowledge-web 容器从 `48c23f257bf2` 更换为 `41ee1331014c`。完整回退目录为 `/opt/huizong-eiscore/backups/releases/pre-brain-docking-20261213T010144Z-3786711d`，含 release、knowledge-harness 和 verification.json。其他容器身份、受保护配置、非目标知识文件及完整 Web release 哈希未变；匿名知识库入口仍为 401。

管理员真实模型对话已完成验收。大脑思考区约 680×360，正文阶段稳定为 224×112、top=130；正文滚动区从 242 开始，长回答持续滚动不再把大脑移出屏幕，输入框正常。普通动画偏好下记录到 opacity 从 1 逐步降低至 0，CSS 淡出时长 1s；状态采样在 1067ms 后回到 idle（受浏览器调度影响）。完成后 dock=false、slot=0，正文与输入框仍可见。测试暂时覆盖了浏览器的减少动态效果偏好，验收后已恢复默认，并清理全部临时诊断。遵循系统减少动态效果偏好时不播放过渡。

测试只发送通用数学问题，没有调用知识工具或操作业务数据。真实知识检索链路既有的 capability 错误未纳入本次修复，因此本次是界面生命周期验收，不代表知识检索功能验收。子代理只读复核最终 diff，未发现新的发布阻断项。Git 任务分支是否推送与远端 bundle 是否部署分别记录。
