import { useSyncExternalStore } from "react";
import { tick,type Data } from "./model";
import { key,read,save } from "./services/storage";
let data = read();
const listeners = new Set<() => void>();
function refresh() {
  data = read();
  listeners.forEach((fn) => fn());
}
window.addEventListener("storage", (e) => {
  if (e.key === key) refresh();
});
window.addEventListener("storage-pref", refresh);
export function useData() {
  return useSyncExternalStore(
    (fn) => {
      listeners.add(fn);
      return () => {
        listeners.delete(fn);
      };
    },
    () => data,
  );
}
export async function change(fn: (d: Data) => void) {
  const run = () => {
    const d = read(),
      old = JSON.stringify(d);
    fn(d);
    const next = JSON.stringify(d);
    if (next !== old) {
      save(d);
      refresh();
    }
  };
  if (navigator.locks) await navigator.locks.request(key, run);
  else run();
}
setInterval(() => {
  void change((d) => d.tables.forEach((t) => tick(d, t)));
}, 2000);
