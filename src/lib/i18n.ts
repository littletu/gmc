// 多語系：zh-tw（預設，網址不加前綴）、zh-cn、en
export const LANGS = ["zh-tw", "zh-cn", "en"] as const;
export type Lang = (typeof LANGS)[number];
export const DEFAULT_LANG: Lang = "zh-tw";
export const LANG_LABEL: Record<Lang, string> = { "zh-tw": "繁", "zh-cn": "简", en: "EN" };
export const LANG_NAME: Record<Lang, string> = { "zh-tw": "繁體中文", "zh-cn": "简体中文", en: "English" };
export const HTML_LANG: Record<Lang, string> = { "zh-tw": "zh-Hant", "zh-cn": "zh-Hans", en: "en" };
export const isLang = (x: string): x is Lang => (LANGS as readonly string[]).includes(x);
/** 網址前綴：繁中為空字串（維持原本網址），其他語言為 /zh-cn、/en */
export const prefix = (lang: Lang) => (lang === DEFAULT_LANG ? "" : `/${lang}`);
export const pathFor = (lang: Lang, path: string) => `${prefix(lang)}${path}` || "/";

export type UIStrings = {
  metaTitle: string; metaDesc: string; storiesMetaTitle: string; shareMetaTitle: string;
  homeAria: string; navAria: string; navAbout: string; navCourses: string; navPartners: string; navShare: string;
  noContent: string; noContentLoginHint: string;
  videoTitle: string;
  aboutEn: string; aboutZh: string; aboutH2: string;
  milestonesEn: string; milestonesZh: string; otherEn: string; otherZh: string;
  valueEn: string; valueZh: string; coursesEn: string; coursesZh: string; coursesHint: string;
  partnersEn: string; partnersZh: string; storiesEn: string; storiesZh: string;
  inviteCompany: string; inviteMeta: string; inviteQuote: string; inviteWho: string;
  viewAll: string; shareBtn: string; reviewNote: string;
  // stories page
  back: string; backHome: string; storiesTitle: string; storiesDesc: string; storiesLoadErr: string;
  fRegion: string; fIndustry: string; fSize: string; fAll: string; countFmt: string; clear: string; noMatch: string; noStories: string; searchPh: string;
  // share page / form
  shareTitle: string; shareDesc: string;
  fCompany: string; fIndustryLbl: string; pleaseSelect: string; industryOtherPh: string; fRegionLbl: string; fSizeLbl: string;
  fName: string; fWebsite: string; fWebsitePh: string; fEmail: string; fPersonTitle: string; fQuote: string; fQuotePh: string; fStoryIntro: string; fBefore: string; fBeforeHint: string; fBeforePh: string; fInsight: string; fInsightHint: string; fInsightPh: string; fAfter: string; fAfterHint: string; fAfterPh: string; fTags: string; errStory: string; cardBefore: string; cardInsight: string; cardAfter: string; cardMore: string; cardLess: string; pvTitle: string; pvHint: string; pvBack: string; pvConfirm: string; pvNext: string; fLogo: string; fConsent: string;
  submit: string; submitting: string; doneMsg: string; backToSite: string;
  installTitle: string; installBody: string; installBtn: string; installLater: string; installIos: string; installShort: string; installQuick: string;
  fbOpen: string; fbTitle: string; fbDesc: string; fbKind: string; fbSuggest: string; fbBug: string; fbMsg: string; fbMsgPh: string; fbName: string; fbEmail: string; fbSend: string; fbCancel: string; fbOk: string; fbOkBody: string; fbClose: string; fbErr: string; fbEmpty: string;
  errCompany: string; errConsent: string; errNotReady: string; errEmail: string; errLogoType: string; errLogoSize: string; errSubmit: string;
};

