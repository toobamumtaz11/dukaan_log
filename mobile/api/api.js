// BASE_URL='http://192.168.1.34:8000'
const BASE_URL = process.env.EXPO_PUBLIC_API_URL?.replace(/\/+$/, '');
console.log('Using API URL:', BASE_URL);

import axios from 'axios';
// create apis for parse order , verify order and get orders 

const parseOrder = async (message) => {
  console.log('Sending message to API for parsing:', message);
  try {
    const response = await axios.post(`${BASE_URL}/api/parse-order`, { message_text: message }, {
      headers: { 'Content-Type': 'application/json' },
    });
    console.log("Parsed order response:", response.data);
    return response.data;
  } catch (error) {
    console.error("Error parsing order:", error);
    throw error;
  }
}

const getAllOrders = async () => {
  const response = await axios.get(`${BASE_URL}/api/get_all_orders`);
  return response.data.orders;
};

const verifyOrder = async (order) => {
  const response = await axios.post(`${BASE_URL}/api/verify-order`, order, {
    headers: { 'Content-Type': 'application/json' },
  });
  return response.data;
};

export { getAllOrders, parseOrder, verifyOrder };