import { createDashboard } from './dashboard';

export function mountTeachingEvaluationDashboard(container, options = {}) {
  return createDashboard(container, options);
}

if (typeof window !== 'undefined') {
  window.TeachingEvalDashboard = {
    mount: mountTeachingEvaluationDashboard
  };
}
