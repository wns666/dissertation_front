# 智能教学评估前端项目

这是一个可独立运行、也可嵌入 Vue 项目的前端可视化工程。

当前已接入新版接口文档中的这几类能力：
- 课程参与度趋势图 `/evaluation/dissertation/coursejoin`
- 学生参与热力图 `/evaluation/dissertation/studentjoin`
- 课程 KWA 周视图 `/evaluation/dissertation/coursekwa`
- 学生 KWA 周视图 `/evaluation/dissertation/studentkwa`

新版周视图支持：
- KWA / 关键字 / 能力 / 知识单元 四个维度切换
- 基于教学周的底部滑块切换
- 鼠标悬停查看掌握度
- 不填 `stuid` 时走课程 KWA；填写 `stuid` 时走学生 KWA

## 安装与运行

```bash
npm install
npm run dev
npm run build
```

## 快速使用

```js
import { mountTeachingEvaluationDashboard } from './src/embed';

const app = mountTeachingEvaluationDashboard(document.getElementById('app'), {
  baseURL: 'http://localhost:8000',
  courseId: 'C_770738',
  studentId: '',
  courseName: '高等数学',
  useMock: false
});
```

## 嵌入 Vue 项目

```js
import { onMounted, onBeforeUnmount, ref } from 'vue';
import { mountTeachingEvaluationDashboard } from '你的构建产物路径';

const elRef = ref(null);
let instance;

onMounted(() => {
  instance = mountTeachingEvaluationDashboard(elRef.value, {
    baseURL: 'http://localhost:8000',
    courseId: 'C_770738',
    studentId: 'U_12950090',
    courseName: '高等数学'
  });
});

onBeforeUnmount(() => {
  instance?.destroy();
});
```

## 自定义请求口子

如果宿主 Vue 项目已经封装了请求函数，可以直接传入：

```js
mountTeachingEvaluationDashboard(container, {
  request: async ({ method, url, query }) => {
    return yourRequestLib({ method, url, params: query });
  }
});
```

## 可配置项

- `baseURL`: 接口基础地址
- `courseId`: 默认课程 ID
- `studentId`: 默认学生 ID，可空
- `courseName`: 课程名称展示
- `useMock`: 是否启用 mock 数据
- `request`: 自定义请求函数
- `endpoints`: 自定义接口路径覆盖
- `onLoaded`: 数据加载成功回调
- `onError`: 数据加载失败回调

## reload 与 destroy

```js
const instance = mountTeachingEvaluationDashboard(container, options);

instance.reload('C_770738', 'U_12950090');
instance.destroy();
```
