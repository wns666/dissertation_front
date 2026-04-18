import { createHttpClient } from './client';
import { mockCourseJoinResponse, mockStudentJoinResponse, mockStudentNames, mockKwaResponse } from './mock';

const PREFIX = '/evaluation/dissertation';

export function createEvaluationApi(options = {}) {
  const {
    baseURL = '',
    request,
    useMock = false,
    endpoints = {}
  } = options;

  const client = createHttpClient({ baseURL, request });

  const finalEndpoints = {
    courseJoin: `${PREFIX}/coursejoin`,
    studentJoin: `${PREFIX}/studentjoin`,
    courseKwa: `${PREFIX}/coursekwa`,
    studentKwa: `${PREFIX}/studentkwa`,
    ...endpoints
  };

  return {
    async getCourseJoin(courseId) {
      if (useMock) return mockCourseJoinResponse;
      return client.post(finalEndpoints.courseJoin, { courseid: courseId });
    },
    async getStudentJoin(courseId) {
      if (useMock) return mockStudentJoinResponse;
      return client.post(finalEndpoints.studentJoin, { courseid: courseId });
    },
    async getKwa(courseId, stuId) {
      if (useMock) return mockKwaResponse;
      if (stuId) {
        return client.post(finalEndpoints.studentKwa, { courseid: courseId, stuid: stuId });
      }
      return client.post(finalEndpoints.courseKwa, { courseid: courseId });
    },
    async getStudentNameMap() {
      return mockStudentNames;
    }
  };
}
