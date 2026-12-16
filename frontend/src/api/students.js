import { api } from "./client";
export function getStudents(search = "") {
  const query = search ? `?search=${encodeURIComponent(search)}` : "";
  return api(`/students${query}`);
}
export function createStudent(data) {
  return api("/students", { method: "POST", body: data });
}
export function updateStudent(id, data) {
  return api(`/students/${id}`, { method: "PUT", body: data });
}
export function deleteStudent(id) {
  return api(`/students/${id}`, { method: "DELETE" });
}
