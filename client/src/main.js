import { createApp } from "vue";
import App from "./App.vue";
import router from "./router";
import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:3000/api",
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = "Bearer " + token;
  }
  return config;
});

const app = createApp(App);

app.config.globalProperties.$api = API;

app.use(router).mount("#app");