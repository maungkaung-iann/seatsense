import {
LightbulbOff
} from "lucide-react";
import {
type Table
} from "../model";

export function TableTile({ t }: { t: Table }) {
  return (
    <>
      <b>{t.table_id}</b>
      <span>{t.occupancy_status}</span>
      {t.detection_pending && <small>検知確認中</small>}
      {(!t.detection_available || t.manual_override) && (
        <small>
          {t.manual_override ? (
            <>
              <LightbulbOff size={12} />
              手動消灯中
            </>
          ) : (
            "検知停止"
          )}
        </small>
      )}
    </>
  );
}
