import test from "node:test";
import assert from "node:assert/strict";
import {
  seed,
  seats,
  assignable,
  tick,
  manual,
  fault,
  faults,
} from "../src/model.ts";
test("independent seat timers and interrupted pending detection", () => {
  const d = seed(),
    t = d.tables[0];
  seats(d, t, true, false);
  assert.equal(assignable(t), false);
  d.offset += 120000;
  seats(d, t, false, true);
  d.offset += 61000;
  tick(d, t);
  assert.equal(t.occupancy_status, "空席");
  d.offset += 120000;
  tick(d, t);
  assert.equal(t.occupancy_status, "使用中");
});
test("absence thresholds, return and manual release", () => {
  const d = seed(),
    t = d.tables[1];
  seats(d, t, false, false);
  d.offset += 599000;
  tick(d, t);
  assert.equal(t.occupancy_status, "使用中");
  d.offset += 1000;
  tick(d, t);
  assert.equal(t.occupancy_status, "一時離席");
  d.offset += 600000;
  tick(d, t);
  assert.equal(t.occupancy_status, "確認必要");
  d.offset += 600000;
  tick(d, t);
  assert.equal(t.occupancy_status, "確認必要");
  seats(d, t, false, true);
  assert.equal(t.occupancy_status, "使用中");
  manual(d, t, 0, "staff");
  assert.equal(assignable(t), true);
});
test("faults preserve state and lamp control is independent", () => {
  const d = seed(),
    t = d.tables[6];
  manual(d, t, 2, "staff");
  assert.equal(t.occupancy_status, "確認必要");
  fault(d, t, faults[0]);
  manual(d, t, 3, "staff");
  assert.equal(t.requested_lamp_output, "消灯");
  d.offset += 3600000;
  tick(d, t);
  assert.equal(t.occupancy_status, "確認必要");
  fault(d, t, faults[0]);
  assert.equal(t.requested_lamp_output, "赤");
  fault(d, t, faults[2]);
  manual(d, t, 2, "staff");
  assert.equal(t.reported_lamp_output, "応答なし");
});
