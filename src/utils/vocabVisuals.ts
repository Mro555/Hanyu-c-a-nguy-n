export type VocabVisualCategory =
  | 'food'
  | 'drink'
  | 'weather_nature'
  | 'transport_travel'
  | 'health_body'
  | 'emotion'
  | 'work_business'
  | 'study_edu'
  | 'tech_comm'
  | 'money_shop'
  | 'home_object'
  | 'clothing'
  | 'time_schedule'
  | 'people_family'
  | 'place_city'
  | 'culture_art'
  | 'sport_hobby'
  | 'logic_grammar';

export interface VocabVisualBadgeData {
  emoji: string;
  category: VocabVisualCategory;
  labelVn: string;
  /** Light-mode container background & border */
  lightClass: string;
  /** Dark-mode container background & border */
  darkClass: string;
  /** Subtle accent text color */
  accentTextClass: string;
}

interface CategoryStyle {
  labelVn: string;
  lightClass: string;
  darkClass: string;
  accentTextClass: string;
}

const CATEGORY_STYLES: Record<VocabVisualCategory, CategoryStyle> = {
  food: {
    labelVn: 'Ẩm thực',
    lightClass: 'bg-gradient-to-br from-orange-50 via-amber-50 to-orange-100/90 border-orange-200/90',
    darkClass: 'dark:from-orange-950/75 dark:via-amber-950/60 dark:to-orange-900/50 dark:border-orange-700/60',
    accentTextClass: 'text-orange-700 dark:text-orange-300',
  },
  drink: {
    labelVn: 'Đồ uống',
    lightClass: 'bg-gradient-to-br from-cyan-50 via-sky-50 to-teal-100/80 border-cyan-200/90',
    darkClass: 'dark:from-cyan-950/75 dark:via-sky-950/60 dark:to-teal-900/50 dark:border-cyan-700/60',
    accentTextClass: 'text-cyan-700 dark:text-cyan-300',
  },
  weather_nature: {
    labelVn: 'Thiên nhiên',
    lightClass: 'bg-gradient-to-br from-emerald-50 via-green-50 to-teal-100/85 border-emerald-200/90',
    darkClass: 'dark:from-emerald-950/75 dark:via-green-950/60 dark:to-teal-900/50 dark:border-emerald-700/60',
    accentTextClass: 'text-emerald-700 dark:text-emerald-300',
  },
  transport_travel: {
    labelVn: 'Du lịch & Di chuyển',
    lightClass: 'bg-gradient-to-br from-sky-50 via-blue-50 to-indigo-100/80 border-sky-200/90',
    darkClass: 'dark:from-sky-950/75 dark:via-blue-950/60 dark:to-indigo-900/50 dark:border-sky-700/60',
    accentTextClass: 'text-sky-700 dark:text-sky-300',
  },
  health_body: {
    labelVn: 'Sức khỏe & Cơ thể',
    lightClass: 'bg-gradient-to-br from-rose-50 via-red-50 to-pink-100/80 border-rose-200/90',
    darkClass: 'dark:from-rose-950/75 dark:via-red-950/60 dark:to-pink-900/50 dark:border-rose-700/60',
    accentTextClass: 'text-rose-700 dark:text-rose-300',
  },
  emotion: {
    labelVn: 'Cảm xúc',
    lightClass: 'bg-gradient-to-br from-pink-50 via-rose-50 to-amber-50 border-pink-200/90',
    darkClass: 'dark:from-pink-950/75 dark:via-rose-950/60 dark:to-amber-950/45 dark:border-pink-700/60',
    accentTextClass: 'text-pink-700 dark:text-pink-300',
  },
  work_business: {
    labelVn: 'Công việc',
    lightClass: 'bg-gradient-to-br from-indigo-50 via-slate-50 to-blue-100/80 border-indigo-200/90',
    darkClass: 'dark:from-indigo-950/75 dark:via-slate-900/75 dark:to-blue-950/55 dark:border-indigo-700/60',
    accentTextClass: 'text-indigo-700 dark:text-indigo-300',
  },
  study_edu: {
    labelVn: 'Học tập',
    lightClass: 'bg-gradient-to-br from-violet-50 via-purple-50 to-indigo-100/80 border-violet-200/90',
    darkClass: 'dark:from-violet-950/75 dark:via-purple-950/60 dark:to-indigo-900/50 dark:border-violet-700/60',
    accentTextClass: 'text-violet-700 dark:text-violet-300',
  },
  tech_comm: {
    labelVn: 'Công nghệ & Giao tiếp',
    lightClass: 'bg-gradient-to-br from-blue-50 via-cyan-50 to-sky-100/85 border-blue-200/90',
    darkClass: 'dark:from-blue-950/75 dark:via-cyan-950/60 dark:to-sky-900/50 dark:border-blue-700/60',
    accentTextClass: 'text-blue-700 dark:text-blue-300',
  },
  money_shop: {
    labelVn: 'Mua sắm & Tài chính',
    lightClass: 'bg-gradient-to-br from-amber-50 via-yellow-50 to-orange-100/80 border-amber-200/90',
    darkClass: 'dark:from-amber-950/75 dark:via-yellow-950/60 dark:to-orange-900/45 dark:border-amber-700/60',
    accentTextClass: 'text-amber-700 dark:text-amber-300',
  },
  home_object: {
    labelVn: 'Đời sống & Đồ vật',
    lightClass: 'bg-gradient-to-br from-teal-50 via-emerald-50 to-cyan-100/75 border-teal-200/90',
    darkClass: 'dark:from-teal-950/75 dark:via-emerald-950/60 dark:to-cyan-900/45 dark:border-teal-700/60',
    accentTextClass: 'text-teal-700 dark:text-teal-300',
  },
  clothing: {
    labelVn: 'Trang phục',
    lightClass: 'bg-gradient-to-br from-fuchsia-50 via-pink-50 to-purple-100/75 border-fuchsia-200/90',
    darkClass: 'dark:from-fuchsia-950/75 dark:via-pink-950/60 dark:to-purple-900/45 dark:border-fuchsia-700/60',
    accentTextClass: 'text-fuchsia-700 dark:text-fuchsia-300',
  },
  time_schedule: {
    labelVn: 'Thời gian',
    lightClass: 'bg-gradient-to-br from-sky-50 via-indigo-50 to-slate-100 border-sky-200/90',
    darkClass: 'dark:from-sky-950/75 dark:via-indigo-950/60 dark:to-slate-900/70 dark:border-sky-700/60',
    accentTextClass: 'text-sky-700 dark:text-sky-300',
  },
  people_family: {
    labelVn: 'Con người & Quan hệ',
    lightClass: 'bg-gradient-to-br from-amber-50 via-rose-50 to-orange-100/75 border-amber-200/90',
    darkClass: 'dark:from-amber-950/70 dark:via-rose-950/55 dark:to-orange-950/45 dark:border-amber-700/60',
    accentTextClass: 'text-amber-700 dark:text-amber-300',
  },
  place_city: {
    labelVn: 'Địa điểm',
    lightClass: 'bg-gradient-to-br from-emerald-50 via-lime-50 to-green-100/80 border-emerald-200/90',
    darkClass: 'dark:from-emerald-950/75 dark:via-lime-950/50 dark:to-green-950/55 dark:border-emerald-700/60',
    accentTextClass: 'text-emerald-700 dark:text-emerald-300',
  },
  culture_art: {
    labelVn: 'Văn hóa & Nghệ thuật',
    lightClass: 'bg-gradient-to-br from-purple-50 via-fuchsia-50 to-amber-50 border-purple-200/90',
    darkClass: 'dark:from-purple-950/75 dark:via-fuchsia-950/55 dark:to-amber-950/40 dark:border-purple-700/60',
    accentTextClass: 'text-purple-700 dark:text-purple-300',
  },
  sport_hobby: {
    labelVn: 'Thể thao & Giải trí',
    lightClass: 'bg-gradient-to-br from-lime-50 via-green-50 to-emerald-100/80 border-lime-300/80',
    darkClass: 'dark:from-lime-950/70 dark:via-green-950/60 dark:to-emerald-950/55 dark:border-lime-700/60',
    accentTextClass: 'text-lime-700 dark:text-lime-300',
  },
  logic_grammar: {
    labelVn: 'Từ vựng & Ngữ pháp',
    lightClass: 'bg-gradient-to-br from-slate-50 via-emerald-50/50 to-slate-100 border-slate-200/90',
    darkClass: 'dark:from-slate-800/85 dark:via-slate-900/75 dark:to-emerald-950/40 dark:border-slate-700/70',
    accentTextClass: 'text-slate-700 dark:text-slate-300',
  },
};

