import http from '../utils/http';
import axios from 'axios';

const API_KEY = 'sk-7a8375949951442a9ad1dc681f4bafad';
const API_URL = 'https://api.deepseek.com/v1/chat/completions';

export async function signup(params) {
  return http.jsonPost('/auth/register', params);
}
export async function login(params) {
  return http.jsonPost('/auth/login', params);
}
export async function tarotCards(params) {
  return http.jsonGet('/tarot/cards', params);
}
export async function draw(params) {
  return http.jsonPost('/tarot/draw', params);
}
export async function weightedDraw(params) {
  return http.jsonPost('/tarot/weighted-draw', params);
}
export async function userStatus(params) {
  return http.jsonGet('/user/status', params);
}

export async function saveDiary(params) {
  return http.jsonPost('/diary', params);
}
export async function queryDiary(params) {
  return http.jsonGet('/diary', params);
}
export async function getDiary(id) {
  return http.jsonGet(`/diary/${id}`, {});
}
export async function deleteDiary(id) {
  return http.jsonDelete(`/diary/${id}`, {});
}
export async function savePosts(params) {
  return http.jsonPost(`/community/posts`, params);
}
export async function queryPosts() {
  return http.jsonGet(`/community/posts`, {});
}
export async function likePosts(id) {
  return http.jsonPost(`/community/posts/${id}/like`, {});
}
export async function queryRechargePackages(id) {
  return http.jsonGet(`/recharge/packages`, {});
}
export async function createOrder(params) {
  return http.jsonPost(`/recharge/orders`, params);
}
export async function pay(orderId) {
  return http.jsonPost(`/recharge/orders/${orderId}/pay`, {});
}
export async function jiedu(question) {
  try {
    const res = await axios.post(
      API_URL,
      {
        model: 'deepseek-chat',
        messages: [
          {
            role: 'system',
            content:
              'You are a professional tarot reader. Answer in English only.',
          },
          {
            role: 'user',
            content: `Please answer in English only. My question: ${question}`,
          },
        ],
      },
      {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${API_KEY}`, // ⭐关键
        },
      },
    );

    console.log('塔罗解读：', res.data.choices[0].message.content);
    return res.data.choices[0].message.content;
  } catch (err) {
    console.error('DeepSeek API 请求失败：', err.response?.data || err.message);
  }
}

export async function aiMotion(question) {
  try {
    const res = await axios.post(
      API_URL,
      {
        model: 'deepseek-chat',
        messages: [
          {
            role: 'system',
            content:
              'You are a professional emotional analyst. Your job is to analyze the user’s emotional state based on their text. Respond in English only. Be empathetic, gentle, and insightful.',
          },
          {
            role: 'user',
            content: `Please analyze my emotional state based on the following text and give me emotional insight and gentle advice:\n\n"${question}"`,
          },
        ],
      },
      {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${API_KEY}`,
        },
      },
    );

    const result = res.data.choices[0].message.content;
    console.log('心情解读：', result);
    return result;
  } catch (err) {
    console.error('DeepSeek API 请求失败：', err.response?.data || err.message);
  }
}
