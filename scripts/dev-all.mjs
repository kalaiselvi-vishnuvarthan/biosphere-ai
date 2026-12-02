import { spawn } from 'child_process';
import { startPortForwarders } from './port-forwarder.mjs';

console.log('Starting BioSphere AI Frontend & Backend...');

const isWindows = process.platform === 'win32';
const npmCmd = isWindows ? 'npm.cmd' : 'npm';

// Start port redirectors for :80 and :3000 so typing 'localhost' or 'localhost:3000' works seamlessly
const forwarders = startPortForwarders();

const backend = spawn('node', ['server/server.mjs'], {
  stdio: 'inherit',
  shell: isWindows,
});

const frontend = spawn(npmCmd, ['run', 'dev'], {
  stdio: 'inherit',
  shell: isWindows,
});

const cleanup = () => {
  forwarders.forEach(s => {
    try { s.close(); } catch (e) {}
  });
  backend.kill();
  frontend.kill();
  process.exit();
};

process.on('SIGINT', cleanup);
process.on('SIGTERM', cleanup);
