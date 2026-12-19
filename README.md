# TimeCapsule · 时间锁加密信件

把预测提前封存。等指定轮次的 drand 信标发布，读者可直接在浏览器中验证信标、解密阅读。

[新手指南](docs/guide.md) · [中文演示视频](docs/demo.mp4) · [讲解字幕](docs/demo.zh.srt) · [路演 PPT](docs/TimeCapsule.pptx)

![时间锁加密信件的本地操作界面](docs/preview.png)

## 本地运行

准备 [Node.js](https://nodejs.org/) 22 以上版本与 [Foundry 的 Anvil](https://getfoundry.sh/anvil/overview/)，确保终端里能执行 `anvil --version`。本项目在 Node 24 和 Anvil 1.3.5 上验证过。进入本仓库后运行

```sh
npm ci
npm start
```

打开 [本地应用](http://127.0.0.1:4312)。服务自动构建页面并启动独立的本地 EVM，首次启动会部署合约，无需配置 RPC、钱包插件、私钥或其他仓库。按 Ctrl+C 停止。首次安装依赖需要网络。

### 第一次体验

填写公开标题和测试正文，选 15 秒后、drand 时间锁。切换账户，在倒计时结束后点击解密。没有网络时请在创建前选本机托管演示。

**使用范围**　drand 解密需要浏览器访问 api.drand.sh。信标延迟时请稍后重试。本机托管模式的管理员可以提前访问密钥。到期后正文对所有人可读。

### 架构

- 前端位于 `web/`，由 React 和 esbuild 构建。右上角三个测试账户可以自由切换。详情页的刷新按钮可读取另一个窗口提交的最新结果。
- 后端位于 `server/`，只监听本机，使用 viem 调用独立 Anvil 实例。发起交易后等待回执，按顺序处理请求。链状态默认保存在 `.local/`，已排除出 Git。
- 合约源码位于 `contracts/`，编译产物随仓库一起提交。web/seal.js 通过 tlock-js 固定 Quicknet 元数据。合约校验开启时间与轮次是否对应，并保存密文。离线模式改用 Libsodium 密封盒，服务器在约定时间后交出解密材料。

后端接受同源 JSON 请求。下面的只读请求返回账户、余额、合约地址和最新列表。较大的整数用字符串传输，避免 JavaScript 丢失精度。

```sh
curl http://127.0.0.1:4312/api -H 'Content-Type: application/json' \
  -d '{"actor":0,"action":"state","args":[]}'
```

业务动作包括 `issue / seal / release`，参数顺序可查阅 [服务实现](server/project.mjs)。演示账户由本机服务代发交易，账户编号不代表身份验证。切换账户不会隔离浏览器存储。复制的页面链接仅在运行该项目的本机有效。

## 测试与重新编译

```sh
npm test
```

测试使用临时数据目录和新启动的本地链。若需修改合约，请在独立 Python 环境中安装编译器，或将环境变量 `VYPER` 指向已有的 0.4.3 可执行文件。

```sh
python3 -m venv .venv
. .venv/bin/activate
python -m pip install vyper==0.4.3
npm run compile
node scripts/compile.mjs --check
npm test
```

修改合约后应使用新数据目录部署。可以用 `DATA_DIR=.local/session-2 PORT=4412 npm start` 启动独立演示，原数据不会被覆盖。端口改变后浏览器本地存储也会变化，需事先保留密钥或报价凭证。不要让两个服务共用一个数据目录。

本仓库是未审计的黑客松原型，只面向本机测试资产。请勿暴露服务端口、存入真实资金或写入敏感内容。合约演示不需要连接任何公共链。

[技术参考](https://docs.drand.love/docs/timelock-encryption/) · [Vyper 文档](https://docs.vyperlang.org/en/stable/)
