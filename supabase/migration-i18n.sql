-- 多語系：新增 i18n 欄位，並寫入英文初稿（簡體中文由網站自動轉換，不需要資料）
-- 在 SQL Editor 執行一次即可；英文內容只會填入「還沒有英文」的資料，可重複執行
alter table profile    add column if not exists i18n jsonb not null default '{}';
alter table stats      add column if not exists i18n jsonb not null default '{}';
alter table milestones add column if not exists i18n jsonb not null default '{}';
alter table "values"   add column if not exists i18n jsonb not null default '{}';
alter table courses    add column if not exists i18n jsonb not null default '{}';
alter table partners   add column if not exists i18n jsonb not null default '{}';

-- 博士簡介
update profile set i18n = i18n || jsonb_build_object('en', jsonb_build_object('name', 'Dr. Eric Wu', 'name_suffix', '', 'eyebrow_en', 'GMC SINGAPORE', 'eyebrow_zh', 'Humanistic Philosophy & Management', 'tagline', 'Turn Eastern wisdom
into your company''s management edge.', 'intro', 'Blending Eastern and Western management philosophy with modern management science, we help entrepreneurs bring the classics into every decision and every team.', 'bio_name', 'Dr. Eric Wu', 'bio_titles', 'Dean, International Institute of Online Education (IIOE), Singapore
International Education Consultant, UNESCO-ICHEI', 'bio', 'Dr. Wu holds a bachelor''s degree in clinical medicine and an honorary doctorate. He has long promoted the deep integration of Eastern and Western cultures and educational innovation, focusing on cultural exchange and advocating a holistic health philosophy that integrates nutrition, exercise, sleep, emotional wellbeing and mental clarity.', 'share_title', 'What Entrepreneurs Say About Learning', 'share_desc', 'Real stories from Dr. Wu''s students. If you are a student too, we''d love to hear about your business and what you''ve learned.', 'footer', '© GLORIOUS MELODIES CONSULTANCY · GMC GLOBAL')) where id = 1 and not (i18n ? 'en');

-- 數據
update stats set i18n = i18n || jsonb_build_object('en', jsonb_build_object('value', '100,000', 'suffix', '+', 'label', 'Total students')) where label = '累計學員' and not (i18n ? 'en');
update stats set i18n = i18n || jsonb_build_object('en', jsonb_build_object('value', '36', 'suffix', '', 'label', 'Courses')) where label = '門課程' and not (i18n ? 'en');
update stats set i18n = i18n || jsonb_build_object('en', jsonb_build_object('value', '35', 'suffix', '+', 'label', 'Countries & regions')) where label = '個地區' and not (i18n ? 'en');
update stats set i18n = i18n || jsonb_build_object('en', jsonb_build_object('value', '75', 'suffix', '+', 'label', 'Cities')) where label = '座城市' and not (i18n ? 'en');

-- 成果時間軸
update milestones set i18n = i18n || jsonb_build_object('en', jsonb_build_object('title', 'Early Education Practice', 'description', 'The founding team began running education programs and teaching practice across Asia.')) where title = '早期教育實踐' and not (i18n ? 'en');
update milestones set i18n = i18n || jsonb_build_object('en', jsonb_build_object('title', 'Expansion of the Education Business', 'description', 'The education network expanded further, laying the foundation for later international growth.')) where title = '教育事業拓展' and not (i18n ? 'en');
update milestones set i18n = i18n || jsonb_build_object('en', jsonb_build_object('title', 'International Recognition', 'description', 'GMC founder Dr. Wu was honored by the Mexican Congress in recognition of his contributions to international youth education.')) where title = '國際榮譽' and not (i18n ? 'en');
update milestones set i18n = i18n || jsonb_build_object('en', jsonb_build_object('title', 'International Program | Mexico', 'description', 'With the support of the Mexican government, promoted healthy eating and emotional education in 170,000 primary and secondary schools nationwide to address obesity and bullying.')) where title = '國際項目｜墨西哥' and not (i18n ? 'en');
update milestones set i18n = i18n || jsonb_build_object('en', jsonb_build_object('title', 'GMC Founded in Singapore', 'description', 'GMC was officially established in Singapore, opening a new chapter of institutional and international development.')) where title = 'GMC 於新加坡成立' and not (i18n ? 'en');
update milestones set i18n = i18n || jsonb_build_object('en', jsonb_build_object('title', 'GMC Special Scholarship Program', 'description', 'GMC and Singapore Management University (SMU) established a five-year special scholarship program to support and encourage talent in artificial intelligence and other technology fields.')) where title = 'GMC 專項獎學金計畫' and not (i18n ? 'en');
update milestones set i18n = i18n || jsonb_build_object('en', jsonb_build_object('title', 'Global Summit on Green Development and Healthy Lifestyles', 'description', 'GMC, together with UNESCO-ICHEI and the Federation of Asian Nutrition Societies (FANS), hosted the Global Summit on Green Development and Healthy Lifestyles.')) where title = '全球綠色發展與健康生活方式峰會' and not (i18n ? 'en');
update milestones set i18n = i18n || jsonb_build_object('en', jsonb_build_object('title', 'International Cooperation | Malaysia', 'description', 'Partnered with Malaysia''s Ministry of Education to digitally upgrade 74 primary schools in Perlis and raise students'' interest in learning.')) where title = '國際合作｜馬來西亞' and not (i18n ? 'en');
update milestones set i18n = i18n || jsonb_build_object('en', jsonb_build_object('title', 'UNESCO ICHCAP Award', 'description', 'Received the Award for Contribution to the Promotion of Traditional Medicine for outstanding contributions to traditional medicine and educational innovation.')) where title = '聯合國教科文組織 ICHCAP 獎項' and not (i18n ? 'en');
update milestones set i18n = i18n || jsonb_build_object('en', jsonb_build_object('title', 'UNESCO-ICHEI International Education Consultant', 'description', 'Appointed International Education Consultant to the UNESCO International Centre for Higher Education Innovation.')) where title = 'UNESCO-ICHEI 國際教育顧問' and not (i18n ? 'en');
update milestones set i18n = i18n || jsonb_build_object('en', jsonb_build_object('title', 'GMC and International Institutions', 'description', 'Together with leading international universities and research institutions, launched certificate programs in humanistic philosophy and management, youth development, vocational skills training and healthy lifestyle management.')) where title = 'GMC 與國際機構合作' and not (i18n ? 'en');

-- 三個價值
update "values" set i18n = i18n || jsonb_build_object('en', jsonb_build_object('title', 'Decisions with Clear Principles', 'description', 'Bring classical wisdom into everyday choices, so every trade-off has a clear basis for judgment.')) where title = '決策有章法' and not (i18n ? 'en');
update "values" set i18n = i18n || jsonb_build_object('en', jsonb_build_object('title', 'A Team Ready to Act', 'description', 'Education is more than teaching principles — it helps your team turn ideas into action.')) where title = '團隊願意行動' and not (i18n ? 'en');
update "values" set i18n = i18n || jsonb_build_object('en', jsonb_build_object('title', 'A Steady Leader', 'description', 'From diet, routines and emotions to mindset, build a leader''s foundation through knowing, doing, awareness and perseverance (知、行、覺、恒).')) where title = '老闆自己狀態穩' and not (i18n ? 'en');

-- 課程
update courses set i18n = i18n || jsonb_build_object('en', jsonb_build_object('title', 'Humanistic Philosophy & Management', 'description', 'Blends Eastern philosophy with modern management science, online and offline, to cultivate cross-disciplinary leaders.')) where title = '人文哲學與管理' and not (i18n ? 'en');
update courses set i18n = i18n || jsonb_build_object('en', jsonb_build_object('title', 'Business Courses', 'description', 'Centered on Eastern and Western management philosophy, cultivating business leaders who can balance diverse values.')) where title = '商業課程' and not (i18n ? 'en');
update courses set i18n = i18n || jsonb_build_object('en', jsonb_build_object('title', 'Healthy Living & Wealth', 'description', 'A cross-disciplinary health course: nutrition science, sugar and carbon reduction, emotional regulation and mind–body integration.')) where title = '食尚財富' and not (i18n ? 'en');
update courses set i18n = i18n || jsonb_build_object('en', jsonb_build_object('title', 'Youth Program | BGM Growth Plan', 'description', '"Becoming a Future Master" — for ages 12 to 18, training self-discipline, self-awareness and confidence. Ideal for the next generation of entrepreneurial families.')) where title = '少年班｜BGM 成長計畫' and not (i18n ? 'en');

-- 合作機構
update partners set i18n = i18n || jsonb_build_object('en', jsonb_build_object('name', 'UNESCO International Centre for Higher Education Innovation (UNESCO-ICHEI)')) where name = '聯合國教科文組織高等教育創新中心（UNESCO-ICHEI）' and not (i18n ? 'en');
update partners set i18n = i18n || jsonb_build_object('en', jsonb_build_object('name', 'UNESCO ICHCAP')) where name = '聯合國教科文組織 ICHCAP' and not (i18n ? 'en');
update partners set i18n = i18n || jsonb_build_object('en', jsonb_build_object('name', 'Federation of Asian Nutrition Societies (FANS)')) where name = '亞洲營養學會聯合會（FANS）' and not (i18n ? 'en');
update partners set i18n = i18n || jsonb_build_object('en', jsonb_build_object('name', 'Singapore Management University (SMU)')) where name = '新加坡管理大學（SMU）' and not (i18n ? 'en');
update partners set i18n = i18n || jsonb_build_object('en', jsonb_build_object('name', 'Sungkyunkwan University, Korea')) where name = '韓國成均館大學' and not (i18n ? 'en');
update partners set i18n = i18n || jsonb_build_object('en', jsonb_build_object('name', 'Yonsei University, Korea')) where name = '韓國延世大學' and not (i18n ? 'en');
update partners set i18n = i18n || jsonb_build_object('en', jsonb_build_object('name', 'Government of Mexico')) where name = '墨西哥政府' and not (i18n ? 'en');
update partners set i18n = i18n || jsonb_build_object('en', jsonb_build_object('name', 'Ministry of Education, Malaysia')) where name = '馬來西亞教育部' and not (i18n ? 'en');
