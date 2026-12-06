const { execFile, spawn } = require('node:child_process');
const { readFile, writeFile } = require('node:fs/promises');
const { createServer } = require('node:http');
const { setTimeout: delay } = require('node:timers/promises');
const { promisify } = require('node:util');

const execute = promisify(execFile);
const adb = (...args) =>
  execute('adb', args, { timeout: 30_000, maxBuffer: 8 * 1024 ** 2 });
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

async function launchExpoGo(phase) {
  await adb('shell', 'am', 'force-stop', expoPackage);
  await delay(1000);
  const { stdout } = await adb(
    'shell',
    'am',
    'start',
    '-W',
    '-a',
    'android.intent.action.VIEW',
    '-f',
    '0x10008000',
    '-d',
    'exp://127.0.0.1:8081',
    '-p',
    expoPackage,
  );
  console.log(phase + ' launch:\n' + stdout.trim());
  if (!/^Status: ok\s*$/m.test(stdout)) throw Error('Expo Go launch failed.');
}

async function run() {
  const packageText = await readFile('package.json', 'utf8');
  const manifest = JSON.parse(packageText);
  manifest.main = 'scripts/qa/android-workout-storage-probe.tsx';
  let phase;
  let started;
  let report;
  let metro;
  const server = createServer(async (request, response) => {
    if (request.method === 'GET' && request.url === '/phase' && phase) {
      if (!started) console.log(phase + ' JavaScript started.');
      started = true;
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
      const received = JSON.parse(raw);
      response.writeHead(204).end(() => {
        report = received;
      });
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
      phase = step;
      started = false;
      report = undefined;
      await launchExpoGo(step);
      for (let second = 0; !report && second < 180; second++) {
        if (second === 45 && !started) await launchExpoGo(step);
        await delay(1000);
      }
      if (report?.ok !== true)
        throw Error(step + ': ' + (report?.error ?? 'no result from Expo Go'));
      console.log(step + ': ' + JSON.stringify(report));
    }
  } catch (error) {
    const logs = await adb('logcat', '-d').catch(() => undefined);
    if (logs)
      console.error(
        logs.stdout
          .split('\n')
          .filter((line) =>
            /host\.exp\.exponent|ReactNative|AndroidRuntime|expo/i.test(line),
          )
          .slice(-240)
          .join('\n'),
      );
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
