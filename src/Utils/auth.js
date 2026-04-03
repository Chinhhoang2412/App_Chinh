export const logout = () => {
  localStorage.removeItem("user");
  localStorage.removeItem("employee");

  if (import.meta.env.DEV) {
    // 👉 dev: về login local
    window.location.href = "/login";
  } else {
    // 👉 prod: logout system 1
    window.location.href = `${import.meta.env.VITE_APP_URL}/login`;
  }
};

export const normalizePB = (value) => {
  if (!value) return "";

  return value
    .toLowerCase()
    .replace(/^phòng\s*/i, "") // bỏ "Phòng"
    .replace(/\s+/g, " ") // gộp khoảng trắng
    .trim();
};