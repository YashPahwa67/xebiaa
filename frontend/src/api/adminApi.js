import api from "./client";
async function getMetrics() {
  const { data } = await api.get("/admin/metrics");
  return data;
}
async function getUsers(filters) {
  const { data } = await api.get("/admin/users", { params: filters });
  return data;
}
async function getUserById(id) {
  const { data } = await api.get(`/admin/users/${id}`);
  return data;
}
async function updateUser(id, payload) {
  const isForm = payload instanceof FormData;
  const { data } = await api.put(`/admin/users/${id}`, payload, isForm ? {
    headers: { "Content-Type": "multipart/form-data" }
  } : void 0);
  return data.user;
}
async function updateUserStatus(id, status) {
  const { data } = await api.put(`/admin/users/${id}/status`, { status });
  return data.user;
}
async function deleteUser(id) {
  await api.delete(`/admin/users/${id}`);
}
async function exportUsers(filters) {
  const response = await api.get("/admin/users/export", {
    params: filters,
    responseType: "blob"
  });
  const url = window.URL.createObjectURL(new Blob([response.data]));
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", "users-export.csv");
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
}
export {
  deleteUser,
  exportUsers,
  getMetrics,
  getUserById,
  getUsers,
  updateUser,
  updateUserStatus
};
