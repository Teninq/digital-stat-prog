/**
 * Local Runner for NanoClaw
 * Runs agent directly on host machine (no container isolation)
 */
import { ChildProcess, spawn } from 'child_process';
import fs from 'fs';
import path from 'path';

import { DATA_DIR, GROUPS_DIR, KNOWLEDGE_DIR, getActiveDomain } from './config.js';
import { logger } from './logger.js';
import { RegisteredGroup } from './types.js';
import { getSkillPaths } from './skills-registry.js';

// Sentinel markers (must match agent-runner)
const OUTPUT_START_MARKER = '---NANOCLAW_OUTPUT_START---';
const OUTPUT_END_MARKER = '---NANOCLAW_OUTPUT_END---';

export interface LocalInput {
  prompt: string;
  sessionId?: string;
  groupFolder: string;
  chatJid: string;
  isMain: boolean;
  isScheduledTask?: boolean;
}

export interface LocalOutput {
  status: 'success' | 'error';
  result: string | null;
  newSessionId?: string;
  error?: string;
}

/**
 * Setup environment variables for local agent
 */
function buildEnv(input: LocalInput): Record<string, string> {
  // Must preserve PATH and other critical env vars for spawning child processes
  const env: Record<string, string> = {};
  for (const key in process.env) {
    if (process.env[key]) {
      env[key] = process.env[key]!;
    }
  }

  env.NANOCLAW_CHAT_JID = input.chatJid;
  env.NANOCLAW_GROUP_FOLDER = input.groupFolder;
  env.NANOCLAW_IS_MAIN = input.isMain ? '1' : '0';
  env.NANOCLAW_GROUPS_DIR = GROUPS_DIR;
  env.NANOCLAW_DATA_DIR = DATA_DIR;
  env.NANOCLAW_KNOWLEDGE_DIR = KNOWLEDGE_DIR;
  env.NANOCLAW_ACTIVE_DOMAIN = getActiveDomain();

  return env;
}

/**
 * Setup working directory and session directory
 */
function setupWorkspace(group: RegisteredGroup): string {
  const groupDir = path.join(GROUPS_DIR, group.folder);
  fs.mkdirSync(groupDir, { recursive: true });

  // Setup sessions directory
  const sessionsDir = path.join(DATA_DIR, 'sessions', group.folder, '.claude');
  fs.mkdirSync(sessionsDir, { recursive: true });

  // Setup settings.json if not exists
  const settingsFile = path.join(sessionsDir, 'settings.json');
  if (!fs.existsSync(settingsFile)) {
    fs.writeFileSync(settingsFile, JSON.stringify({
      env: {
        CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS: '1',
        CLAUDE_CODE_ADDITIONAL_DIRECTORIES_CLAUDE_MD: '1',
        CLAUDE_CODE_DISABLE_AUTO_MEMORY: '0',
      },
    }, null, 2) + '\n');
  }

  // Sync skills (same as container-runner)
  syncSkills(sessionsDir);

  // Setup IPC directory
  const ipcDir = path.join(DATA_DIR, 'ipc', group.folder);
  fs.mkdirSync(path.join(ipcDir, 'messages'), { recursive: true });
  fs.mkdirSync(path.join(ipcDir, 'tasks'), { recursive: true });
  fs.mkdirSync(path.join(ipcDir, 'input'), { recursive: true });

  return groupDir;
}

/**
 * Sync skills from knowledge to session directory
 */
function syncSkills(sessionsDir: string): void {
  const skillsDst = path.join(sessionsDir, 'skills');

  // Copy container/skills (general skills)
  const containerSkills = path.join(process.cwd(), 'container', 'skills');
  if (fs.existsSync(containerSkills)) {
    copySkills(containerSkills, skillsDst);
  }

  // Copy knowledge-based skills
  const skillPaths = getSkillPaths();
  if (skillPaths.base) {
    copySkills(skillPaths.base, skillsDst);
  }
  if (skillPaths.domain) {
    copySkills(skillPaths.domain, skillsDst);
  }
}

