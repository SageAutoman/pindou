# 拼豆图纸生成器

纯前端拼豆图纸生成器。导入图片后，浏览器本地完成像素化、拼豆色号匹配、颜色用量统计和本地导出。

## 功能

- 本地图片导入。
- 自动缩小过大的工作图。
- Perler 风格内置色卡匹配。
- 按目标豆子宽高生成图纸。
- 颜色用量统计。
- 导出 `.pindou`、CSV 和 PNG 总览。
- IndexedDB 本地保存最近生成的项目。

## 开发

```bash
npm install
npm run dev
```

## 验证

```bash
npm test
npm run build
```

## 当前非目标

WebDAV、S3、Git 同步、专业 PDF 分页、完整图纸编辑器和 Web Worker 离线导出会在后续计划中实现。
