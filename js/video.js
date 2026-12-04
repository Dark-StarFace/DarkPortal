import {
  getSettings,
  saveSettings,
  listVideos,
  getVideoRecord,
  hourKey,
} from "./storage.js";

/**
 * Performance-first wallpaper engine for video + image.
 */
export function createVideoEngine(videoEl, { onChange, imageEl } = {}) {
  let objectUrl = null;
  let currentId = null;
  let currentKind = "video";
  let ready = false;
  let saveTimer = null;

  function revoke() {
    if (objectUrl) {
      URL.revokeObjectURL(objectUrl);
      objectUrl = null;
    }
  }

  function showVideo() {
    videoEl.hidden = false;
    if (imageEl) {
      imageEl.hidden = true;
      imageEl.removeAttribute("src");
    }
  }

  function showImage() {
    videoEl.hidden = true;
    videoEl.pause();
    videoEl.removeAttribute("src");
    videoEl.load();
    if (imageEl) imageEl.hidden = false;
  }

  async function persistPlayback(extra = {}) {
    if (!currentId) return;
    const time = currentKind === "video" && Number.isFinite(videoEl.currentTime)
      ? videoEl.currentTime
      : 0;
    await saveSettings({
      lastVideoId: currentId,
      lastVideoTime: time,
      ...extra,
    });
  }

  function schedulePersist() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      persistPlayback().catch(() => {});
    }, 800);
  }

  function pickSequential(ids, index) {
    if (!ids.length) return { id: null, index: 0 };
    const next = ((index % ids.length) + ids.length) % ids.length;
    return { id: ids[next], index: next };
  }

  function pickRandom(ids, avoidId) {
    if (!ids.length) return null;
    if (ids.length === 1) return ids[0];
    let id = ids[Math.floor(Math.random() * ids.length)];
    let guard = 0;
    while (id === avoidId && guard < 6) {
      id = ids[Math.floor(Math.random() * ids.length)];
      guard += 1;
    }
    return id;
  }

  async function resolveTarget(videos, settings) {
    const ids = videos.map((v) => v.id);
    if (!ids.length) return { id: null, settingsPatch: {} };

    if (settings.cycleMode === "lock") {
      const locked =
        settings.lockedVideoId && ids.includes(settings.lockedVideoId)
          ? settings.lockedVideoId
          : settings.lastVideoId && ids.includes(settings.lastVideoId)
            ? settings.lastVideoId
            : ids[0];
      return {
        id: locked,
        settingsPatch: { lockedVideoId: locked },
        resume: true,
      };
    }

    if (settings.cycleMode === "hourly") {
      const nowKey = hourKey();
      const sameHour = settings.lastHourKey === nowKey;
      if (sameHour && settings.lastVideoId && ids.includes(settings.lastVideoId)) {
        return {
          id: settings.lastVideoId,
          settingsPatch: {},
          resume: true,
        };
      }

      let id;
      let sequentialIndex = settings.sequentialIndex || 0;
      if (settings.cycleOrder === "random") {
        id = pickRandom(ids, settings.lastVideoId);
      } else {
        const advanced = pickSequential(ids, sequentialIndex + 1);
        id = advanced.id;
        sequentialIndex = advanced.index;
      }
      return {
        id,
        settingsPatch: {
          lastHourKey: nowKey,
          sequentialIndex,
          lockedVideoId: id,
        },
        resume: false,
      };
    }

    let id;
    let sequentialIndex = settings.sequentialIndex || 0;
    if (settings.cycleOrder === "random") {
      id = pickRandom(ids, settings.lastVideoId);
    } else {
      const advanced = pickSequential(ids, sequentialIndex + 1);
      id = advanced.id;
      sequentialIndex = advanced.index;
    }
    return {
      id,
      settingsPatch: {
        sequentialIndex,
        lockedVideoId: id,
      },
      resume: false,
    };
  }

  async function attach(id, { resume = false, time = 0 } = {}) {
    const record = await getVideoRecord(id);
    if (!record?.blob) throw new Error("Media missing");

    revoke();
    objectUrl = URL.createObjectURL(record.blob);
    currentId = id;
    currentKind = record.kind === "image" ? "image" : "video";
    ready = false;

    if (currentKind === "image") {
      if (!imageEl) throw new Error("Image element missing");
      showImage();
      await new Promise((resolve, reject) => {
        const onReady = () => {
          cleanup();
          resolve();
        };
        const onError = () => {
          cleanup();
          reject(new Error("Image failed to load"));
        };
        const cleanup = () => {
          imageEl.removeEventListener("load", onReady);
          imageEl.removeEventListener("error", onError);
        };
        imageEl.addEventListener("load", onReady, { once: true });
        imageEl.addEventListener("error", onError, { once: true });
        imageEl.src = objectUrl;
      });
      ready = true;
      onChange?.({ id, name: record.name, kind: "image" });
      return;
    }

    showVideo();
    videoEl.pause();
    videoEl.removeAttribute("src");
    videoEl.load();
    videoEl.muted = true;
    videoEl.defaultMuted = true;
    videoEl.playsInline = true;
    videoEl.loop = true;
    videoEl.preload = "auto";
    videoEl.src = objectUrl;

    await new Promise((resolve, reject) => {
      const onReady = () => {
        cleanup();
        resolve();
      };
      const onError = () => {
        cleanup();
        reject(videoEl.error || new Error("Video failed to load"));
      };
      const cleanup = () => {
        videoEl.removeEventListener("loadeddata", onReady);
        videoEl.removeEventListener("error", onError);
      };
      videoEl.addEventListener("loadeddata", onReady, { once: true });
      videoEl.addEventListener("error", onError, { once: true });
    });

    if (resume && time > 0.4 && Number.isFinite(time)) {
      try {
        const duration = videoEl.duration;
        const target = Number.isFinite(duration) && duration > 0
          ? Math.min(time, Math.max(duration - 0.25, 0))
          : time;
        videoEl.currentTime = target;
      } catch {
        // ignore seek errors
      }
    } else {
      videoEl.currentTime = 0;
    }

    ready = true;
    if (!document.hidden && !prefersReducedMotion()) {
      try {
        await videoEl.play();
      } catch {
        // muted autoplay should work
      }
    } else if (prefersReducedMotion()) {
      videoEl.pause();
    }

    onChange?.({ id, name: record.name, kind: "video" });
  }

  async function boot() {
    const [settings, videos] = await Promise.all([getSettings(), listVideos()]);
    if (!videos.length) {
      currentId = null;
      currentKind = "video";
      revoke();
      videoEl.removeAttribute("src");
      videoEl.load();
      if (imageEl) {
        imageEl.removeAttribute("src");
        imageEl.hidden = true;
      }
      videoEl.hidden = false;
      onChange?.({ id: null, name: null });
      return settings;
    }

    const target = await resolveTarget(videos, settings);
    const resumeTime =
      target.resume && target.id === settings.lastVideoId
        ? settings.lastVideoTime || 0
        : 0;

    await attach(target.id, {
      resume: Boolean(target.resume),
      time: resumeTime,
    });

    await saveSettings({
      ...target.settingsPatch,
      lastVideoId: target.id,
      lastVideoTime: currentKind === "video" ? resumeTime : 0,
    });

    return getSettings();
  }

  async function playId(id, { lock = false } = {}) {
    await attach(id, { resume: false, time: 0 });
    const patch = {
      lastVideoId: id,
      lastVideoTime: 0,
      lockedVideoId: id,
    };
    if (lock) patch.cycleMode = "lock";
    await saveSettings(patch);
  }

  async function refreshAfterLibraryChange() {
    return boot();
  }

  function prefersReducedMotion() {
    try {
      return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    } catch {
      return false;
    }
  }

  function handleVisibility() {
    if (currentKind !== "video") return;
    if (document.hidden || prefersReducedMotion()) {
      if (ready) {
        videoEl.pause();
        persistPlayback().catch(() => {});
      }
      return;
    }
    if (ready) {
      videoEl.play().catch(() => {});
    }
  }

  videoEl.addEventListener("timeupdate", schedulePersist);
  videoEl.addEventListener("pause", () => persistPlayback().catch(() => {}));
  document.addEventListener("visibilitychange", handleVisibility);
  window.addEventListener("pagehide", () => {
    if (currentKind === "video") {
      videoEl.pause();
      persistPlayback().catch(() => {});
    }
  });

  return {
    boot,
    playId,
    refreshAfterLibraryChange,
    getCurrentId: () => currentId,
    getCurrentKind: () => currentKind,
    destroy() {
      clearTimeout(saveTimer);
      document.removeEventListener("visibilitychange", handleVisibility);
      revoke();
    },
  };
}
