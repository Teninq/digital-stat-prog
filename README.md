# Digital Stat Prog (DSP)

<p align="center">
  <img src="assets/nanoclaw-logo.png" alt="Digital Stat Prog" width="400">
</p>

<p align="center">
  专注于临床统计编程的 AI 助手。基于 Claude Agent SDK 构建，运行在隔离的容器中，保护您的数据隐私。
</p>

<p align="center">
  <a href="https://discord.gg/VGWXrf8x"><img src="https://img.shields.io/discord/1470188214710046894?label=Discord&logo=discord&v=2" alt="Discord"></a>
</p>

## 什么是 Digital Stat Prog?

Digital Stat Prog (DSP) 是一个专注于**临床统计编程**的 AI 助手。它能够：

- 📊 **统计分析** - 执行 R、Python、SAS 等统计分析
- 📋 **CDISC 标准** - 生成符合 CDISC 标准的临床数据
- 🏥 **临床数据管理** - 处理临床试验数据 (SDTM/ADaM)
- 📈 **可视化** - 创建专业的统计图表和报告
- 🔬 **研究设计** - 协助研究方案设计和统计方法选择

## 核心功能

- **WhatsApp I/O** - 通过手机 WhatsApp 发送消息与 AI 助手交互
- **隔离的群组环境** - 每个群组有独立的 `CLAUDE.md` 记忆、文件系统和容器沙箱
- **主控制通道** - 您的私人频道用于管理所有群组
- **定时任务** - 自动执行重复性统计任务并返回结果
- **Web 访问** - 搜索和获取最新临床统计资讯
- **容器隔离** - Apple Container (macOS) 或 Docker (Linux) 中运行的代理

## 快速开始

### 前置要求

