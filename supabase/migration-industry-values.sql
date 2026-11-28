-- 把範例分享的產業改成新的固定分類（已建好資料庫時執行一次）
update stories set industry = '不動產、建築與營造工程' where company = '妙根塗裝' and industry = '工程';
update stories set industry = '醫療保健與生技製藥' where company = '美美上美診所' and industry = '美容';
update stories set industry = '運輸、物流與倉儲配送' where company = '上青集團' and industry = '物流';

-- 公司規模改成新的分級（舊值對應到新值，上青集團請到後台確認實際規模）
update stories set size = '10-50人' where size = '11-50人';
update stories set size = '100-500人' where size = '51-200人';
update stories set size = '100-500人' where size = '200人以上' and company = '上青集團';
update stories set size = '500人以上' where size = '200人以上';
