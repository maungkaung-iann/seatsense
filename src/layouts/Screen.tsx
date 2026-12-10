import {
Bell,
Camera,
Grid2X2,
History,
Monitor,
Settings,
Smartphone
} from "lucide-react";
import {
Link,
Navigate,
useLocation
} from "react-router-dom";
import { home } from "../format";
import { Detail } from "../pages/Detail";
import { Floor } from "../pages/Floor";
import { HistoryPage,Notifications,SettingsPage } from "../pages/Operations";
import { Simulation } from "../simulation/Simulation";
import { useData } from "../store";
import { Admin } from "../tools";
const navItems = [
  ["", "フロア", Grid2X2],
  ["notifications", "通知", Bell],
  ["history", "履歴", History],
  ["cameras", "カメラ管理", Camera],
  ["settings", "設定", Settings],
] as const;
export function Screen() {
  const d = useData(),
    loc = useLocation(),
    parts = loc.pathname.split("/"),
    base = "/" + parts[1],
    page = parts[2] || "",
    handy = base === "/handy",
    user = d.accounts.find((a) => a.id === sessionStorage.getItem("staff"));
  if (!user)
    return <Navigate to="/login" state={{ from: loc.pathname }} replace />;
  if (base === "/developer")
    return user.developer ? <Simulation /> : <Navigate to={home()} replace />;
  if (page === "table") return <Detail base={base} user={user} />;
  const items = navItems.filter(
      ([k]) => k !== "cameras" || (!handy && user.admin),
    ),
    title = items.find(([k]) => k === page)?.[1];
  if (!title) return <Navigate to={base} replace />;
  const unread = d.notices.filter((n) => !n.read).length;
  return (
    <div className={handy ? "handy" : "dashboard"}>
      <header>
        <div className="shell">
          <span className="identity">
            {handy ? <Smartphone /> : <Monitor />}
            {handy ? "スタッフ端末" : "フロア管理"}
          </span>
          <nav aria-label="画面切替">
            {items.map(([k, label, Icon]) => (
              <Link
                key={k}
                aria-current={page === k ? "page" : undefined}
                to={base + "/" + k}
              >
                <Icon size={18} />
                {label}
                {k === "notifications" &&
                  unread > 0 &&
                  localStorage.getItem("alerts-" + user.id) !== "off" && (
                    <small>{unread}</small>
                  )}
              </Link>
            ))}
          </nav>
          <span className="account">
            {user.admin ? "管理者" : "スタッフ"} · {user.id}
          </span>
        </div>
      </header>
      <main className="shell">
        <h1>{title}</h1>
        {page === "" ? (
          <Floor d={d} base={base} handy={handy} />
        ) : page === "notifications" ? (
          <Notifications base={base} />
        ) : page === "history" ? (
          <HistoryPage />
        ) : page === "cameras" ? (
          <Admin section="カメラ管理" />
        ) : (
          <SettingsPage user={user} base={base} />
        )}
      </main>
    </div>
  );
}
