import { createHttpClient } from './client';
import {
  mockCourseJoinResponse,
  mockStudentJoinResponse,
  mockStudentPotentialResponse,
  mockStudentAdaptResponse,
  mockCourseKwaResponse,
  mockStudentKwaResponse,
  mockStudentHomeworkKwaResponse,
  mockCourseOptResponse,
  mockStudentOptResponse,
  mockStudentListResponse
} from './mock';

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
    studentList: `${PREFIX}/studentlist`,
    courseJoin: `${PREFIX}/coursejoin`,
    studentJoin: `${PREFIX}/studentjoin`,
    studentPotential: `${PREFIX}/studentpotential`,
    studentAdapt: `${PREFIX}/studentadapt`,
    courseKwa: `${PREFIX}/coursekwa`,
    studentKwa: `${PREFIX}/studentkwa`,
    studentHomeworkKwa: `${PREFIX}/studenthomeworkkwa`,
    courseOpt: `${PREFIX}/courseopt`,
    studentOpt: `${PREFIX}/opt`,
    ...endpoints
  };

  const withMock = (mockValue, fn) => useMock ? Promise.resolve(mockValue) : fn();

  return {
    getStudentList() {
      return withMock(mockStudentListResponse, () => client.post(finalEndpoints.studentList));
    },
    getCourseJoin(courseId) {
      return withMock(mockCourseJoinResponse, () => client.post(finalEndpoints.courseJoin, { courseid: courseId }));
    },
    getStudentJoin(courseId) {
      return withMock(mockStudentJoinResponse, () => client.post(finalEndpoints.studentJoin, { courseid: courseId }));
    },
    getStudentPotential(stuId) {
      return withMock(mockStudentPotentialResponse, () => client.post(finalEndpoints.studentPotential, { stuid: stuId }));
    },
    getStudentAdapt(stuId) {
      return withMock(mockStudentAdaptResponse, () => client.post(finalEndpoints.studentAdapt, { stuid: stuId }));
    },
    getCourseKwa(courseId) {
      return withMock(mockCourseKwaResponse, () => client.post(finalEndpoints.courseKwa, { courseid: courseId }));
    },
    getStudentKwa(stuId, courseId) {
      return withMock(mockStudentKwaResponse, () => client.post(finalEndpoints.studentKwa, { stuid: stuId, courseid: courseId }));
    },
    getStudentHomeworkKwa(stuId, courseId) {
      return withMock(mockStudentHomeworkKwaResponse, () => client.post(finalEndpoints.studentHomeworkKwa, { stuid: stuId, courseid: courseId }));
    },
    getCourseOpt(courseId) {
      return withMock(mockCourseOptResponse, () => client.post(finalEndpoints.courseOpt, { courseid: courseId }));
    },
    getStudentOpt(stuId, courseId) {
      return withMock(mockStudentOptResponse, () => client.post(finalEndpoints.studentOpt, { stuid: stuId, courseid: courseId }));
    }
  };
}
