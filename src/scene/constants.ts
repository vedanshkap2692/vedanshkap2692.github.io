import { useSyncExternalStore } from 'react'

// The constants of the universe, as far as this desk is concerned: the
// physics on the landing set reads them every frame, the panel writes them.

export type Constants = { gravity: number; timeScale: number; chaos: boolean }

export const EARTH = 9.81

let state: Constants = { gravity: EARTH, timeScale: 1, chaos: false }
const listeners = new Set<() => void>()

function set(patch: Partial<Constants>) {
  state = { ...state, ...patch }
  listeners.forEach((l) => l())
}

export const setGravity = (gravity: number) => set({ gravity })
export const setTimeScale = (timeScale: number) => set({ timeScale })
export const setChaos = (chaos: boolean) => set({ chaos })
export const getConstants = () => state

function subscribe(fn: () => void) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

export function useConstants() {
  return useSyncExternalStore(subscribe, getConstants, getConstants)
}
