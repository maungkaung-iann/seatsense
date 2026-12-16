import {
ChevronLeft,
ChevronRight,
CircleCheck,
Square,
LightbulbOff,
Lightbulb
} from "lucide-react";
import { useEffect,useRef,useState } from "react";
import {
Link,
Navigate,
useNavigate,
useParams
} from "react-router-dom";
import { TableTile } from "../components/TableTile";
import { date } from "../format";
import {
actions,
colors,
manual,
messages,
now,
states,
type Account
} from "../model";
import { change,useData } from "../store";
export function Detail({ base, user }: { base: string; user: Account }) {
  const { id } = useParams(),
    d = useData(),
    t = d.tables.find((t) => t.table_id === id),
    nav = useNavigate(),
    [action, set] = useState<number | null>(null),
    dialog = useRef<HTMLDialogElement>(null),
    busy = useRef(false);
  useEffect(() => {
    if (action !== null) dialog.current?.showModal();
  }, [action]);
  if (!t) return <Navigate to={base} />;
  const icons = [CircleCheck, Square, LightbulbOff, Lightbulb];
  return (
    <main className="detail shell">
      <Link className="back" to={base}>
        <ChevronLeft />
        フロア
      </Link>
      <h1>テーブル詳細</h1>
      <div className="panel">
        <div
          className="hero tile"
          style={{ background: colors[states.indexOf(t.occupancy_status)] }}
        >
          <TableTile t={t} />
        </div>
        {[
          [
            "離席時間",
            t.absence_started_at === null
              ? "—"
              : Math.floor((now(d) - t.absence_started_at) / 60000) + "分",
          ],
          ["最終更新時刻", date(t.last_updated_at)],
          ["ランプ制御状態", t.lamp_control_mode],
          ["ランプ応答（模擬）", t.reported_lamp_output],
        ].map(([k, v]) => (
          <div className="row" key={k}>
            <span>{k}</span>
            <b>{v}</b>
          </div>
        ))}
        {t.errors.length > 0 && (
          <p role="alert">
            {t.errors.join("・")}。
            {!t.detection_available && "最終確認時の状態を表示しています。"}
          </p>
        )}
      </div>
      <div className="panel controls">
        {[0, 1, t.manual_override ? 3 : 2].map((i) => {
          const Icon = icons[i];
          return <button key={i} onClick={() => set(i)}>
            <Icon size={18} />
            {actions[i]}
            <ChevronRight size={17} />
          </button>;
        })}
      </div>
      <dialog ref={dialog} onCancel={() => set(null)} aria-labelledby="confirm">
        <h2 id="confirm">確認</h2>
        <p>{action !== null && messages[action]}</p>
        <div>
          <button
            onClick={() => {
              dialog.current?.close();
              set(null);
            }}
          >
            いいえ
          </button>
          <button
            onClick={async () => {
              if (action === null || busy.current) return;
              busy.current = true;
              await change((data) => {
                const table = data.tables.find((x) => x.table_id === id);
                if (table) manual(data, table, action, user.id);
              });
              nav(base);
            }}
          >
            はい
          </button>
        </div>
      </dialog>
    </main>
  );
}