const zhTw: UIStrings = {
  metaTitle: "吳銘峰博士｜給企業家的管理智慧",
  metaDesc: "融合東西方管理哲學與現代管理科學，陪伴企業家把經典落實到每一次決策、每一個團隊。",
  storiesMetaTitle: "學員分享｜吳銘峰博士",
  shareMetaTitle: "分享我的企業與學習心得｜吳銘峰博士",
  homeAria: "回到首頁", navAria: "快速導覽", navAbout: "關於", navCourses: "課程", navPartners: "合作", navShare: "分享",
  noContent: "網站內容尚未建立，請先到後台（/admin）填寫。", noContentLoginHint: "網站內容暫時無法讀取：",
  videoTitle: "影片介紹",
  aboutEn: "ABOUT", aboutZh: "關於博士", aboutH2: "帶領企業，先從帶領「人」開始",
  milestonesEn: "MILESTONES", milestonesZh: "重要成果｜發展歷程", otherEn: "OTHER", otherZh: "其他重要成果",
  valueEn: "VALUE", valueZh: "給企業家的三個價值", coursesEn: "COURSES", coursesZh: "課程項目", coursesHint: "點選展開",
  partnersEn: "PARTNERS", partnersZh: "合作機構", storiesEn: "STORIES", storiesZh: "企業分享",
  inviteCompany: "您的公司名稱", inviteMeta: "產業　·　公司規模",
  inviteQuote: "您的學習心得會顯示在這裡，讓更多企業家看見博士帶來的改變。", inviteWho: "姓名　·　職稱",
  viewAll: "查看全部學員分享", shareBtn: "分享我的企業與學習心得", reviewNote: "經審核後刊登。送出即表示同意公開顯示您填寫的內容。",
  back: "← 返回", backHome: "← 返回首頁", storiesTitle: "企業家的學習見證", storiesDesc: "依地區、產業與企業人數，找到和您最相近的分享。",
  storiesLoadErr: "內容暫時無法載入，請稍後再試。",
  fRegion: "地區", fIndustry: "產業", fSize: "人數", fAll: "全部", countFmt: "共 {n} 則分享", clear: "清除篩選",
  noMatch: "沒有符合條件的分享，請調整篩選條件。", noStories: "目前還沒有分享。", searchPh: "搜尋公司名稱或姓名",
  shareTitle: "分享您的企業與學習心得", shareDesc: "填寫後會先交由我們審核，通過才會刊登在網站上。",
  fCompany: "公司名稱 *", fIndustryLbl: "產業別", pleaseSelect: "請選擇", industryOtherPh: "請說明您的產業",
  fRegionLbl: "公司所在地區", fSizeLbl: "公司規模", fName: "姓名", fWebsite: "公司網站（選填，會公開）", fWebsitePh: "例如 www.example.com", fEmail: "Email（僅供審核聯絡，不會公開）", fPersonTitle: "職稱",
  fQuote: "想對新朋友說的一句話 *", fQuotePh: "用一句話，說出學習帶給您最大的改變",
  fStoryIntro: "您的故事，會幫助下一位像您當時一樣的人。不用寫成就，寫您「怎麼轉變」就好；可以用暱稱，也可以省略不想公開的細節。",
  fBefore: "學習之前 *", fBeforeHint: "當時的人生或事業是什麼狀態？遇到過什麼困境？", fBeforePh: "例如：當時公司的狀況、您的心情、最讓您困擾的事…",
  fInsight: "學習中的體悟（選填）", fInsightHint: "哪一堂課、哪一句話，讓您特別有感觸？", fInsightPh: "例如：某堂課的一個畫面、老師說過的一句話…",
  fAfter: "學習之後的改變 *", fAfterHint: "思維、家庭、事業、待人處事，哪裡不一樣了？", fAfterPh: "例如：現在怎麼看事情、和家人或同事的相處、做決定的方式…",
  fTags: "改變的面向（可複選）", errStory: "請填寫標示 * 的故事欄位：學習之前、學習之後的改變、一句話",
  cardBefore: "學習之前", cardInsight: "學習中的體悟", cardAfter: "學習之後", cardMore: "閱讀完整故事", cardLess: "收合",
  pvTitle: "預覽：這就是刊登後的樣子", pvHint: "點一下卡片上的文字就能直接修改。確認沒問題，再按「確認送出」。", pvBack: "返回表單", pvConfirm: "確認送出", pvNext: "預覽", fLogo: "公司 Logo 或照片（JPG / PNG / WebP，2MB 以內）",
  fConsent: "我同意將以上填寫的內容公開顯示在吳銘峰博士的介紹網站上。 *",
  submit: "送出分享", submitting: "送出中…", doneMsg: "已收到您的分享，謝謝！審核通過後會刊登在網站上。", backToSite: "回到網站",
  installTitle: "把 Dr.Wu 加入手機主畫面", installBody: "加入後，主畫面就會出現 Dr.Wu 圖示，一點就能打開，像 App 一樣方便。",
  installBtn: "加入主畫面", installLater: "稍後再說", installShort: "Dr.Wu 加入手機主畫面", installQuick: "快速安裝",
  fbOpen: "意見回饋", fbTitle: "意見回饋", fbDesc: "有任何建議，或遇到錯誤、顯示不正常的地方，請告訴我們。",
  fbKind: "類型", fbSuggest: "建議", fbBug: "回報問題", fbMsg: "內容", fbMsgPh: "請描述您的建議，或遇到的問題（例如：在哪一頁、做了什麼、看到什麼）",
  fbName: "姓名（選填）", fbEmail: "Email（選填，需要回覆時才會聯絡，不會公開）", fbSend: "送出", fbCancel: "取消", fbOk: "已收到，謝謝您！", fbOkBody: "我們會參考您的意見持續改進。", fbClose: "關閉",
  fbErr: "送出失敗，請稍後再試", fbEmpty: "請先填寫內容",
  installIos: "點瀏覽器下方的「分享」圖示（方框加向上箭頭），再選「加入主畫面」，主畫面就會出現 Dr.Wu 圖示。",
  errCompany: "請填寫公司名稱", errConsent: "請勾選同意公開顯示", errNotReady: "網站尚未完成設定，請稍後再試", errEmail: "Email 格式不正確",
  errLogoType: "Logo 請上傳 JPG、PNG 或 WebP 圖片", errLogoSize: "Logo 檔案請小於 2MB", errSubmit: "送出失敗，請稍後再試",
};

