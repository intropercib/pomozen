import {
  useCallback,
  useEffect,
  useLynxGlobalEventListener,
  useRef,
  useState,
} from '@lynx-js/react';
import { useApp } from '../state/AppContext.jsx';
import { storageAdapter } from '../services/storageAdapter.js';
import { notificationAdapter } from '../services/notificationAdapter.js';
import { hapticsAdapter } from '../services/hapticsAdapter.js';
import { audioAdapter } from '../services/audioAdapter.js';
import {
  TRANSITION_SECONDS,
  computeProgress,
  computeRemainingSeconds,
} from '../domain/timerEngine.js';
import {
  getDurationForMode,
  getNextBreakMode,
} from '../domain/cycleManager.js';

const TIMER_SNAPSHOT_KEY = 'pomozen:timerSnapshot:v1';

export function useTimer() {
  const { settings, updateSettings, addSession, navigate } = useApp();
  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  const [mode, setMode] = useState('focus'); // 'focus' | 'shortBreak' | 'longBreak'
  const [status, setStatus] = useState('idle'); // 'idle' | 'running' | 'paused' | 'complete' | 'transition'
  const [remainingSeconds, setRemainingSeconds] = useState(
    settings.durations.focus,
  );
  const [completedFocusCount, setCompletedFocusCount] = useState(0);

  const endTimestampRef = useRef(null);
  const intervalRef = useRef(null);

  const totalDuration =
    status === 'transition'
      ? TRANSITION_SECONDS
      : getDurationForMode(mode, settings.durations);

  const progress =
    status === 'complete'
      ? 1
      : computeProgress(remainingSeconds, totalDuration);

  const persistSnapshot = useCallback(
    (nextMode, nextStatus, endMs, remSec, count) => {
      storageAdapter.setJSON(TIMER_SNAPSHOT_KEY, {
        mode: nextMode,
        status: nextStatus,
        endTimestampMs: endMs,
        remainingSeconds: remSec,
        completedFocusCount: count,
      });
    },
    [],
  );

  const clearTick = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const syncMusicForRunning = useCallback(
    (shouldPlay) => {
      const cur = settingsRef.current;
      if (shouldPlay && cur.selectedSound) {
        const started = audioAdapter.play(cur.selectedSound, cur.soundVolume);
        if (cur.isSoundPlaying !== started) {
          updateSettings({ isSoundPlaying: started });
        }
      } else if (!shouldPlay) {
        audioAdapter.pause();
        if (cur.isSoundPlaying) {
          updateSettings({ isSoundPlaying: false });
        }
      }
    },
    [updateSettings],
  );

  const completeCurrentSession = useCallback(
    (activeMode, activeStatus, focusCount) => {
      const cur = settingsRef.current;
      clearTick();
      endTimestampRef.current = null;
      notificationAdapter.cancelScheduled();
      hapticsAdapter.impact(cur.haptics, 'heavy');

      if (activeStatus === 'transition') {
        const breakDur = getDurationForMode(activeMode, cur.durations);
        const endMs = Date.now() + breakDur * 1000;
        endTimestampRef.current = endMs;
        setStatus('running');
        setRemainingSeconds(breakDur);
        notificationAdapter.scheduleSessionEnd(
          endMs,
          activeMode,
          cur.sessionAlerts,
        );
        syncMusicForRunning(true);
        persistSnapshot(activeMode, 'running', endMs, breakDur, focusCount);
        return;
      }

      const planned = getDurationForMode(activeMode, cur.durations);
      addSession({
        id: `sess_${Date.now()}`,
        mode: activeMode,
        plannedDurationSec: planned,
        actualDurationSec: planned,
        completedAt: new Date().toISOString(),
        taskId: null,
      });

      if (activeMode === 'focus') {
        const nextCount = focusCount + 1;
        setCompletedFocusCount(nextCount);

        if (cur.autoStartBreaks) {
          const nextBreak = getNextBreakMode(nextCount, cur.longBreakEvery);
          const endMs = Date.now() + TRANSITION_SECONDS * 1000;
          endTimestampRef.current = endMs;
          setMode(nextBreak);
          setStatus('transition');
          setRemainingSeconds(TRANSITION_SECONDS);
          syncMusicForRunning(false);
          persistSnapshot(
            nextBreak,
            'transition',
            endMs,
            TRANSITION_SECONDS,
            nextCount,
          );
          return;
        }

        syncMusicForRunning(false);
        setStatus('complete');
        setRemainingSeconds(0);
        persistSnapshot(activeMode, 'complete', null, 0, nextCount);
      } else {
        if (cur.autoStartFocus) {
          const focusDur = cur.durations.focus;
          const endMs = Date.now() + focusDur * 1000;
          endTimestampRef.current = endMs;
          setMode('focus');
          setStatus('running');
          setRemainingSeconds(focusDur);
          notificationAdapter.scheduleSessionEnd(
            endMs,
            'focus',
            cur.sessionAlerts,
          );
          syncMusicForRunning(true);
          persistSnapshot('focus', 'running', endMs, focusDur, focusCount);
          return;
        }
        syncMusicForRunning(false);
        setStatus('complete');
        setRemainingSeconds(0);
        persistSnapshot(activeMode, 'complete', null, 0, focusCount);
      }
    },
    [addSession, clearTick, persistSnapshot, syncMusicForRunning],
  );

  // Hydrate persisted timer snapshot on mount for crash/background recovery
  useEffect(() => {
    let cancelled = false;
    async function restoreSnapshot() {
      const snap = await storageAdapter.getJSON(TIMER_SNAPSHOT_KEY, null);
      if (cancelled || !snap) return;
      if (typeof snap.completedFocusCount === 'number') {
        setCompletedFocusCount(snap.completedFocusCount);
      }
      if (snap.mode) {
        setMode(snap.mode);
      }
      if (snap.status === 'running' || snap.status === 'transition') {
        const rem = computeRemainingSeconds(snap.endTimestampMs);
        if (rem > 0) {
          endTimestampRef.current = snap.endTimestampMs;
          setStatus(snap.status);
          setRemainingSeconds(rem);
        } else {
          completeCurrentSession(
            snap.mode || 'focus',
            snap.status,
            snap.completedFocusCount || 0,
          );
        }
      } else if (
        snap.status === 'paused' &&
        typeof snap.remainingSeconds === 'number'
      ) {
        setStatus('paused');
        setRemainingSeconds(snap.remainingSeconds);
      }
    }
    restoreSnapshot();
    return () => {
      cancelled = true;
    };
  }, [completeCurrentSession]);

  // Reconcile countdown immediately when Lynx container returns to foreground
  useLynxGlobalEventListener('onShow', () => {
    if (
      (status === 'running' || status === 'transition') &&
      endTimestampRef.current
    ) {
      const rem = computeRemainingSeconds(endTimestampRef.current);
      if (rem <= 0) {
        completeCurrentSession(mode, status, completedFocusCount);
      } else {
        setRemainingSeconds(rem);
      }
    }
  });

  // Sync idle remainingSeconds when user updates durations in Timer customization
  useEffect(() => {
    if (status === 'idle') {
      setRemainingSeconds(getDurationForMode(mode, settings.durations));
    }
  }, [settings.durations, mode, status]);

  // Active tick loop driven by endTimestampRef
  useEffect(() => {
    if (status !== 'running' && status !== 'transition') {
      clearTick();
      return;
    }

    const tick = () => {
      const rem = computeRemainingSeconds(endTimestampRef.current);
      if (rem <= 0) {
        completeCurrentSession(mode, status, completedFocusCount);
      } else {
        setRemainingSeconds(rem);
      }
    };

    tick();
    intervalRef.current = setInterval(tick, 250);
    return clearTick;
  }, [status, mode, completedFocusCount, clearTick, completeCurrentSession]);

  const start = useCallback(() => {
    const cur = settingsRef.current;
    hapticsAdapter.impact(cur.haptics, 'light');
    const dur =
      status === 'paused'
        ? remainingSeconds
        : getDurationForMode(mode, cur.durations);
    const endMs = Date.now() + dur * 1000;
    endTimestampRef.current = endMs;
    setStatus('running');
    setRemainingSeconds(dur);
    notificationAdapter.scheduleSessionEnd(endMs, mode, cur.sessionAlerts);
    syncMusicForRunning(true);
    persistSnapshot(mode, 'running', endMs, dur, completedFocusCount);
  }, [
    completedFocusCount,
    mode,
    persistSnapshot,
    remainingSeconds,
    status,
    syncMusicForRunning,
  ]);

  const pause = useCallback(() => {
    const cur = settingsRef.current;
    hapticsAdapter.impact(cur.haptics, 'light');
    const rem =
      computeRemainingSeconds(endTimestampRef.current) || remainingSeconds;
    endTimestampRef.current = null;
    clearTick();
    notificationAdapter.cancelScheduled();
    syncMusicForRunning(false);
    setStatus('paused');
    setRemainingSeconds(rem);
    persistSnapshot(mode, 'paused', null, rem, completedFocusCount);
  }, [
    clearTick,
    completedFocusCount,
    mode,
    persistSnapshot,
    remainingSeconds,
    syncMusicForRunning,
  ]);

  const switchMode = useCallback(
    (nextMode) => {
      const cur = settingsRef.current;
      hapticsAdapter.impact(cur.haptics, 'light');
      clearTick();
      endTimestampRef.current = null;
      notificationAdapter.cancelScheduled();
      syncMusicForRunning(false);
      const dur = getDurationForMode(nextMode, cur.durations);
      setMode(nextMode);
      setStatus('idle');
      setRemainingSeconds(dur);
      persistSnapshot(nextMode, 'idle', null, dur, completedFocusCount);
    },
    [clearTick, completedFocusCount, persistSnapshot, syncMusicForRunning],
  );

  const handlePrimaryAction = useCallback(() => {
    const cur = settingsRef.current;
    if (status === 'idle' || status === 'paused') {
      start();
    } else if (status === 'running') {
      pause();
    } else if (status === 'transition') {
      completeCurrentSession(mode, 'transition', completedFocusCount);
    } else if (status === 'complete') {
      if (mode === 'focus') {
        const nextBreak = getNextBreakMode(
          completedFocusCount,
          cur.longBreakEvery,
        );
        switchMode(nextBreak);
      } else {
        switchMode('focus');
      }
    }
  }, [
    completedFocusCount,
    completeCurrentSession,
    mode,
    pause,
    start,
    status,
    switchMode,
  ]);

  const handleSecondaryAction = useCallback(() => {
    const cur = settingsRef.current;
    hapticsAdapter.impact(cur.haptics, 'light');
    if (status === 'idle') {
      if (mode === 'focus') {
        navigate('timerCustomization');
      } else {
        switchMode('focus');
      }
      return;
    }

    if (status === 'running' && mode === 'focus') {
      const planned = getDurationForMode('focus', cur.durations);
      const elapsed = Math.max(1, planned - remainingSeconds);
      clearTick();
      endTimestampRef.current = null;
      notificationAdapter.cancelScheduled();
      syncMusicForRunning(false);
      addSession({
        id: `sess_${Date.now()}`,
        mode: 'focus',
        plannedDurationSec: planned,
        actualDurationSec: elapsed,
        completedAt: new Date().toISOString(),
        taskId: null,
      });
      const nextCount = completedFocusCount + 1;
      setCompletedFocusCount(nextCount);

      if (cur.autoStartBreaks) {
        const nextBreak = getNextBreakMode(nextCount, cur.longBreakEvery);
        const endMs = Date.now() + TRANSITION_SECONDS * 1000;
        endTimestampRef.current = endMs;
        setMode(nextBreak);
        setStatus('transition');
        setRemainingSeconds(TRANSITION_SECONDS);
        persistSnapshot(
          nextBreak,
          'transition',
          endMs,
          TRANSITION_SECONDS,
          nextCount,
        );
        return;
      }

      setStatus('complete');
      setRemainingSeconds(0);
      persistSnapshot('focus', 'complete', null, 0, nextCount);
      return;
    }

    if (status === 'complete' || status === 'transition') {
      switchMode('focus');
      return;
    }

    // paused or running break -> End session / End break -> reset to idle
    switchMode(mode);
  }, [
    addSession,
    clearTick,
    completedFocusCount,
    mode,
    navigate,
    persistSnapshot,
    remainingSeconds,
    status,
    switchMode,
    syncMusicForRunning,
  ]);

  return {
    mode,
    status,
    remainingSeconds,
    progress,
    completedFocusCount,
    switchMode,
    handlePrimaryAction,
    handleSecondaryAction,
  };
}
