# 放学后 · 布袋不落地

手会自动摆动绳子，把布袋送到下一只脚前。跟着亮起的按钮踢袋，连续踢起的次数就是成绩。最高纪录保存在当前浏览器。

[在线体验《放学后 · 布袋不落地》](https://jdb156158.github.io/KickingSandbag/)

[![轻松接力版实机动图，展示自动牵绳和左右脚接力](docs/preview.gif)](https://jdb156158.github.io/KickingSandbag/)

## 操作

- 开局点亮起的「左脚」，踢出第一脚。
- 布袋开始下落时，下一只脚的按钮会亮起。点一下，脚会在布袋接近时踢出。左右脚轮流亮起。
- 点早或点错时可以再点。布袋落地前还没点对，才会结束。

## 本地运行

在项目目录启动静态服务器，再打开 [本地试玩](http://127.0.0.1:4201/)。

```sh
python3 -m http.server 4201 --bind 127.0.0.1
```

参考了 [エプロン袋リフティング](https://game-portal-czl.pages.dev/play/apron-bag-lifting) 的牵绳和踢袋玩法。Three.js 使用 [MIT 许可](vendor/THREE-LICENSE.txt)。

女仆装使用内置 ImageGen 制作。素材包括 [带蕾丝袖口的捏绳小手](assets/maid-hand-v3.webp)、[玛丽珍鞋和白色袜子](assets/maid-shoe.webp) 和 [黑裙与白围裙的下摆](assets/maid-apron.webp)。手部使用小圆掌、短手指、自然短甲和贴近手掌的蕾丝袖口。界面使用奶白、豆沙粉和深色底，搭配蕾丝边、缝线和缎带细节。