function makeBadge(emoji: string, category: VocabVisualCategory): VocabVisualBadgeData {
  const style = CATEGORY_STYLES[category];
  return {
    emoji,
    category,
    labelVn: style.labelVn,
    lightClass: style.lightClass,
    darkClass: style.darkClass,
    accentTextClass: style.accentTextClass,
  };
}

/**
 * Exact high-precision Hanzi -> [emoji, category] mappings for rich HSK 3 & HSK 4 vocabulary.
 */
const EXACT_HANZI_VISUALS: Record<string, [string, VocabVisualCategory]> = {
  // Food & Taste
  辣椒: ['🌶️', 'food'],
  辣: ['🌶️', 'food'],
  火锅: ['🍲', 'food'],
  烤鸭: ['🍗', 'food'],
  饺子: ['🥟', 'food'],
  面条: ['🍜', 'food'],
  米饭: ['🍚', 'food'],
  面包: ['🍞', 'food'],
  蛋糕: ['🎂', 'food'],
  水果: ['🍎', 'food'],
  苹果: ['🍎', 'food'],
  西瓜: ['🍉', 'food'],
  香蕉: ['🍌', 'food'],
  葡萄: ['🍇', 'food'],
  鸡蛋: ['🥚', 'food'],
  牛奶: ['🥛', 'drink'],
  咖啡: ['☕', 'drink'],
  茶: ['🍵', 'drink'],
  绿茶: ['🍵', 'drink'],
  果汁: ['🧃', 'drink'],
  啤酒: ['🍺', 'drink'],
  酒: ['🍷', 'drink'],
  矿泉水: ['💧', 'drink'],
  饮料: ['🥤', 'drink'],
  甜: ['🍯', 'food'],
  酸: ['🍋', 'food'],
  苦: ['🍵', 'food'],
  咸: ['🧂', 'food'],
  香: ['🍲', 'food'],
  味道: ['😋', 'food'],
  菜单: ['📋', 'food'],
  点菜: ['🍽️', 'food'],
  筷子: ['🥢', 'food'],
  碗: ['🥣', 'food'],
  盘子: ['🍽️', 'food'],
  厨师: ['👨‍🍳', 'food'],
  厨房: ['🍳', 'food'],
  饭馆: ['🍜', 'food'],
  餐厅: ['🍽️', 'food'],
  饿: ['🍽️', 'food'],
  饱: ['😋', 'food'],
  零食: ['🍿', 'food'],
  巧克力: ['🍫', 'food'],
  冰淇淋: ['🍦', 'food'],
  蔬菜: ['🥬', 'food'],
  西红柿: ['🍅', 'food'],
  肉: ['🥩', 'food'],
  鱼: ['🐟', 'food'],
  汤: ['🥣', 'food'],
  盐: ['🧂', 'food'],
  糖: ['🍬', 'food'],
  油: ['🫗', 'food'],
  请客: ['🍽️', 'food'],

  // Travel & Transport
  飞机: ['✈️', 'transport_travel'],
  机场: ['🛫', 'transport_travel'],
  航班: ['✈️', 'transport_travel'],
  机票: ['🎫', 'transport_travel'],
  车票: ['🎟️', 'transport_travel'],
  票: ['🎫', 'transport_travel'],
  护照: ['🛂', 'transport_travel'],
  签证: ['🛂', 'transport_travel'],
  行李: ['🧳', 'transport_travel'],
  行李箱: ['🧳', 'transport_travel'],
  旅游: ['🧳', 'transport_travel'],
  旅行: ['✈️', 'transport_travel'],
  导游: ['🧭', 'transport_travel'],
  风景: ['🏞️', 'transport_travel'],
  地图: ['🗺️', 'transport_travel'],
  火车: ['🚂', 'transport_travel'],
  高铁: ['🚄', 'transport_travel'],
  地铁: ['🚇', 'transport_travel'],
  公共汽车: ['🚌', 'transport_travel'],
  出租车: ['🚕', 'transport_travel'],
  自行车: ['🚲', 'transport_travel'],
  骑: ['🚴', 'transport_travel'],
  船: ['🚢', 'transport_travel'],
  开车: ['🚗', 'transport_travel'],
  司机: ['🚖', 'transport_travel'],
  交通: ['🚦', 'transport_travel'],
  堵车: ['🚗', 'transport_travel'],
  十字路口: ['🚦', 'transport_travel'],
  红绿灯: ['🚦', 'transport_travel'],
  桥: ['🌉', 'transport_travel'],
  宾馆: ['🏨', 'transport_travel'],
  酒店: ['🏨', 'transport_travel'],
  出发: ['🚀', 'transport_travel'],
  到达: ['📍', 'transport_travel'],
  迷路: ['🧭', 'transport_travel'],
  方向: ['🧭', 'transport_travel'],
  东: ['🧭', 'transport_travel'],
  西: ['🧭', 'transport_travel'],
  南: ['🧭', 'transport_travel'],
  北: ['🧭', 'transport_travel'],

  // Weather & Nature
  天气: ['🌤️', 'weather_nature'],
  太阳: ['☀️', 'weather_nature'],
  阳光: ['☀️', 'weather_nature'],
  月亮: ['🌙', 'weather_nature'],
  星星: ['⭐', 'weather_nature'],
  云: ['☁️', 'weather_nature'],
  阴: ['☁️', 'weather_nature'],
  晴: ['☀️', 'weather_nature'],
  雨: ['🌧️', 'weather_nature'],
  下雨: ['🌧️', 'weather_nature'],
  雪: ['❄️', 'weather_nature'],
  下雪: ['❄️', 'weather_nature'],
  风: ['💨', 'weather_nature'],
  刮风: ['💨', 'weather_nature'],
  春天: ['🌸', 'weather_nature'],
  夏天: ['☀️', 'weather_nature'],
  秋天: ['🍂', 'weather_nature'],
  冬天: ['⛄', 'weather_nature'],
  季节: ['🍂', 'weather_nature'],
  气候: ['🌦️', 'weather_nature'],
  温度: ['🌡️', 'weather_nature'],
  气温: ['🌡️', 'weather_nature'],
  冷: ['🥶', 'weather_nature'],
  热: ['🥵', 'weather_nature'],
  暖和: ['🌤️', 'weather_nature'],
  凉快: ['🍃', 'weather_nature'],
  花: ['🌺', 'weather_nature'],
  草: ['🌿', 'weather_nature'],
  树: ['🌳', 'weather_nature'],
  森林: ['🌲', 'weather_nature'],
  山: ['🏔️', 'weather_nature'],
  河: ['🏞️', 'weather_nature'],
  海: ['🌊', 'weather_nature'],
  海洋: ['🌊', 'weather_nature'],
  地球: ['🌍', 'weather_nature'],
  环境: ['🌿', 'weather_nature'],
  环保: ['♻️', 'weather_nature'],
  污染: ['🌫️', 'weather_nature'],
  空气: ['🌬️', 'weather_nature'],
  熊猫: ['🐼', 'weather_nature'],
  猫: ['🐱', 'weather_nature'],
  狗: ['🐶', 'weather_nature'],
  鸟: ['🐦', 'weather_nature'],
  马: ['🐴', 'weather_nature'],
  羊: ['🐑', 'weather_nature'],
  动物: ['🐾', 'weather_nature'],
  动物园: ['🦁', 'weather_nature'],
  植物: ['🌱', 'weather_nature'],
  叶子: ['🍃', 'weather_nature'],

  // Health & Body
  医院: ['🏥', 'health_body'],
  医生: ['👨‍⚕️', 'health_body'],
  护士: ['👩‍⚕️', 'health_body'],
  病人: ['🤒', 'health_body'],
  生病: ['🤒', 'health_body'],
  感冒: ['🤧', 'health_body'],
  发烧: ['🌡️', 'health_body'],
  咳嗽: ['😷', 'health_body'],
  头疼: ['🤕', 'health_body'],
  肚子疼: ['🤢', 'health_body'],
  疼: ['🩹', 'health_body'],
  药: ['💊', 'health_body'],
  打针: ['💉', 'health_body'],
  健康: ['💪', 'health_body'],
  身体: ['🫀', 'health_body'],
  锻炼: ['🏋️', 'health_body'],
  减肥: ['⚖️', 'health_body'],
  胖: ['⚖️', 'health_body'],
  瘦: ['⚖️', 'health_body'],
  眼睛: ['👀', 'health_body'],
  耳朵: ['👂', 'health_body'],
  鼻子: ['👃', 'health_body'],
  嘴: ['👄', 'health_body'],
  牙: ['🦷', 'health_body'],
  刷牙: ['🪥', 'health_body'],
  脸: ['🙂', 'health_body'],
  手: ['✋', 'health_body'],
  脚: ['🦶', 'health_body'],
  腿: ['🦵', 'health_body'],
  头发: ['💇', 'health_body'],
  皮肤: ['✨', 'health_body'],
  心: ['❤️', 'health_body'],
  睡觉: ['😴', 'health_body'],
  休息: ['🛋️', 'health_body'],
  累: ['😮‍💨', 'health_body'],
  困: ['😪', 'health_body'],
  醒: ['🌅', 'health_body'],
  梦: ['💭', 'health_body'],
  洗澡: ['🚿', 'health_body'],

  // Emotion & Personality
  高兴: ['😊', 'emotion'],
  开心: ['😄', 'emotion'],
  快乐: ['🥳', 'emotion'],
  愉快: ['😊', 'emotion'],
  幸福: ['💖', 'emotion'],
  满意: ['😌', 'emotion'],
  骄傲: ['🌟', 'emotion'],
  自信: ['💪', 'emotion'],
  热情: ['🔥', 'emotion'],
  幽默: ['😄', 'emotion'],
  可爱: ['🥰', 'emotion'],
  聪明: ['🧠', 'emotion'],
  认真: ['🎯', 'emotion'],
  仔细: ['🔍', 'emotion'],
  耐心: ['🕊️', 'emotion'],
  勇敢: ['🦁', 'emotion'],
  诚实: ['🤝', 'emotion'],
  礼貌: ['🙇', 'emotion'],
  尊重: ['🙏', 'emotion'],
  感动: ['🥹', 'emotion'],
  激动: ['🤩', 'emotion'],
  兴奋: ['🎉', 'emotion'],
  微笑: ['🙂', 'emotion'],
  笑: ['😄', 'emotion'],
  哭: ['😢', 'emotion'],
  难过: ['😢', 'emotion'],
  伤心: ['💔', 'emotion'],
  生气: ['😠', 'emotion'],
  着急: ['😰', 'emotion'],
  担心: ['😟', 'emotion'],
  害怕: ['😨', 'emotion'],
  紧张: ['😬', 'emotion'],
  压力: ['🏋️', 'emotion'],
  烦恼: ['😣', 'emotion'],
  后悔: ['😔', 'emotion'],
  失望: ['😞', 'emotion'],
  无聊: ['🥱', 'emotion'],
  寂寞: ['🌙', 'emotion'],
  孤独: ['🌧️', 'emotion'],
  吃惊: ['😲', 'emotion'],
  惊讶: ['😮', 'emotion'],
  羡慕: ['🤩', 'emotion'],
  害羞: ['😳', 'emotion'],
  马虎: ['🙈', 'emotion'],
  懒: ['🦥', 'emotion'],
  爱: ['❤️', 'emotion'],
  爱情: ['💕', 'emotion'],
  喜欢: ['💗', 'emotion'],
  想念: ['💌', 'emotion'],

  // Work & Business
  工作: ['💼', 'work_business'],
  公司: ['🏢', 'work_business'],
  办公室: ['🖥️', 'work_business'],
  经理: ['👔', 'work_business'],
  老板: ['👔', 'work_business'],
  同事: ['🤝', 'work_business'],
  职员: ['👩‍💼', 'work_business'],
  员工: ['🧑‍💼', 'work_business'],
  会议: ['📊', 'work_business'],
  开会: ['📊', 'work_business'],
  面试: ['🤝', 'work_business'],
  招聘: ['📢', 'work_business'],
  简历: ['📄', 'work_business'],
  加班: ['🌙', 'work_business'],
  出差: ['🧳', 'work_business'],
  工资: ['💵', 'work_business'],
  奖金: ['🏆', 'work_business'],
  职业: ['💼', 'work_business'],
  专业: ['🎓', 'work_business'],
  经验: ['🧭', 'work_business'],
  能力: ['⚡', 'work_business'],
  成功: ['🏆', 'work_business'],
  失败: ['📉', 'work_business'],
  竞争: ['🏁', 'work_business'],
  合作: ['🤝', 'work_business'],
  项目: ['📋', 'work_business'],
  计划: ['🗓️', 'work_business'],
  报告: ['📑', 'work_business'],
  材料: ['📂', 'work_business'],
  合同: ['📝', 'work_business'],
  任务: ['✅', 'work_business'],
  效率: ['⚡', 'work_business'],
  责任: ['🛡️', 'work_business'],
  顾客: ['🛍️', 'work_business'],
  服务员: ['💁', 'work_business'],
  律师: ['⚖️', 'work_business'],
  记者: ['🎙️', 'work_business'],
  科学家: ['🔬', 'work_business'],
  经济: ['📈', 'work_business'],
  生意: ['🏪', 'work_business'],

  // Study & Education
  学习: ['📚', 'study_edu'],
  学校: ['🏫', 'study_edu'],
  大学: ['🎓', 'study_edu'],
  教室: ['🏫', 'study_edu'],
  图书馆: ['📚', 'study_edu'],
  老师: ['👩‍🏫', 'study_edu'],
  教授: ['🎓', 'study_edu'],
  学生: ['🎒', 'study_edu'],
  同学: ['🧑‍🎓', 'study_edu'],
  书: ['📖', 'study_edu'],
  课本: ['📘', 'study_edu'],
  词典: ['📕', 'study_edu'],
  字典: ['📕', 'study_edu'],
  笔记: ['📓', 'study_edu'],
  笔记本: ['📓', 'study_edu'],
  作业: ['📝', 'study_edu'],
  练习: ['✍️', 'study_edu'],
  复习: ['🔄', 'study_edu'],
  预习: ['👀', 'study_edu'],
  考试: ['📝', 'study_edu'],
  成绩: ['🏅', 'study_edu'],
  毕业: ['🎓', 'study_edu'],
  奖学金: ['🏅', 'study_edu'],
  知识: ['💡', 'study_edu'],
  科学: ['🔬', 'study_edu'],
  数学: ['📐', 'study_edu'],
  历史: ['🏛️', 'study_edu'],
  地理: ['🌐', 'study_edu'],
  语言: ['🗣️', 'study_edu'],
  汉语: ['🀄', 'study_edu'],
  中文: ['🀄', 'study_edu'],
  汉字: ['✍️', 'study_edu'],
  普通话: ['🗣️', 'study_edu'],
  语法: ['📐', 'study_edu'],
  词语: ['🔤', 'study_edu'],
  句子: ['💬', 'study_edu'],
  文章: ['📰', 'study_edu'],
  故事: ['📖', 'study_edu'],
  小说: ['📚', 'study_edu'],
  报纸: ['📰', 'study_edu'],
  杂志: ['🗞️', 'study_edu'],
  笔: ['✒️', 'study_edu'],
  铅笔: ['✏️', 'study_edu'],
  黑板: ['🧑‍🏫', 'study_edu'],
  问题: ['❓', 'study_edu'],
  答案: ['✅', 'study_edu'],
  办法: ['💡', 'study_edu'],
  方法: ['🧭', 'study_edu'],
  研究: ['🔬', 'study_edu'],
  调查: ['📊', 'study_edu'],

  // Tech & Communication
  电脑: ['💻', 'tech_comm'],
  手机: ['📱', 'tech_comm'],
  电话: ['📞', 'tech_comm'],
  网络: ['🌐', 'tech_comm'],
  互联网: ['🌐', 'tech_comm'],
  网站: ['🌍', 'tech_comm'],
  上网: ['💻', 'tech_comm'],
  电子邮件: ['📧', 'tech_comm'],
  邮件: ['📧', 'tech_comm'],
  短信: ['💬', 'tech_comm'],
  微信: ['💬', 'tech_comm'],
  消息: ['📩', 'tech_comm'],
  通知: ['🔔', 'tech_comm'],
  新闻: ['📺', 'tech_comm'],
  电视: ['📺', 'tech_comm'],
  广播: ['📻', 'tech_comm'],
  相机: ['📷', 'tech_comm'],
  照相机: ['📷', 'tech_comm'],
  照相: ['📸', 'tech_comm'],
  拍照: ['📸', 'tech_comm'],
  照片: ['🖼️', 'tech_comm'],
  视频: ['🎬', 'tech_comm'],
  密码: ['🔐', 'tech_comm'],
  下载: ['⬇️', 'tech_comm'],
  软件: ['🧩', 'tech_comm'],
  科技: ['🤖', 'tech_comm'],
  聊天: ['💬', 'tech_comm'],
  交流: ['🗣️', 'tech_comm'],
  讨论: ['💭', 'tech_comm'],
  商量: ['🤝', 'tech_comm'],
  联系: ['📲', 'tech_comm'],
  约会: ['📅', 'tech_comm'],
  声音: ['🔊', 'tech_comm'],
  安静: ['🤫', 'tech_comm'],
  热闹: ['🎉', 'tech_comm'],
  信: ['✉️', 'tech_comm'],
  寄: ['📮', 'tech_comm'],
  快递: ['📦', 'tech_comm'],

  // Money & Shopping
  钱: ['💰', 'money_shop'],
  人民币: ['💴', 'money_shop'],
  银行: ['🏦', 'money_shop'],
  信用卡: ['💳', 'money_shop'],
  现金: ['💵', 'money_shop'],
  零钱: ['🪙', 'money_shop'],
  存钱: ['🏦', 'money_shop'],
  价格: ['🏷️', 'money_shop'],
  便宜: ['🏷️', 'money_shop'],
  贵: ['💎', 'money_shop'],
  打折: ['🏷️', 'money_shop'],
  免费: ['🆓', 'money_shop'],
  购物: ['🛒', 'money_shop'],
  买: ['🛍️', 'money_shop'],
  卖: ['🏪', 'money_shop'],
  商店: ['🏪', 'money_shop'],
  超市: ['🛒', 'money_shop'],
  市场: ['🏪', 'money_shop'],
  商场: ['🏬', 'money_shop'],
  质量: ['⭐', 'money_shop'],
  品牌: ['🏷️', 'money_shop'],
  广告: ['📣', 'money_shop'],
  礼物: ['🎁', 'money_shop'],
  红包: ['🧧', 'money_shop'],
  浪费: ['💸', 'money_shop'],
  节约: ['🪙', 'money_shop'],
  省: ['🪙', 'money_shop'],
  花钱: ['💳', 'money_shop'],
  付钱: ['💳', 'money_shop'],
  结账: ['🧾', 'money_shop'],

  // Home & Everyday Objects
  家: ['🏡', 'home_object'],
  房子: ['🏠', 'home_object'],
  房间: ['🛏️', 'home_object'],
  客厅: ['🛋️', 'home_object'],
  卧室: ['🛏️', 'home_object'],
  洗手间: ['🚻', 'home_object'],
  家具: ['🪑', 'home_object'],
  桌子: ['🪑', 'home_object'],
  椅子: ['🪑', 'home_object'],
  沙发: ['🛋️', 'home_object'],
  床: ['🛏️', 'home_object'],
  灯: ['💡', 'home_object'],
  冰箱: ['🧊', 'home_object'],
  空调: ['❄️', 'home_object'],
  洗衣机: ['🧺', 'home_object'],
  电梯: ['🛗', 'home_object'],
  窗户: ['🪟', 'home_object'],
  门: ['🚪', 'home_object'],
  钥匙: ['🔑', 'home_object'],
  伞: ['☂️', 'home_object'],
  雨伞: ['☂️', 'home_object'],
  镜子: ['🪞', 'home_object'],
  毛巾: ['🧻', 'home_object'],
  肥皂: ['🧼', 'home_object'],
  牙膏: ['🪥', 'home_object'],
  杯子: ['🥤', 'home_object'],
  瓶子: ['🍼', 'home_object'],
  盒子: ['📦', 'home_object'],
  袋子: ['🛍️', 'home_object'],
  包: ['👜', 'home_object'],
  钱包: ['👛', 'home_object'],
  垃圾: ['🗑️', 'home_object'],
  垃圾桶: ['🗑️', 'home_object'],
  打扫: ['🧹', 'home_object'],
  干净: ['✨', 'home_object'],
  脏: ['🧹', 'home_object'],
  整齐: ['📐', 'home_object'],
  乱: ['🌀', 'home_object'],
  搬家: ['🚚', 'home_object'],
  租: ['🔑', 'home_object'],
  房租: ['🏠', 'home_object'],

  // Clothing & Appearance
  衣服: ['👕', 'clothing'],
  衬衫: ['👔', 'clothing'],
  裙子: ['👗', 'clothing'],
  裤子: ['👖', 'clothing'],
  短裤: ['🩳', 'clothing'],
  大衣: ['🧥', 'clothing'],
  毛衣: ['🧶', 'clothing'],
  鞋: ['👟', 'clothing'],
  鞋子: ['👟', 'clothing'],
  皮鞋: ['👞', 'clothing'],
  袜子: ['🧦', 'clothing'],
  帽子: ['🧢', 'clothing'],
  眼镜: ['👓', 'clothing'],
  手表: ['⌚', 'clothing'],
  领带: ['👔', 'clothing'],
  穿: ['👕', 'clothing'],
  戴: ['👓', 'clothing'],
  脱: ['🧥', 'clothing'],
  换: ['🔄', 'clothing'],
  颜色: ['🎨', 'clothing'],
  红: ['🔴', 'clothing'],
  蓝: ['🔵', 'clothing'],
  绿: ['🟢', 'clothing'],
  黄: ['🟡', 'clothing'],
  白: ['⚪', 'clothing'],
  黑: ['⚫', 'clothing'],
  漂亮: ['✨', 'clothing'],
  帅: ['😎', 'clothing'],
  美: ['🌸', 'clothing'],
  时尚: ['👗', 'clothing'],
  打扮: ['💄', 'clothing'],

  // Time & Schedule
  时间: ['⏰', 'time_schedule'],
  钟: ['🕰️', 'time_schedule'],
  闹钟: ['⏰', 'time_schedule'],
  分钟: ['⏱️', 'time_schedule'],
  小时: ['⏳', 'time_schedule'],
  刻: ['🕒', 'time_schedule'],
  半: ['🌗', 'time_schedule'],
  早上: ['🌅', 'time_schedule'],
  上午: ['🌤️', 'time_schedule'],
  中午: ['☀️', 'time_schedule'],
  下午: ['🌇', 'time_schedule'],
  晚上: ['🌙', 'time_schedule'],
  夜里: ['🌃', 'time_schedule'],
  周末: ['🎉', 'time_schedule'],
  假期: ['🏖️', 'time_schedule'],
  放假: ['🏖️', 'time_schedule'],
  节日: ['🎊', 'time_schedule'],
  春节: ['🧧', 'time_schedule'],
  生日: ['🎂', 'time_schedule'],
  世纪: ['🏛️', 'time_schedule'],
  过去: ['⏪', 'time_schedule'],
  现在: ['⏺️', 'time_schedule'],
  将来: ['⏩', 'time_schedule'],
  未来: ['🚀', 'time_schedule'],
  准时: ['⏰', 'time_schedule'],
  按时: ['✅', 'time_schedule'],
  迟到: ['🏃', 'time_schedule'],
  提前: ['⏩', 'time_schedule'],
  推迟: ['⏳', 'time_schedule'],
  来得及: ['⏱️', 'time_schedule'],
  来不及: ['⌛', 'time_schedule'],

  // People & Relationships
  朋友: ['🧑‍🤝‍🧑', 'people_family'],
  友谊: ['🤝', 'people_family'],
  家庭: ['🏡', 'people_family'],
  父母: ['👨‍👩‍👧', 'people_family'],
  爸爸: ['👨', 'people_family'],
  妈妈: ['👩', 'people_family'],
  爷爷: ['👴', 'people_family'],
  奶奶: ['👵', 'people_family'],
  哥哥: ['🧑', 'people_family'],
  姐姐: ['👩', 'people_family'],
  弟弟: ['👦', 'people_family'],
  妹妹: ['👧', 'people_family'],
  孩子: ['🧒', 'people_family'],
  儿子: ['👦', 'people_family'],
  女儿: ['👧', 'people_family'],
  丈夫: ['🤵', 'people_family'],
  妻子: ['👰', 'people_family'],
  结婚: ['💍', 'people_family'],
  离婚: ['💔', 'people_family'],
  邻居: ['🏘️', 'people_family'],
  亲戚: ['👨‍👩‍👧‍👦', 'people_family'],
  客人: ['🛎️', 'people_family'],
  主人: ['🏡', 'people_family'],
  老年人: ['👴', 'people_family'],
  年轻人: ['🧑', 'people_family'],
  儿童: ['🧒', 'people_family'],
  性别: ['⚧️', 'people_family'],
  性格: ['🎭', 'people_family'],

  // Places & Buildings
  城市: ['🏙️', 'place_city'],
  农村: ['🌾', 'place_city'],
  公园: ['🌳', 'place_city'],
  广场: ['🏛️', 'place_city'],
  博物馆: ['🏛️', 'place_city'],
  电影院: ['🎬', 'place_city'],
  体育馆: ['🏟️', 'place_city'],
  花园: ['🌷', 'place_city'],
  街道: ['🛣️', 'place_city'],
  马路: ['🛣️', 'place_city'],
  大使馆: ['🏛️', 'place_city'],
  邮局: ['📮', 'place_city'],
  警察局: ['🚓', 'place_city'],
  警察: ['👮', 'place_city'],
  长城: ['🏯', 'place_city'],
  故宫: ['🏯', 'place_city'],
  北京: ['🏯', 'place_city'],
  上海: ['🏙️', 'place_city'],
  中国: ['🏮', 'place_city'],
  世界: ['🌍', 'place_city'],
  国家: ['🏳️', 'place_city'],
  首都: ['🏛️', 'place_city'],
  地方: ['📍', 'place_city'],
  附近: ['📍', 'place_city'],
  对面: ['↔️', 'place_city'],

  // Culture & Art
  文化: ['🏮', 'culture_art'],
  艺术: ['🎨', 'culture_art'],
  音乐: ['🎵', 'culture_art'],
  歌: ['🎤', 'culture_art'],
  唱歌: ['🎤', 'culture_art'],
  跳舞: ['💃', 'culture_art'],
  钢琴: ['🎹', 'culture_art'],
  吉他: ['🎸', 'culture_art'],
  画: ['🎨', 'culture_art'],
  画画: ['🎨', 'culture_art'],
  书法: ['🖌️', 'culture_art'],
  京剧: ['🎭', 'culture_art'],
  演出: ['🎭', 'culture_art'],
  节目: ['📺', 'culture_art'],
  电影: ['🎬', 'culture_art'],
  演员: ['🎭', 'culture_art'],
  导演: ['🎬', 'culture_art'],
  传统: ['🏮', 'culture_art'],
  风俗: ['🎐', 'culture_art'],
  习惯: ['🔄', 'culture_art'],
  灯笼: ['🏮', 'culture_art'],
  龙: ['🐉', 'culture_art'],

  // Sports & Hobbies
  运动: ['🏃', 'sport_hobby'],
  体育: ['🏅', 'sport_hobby'],
  比赛: ['🏆', 'sport_hobby'],
  冠军: ['🥇', 'sport_hobby'],
  输: ['📉', 'sport_hobby'],
  赢: ['🏆', 'sport_hobby'],
  跑步: ['🏃', 'sport_hobby'],
  散步: ['🚶', 'sport_hobby'],
  游泳: ['🏊', 'sport_hobby'],
  爬山: ['⛰️', 'sport_hobby'],
  足球: ['⚽', 'sport_hobby'],
  篮球: ['🏀', 'sport_hobby'],
  乒乓球: ['🏓', 'sport_hobby'],
  羽毛球: ['🏸', 'sport_hobby'],
  网球: ['🎾', 'sport_hobby'],
  太极拳: ['🥋', 'sport_hobby'],
  功夫: ['🥋', 'sport_hobby'],
  游戏: ['🎮', 'sport_hobby'],
  下棋: ['♟️', 'sport_hobby'],
  爱好: ['⭐', 'sport_hobby'],
  兴趣: ['✨', 'sport_hobby'],
  派对: ['🎉', 'sport_hobby'],
  聚会: ['🥂', 'sport_hobby'],
  钓鱼: ['🎣', 'sport_hobby'],
};

