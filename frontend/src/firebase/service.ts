/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { 
  doc, 
  setDoc, 
  getDoc, 
  onSnapshot, 
  collection, 
  addDoc, 
  serverTimestamp 
} from 'firebase/firestore';
import { db, auth, handleFirestoreError, OperationType } from './config';
import { UserProgress, User } from '../types';

/**
 * Persists user learning progress into Firestore
 */
export async function syncUserProgressToFirestore(userId: string, progress: UserProgress): Promise<void> {
  const path = `userProgress/${userId}`;
  try {
    await setDoc(doc(db, 'userProgress', userId), {
      userId,
      studentName: progress.studentName,
      grade: progress.grade,
      stars: progress.stars,
      totalExercisesDone: progress.totalExercisesDone,
      streakDays: progress.streakDays,
      unlockedBadges: progress.unlockedBadges || [],
      moduleProgress: progress.moduleProgress || {},
      pronunciationStats: progress.pronunciationStats || {},
      pronunciationRoadmapVersion: progress.pronunciationRoadmapVersion || 2,
      masteryBadges: progress.masteryBadges || {},
      masteryCongratsHistory: progress.masteryCongratsHistory || {},
      starPathHistory: progress.starPathHistory || [],
      diagnosticHistory: progress.diagnosticHistory || [],
      activityHistory: progress.activityHistory || [],
      updatedAt: new Date().toISOString(),
    }, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

/**
 * Loads user learning progress from Firestore
 */
export async function loadUserProgressFromFirestore(userId: string): Promise<UserProgress | null> {
  const path = `userProgress/${userId}`;
  try {
    const docSnap = await getDoc(doc(db, 'userProgress', userId));
    if (docSnap.exists()) {
      return docSnap.data() as UserProgress;
    }
    return null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

/**
 * Subscribes to real-time progress updates for a user
 */
export function subscribeToUserProgress(userId: string, onUpdate: (data: Partial<UserProgress>) => void) {
  const path = `userProgress/${userId}`;
  return onSnapshot(
    doc(db, 'userProgress', userId),
    (snapshot) => {
      if (snapshot.exists()) {
        onUpdate(snapshot.data() as UserProgress);
      }
    },
    (error) => {
      handleFirestoreError(error, OperationType.GET, path);
    }
  );
}

/**
 * Stores chat message in Firestore
 */
export async function saveChatMessageToFirestore(userId: string, role: 'user' | 'model', content: string, model: string): Promise<void> {
  const path = 'chatHistory';
  try {
    await addDoc(collection(db, 'chatHistory'), {
      userId,
      role,
      content,
      model,
      createdAt: new Date().toISOString(),
      timestamp: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

/**
 * Stores audio transcription in Firestore
 */
export async function saveTranscriptionToFirestore(userId: string, text: string, audioTitle: string): Promise<void> {
  const path = 'transcriptions';
  try {
    await addDoc(collection(db, 'transcriptions'), {
      userId,
      text,
      audioTitle,
      createdAt: new Date().toISOString(),
      timestamp: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

/**
 * Stores or updates user profile in Firestore
 */
export async function saveUserProfileToFirestore(user: User): Promise<void> {
  const path = `users/${user.id}`;
  try {
    await setDoc(doc(db, 'users', user.id), {
      id: user.id,
      name: user.name,
      role: user.role,
      avatar: user.avatar,
      email: user.email || auth.currentUser?.email || '',
      updatedAt: new Date().toISOString(),
    }, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
