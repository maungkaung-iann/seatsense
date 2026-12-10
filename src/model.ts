export const states = ["空席", "使用中", "一時離席", "確認必要"] as const;
export type Status = (typeof states)[number];
export const colors = ["#34C759", "#E5E5EA", "#FFCC00", "#FF3B30"];
export const faults = [
  "カメラ接続エラー",
  "AI検知エラー",
  "ランプ制御エラー",
  "端末接続エラー",
  "サーバー接続エラー",
  "通信エラー",
];
export const actions = [
  "空席にする",
  "使用中にする",
  "ランプを消灯する",
  "自動制御に戻す",
];
export const messages = [
  "お客様が退席し、テーブルの準備が完了しましたか？",
  "このテーブルを使用中に変更しますか？",
  "ランプの自動制御を停止し、消灯しますか？",
  "ランプの自動制御を再開しますか？",
];
export interface Entry {
  id: string;
  table: string;
  time: number;
  actor: string;
  action: string;
  before: string;
  after: string;
}
export interface Notice {
  id: string;
  table: string;
  time: number;
  type: string;
  read: boolean;
}
export interface Table {
  table_id: string;
  floor_id: string;
  position_x: number;
  position_y: number;
  width: number;
  height: number;
  occupancy_status: Status;
  seat_1_detected: boolean;
  seat_2_detected: boolean;
  seatSince: (number | null)[];
  detection_pending: boolean;
  detection_started_at: number | null;
  absence_started_at: number | null;
  last_updated_at: number;
  camera_id: string;
  detection_available: boolean;
  lamp_control_mode: "自動" | "手動消灯中";
  requested_lamp_output: string;
  reported_lamp_output: string;
  lamp_connection_status: boolean;
  manual_override: boolean;
  status_history: Entry[];
  errors: string[];
}
export interface Account {
  id: string;
  admin: boolean;
  developer: boolean;
}
export interface Data {
  tables: Table[];
  notices: Notice[];
  accounts: Account[];
  floor: string;
  offset: number;
  system: string[];
  cameraAreas: Record<string, string>;
}
export const now = (d: Data) => Date.now() + d.offset;
export function makeTable(i: number, time: number): Table {
  return {
    table_id: "A" + String(i + 1).padStart(2, "0"),
    floor_id: "1F",
    position_x: i % 4,
    position_y: Math.floor(i / 4),
    width: 1,
    height: 1,
    occupancy_status: "空席",
    seat_1_detected: false,
    seat_2_detected: false,
    seatSince: [null, null],
    detection_pending: false,
    detection_started_at: null,
    absence_started_at: null,
    last_updated_at: time,
    camera_id: "C0" + (Math.floor(i / 4) + 1),
    detection_available: true,
    lamp_control_mode: "自動",
    requested_lamp_output: "緑",
    reported_lamp_output: "緑",
    lamp_connection_status: true,
    manual_override: false,
    status_history: [],
    errors: [],
  };
}
export function notify(d: Data, table: string, type: string) {
  d.notices.unshift({
    id: crypto.randomUUID(),
    time: now(d),
    table,
    type,
    read: false,
  });
}
export function seed(): Data {
  const time = Date.now(),
    d: Data = {
      tables: [],
      notices: [],
      floor: "ビュッフェ会場",
      offset: 0,
      system: [],
      cameraAreas: { C01: "窓側", C02: "中央", C03: "入口側" },
      accounts: ["staff", "admin", "dev"].map((id) => ({
        id,
        admin: id !== "staff",
        developer: id === "dev",
      })),
    };
  const initial = [0, 1, 1, 0, 2, 1, 3, 0, 0, 1, 0, 1];
  initial.forEach((s, i) => {
    const t = makeTable(i, time);
    t.occupancy_status = states[s];
    t.seat_1_detected = s === 1;
    if (s > 1) t.absence_started_at = time - (s === 2 ? 12 : 22) * 60000;
    lamp(t);
    d.tables.push(t);
    if (s === 3) notify(d, t.table_id, "退席の確認が必要です");
  });
  return d;
}
export const assignable = (t: Table) =>
  t.occupancy_status === "空席" &&
  !t.detection_pending &&
  t.detection_available;
