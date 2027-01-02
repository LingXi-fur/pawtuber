<div align="center">

<img src="./public/favicon.svg" width="84" height="84" alt="PawTuber Logo" />

# 🐾 PawTuber · 毛爪桌宠与兽设互动直播挂件工坊

**免费 · 开源 · 100% 浏览器本地运行的 Furry 矢量捏脸 Bongo 桌宠 & OBS 透明底 PNGTuber 直播挂件生成器**

[![Live App](https://img.shields.io/badge/🌐_在线即开即玩-lingxi--fur.github.io%2Fpawtuber-f59e0b?style=for-the-badge)](https://lingxi-fur.github.io/pawtuber/)
[![GitHub Release](https://img.shields.io/github/v/release/LingXi-fur/pawtuber?style=for-the-badge&color=059669)](https://github.com/LingXi-fur/pawtuber/releases)
[![Unit Tests](https://img.shields.io/badge/Tests-Vitest-10b981?style=for-the-badge&logo=vitest&logoColor=white)](#%E6%9C%AC%E5%9C%B0%E5%BC%80%E5%8F%91)
[![License: MIT](https://img.shields.io/badge/License-MIT-2563eb?style=for-the-badge)](./LICENSE)

[简体中文](./README.md) · [English](./README_EN.md) · [💬 晒毛与交流区 Discussions](https://github.com/LingXi-fur/pawtuber/discussions) · [💡 许愿新物种 / 反馈 Bug](https://github.com/LingXi-fur/pawtuber/issues/new/choose)

</div>

---

## v1.2 嘴型与贴纸

- 八个物种各有嘴型，点「随物种」恢复默认。也能自选弯弯笑、吐舌、露牙、圆嘴、嘟嘴，再用试说话查看动态。分享链接和 OBS 浏览器源会保留嘴型。
- 用当前设置的快照导出六张表情。打包时眨眼、打字、说话都不会干扰导出。只有点打包时才下载 ZIP 模块。
- 后台自动关闭麦克风，回到前台可重新开启。减少动态效果时关闭自动眨眼和跟随鼠标。
- 可以从[兽设联动页](https://lingxi-fur.github.io/studio/)带着毛色、眼睛和嘴型进入舞台。自传 PNG 只在当前页面使用，分享链接仅包含矢量设定。

## ✨ 为什么好玩又实用？

想在 **OBS / B站直播 / Twitch / Discord 语音 / 录屏教程** 里放一只会跟着你说话张嘴、敲键盘拍爪爪、眼神追着鼠标跑的专属毛毛吗？不用会 Live2D、不用下载几十兆软件，打开网页 30 秒搞定！

- 🦊 **零美术门槛 · 8 物种矢量兽设捏脸器**：内置 **狐狸 / 狼 / 柴犬 / 猫猫 / 兔兔 / 龙龙 / 雪豹 / 小熊猫** 8 种可动耳型与龙角，自由调整主毛色、腹毛、耳内/肉垫、**异瞳左右眼色**、配饰（围巾 / 电竞耳机 / 墨镜 / 蝴蝶结 / 铃铛项圈）与 8 套一键预设 + 随机骰子。
- ⌨️ **5 款互动桌前道具 + 专属拍爪特效与合成音效**：
  - `⌨️ 机械键盘`（码字/写代码直播，敲键冒字母气泡 + 机械轴 thock 音效）
  - `📸 单反相机`（**毛摄专属！** 敲键举起相机触发闪光灯与小照片特效 + 快门音效）
  - `🎨 数位板画笔`（**画师专属！** 右爪持笔实时跟随鼠标轨迹挥动画笔）
  - `🎮 游戏手柄` & `🧋 兽聚奶茶吧唧`
- 💕 **鼻子可以 Boop！** 点击毛毛鼻子会立刻脸红害羞 + 冒出 `💕 Boop!` 爱心 + 可爱吱吱声。
- 🎙️ **本地麦克风声控开口**：通过浏览器 Web Audio API 实时检测麦克风声浪，说话自动张嘴并带 Q 弹节奏，**所有音频仅本地分析，绝不上传服务器**。
- 🖼️ **支持自传 PNGTuber 贴图模式**：已有自己画师约的兽设图？直接拖入 2~4 张本地透明底 PNG（闭嘴 / 张嘴 / 眨眼 / 激动），秒变声控直播 PNGTuber！
- 🎬 **OBS 浏览器源一键直连**：一键复制**纯透明底 OBS 浏览器源链接**（你的捏脸参数自动编码进 URL Hash，免登录免数据库），也支持绿幕 (`#00FF00`) / 蓝幕 (`#0000FF`) 色度抠像。
- 📦 **一键导出透明底表情包贴纸**：支持导出当前表情 `1024×1024` 透明底 PNG，或一键打包**全套 6 表情贴纸包 ZIP**（可直接发 QQ / 微信 / Telegram）！

---

## ⌨️ 互动快捷键

| 操作 | 效果 |
| :--- | :--- |
| 任意字母/空格键 | 左右毛爪交替拍击桌面/键盘/举起相机 |
| 鼠标移动 | 瞳孔与头部自然追随光标（画板模式同步控笔） |
| 点击毛毛鼻子 | 触发 **Boop!** 害羞脸红 + 爱心特效 |
| 数字键 `1` ~ `6` | 秒切 6 种表情（元气 / 星星眼 / 害羞 / 震惊 / 得意 / 困困） |
| `Esc` | 退出 OBS 纯净挂件模式 |

---

## 🛠️ 本地开发

```bash
git clone https://github.com/LingXi-fur/pawtuber.git
cd pawtuber
npm install
npm run dev    # 本地启动
npm test       # 运行单元测试
npm run build  # 类型检查与生产构建
```

---

## 💬 反馈问题、许愿新物种 & 姊妹项目

- 💡 **想加新物种耳朵（鲨鱼 / 鹿 / 垂耳兔 / 鸟兽）、新配饰或新桌前道具？** [点此许愿 →](https://github.com/LingXi-fur/pawtuber/issues/new?template=feature_request.md)
- 🐛 **遇到 Bug 或 OBS 兼容问题？** [点此反馈 →](https://github.com/LingXi-fur/pawtuber/issues/new?template=bug_report.md)
- 💬 **晒出你捏的毛爪桌宠链接！** [前往 Discussions 交流区 →](https://github.com/LingXi-fur/pawtuber/discussions)
- 🐾 **更多工具**：[**LingXi Furry 开源总站 (11 个本地工具)**](https://lingxi-fur.github.io/) · [**兽设联动页 (一份配色四种玩法)**](https://lingxi-fur.github.io/studio/) · [**FurKit 毛毛工具箱**](https://github.com/LingXi-fur/furkit)

## 📄 开源协议

基于 [MIT License](./LICENSE) 开源，欢迎点个免费的 **⭐ Star** 支持！
