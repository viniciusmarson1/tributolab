const { spawn } = require('node:child_process');

const isWindows = process.platform === 'win32';
const command = isWindows ? 'cmd.exe' : 'npm';
const args = isWindows ? ['/d', '/s', '/c', 'npm.cmd run start:dev'] : ['run', 'start:dev'];
const child = spawn(command, args, {
  env: { ...process.env, PORT: process.env.TRIBUTOLAB_TEST_PORT ?? '3101' },
  stdio: 'inherit',
  windowsHide: true,
});

child.on('exit', (code) => process.exit(code ?? 1));
child.on('error', (error) => {
  console.error(error);
  process.exit(1);
});
