# 惠众知识库思考大脑生命周期

## 范围

负责人为本会话 `/root`，分支 `codex/huizong-knowledge-brain-thinking-20261105`。仅修改知识库专属 `knowledge-brain-scene` 客户端插件、定向回归和本文档。子代理只读审查 DSH 标记、布局和连接日志，发布脚本只在独立 output 目录准备；不并行编辑产品文件。

用户要求真实 DeepSeek Harness 思考期间以大脑替换思考文字；正文开始后向上缩小，正文结束后用 1 秒动画消散。无思考流的直接回答不展示大脑；换会话清理旧动画。

## 2026-12-13 真实流式复核与停靠修复

此前 `8def1ea6` 已发布单一 brain bundle，SHA256 为 `97f9bf144e7992cc7b75f2e11dd2960f81d314df9ba693c8ad0cab5315b91347`。真实管理员登录复核发现发送回滚源于过期 session：`remote.mux` 返回 401；正常重新登录后恢复，未改认证代码或服务。

真实数学问答捕捉到 thinking → answering → settling → idle。结束淡出约 1001ms，但长回答自动滚动把位于思考行的小大脑移到屏幕外，无法看到消散。修复在 `.wSkVaW_body` 使用独立 flex 占位，回答/消散时固定停靠在聊天视口顶部；原思考行不保留重复空间。最大高度 112px，矮屏最多占可用高度三分之一。正文滚动区域位于其下，输入框保持原生位置。思考重开、结束、换会话及销毁均清理停靠。

定向 phase、progress、enterprise-tree、isolation 回归、插件构建和语法检查通过。内部布局夹具在 390×844、414×896、768×1024、1440×900 验证无横向溢出，大脑底部不超过正文滚动区起点，结束后 dock/slot 清除。夹具不是用户交付页面，不代替真实流式验收。

发布仅允许原子替换实际挂载 `knowledge-harness/client-plugins/knowledge-brain-scene/lib/client.js`；持 `.huizong-deploy.lock`，完整备份当前 release 和 knowledge-harness，只重建 knowledge-web。其他文件、配置、镜像、挂载及容器身份须校验不变；失败恢复旧 bundle 并重建同一服务。数据库、知识文件、官网、认证、普通/闪念 Harness 和其他企业不在发布范围。

停靠修复发布及真实流式复验状态将在完成后追加。Git 任务分支是否推送与远端 bundle 是否部署分别记录。
