/* ==========================================================================
   Multi-tool Zero-Dependency Multi-Language System
   Supported prefs: system | zh-Hans | zh-Hant | en | ja
   Storage key: localStorage['multitool.language']
   ========================================================================== */
(() => {
  'use strict';

  const STORAGE_KEY = 'multitool.language';
  const VALID_PREFS = ['system', 'zh-Hans', 'zh-Hant', 'en', 'ja'];
  const SUPPORTED_LANGS = ['zh-Hans', 'zh-Hant', 'en', 'ja'];

  const DICTS = {
    'zh-Hans': {
      meta_title: 'Multi-tool — 为 Mac 打造的实时屏幕翻译',
      meta_desc: 'Multi-tool 是 Mac 菜单栏实时翻译工具，支持实时翻译、划区翻译（⌥⇧T）、实时双语字幕、截屏标注与录屏录音。即将登陆 Mac App Store。',
      skip_link: '跳至正文',

      lang_system: '跟随系统',
      lang_zh_hans: '简体中文',
      lang_zh_hant: '繁體中文',
      lang_en: 'English',
      lang_ja: '日本語',
      lang_btn_label: '切换语言（当前：{lang}）',
      lang_switched: '已切换为 {lang}',

      theme_to_light: '切换浅色模式',
      theme_to_dark: '切换深色模式',

      nav_live: '实时翻译',
      nav_region: '划区翻译',
      nav_captions: '实时双语字幕',
      nav_tools: '截屏与工具',
      nav_guide: '使用指南',
      nav_pricing: '试用与购买',
      nav_menu_label: '导航',
      nav_menu_aria: '展开页面导航',
      nav_faq: '常见问题',
      nav_support: '技术支持',
      nav_privacy: '隐私政策',

      hero_eyebrow: 'Multi-tool · Mac 菜单栏实时翻译',
      hero_title_1: '画面一变，',
      hero_title_2: '译文紧随。',
      hero_subtitle: '固定一块屏幕选区，外文更新时，译文在同一位置跟着刷新。',
      hero_watch_demo: '观看演示',
      hero_try_region: '亲手试划区',
      hero_mb_mode: '实时翻译',
      hero_mb_lang: '英 → 中',
      hero_reader_hint: '下方外文内容定时切换 · 选区保持固定',
      hero_caption: '交互演示 · 预置 4 组中英文示例，选区位置固定不跳动，切换时柔和扫光（快于普通划区翻译）。',

      ctrl_pause: '暂停',
      ctrl_resume: '继续',
      ctrl_view_orig: '查看原文',
      ctrl_view_trans: '查看译文',
      ctrl_copy_trans: '复制译文',
      ctrl_reselect: '重新选择',
      ctrl_copy_all: '复制全部',
      ctrl_replay: '重播',
      tag_orig: '原文',
      tag_trans: '译文',

      toast_copied_trans: '已复制译文',
      toast_copied_sel: '已复制选中译文',
      toast_copied_subs: '已复制全部示例字幕',
      toast_copy_fail: '请手动选择并复制文字',

      live_p0_label: '极光简报',
      live_p1_label: '早班渡轮',
      live_p2_label: '展览手记',
      live_p3_label: '版本说明',

      reg_hotkey: '默认快捷键',
      reg_title_1: '划到哪，',
      reg_title_2: '译到哪。',
      reg_subtitle: '鼠标拖选多行，或手机点选单句。松手后只在选区显示译文，其他内容保持原样。',
      reg_mode_tag: '交互演示',
      reg_tip: '试试拖选下方任意多行（手机轻点单句），松手即原地翻译：',
      reg_status_empty: '未选区 · 拖选多行或点选任意一句',
      reg_status_orig: '已选第 {range} 句 · 当前查看原文',
      reg_status_trans: '已原地翻译第 {range} 句（其余保持英文）',
      reg_caption: '交互演示 · 文章与配图为预置示例，未选中句子始终保留英文。真实应用按 ⌥⇧T 启动划区。',

      cmp_title: '实机截图拖动对比',
      cmp_sub: '左右拖动滑杆，直接对比 macOS 上真实划区翻译前后的原地覆盖效果。',
      cmp_left: '真实截图 · 原文（before.webp）',
      cmp_right: '真实截图 · 译文（region.webp）',
      cmp_btn_orig: '看原文',
      cmp_btn_mid: '居中',
      cmp_btn_trans: '看译文',
      cmp_caption: '实机截图 · 来自 Multi-tool macOS 应用真实画面，支持鼠标拖动、触屏滑动与方向键微调。',

      cap_title_1: '听懂原声，',
      cap_title_2: '双眼不离画面。',
      cap_subtitle: 'Mac 应用根据系统音频实时生成字幕（不使用麦克风）。以下为无声演示，无需麦克风或录屏权限。',
      cap_silent: '无声演示',
      cap_playing: '播放中 · 模拟时间轴',
      cap_paused: '已暂停 · 模拟时间轴',
      cap_mode_bi: '双语',
      cap_mode_orig: '原文',
      cap_btn_history: '字幕记录',
      cap_btn_real: '实机截图',
      cap_hist_title: '字幕记录',
      cap_hist_hint: '点击任意一句回到对应时间位置（预置演示台词）',
      cap_caption: '交互演示 · 原创北欧风景配预设时间轴（无声演示）。Mac 应用默认仅在内存保留本次字幕记录，可按需开启本机保存。',
      cap_pause_aria: '暂停字幕演示',
      cap_play_aria: '播放字幕演示',

      tools_hotkey: '多功能截屏',
      tools_title_1: '截屏、录屏与',
      tools_title_2: '顺手小工具。',
      tools_subtitle: '常用效率工具收在同一个菜单栏面板里，以下均为真实 macOS 实机截图，点按可放大查看。',
      tools_tab_mark: '截屏标注',
      tools_tab_record: '录屏与录音',
      tools_tab_long: '滚动长截屏',
      tools_tab_input: '输入与语音',
      tools_tab_scan: '扫码识别',
      tools_tab_menu: '菜单栏面板',
      tools_mini_mark_d: '箭头、马赛克、贴图与文字提取',
      tools_mini_record_d: '全屏、区域、App 内容与独立录音',
      tools_mini_long_d: '自动拼接高清长图，支持导出与 OCR',
      tools_mini_input_d: '窗口内临时互换语言，不打断屏幕翻译',
      tools_mini_scan_d: '框选多个码，一键复制单项或全部',
      tools_mini_menu_d: '平时隐身，全部工具随呼随用',
      tools_mark_title: '截屏与标注',
      tools_mark_desc: '框选窗口或区域后可添加矩形、椭圆、箭头、画笔、文字与马赛克脱敏，支持贴图置顶、提取文字与直接翻译。',
      tools_record_title: '录屏与录音',
      tools_record_desc: '支持全屏录制、自定义区域、窗口区域、App 内容与独立声音录制，可选择系统声音或麦克风，保存 MP4 视频或 M4A 录音。',
      tools_long_title: '滚动长截屏',
      tools_long_desc: '从菜单栏选择「长截屏」或在截屏选区内按 G，缓慢向下滚动即可自动拼接高清长图，预览支持提取文字、复制与保存。',
      tools_input_title: '输入与语音翻译',
      tools_input_desc: '支持输入、粘贴与麦克风听写；窗口顶部可临时切换原文与译文语言或一键互换（⇄），关闭后恢复全局设置，不打断屏幕翻译。',
      tools_scan_title: '二维码与条形码识别',
      tools_scan_desc: '框入一个或多个完整的二维码与条形码，在本机识别结果列表里一键复制单项或复制全部。',
      tools_menu_title: '菜单栏面板',
      tools_menu_desc: '应用常驻屏幕顶部菜单栏，集中提供语言切换、划区翻译、多功能截屏、双语字幕、长截屏、录制面板与扫码入口。',
      tools_caption_prefix: '实机截图 · 来自 Multi-tool macOS 应用真实界面。全部快捷键与操作细节见',
      tools_caption_link: '完整使用指南 ↗',

      chip_launch: '启动',
      chip_mosaic: '马赛克',
      chip_pin: '贴图',
      chip_ocr: '提取文字',
      chip_start_rec: '开始录制',
      chip_video: '视频',
      chip_format: '格式',
      chip_start_long: '启动长截屏',
      chip_fit: '适合窗口',
      chip_save: '保存',
      chip_mic: '麦克风',
      chip_tr_now: '立即翻译',
      chip_copy: '复制',
      chip_copy_one: '复制选中项',
      chip_copy_all: '复制全部',
      chip_region_tr: '划区翻译',
      chip_multi_cap: '多功能截屏',

      pr_title_1: '先试 7 天，',
      pr_title_2: '满意再买断。',
      pr_lead: '即将登陆 Mac App Store · 支持 Apple 芯片与 Intel Mac（macOS 15.0 及以上）',
      sem_not: '未试用',
      sem_active: '试用中',
      sem_expired: '已到期',
      sem_unlocked: '已解锁',
      sem_note_not: '未试用 · 紫蓝粉极光 · 7 天全功能免费体验，到期不自动扣费',
      sem_note_active: '试用中 · 冰蓝极光 · 连续 168 小时开放全部核心工具',
      sem_note_expired: '已到期 · 柔和紫极光 · 已有数据仍可保存与导出，不会自动扣费',
      sem_note_unlocked: '已解锁 · 香槟金极光 · 一次购买永久解锁，支持恢复购买',
      pr_p1_t: '7 天全功能试用',
      pr_p1_d: '连续 168 小时开放全部功能，不限使用次数。',
      pr_p2_t: '到期不自动扣费',
      pr_p2_d: '非订阅模式，不会自动转为付费。',
      pr_p3_t: '一次购买永久解锁',
      pr_p3_d: '中国大陆计划售价人民币 38 元，其他地区以当地 App Store 实际售价为准。',
      pr_store_pill: '即将登陆 Mac App Store',
      pr_cta_info: '查看上架与授权说明',
      pr_guide_prefix: '输入与语音翻译、截屏标注、滚动长截屏、贴图、二维码识别与录屏录音等工具，请查阅',
      pr_guide_link: '完整使用指南 ↗',

      ft_note: '说明：本页「实时翻译」「划区翻译练习」「实时双语字幕时间轴」及「24 秒导览」为前端预置演示，不调用真实识别或麦克风权限；「实机截图对比」「截屏与工具」及字幕实机预览弹窗使用 macOS 真实截图。本样板未上架付款与下载入口。',

      demo_title: 'Multi-tool 功能导览',
      demo_sub: '约 24 秒 · 无声分段演示',
      demo_ch0: '实时翻译',
      demo_ch1: '划区翻译',
      demo_ch2: '双语字幕',
      demo_ch3: '试用与上架',
      demo_k0: '实时翻译',
      demo_k1: '划区翻译 · ⌥⇧T',
      demo_k2: '实时双语字幕 · 无声演示',
      demo_k3: '试用与授权',
      demo_c0: '选区固定在原地，画面文字更新时译文快速跟着刷新。',
      demo_c1: '拖出选区松手即原地覆盖译文，支持原文与译文随时对照。',
      demo_c2: '基于 Mac 系统音频生成双语字幕，打开字幕记录即可回看定位。',
      demo_c3: '支持 macOS 15.0 及以上（Apple 芯片与 Intel Mac）。',
      demo_end_t: '7 天全功能免费试用',
      demo_end_s: '到期不自动扣费 · 一次购买永久解锁',
      demo_pause_aria: '暂停导览',
      demo_play_aria: '继续导览',

      st_title: '上架与授权说明',
      st_sub: 'Multi-tool 实时屏幕翻译 · 即将登陆 Mac App Store',
      st_lead: 'Multi-tool 目前尚未在 Mac App Store 开放下载，正式上架前本站不提供付款或安装包下载入口。',
      st_dt1: '系统要求',
      st_dd1: 'macOS 15.0 或更高版本，支持 Apple 芯片与 Intel Mac（官网当前记录发行候选版本 1.14.70 · Build 116）。',
      st_dt2: '试用规则',
      st_dd2: '免费下载后可领取 7 天全功能免费试用（连续 168 小时、不限使用次数），试用期满不会自动扣费或自动转订阅。',
      st_dt3: '买断与价格',
      st_dd3: '一次购买永久解锁，无订阅、无月费。中国大陆计划售价人民币 38 元，其他地区以当地 App Store 实际售价为准，通过 Apple StoreKit 2 结算。',
      st_dt4: '恢复与数据',
      st_dd4: '同一 Apple 账户重装或更换兼容 Mac 后可点按「恢复购买」。试用到期不会中断正在进行的录制，也不会删除已有截屏、录屏或字幕记录。',
      st_dt5: '隐私处理',
      st_dd5: '屏幕识别与文字翻译优先在 Mac 本机完成；在线语音识别需手动开启并确认。应用不含广告、跨应用跟踪或第三方分析统计。',

      shot_modal_title: '实机字幕截图预览',
      shot_modal_sub: '真实 macOS 应用界面（使用示例台词演示）',
      shot_tab_cap: '实时双语字幕画面',
      shot_tab_hist: '字幕记录窗口',
    },

    'zh-Hant': {
      meta_title: 'Multi-tool — 為 Mac 打造的即時螢幕翻譯',
      meta_desc: 'Multi-tool 是 Mac 選單列即時翻譯工具，支援即時翻譯、劃區翻譯（⌥⇧T）、即時雙語字幕、截圖標註與錄屏錄音。即將登陸 Mac App Store。',
      skip_link: '跳至正文',

      lang_system: '跟隨系統',
      lang_zh_hans: '简体中文',
      lang_zh_hant: '繁體中文',
      lang_en: 'English',
      lang_ja: '日本語',
      lang_btn_label: '切換語言（目前：{lang}）',
      lang_switched: '已切換為 {lang}',

      theme_to_light: '切換淺色模式',
      theme_to_dark: '切換深色模式',

      nav_live: '即時翻譯',
      nav_region: '劃區翻譯',
      nav_captions: '即時雙語字幕',
      nav_tools: '截圖與工具',
      nav_guide: '使用指南',
      nav_pricing: '試用與購買',
      nav_menu_label: '導覽',
      nav_menu_aria: '展開頁面導覽',
      nav_faq: '常見問題',
      nav_support: '技術支援',
      nav_privacy: '隱私政策',

      hero_eyebrow: 'Multi-tool · Mac 選單列即時翻譯',
      hero_title_1: '畫面一變，',
      hero_title_2: '譯文緊隨。',
      hero_subtitle: '固定一塊螢幕選區，外文更新時，譯文在同一位置跟著刷新。',
      hero_watch_demo: '觀看演示',
      hero_try_region: '親手試劃區',
      hero_mb_mode: '即時翻譯',
      hero_mb_lang: '英 → 中',
      hero_reader_hint: '下方外文內容定時切換 · 選區保持固定',
      hero_caption: '互動演示 · 預置 4 組中英文範例，選區位置固定不跳動，切換時柔和掃光（快於一般劃區翻譯）。',

      ctrl_pause: '暫停',
      ctrl_resume: '繼續',
      ctrl_view_orig: '檢視原文',
      ctrl_view_trans: '檢視譯文',
      ctrl_copy_trans: '複製譯文',
      ctrl_reselect: '重新選擇',
      ctrl_copy_all: '複製全部',
      ctrl_replay: '重播',
      tag_orig: '原文',
      tag_trans: '譯文',

      toast_copied_trans: '已複製譯文',
      toast_copied_sel: '已複製選取譯文',
      toast_copied_subs: '已複製全部範例字幕',
      toast_copy_fail: '請手動選取並複製文字',

      live_p0_label: '極光簡報',
      live_p1_label: '早班渡輪',
      live_p2_label: '展覽手記',
      live_p3_label: '版本說明',

      reg_hotkey: '預設快捷鍵',
      reg_title_1: '劃到哪，',
      reg_title_2: '譯到哪。',
      reg_subtitle: '滑鼠拖選多行，或手機點選單句。放開後只在選區顯示譯文，其他內容保持原樣。',
      reg_mode_tag: '互動演示',
      reg_tip: '試試拖選下方任意多行（手機輕點單句），放開即原地翻譯：',
      reg_status_empty: '未選區 · 拖選多行或點選任意一句',
      reg_status_orig: '已選第 {range} 句 · 目前檢視原文',
      reg_status_trans: '已原地翻譯第 {range} 句（其餘保持英文）',
      reg_caption: '互動演示 · 文章與配圖為預置範例，未選取句子始終保留英文。實際應用按 ⌥⇧T 啟動劃區。',

      cmp_title: '實機截圖拖動對比',
      cmp_sub: '左右拖動滑桿，直接對比 macOS 上真實劃區翻譯前後的原地覆蓋效果。',
      cmp_left: '真實截圖 · 原文（before.webp）',
      cmp_right: '真實截圖 · 譯文（region.webp）',
      cmp_btn_orig: '看原文',
      cmp_btn_mid: '置中',
      cmp_btn_trans: '看譯文',
      cmp_caption: '實機截圖 · 來自 Multi-tool macOS 應用真實畫面，支援滑鼠拖動、觸控滑動與方向鍵微調。',

      cap_title_1: '聽懂原聲，',
      cap_title_2: '雙眼不離畫面。',
      cap_subtitle: 'Mac 應用根據系統音訊即時產生字幕（不使用麥克風）。以下為無聲演示，無需麥克風或錄屏權限。',
      cap_silent: '無聲演示',
      cap_playing: '播放中 · 模擬時間軸',
      cap_paused: '已暫停 · 模擬時間軸',
      cap_mode_bi: '雙語',
      cap_mode_orig: '原文',
      cap_btn_history: '字幕記錄',
      cap_btn_real: '實機截圖',
      cap_hist_title: '字幕記錄',
      cap_hist_hint: '點選任意一句回到對應時間位置（預置演示台詞）',
      cap_caption: '互動演示 · 原創北歐風景配預設時間軸（無聲演示）。Mac 應用預設僅在記憶體保留本次字幕記錄，可按需開啟本機儲存。',
      cap_pause_aria: '暫停字幕演示',
      cap_play_aria: '播放字幕演示',

      tools_hotkey: '多功能截圖',
      tools_title_1: '截圖、錄屏與',
      tools_title_2: '順手小工具。',
      tools_subtitle: '常用效率工具收在同一個選單列面板裡，以下均為真實 macOS 實機截圖，點按可放大檢視。',
      tools_tab_mark: '截圖標註',
      tools_tab_record: '錄屏與錄音',
      tools_tab_long: '捲動長截圖',
      tools_tab_input: '輸入與語音',
      tools_tab_scan: '掃碼識別',
      tools_tab_menu: '選單列面板',
      tools_mini_mark_d: '箭頭、馬賽克、貼圖與文字擷取',
      tools_mini_record_d: '全螢幕、區域、App 內容與獨立錄音',
      tools_mini_long_d: '自動拼接高畫質長圖，支援匯出與 OCR',
      tools_mini_input_d: '視窗內臨時互換語言，不中斷螢幕翻譯',
      tools_mini_scan_d: '框選多個碼，一鍵複製單項或全部',
      tools_mini_menu_d: '平時隱身，全部工具隨呼隨用',
      tools_mark_title: '截圖與標註',
      tools_mark_desc: '框選視窗或區域後可加入矩形、橢圓、箭頭、畫筆、文字與馬賽克遮蔽，支援貼圖置頂、擷取文字與直接翻譯。',
      tools_record_title: '錄屏與錄音',
      tools_record_desc: '支援全螢幕錄製、自訂區域、視窗區域、App 內容與獨立聲音錄製，可選擇系統聲音或麥克風，儲存 MP4 影片或 M4A 錄音。',
      tools_long_title: '捲動長截圖',
      tools_long_desc: '從選單列選擇「長截圖」或在截圖選區內按 G，緩慢向下捲動即可自動拼接高畫質長圖，預覽支援擷取文字、複製與儲存。',
      tools_input_title: '輸入與語音翻譯',
      tools_input_desc: '支援輸入、貼上與麥克風聽寫；視窗頂部可臨時切換原文與譯文語言或一鍵互換（⇄），關閉後恢復全域設定，不中斷螢幕翻譯。',
      tools_scan_title: '二維碼與條碼識別',
      tools_scan_desc: '框入一個或多個完整的二維碼與條碼，在本機識別結果清單裡一鍵複製單項或複製全部。',
      tools_menu_title: '選單列面板',
      tools_menu_desc: '應用常駐螢幕頂部選單列，集中提供語言切換、劃區翻譯、多功能截圖、雙語字幕、長截圖、錄製面板與掃碼入口。',
      tools_caption_prefix: '實機截圖 · 來自 Multi-tool macOS 應用真實畫面。全部快捷鍵與操作細節見',
      tools_caption_link: '完整使用指南 ↗',

      chip_launch: '啟動',
      chip_mosaic: '馬賽克',
      chip_pin: '貼圖',
      chip_ocr: '擷取文字',
      chip_start_rec: '開始錄製',
      chip_video: '影片',
      chip_format: '格式',
      chip_start_long: '啟動長截圖',
      chip_fit: '適合視窗',
      chip_save: '儲存',
      chip_mic: '麥克風',
      chip_tr_now: '立即翻譯',
      chip_copy: '複製',
      chip_copy_one: '複製選取項',
      chip_copy_all: '複製全部',
      chip_region_tr: '劃區翻譯',
      chip_multi_cap: '多功能截圖',

      pr_title_1: '先試 7 天，',
      pr_title_2: '滿意再買斷。',
      pr_lead: '即將登陸 Mac App Store · 支援 Apple 晶片與 Intel Mac（macOS 15.0 及以上）',
      sem_not: '未試用',
      sem_active: '試用中',
      sem_expired: '已到期',
      sem_unlocked: '已解鎖',
      sem_note_not: '未試用 · 紫藍粉極光 · 7 天全功能免費體驗，到期不自動扣費',
      sem_note_active: '試用中 · 冰藍極光 · 連續 168 小時開放全部核心工具',
      sem_note_expired: '已到期 · 柔和紫極光 · 已有資料仍可儲存與匯出，不會自動扣費',
      sem_note_unlocked: '已解鎖 · 香檳金極光 · 一次購買永久解鎖，支援恢復購買',
      pr_p1_t: '7 天全功能試用',
      pr_p1_d: '連續 168 小時開放全部功能，不限使用次數。',
      pr_p2_t: '到期不自動扣費',
      pr_p2_d: '非訂閱模式，不會自動轉為付費。',
      pr_p3_t: '一次購買永久解鎖',
      pr_p3_d: '中國大陸計劃售價人民幣 38 元，其他地區以當地 App Store 實際售價為準。',
      pr_store_pill: '即將登陸 Mac App Store',
      pr_cta_info: '檢視上架與授權說明',
      pr_guide_prefix: '輸入與語音翻譯、截圖標註、捲動長截圖、貼圖、二維碼識別與錄屏錄音等工具，請查閱',
      pr_guide_link: '完整使用指南 ↗',

      ft_note: '說明：本頁「即時翻譯」「劃區翻譯練習」「即時雙語字幕時間軸」及「24 秒導覽」為前端預置演示，不呼叫真實識別或麥克風權限；「實機截圖對比」「截圖與工具」及字幕實機預覽彈窗使用 macOS 真實截圖。本樣板未上架付款與下載入口。',

      demo_title: 'Multi-tool 功能導覽',
      demo_sub: '約 24 秒 · 無聲分段演示',
      demo_ch0: '即時翻譯',
      demo_ch1: '劃區翻譯',
      demo_ch2: '雙語字幕',
      demo_ch3: '試用與上架',
      demo_k0: '即時翻譯',
      demo_k1: '劃區翻譯 · ⌥⇧T',
      demo_k2: '即時雙語字幕 · 無聲演示',
      demo_k3: '試用與授權',
      demo_c0: '選區固定在原地，畫面文字更新時譯文快速跟著刷新。',
      demo_c1: '拖出選區放開即原地覆蓋譯文，支援原文與譯文隨時對照。',
      demo_c2: '基於 Mac 系統音訊產生雙語字幕，打開字幕記錄即可回看定位。',
      demo_c3: '支援 macOS 15.0 及以上（Apple 晶片與 Intel Mac）。',
      demo_end_t: '7 天全功能免費試用',
      demo_end_s: '到期不自動扣費 · 一次購買永久解鎖',
      demo_pause_aria: '暫停導覽',
      demo_play_aria: '繼續導覽',

      st_title: '上架與授權說明',
      st_sub: 'Multi-tool 即時螢幕翻譯 · 即將登陸 Mac App Store',
      st_lead: 'Multi-tool 目前尚未在 Mac App Store 開放下載，正式上架前本站不提供付款或安裝包下載入口。',
      st_dt1: '系統需求',
      st_dd1: 'macOS 15.0 或更高版本，支援 Apple 晶片與 Intel Mac（官網目前記錄發行候選版本 1.14.70 · Build 116）。',
      st_dt2: '試用規則',
      st_dd2: '免費下載後可領取 7 天全功能免費試用（連續 168 小時、不限使用次數），試用期滿不會自動扣費或自動轉訂閱。',
      st_dt3: '買斷與價格',
      st_dd3: '一次購買永久解鎖，無訂閱、無月費。中國大陸計劃售價人民幣 38 元，其他地區以當地 App Store 實際售價為準，透過 Apple StoreKit 2 結算。',
      st_dt4: '恢復與資料',
      st_dd4: '同一 Apple 帳戶重裝或更換相容 Mac 後可點按「恢復購買」。試用到期不會中斷正在進行的錄製，也不會刪除已有截圖、錄屏或字幕記錄。',
      st_dt5: '隱私處理',
      st_dd5: '螢幕識別與文字翻譯優先在 Mac 本機完成；線上語音識別需手動開啟並確認。應用不含廣告、跨應用追蹤或第三方分析統計。',

      shot_modal_title: '實機字幕截圖預覽',
      shot_modal_sub: '真實 macOS 應用畫面（使用範例台詞演示）',
      shot_tab_cap: '即時雙語字幕畫面',
      shot_tab_hist: '字幕記錄視窗',
    },

    en: {
      meta_title: 'Multi-tool — Live Screen Translation for Mac',
      meta_desc: 'Menu bar screen translation for Mac with live updates, region translation (⌥⇧T), bilingual captions, screenshot annotation, and recording. Coming soon to the Mac App Store.',
      skip_link: 'Skip to content',

      lang_system: 'Follow System',
      lang_zh_hans: '简体中文',
      lang_zh_hant: '繁體中文',
      lang_en: 'English',
      lang_ja: '日本語',
      lang_btn_label: 'Switch language (current: {lang})',
      lang_switched: 'Switched to {lang}',

      theme_to_light: 'Switch to light mode',
      theme_to_dark: 'Switch to dark mode',

      nav_live: 'Live Translate',
      nav_region: 'Region Translate',
      nav_captions: 'Bilingual Captions',
      nav_tools: 'Tools',
      nav_guide: 'Guide',
      nav_pricing: 'Trial & Pricing',
      nav_menu_label: 'Menu',
      nav_menu_aria: 'Toggle page navigation',
      nav_faq: 'FAQ',
      nav_support: 'Support',
      nav_privacy: 'Privacy',

      hero_eyebrow: 'Multi-tool · Menu bar live translator for Mac',
      hero_title_1: 'Screen updates,',
      hero_title_2: 'translation follows.',
      hero_subtitle: 'Anchor a fixed region on screen; as source text changes, the translation refreshes in the same spot.',
      hero_watch_demo: 'Watch Demo',
      hero_try_region: 'Try Region Select',
      hero_mb_mode: 'Live Translate',
      hero_mb_lang: 'EN → ZH',
      hero_reader_hint: 'Source rotates automatically · Selection stays anchored',
      hero_caption: 'Interactive demo · 4 preset EN↔ZH examples in a fixed-height frame with a faster soft sweep than region capture.',

      ctrl_pause: 'Pause',
      ctrl_resume: 'Resume',
      ctrl_view_orig: 'Show Original',
      ctrl_view_trans: 'Show Translation',
      ctrl_copy_trans: 'Copy Translation',
      ctrl_reselect: 'Reset',
      ctrl_copy_all: 'Copy All',
      ctrl_replay: 'Replay',
      tag_orig: 'Original',
      tag_trans: 'Translation',

      toast_copied_trans: 'Translation copied',
      toast_copied_sel: 'Selected translation copied',
      toast_copied_subs: 'All sample captions copied',
      toast_copy_fail: 'Please select and copy manually',

      live_p0_label: 'Aurora Brief',
      live_p1_label: 'Morning Ferry',
      live_p2_label: 'Gallery Note',
      live_p3_label: 'Release Note',

      reg_hotkey: 'Default shortcut',
      reg_title_1: 'Select any lines,',
      reg_title_2: 'read them in place.',
      reg_subtitle: 'Drag across multiple lines on desktop or tap a sentence on mobile. Only the selected area updates.',
      reg_mode_tag: 'Interactive Demo',
      reg_tip: 'Drag across lines below (or tap a line on mobile) to translate in place:',
      reg_status_empty: 'No selection · Drag multiple lines or tap any sentence',
      reg_status_orig: 'Selected line(s) {range} · Viewing original',
      reg_status_trans: 'Translated line(s) {range} in place (others unchanged)',
      reg_caption: 'Interactive demo · Preset article and photo. Press ⌥⇧T in the Mac app to capture any screen region.',

      cmp_title: 'Real Screenshot Comparison',
      cmp_sub: 'Drag the slider left and right to inspect real macOS region translation before and after.',
      cmp_left: 'Real capture · Original (before.webp)',
      cmp_right: 'Real capture · Translated (region.webp)',
      cmp_btn_orig: 'Original',
      cmp_btn_mid: 'Center',
      cmp_btn_trans: 'Translated',
      cmp_caption: 'Real screenshots from the Multi-tool Mac app. Supports mouse drag, touch slide, and arrow keys.',

      cap_title_1: 'Understand the audio,',
      cap_title_2: 'keep eyes on screen.',
      cap_subtitle: 'The Mac app transcribes system audio in real time (no mic). This silent demo needs no mic or screen permission.',
      cap_silent: 'Silent Demo',
      cap_playing: 'Playing · Sample timeline',
      cap_paused: 'Paused · Sample timeline',
      cap_mode_bi: 'Bilingual',
      cap_mode_orig: 'Original',
      cap_btn_history: 'Transcript',
      cap_btn_real: 'Real Captures',
      cap_hist_title: 'Transcript',
      cap_hist_hint: 'Click any line to seek to that timestamp (preset sample lines)',
      cap_caption: 'Interactive demo · Original Nordic landscape with preset timeline. In the Mac app, history stays in memory unless saving is enabled.',
      cap_pause_aria: 'Pause caption demo',
      cap_play_aria: 'Play caption demo',

      tools_hotkey: 'Multi-Capture',
      tools_title_1: 'Capture, record,',
      tools_title_2: 'and handy tools.',
      tools_subtitle: 'Everyday utilities live in the same menu bar panel. Real macOS screenshots below — click to inspect larger.',
      tools_tab_mark: 'Annotate',
      tools_tab_record: 'Record',
      tools_tab_long: 'Scrolling Shot',
      tools_tab_input: 'Input & Voice',
      tools_tab_scan: 'QR & Barcode',
      tools_tab_menu: 'Menu Bar',
      tools_mini_mark_d: 'Arrows, mosaic blur, pinning, and OCR',
      tools_mini_record_d: 'Full screen, region, app window, or audio only',
      tools_mini_long_d: 'Stitch crisp tall captures with export and OCR',
      tools_mini_input_d: 'Swap languages per window without pausing screen mode',
      tools_mini_scan_d: 'Scan multiple codes and copy one or all',
      tools_mini_menu_d: 'Stays tucked away until you need it',
      tools_mark_title: 'Capture & Annotate',
      tools_mark_desc: 'Draw shapes, arrows, text, and mosaic blur, pin floating screenshots, extract text, or translate directly.',
      tools_record_title: 'Screen & Audio Recording',
      tools_record_desc: 'Capture full displays, custom regions, windows, app content, or standalone audio with system sound and mic in MP4 or M4A.',
      tools_long_title: 'Scrolling Long Capture',
      tools_long_desc: 'Launch from the menu bar or press G inside a selection, scroll smoothly down, then copy, save, or extract text.',
      tools_input_title: 'Input & Voice Translation',
      tools_input_desc: 'Type, paste, or dictate. Temporary language switches and swap (⇄) stay scoped to this window without restarting live translation.',
      tools_scan_title: 'QR & Barcode Scanner',
      tools_scan_desc: 'Frame one or more QR codes or barcodes locally, then copy the selected result or all results in one step.',
      tools_menu_title: 'Menu Bar Panel',
      tools_menu_desc: 'Lives quietly in your top menu bar with fast access to translation, captions, capture, recording, and scanning.',
      tools_caption_prefix: 'Real screenshots from the Multi-tool Mac app. Full shortcuts and guides:',
      tools_caption_link: 'Read User Guide ↗',

      chip_launch: 'Launch',
      chip_mosaic: 'Mosaic',
      chip_pin: 'Pin',
      chip_ocr: 'Extract Text',
      chip_start_rec: 'Start Recording',
      chip_video: 'Video',
      chip_format: 'Format',
      chip_start_long: 'Long Capture',
      chip_fit: 'Fit Window',
      chip_save: 'Save',
      chip_mic: 'Microphone',
      chip_tr_now: 'Translate Now',
      chip_copy: 'Copy',
      chip_copy_one: 'Copy Selected',
      chip_copy_all: 'Copy All',
      chip_region_tr: 'Region Translate',
      chip_multi_cap: 'Multi-Capture',

      pr_title_1: 'Try for 7 days,',
      pr_title_2: 'unlock once.',
      pr_lead: 'Coming soon to the Mac App Store · Apple silicon & Intel Macs (macOS 15.0+)',
      sem_not: 'Not Started',
      sem_active: 'Trial Active',
      sem_expired: 'Expired',
      sem_unlocked: 'Unlocked',
      sem_note_not: 'Not Started · Aurora Violet-Blue-Pink · 7-day full trial, no auto-charge',
      sem_note_active: 'Trial Active · Ice Blue Aurora · 168 continuous hours with all tools open',
      sem_note_expired: 'Expired · Soft Lavender Aurora · Existing recordings and logs stay exportable',
      sem_note_unlocked: 'Unlocked · Champagne Gold Aurora · One-time purchase with restore support',
      pr_p1_t: '7-day full trial',
      pr_p1_d: '168 continuous hours with every feature unlocked and no usage cap.',
      pr_p2_t: 'No auto-charge',
      pr_p2_d: 'Not a subscription. Nothing converts to a paid charge when the trial ends.',
      pr_p3_t: 'One-time unlock',
      pr_p3_d: 'Planned Mainland China price is ¥38. Other regions follow local App Store pricing.',
      pr_store_pill: 'Coming to Mac App Store',
      pr_cta_info: 'Release & Licensing Details',
      pr_guide_prefix: 'For input & voice translation, annotations, scrolling capture, pinning, scanning, and recording, see the',
      pr_guide_link: 'Full User Guide ↗',

      ft_note: 'Note: Live translation, drag-select practice, silent bilingual captions timeline, and the 24s tour are front-end preset demos requiring no mic or screen permissions. Comparison, utility gallery, and caption lightbox images are real macOS captures.',

      demo_title: 'Multi-tool Guided Tour',
      demo_sub: '~24 sec · Silent chaptered demo',
      demo_ch0: 'Live',
      demo_ch1: 'Region',
      demo_ch2: 'Captions',
      demo_ch3: 'Trial',
      demo_k0: 'Live Translation',
      demo_k1: 'Region Translate · ⌥⇧T',
      demo_k2: 'Bilingual Captions · Silent Demo',
      demo_k3: 'Trial & Licensing',
      demo_c0: 'The selection stays fixed while translations update cleanly in place.',
      demo_c1: 'Drag to select and release to replace text in place; toggle anytime.',
      demo_c2: 'Built from Mac system audio with clickable transcript seeking.',
      demo_c3: 'Requires macOS 15.0 or later (Apple silicon & Intel Macs).',
      demo_end_t: '7-Day Full Free Trial',
      demo_end_s: 'No auto-charge · One-time lifetime unlock',
      demo_pause_aria: 'Pause tour',
      demo_play_aria: 'Play tour',

      st_title: 'Release & Licensing Details',
      st_sub: 'Multi-tool · Coming soon to the Mac App Store',
      st_lead: 'Multi-tool is not yet available for download on the Mac App Store. No payment or installer download is offered here.',
      st_dt1: 'Requirements',
      st_dd1: 'macOS 15.0 or later on Apple silicon and Intel Macs (current website RC: 1.14.70 · Build 116).',
      st_dt2: 'Trial Rules',
      st_dd2: 'Enjoy a 7-day full-feature trial (168 continuous hours, unlimited uses). No auto-charge when it expires.',
      st_dt3: 'One-Time Price',
      st_dd3: 'Single lifetime purchase via Apple StoreKit 2 with no subscription. Planned Mainland China price is ¥38; other regions follow local App Store pricing.',
      st_dt4: 'Restore & Data',
      st_dd4: 'Use Restore Purchases on the same Apple Account after reinstalling. Trial expiry never stops active recordings or deletes saved files.',
      st_dt5: 'Privacy',
      st_dd5: 'OCR and text translation run on-device first. Online speech recognition is off unless manually confirmed. Zero ads or tracking.',

      shot_modal_title: 'Real Captions Preview',
      shot_modal_sub: 'Actual macOS interface (sample dialogue)',
      shot_tab_cap: 'Live Captions Overlay',
      shot_tab_hist: 'Transcript Window',
    },

    ja: {
      meta_title: 'Multi-tool — Mac 向けリアルタイム画面翻訳',
      meta_desc: 'メニューバーから使える Mac 用リアルタイム画面翻訳。選択範囲翻訳（⌥⇧T）、二言語字幕、注釈スクリーンショット、画面収録をひとまとめに。Mac App Store でまもなく公開予定。',
      skip_link: '本文へ移動',

      lang_system: 'システムに従う',
      lang_zh_hans: '简体中文',
      lang_zh_hant: '繁體中文',
      lang_en: 'English',
      lang_ja: '日本語',
      lang_btn_label: '言語を切り替え（現在：{lang}）',
      lang_switched: '{lang} に切り替えました',

      theme_to_light: 'ライトモードに切り替え',
      theme_to_dark: 'ダークモードに切り替え',

      nav_live: 'リアルタイム翻訳',
      nav_region: '選択範囲翻訳',
      nav_captions: '二言語字幕',
      nav_tools: 'ツール',
      nav_guide: 'ガイド',
      nav_pricing: '試用と購入',
      nav_menu_label: 'メニュー',
      nav_menu_aria: 'ナビゲーションを開閉',
      nav_faq: 'よくある質問',
      nav_support: 'サポート',
      nav_privacy: 'プライバシー',

      hero_eyebrow: 'Multi-tool · Mac メニューバー画面翻訳',
      hero_title_1: '画面が変われば、',
      hero_title_2: '訳文も追従。',
      hero_subtitle: '固定した選択範囲のまま、元のテキスト更新に合わせて同じ位置で翻訳を切り替えます。',
      hero_watch_demo: 'デモを見る',
      hero_try_region: '範囲翻訳を試す',
      hero_mb_mode: 'リアルタイム',
      hero_mb_lang: '英 → 中',
      hero_reader_hint: '原文は自動で切り替わり、選択枠は固定されます',
      hero_caption: 'インタラクティブデモ · 固定高さの枠内で4組の例文を切り替え。通常より速いスイープ光で更新します。',

      ctrl_pause: '一時停止',
      ctrl_resume: '再開',
      ctrl_view_orig: '原文を見る',
      ctrl_view_trans: '訳文を見る',
      ctrl_copy_trans: '訳文をコピー',
      ctrl_reselect: 'やり直す',
      ctrl_copy_all: 'すべてコピー',
      ctrl_replay: 'リプレイ',
      tag_orig: '原文',
      tag_trans: '訳文',

      toast_copied_trans: '訳文をコピーしました',
      toast_copied_sel: '選択した訳文をコピーしました',
      toast_copied_subs: 'サンプル字幕をすべてコピーしました',
      toast_copy_fail: '手動で選択してコピーしてください',

      live_p0_label: 'オーロラ速報',
      live_p1_label: '朝のフェリー',
      live_p2_label: '展示メモ',
      live_p3_label: 'リリースノート',

      reg_hotkey: '既定ショートカット',
      reg_title_1: '選んだ場所を、',
      reg_title_2: 'その場で翻訳。',
      reg_subtitle: 'PC はドラッグで複数行、スマホはタップで 1 文。離した瞬間に選択位置だけを翻訳します。',
      reg_mode_tag: 'デモ',
      reg_tip: '下の文をドラッグ（モバイルはタップ）して、その場翻訳を試せます：',
      reg_status_empty: '未選択 · ドラッグまたはタップして選択',
      reg_status_orig: '第 {range} 文を選択中 · 原文を表示',
      reg_status_trans: '第 {range} 文をその場で翻訳中（他は原文のまま）',
      reg_caption: 'インタラクティブデモ · 記事と写真はサンプルです。Mac アプリでは ⌥⇧T で起動します。',

      cmp_title: '実機スクリーンショット比較',
      cmp_sub: 'スライダーを左右に動かして、macOS 上での翻訳前後をそのまま比べられます。',
      cmp_left: '実機キャプチャ · 原文（before.webp）',
      cmp_right: '実機キャプチャ · 訳文（region.webp）',
      cmp_btn_orig: '原文',
      cmp_btn_mid: '中央',
      cmp_btn_trans: '訳文',
      cmp_caption: 'Multi-tool macOS アプリの実機画像。ドラッグ、タッチ、矢印キーで操作できます。',

      cap_title_1: '音声を理解しながら、',
      cap_title_2: '映像に集中。',
      cap_subtitle: 'Mac のシステム音声から字幕を生成（マイク不使用）。この無音デモは権限不要です。',
      cap_silent: '無音デモ',
      cap_playing: '再生中 · サンプル進行',
      cap_paused: '一時停止 · サンプル進行',
      cap_mode_bi: '二言語',
      cap_mode_orig: '原文',
      cap_btn_history: '字幕履歴',
      cap_btn_real: '実機画像',
      cap_hist_title: '字幕履歴',
      cap_hist_hint: '任意の行をクリックすると該当時刻へ移動します（サンプル台詞）',
      cap_caption: 'インタラクティブデモ · オリジナル風景とプリセットタイムライン。アプリは既定でメモリ内のみ保持します。',
      cap_pause_aria: '字幕デモを一時停止',
      cap_play_aria: '字幕デモを再生',

      tools_hotkey: '多機能キャプチャ',
      tools_title_1: 'スクショも収録も、',
      tools_title_2: 'ひとまとめ。',
      tools_subtitle: '同じメニューバーパネルから日常ツールを呼び出せます。下はすべて macOS 実機キャプチャです。',
      tools_tab_mark: '注釈',
      tools_tab_record: '収録・録音',
      tools_tab_long: 'スクロール長画像',
      tools_tab_input: '入力・音声',
      tools_tab_scan: 'QR・バーコード',
      tools_tab_menu: 'メニューバー',
      tools_mini_mark_d: '矢印・モザイク・ピン留め・文字抽出',
      tools_mini_record_d: '全画面・範囲・アプリ窓・音声のみ',
      tools_mini_long_d: '縦長画像を自動結合、書き出しと OCR 対応',
      tools_mini_input_d: '画面翻訳を止めずに言語を一時切替',
      tools_mini_scan_d: '複数コードを認識し 1 件または全件コピー',
      tools_mini_menu_d: '普段は控えめに常駐し、必要な時に開けます',
      tools_mark_title: 'スクリーンショットと注釈',
      tools_mark_desc: '図形・矢印・文字・モザイクを追加でき、ピン留め、文字抽出、直接翻訳にも対応します。',
      tools_record_title: '画面収録と録音',
      tools_record_desc: '全画面、範囲、ウィンドウ、アプリ内容、音声単体の収録に対応。MP4 / M4A で保存できます。',
      tools_long_title: 'スクロール長キャプチャ',
      tools_long_desc: 'メニューバーまたは範囲選択中に G キーで開始。下にゆっくりスクロールして自動結合します。',
      tools_input_title: '入力・音声翻訳',
      tools_input_desc: '入力・貼り付け・音声入力に対応。ウィンドウ内の言語切替・入替（⇄）は一時的に反映されます。',
      tools_scan_title: 'QR・バーコード認識',
      tools_scan_desc: '複数の QR コードやバーコードをローカルで認識し、1 件またはすべてをコピーできます。',
      tools_menu_title: 'メニューバーパネル',
      tools_menu_desc: '画面上部のメニューバーから翻訳、字幕、キャプチャ、収録、スキャンへすぐアクセスできます。',
      tools_caption_prefix: 'Multi-tool macOS 実機画像。すべてのショートカットと手順は',
      tools_caption_link: 'ユーザーガイド ↗',

      chip_launch: '起動',
      chip_mosaic: 'モザイク',
      chip_pin: 'ピン留め',
      chip_ocr: '文字抽出',
      chip_start_rec: '収録開始',
      chip_video: '動画',
      chip_format: '形式',
      chip_start_long: '長画像開始',
      chip_fit: 'ウィンドウに合わせる',
      chip_save: '保存',
      chip_mic: 'マイク',
      chip_tr_now: 'すぐ翻訳',
      chip_copy: 'コピー',
      chip_copy_one: '選択項目をコピー',
      chip_copy_all: 'すべてコピー',
      chip_region_tr: '選択範囲翻訳',
      chip_multi_cap: '多機能キャプチャ',

      pr_title_1: '7日間試してから、',
      pr_title_2: '一度だけ購入。',
      pr_lead: 'Mac App Store まもなく公開 · Apple シリコン / Intel Mac（macOS 15.0 以降）',
      sem_not: '未試用',
      sem_active: '試用中',
      sem_expired: '期間終了',
      sem_unlocked: '解除済み',
      sem_note_not: '未試用 · オーロラ紫青桃 · 7日間の全機能無料試用、自動課金なし',
      sem_note_active: '試用中 · アイスブルー · 連続168時間すべての機能を利用可能',
      sem_note_expired: '期間終了 · ソフトラベンダー · 既存データや録画は保存・書き出し可能',
      sem_note_unlocked: '解除済み · シャンパンゴールド · 買い切りで永久解除、復元に対応',
      pr_p1_t: '7日間の全機能試用',
      pr_p1_d: '連続168時間、回数制限なく全機能をお試しいただけます。',
      pr_p2_t: '自動課金なし',
      pr_p2_d: 'サブスクリプションではなく、終了後に自動で課金されることはありません。',
      pr_p3_t: '買い切りで永久解除',
      pr_p3_d: '中国本土の予定価格は 38 元。その他地域は各 App Store の現地価格に準じます。',
      pr_store_pill: 'Mac App Store まもなく公開',
      pr_cta_info: '公開状況とライセンス詳細',
      pr_guide_prefix: '入力・音声翻訳、注釈、長画像、ピン留め、スキャン、収録の詳細は',
      pr_guide_link: 'ユーザーガイド ↗',

      ft_note: '注：本ページのリアルタイム翻訳、範囲翻訳練習、二言語字幕タイムライン、24秒ツアーは事前データによるフロントエンドデモで、マイクや画面権限は使用しません。比較画像・ツール一覧・字幕モーダルは macOS 実機画像です。',

      demo_title: 'Multi-tool ガイドツアー',
      demo_sub: '約24秒 · 無音チャプターデモ',
      demo_ch0: 'リアルタイム',
      demo_ch1: '選択範囲',
      demo_ch2: '二言語字幕',
      demo_ch3: '試用と公開',
      demo_k0: 'リアルタイム翻訳',
      demo_k1: '選択範囲翻訳 · ⌥⇧T',
      demo_k2: '二言語字幕 · 無音デモ',
      demo_k3: '試用とライセンス',
      demo_c0: '枠を固定したまま、テキスト更新に合わせてその場で翻訳します。',
      demo_c1: '範囲を選んで離すと翻訳表示。原文との切り替えも簡単です。',
      demo_c2: 'システム音声から字幕を生成し、履歴クリックで移動できます。',
      demo_c3: 'macOS 15.0 以降（Apple シリコン / Intel Mac）に対応。',
      demo_end_t: '7日間の無料試用',
      demo_end_s: '自動課金なし · 買い切りで永久解除',
      demo_pause_aria: 'ツアーを一時停止',
      demo_play_aria: 'ツアーを再生',

      st_title: '公開状況とライセンス詳細',
      st_sub: 'Multi-tool · Mac App Store でまもなく公開予定',
      st_lead: '現在は Mac App Store での配信前です。本ページでは決済やインストーラー配布を行っていません。',
      st_dt1: '動作環境',
      st_dd1: 'macOS 15.0 以降（Apple シリコン / Intel Mac、現在の公式サイト記載 RC：1.14.70 · Build 116）。',
      st_dt2: '試用ルール',
      st_dd2: '連続168時間・回数無制限の無料試用。終了後の自動課金や自動更新はありません。',
      st_dt3: '買い切り価格',
      st_dd3: 'Apple StoreKit 2 による一度きりの購入。中国本土予定価格は 38 元、その他地域は各 App Store に準じます。',
      st_dt4: '復元とデータ保護',
      st_dd4: '同一 Apple アカウントなら再インストール後に「購入を復元」できます。試用終了で収録中のファイルや保存データが消えることはありません。',
      st_dt5: 'プライバシー',
      st_dd5: '文字認識と翻訳は端末内処理を優先。オンライン音声認識は明示的な確認後にのみ有効化されます。広告・追跡はありません。',

      shot_modal_title: '実機字幕プレビュー',
      shot_modal_sub: '実際の macOS 画面（サンプル台詞）',
      shot_tab_cap: '二言語字幕オーバーレイ',
      shot_tab_hist: '字幕履歴ウィンドウ',
    },
  };

  function isValidPref(val) {
    return VALID_PREFS.indexOf(val) >= 0;
  }

  function isSupportedLang(val) {
    return SUPPORTED_LANGS.indexOf(val) >= 0;
  }

  function detectSystemLang() {
    const list = (Array.isArray(navigator.languages) && navigator.languages.length > 0)
      ? navigator.languages
      : [navigator.language || 'zh-Hans'];

    for (let i = 0; i < list.length; i++) {
      const lc = String(list[i] || '').toLowerCase();
      if (!lc) continue;
      if (lc.indexOf('zh') === 0) {
        if (lc.indexOf('hant') >= 0 || lc.indexOf('-tw') >= 0 || lc.indexOf('-hk') >= 0 || lc.indexOf('-mo') >= 0) {
          return 'zh-Hant';
        }
        return 'zh-Hans';
      }
      if (lc.indexOf('ja') === 0) return 'ja';
      if (lc.indexOf('en') === 0) return 'en';
    }
    return 'en';
  }

  function readStoredPref() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return isValidPref(raw) ? raw : null;
    } catch (_) {
      return null;
    }
  }

  function writeStoredPref(pref) {
    try {
      localStorage.setItem(STORAGE_KEY, pref);
    } catch (_) {}
  }

  function readQueryLang() {
    try {
      const q = new URLSearchParams(window.location.search).get('lang');
      return isValidPref(q) ? q : null;
    } catch (_) {
      return null;
    }
  }

  function resolvePref() {
    const q = readQueryLang();
    if (q) return q;

    const attr = document.documentElement.getAttribute('data-default-lang');
    if (isSupportedLang(attr) && attr !== 'zh-Hans') return attr;

    const stored = readStoredPref();
    if (stored) return stored;

    return 'system';
  }

  function resolveLang(pref) {
    if (pref === 'system') return detectSystemLang();
    return isSupportedLang(pref) ? pref : detectSystemLang();
  }

  let currentPref = resolvePref();
  let currentLang = resolveLang(currentPref);

  function t(key, vars) {
    const dict = DICTS[currentLang] || DICTS['zh-Hans'];
    let out = Object.prototype.hasOwnProperty.call(dict, key)
      ? dict[key]
      : (Object.prototype.hasOwnProperty.call(DICTS['zh-Hans'], key) ? DICTS['zh-Hans'][key] : key);
    if (vars && typeof out === 'string') {
      Object.keys(vars).forEach((k) => {
        out = out.replace(new RegExp(`\\{${k}\\}`, 'g'), String(vars[k]));
      });
    }
    return out;
  }

  function docUrlForLang(lang, page) {
    const root = document.documentElement.getAttribute('data-root') || './';
    if (lang === 'zh-Hant') return `${root}zh-Hant/${page}`;
    if (lang === 'en' || lang === 'ja') return `${root}en/${page}`;
    return `${root}${page}`;
  }

  function langDisplayName(lang) {
    const map = {
      'zh-Hans': t('lang_zh_hans'),
      'zh-Hant': t('lang_zh_hant'),
      en: t('lang_en'),
      ja: t('lang_ja'),
    };
    return map[lang] || lang;
  }

  function applyI18n(notify = false) {
    document.documentElement.setAttribute('lang', currentLang);
    document.title = t('meta_title');

    const descMeta = document.querySelector('meta[name="description"]');
    if (descMeta) descMeta.setAttribute('content', t('meta_desc'));

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (key) el.textContent = t(key);
    });

    document.querySelectorAll('[data-doc-page]').forEach((a) => {
      const page = a.getAttribute('data-doc-page');
      if (page) a.setAttribute('href', docUrlForLang(currentLang, page));
    });

    const activeLabel = t('lang_btn_label', { lang: langDisplayName(currentLang) });
    document.querySelectorAll('.lang-trigger-btn').forEach((btn) => {
      btn.setAttribute('aria-label', activeLabel);
      btn.setAttribute('title', activeLabel);
    });

    document.querySelectorAll('[data-set-lang]').forEach((item) => {
      const choice = item.getAttribute('data-set-lang');
      const active = choice === currentPref;
      item.classList.toggle('is-active', active);
      item.setAttribute('aria-pressed', String(active));
    });

    window.dispatchEvent(
      new CustomEvent('mt-lang-change', {
        detail: { lang: currentLang, pref: currentPref, notify },
      })
    );
  }

  function setPref(pref, notify = true) {
    if (!isValidPref(pref)) return;
    currentPref = pref;
    currentLang = resolveLang(pref);
    writeStoredPref(pref);
    applyI18n(notify);
  }

  /* ---------- Globe Switcher Dropdown UI (Mutual Exclusion + Smooth Transition) ---------- */
  function initLangMenus() {
    const wrappers = Array.from(document.querySelectorAll('[data-lang-dropdown]'));

    function closeAll(except) {
      wrappers.forEach((w) => {
        if (w === except) return;
        w.classList.remove('is-open');
        const btn = w.querySelector('.lang-trigger-btn');
        if (btn) btn.setAttribute('aria-expanded', 'false');
      });
    }

    window.addEventListener('mt-close-menus', (e) => {
      closeAll(e.detail?.except || null);
    });

    wrappers.forEach((w) => {
      const btn = w.querySelector('.lang-trigger-btn');
      if (!btn) return;

      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const willOpen = !w.classList.contains('is-open');
        window.dispatchEvent(new CustomEvent('mt-close-menus', { detail: { except: willOpen ? w : null } }));
        w.classList.toggle('is-open', willOpen);
        btn.setAttribute('aria-expanded', String(willOpen));
      });

      w.querySelectorAll('[data-set-lang]').forEach((item) => {
        item.addEventListener('click', () => {
          const val = item.getAttribute('data-set-lang');
          setPref(val, true);
          closeAll(null);
        });
      });
    });

    document.addEventListener('click', (e) => {
      const inside = wrappers.some((w) => w.contains(e.target));
      if (!inside) closeAll(null);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeAll(null);
    });
  }

  window.addEventListener('languagechange', () => {
    if (currentPref === 'system') {
      const next = detectSystemLang();
      if (next !== currentLang) {
        currentLang = next;
        applyI18n(false);
      }
    }
  });

  window.MTI18n = {
    STORAGE_KEY,
    VALID_PREFS,
    SUPPORTED_LANGS,
    DICTS,
    resolvePref,
    resolveLang,
    getPref: () => currentPref,
    getLang: () => currentLang,
    setPref,
    t,
    langDisplayName,
    applyI18n,
  };

  function boot() {
    initLangMenus();
    applyI18n(false);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
})();
