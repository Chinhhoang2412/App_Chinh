import axios from "axios";

const axiosClient2 = axios.create({
  baseURL: "https://apps.htmp.vn:446/api/",
  withCredentials: true,
});

axiosClient2.interceptors.request.use(
  (config) => config,
  (error) => Promise.reject(error)
);

axiosClient2.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      const { status } = error.response;

      if (status === 401 || status === 403) {
        localStorage.clear(); // xoá user 443 luôn
        window.location.href = "https://apps.htmp.vn:448/login";
      }

    }
    return Promise.reject(error);
  }
);

export default axiosClient2;
