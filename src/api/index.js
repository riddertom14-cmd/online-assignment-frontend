import request from './request'

export const authApi = {
  login: data => request.post('/auth/login', data),
  me: () => request.get('/auth/me')
}
export const majorApi = {
  page: params => request.get('/majors', { params }),
  list: () => request.get('/majors/list'),
  create: data => request.post('/majors', data),
  update: (id, data) => request.put(`/majors/${id}`, data),
  delete: id => request.delete(`/majors/${id}`)
}
export const classApi = {
  page: params => request.get('/classes', { params }),
  list: () => request.get('/classes/list'),
  create: data => request.post('/classes', data),
  update: (id, data) => request.put(`/classes/${id}`, data),
  delete: id => request.delete(`/classes/${id}`)
}
export const courseApi = {
  page: params => request.get('/courses', { params }),
  list: () => request.get('/courses/list'),
  create: data => request.post('/courses', data),
  update: (id, data) => request.put(`/courses/${id}`, data),
  delete: id => request.delete(`/courses/${id}`)
}
export const userApi = {
  page: params => request.get('/users', { params }),
  list: params => request.get('/users/list', { params }),
  create: data => request.post('/users', data),
  update: (id, data) => request.put(`/users/${id}`, data),
  delete: id => request.delete(`/users/${id}`)
}
export const assignmentApi = {
  page: params => request.get('/assignments', { params }),
  detail: id => request.get(`/assignments/${id}`),
  create: data => request.post('/assignments', data),
  update: (id, data) => request.put(`/assignments/${id}`, data),
  delete: id => request.delete(`/assignments/${id}`)
}
export const submissionApi = {
  page: params => request.get('/submissions', { params }),
  unsubmitted: assignmentId => request.get('/submissions/unsubmitted', { params: { assignmentId } }),
  submit: data => request.post('/submissions', data),
  grade: (id, data) => request.put(`/submissions/${id}/grade`, data)
}
export const statisticsApi = {
  overview: () => request.get('/statistics/overview')
}