| 组件 | 要求 |
|------|------|
| Node.js | 20+ |
| Claude Code | [下载](https://claude.ai/download) |
| Apple Silicon Mac | 推荐 (使用 Apple Container) |
| Intel Mac / Linux | 使用 LOCAL_MODE 或 Docker |

### 安装步骤

```bash
# 1. 克隆项目
git clone https://github.com/Teninq/digital-stat-prog.git
cd digital-stat-prog

# 2. 安装依赖
npm install
```

### 配置 API 密钥

DSP 支持 **OpenRouter** 和 **Anthropic** 两种 API 提供商。

#### 选项 A: OpenRouter (推荐)

[OpenRouter](https://openrouter.ai/) 提供更便宜的价格和更多模型选择。

```bash
# 创建 .env 文件
cat > .env << 'EOF'
# OpenRouter 配置 (推荐)
OPENROUTER_API_KEY=your-openrouter-api-key
OPENROUTER_MODEL=anthropic/claude-3.5-sonnet
API_PROVIDER=openrouter
EOF
```

可用的 OpenRouter 模型:
- `anthropic/claude-3.5-sonnet` (推荐)
- `anthropic/claude-3-opus`
- `google/gemini-2.0-flash-001`
- `meta-llama/llama-3.1-405b-instruct`

#### 选项 B: Anthropic API

```bash
# Anthropic 配置
cat > .env << 'EOF'
ANTHROPIC_API_KEY=sk-ant-your-api-key-here
API_PROVIDER=anthropic
EOF
```

### 启动服务

**容器模式 (Apple Silicon Mac):**

```bash
npm run dev
```

**本地模式 (Intel Mac / Linux / 测试):**

```bash
LOCAL_MODE=true npm run dev
```

**使用 WhatsApp:**

1. 运行上述命令
2. 用手机扫描终端显示的 QR 码
3. 开始与 `@DSP` 发送消息

## 使用示例

与 AI 助手对话时使用触发词 (默认: `@DSP`):

```
@DSP 用 R 语言做一个两组独立样本 t 检验的可视化
@DSP 生成符合 CDISC SDTM 标准的 DM 域数据
@DSP 每周一早上 9 点发送上周的临床试验数据汇总
@DSP 解释什么是 Kaplan-Meier 曲线
```

从主群组 (私人频道) 可以管理所有群组和任务:

```
@DSP 列出所有定时任务
@DSP 暂停周报任务
@DSP 加入临床数据分析群组
```

## 本地模式 (LOCAL_MODE)

适用于:
- Intel Mac 用户
- Linux 服务器
- 开发测试

```bash
# 环境变量方式
export OPENROUTER_API_KEY="your-key"
export API_PROVIDER=openrouter
LOCAL_MODE=true npm run dev
```

或使用 `.env` 文件:

```bash
OPENROUTER_API_KEY=your-key
API_PROVIDER=openrouter
LOCAL_MODE=true npm run dev
```

## 项目结构

```
digital-stat-prog/
├── store/              # 运行时数据 (凭证、会话)
│   └── messages.db     # SQLite 数据库
├── groups/             # 群组目录
│   └── main/          # 主群组 (您的私人频道)
│       └── CLAUDE.md  # 群组记忆
├── knowledge/          # 知识库
│   ├── base/         # 基础知识
│   └── domains/      # 领域知识 (临床统计)
├── data/              # 会话和 IPC 数据
│   ├── sessions/     # Claude 会话数据
│   └── ipc/         # 进程间通信
└── container/         # 代理容器定义
```

## 群组配置

每个群组在 `groups/{folder}/` 目录下有自己的配置:

- `CLAUDE.md` - 群组特定的记忆和指令
- `logs/` - 对话日志

要添加新群组，只需在主群组中提及，AI 会引导您完成注册。

## 环境变量

| 变量 | 必需 | 描述 |
|------|------|------|
| `OPENROUTER_API_KEY` | 是* | OpenRouter API 密钥 |
| `ANTHROPIC_API_KEY` | 是* | Anthropic API 密钥 (二选一) |
| `API_PROVIDER` | 否 | `openrouter` 或 `anthropic` (默认: openrouter) |
| `OPENROUTER_MODEL` | 否 | OpenRouter 模型 (默认: anthropic/claude-3.5-sonnet) |
| `LOCAL_MODE` | 否 | 设置为 `true` 以无容器模式运行 |
| `ASSISTANT_NAME` | 否 | 触发词 (默认: DSP) |

## 部署

### 本地开发

```bash
# 安装依赖
npm install

# 热重载运行
npm run dev

# 构建 TypeScript
npm run build
```

### 生产部署 (Linux 服务器)

1. 安装 Docker:
   ```bash
   curl -fsSL https://get.docker.com | sh
   sudo usermod -aG docker $USER
   ```

2. 安装 Node.js 20+:
   ```bash
   curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
   sudo apt-get install -y nodejs
   ```

3. 克隆并配置:
   ```bash
   git clone https://github.com/Teninq/digital-stat-prog.git
   cd digital-stat-prog
   npm install
   echo "OPENROUTER_API_KEY=your-key" > .env
   ```

4. 使用 systemd:
   ```bash
   sudo tee /etc/systemd/system/dsp.service > /dev/null <<EOF
   [Unit]
   Description=Digital Stat Prog
   After=network.target

   [Service]
   Type=simple
   User=$USER
   WorkingDirectory=/path/to/digital-stat-prog
   ExecStart=/usr/bin/npm run dev
   Restart=always

   [Install]
   WantedBy=multi-user.target
   EOF

   sudo systemctl daemon-reload
   sudo systemctl enable dsp
   sudo systemctl start dsp
   ```

### macOS 后台服务

```bash
mkdir -p ~/Library/LaunchAgents
cat > ~/Library/LaunchAgents/com.dsp.plist <<EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
    <key>Label</key>
    <string>com.dsp</string>
    <key>ProgramArguments</key>
    <array>
        <string>/path/to/digital-stat-prog/node_modules/.bin/tsx</string>
        <string>/path/to/digital-stat-prog/src/index.ts</string>
    </array>
    <key>WorkingDirectory</key>
    <string>/path/to/digital-stat-prog</string>
    <key>EnvironmentVariables</key>
    <dict>
        <key>OPENROUTER_API_KEY</key>
        <string>your-api-key</string>
    </dict>
    <key>RunAtLoad</key>
    <true/>
    <key>KeepAlive</key>
    <true/>
</dict>
</plist>
EOF

launchctl load ~/Library/LaunchAgents/com.dsp.plist
```

## 备份

定期备份以下内容:

```bash
tar -czf dsp-backup-$(date +%Y%m%d).tar.gz \
  store/ \
  groups/ \
  data/sessions/ \
  .env
```

## 常见问题

### 为什么选择 OpenRouter?

OpenRouter 提供:
- 更低的 API 成本
- 多个模型选择
- 统一的 API 接口

### DSP 与其他临床统计工具的区别?

DSP 是您个人的 AI 统计助手，可以:
- 理解您的项目上下文
- 学习您的分析风格
- 执行代码并返回结果

### 安全吗?

代理运行在容器中，而不是应用程序级权限检查背后。它们只能访问明确挂载的目录。

## 许可证

MIT
