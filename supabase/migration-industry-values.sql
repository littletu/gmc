-- 把範例分享的產業改成新的固定分類（已建好資料庫時執行一次）
update stories set industry = '不動產、建築與營造工程' where company = '妙根塗裝' and industry = '工程';
update stories set industry = '醫療保健與生技製藥' where company = '美美上美診所' and industry = '美容';
update stories set industry = '運輸、物流與倉儲配送' where company = '上青集團' and industry = '物流';
