import {
Eye,
EyeOff,
KeyRound
} from "lucide-react";
import { useState } from "react";
import {
useLocation,
useNavigate
} from "react-router-dom";
import { home } from "../format";
import { useData } from "../store";
export function Login() {
  const d = useData(),
    nav = useNavigate(),
    loc = useLocation(),
    [show, set] = useState(false),
    [error, err] = useState("");
  return (
    <main className="login">
      <form
        className="panel"
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget),
            id = String(f.get("id"));
          if (
            !d.accounts.some((a) => a.id === id) ||
            f.get("pw") !== "demo1234"
          ) {
            err("スタッフIDまたはパスワードを確認してください。");
            return;
          }
          sessionStorage.setItem("staff", id);
          nav(loc.state?.from || home(), { replace: true });
        }}
      >
        <KeyRound size={30} />
        <h1>ログイン</h1>
        <label>
          スタッフID
          <input name="id" required autoComplete="username" />
        </label>
        <label>
          パスワード
          <span className="password">
            <input
              name="pw"
              type={show ? "text" : "password"}
              required
              autoComplete="current-password"
            />
            <button
              type="button"
              aria-label="パスワードの表示切替"
              onClick={() => set(!show)}
            >
              {show ? <EyeOff /> : <Eye />}
            </button>
          </span>
        </label>
        {error && <p role="alert">{error}</p>}
        <button className="primary">ログイン</button>
      </form>
    </main>
  );
}
