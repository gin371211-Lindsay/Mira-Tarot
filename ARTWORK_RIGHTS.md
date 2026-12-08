# Mira 牌面发布核查

核查日期 2026-12-04。范围为实际嵌入公网版本的 78 张牌面及原有程序化牌背。

- 旧版 `build.mjs` 从 `art-test/web` 嵌入 78 张 JPEG。用牌号、花色和序号与 Muse 原始 ZIP 逐张对应，再做统一尺寸 RGB 比对。78 张均匹配，最大平均绝对像素差为 1.207（0–255）。原 ZIP SHA-256 为 `837d6e326bc5875b3a6b253b0c21b50544e870b423ea1041ae5f53500f9240d4`。ZIP 中的 Queen of Swords 与早期 Muse PNG 字节一致。Gemini 的三张试制图只用于早期对照。
- 78 张原 PNG 都有 XMP 和 `caBX` 来源块。78 张网页 JPEG 都保留 XMP 头，但均无 C2PA/JUMBF 容器标记。Muse 补充条款禁止移除、更改或篡改其 AI 标识、数字水印及相关元数据，并将地区性 Meta AI 条款纳入。公开产品介绍提到可分享生成图片，但项目未取得适用于这批衍生文件的完整商业使用及署名依据。Meta 开发者 API 条款不用于证明这批 Muse 网页产物的权限。
- 导出的公开页面改用项目内新绘制的 SVG。图形只由代码中的路径与几何形状构成，题材取自传统塔罗符号，沿用项目已有黑底、玫瑰金线描、双线边框和英文字名。构建不读任何旧 JPEG、样稿、外部素材或字体文件。新代码保留既有程序化牌背，无单独第三方署名条件。旧 ZIP、PNG 和 JPEG 保留在工作区。

证据链接

- [Muse 补充条款](https://muse.ai/terms)
- [Meta AI 服务条款](https://www.facebook.com/legal/ai-terms)
- [Meta 的 Muse Image 公开说明](https://about.fb.com/news/2026/07/introducing-muse-image-meta-ai/)
- [Google 服务条款](https://policies.google.com/terms)（对照试制素材）