interface SemanticRule {
  category: VocabVisualCategory;
  emoji: string;
  hanziPatterns?: RegExp;
  meaningTerms?: string[];
}

function buildVnPhraseRegex(terms: string[]): RegExp {
  const escaped = terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  return new RegExp(
    `(?:^|[\\s,.;:!?()\\[\\]"'“”/—–-])(?:${escaped.join('|')})(?=$|[\\s,.;:!?()\\[\\]"'“”/—–-])`,
    'i'
  );
}

/**
 * Ordered semantic keyword rules combining Chinese characters and Unicode-safe Vietnamese meanings.
 */
const RAW_SEMANTIC_RULES: SemanticRule[] = [
  // Drinks
  {
    category: 'drink',
    emoji: '🥤',
    hanziPatterns: /[茶酒奶汁饮渴喝]/,
    meaningTerms: ['trà', 'cà phê', 'nước uống', 'đồ uống', 'rượu', 'bia', 'sữa', 'uống', 'khát', 'nước ép'],
  },
  // Food & Cooking
  {
    category: 'food',
    emoji: '🍽️',
    hanziPatterns: /[饭菜肉鱼蛋果面饺汤甜酸苦辣咸厨饿饱餐食饼糖盐油]/,
    meaningTerms: [
      'ăn', 'món ăn', 'cơm', 'phở', 'mì', 'bánh', 'trái cây', 'hoa quả', 'thịt', 'cá',
      'trứng', 'cay', 'ngọt', 'chua', 'mặn', 'đắng', 'nấu', 'bếp', 'nhà hàng', 'quán ăn',
      'đói', 'no', 'hương vị', 'thực đơn', 'ẩm thực',
    ],
  },
  // Health & Body
  {
    category: 'health_body',
    emoji: '🩺',
    hanziPatterns: /[病医护药疼伤痛烧咳健体眼耳鼻嘴牙脸手脚腿心血睡梦醒澡]/,
    meaningTerms: [
      'bệnh', 'bác sĩ', 'y tá', 'bệnh viện', 'thuốc', 'đau', 'sốt', 'cảm cúm', 'ho',
      'sức khỏe', 'cơ thể', 'mắt', 'tai', 'mũi', 'miệng', 'răng', 'tay', 'chân', 'tim',
      'ngủ', 'mơ', 'tắm', 'mệt', 'khỏe', 'thể chất', 'dưỡng sinh', 'giảm cân',
    ],
  },
  // Weather & Nature
  {
    category: 'weather_nature',
    emoji: '🌿',
    hanziPatterns: /[雨雪风晴阴云雷雾霜春夏秋冬温冷热暖凉花草树林山河海湖岛星月阳环保污染]/,
    meaningTerms: [
      'thời tiết', 'mưa', 'tuyết', 'gió', 'nắng', 'mây', 'mùa xuân', 'mùa hạ', 'mùa thu', 'mùa đông',
      'lạnh', 'nóng', 'ấm', 'mát', 'nhiệt độ', 'khí hậu', 'hoa', 'cây', 'rừng', 'núi', 'sông',
      'biển', 'hồ', 'mặt trời', 'mặt trăng', 'thiên nhiên', 'môi trường', 'ô nhiễm',
      'động vật', 'thực vật', 'mèo', 'chó', 'chim', 'gấu trúc',
    ],
  },
  // Transport & Travel
  {
    category: 'transport_travel',
    emoji: '✈️',
    hanziPatterns: /[飞车船站票航旅导游行驾骑堵路桥馆酒店景]/,
    meaningTerms: [
      'máy bay', 'sân bay', 'tàu hỏa', 'tàu điện', 'ô tô', 'xe đạp', 'xe buýt', 'hộ chiếu',
      'hành lý', 'du lịch', 'hướng dẫn viên', 'khách sạn', 'nhà nghỉ', 'phong cảnh',
      'bản đồ', 'giao thông', 'tắc đường', 'lái xe', 'khởi hành', 'lạc đường', 'phương hướng',
    ],
  },
  // Emotion & Feelings
  {
    category: 'emotion',
    emoji: '💛',
    hanziPatterns: /[喜乐欢爱笑哭怒怕急愁忧慌惊羞妒羡感愧恼厌烦满意幸福开心高兴难过伤心]/,
    meaningTerms: [
      'vui', 'hạnh phúc', 'buồn', 'giận', 'tức', 'lo lắng', 'sợ', 'căng thẳng', 'áp lực',
      'hài lòng', 'thất vọng', 'ngạc nhiên', 'xúc động', 'tự hào', 'tự tin', 'yêu', 'thích',
      'ghét', 'nhớ nhung', 'cô đơn', 'nhàm chán', 'hối hận', 'xấu hổ', 'ghen tị', 'ngưỡng mộ',
      'cười', 'khóc', 'cảm xúc', 'tâm trạng', 'tính cách', 'nhiệt tình', 'hài hước',
      'kiên nhẫn', 'dũng cảm', 'thông minh', 'nghiêm túc',
    ],
  },
  // Work & Business
  {
    category: 'work_business',
    emoji: '💼',
    hanziPatterns: /[职企公经老板雇薪资聘面议项目合任效责业商厂]/,
    meaningTerms: [
      'công việc', 'làm việc', 'công ty', 'văn phòng', 'giám đốc', 'sếp', 'đồng nghiệp',
      'nhân viên', 'họp', 'phỏng vấn', 'tuyển dụng', 'lương', 'thưởng', 'kinh doanh',
      'kinh tế', 'hợp đồng', 'dự án', 'kế hoạch', 'báo cáo', 'nhiệm vụ', 'hiệu suất',
      'trách nhiệm', 'cạnh tranh', 'hợp tác', 'thành công', 'thất bại', 'nghề nghiệp',
      'chuyên môn', 'kinh nghiệm', 'khách hàng', 'công tác', 'tăng ca',
    ],
  },
  // Study & Education
  {
    category: 'study_edu',
    emoji: '📚',
    hanziPatterns: /[学教校师书课考绩习毕研科文语字词句读写作题答]/,
    meaningTerms: [
      'học tập', 'trường học', 'đại học', 'giáo viên', 'học sinh', 'sinh viên', 'sách',
      'bài học', 'thi cử', 'kiểm tra', 'thành tích', 'tốt nghiệp', 'kiến thức', 'khoa học',
      'toán học', 'lịch sử', 'ngôn ngữ', 'tiếng trung', 'chữ hán', 'ngữ pháp', 'từ vựng',
      'bài văn', 'từ điển', 'ghi chép', 'bài tập', 'ôn tập', 'nghiên cứu', 'câu hỏi',
      'đáp án', 'thư viện', 'báo chí',
    ],
  },
  // Tech & Communication
  {
    category: 'tech_comm',
    emoji: '💬',
    hanziPatterns: /[网电讯信微聊谈讲说话言音听闻播视拍影照机码软]/,
    meaningTerms: [
      'máy tính', 'điện thoại', 'internet', 'mạng', 'email', 'tin nhắn', 'thông báo',
      'tin tức', 'tivi', 'chụp ảnh', 'máy ảnh', 'video', 'mật khẩu', 'phần mềm',
      'công nghệ', 'nói chuyện', 'trò chuyện', 'giao tiếp', 'thảo luận', 'bàn bạc',
      'liên hệ', 'âm thanh', 'im lặng', 'ồn ào', 'chuyển phát',
    ],
  },
  // Money & Shopping
  {
    category: 'money_shop',
    emoji: '🛍️',
    hanziPatterns: /[钱币银卡账价贵便宜折购买卖商市超费省赚赔贷税]/,
    meaningTerms: [
      'tiền', 'ngân hàng', 'thẻ tín dụng', 'giá cả', 'đắt', 'rẻ', 'giảm giá', 'miễn phí',
      'mua', 'bán', 'siêu thị', 'cửa hàng', 'chợ', 'trung tâm thương mại', 'chất lượng',
      'thương hiệu', 'quảng cáo', 'quà tặng', 'lì xì', 'lãng phí', 'tiết kiệm', 'thanh toán',
      'chi tiêu', 'hóa đơn',
    ],
  },
  // Clothing & Colors
  {
    category: 'clothing',
    emoji: '👗',
    hanziPatterns: /[衣衫裙裤鞋袜帽镜戴穿脱色红蓝绿黄白黑漂帅美]/,
    meaningTerms: [
      'quần áo', 'váy', 'giày', 'dép', 'tất', 'mũ', 'kính mắt', 'đồng hồ', 'mặc áo', 'mặc quần',
      'đeo', 'cởi', 'màu sắc', 'màu đỏ', 'màu xanh', 'màu vàng', 'màu trắng', 'màu đen',
      'xinh đẹp', 'đẹp trai', 'thời trang', 'trang điểm', 'ăn mặc',
    ],
  },
  // Time & Schedule
  {
    category: 'time_schedule',
    emoji: '⏰',
    hanziPatterns: /[时分秒刻早午晚夜周月年季假节诞历久暂迟按准]/,
    meaningTerms: [
      'thời gian', 'đồng hồ', 'buổi sáng', 'buổi trưa', 'buổi chiều', 'buổi tối', 'ban đêm',
      'hôm qua', 'hôm nay', 'ngày mai', 'cuối tuần', 'kỳ nghỉ', 'ngày lễ', 'sinh nhật',
      'quá khứ', 'hiện tại', 'tương lai', 'đúng giờ', 'muộn', 'trễ', 'trì hoãn',
    ],
  },
  // People & Family
  {
    category: 'people_family',
    emoji: '👥',
    hanziPatterns: /[爸妈父母亲爷奶哥姐弟妹儿女夫妻婚朋邻客孩童男女老少]/,
    meaningTerms: [
      'bạn bè', 'gia đình', 'bố mẹ', 'cha mẹ', 'ông bà', 'anh trai', 'chị gái', 'em trai',
      'em gái', 'vợ chồng', 'kết hôn', 'ly hôn', 'hàng xóm', 'họ hàng', 'khách hàng',
      'chủ nhà', 'trẻ em', 'người già', 'thanh niên', 'mọi người',
    ],
  },
  // Places & City
  {
    category: 'place_city',
    emoji: '📍',
    hanziPatterns: /[城村园场馆院街路国京省市镇区附近对面旁边]/,
    meaningTerms: [
      'thành phố', 'nông thôn', 'công viên', 'quảng trường', 'bảo tàng', 'rạp chiếu phim',
      'đường phố', 'đất nước', 'thủ đô', 'quê hương', 'địa điểm', 'gần đây', 'đối diện',
      'bên cạnh', 'khu vực', 'thế giới',
    ],
  },
  // Culture & Art
  {
    category: 'culture_art',
    emoji: '🎨',
    hanziPatterns: /[艺乐歌唱舞琴画剧演节影戏俗传统龙诗]/,
    meaningTerms: [
      'văn hóa', 'nghệ thuật', 'âm nhạc', 'bài hát', 'ca hát', 'nhảy múa', 'đàn piano',
      'vẽ tranh', 'thư pháp', 'kinh kịch', 'biểu diễn', 'chương trình', 'điện ảnh',
      'diễn viên', 'đạo diễn', 'truyền thống', 'phong tục', 'tập quán', 'đèn lồng',
    ],
  },
  // Sports & Hobbies
  {
    category: 'sport_hobby',
    emoji: '🏅',
    hanziPatterns: /[球赛跑游爬拳棋玩赢输冠军体育]/,
    meaningTerms: [
      'thể thao', 'thi đấu', 'trận đấu', 'vô địch', 'chạy bộ', 'đi dạo', 'bơi lội',
      'leo núi', 'bóng đá', 'bóng rổ', 'bóng bàn', 'cầu lông', 'quần vợt', 'võ thuật',
      'trò chơi', 'sở thích', 'hứng thú', 'tiệc tùng', 'tụ họp', 'câu cá', 'giải trí',
    ],
  },
  // Home & Objects
  {
    category: 'home_object',
    emoji: '🏠',
    hanziPatterns: /[房室厅桌椅床灯窗门钥伞镜杯瓶盒袋包箱净脏扫搬租]/,
    meaningTerms: [
      'căn nhà', 'căn phòng', 'bàn ghế', 'ghế sofa', 'giường', 'bóng đèn', 'tủ lạnh',
      'điều hòa', 'máy giặt', 'thang máy', 'cửa sổ', 'chìa khóa', 'cái ô', 'gương soi',
      'sạch sẽ', 'bẩn thỉu', 'dọn dẹp', 'gọn gàng', 'bừa bộn', 'chuyển nhà', 'thuê nhà', 'đồ đạc',
    ],
  },
];

