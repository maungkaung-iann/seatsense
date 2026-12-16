import { fault, faults, manual, now, seats, seed, tick, type Data } from "../model.ts";

// Replay a fictional breakfast service through the same transitions as the simulator.
export function resetHotelDemo(data: Data) {
  const floor = seed();
  floor.floor = "朝食ビュッフェ";
  floor.cameraAreas = { C01: "窓際席", C02: "料理台側", C03: "入口側" };
  floor.notices = [];
  floor.offset = -23 * 60000;
  const review = floor.tables[6];
  manual(floor, review, 1, "デモ担当");
  seats(floor, review, false, false);
  floor.offset = -12 * 60000;
  tick(floor, review);
  floor.offset = 0;
  tick(floor, review);
  const temporary = floor.tables[4];
  temporary.last_updated_at = now(floor) - 2 * 60000;
  fault(floor, floor.tables[9], faults[0]);
  // Keep the current demo accounts, including any account presenting this session.
  Object.assign(data, floor, { accounts: data.accounts });
}
