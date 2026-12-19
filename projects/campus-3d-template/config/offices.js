// 行政處室與年級教室配置表（外校可直接依貴校最新學年度配置修改）
export const SCHOOL_INFO = {
  title: '行政處室與專科教室配置表',
  gradeTitle: '全校年級教室配置'
};

export const DEPARTMENTS = [
  {
    name: '行政教學大樓',
    location: '校園北側中央',
    items: [
      { floor: '1F', name: '校長室', desc: '綜理全校校務發展與親師生溝通。' },
      { floor: '1F', name: '教務處', desc: '課程教學、註冊轉學、圖書閱讀與資訊教育。' },
      { floor: '1F', name: '學務處與健康中心', desc: '學生生活教育、社團活動、體育競賽與保健室。' },
      { floor: '1F', name: '總務處', desc: '校園環境修繕、安全維護與各項採購事務。' },
      { floor: '2F', name: '電腦教室', desc: '資訊科技與程式設計專科教室。' }
    ]
  },
  {
    name: '晨曦教學樓',
    location: '校園西側',
    items: [
      { floor: '1F', name: '學校圖書館', desc: '全校閱讀共讀空間與繪本角。' },
      { floor: '3F', name: '自然科任教室', desc: '科學實驗與專題探索教室。' }
    ]
  }
];

export const GRADE_DISTRIBUTION = [
  { grade: '一年級', building: '晨曦教學樓 1F', classrooms: '一甲、一乙、一丙' },
  { grade: '二年級', building: '晨曦教學樓 1F', classrooms: '二甲、二乙、二丙' },
  { grade: '三年級', building: '晨曦教學樓 2F', classrooms: '三甲、三乙、三丙' },
  { grade: '四年級', building: '晨曦教學樓 3F', classrooms: '四甲、四乙、四丙' },
  { grade: '五年級', building: '行政教學大樓 2F', classrooms: '五甲、五乙、五丙' },
  { grade: '六年級', building: '行政教學大樓 3F', classrooms: '六甲、六乙、六丙' }
];
