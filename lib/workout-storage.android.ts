import AsyncStorage from '@react-native-async-storage/async-storage';
import { SQLiteStorage } from 'expo-sqlite/kv-store';
import { createAndroidWorkoutStorage } from './android-workout-storage';

const database = new SQLiteStorage('cresum-workouts.sqlite');

export default createAndroidWorkoutStorage(AsyncStorage, {
  getItem: (key) => database.getItemAsync(key),
  setItem: (key, value) => database.setItemAsync(key, value),
  removeItem: (key) => database.removeItemAsync(key),
});