const en: UIStrings = {
  metaTitle: "Dr. Eric Wu | Management Wisdom for Entrepreneurs",
  metaDesc: "Blending Eastern and Western management philosophy with modern management science, we help entrepreneurs bring the classics into every decision and every team.",
  storiesMetaTitle: "Student Stories | Dr. Eric Wu",
  shareMetaTitle: "Share Your Business & Learning Story | Dr. Eric Wu",
  homeAria: "Back to top", navAria: "Quick navigation", navAbout: "About", navCourses: "Courses", navPartners: "Partners", navShare: "Stories",
  noContent: "The site content has not been created yet. Please fill it in at /admin.", noContentLoginHint: "Site content is temporarily unavailable: ",
  videoTitle: "Introduction video",
  aboutEn: "ABOUT", aboutZh: "About Dr. Wu", aboutH2: "Leading a company starts with leading its people",
  milestonesEn: "MILESTONES", milestonesZh: "Key Achievements", otherEn: "OTHER", otherZh: "More achievements",
  valueEn: "VALUE", valueZh: "Three values for entrepreneurs", coursesEn: "COURSES", coursesZh: "Programs", coursesHint: "Tap to expand",
  partnersEn: "PARTNERS", partnersZh: "Partner institutions", storiesEn: "STORIES", storiesZh: "Entrepreneur stories",
  inviteCompany: "Your company name", inviteMeta: "Industry  ·  Company size",
  inviteQuote: "Your learning story will appear here, so more entrepreneurs can see the change Dr. Wu brings.", inviteWho: "Name  ·  Title",
  viewAll: "View all student stories", shareBtn: "Share my business & learning story", reviewNote: "Published after review. By submitting, you agree to publicly display the information you provide.",
  back: "← Back", backHome: "← Back to home", storiesTitle: "Entrepreneurs on Their Learning", storiesDesc: "Filter by region, industry and company size to find stories closest to yours.",
  storiesLoadErr: "Content is temporarily unavailable. Please try again later.",
  fRegion: "Region", fIndustry: "Industry", fSize: "Size", fAll: "All", countFmt: "{n} stories", clear: "Clear filters",
  noMatch: "No stories match your filters. Please adjust them.", noStories: "No stories yet.", searchPh: "Search company or name",
  shareTitle: "Share Your Business & Learning Story", shareDesc: "Your submission will be reviewed before it is published on the site.",
  fCompany: "Company name *", fIndustryLbl: "Industry", pleaseSelect: "Please select", industryOtherPh: "Please describe your industry",
  fRegionLbl: "Country / region", fSizeLbl: "Company size", fName: "Name", fWebsite: "Company website (optional, shown publicly)", fWebsitePh: "e.g. www.example.com", fEmail: "Email (for review contact only, never shown publicly)", fPersonTitle: "Job title",
  fQuote: "One sentence for newcomers *", fQuotePh: "In one sentence, the biggest change learning has brought you",
  fStoryIntro: "Your story can help the next person who is where you once were. No need to list achievements — tell us how you changed. You may use a nickname and leave out details you'd rather not share.",
  fBefore: "Before learning *", fBeforeHint: "What was your life or business like? What difficulties were you facing?", fBeforePh: "e.g. the state of your company, how you felt, what troubled you most…",
  fInsight: "An insight along the way (optional)", fInsightHint: "Which class or which words struck you most?", fInsightPh: "e.g. a moment in a class, something Dr. Wu said…",
  fAfter: "How you changed after learning *", fAfterHint: "Mindset, family, career, how you treat others — what is different now?", fAfterPh: "e.g. how you see things now, how you get along with family or colleagues, how you decide…",
  fTags: "Areas of change (select any)", errStory: "Please fill in the required story fields: before, change after learning, and one sentence",
  cardBefore: "Before learning", cardInsight: "An insight along the way", cardAfter: "After learning", cardMore: "Read the full story", cardLess: "Show less",
  pvTitle: "Preview: this is how it will look", pvHint: "Tap any text on the card to edit it. When it looks right, press “Confirm and send”.", pvBack: "Back to form", pvConfirm: "Confirm and send", pvNext: "Preview", fLogo: "Company logo or photo (JPG / PNG / WebP, under 2MB)",
  fConsent: "I agree to publicly display the information above on Dr. Wu's introduction website. *",
  submit: "Submit", submitting: "Submitting…", doneMsg: "Thank you! Your story has been received and will be published after review.", backToSite: "Back to the site",
  installTitle: "Add Dr.Wu to your home screen", installBody: "Once added, the Dr.Wu icon appears on your home screen — one tap to open, just like an app.",
  installBtn: "Add to home screen", installLater: "Maybe later", installShort: "Add Dr.Wu to your home screen", installQuick: "Install",
  fbOpen: "Feedback", fbTitle: "Feedback", fbDesc: "Tell us your suggestions, or any error or display problem you ran into.",
  fbKind: "Type", fbSuggest: "Suggestion", fbBug: "Report a problem", fbMsg: "Message", fbMsgPh: "Describe your suggestion or the problem (which page, what you did, what you saw)",
  fbName: "Name (optional)", fbEmail: "Email (optional — only used if we need to reply, never shown publicly)", fbSend: "Send", fbCancel: "Cancel", fbOk: "Received — thank you!", fbOkBody: "We'll use your feedback to keep improving.", fbClose: "Close",
  fbErr: "Could not send. Please try again later.", fbEmpty: "Please write something first",
  installIos: "Tap the Share icon (a square with an up arrow) in your browser, then choose \"Add to Home Screen\" to get the Dr.Wu icon.",
  errCompany: "Please enter your company name", errConsent: "Please agree to public display", errNotReady: "The site is not fully set up yet. Please try again later.", errEmail: "Invalid email format",
  errLogoType: "Please upload a JPG, PNG or WebP image", errLogoSize: "Logo must be under 2MB", errSubmit: "Submission failed. Please try again later.",
};

