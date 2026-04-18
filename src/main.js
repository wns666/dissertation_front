import { createDashboard } from './dashboard';

createDashboard(document.getElementById('app'), {
  useMock: true,
  courseId: 'C_770738',
  courseName: '高等数学'
});
