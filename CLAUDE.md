# Digital Stat Prog (DSP)

Personal AI assistant for clinical statistics programming. See [README.md](README.md) for setup and usage.

## Quick Context

Single Node.js process that connects to WhatsApp, routes messages to Claude Agent SDK running in Apple Container (Linux VMs) or directly on host (LOCAL_MODE). Each group has isolated filesystem and memory.

**Focus:** Clinical statistics programming - R, Python, SAS, CDISC standards, clinical data management.

## Key Files

| File | Purpose |
|------|---------|
| `src/index.ts` | Orchestrator: state, message loop, agent invocation |
| `src/channels/whatsapp.ts` | WhatsApp connection, auth, send/receive |
| `src/ipc.ts` | IPC watcher and task processing |
| `src/router.ts` | Message formatting and outbound routing |
| `src/config.ts` | Trigger pattern, paths, intervals, API config |
| `src/container-runner.ts` | Spawns agent containers with mounts |
| `src/local-runner.ts` | Runs agent directly on host (LOCAL_MODE) |
| `src/task-scheduler.ts` | Runs scheduled tasks |
| `src/db.ts` | SQLite operations |
| `src/skills-registry.ts` | Skill management |
| `groups/{name}/CLAUDE.md` | Per-group memory (isolated) |
| `knowledge/` | Knowledge base for clinical statistics |
| `container/skills/agent-browser.md` | Browser automation tool |

## Configuration

### API Providers

DSP supports both OpenRouter and Anthropic APIs:

```bash
# OpenRouter (recommended)
OPENROUTER_API_KEY=your-key
OPENROUTER_MODEL=anthropic/claude-3.5-sonnet
API_PROVIDER=openrouter

# Or Anthropic
ANTHROPIC_API_KEY=sk-ant-your-key
API_PROVIDER=anthropic
```

## Skills

| Skill | When to Use |
|-------|-------------|
| `/setup` | First-time installation, authentication, service configuration |
| `/customize` | Adding channels, integrations, changing behavior |
| `/debug` | Container issues, logs, troubleshooting |

## Development

Run commands directly—don't tell the user to run them.

```bash
npm run dev          # Run with hot reload (container mode)
LOCAL_MODE=true npm run dev  # Run without containers (Intel Mac, Linux)
npm run build        # Compile TypeScript
./container/build.sh # Rebuild agent container
```

## Local Mode

For Intel Mac, Linux, or testing without containers:

```bash
LOCAL_MODE=true npm run dev
```

The assistant name defaults to `@DSP` but can be changed via `ASSISTANT_NAME` env var.

## Container Build Cache

Apple Container's buildkit caches the build context aggressively. To force a clean rebuild:

```bash
container builder stop && container builder rm && container builder start
./container/build.sh
```

Verify rebuild: `container run -i --rm --entrypoint wc nanoclaw-agent:latest -l /app/src/index.ts`
