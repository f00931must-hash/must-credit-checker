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

時序表獨立頁面更新：
備份分支 backup/before-curriculum-page-20261210
備份 commit eb46baffbf7735ab7a7febdfc682bd183f04c1dd
將 curriculumDialog 容器由彈窗改成主畫面 section，保留原 ID、表單及欄位，新增清單／新增頁籤與科技風格操作按鈕。
回復本次更新可 Revert 對應 PR，或還原上述備份的 index.html、curriculum-upgrade-app.js、gear-ui.mjs、gear-design.css。
資料寫入、課程確認、學分修改、刪除、AI 辨識程式及既有資料均未變更。

精簡時序表與金屬按鈕更新：
備份分支 backup/before-metal-curriculum-20261210
備份 commit f3302c1a9e0d0aa556e7bee83b6ff3a87da6053d
新增已載入清單的搜尋／排序，保留原始卡片節點與按鈕事件。縮小卡片與內距，課程辨識視窗套用金屬鐵灰與齒輪圖示。
搜尋排序只改變畫面順序與顯示，不新增資料讀取或寫入。回復可 Revert 本次 PR。

雙卡片版型更新（2026-12-11）：
備份分支 backup/before-dual-card-design-20261211
備份 commit dc63641dbba9ab9299faaa9755f56a51dd1027e1
新增金屬儀表卡／機械抽屜卡切換。只讀取既有學分加總，保留原本勾選框及操作按鈕節點與事件。
切換樣式及抽屜展開只修改頁面呈現，不寫入資料。28 項測試通過，視覺驗證使用虛構資料。
回復：Revert 本次設計 PR；或還原備份的 index.html、curriculum-upgrade-app.js、gear-ui.mjs，移除新增 student-card-design.css / .mjs 後重新發布。不可覆寫 Firebase 資料。

查看學分金屬儀表更新（2026-12-11）：
備份分支 backup/before-detail-instruments-20261211
備份 commit 64871409696a05ee418d2d6d2a658d9eace85ad4
新增 detail-design.mjs / .css，只處理 DOM 呈現：姓名銘牌、四類學分儀表、四領域完成燈號、外系學分儀表、學年頁籤及學期抽屜。保留原表格與按鈕事件；支援原有 1-1 至 8-2 學期。
未變更 totals、recognized、採認、寫入、刪除、撤銷、權限及查詢；沒有操作正式學生資料。
驗證：29 項測試通過，使用虛構資料完成瀏覽器畫面及延修頁籤確認。
回復方式：Revert 本次 PR，或還原備份的 index.html、curriculum-upgrade-app.js，再移除 detail-design.mjs / .css 並重新發布。不可覆寫 Firebase 資料。

按鈕與歷史成績視窗更新（2026-12-12）：
備份分支 backup/before-metal-transcript-20261212
備份 commit 258b3537425fc363fe70b48db87b56ee24cfb834
新增 credit-controls.css，統一時序表管理、新增學生、貼上歷史成績按鈕及成績貼上視窗的金屬齒輪樣式，將通識圓盤四區文字往內移。
僅新增 CSS 與載入連結，所有 JavaScript、表單、按鈕 ID、權限、辨識流程及資料維持原樣。虛構資料瀏覽器確認視窗開關、文字面板與圓盤標示。
回復：Revert 本次 PR，或移除 index.html 的 credit-controls.css 載入連結後重新發布。不可覆寫 Firebase 資料。

歷史成績三模式頁籤（2026-12-12）：
備份 backup/before-transcript-tabs-20261212，commit a98dada00e791dde6688d7d0e2db8d254cbff02f。
圖片、文字、圖片＋文字三種齒輪頁籤。合併模式將文字繪製成輔助頁，與原圖送往既有 AI。AI 結果先呈現草稿，由原本確認匯入處理器儲存，保留撤銷記錄及失敗還原。學分計算、課程比對、權限與既有資料不變。
32 項測試通過，包含合併請求與 AI 草稿不寫入測試；瀏覽器使用虛構資料驗證三頁籤切換。沒有操作正式學生資料。
回復：Revert 對應 PR 後重新發布，不可覆寫 Firebase 資料。
