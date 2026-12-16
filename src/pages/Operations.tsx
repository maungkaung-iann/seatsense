import {
Bell,
ChevronRight
} from "lucide-react";
import { useState } from "react";
import {
Link,
useNavigate
} from "react-router-dom";
import { date } from "../format";
import {
actions,
type Account
} from "../model";
import { change,useData } from "../store";
import { Admin } from "../tools";
export function Notifications({ base }: { base: string }) {
  const d = useData(),
    nav = useNavigate();
  return (
    <section className="panel">
      {d.notices.length === 0 && <p>通知はありません。</p>}
      {d.notices.map((n) => (
        <button
          className="row notice" data-read={n.read}
          key={n.id}
          onClick={async () => {
            await change((data) => {
              const v = data.notices.find((a) => a.id === n.id);
              if (v) v.read = true;
            });
            if (d.tables.some((t) => t.table_id === n.table))
              nav(base + "/table/" + n.table);
          }}
        >
          <Bell size={18} />
          <div>
            <b>
              {n.table}　{n.type}
            </b>
            <footer>
              {date(n.time)} · {n.read ? "既読" : "未読"}
            </footer>
          </div>
          <ChevronRight size={16} />
        </button>
      ))}
    </section>
  );
}
export function HistoryPage() {
  const d = useData(),
    [table, T] = useState(""),
    [type, A] = useState(""),
    rows = d.tables
      .flatMap((t) => t.status_history)
      .filter(
        (r) => (!table || r.table === table) && (!type || r.action === type),
      )
      .sort((a, b) => b.time - a.time);
  return (
    <>
      <div className="filters">
        {[
          [table, T, "すべてのテーブル", d.tables.map((t) => t.table_id)],
          [type, A, "すべての操作", [...actions, "状態更新"]],
        ].map((v, i) => {
          const [val, set, label, opts] = v as [
            string,
            (s: string) => void,
            string,
            string[],
          ];
          return (
            <select
              key={i}
              aria-label={label}
              value={val}
              onChange={(e) => set(e.target.value)}
            >
              <option value="">{label}</option>
              {opts.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          );
        })}
      </div>
      <section className="panel">
        {rows.length === 0 ? (
          <p>該当する操作履歴はありません。</p>
        ) : (
          rows.map((r) => (
            <div className="row" key={r.id}>
              <div>
                <b>
                  {r.table}　{r.action}
                </b>
                <footer>
                  {date(r.time)} · {r.actor}
                </footer>
              </div>
              <span>
                {r.before} → {r.after}
              </span>
            </div>
          ))
        )}
      </section>
    </>
  );
}
export function SettingsPage({ user, base }: { user: Account; base: string }) {
  const nav = useNavigate(),
    [section, S] = useState(""),
    [alerts, A] = useState(localStorage.getItem("alerts-" + user.id) !== "off");
  return (
    <>
      <section className="panel">
        <div className="row">
          アカウント情報
          <b>
            {user.id} · {user.admin ? "管理者" : "スタッフ"}
          </b>
        </div>
        <label className="row">
          未読通知の件数を表示
          <input
            type="checkbox"
            checked={alerts}
            onChange={(e) => {
              A(e.target.checked);
              localStorage.setItem(
                "alerts-" + user.id,
                e.target.checked ? "on" : "off",
              );
              window.dispatchEvent(new Event("storage-pref"));
            }}
          />
        </label>
        <Link className="row" to={base === "/handy" ? "/dashboard" : "/handy"}>
          {base === "/handy" ? "管理画面を開く" : "スタッフ端末を開く"}
          <ChevronRight />
        </Link>
      </section>
      {user.admin && (
        <section className="panel controls">
          {[
            "テーブル管理",
            "フロアレイアウト設定",
            "カメラ管理",
            "スタッフ管理",
            "システム設定",
          ].map((s) => (
            <button key={s} onClick={() => S(s === section ? "" : s)}>
              {s}
              <ChevronRight size={16} />
            </button>
          ))}
        </section>
      )}
      {section && user.admin && <Admin key={section} section={section} />}
      <button
        className="logout"
        onClick={() => {
          sessionStorage.removeItem("staff");
          nav("/login", { replace: true });
        }}
      >
        ログアウト
      </button>
    </>
  );
}
