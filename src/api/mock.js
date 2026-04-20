const weekKeys = Array.from({ length: 16 }, (_, index) => `第${index + 1}周`);

export const mockCourseJoinResponse = {
  code: 200,
  msg: 'course join success',
  data: {
    '第1周': 0.76,
    '第2周': 0.74,
    '第3周': 0.71,
    '第4周': 0.69,
    '第5周': 0.67,
    '第6周': 0.65,
    '第7周': 0.63,
    '第8周': 0.62,
    '第9周': 0.60,
    '第10周': 0.58,
    '第11周': 0.57,
    '第12周': 0.55,
    '预测值': 0.53
  }
};

export const mockStudentJoinResponse = {
  code: 200,
  msg: 'student join success',
  data: {
    '李*': [0.81, 0.77, 0.73, 0.69, 0.72, 0.70, 0.68, 0.66, 0.64, 0.62, 0.60, 0.58, 0.56],
    '赵*': [0.73, 0.70, 0.00, 0.68, 0.64, 0.63, 0.61, 0.60, 0.57, 0.54, 0.53, 0.51, 0.49],
    '徐*': [0.65, 0.68, 0.62, 0.66, 0.69, 0.72, 0.70, 0.71, 0.67, 0.65, 0.62, 0.61, 0.58],
    '王*': [0.59, 0.63, 0.60, 0.58, 0.61, 0.66, 0.64, 0.62, 0.59, 0.55, 0.52, 0.50, 0.47],
    '孙*': [0.88, 0.84, 0.82, 0.79, 0.76, 0.73, 0.71, 0.68, 0.66, 0.65, 0.63, 0.60, 0.58]
  }
};

export const mockStudentNames = {
  '508110840-92dde0fc-f046-43e7-817d-f13920eb68b2': '李*',
  '508110840-2e1580b2-3fc3-4c26-bdc6-8dea03d33ff7': '赵*',
  '508110840-00f3d8d9-64ee-48eb-bf8e-5eeb46e450a8': '徐*',
  '508110840-79dde0fc-f046-43e7-817d-f13920eb68b2': '王*',
  '508110840-12dde0fc-f046-43e7-817d-f13920eb68b2': '孙*'
};

export const mockStudentListResponse = {
  code: 200,
  msg: 'student list success',
  data: Object.entries(mockStudentNames).map(([stuid, stuName]) => ({ stuid, stuName }))
};

export const mockStudentPotentialResponse = {
  code: 200,
  msg: 'student potential success',
  data: {
    stuId: '508110840-92dde0fc-f046-43e7-817d-f13920eb68b2',
    stuName: '李*',
    '学习敏锐度与初次认识效能': 0.81,
    '知识迁移率与巩固速率': 0.74,
    '挑战偏好与学术韧性': 0.62,
    '学习稳定性与持续投入度': 0.57
  }
};

export const mockStudentAdaptResponse = {
  code: 200,
  msg: 'student adapt success',
  data: {
    stuId: '508110840-92dde0fc-f046-43e7-817d-f13920eb68b2',
    stuName: '李*',
    '难度适应系数': 0.72,
    '知识广度与深度适应性': 0.68,
    '知识迁移速率': 0.63,
    '错误后提升率': 0.79,
    '答题稳定性': 0.61
  }
};

export const mockCourseOptResponse = {
  code: 200,
  msg: 'course opt success',
  data: {
    '报告元信息': { '课程ID': 'C_770738' },
    '一、班级整体状态描述': {
      '整体参与状态': '课程整体参与度处于中高水平，但后期呈缓慢下降趋势。',
      '学习表现概况': '多数学生在中前期参与较积极，后续出现分层。'
    },
    '二、关键问题识别与归因分析': {
      '问题一': '部分学生在后半程参与衰减明显，可能与作业难度提升及反馈滞后有关。',
      '问题二': '不同知识单元之间掌握度差异较大，说明知识迁移存在不足。'
    },
    '三、教学改进建议': {
      '建议一': '增加关键周的形成性反馈频率，提前识别参与下降学生。',
      '建议二': '针对薄弱知识单元设计分层练习与针对性讲解。'
    },
    '四、专业知识溯源': {
      '关联知识点': '可重点关注高频失分关键词与核心能力维度之间的耦合关系。'
    }
  }
};

export const mockStudentOptResponse = {
  code: 200,
  msg: 'student opt success',
  data: {
    '报告元信息': {
      '学生ID': 'U_12950090',
      '学生姓名': '王*',
      '课程ID': 'C_770738'
    },
    '一、学习特质摘要': {
      '特质概括': '该生学习敏锐度较好，具备较强的初次理解能力，但持续投入稳定性一般。'
    },
    '二、知识点掌握分析': {
      '优势知识点': '字符串匹配、树结构基础',
      '薄弱知识点': '复杂结构迁移应用、综合设计类题目'
    },
    '三、行为趋势与预警': {
      '趋势判断': '近期参与度出现轻微下降，需要关注后续波动。'
    },
    '四、个性化学习建议': {
      '建议一': '每周对薄弱知识点进行一次回顾与整理。',
      '建议二': '在综合题训练中优先练习迁移型任务。'
    },
    '五、建议依据说明': {
      '依据': '综合参与度变化、KWA掌握度、潜力画像与适应能力画像生成。'
    }
  }
};

