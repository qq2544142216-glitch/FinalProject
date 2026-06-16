import axios from "axios";
import { Alert } from "react-native";
import { getApiBaseUrl } from "./config";

const baseURL = getApiBaseUrl();
axios.defaults.baseURL = baseURL;
console.log("API baseURL:", baseURL);
import * as storage from "./storage";
import { resetToLogin } from "../navigation/NavigationService";

const service = axios.create({
  withCredentials: true, // with cookies
  headers: {
    "Content-Type": "application/x-www-form-urlencoded",
  },
  //timeout: 20000 // request timeout
});

service.interceptors.request.use(
  async (config) => {
    if (config.method === "get") {
      const params = { ...config.params } || {};
      if (params.type === "requestPendingHandler") {
        delete params.type;
        delete params.isRequestPending;
      }
      config.params = params;
      //config.params._ = new Date().getTime();
    }
    let token = await storage.getToken();
    console.log("token",token);
    if (token) {
      config.headers = {
        ...(config.headers || {}),
        "authorization": "Bearer "+token,
      };
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

service.interceptors.response.use(
  async (res) => {
    if (res.data.code !== 200) {
      Alert.alert(res.data.message || "System error");
      return Promise.reject(res.data);
    } else {
      return res.data.data;
    }
  },
  (error) => {
    console.log("error", error?.message, baseURL);
    if (error.response?.status === 401) {
      resetToLogin();
    }
    const message =
      error.message === "Network Error"
        ? `Cannot reach server (${baseURL}). Make sure the backend is running and your phone is on the same Wi-Fi.`
        : error.response?.data?.message || error.message || "System error";
    Alert.alert("System error", message);
    return Promise.reject(error);
  }
);

service.jsonPost = (url, params) => {
  return service({
    url: url,
    method: "post",
    data: params,
    headers: {
      "Content-Type": "application/json",
    },
    transformRequest: [
      function (data) {
        return JSON.stringify(data);
      },
    ],
  });
};
service.jsonGet = (url, params) => {
  return service({
    url: url,
    method: "get",
    data: params,
    headers: {
      "Content-Type": "application/json",
    },
    transformRequest: [
      function (data) {
        return JSON.stringify(data);
      },
    ],
  });
};
service.jsonDelete = (url, params) => {
  return service({
    url: url,
    method: "get",
    data: params,
    headers: {
      "Content-Type": "application/json",
    },
    transformRequest: [
      function (data) {
        return JSON.stringify(data);
      },
    ],
  });
};
service.upload = (url, params) => {
  return service({
    url: url,
    method: "post",
    data: params,
    responseType: "arraybuffer",
  });
};
service.formData = (url, params) => {
  return service({
    url: url,
    method: "post",
    data: params,
    headers: {
      "Content-Type": "application/json",
    },
    transformRequest: [
      function (data) {
        let ret = "";
        for (let it in data) {
          ret +=
            encodeURIComponent(it) + "=" + encodeURIComponent(data[it]) + "&";
        }
        ret = ret.substring(0, ret.lastIndexOf("&"));
        return ret;
      },
    ],
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
  });
};
export default service;
