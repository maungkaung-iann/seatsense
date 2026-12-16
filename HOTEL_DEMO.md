# Hotel Demo Readiness Report

Ready for a same-browser rehearsal. The scenario uses twelve fictional breakfast tables. Dev controls load a repeatable starting point. Staff confirm vacancy in person. There are no guest records.

## Startup

Use Node 24. From the repository root on the web branch:

```sh
npm ci
npm test
npm run build
npm run dev -- --host 127.0.0.1 --port 5173 --strictPort
```

Open three tabs manually in the same browser profile, all using http://127.0.0.1:5173. Sign in independently. All three demo accounts use password `demo1234`. Use a dedicated browser profile for presenting. The scenario reset replaces the demo floor, device faults, notifications and history across its tabs.

| Tab | Route | ID |
| --- | --- | --- |
| Presenter controls | /developer/simulation | dev |
| Projected Dashboard | /dashboard | admin |
| Handy at 390 × 844 | /handy | staff |

## Two-minute staff demonstration

1. In the presenter tab, press 朝食デモを開始・リセット and accept. Leave this tab open. Three tables are immediately assignable. A05 is temporarily away and A07 needs a staff check.
2. Show the Dashboard floor map. Open A07 on Handy. Choose 空席にする, then いいえ. A07 stays red. After a physical check, repeat and choose はい. Show A07 turning green in both tabs, and the assignable count increasing to four.
3. Optional lamp example: open A07, choose ランプを消灯する and confirm. The tile stays green and gains a manual-lamp label. Open it again and choose 自動制御に戻す. Show the operation history.
4. Open A10 from the Dashboard or from its camera-error notification. C03 serves the entrance area. Detection has stopped and the last known occupancy remains visible. Green tables on this camera are excluded from the assignable count. Staff should check the area in person.
5. To repeat, use the same dev reset button and confirm. Canceling preserves the current rehearsal. Account sessions stay signed in.

## Presenter script (about one minute)

「朝食（ちょうしょく）のビュッフェでは、お客様（きゃくさま）が料理（りょうり）を取（と）りに行（い）ったのか、お帰（かえ）りになったのか、席（せき）を見（み）ただけでは分（わ）かりにくいことがあります。

こちらがダッシュボードです。緑（みどり）は空席（くうせき）、黄色（きいろ）は一時離席（いちじりせき）です。赤（あか）のA07は、スタッフの確認（かくにん）が必要（ひつよう）です。

ハンディでA07を開（ひら）きます。まだ確認中（かくにんちゅう）なら『いいえ』を押（お）します。お客様（きゃくさま）がお帰（かえ）りになり、次（つぎ）の方（かた）をご案内（あんない）できることを確（たし）かめてから、『空席（くうせき）にする』で『はい』を押（お）します。画面（がめん）のA07も緑（みどり）に変（か）わりました。

入口側（いりぐちがわ）のカメラには、いま模擬（もぎ）エラーが出（で）ています。A10には最後（さいご）に確認（かくにん）できた状態（じょうたい）が表示（ひょうじ）されます。こういう時（とき）は、スタッフが現場（げんば）を確認（かくにん）します。

今日（きょう）は架空（かくう）のデータを使（つか）っています。AI・カメラ・ランプは模擬動作（もぎどうさ）で、画面（がめん）の同期（どうき）は同（おな）じブラウザのタブ間（かん）で行（おこな）っています。」

## Verification

- Node model tests passed, 4 of 4. Covers seat timers, interrupted detection, thresholds, vacancy confirmation, lamp independence, faults, and repeatable breakfast reset.
- Production TypeScript and Vite build passed.
- Live WebKitGTK rehearsal passed with three separately authenticated views sharing one browser storage context. Checked role restrictions, Dashboard and Handy navigation, detail replacing map/navigation, cancel/confirm, occupied/vacant updates, manual lamp shutdown/restoration, history, notification drill-down, camera errors, logout, reset cancellation, reset confirmation and cross-tab updates without reload.
- All nine floor viewports passed checks for viewport dimensions, twelve table tiles and document width. At phone widths, four navigation tabs and table touch targets of at least 44 × 44 CSS pixels passed.

| Handy | Dashboard |
| --- | --- |
| 320 × 568 | 768 × 1024 |
| 375 × 667 | 1024 × 768 |
| 390 × 844 | 1280 × 800 |
| 430 × 932 | 1440 × 900 |
| | 1920 × 1080 |

## Screenshots

- [Dashboard](screenshots/hotel-demo/dashboard.png)
- [Handy](screenshots/hotel-demo/handy.png)
- [Table Detail](screenshots/hotel-demo/table-detail.png)

## Limitations

The official Playwright Chromium installation returned HTTP 403 from the browser download service. The Chromium acceptance suite could not launch here. Browser results above are from WebKitGTK. Physical iPhone, Safari, Chrome and hotel hardware remain unverified. The two interfaces share browser storage within one origin and profile. Separate devices do not share this demo state. All AI detections, camera faults and lamp responses are simulated. The mock account roles are for demonstrations only.