const SEMANTIC_RULES = RAW_SEMANTIC_RULES.map((rule) => ({
  category: rule.category,
  emoji: rule.emoji,
  hanziPatterns: rule.hanziPatterns,
  meaningPatterns: rule.meaningTerms ? buildVnPhraseRegex(rule.meaningTerms) : undefined,
}));

/**
 * Smart Part-of-Speech fallback so 100% of HSK 3 & HSK 4 vocabulary items get a clean visual badge.
 */
function fallbackByPos(pos?: string, hanzi?: string): VocabVisualBadgeData {
  const normalizedPos = (pos ?? '').toLowerCase();

  if (/\b(v|động từ|đt)\b|动/.test(normalizedPos)) {
    return makeBadge('⚡', 'sport_hobby');
  }
  if (/\b(adj|tính từ|tt)\b|形/.test(normalizedPos)) {
    return makeBadge('✨', 'culture_art');
  }
  if (/\b(adv|phó từ|pt)\b|副/.test(normalizedPos)) {
    return makeBadge('🎯', 'time_schedule');
  }
  if (/\b(conj|liên từ|lt)\b|连/.test(normalizedPos)) {
    return makeBadge('🔗', 'logic_grammar');
  }
  if (/\b(prep|giới từ|gt)\b|介/.test(normalizedPos)) {
    return makeBadge('🧭', 'transport_travel');
  }
  if (/\b(mw|m|lượng từ)\b|量/.test(normalizedPos)) {
    return makeBadge('🔢', 'money_shop');
  }
  if (/\b(num|số từ)\b|数/.test(normalizedPos)) {
    return makeBadge('🔢', 'time_schedule');
  }
  if (/\b(pron|đại từ)\b|代/.test(normalizedPos)) {
    return makeBadge('👤', 'people_family');
  }
  if (/\b(part|trợ từ|thán từ)\b|助|叹/.test(normalizedPos)) {
    return makeBadge('💬', 'tech_comm');
  }
  if (/\b(n|danh từ|dt)\b|名/.test(normalizedPos)) {
    // Stable subtle pick for general nouns based on first char code
    const code = hanzi && hanzi.length > 0 ? hanzi.charCodeAt(0) : 0;
    const nounIcons: [string, VocabVisualCategory][] = [
      ['📌', 'logic_grammar'],
      ['🧩', 'study_edu'],
      ['🗂️', 'work_business'],
      ['🏷️', 'home_object'],
    ];
    const [emoji, cat] = nounIcons[code % nounIcons.length];
    return makeBadge(emoji, cat);
  }

  return makeBadge('📌', 'logic_grammar');
}

