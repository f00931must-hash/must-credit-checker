學分系統齒輪版型（2026-12-10）

修改前程式備份：backup/before-gear-design-20261210
備份 commit：325696005b44561d26b46b2a10f80d176a181b0c

本次新增 gear-design.css 與 gear-ui.mjs，套用深藍側欄、冰藍學分卡片、齒輪裝飾與工作區統計。
保留原有按鈕、欄位及所有操作。學分卡片讀取既有本地資料及既有加總函式，沒有另外查詢或儲存學生紀錄。

入口改為：既有 Google 登入狀態恢復後，仍先查 authorizedUsers、確認 enabled，成功後才載入原本老師／小幫手工作區。未登入者保留 Google 登入按鈕；沒有權限者仍拒絕進入。

沒有修改 Firebase 規則、資料欄位、AI 路由、辨識、學分加總、外系學分上限、資料儲存／刪除／轉移、Excel 匯出。
測試僅使用虛構資料與模擬認證，沒有登入正式系統或寫入真實學生資料。

回復方式：對這次設計 PR 的合併 commit 執行 Revert，或將 index.html 與 curriculum-upgrade-app.js 還原至上方備份版本，再重新發布 GitHub Pages。
不得以回復版型為由覆寫 Firebase 資料。本備份為程式版本備份，不是學生資料匯出。
