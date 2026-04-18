export const mockCourseJoinResponse = {
  code: 200,
  msg: 'course join success',
  data: {
    '第1周': 0.56,
    '第2周': 0.70,
    '第3周': 0.65,
    '第4周': 0.56,
    '第5周': 0.54,
    '第6周': 0.73,
    '第7周': 0.61,
    '第8周': 0.52,
    '预测值': 0.54
  }
};

export const mockStudentJoinResponse = {
  code: 200,
  msg: 'student join success',
  data: {
    U_10001: [0.72, 0.92, 0.76, 0.65, 0.80, 0.93, 0.50, 0.71, 0.67],
    U_10002: [0.48, 0.57, 0.88, 0.33, 0.61, 0.72, 0.78, 0.33, 0.50],
    U_10003: [0.32, 0.71, 0.52, 0.47, 0.29, 0.58, 0.82, 0.28, 0.46],
    U_10004: [0.73, 0.24, 0.31, 0.84, 0.55, 0.51, 0.79, 0.58, 0.63],
    U_10005: [0.65, 1.00, 0.59, 0.53, 0.27, 0.37, 0.84, 0.23, 0.47],
    U_10006: [0.26, 0.81, 0.50, 0.76, 0.61, 0.71, 0.73, 0.24, 0.48],
    U_10007: [0.77, 0.80, 0.89, 0.62, 0.67, 0.85, 0.37, 0.75, 0.63],
    U_10008: [0.20, 0.63, 0.36, 0.36, 0.75, 0.53, 0.27, 0.70, 0.56],
    U_10009: [0.44, 0.55, 0.72, 0.32, 0.37, 0.76, 0.28, 0.80, 0.62],
    U_10010: [0.71, 0.58, 0.73, 0.61, 0.46, 0.80, 0.32, 0.21, 0.41]
  }
};

export const mockKwaResponse = {
  code: 200,
  msg: 'course kwa success',
  data: {
    courseId: 'C_770738',
    kwa: buildWeekMap((week) => ({
      'AVL树-研究能力': clamp(0.84 - week * 0.012),
      '队列-理解能力': clamp(0.78 - week * 0.008),
      '上溢与下溢-问题分析与应用能力': clamp(0.76 - week * 0.01),
      '节点插入与删除-工具使用能力': clamp(0.74 - week * 0.009),
      '二叉搜索树-解决方案设计与开发能力': clamp(0.69 - week * 0.011),
      '排序-项目管理能力': clamp(0.62 - week * 0.008)
    })),
    '关键字': buildWeekMap((week) => ({
      'AVL树': clamp(0.86 - week * 0.012),
      '队列': clamp(0.79 - week * 0.008),
      '上溢与下溢': clamp(0.76 - week * 0.01),
      '节点插入与删除': clamp(0.72 - week * 0.01),
      '二叉搜索树': clamp(0.70 - week * 0.011),
      '排序': clamp(0.64 - week * 0.008),
      '树的遍历': clamp(0.67 - week * 0.008),
      '多路搜索树': clamp(0.61 - week * 0.006)
    })),
    '能力': buildWeekMap((week) => ({
      '工程知识运用能力': clamp(0.88 - week * 0.01),
      '工程与社会影响评价能力': clamp(0.84 - week * 0.008),
      '沟通与团队协作能力': clamp(0.80 - week * 0.007),
      '理解能力': clamp(0.89 - week * 0.006),
      '解决方案设计与开发能力': clamp(0.58 + week * 0.006),
      '项目管理能力': clamp(0.46 + week * 0.004),
      '工具使用能力': clamp(0.83 - week * 0.004),
      '问题分析与应用能力': clamp(0.80 - week * 0.005),
      '研究能力': clamp(0.52 + week * 0.003),
      '直接应用能力': clamp(0.77 - week * 0.005)
    })),
    '知识单元': buildWeekMap((week) => ({
      '树结构': {
        'AVL树': clamp(0.86 - week * 0.012),
        '二叉搜索树': clamp(0.72 - week * 0.01),
        '树的遍历': clamp(0.69 - week * 0.008)
      },
      '线性结构': {
        '队列': clamp(0.80 - week * 0.007),
        '栈': clamp(0.75 - week * 0.006)
      },
      '排序与检索': {
        '排序': clamp(0.66 - week * 0.005),
        '多路搜索树': clamp(0.61 - week * 0.006)
      }
    }))
  }
};

export const mockStudentNames = {
  U_10001: '王治馨',
  U_10002: '朱学京',
  U_10003: '吴瀚洁',
  U_10004: '陶逸羽',
  U_10005: '蒋明孝',
  U_10006: '张欣宇',
  U_10007: '仇科东',
  U_10008: '左睿迪',
  U_10009: '廖源哲',
  U_10010: '丁孙鹏'
};

function buildWeekMap(factory) {
  return Object.fromEntries(
    Array.from({ length: 16 }, (_, index) => {
      const week = index + 1;
      return [`第${week}周`, week <= 8 ? factory(index) : {}];
    })
  );
}

function clamp(value) {
  return Number(Math.max(0, Math.min(1, value)).toFixed(2));
}
