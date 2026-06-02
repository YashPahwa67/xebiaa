import api from "./client";
async function getProfile() {
  const { data } = await api.get("/student/profile");
  return data;
}
async function updateProfile(formData) {
  const { data } = await api.put("/student/profile", formData, {
    headers: { "Content-Type": "multipart/form-data" }
  });
  return data.user;
}
async function changePassword(payload) {
  const { data } = await api.put("/student/change-password", payload);
  return data;
}
export {
  changePassword,
  getProfile,
  updateProfile
};
