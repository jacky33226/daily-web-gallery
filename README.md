# Dayfolio 網站作品集

[開啟作品目錄](https://jacky33226.github.io/daily-web-gallery/) · [查看建置紀錄](https://github.com/jacky33226/daily-web-gallery/actions/workflows/gallery.yml)

用實際首頁截圖瀏覽每日網站，直接前往展示頁或 GitHub 原始碼。可按名稱、功能、日期搜尋，切換卡片與清單，或將作品加入收藏。按下 `/` 可聚焦搜尋。目錄介面提供繁體中文、英文、日文，瀏覽器只在本機保存語言、版面及收藏偏好。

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
