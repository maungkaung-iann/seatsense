import { resetHotelDemo } from "./hotelDemo";
import { useState } from "react";
import { Link } from "react-router-dom";
import {
fault,
faults,
manual,
now,
seats,
seed,
tick,
type Data,
type Table
} from "../model";
import { change,useData } from "../store";

export function Simulation() {
  const d = useData(),
    [id, setId] = useState("A07"),
    table = d.tables.find((t) => t.table_id === id) ?? d.tables[0];
  const [feedback, setFeedback] = useState("");
  const run = (fn: (data: Data, t: Table) => void) =>
    change((data) => {
      const t = data.tables.find((x) => x.table_id === table.table_id);
      if (t) fn(data, t);
    });
  return (
    <main className="shell">
      <Link to="/dashboard">‹ フロア</Link>
      <h1>動作シミュレーション</h1>
      <section className="panel">
        <h2>ホテル朝食デモ</h2>
        <p>架空の朝食会場を再現します。A05 は一時離席、A07 は退席確認待ち、入口側のカメラ C03 は模擬切断中です。</p>
        <button onClick={async () => {
          if (!window.confirm("全タブの卓配置・通知・履歴を朝食デモの初期状態に戻しますか？")) return;
          await change(resetHotelDemo);
          setId("A07");
          setFeedback("朝食デモを準備しました。");
        }}>朝食デモを開始・リセット</button>
        <p role="status">{feedback}</p>
      </section>
      <section className="panel simulator">
        <label>
          対象テーブル
          <select value={table.table_id} onChange={(e) => setId(e.target.value)}>
            {d.tables.map((t) => (
              <option key={t.table_id}>{t.table_id}</option>
            ))}
          </select>
        </label>
        <p>
          {table.occupancy_status} ·{" "}
          {table.detection_pending ? "検知確認中" : table.lamp_control_mode} ·{" "}
          {new Date(now(d)).toLocaleTimeString("ja-JP")}
        </p>
        <h2>着席・離席</h2>
        {["来店", "一人離席", "二人離席", "再着席"].map((s, i) => (
          <button
            key={s}
            onClick={() =>
              run((data, t) => seats(data, t, i !== 2, i === 0 || i === 3))
            }
          >
            {s}
          </button>
        ))}
        <h2>時間を進める</h2>
        {[1, 3, 10, 20].map((n) => (
          <button
            key={n}
            onClick={() =>
              run((data) => {
                data.offset += n * 60000;
                data.tables.forEach((t) => tick(data, t));
              })
            }
          >
            {n}分
          </button>
        ))}
        <h2>接続状態（模擬）</h2>
        {faults.map((e) => (
          <button key={e} onClick={() => run((data, t) => fault(data, t, e))}>
            {e} · {table.errors.includes(e) ? "復旧" : "発生"}
          </button>
        ))}
        <h2>スタッフ操作の再現</h2>
        {["空席を確認", "手動消灯", "自動制御を再開"].map((s, i) => (
          <button
            key={s}
            onClick={() => {
              if (window.confirm(s + "しますか？"))
                void run((data, t) => manual(data, t, [0, 2, 3][i], "開発者"));
            }}
          >
            {s}
          </button>
        ))}
        <hr />
        <button
          onClick={() => {
            if (window.confirm("模擬データを初期化しますか？"))
              void change((data) => Object.assign(data, seed()));
          }}
        >
          模擬データを初期化
        </button>
      </section>
    </main>
  );
}