/**
 * Deterministic, 0ms semantic visual badge resolver for Chinese vocabulary.
 * Works across 100% of HSK 3 & HSK 4 words with zero external image requests.
 */
export function getVocabVisual(input: {
  hanzi: string;
  meaning?: string;
  pos?: string;
}): VocabVisualBadgeData {
  const cleanHanzi = (input.hanzi ?? '').trim().replace(/[（(].*?[）)]/g, '').trim();
  const meaning = (input.meaning ?? '').trim();
  const pos = (input.pos ?? '').trim();

  // 1. Direct exact word lookup
  if (cleanHanzi && EXACT_HANZI_VISUALS[cleanHanzi]) {
    const [emoji, category] = EXACT_HANZI_VISUALS[cleanHanzi];
    return makeBadge(emoji, category);
  }

  // 2. Check if cleanHanzi contains an exact 2+ character compound from EXACT_HANZI_VISUALS
  if (cleanHanzi.length >= 2) {
    for (const [key, pair] of Object.entries(EXACT_HANZI_VISUALS)) {
      if (key.length >= 2 && cleanHanzi.includes(key)) {
        return makeBadge(pair[0], pair[1]);
      }
    }
  }

  // 3. Semantic rules on Vietnamese meaning (higher semantic precision than single Hanzi char)
  if (meaning) {
    for (const rule of SEMANTIC_RULES) {
      if (rule.meaningPatterns && rule.meaningPatterns.test(meaning)) {
        return makeBadge(rule.emoji, rule.category);
      }
    }
  }

  // 4. Semantic rules on Hanzi characters
  if (cleanHanzi) {
    for (const rule of SEMANTIC_RULES) {
      if (rule.hanziPatterns && rule.hanziPatterns.test(cleanHanzi)) {
        return makeBadge(rule.emoji, rule.category);
      }
    }
  }

  // 5. Part-of-speech smart fallback
  return fallbackByPos(pos, cleanHanzi);
}
