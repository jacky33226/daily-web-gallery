# Dayfolio 網站作品集

[開啟作品目錄](https://jacky33226.github.io/daily-web-gallery/) · [查看建置紀錄](https://github.com/jacky33226/daily-web-gallery/actions/workflows/gallery.yml)

用實際首頁截圖瀏覽每日網站，直接前往展示頁或 GitHub 原始碼。可按名稱、功能、日期搜尋，切換卡片與清單，或將作品加入收藏。按下 `/` 可聚焦搜尋。目錄介面提供繁體中文、英文、日文，瀏覽器只在本機保存語言、版面及收藏偏好。

## 依功能找作品

上方的功能模組與每件作品的標籤都能複選。只會顯示同時具備所有已選模組的作品。例如先選[購物車](https://jacky33226.github.io/daily-web-gallery/?module=購物車)，再加選[商品收藏](https://jacky33226.github.io/daily-web-gallery/?module=購物車&module=商品收藏)，就能找到支援這兩個功能的網站。

選擇「更多模組」可展開整份清單。未選標籤旁的數字表示再加選該模組後會剩下幾件作品。再次點選已勾選的標籤可單獨取消，點「全部」會清除所有模組條件，保留搜尋文字和收藏範圍。直接複製網址即可分享已選模組，原本單一模組的連結仍可使用。

搜尋支援三語名稱及別名，例如「購物袋」、「shopping cart」和「ショッピングカート」。以空格分隔多個關鍵字會找出同時符合的作品。搜尋也能搭配模組及收藏使用，標籤旁的數字會依搜尋和收藏範圍更新。

## 為新作品加上模組

在作品首頁的 head 宣告已實作的功能，建置時會自動讀取。沿用[模組表](scripts/modules.mjs)的名稱可共用翻譯和搜尋別名。未收錄的功能可用直線分隔繁中、英文、日文及選填的別名。

```html
<meta name="dayfolio:modules" content="購物車,商品搜尋,到貨通知|Restock alert|再入荷通知|補貨通知" />
```

既有作品也能在 [projects.json](projects.json) 設定 `"modules": ["購物車", "商品搜尋"]`。這份清單優先於首頁宣告，更新時可沿用原本的預覽圖。只標示實際提供的功能。會員帳號與客戶資料分開標示，示範結帳也會註明為模擬功能。

## 自動收錄

GitHub Actions 在 main 更新時、每天台灣時間 10:35 和 17:35 執行，也能在 Actions 手動執行 Refresh website gallery。排程可能延遲，實際上線時間以部署紀錄為準。

1. 分頁讀取 jacky33226 的公開儲存庫，只挑選符合 `web-YYYYMMDD-英文短名`、日期有效、有開啟 Pages 且非 fork 的作品。
2. 驗證對應的 HTTPS 網址，透過獨立的 Chrome 環境擷取新作品的首頁，按作品日期由新到舊排列。已收錄且推送時間未變的作品沿用上一次的截圖。首次上線尚未就緒的網站會在下次建置重試。
3. 以網站標題及描述產生條目。若有編輯需求，可在 [projects.json](projects.json) 依儲存庫名稱提供作品名、三語副標、介紹和標籤，語言順序為繁中、英文、日文。無翻譯時沿用原站文案。
4. 在暫存伺服器上以五種螢幕尺寸測試建置結果，通過後只部署 dist 內的公開靜態檔案。目錄不會寫回來源專案。建置失敗時仍可瀏覽上次部署的版本。

## 本機開發與驗收

需要 Node.js 20 以上、Google Chrome、Python 3 及網路。建置會重建 dist 目錄。

```sh
npm ci --ignore-scripts
npm test
npm run build
npm run serve
```

開啟 [本機預覽](http://127.0.0.1:4173/)，或在另一個終端執行瀏覽器測試。

```sh
node scripts/verify.mjs
node scripts/verify.mjs https://jacky33226.github.io/daily-web-gallery/
```

測試會檢查五種螢幕寬度、三語切換、搜尋、收藏、檢視方式與重整狀態。設定 SHOTS 環境變數可保留測試截圖。網站訪客不需要 GitHub 登入或 API 金鑰。
