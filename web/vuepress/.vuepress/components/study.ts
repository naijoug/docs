import { onMounted, onUnmounted, ref } from "vue";

export type Rating = "retry" | "done";
type RecordEntry = { rating: Rating; attempts: number; due: number; streak: number };

export function useProgress(group: string) {
  const key = "naijoug.study.v1." + group;
  const records = ref<Record<string, RecordEntry>>({});
  const saved = ref(true);
  const now = ref(0);
  function load() {
    now.value = Date.now();
    try {
      const stored = JSON.parse(localStorage.getItem(key) || "{}");
      const parsed: Record<string, RecordEntry> = Object.create(null);
      for (const [id, entry] of Object.entries(stored as Record<string, RecordEntry>)) {
        if (
          entry &&
          ["retry", "done"].includes(entry.rating) &&
          [entry.due, entry.attempts, entry.streak].every(Number.isFinite)
        )
          parsed[id] = entry;
      }
      records.value = parsed;
    } catch {
      saved.value = false;
    }
  }
  function sync(e: StorageEvent) {
    if (e.key === key || e.key === null) load();
  }
  function clock() {
    now.value = Date.now();
  }
  onMounted(() => {
    load();
    window.addEventListener("storage", sync);
    window.addEventListener("focus", clock);
  });
  onUnmounted(() => {
    window.removeEventListener("storage", sync);
    window.removeEventListener("focus", clock);
  });
  function mark(id: string, rating: Rating | null) {
    const old = records.value[id];
    now.value = Date.now();
    if (rating) {
      const streak = rating === "retry" ? 0 : (old?.streak || 0) + 1;
      const days = [1, 3, 7, 14, 30][Math.min(streak, 4)];
      records.value[id] = {
        rating,
        streak,
        attempts: (old?.attempts || 0) + 1,
        due: now.value + days * 86400000,
      };
    } else delete records.value[id];
    try {
      localStorage.setItem(key, JSON.stringify(records.value));
      saved.value = true;
    } catch {
      saved.value = false;
    }
  }
  return { records, saved, now, mark };
}
