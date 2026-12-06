import { useCallback, useEffect, useRef } from "react";
import { AUDIO_ASSETS } from "../game/assets";
import { useAppStore } from "../store/useAppStore";

const MUSIC_VOLUME = 0.14;
const ENTRY_MUSIC_VOLUME = 0.035;
const AUDIO_RESET_EVENT = "tejiendo:audio-reset";
const AUDIO_RESUME_EVENT = "tejiendo:audio-resume";
const activeAudio = new Set<HTMLAudioElement>();
let villageAudioSuspended = false;

export function suspendVillageAudio() {
  villageAudioSuspended = true;
  window.dispatchEvent(new Event(AUDIO_RESET_EVENT));
  return () => {
    villageAudioSuspended = false;
    window.dispatchEvent(new Event(AUDIO_RESUME_EVENT));
  };
}

interface AudioDirectorOptions {
  started: boolean;
}

export function useAudioDirector({ started }: AudioDirectorOptions) {
  const musicRef = useRef<HTMLAudioElement | null>(null);
  const doorRef = useRef<HTMLAudioElement | null>(null);
  const zoomRef = useRef<HTMLAudioElement | null>(null);
  const musicFadeFrame = useRef<number | undefined>(undefined);

  const fadeMusic = useCallback((targetVolume: number, duration: number) => {
    const music = musicRef.current;
    if (!music) return;

    window.cancelAnimationFrame(musicFadeFrame.current ?? 0);
    const initialVolume = music.volume;
    const startedAt = performance.now();

    const step = (now: number) => {
      const progress = Math.min((now - startedAt) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      music.volume = initialVolume + (targetVolume - initialVolume) * eased;

      if (progress < 1) {
        musicFadeFrame.current = window.requestAnimationFrame(step);
      }
    };

    musicFadeFrame.current = window.requestAnimationFrame(step);
  }, []);

  useEffect(() => {
    const music = new Audio();
    const door = new Audio();
    const zoom = new Audio();
    const audioLayers = [music, door, zoom] as const;
    let disposed = false;
    let waitingForPlaybackUnlock = false;

    music.loop = true;
    music.preload = "auto";
    music.volume = MUSIC_VOLUME;
    door.preload = "auto";
    door.volume = 0.52;
    zoom.preload = "auto";
    zoom.volume = 0.42;

    musicRef.current = music;
    doorRef.current = door;
    zoomRef.current = zoom;
    audioLayers.forEach((audio) => activeAudio.add(audio));

    const pauseInstance = () => {
      window.cancelAnimationFrame(musicFadeFrame.current ?? 0);
      music.pause();
      door.pause();
      zoom.pause();
      door.currentTime = 0;
      zoom.currentTime = 0;
    };

    const removePlaybackUnlock = () => {
      if (!waitingForPlaybackUnlock) return;
      waitingForPlaybackUnlock = false;
      window.removeEventListener("click", unlockPlayback);
      window.removeEventListener("keydown", unlockPlayback);
    };

    const unlockPlayback = () => {
      removePlaybackUnlock();
      startMusic();
    };

    const waitForPlaybackUnlock = () => {
      if (
        disposed ||
        villageAudioSuspended ||
        waitingForPlaybackUnlock ||
        useAppStore.getState().muted
      ) {
        return;
      }
      waitingForPlaybackUnlock = true;
      window.addEventListener("click", unlockPlayback, { once: true });
      window.addEventListener("keydown", unlockPlayback, { once: true });
    };

    const startMusic = () => {
      if (disposed || villageAudioSuspended || useAppStore.getState().muted)
        return;
      if (!music.src) {
        music.src = AUDIO_ASSETS.titleMusic;
        door.src = AUDIO_ASSETS.doorOpen;
        zoom.src = AUDIO_ASSETS.doorZoom;
      }
      music.muted = false;
      void music.play().catch(waitForPlaybackUnlock);
    };

    const applyMutedState = (isMuted: boolean) => {
      activeAudio.forEach((audio) => {
        audio.muted = isMuted;
        if (isMuted) audio.pause();
      });

      if (isMuted) {
        removePlaybackUnlock();
        pauseInstance();
        return;
      }

      startMusic();
    };

    window.dispatchEvent(new Event(AUDIO_RESET_EVENT));
    window.addEventListener(AUDIO_RESET_EVENT, pauseInstance);
    window.addEventListener(AUDIO_RESUME_EVENT, startMusic);

    const unsubscribe = useAppStore.subscribe((state, previousState) => {
      if (state.muted !== previousState.muted) {
        applyMutedState(state.muted);
      }
    });

    // Only the live mount should start media requests after a StrictMode remount.
    queueMicrotask(() => {
      if (!disposed) applyMutedState(useAppStore.getState().muted);
    });

    return () => {
      disposed = true;
      unsubscribe();
      window.removeEventListener(AUDIO_RESET_EVENT, pauseInstance);
      window.removeEventListener(AUDIO_RESUME_EVENT, startMusic);
      removePlaybackUnlock();
      pauseInstance();
      audioLayers.forEach((audio) => {
        activeAudio.delete(audio);
        if (audio.src) {
          audio.removeAttribute("src");
          audio.load();
        }
      });
      musicRef.current = null;
      doorRef.current = null;
      zoomRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (started) fadeMusic(MUSIC_VOLUME, 700);
  }, [fadeMusic, started]);

  const playEntrySounds = useCallback(() => {
    if (useAppStore.getState().muted) return;

    const music = musicRef.current;
    const door = doorRef.current;
    const zoom = zoomRef.current;

    if (music) void music.play().catch(() => undefined);

    if (door) {
      door.currentTime = 0;
      void door.play().catch(() => undefined);
    }

    if (zoom) {
      zoom.currentTime = 0;
      void zoom.play().catch(() => undefined);
    }

    fadeMusic(ENTRY_MUSIC_VOLUME, 1250);
  }, [fadeMusic]);

  return { playEntrySounds };
}
