import { useState } from "react";
import {
faults,
makeTable,
now
} from "./model";
import { change,useData } from "./store";
export function Admin({ section }: { section: string }) {
  const d = useData(),
    [msg, M] = useState(""),
    [selected, S] = useState(d.tables[0].table_id),
    table = d.tables.find((t) => t.table_id === selected) ?? d.tables[0];
  return (
    <section className="panel admin">
      <h2>{section}</h2>
      {section === "カメラ管理" ? (
        Object.entries(d.cameraAreas).map(([id, area]) => {
          const tables = d.tables.filter((t) => t.camera_id === id),
            err = tables.some((t) => t.errors.includes(faults[0]));
          return (
            <form
              key={id}
              className="row"
              onSubmit={(e) => {
                e.preventDefault();
                const area = String(
                  new FormData(e.currentTarget).get("area"),
                ).trim();
                if (area)
                  void change((data) => {
                    data.cameraAreas[id] = area;
                  });
              }}
            >
              <div>
                <b>
                  {id} · {err ? "切断" : "接続中"}
                </b>
                <footer>
                  最終通信（模擬）{" "}
                  {tables.length
                    ? new Date(
                        Math.max(...tables.map((t) => t.last_updated_at)),
                      ).toLocaleTimeString("ja-JP")
                    : "—"}{" "}
                  · {err ? faults[0] : "エラーなし"}
                </footer>
                <label>
                  担当エリア
                  <input name="area" defaultValue={area} required />
                </label>
              </div>
              <button>保存</button>
            </form>
          );
        })
      ) : section === "テーブル管理" ? (
        <>
          <p>{d.tables.length} 卓 · 各卓2席</p>
          <button
            onClick={() =>
              change((data) => {
                const t = makeTable(data.tables.length, now(data));
                t.position_x = 0;
                t.position_y = Math.max(
                  ...data.tables.map((t) => t.position_y + t.height),
                );
                t.camera_id = "C01";
                data.tables.push(t);
              })
            }
          >
            テーブルを追加
          </button>
        </>
      ) : section === "フロアレイアウト設定" ? (
        <>
          <select
            aria-label="対象テーブル"
            value={selected}
            onChange={(e) => S(e.target.value)}
          >
            {d.tables.map((t) => (
              <option key={t.table_id}>{t.table_id}</option>
            ))}
          </select>
          <form
            key={selected}
            onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              void change((data) => {
                const t = data.tables.find((t) => t.table_id === selected)!;
                const x = Number(f.get("列")) - 1,
                  y = Number(f.get("行")) - 1,
                  w = Number(f.get("幅")),
                  h = Number(f.get("高さ"));
                if (
                  x + w > 4 ||
                  data.tables.some(
                    (o) =>
                      o !== t &&
                      x < o.position_x + o.width &&
                      x + w > o.position_x &&
                      y < o.position_y + o.height &&
                      y + h > o.position_y,
                  )
                ) {
                  M("空いている位置を選んでください。");
                  return;
                }
                Object.assign(t, {
                  position_x: x,
                  position_y: y,
                  width: w,
                  height: h,
                });
                M("保存しました。");
              });
            }}
          >
            {[
              ["列", table.position_x + 1],
              ["行", table.position_y + 1],
              ["幅", table.width],
              ["高さ", table.height],
            ].map(([k, v]) => (
              <label key={k}>
                {k}
                <input
                  name={String(k)}
                  type="number"
                  min="1"
                  max={k === "列" || k === "幅" ? 4 : 60}
                  required
                  defaultValue={v}
                />
              </label>
            ))}
            <button>配置を保存</button>
          </form>
        </>
      ) : section === "スタッフ管理" ? (
        <>
          <p>{d.accounts.map((a) => a.id).join(" · ")}</p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const id = String(new FormData(e.currentTarget).get("id")).trim();
              void change((data) => {
                if (!id || data.accounts.some((a) => a.id === id)) {
                  M("別のIDを入力してください。");
                  return;
                }
                data.accounts.push({ id, admin: false, developer: false });
                M("スタッフを追加しました。");
              });
            }}
          >
            <label>
              新しいスタッフID
              <input required name="id" />
            </label>
            <button>追加</button>
          </form>
        </>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const floor = String(
              new FormData(e.currentTarget).get("floor"),
            ).trim();
            if (floor)
              void change((data) => {
                data.floor = floor;
                M("保存しました。");
              });
          }}
        >
          <label>
            会場名
            <input defaultValue={d.floor} required name="floor" />
          </label>
          <button>保存</button>
        </form>
      )}
      {msg && <p role="status">{msg}</p>}
    </section>
  );
}
