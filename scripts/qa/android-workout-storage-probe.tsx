import AsyncStorage from '@react-native-async-storage/async-storage';
import { registerRootComponent } from 'expo';
import { CryptoDigestAlgorithm, digestStringAsync } from 'expo-crypto';
import { Platform, Text } from 'react-native';
import {
  createLocalBackup,
  parseLocalBackup,
  recoverLocalRestore,
  restoreLocalBackup,
  RESTORE_JOURNAL_KEY,
} from '../../lib/local-backup';
import { LOCAL_DATA_KEYS, resetLocalData } from '../../lib/local-data-reset';
import { toggleSet, updateSet } from '../../lib/workout-engine';
import { STATE_KEY, WorkoutRepository } from '../../lib/workout-repository';
import workoutStorage from '../../lib/workout-storage';
import { WorkoutStore } from '../../lib/workout-store';
import { makeAndroidHistoryFixture } from './android-history-fixture';

const endpoint = 'http://127.0.0.1:8765';
const archiveDigestKey = 'cresum_qa_history_digest';
const finalWorkoutKey = 'cresum_qa_history_final_workout';
const repository = new WorkoutRepository(workoutStorage);
const digest = (text: string) =>
  digestStringAsync(CryptoDigestAlgorithm.SHA256, text);

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw Error(message);
}

async function restore() {
  const { completed, document, empty, now } = makeAndroidHistoryFixture();
  await AsyncStorage.setItem(
    STATE_KEY,
    JSON.stringify({ ...empty, history: [completed] }),
  );
  const legacy = await repository.load();
  assert(
    legacy.history.length === 1 && legacy.history[0].id === completed.id,
    'Legacy workout was not read.',
  );

  const envelope = JSON.parse(await createLocalBackup(workoutStorage, now));
  envelope.data.workouts = document;
  await restoreLocalBackup(
    workoutStorage,
    await parseLocalBackup(JSON.stringify(envelope)),
  );
  assert(
    (await AsyncStorage.getItem(STATE_KEY)) === null,
    'Legacy copy survived the commit.',
  );

  const { history } = await repository.load();
  assert(
    history.length === 10_000,
    'Large backup did not restore all workouts.',
  );
  const original = await workoutStorage.getItem(STATE_KEY);
  assert(
    original && original.length > 6 * 1024 ** 2,
    'The fixture did not exceed the legacy database limit.',
  );
  await AsyncStorage.setItem(
    archiveDigestKey,
    await digest(JSON.stringify(history)),
  );

  // Leave the durable journal and a partial replacement for the next process to recover.
  const before = Object.fromEntries(
    await Promise.all(
      LOCAL_DATA_KEYS.map(async (key) => [
        key,
        await workoutStorage.getItem(key),
      ]),
    ),
  );
  await workoutStorage.setItem(
    RESTORE_JOURNAL_KEY,
    JSON.stringify({ version: 1, before }),
  );
  await workoutStorage.setItem(STATE_KEY, JSON.stringify(empty));
  return { workouts: history.length, documentCharacters: original.length };
}

async function recover() {
  assert(
    await workoutStorage.getItem(RESTORE_JOURNAL_KEY),
    'Interrupted restore journal was absent after restart.',
  );
  assert(
    (await repository.load()).history.length === 0,
    'Partial replacement was not present before recovery.',
  );
  await recoverLocalRestore(workoutStorage);
  assert(
    (await workoutStorage.getItem(RESTORE_JOURNAL_KEY)) === null,
    'Recovery left the journal behind.',
  );

  const store = new WorkoutStore(repository);
  await store.load();
  const { ready, data } = store.getSnapshot();
  assert(
    ready && data.history.length === 10_000,
    'Recovery did not return the full archive.',
  );
  assert(
    (await digest(JSON.stringify(data.history))) ===
      (await AsyncStorage.getItem(archiveDigestKey)),
    'Recovery altered a saved workout.',
  );

  store.start({
    id: 'native-smoke',
    name: 'Synthetic workout',
    exerciseIds: ['barbell-bench-press'],
  });
  await store.waitForPendingWrites();
  const exercise = store.getSnapshot().data.activeWorkout?.exercises[0];
  assert(exercise?.sets[0], 'Could not start a new workout.');
  assert(
    await store.recordSet(
      (workout) =>
        toggleSet(
          updateSet(workout, 0, 0, { weight: '60', reps: '10' }),
          0,
          0,
          Date.now(),
        ).session,
      { exerciseId: exercise.id, id: exercise.sets[0].id, index: 0 },
    ),
    'Could not record a set with the large archive.',
  );
  const finished = await store.finish();
  assert(
    finished && (await store.finish()) === undefined,
    'Finish failed or ran twice.',
  );
  await AsyncStorage.setItem(finalWorkoutKey, finished.id);
  return { recoveredWorkouts: data.history.length, finished: true };
}

async function verify() {
  const { history, activeWorkout } = await repository.load();
  assert(
    activeWorkout === null && history.length === 10_001,
    'Unexpected workout count or active session after relaunch.',
  );
  assert(
    history[0].id === (await AsyncStorage.getItem(finalWorkoutKey)),
    'The new workout is missing.',
  );
  assert(
    (await digest(JSON.stringify(history.slice(1)))) ===
      (await AsyncStorage.getItem(archiveDigestKey)),
    'Finish altered a previous workout.',
  );
  await resetLocalData(workoutStorage, async () => {});
  assert(
    (await workoutStorage.getItem(STATE_KEY)) === null,
    'Reset left a workout document.',
  );
  return {
    workouts: history.length,
    originalHistoryMatches: true,
    reset: true,
  };
}

const phases = { restore, recover, verify };
const isPhase = (value: string): value is keyof typeof phases =>
  Object.hasOwn(phases, value);

async function run() {
  const response = await fetch(endpoint + '/phase');
  const phase = await response.text();
  assert(response.ok && isPhase(phase), 'Unexpected test phase.');
  const send = async (result: object) => {
    await fetch(endpoint + '/' + phase, {
      method: 'POST',
      body: JSON.stringify(result),
    });
  };
  try {
    assert(Platform.OS === 'android', 'Expected Android.');
    await send({ ok: true, ...(await phases[phase]()) });
  } catch (error) {
    await send({ ok: false, error: String(error) });
  }
}

registerRootComponent(() => <Text>CRESUM Android storage check</Text>);
void run().catch((error) => console.error(error));
