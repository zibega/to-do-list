import axios from 'axios';

const apiKey = process.env.REACT_APP_API_KEY;

export const instance = axios.create({
  baseURL: 'https://api.todoist.com/api/v1',
  timeout: 5000,
  headers: {
    'Content-Type': 'application/json',
    ...(apiKey ? { Authorization: `Bearer ${apiKey}` } : {}),
  },
});
