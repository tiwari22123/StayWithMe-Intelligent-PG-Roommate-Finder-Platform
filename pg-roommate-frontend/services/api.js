import axios from "axios";

const API = axios.create({
  baseURL:
    process.env.EXPO_PUBLIC_API_URL ||
    "https://staywithme-intelligent-pg-roommate.onrender.com/api",
});

export default API;
