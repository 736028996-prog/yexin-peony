# 打官司助手 · 律师的案件证据与策略工作台

用于体验律所案件管理、材料脱敏、证据检索、案件时间线、证据链、质证和庭审策略的可交互前端 Demo。

- [手机端演示](https://736028996-prog.github.io/litigation-workbench/)
- [网页端演示](https://736028996-prog.github.io/litigation-workbench/web.html)
- [个站项目页](https://yexinai.com/projects/)

## 本地运行

```sh
git clone https://github.com/736028996-prog/litigation-workbench.git
cd litigation-workbench
python3 -m http.server 8002 --bind 127.0.0.1
```

浏览器打开 http://127.0.0.1:8002/ ，网页端为 http://127.0.0.1:8002/web.html 。无需安装依赖或配置后端。

## 演示边界

当前是静态交互原型：案件、证据和策略使用示例数据，操作状态在本机浏览器存储，不连接真实律所业务系统或大模型服务。界面中的分析、法规和策略用于演示，不应作为实际办案结论。需要正式使用时，应补充后端、身份鉴权、权限审计、真实文档解析与模型接入。

支持添加到手机主屏幕及首次加载后的离线演示。

## 文件

- `index.html`：手机端演示。
- `web.html`：网页端演示。
- `manifest.json`、`sw.js` 和图标：主屏幕安装及离线缓存。

## 来源与许可

原始代码来自 qiulixiang803-web/litigation-workbench；经授权复制并公开发布为独立仓库，保留原提交历史。本仓库使用 MIT 许可，见 LICENSE。
