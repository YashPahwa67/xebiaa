import api from "./client";
async function register(formData) {
  const { data } = await api.post("/auth/register", formData, {
    headers: { "Content-Type": "multipart/form-data" }
  });
  return data;
}
async function login(email, password) {
  const { data } = await api.post("/auth/login", { email, password });
  return data;
}
async function logout() {
  await api.post("/auth/logout");
}
export {
  login,
  logout,
  register
};
