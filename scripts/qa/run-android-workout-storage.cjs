const { execFile, spawn } = require('node:child_process');
const { readFile, writeFile } = require('node:fs/promises');
const { createServer } = require('node:http');
const { setTimeout: delay } = require('node:timers/promises');
const { promisify } = require('node:util');

const execute = promisify(execFile);
const adb = (...args) => execute('adb', args, { timeout: 30_000 });
const expoPackage = 'host.exp.exponent';
const phases = ['restore', 'recover', 'verify'];

async function waitForMetro(process) {
  for (let attempt = 0; attempt < 60 && process.exitCode === null; attempt++) {
    try {
      const response = await fetch('http://127.0.0.1:8081/status', {
        signal: AbortSignal.timeout(1000),
      });
      if (response.ok && (await response.text()) === 'packager-status:running')
        return;
    } catch {
      // Metro is still starting.
    }
    await delay(1000);
  }
  throw Error('Metro did not start.');
}

async function run() {
  const packageText = await readFile('package.json', 'utf8');
  const manifest = JSON.parse(packageText);
  manifest.main = 'scripts/qa/android-workout-storage-probe.tsx';
  let phase;
  let report;
  let metro;
  const server = createServer(async (request, response) => {
    if (request.method === 'GET' && request.url === '/phase' && phase) {
      response.end(phase);
      return;
    }
    if (request.method !== 'POST' || !phase || request.url !== '/' + phase) {
      response.writeHead(404).end();
      return;
    }
    try {
      let raw = '';
      for await (const chunk of request) {
        raw += chunk.toString();
        if (raw.length > 8192) throw Error('Oversized report.');
      }
      report = JSON.parse(raw);
      response.writeHead(204).end();
    } catch {
      response.writeHead(400).end();
    }
  });
  try {
    await new Promise((resolve, reject) => {
      server.once('error', reject);
      server.listen(8765, '127.0.0.1', resolve);
    });
    await writeFile('package.json', JSON.stringify(manifest, null, 2) + '\n');
    metro = spawn(
      process.execPath,
      [
        'node_modules/expo/bin/cli',
        'start',
        '--go',
        '--localhost',
        '--port',
        '8081',
      ],
      { stdio: 'inherit', env: { ...process.env, EXPO_OFFLINE: '1' } },
    );
    await waitForMetro(metro);
    await adb('reverse', 'tcp:8081', 'tcp:8081');
    await adb('reverse', 'tcp:8765', 'tcp:8765');
    for (const step of phases) {
      await adb('shell', 'am', 'force-stop', expoPackage);
      phase = step;
      report = undefined;
      const { stdout } = await adb(
        'shell',
        'am',
        'start',
        '-W',
        '-a',
        'android.intent.action.VIEW',
        '-d',
        'exp://127.0.0.1:8081',
        '-p',
        expoPackage,
      );
      if (/\bError\b/.test(stdout)) throw Error(stdout);
      for (let second = 0; !report && second < 180; second++) await delay(1000);
      if (report?.ok !== true)
        throw Error(step + ': ' + (report?.error ?? 'no result from Expo Go'));
      console.log(step + ': ' + JSON.stringify(report));
    }
  } catch (error) {
    const logs = await adb('logcat', '-d', '-t', '200').catch(() => undefined);
    if (logs) console.error(logs.stdout);
    throw error;
  } finally {
    metro?.kill('SIGTERM');
    server.close();
    await writeFile('package.json', packageText);
  }
}

run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
