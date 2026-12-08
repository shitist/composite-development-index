# tools

开发期自检脚本，不参与线上运行。

| 脚本 | 作用 |
|---|---|
| `node tools/smoke.mjs` | 冒烟测试：用真实快照装配数据、渲染四个视图，并核对数值与审计快照一致（35 项）。失败时退出码为 1。 |
| `node serve.mjs` | 本地预览服务，默认 `http://127.0.0.1:4173`（可传参：`node serve.mjs <目录> <端口>`）。 |
| `node tools/runtime-check.mjs <port>` | 真实浏览器里的行为检查：下拉框置顶、键盘选择、语言切换、动效接线、打包字体是否生效、控制台是否干净。 |
| `node tools/layout-probe.mjs <port> <url> <width> [mobile]` | 通过 DevTools 协议检查横向溢出元素，并收集控制台报错与警告。 |
| `node tools/shot.mjs <port> <url> <width> <out.png> <mobile\|desktop> [maxHeight] [y] [js]` | 带设备模拟的整页截图；页面没渲染出来时会直接失败，不会存空白图。 |
| `python tools/build-fonts.py [字体源目录]` | 重新生成中文字体子集（思源黑体 / 思源宋体）。需要 `fonttools` 与 `brotli`；默认从 `C:\Windows\Fonts` 读取源文件。 |
| `node tools/dump-names.mjs` | 列出全部中文国名，供字体子集脚本收集用字。 |

后两个脚本需要一个带调试端口的无头浏览器，例如：

```powershell
Start-Process "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" `
  -ArgumentList '--headless=new','--disable-gpu','--no-first-run',"--user-data-dir=$env:TEMP\edge-probe",'--remote-debugging-port=9333','about:blank'
```

`package.json` 里的 `npm run smoke` 等价于 `node tools/smoke.mjs`。
