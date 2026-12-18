# kineta — 静态作品集站点

一个纯静态、无构建步骤的单页作品集，可直接部署到 GitHub Pages。

## 本地运行

```bash
python -m http.server 8123 --bind 127.0.0.1
# 打开 http://127.0.0.1:8123/index.html
```

## 部署到 GitHub Pages

仓库根目录就是站点根目录（`index.html` 在根）。

1. 把这个目录推到目标仓库的 `main` 分支。
2. 在仓库 **Settings → Pages → Build and deployment** 中：
   - Source 选 **GitHub Actions**。
3. `.github/workflows/deploy.yml` 会在每次 push 到 `main`/`master` 后自动部署。
   - 也可以到 **Actions → Deploy to GitHub Pages → Run workflow** 手动触发。

根目录的 `.nojekyll` 用于跳过 Jekyll 处理，避免以 `_` 开头的文件被忽略。

部署完成后网址形如：`https://<用户名>.github.io/<仓库名>/`

## 日常更新

```bash
git add .
git commit -m "描述改动"
git push
```

推送后 GitHub Actions 自动重新部署，约 1–2 分钟生效。

## 文件说明

| 路径 | 作用 |
|---|---|
| `index.html` | 页面结构（首屏环形、第二屏跑马灯、详情页、灯箱） |
| `css/style.css` | 全部样式（含夜间模式、聚光灯、流光） |
| `js/main.js` | 交互引擎；首屏卡片文案在顶部 `SHOTS` 数组 |
| `assets/img/` | 简历卡片图、图标、作品截图 |
| `assets/img/gallery/` | 跑马灯图片与视频封面 |
| `assets/video/` | 3 个 mp4 作品视频 |
| `assets/audio/bgm.mp3` | 背景音乐 |
| `works/zhichuan_outfit_v11.html` | 知穿作品原型（自包含单文件） |

## 注意事项

- 简历中的手机号与邮箱已做脱敏显示（如需要恢复，编辑 `js/main.js` 顶部 `SHOTS[0]` 的联系方式行）。
- `works/zhichuan_outfit_v11.html` 约 40MB，内嵌 base64 图片；GitHub Pages 单文件上限为 100MB，仍在范围内。
- 页面不依赖任何后端服务；所有图片、视频、字体、音频均为本地相对路径。
