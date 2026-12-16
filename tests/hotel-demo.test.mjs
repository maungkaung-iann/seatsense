import test from "node:test";
import assert from "node:assert/strict";
import { resetHotelDemo } from "../src/simulation/hotelDemo.ts";
import { assignable, faults, manual, seed, tick } from "../src/model.ts";

test("breakfast reset restores the presentation and keeps accounts", () => {
  const d = seed();
  d.accounts.push({ id: "presenter", admin: true, developer: true });
  for (let rehearsal = 0; rehearsal < 2; rehearsal++) {
    resetHotelDemo(d);
    assert.equal(d.offset, 0);
    assert.equal(d.tables.length, 12);
    assert.equal(d.accounts.at(-1).id, "presenter");
    assert.equal(d.tables[4].occupancy_status, "一時離席");
    const review = d.tables[6];
    tick(d, review);
    assert.equal(review.occupancy_status, "確認必要");
    assert.equal(d.notices.filter(n => n.table === "A07").length, 1);
    for (const table of d.tables.filter(t => t.camera_id === "C03")) {
      assert.ok(table.errors.includes(faults[0]));
      assert.equal(assignable(table), false);
    }
    assert.equal(d.tables[9].occupancy_status, "使用中");
    manual(d, review, 0, "staff");
    assert.equal(assignable(review), true);
    d.offset = 120000;
  }
});
