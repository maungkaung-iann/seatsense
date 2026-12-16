import {
ChevronRight,
Layers,
TriangleAlert
} from "lucide-react";
import {
Link
} from "react-router-dom";
import { date } from "../format";
import { TableTile } from "../components/TableTile";
import {
assignable,
colors,
states,
type Data
} from "../model";
export function Floor({
  d,
  base,
  handy,
}: {
  d: Data;
  base: string;
  handy: boolean;
}) {
  const stats = [
    ["総テーブル数", d.tables.length],
    ...states.map((s) => [
      s,
      d.tables.filter((t) =>
        s === "空席" ? assignable(t) : t.occupancy_status === s,
      ).length,
    ]),
  ];
  const columns = Math.max(1, ...d.tables.map((t) => t.position_x + t.width));
  return (
    <>
      <section className="stats">
        {stats
          .filter(([s]) => !handy || s === "空席" || s === "確認必要")
          .map(([s, n]) => (
            <div key={s}>
              <span>{s}</span>
              <strong>
                {n}
                <em>卓</em>
              </strong>
            </div>
          ))}
      </section>
      <section className="panel map">
        <div className="maptitle">
          <h2>
            <Layers size={20} />
            {d.floor}
          </h2>
          <span>1階</span>
        </div>
        <div className="plan">
          <div className="windowline">窓側</div>
          <div
            className="tables"
            style={{
              gridTemplateColumns: "repeat(" + columns + ", minmax(0,1fr))",
            }}
          >
            {d.tables.map((t) => (
              <Link
                key={t.table_id}
                className="tile"
                style={{
                  background: colors[states.indexOf(t.occupancy_status)],
                  gridColumn: t.position_x + 1 + " / span " + t.width,
                  gridRow: t.position_y + 1 + " / span " + t.height,
                }}
                to={base + "/table/" + t.table_id}
              >
                <TableTile t={t} />
              </Link>
            ))}
          </div>
          <div className="entrance">入口</div>
        </div>
        <div className="legend">
          {states.map((s, i) => (
            <span key={s}>
              <i style={{ background: colors[i] }} />
              {s}
            </span>
          ))}
        </div>
      </section>
      {!handy && (
        <section className="panel alerts">
          <h2>通知</h2>
          {d.notices.slice(0, 2).map((n) => (
            <Link
              className="row"
              key={n.id}
              to={
                n.table === "システム"
                  ? base + "/notifications"
                  : base + "/table/" + n.table
              }
            >
              <TriangleAlert size={18} />
              <b>{n.table}</b>
              <span>{n.type}</span>
              <time>{date(n.time)}</time>
              <ChevronRight size={16} />
            </Link>
          ))}
        </section>
      )}
    </>
  );
}
