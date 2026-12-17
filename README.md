# 指尖花園｜美甲網路行銷網站

適合美甲沙龍進行網路行銷的 GitHub Pages 靜態網站，包含真實照片、款式儀表板交叉分析、線上預約規劃與分享、套組購物車、會員登入／登出與後台管理儀表板。

## 功能

- 22 款美甲設計與保養課程，照片來自 Pexels 與 Wikimedia Commons 真實照片
- 依風格、顏色、場合、季節、價格、施作時間與關鍵字交叉篩選
- KPI、風格長條圖、顏色占比、風格 × 場合熱力表、價格 × 評分散佈圖與資料表同步更新
- 線上預約規劃：選款式、設計師、日期、時間、人數與加購服務
- 預約規劃直接在網頁顯示，並產生 `#booking=...` 分享連結
- 美甲套組購物車、優惠碼與訂購洽詢
- 會員註冊、登入、登出
- 後台儀表板：總覽分析、用戶管理、款式管理、預約管理、訂單管理、操作紀錄與 CSV 匯出

## 示範帳號

- 管理員：`admin@nailgarden.tw` / `admin1234`
- 顧客：`demo@nailgarden.tw` / `demo1234`

## GitHub Pages 部署

將本資料夾內容推送到 GitHub repository 的 `main` 分支根目錄，再到 **Settings → Pages** 選擇 **Deploy from a branch → main → /(root)**。

預計網址：`https://anna06230623-glitch.github.io/taiwan-nail-studio/`

## 架構說明

GitHub Pages 是靜態主機，不能直接執行伺服器後端或資料庫。本版本是可完整操作的示範版，會員、預約、訂單、購物車與後台資料儲存在瀏覽器 `localStorage`，不會跨裝置同步，也不會真的扣款或保留時段。

正式營運時，建議保留 GitHub Pages 前端，另串接 Supabase、Firebase 或自建 API，並整合行事曆、付款、LINE／Email 通知與正式會員權限。請勿把伺服器密鑰放進 `config.js`。
