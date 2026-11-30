-- 英文內容更新：對應 2026-12 調整後的繁體中文（三個價值、課程說明）
-- 會「覆蓋」符合的列的英文；在 SQL Editor 執行即可，可重複執行

-- 三個價值（依序號 sort 對應，不受標題文字影響）
update "values" set i18n = i18n || jsonb_build_object('en', jsonb_build_object(
  'title', 'The essence of management: getting things done through others',
  'description', 'Through collaboration between people, organizations and minds, we bring strength together to reach shared goals.'))
where title like '管理的本質%';

update "values" set i18n = i18n || jsonb_build_object('en', jsonb_build_object(
  'title', 'The core of management: bringing out the good in people',
  'description', 'A company keeps rising only when people''s inner goodwill and initiative are inspired. Bring out the worst in people, and decline comes faster.'))
where title like '管理的核心%';

update "values" set i18n = i18n || jsonb_build_object('en', jsonb_build_object(
  'title', 'Attract talent, develop talent, recommend talent',
  'description', 'Choosing talent is like choosing diamonds. It is like pushing a cart: some people jump off to push, while others sit on it and urge everyone on. Whoever knows how to discover and recommend talent is a talent too.'))
where title like '吸引人才%';

-- 課程
update courses set i18n = i18n || jsonb_build_object('en', jsonb_build_object(
  'title', 'Humanistic Philosophy & Management',
  'description', 'AACSB internationally accredited!
Blending Eastern philosophy with modern management science, online and offline, we cultivate cross-disciplinary leaders — giving entrepreneurs deep philosophical understanding and outstanding business results, and making them models of global change and innovation.

1. Upgrade your strategic decision-making system
2. Break through cultural communication barriers
3. Activate disruptive innovative thinking
4. Strengthen core leadership
5. Meet global challenges with composure

Stand at the summit of global business with excellence, write your legend and achieve great things.

Classics-based courses:
- Weishi Lun Dao: the seed philosophy for business elites
- The Diamond Sutra and the Heart Sutra for Management: resolving corporate crises
- The Great Merchant Vimalakirti: inconceivable business strategy
- Laozi''s Philosophy: golden rules of business
- The Art of War: the ultimate in business competition
- The Great Learning: the growth path of an outstanding entrepreneur
- Five Elements Strategy: insight into business trends
- Lessons from the I Ching: the art of modern business decisions
- Wisdom of the Huangdi Neijing: medical insights for business dialectics
- Positive Psychology: a management philosophy that pursues shared wellbeing'))
where title = '人文哲學與管理';