export const UI_BASE: Record<"zh-tw" | "en", UIStrings> = { "zh-tw": zhTw, en };

/** 下拉選單的顯示名稱；資料庫存的仍是繁中值（也是篩選用的值） */
export const INDUSTRY_EN: Record<string, string> = {
  "科技 / 資訊與軟體服務": "Technology / IT & Software",
  "電子 / 半導體與硬體製造": "Electronics / Semiconductors & Hardware",
  "傳統製造與工業生產": "Manufacturing & Industrial Production",
  "批發、零售與電子商務": "Wholesale, Retail & E-commerce",
  "金融、保險與會計法律": "Finance, Insurance, Accounting & Legal",
  "不動產、建築與營造工程": "Real Estate, Architecture & Construction",
  "醫療保健與生技製藥": "Healthcare, Biotech & Pharmaceuticals",
  "餐飲、食品與旅宿觀光": "Food & Beverage, Hospitality & Tourism",
  "運輸、物流與倉儲配送": "Transportation, Logistics & Warehousing",
  "廣告、行銷與媒體傳播": "Advertising, Marketing & Media",
  "顧問、人力資源與商業服務": "Consulting, HR & Business Services",
  "教育、學術與研究機構": "Education, Academia & Research",
  "藝術、娛樂與運動休閒": "Arts, Entertainment & Sports",
  "能源、環保與公用事業": "Energy, Environment & Utilities",
  "農林漁牧與原物料開採": "Agriculture, Forestry, Fishing & Mining",
  "政府機關與非營利組織": "Government & Non-profit",
  "其他": "Other",
};
export const REGION_EN: Record<string, string> = {
  "台灣": "Taiwan", "新加坡": "Singapore", "馬來西亞": "Malaysia", "中國大陸": "Mainland China", "香港": "Hong Kong", "澳門": "Macau",
  "日本": "Japan", "韓國": "South Korea", "泰國": "Thailand", "越南": "Vietnam", "印尼": "Indonesia", "菲律賓": "Philippines",
  "美國": "United States", "加拿大": "Canada", "英國": "United Kingdom", "澳洲": "Australia", "其他國家": "Other countries",
};
export const SIZE_EN: Record<string, string> = {
  "1-10人": "1–10 employees", "11-50人": "11–50 employees", "51-100人": "51–100 employees",
  "101-500人": "101–500 employees", "501-1000人": "501–1,000 employees", "1000人以上": "1,000+ employees",
};

export const TAG_EN: Record<string, string> = { 思維: "Mindset", 家庭: "Family", 事業: "Career", 待人處事: "Relationships" };
export const TAG_CN: Record<string, string> = { 思維: "思维", 家庭: "家庭", 事業: "事业", 待人處事: "待人处事" };
