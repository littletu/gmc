-- 目前網站上的內容（首次建立時執行一次）
-- 請先把下面這行的 email 改成你的管理員 Email，並先在 Supabase → Authentication → Users 建立同一個帳號
insert into admins (email) values ('littletu@gmail.com') on conflict do nothing;

insert into profile (id, name, name_suffix, eyebrow_en, eyebrow_zh, tagline, intro, hero_image_url, bio_name, bio_titles, bio, share_title, share_desc, footer)
values (
  1, '吳銘峰', '博士', 'GMC SINGAPORE', '人文哲學與管理',
  E'把東方智慧，\n變成企業的管理競爭力。',
  '融合東西方管理哲學與現代管理科學，陪伴企業家把經典落實到每一次決策、每一個團隊。',
  '/seed/teacher.jpg',
  '吳銘峰博士',
  E'新加坡國際在線教育研究院（IIOE）院長\n聯合國教科文組織高等教育創新中心（UNESCO-ICHEI）國際教育顧問',
  '臨床醫學學士、榮譽博士。長期推動東西方文化深度融合與教育創新，專注文化傳播，並推廣結合營養、運動、睡眠、情緒與心智的整體健康理念。',
  '企業家學員的學習心得',
  '來自博士學員的真實分享。您也是學員的話，歡迎留下您的企業與心得。',
  '© GLORIOUS MELODIES CONSULTANCY · GMC GLOBAL'
) on conflict (id) do nothing;

insert into stats (value, suffix, label, sort) values
  ('10','萬+','累計學員',1), ('36','','門課程',2), ('35','+','個地區',3), ('75','+','座城市',4);

insert into milestones (year, title, description, sort) values
  ('2010','早期教育實踐','創辦團隊開始在亞洲開展教育項目與教學實踐。',1),
  ('2012','教育事業拓展','教育網絡進一步拓展，為日後的國際化發展奠定基礎。',2),
  ('2016','國際榮譽','GMC 創辦人吳博士獲墨西哥國會表彰，以肯定其在國際青年教育領域所作出的貢獻。',3),
  ('2016','國際項目｜墨西哥','獲墨西哥政府支持，在全國 17 萬所中小學推廣健康飲食與情緒教育，應對肥胖與校園欺凌。',4),
  ('2019','GMC 於新加坡成立','GMC 於新加坡正式成立，開啟機構化與國際化發展的新階段。',5),
  ('2022','GMC 專項獎學金計畫','GMC 與新加坡管理大學（SMU）合作設立為期五年的專項獎學金計畫，支持並鼓勵人工智能及其他科技領域的人才發展。',6),
  ('2025','全球綠色發展與健康生活方式峰會','GMC 與聯合國教科文組織高等教育創新中心（UNESCO-ICHEI）及亞洲營養學會聯合會（FANS）合作舉辦全球綠色發展與健康生活方式促進峰會。',7),
  ('2025','國際合作｜馬來西亞','與馬來西亞教育部合作，推動玻璃市州 74 所小學數位化升級，提升學生學習興趣。',8),
  ('','聯合國教科文組織 ICHCAP 獎項','因推動傳統醫學與教育創新的傑出貢獻，獲頒「傳統醫學推動貢獻獎」。',9),
  ('','UNESCO-ICHEI 國際教育顧問','受聘為聯合國教科文組織高等教育創新中心國際教育顧問。',10),
  ('','GMC 與國際機構合作','聯合多所國際大學與研究機構，開設人文哲學與管理、青少年發展、職業技能培訓及健康生活方式管理等系列認證課程。',11);

insert into "values" (title, description, sort) values
  ('決策有章法','讓古典智慧走入日常選擇，面對取捨時有清楚的判斷依據。',1),
  ('團隊願意行動','教育不只是講道理，而是陪伴團隊把想法喚醒成行動。',2),
  ('老闆自己狀態穩','從飲食、作息、情緒到思維，以「知、行、覺、恒」打好領導者的根基。',3);

insert into courses (title, description, sort) values
  ('人文哲學與管理','融合東方哲學與現代管理科學，線上線下並行，培養跨界領導者。',1),
  ('商業課程','以東西方管理哲學為核心，培養能平衡多元價值的商業領袖。',2),
  ('食尚財富','跨領域健康課程：營養科學、控糖減碳、情緒調節與身心整合。',3),
  ('少年班｜BGM 成長計畫','《成為未來大師》，針對 12 至 18 歲青少年，訓練自律、自覺與自信，適合企業家的下一代。',4);

insert into partners (name, sort) values
  ('聯合國教科文組織高等教育創新中心（UNESCO-ICHEI）',1),('聯合國教科文組織 ICHCAP',2),('亞洲營養學會聯合會（FANS）',3),
  ('新加坡管理大學（SMU）',4),('韓國成均館大學',5),('韓國延世大學',6),('墨西哥政府',7),('馬來西亞教育部',8);

insert into stories (company, industry, size, person_name, person_title, quote, logo_url, consent, status, sort) values
  ('妙根塗裝','不動產、建築與營造工程','10-50人','杜廷琦','總監','感恩課程的教導，幫助我們公司營業額增長了30%','/seed/logo-miaoken.jpg',true,'published',0),
  ('美美上美診所','醫療保健與生技製藥','10-50人','林宗賢','負責人','透過學習，我從一名醫師成長為一個擁有自己診所的院長','/seed/logo-meimei.jpg',true,'published',0),
  ('上青集團','運輸、物流與倉儲配送','100-500人','林金源','董事長','透過學習，年營業額持續增長10%','/seed/logo-shangqing.jpg',true,'published',0);