function copySkills(src: string, dst: string): void {
  for (const entry of fs.readdirSync(src)) {
    const srcPath = path.join(src, entry);
    if (!fs.statSync(srcPath).isDirectory()) continue;
    const dstPath = path.join(dst, entry);
    fs.mkdirSync(dstPath, { recursive: true });
    for (const file of fs.readdirSync(srcPath)) {
      fs.copyFileSync(path.join(srcPath, file), path.join(dstPath, file));
    }
  }
}

/**
 * Run agent locally using tsx
 */
export async function runLocalAgent(
  group: RegisteredGroup,
  input: LocalInput,
  onProcess: (proc: ChildProcess) => void,
  onOutput?: (output: LocalOutput) => Promise<void>,
): Promise<LocalOutput> {
  const startTime = Date.now();
  const workDir = setupWorkspace(group);
  const env = buildEnv(input);

  logger.info(
    { group: group.name, workDir },
    'Starting local agent',
  );

  // Path to agent-runner
  const agentRunnerPath = path.join(process.cwd(), 'container', 'agent-runner', 'src', 'index.ts');

  return new Promise((resolve) => {
    // Use tsx to run TypeScript directly
    const agent = spawn('npx', ['tsx', agentRunnerPath], {
      cwd: workDir,
      env,
      stdio: ['pipe', 'pipe', 'pipe'],
    });

    onProcess(agent);

    let stdout = '';
    let stderr = '';
    let parseBuffer = '';
    let newSessionId: string | undefined;
    let outputChain = Promise.resolve();

    // Write input and close stdin
    agent.stdin.write(JSON.stringify(input));
    agent.stdin.end();

    agent.stdout.on('data', (data) => {
      const chunk = data.toString();
      stdout += chunk;

      // Stream-parse for output markers
      if (onOutput) {
        parseBuffer += chunk;
        let startIdx: number;
        while ((startIdx = parseBuffer.indexOf(OUTPUT_START_MARKER)) !== -1) {
          const endIdx = parseBuffer.indexOf(OUTPUT_END_MARKER, startIdx);
          if (endIdx === -1) break;

          const jsonStr = parseBuffer
            .slice(startIdx + OUTPUT_START_MARKER.length, endIdx)
            .trim();
          parseBuffer = parseBuffer.slice(endIdx + OUTPUT_END_MARKER.length);

          try {
            const parsed: LocalOutput = JSON.parse(jsonStr);
            if (parsed.newSessionId) {
              newSessionId = parsed.newSessionId;
            }
            outputChain = outputChain.then(() => onOutput(parsed));
          } catch (err) {
            logger.warn({ error: err }, 'Failed to parse output chunk');
          }
        }
      }
    });

    agent.stderr.on('data', (data) => {
      stderr += data.toString();
      // Log agent debug output
      for (const line of data.toString().trim().split('\n')) {
        if (line) logger.debug({ agent: group.folder }, line);
      }
    });

    agent.on('close', (code) => {
      const duration = Date.now() - startTime;
      logger.info(
        { group: group.name, duration, code },
        'Local agent completed',
      );

      if (code !== 0) {
        resolve({
          status: 'error',
          result: null,
          error: `Agent exited with code ${code}: ${stderr.slice(-500)}`,
        });
        return;
      }

      // Streaming mode
      if (onOutput) {
        outputChain.then(() => {
          resolve({ status: 'success', result: null, newSessionId });
        });
        return;
      }

      // Legacy mode: parse last output
      try {
        const startIdx = stdout.indexOf(OUTPUT_START_MARKER);
        const endIdx = stdout.indexOf(OUTPUT_END_MARKER);
        if (startIdx !== -1 && endIdx !== -1) {
          const jsonStr = stdout.slice(startIdx + OUTPUT_START_MARKER.length, endIdx).trim();
          resolve(JSON.parse(jsonStr));
        } else {
          resolve({ status: 'error', result: null, error: 'No output marker found' });
        }
      } catch (err) {
        resolve({
          status: 'error',
          result: null,
          error: `Parse error: ${err}`,
        });
      }
    });

    agent.on('error', (err) => {
      logger.error({ error: err }, 'Local agent spawn error');
      resolve({ status: 'error', result: null, error: err.message });
    });
  });
}
