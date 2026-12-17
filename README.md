# ORBIT

一款横屏、离线优先的扑克策略助手。支持 2–4 人 21 点和四人多轮变体「巫数乱斗」。界面使用可交互的 SVG 牌面，手机、平板和桌面共享同一套规则与渲染代码。

[下载最新正式版](https://github.com/HooooolyShift/ORBIT/releases/latest) · [操作与构建说明](Orbit/README.md)

![巫数乱斗与附术牌](docs/enchant.png)

| 平台 | 下载与运行 |
| --- | --- |
| Android 64 位 | [ORBIT.apk](https://github.com/HooooolyShift/ORBIT/releases/latest/download/ORBIT.apk) 支持 arm64-v8a 与 x86_64 |
| PC | 用浏览器打开 [ORBIT.html](https://github.com/HooooolyShift/ORBIT/releases/latest/download/ORBIT.html) |
| iOS 与其他浏览器 | [ORBIT-PWA.zip](https://github.com/HooooolyShift/ORBIT/releases/latest/download/ORBIT-PWA.zip) 解压部署到 HTTPS，首次加载后可离线使用 |

## 同步与分析

- 横拖底部牌扇选点数，轻点抬起的牌展开花色，用箭头指向目标牌区。支持正常开局和残局补录。
- 同步自己的牌库与祝福，记录桌上已公布的牌和结果，按实际排名自动结算血量。分析包含可解释的抽牌建议和 16 组预计算组合。
- 商店分为祝福、卡牌包、牌库改动三类。拖入实战商品，录入候选，比较推荐，再确认实际选择。
- 每局日志保存在本机，可多选打包为一份 ZIP。开局设置中可手动检查 GitHub 更新。

![商店货架](docs/shop.png)

策略建议基于已知信息与近似模型。部分随机效果需要手动校正。斗地主与德州扑克目前提供界面预览。

本项目为独立工具，与游戏开发商或发行商无隶属关系。
