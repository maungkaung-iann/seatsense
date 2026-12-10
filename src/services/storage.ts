import { seed,type Data } from "../model";
export const key = "buffet-floor-v1";
export function read(): Data {
  const json = localStorage.getItem(key);
  if (json) return JSON.parse(json);
  const initial = seed();
  save(initial);
  return initial;
}
export function save(data: Data) {
  localStorage.setItem(key, JSON.stringify(data));
}
