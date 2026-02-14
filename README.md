<p align="center">
  <img src="assets/nanoclaw-logo.png" alt="NanoClaw" width="400">
</p>

<p align="center">
  My personal Claude assistant that runs securely in containers. Lightweight and built to be understood and customized for your own needs.
</p>

<p align="center">
  <a href="https://discord.gg/VGWXrf8x"><img src="https://img.shields.io/discord/1470188214710046894?label=Discord&logo=discord&v=2" alt="Discord"></a>
</p>

**New:** First AI assistant to support [Agent Swarms](https://code.claude.com/docs/en/agent-teams). Spin up teams of agents that collaborate in your chat.

## Why I Built This

[OpenClaw](https://github.com/openclaw/openclaw) is an impressive project with a great vision. But I can't sleep well running software I don't understand with access to my life. OpenClaw has 52+ modules, 8 config management files, 45+ dependencies, and abstractions for 15 channel providers. Security is application-level (allowlists, pairing codes) rather than OS isolation. Everything runs in one Node process with shared memory.

NanoClaw gives you the same core functionality in a codebase you can understand in 8 minutes. One process. A handful of files. Agents run in actual Linux containers with filesystem isolation, not behind permission checks.

## Quick Start (Apple Silicon Mac)

```bash
git clone https://github.com/gavrielc/nanoclaw.git
cd nanoclaw
claude
```

Then run `/setup`. Claude Code handles everything: dependencies, authentication, container setup, service configuration.

## Quick Start (Intel Mac / Linux / Testing)

If you're using an Intel Mac or want to test without Apple Container, use **LOCAL_MODE**:

```bash
git clone https://github.com/gavrielc/nanoclaw.git
cd nanoclaw
npm install

# Create .env file with API key
echo "ANTHROPIC_API_KEY=sk-ant-your-key-here" > .env

# Run in local mode (no container)
LOCAL_MODE=true npm run dev
```

Then type messages directly in the terminal to test the agent.

---

## Detailed Setup Guide

### Prerequisites

| Requirement | Description |
|-------------|-------------|
| Node.js 20+ | [Download](https://nodejs.org/) |
| Claude Code | [Download](https://claude.ai/download) |
| Apple Silicon Mac (for container mode) | Apple Container will be installed automatically |
| Intel Mac / Linux (for local mode) | Docker Desktop or LOCAL_MODE |

### Step 1: Clone and Install

```bash
git clone https://github.com/gavrielc/nanoclaw.git
cd nanoclaw
npm install
```

### Step 2: Configure API Key

NanoClaw uses Claude API for AI capabilities. You need an Anthropic API key.

**Option A: Environment Variable**

```bash
# Add to your shell profile (~/.zshrc or ~/.bashrc)
export ANTHROPIC_API_KEY="sk-ant-your-api-key-here"
```

**Option B: .env File**

Create a `.env` file in the project root:

```bash
echo "ANTHROPIC_API_KEY=sk-ant-your-api-key-here" > .env
```

**Option C: Interactive Setup**

Run `/setup` and Claude Code will guide you through authentication.

### Step 3: WhatsApp Authentication

Run the setup skill for WhatsApp authentication:

```bash
npx tsx -e "import './src/skills.js';"
# Then use the /setup skill via Claude Code
```

Or manually:

1. Run `npm run dev`
2. Scan the QR code with your WhatsApp phone
3. Authentication credentials are saved in `store/`

### Step 4: Start the Service

**Container Mode (Apple Silicon Mac):**

```bash
npm run dev
```

**Local Mode (Intel Mac / Linux / Testing):**

```bash
LOCAL_MODE=true npm run dev
```

**As a Background Service (macOS):**

```bash
# Install launch agent
launchctl load ~/Library/LaunchAgents/com.nanoclaw.plist

# Check status
launchctl list | grep nanoclaw
```

---

## Configuration

### Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `ANTHROPIC_API_KEY` | Yes | Your Anthropic API key |
| `LOCAL_MODE` | No | Set to `true` to run without containers |
| `ASSISTANT_NAME` | No | Trigger name (default: `Andy`) |
| `TELEGRAM_BOT_TOKEN` | No | For Telegram integration |
| `CONTAINER_TIMEOUT` | No | Agent timeout in ms (default: 1800000) |
| `MAX_CONCURRENT_CONTAINERS` | No | Max parallel agents (default: 5) |

### Directory Structure

```
nanoclaw/
├── store/              # Runtime data (credentials, sessions)
│   └── messages.db     # SQLite database
├── groups/             # Per-group directories
│   └── main/          # Main group (your private chat)
│       └── CLAUDE.md  # Group memory
├── knowledge/          # Knowledge base
│   ├── base/         # Base knowledge
│   └── domains/      # Domain-specific knowledge
├── data/              # Session & IPC data
│   ├── sessions/     # Claude session data
│   └── ipc/         # Inter-process communication
└── container/         # Agent container definition
```

### Per-Group Configuration

Each group has its own directory in `groups/{folder}/` with:

- `CLAUDE.md` - Group-specific memory and instructions
- `logs/` - Conversation logs

To add a new group, simply mention it in your main chat and the assistant will guide you through registration.

---

## Deployment

### Local Development

```bash
# Install dependencies
npm install

# Run with hot reload
npm run dev

# Build TypeScript
npm run build
```

### Production Deployment

#### Option 1: Home Server (Linux)

1. Install Docker:
   ```bash
   curl -fsSL https://get.docker.com | sh
   sudo usermod -aG docker $USER
   ```

2. Install Node.js 20+:
   ```bash
   curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
   sudo apt-get install -y nodejs
   ```

3. Clone and configure:
   ```bash
   git clone https://github.com/gavrielc/nanoclaw.git
   cd nanoclaw
   npm install
   echo "ANTHROPIC_API_KEY=your-key" > .env
   ```

4. Run in Docker mode (set up via `/setup` skill)

5. Use systemd for auto-start:
   ```bash
   sudo tee /etc/systemd/system/nanoclaw.service > /dev/null <<EOF
   [Unit]
   Description=NanoClaw
   After=network.target

   [Service]
   Type=simple
   User=$USER
   WorkingDirectory=/path/to/nanoclaw
   ExecStart=/usr/bin/npm run dev
   Restart=always

   [Install]
   WantedBy=multi-user.target
   EOF

   sudo systemctl daemon-reload
   sudo systemctl enable nanoclaw
   sudo systemctl start nanoclaw
   ```

#### Option 2: Cloud Server (VPS)

For 24/7 operation on a cloud VPS:

1. **VPS Requirements:**
   - 2+ CPU cores
   - 4GB+ RAM
   - Docker support (most VPS providers)

2. **Deploy with Docker:**
   ```bash
   # On your VPS
   git clone https://github.com/gavrielc/nanoclaw.git
   cd nanoclaw

   # Build the container
   ./container/build.sh

   # Run with environment variables
   docker run -d \
     --name nanoclaw \
     -v $(pwd)/store:/app/store \
     -v $(pwd)/groups:/app/groups \
     -v $(pwd)/data:/app/data \
     -e ANTHROPIC_API_KEY=your-key \
     nanoclaw-agent:latest
   ```

3. **Expose WhatsApp:** You'll need to use WhatsApp Web which requires browser access. Consider using a headless browser service or a separate VM for WhatsApp authentication.

#### Option 3: Always-On Mac (Home Lab)

For macOS users who want always-on operation:

1. **LaunchAgent for auto-start:**
   ```bash
   mkdir -p ~/Library/LaunchAgents
   cat > ~/Library/LaunchAgents/com.nanoclaw.plist <<EOF
   <?xml version="1.0" encoding="UTF-8"?>
   <!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
   <plist version="1.0">
   <dict>
       <key>Label</key>
       <string>com.nanoclaw</string>
       <key>ProgramArguments</key>
       <array>
           <string>/path/to/nanoclaw/node_modules/.bin/tsx</string>
           <string>/path/to/nanoclaw/src/index.ts</string>
       </array>
       <key>WorkingDirectory</key>
       <string>/path/to/nanoclaw</string>
       <key>EnvironmentVariables</key>
       <dict>
           <key>ANTHROPIC_API_KEY</key>
           <string>your-api-key</string>
       </dict>
       <key>RunAtLoad</key>
       <true/>
       <key>KeepAlive</key>
       <true/>
   </dict>
   </plist>
   EOF

   launchctl load ~/Library/LaunchAgents/com.nanoclaw.plist
   ```

2. **Keep Mac awake:** Use `pmsl noidle` or Energy Saver settings

### Network Considerations

- **WhatsApp Web:** Requires stable connection to WhatsApp servers. Use a VPN if in a restricted region.
- **Public exposure:** Don't expose NanoClaw directly to the internet. Use a secure tunnel if needed.
- **Firewall:** Only allow necessary ports if running services.

### Backup

Regularly backup:

```bash
# Backup essential data
tar -czf nanoclaw-backup-$(date +%Y%m%d).tar.gz \
  store/ \
  groups/ \
  data/sessions/ \
  .env
```

## Philosophy

**Small enough to understand.** One process, a few source files. No microservices, no message queues, no abstraction layers. Have Claude Code walk you through it.

**Secure by isolation.** Agents run in Linux containers (Apple Container on macOS, or Docker). They can only see what's explicitly mounted. Bash access is safe because commands run inside the container, not on your host.

**Built for one user.** This isn't a framework. It's working software that fits my exact needs. You fork it and have Claude Code make it match your exact needs.

**Customization = code changes.** No configuration sprawl. Want different behavior? Modify the code. The codebase is small enough that this is safe.

**AI-native.** No installation wizard; Claude Code guides setup. No monitoring dashboard; ask Claude what's happening. No debugging tools; describe the problem, Claude fixes it.

**Skills over features.** Contributors shouldn't add features (e.g. support for Telegram) to the codebase. Instead, they contribute [claude code skills](https://code.claude.com/docs/en/skills) like `/add-telegram` that transform your fork. You end up with clean code that does exactly what you need.

**Best harness, best model.** This runs on Claude Agent SDK, which means you're running Claude Code directly. The harness matters. A bad harness makes even smart models seem dumb, a good harness gives them superpowers. Claude Code is (IMO) the best harness available.

## What It Supports

- **WhatsApp I/O** - Message Claude from your phone
- **Isolated group context** - Each group has its own `CLAUDE.md` memory, isolated filesystem, and runs in its own container sandbox with only that filesystem mounted
- **Main channel** - Your private channel (self-chat) for admin control; every other group is completely isolated
- **Scheduled tasks** - Recurring jobs that run Claude and can message you back
- **Web access** - Search and fetch content
- **Container isolation** - Agents sandboxed in Apple Container (macOS) or Docker (macOS/Linux)
- **Agent Swarms** - Spin up teams of specialized agents that collaborate on complex tasks (first personal AI assistant to support this)
- **Optional integrations** - Add Gmail (`/add-gmail`) and more via skills
- **LOCAL_MODE** - Run directly on host (Intel Mac, Linux, testing without containers)

## Usage

Talk to your assistant with the trigger word (default: `@Andy`):

```
@Andy send an overview of the sales pipeline every weekday morning at 9am (has access to my Obsidian vault folder)
@Andy review the git history for the past week each Friday and update the README if there's drift
@Andy every Monday at 8am, compile news on AI developments from Hacker News and TechCrunch and message me a briefing
```

From the main channel (your self-chat), you can manage groups and tasks:
```
@Andy list all scheduled tasks across groups
@Andy pause the Monday briefing task
@Andy join the Family Chat group
```

## Customizing

There are no configuration files to learn. Just tell Claude Code what you want:

- "Change the trigger word to @Bob"
- "Remember in the future to make responses shorter and more direct"
- "Add a custom greeting when I say good morning"
- "Store conversation summaries weekly"

Or run `/customize` for guided changes.

The codebase is small enough that Claude can safely modify it.

## Contributing

**Don't add features. Add skills.**

If you want to add Telegram support, don't create a PR that adds Telegram alongside WhatsApp. Instead, contribute a skill file (`.claude/skills/add-telegram/SKILL.md`) that teaches Claude Code how to transform a NanoClaw installation to use Telegram.

Users then run `/add-telegram` on their fork and get clean code that does exactly what they need, not a bloated system trying to support every use case.

### RFS (Request for Skills)

Skills we'd love to see:

**Communication Channels**
- `/add-telegram` - Add Telegram as channel. Should give the user option to replace WhatsApp or add as additional channel. Also should be possible to add it as a control channel (where it can trigger actions) or just a channel that can be used in actions triggered elsewhere
- `/add-slack` - Add Slack
- `/add-discord` - Add Discord

**Platform Support**
- `/setup-windows` - Windows via WSL2 + Docker

**Session Management**
- `/add-clear` - Add a `/clear` command that compacts the conversation (summarizes context while preserving critical information in the same session). Requires figuring out how to trigger compaction programmatically via the Claude Agent SDK.

## Requirements

### Container Mode (Apple Silicon Mac - Recommended)

- macOS (Apple Silicon)
- Node.js 20+
- [Claude Code](https://claude.ai/download)
- [Apple Container](https://github.com/apple/container) (installed automatically during setup)

### Local Mode (Intel Mac / Linux / Testing)

- macOS or Linux
- Node.js 20+
- No container required (runs directly on host)

### Production Mode (Linux Server)

- Linux (Ubuntu 20.04+ recommended)
- Node.js 20+
- Docker
- 4GB+ RAM recommended

## Architecture

```
WhatsApp (baileys) --> SQLite --> Polling loop --> Container (Claude Agent SDK) --> Response
```

Single Node.js process. Agents execute in isolated Linux containers with mounted directories. Per-group message queue with concurrency control. IPC via filesystem.

Key files:
- `src/index.ts` - Orchestrator: state, message loop, agent invocation
- `src/channels/whatsapp.ts` - WhatsApp connection, auth, send/receive
- `src/ipc.ts` - IPC watcher and task processing
- `src/router.ts` - Message formatting and outbound routing
- `src/group-queue.ts` - Per-group queue with global concurrency limit
- `src/container-runner.ts` - Spawns streaming agent containers
- `src/task-scheduler.ts` - Runs scheduled tasks
- `src/db.ts` - SQLite operations (messages, groups, sessions, state)
- `groups/*/CLAUDE.md` - Per-group memory

## FAQ

**Why WhatsApp and not Telegram/Signal/etc?**

Because I use WhatsApp. Fork it and run a skill to change it. That's the whole point.

**Why Apple Container instead of Docker?**

On macOS, Apple Container is lightweight, fast, and optimized for Apple silicon. But Docker is also fully supported—during `/setup`, you can choose which runtime to use. On Linux, Docker is used automatically.

**Can I run this on Linux?**

Yes. Run `/setup` and it will automatically configure Docker as the container runtime. Thanks to [@dotsetgreg](https://github.com/dotsetgreg) for contributing the `/convert-to-docker` skill.

**Is this secure?**

Agents run in containers, not behind application-level permission checks. They can only access explicitly mounted directories. You should still review what you're running, but the codebase is small enough that you actually can. See [docs/SECURITY.md](docs/SECURITY.md) for the full security model.

**Why no configuration files?**

We don't want configuration sprawl. Every user should customize it to so that the code matches exactly what they want rather than configuring a generic system. If you like having config files, tell Claude to add them.

**How do I debug issues?**

Ask Claude Code. "Why isn't the scheduler running?" "What's in the recent logs?" "Why did this message not get a response?" That's the AI-native approach.

**Why isn't the setup working for me?**

I don't know. Run `claude`, then run `/debug`. If claude finds an issue that is likely affecting other users, open a PR to modify the setup SKILL.md.

**What changes will be accepted into the codebase?**

Security fixes, bug fixes, and clear improvements to the base configuration. That's it.

Everything else (new capabilities, OS compatibility, hardware support, enhancements) should be contributed as skills.

This keeps the base system minimal and lets every user customize their installation without inheriting features they don't want.

## Community

Questions? Ideas? [Join the Discord](https://discord.gg/VGWXrf8x).

## License

MIT
