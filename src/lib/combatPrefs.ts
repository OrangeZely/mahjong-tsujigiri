"use client";

import { useSyncExternalStore } from "react";

const KEY = "tsujigiri_gentle_effects";
const SOUND_KEY = "tsujigiri_combat_sound_off";
const HAPTIC_KEY = "tsujigiri_combat_haptic_off";
const EVENT = "tsujigiri_effects_changed";
const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
const unsaved = new Map<string, boolean>();

function readFlag(key: string) {
  const value = unsaved.get(key);
  if (value !== undefined) return value;
  try { return localStorage.getItem(key) === "1"; } catch { return false; }
}

function writeFlag(key: string, value: boolean) {
  try {
    localStorage.setItem(key, value ? "1" : "0");
    unsaved.delete(key);
  } catch { unsaved.set(key, value); }
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(listener: () => void) {
  window.addEventListener(EVENT, listener);
  window.addEventListener("storage", listener);
  return () => {
    window.removeEventListener(EVENT, listener);
    window.removeEventListener("storage", listener);
  };
}

function subscribeSystem(listener: () => void) {
  const query = window.matchMedia(REDUCED_MOTION);
  query.addEventListener("change", listener);
  return () => query.removeEventListener("change", listener);
}

function readSystem() {
  return window.matchMedia(REDUCED_MOTION).matches;
}

export function useCombatEffects() {
  const gentle = useSyncExternalStore(subscribe, () => readFlag(KEY), () => false);
  const soundOff = useSyncExternalStore(subscribe, () => readFlag(SOUND_KEY), () => false);
  const hapticOff = useSyncExternalStore(subscribe, () => readFlag(HAPTIC_KEY), () => false);
  // サーバー描画と最初のクライアント描画を揃え、OS設定はその直後に反映する。
  const systemReduced = useSyncExternalStore(subscribeSystem, readSystem, () => false);
  return {
    gentle,
    setGentle: (value: boolean) => writeFlag(KEY, value),
    reduced: gentle || !!systemReduced,
    systemReduced: !!systemReduced,
    sound: !soundOff,
    setSound: (value: boolean) => writeFlag(SOUND_KEY, !value),
    haptic: !hapticOff,
    setHaptic: (value: boolean) => writeFlag(HAPTIC_KEY, !value),
  };
}
