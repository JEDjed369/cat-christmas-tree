# 猫咪电子圣诞树

一棵由 148 只猫咪堆成的 3D 圣诞树，单个 HTML 文件，离线可开。

打开自动播放开场，随后在圣诞树、炸开、爱心、拼字之间轮流变换；默认拼出的文字是「圣诞快乐」。也可以自己拼字、画画、点开一份写着巧玲祝福的小礼物，和猫咪互动。

在线体验：https://jedjed369.github.io/cat-christmas-tree/

## 玩法

| 圣诞树 | 爱心 | 拼字 | 画画 |
| --- | --- | --- | --- |
| ![圣诞树](preview-tree.jpg) | ![爱心](preview-heart.jpg) | ![拼字](preview-text.jpg) | ![画画](preview-draw.jpg) |

- **拼字**：右下角「拼字」，输入最多 8 个字，猫咪排成这几个字
- **画画**：右下角「画画」，在屏幕上画一笔，猫咪沿笔画排好
- **祝福**：右下角「祝福」，点开「一份小礼物」，正文和落款「巧玲」逐字出现；点卡片可跳过或收起
- **鼠标晃过**：附近的猫咪被拨开，移开后弹回
- **点猫咪**：被点中的猫咪蹦一下，叮一声
- **点星星**：放烟花，一串铃声
- **背景音乐**：点一下屏幕就开始放《Jingle Bells》（浏览器要求先点一下才能出声），全部用 WebAudio 现场合成，不带音频文件
- **底部工具栏**：切换造型、换颜色、开关自动轮播、开关音乐

## 本地运行

直接双击 `index.html` 即可，不需要网络。

修改源码后重新打包：

```bash
npm install
npm run build
# src/ + assets/ -> index.html
npm test
# Playwright 冒烟 + 交互测试（需要本机 Chrome，可用 CHROME_PATH 指定）
```

## 结构

- `src/main.js`：three.js 场景、变形、开场与轮播、互动
- `src/shell.html`：页面外壳与工具栏
- `src/audio.js`：WebAudio 合成背景音乐和音效
- `assets/`：猫咪透明贴图（`n_front` / `n_front2` / `n_back`）
- `build.py`：把源码和贴图内联成单个 `index.html`
- `tests/`：Playwright 测试

## 来源与许可

- 3D 页面代码基于 Tully-L 的开源项目 [naiwa-christmas-tree](https://github.com/Tully-L/naiwa-christmas-tree)（MIT）改造。
- 原项目的奶蛙贴图已全部替换为本仓库的猫咪透明图；本仓库不包含原角色素材。
- 代码部分仍按 MIT 许可发布，详见 `LICENSE`。

---

圣诞快乐。
