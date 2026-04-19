# 智能教学评估前端项目（嵌入版）

这是一套适合嵌入到其它前端项目中的页面工程。

当前版本特性：
- 不包含左侧菜单
- 页面顶部不再提供课程 ID / 学生 ID 输入框
- 由宿主项目通过 URL query 传入 `courseid`、`stuid`
- 保留 6 个独立路由页面，可按需单页嵌入
- 默认走真实后端接口 `http://localhost:8000/evaluation/dissertation/...`

## 路由

- `/evaluation/stuUintEva`：学生评价
- `/evaluation/overallEvaluation`：总体评价
- `/evaluation/classroomPortrait`：课程画像
- `/evaluation/homeworkPortrait`：作业画像
- `/evaluation/studentPortrait`：学生课程画像
- `/evaluation/studentAdvice`：学生总结优化建议

## 安装与运行

```bash
npm install
npm run dev
npm run build
```

## 本地直接访问示例

```text
/evaluation/stuUintEva?courseid=C_770738&stuid=U_12950090
/evaluation/overallEvaluation?courseid=C_770738
/evaluation/classroomPortrait?courseid=C_770738
/evaluation/homeworkPortrait?courseid=C_770738&stuid=U_12950090
/evaluation/studentPortrait?courseid=C_770738&stuid=U_12950090
/evaluation/studentAdvice?courseid=C_770738&stuid=U_12950090
```

## 嵌入其它前端项目

### 方式一：直接 iframe

```html
<iframe
  src="/evaluation/studentAdvice?courseid=C_770738&stuid=U_12950090"
  style="width:100%;height:100vh;border:0;"
></iframe>
```

### 方式二：使用挂载函数

```js
import { mountTeachingEvaluationDashboard } from './src/embed';

const instance = mountTeachingEvaluationDashboard(container, {
  appUrl: '/',
  route: '/evaluation/studentAdvice',
  courseId: 'C_770738',
  studentId: 'U_12950090',
  width: '100%',
  height: '100vh'
});
```

切换页面或 ID：

```js
instance.reload({
  route: '/evaluation/classroomPortrait',
  courseId: 'C_770738',
  studentId: 'U_12950090'
});
```

销毁：

```js
instance.destroy();
```
