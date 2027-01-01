# 2027 一年讀經一遍：每日打卡網站

用 Google Apps Script 執行的讀經打卡網站。紀錄存在 Google 試算表，可查詢個人進度、全體儀表板，並寄送每日提醒信。

## 檔案

| 檔案 | 用途 |
|---|---|
| `Code.gs` | 後端：登入、存取試算表、提醒信、364 天讀經進度 |
| `Index.html` | 網頁畫面 |

## 安裝

1. 把存放資料庫的雲端資料夾共用設定改為「限制」，並把資料夾編號（網址 `folders/` 後面那一串）填入 `Code.gs` 開頭的 `FOLDER_ID`。
2. 到 script.google.com 新增專案，貼上 `Code.gs`；再新增名為 `Index` 的 HTML 檔，貼上 `Index.html`。
3. 執行 `setup` 並授權，試算表與每小時的提醒排程會自動建立。
4. 「部署 > 新增部署作業 > 網頁應用程式」，執行身分選「我」，存取權選「所有人」。

更新程式後，再執行一次 `setup`，然後到「管理部署作業 > 編輯」選「新版本」，網址才不會變。

## 社群登入

在「專案設定 > 指令碼屬性」設定。有填的平台才會出現登入按鈕。

| 屬性 | 說明 |
|---|---|
| `SITE_URL` | 網站網址（`/exec` 結尾），也是各平台要登記的回呼網址 |
| `LINE_ID`、`LINE_SECRET` | LINE Login channel。Email 權限核准後再加 `LINE_EMAIL` = `1` |
| `GOOGLE_ID`、`GOOGLE_SECRET` | Google Cloud 的網頁應用程式用戶端 |
| `FACEBOOK_ID`、`FACEBOOK_SECRET` | Meta for Developers 應用程式 |

金鑰只放在指令碼屬性，不要寫進程式碼或上傳到這裡。
