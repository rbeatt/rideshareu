import axios from 'axios';

const apiClient = axios.create({
  baseURL: `${process.env.BACKEND_URL}`,
  withCredentials: true,
  validateStatus: (status) => (status >= 200 && status < 300) || status === 409,
});

const triggerLogoutEvent = () => {
  if (typeof window !== 'undefined') {
    const event = new CustomEvent('logout');
    window.dispatchEvent(event);
  }
};

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      !originalRequest.skipAuthRefresh
    ) {
      originalRequest._retry = true;
      try {
        await axios.post(
          `${process.env.BACKEND_URL}/auth/refresh`,
          {},
          { withCredentials: true },
        );

        return apiClient(originalRequest);
      } catch (refreshError) {
        console.error('Token refresh failed: ', refreshError);
        triggerLogoutEvent();
        return Promise.reject(refreshError);
      }
    }
  },
);

export default apiClient;