export const mockCourseKwaResponse = {
  code: 200,
  msg: 'course kwa success',
  data: buildMasteryPayload('1508003654-0002235a-e516-4d53-a433-6d46512d9ba9', null, 0.0)
};

export const mockStudentKwaResponse = {
  code: 200,
  msg: 'student kwa success',
  data: buildMasteryPayload('1508003654-0002235a-e516-4d53-a433-6d46512d9ba9', '508110840-92dde0fc-f046-43e7-817d-f13920eb68b2', -0.06)
};

export const mockStudentHomeworkKwaResponse = {
  code: 200,
  msg: 'student homework kwa success',
  data: buildHomeworkPayload()
};

function buildMasteryPayload(courseId, stuId, shift = 0) {
  return {
    ...(stuId ? { stuId, stuName: mockStudentNames[stuId] || '李*' } : {}),
    courseId,
    kwa: buildWeekMap((week) => ({
      'AVL树-研究能力': clamp(0.86 - week * 0.012 + shift),
      'KMP算法-理解能力': clamp(0.84 - week * 0.010 + shift),
      '快速排序-工具使用能力': clamp(0.78 - week * 0.008 + shift),
      'B树-解决方案设计与开发能力': clamp(0.74 - week * 0.009 + shift),
      '拓扑排序-问题分析与应用能力': clamp(0.72 - week * 0.008 + shift)
    })),
    '关键字': buildWeekMap((week) => ({
      'AVL树': clamp(0.88 - week * 0.010 + shift),
      'KMP算法': clamp(0.85 - week * 0.010 + shift),
      '快速排序': clamp(0.79 - week * 0.008 + shift),
      'B树': clamp(0.76 - week * 0.008 + shift),
      '拓扑排序': clamp(0.74 - week * 0.008 + shift),
      '图遍历': clamp(0.71 - week * 0.007 + shift)
    })),
    '能力': buildWeekMap((week) => ({
      '工程知识运用能力': clamp(0.86 - week * 0.008 + shift),
      '工程与社会影响评价能力': clamp(0.82 - week * 0.007 + shift),
      '沟通与团队协作能力': clamp(0.79 - week * 0.006 + shift),
      '理解能力': clamp(0.88 - week * 0.005 + shift),
      '解决方案设计与开发能力': clamp(0.62 + week * 0.004 + shift),
      '项目管理能力': clamp(0.55 + week * 0.003 + shift),
      '工具使用能力': clamp(0.81 - week * 0.004 + shift),
      '问题分析与应用能力': clamp(0.80 - week * 0.004 + shift),
      '研究能力': clamp(0.57 + week * 0.003 + shift),
      '直接应用能力': clamp(0.76 - week * 0.004 + shift)
    })),
    '知识单元': buildWeekMap((week) => ({
      '树结构': {
        'AVL树': clamp(0.88 - week * 0.009 + shift),
        'B树': clamp(0.77 - week * 0.008 + shift)
      },
      '字符串': {
        'KMP算法': clamp(0.84 - week * 0.009 + shift)
      },
      '排序': {
        '快速排序': clamp(0.79 - week * 0.007 + shift)
      },
      '图论': {
        '拓扑排序': clamp(0.75 - week * 0.007 + shift),
        '图遍历': clamp(0.71 - week * 0.006 + shift)
      }
    }))
  };
}

function buildHomeworkPayload() {
  return {
    stuId: '508110840-92dde0fc-f046-43e7-817d-f13920eb68b2',
    stuName: '李*',
    courseId: 'C_770738',
    kwa: buildWeekMap((week) => ({
      '快速排序-工具使用能力': clamp(0.71 - week * 0.006),
      'KMP算法-理解能力': clamp(0.74 - week * 0.008),
      '二叉树-问题分析与应用能力': clamp(0.68 - week * 0.006)
    })),
    '关键字': buildWeekMap((week) => ({
      '快速排序': clamp(0.73 - week * 0.006),
      'KMP算法': clamp(0.75 - week * 0.008),
      '二叉树': clamp(0.69 - week * 0.006)
    })),
    '能力': buildWeekMap((week) => ({
      '工具使用能力': clamp(0.71 - week * 0.006),
      '理解能力': clamp(0.76 - week * 0.005),
      '问题分析与应用能力': clamp(0.69 - week * 0.005),
      '解决方案设计与开发能力': clamp(0.63 - week * 0.004)
    }))
  };
}

function buildWeekMap(factory) {
  return Object.fromEntries(weekKeys.map((weekKey, index) => [weekKey, factory(index)]));
}

function clamp(value) {
  return Number(Math.max(0, Math.min(1, value)).toFixed(2));
}