function lamp(t: Table) {
  t.requested_lamp_output =
    t.manual_override || !t.detection_available
      ? "消灯"
      : ["緑", "消灯", "黄", "赤"][states.indexOf(t.occupancy_status)];
  t.reported_lamp_output = t.lamp_connection_status
    ? t.requested_lamp_output
    : "応答なし";
}
function record(
  d: Data,
  t: Table,
  actor: string,
  action: string,
  before: string,
  after: string,
) {
  t.last_updated_at = now(d);
  t.status_history.unshift({
    id: crypto.randomUUID(),
    table: t.table_id,
    time: t.last_updated_at,
    actor,
    action,
    before,
    after,
  });
}
export function manual(d: Data, t: Table, i: number, actor: string) {
  const before = i < 2 ? t.occupancy_status : t.lamp_control_mode;
  if (i < 2) {
    t.occupancy_status = states[i];
    t.seat_1_detected = t.seat_2_detected = false;
    t.seatSince = [null, null];
    t.absence_started_at = i === 1 && t.detection_available ? now(d) : null;
    t.detection_started_at = null;
    t.detection_pending = false;
  } else {
    t.manual_override = i === 2;
    t.lamp_control_mode = i === 2 ? "手動消灯中" : "自動";
    if (i === 2) notify(d, t.table_id, "ランプを手動で消灯しました");
  }
  lamp(t);
  record(
    d,
    t,
    actor,
    actions[i],
    before,
    i < 2 ? t.occupancy_status : t.lamp_control_mode,
  );
}
export function tick(d: Data, t: Table) {
  if (!t.detection_available) return;
  const time = now(d),
    before = t.occupancy_status,
    present = t.seat_1_detected || t.seat_2_detected;
  if (before === "空席") {
    const starts = t.seatSince.filter((v): v is number => v !== null);
    t.detection_started_at = starts.length ? Math.min(...starts) : null;
    t.detection_pending = present;
    if (
      t.detection_started_at !== null &&
      time - t.detection_started_at >= 180000
    ) {
      t.occupancy_status = "使用中";
      t.detection_pending = false;
      t.detection_started_at = null;
    }
  } else if (present) {
    t.absence_started_at = null;
    t.occupancy_status = "使用中";
  } else {
    t.absence_started_at ??= time;
    const mins = (time - t.absence_started_at) / 60000;
    if (mins >= 20) t.occupancy_status = "確認必要";
    else if (mins >= 10 && before !== "確認必要")
      t.occupancy_status = "一時離席";
  }
  if (before !== t.occupancy_status) {
    record(d, t, "自動", "状態更新", before, t.occupancy_status);
    if (t.occupancy_status === "確認必要")
      notify(d, t.table_id, "退席の確認が必要です");
  }
  lamp(t);
}
export function seats(d: Data, t: Table, a: boolean, b: boolean) {
  if (!t.detection_available) return;
  [a, b].forEach(
    (v, i) => (t.seatSince[i] = v ? (t.seatSince[i] ?? now(d)) : null),
  );
  t.seat_1_detected = a;
  t.seat_2_detected = b;
  t.last_updated_at = now(d);
  tick(d, t);
}
export function fault(d: Data, t: Table, error: string) {
  const global = faults.indexOf(error) >= 4,
    active = !(global ? d.system : t.errors).includes(error);
  const update = (list: string[]) =>
    active ? [...list, error] : list.filter((e) => e !== error);
  if (global) d.system = update(d.system);
  for (const item of d.tables.filter(
    (v) =>
      global || (error === faults[0] ? v.camera_id === t.camera_id : v === t),
  )) {
    item.errors = update(item.errors);
    const reliable = item.errors.every((e) => e === faults[2]);
    if (item.detection_available !== reliable) {
      item.absence_started_at = null;
      item.seatSince = [null, null];
      item.seat_1_detected =
        item.seat_2_detected =
        item.detection_pending =
          false;
      item.detection_started_at = null;
    }
    item.detection_available = reliable;
    item.lamp_connection_status = item.errors.every(
      (e) => ![2, 3, 4, 5].includes(faults.indexOf(e)),
    );
    item.last_updated_at = now(d);
    lamp(item);
    if (!global && active) notify(d, item.table_id, error);
  }
  if (global && active) notify(d, "システム", error);
}
