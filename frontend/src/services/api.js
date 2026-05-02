export const API = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

export function getAdminToken() {
  return localStorage.getItem('admin_token');
}

export function setAdminToken(token) {
  localStorage.setItem('admin_token', token);
}

export function clearAdminToken() {
  localStorage.removeItem('admin_token');
}

export function getToken() {
  return getAdminToken() || getCustomerToken();
}

export function getCustomerToken() {
  return localStorage.getItem('customer_token');
}

export function setCustomerToken(token) {
  localStorage.setItem('customer_token', token);
}

export function clearCustomerToken() {
  localStorage.removeItem('customer_token');
}

export function getStoredCustomer() {
  const data = localStorage.getItem('bank_customer');
  return data ? JSON.parse(data) : null;
}

export function setStoredCustomer(customer) {
  localStorage.setItem('bank_customer', JSON.stringify(customer));
}

export function clearStoredCustomer() {
  localStorage.removeItem('bank_customer');
}

export async function request(path, options = {}) {
  const token = getToken();
  const response = await fetch(`${API}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
      ...(options.headers || {})
    },
    ...options
  });
  const data = await response.json().catch(() => null);
  console.log('API Response:', response.status, data);
  if (!response.ok) {
    throw new Error(data?.message || 'Request failed');
  }
  return data;
}

export function adminLogin(credentials) {
  return request('/admin/login', {
    method: 'POST',
    body: JSON.stringify(credentials)
  }).then(data => {
    if (data.token) {
      setAdminToken(data.token);
    }
    return data;
  });
}

export function getCustomers() {
  return request('/admin/customers');
}

export function getCustomer(accountNumber) {
  return request(`/admin/customers/${accountNumber}`);
}

export function createCustomer(customer) {
  return request('/admin/customers', {
    method: 'POST',
    body: JSON.stringify(customer)
  });
}

export function updateCustomer(id, customer) {
  return request(`/admin/customers/${id}`, {
    method: 'PUT',
    body: JSON.stringify(customer)
  });
}

export function deleteCustomer(id) {
  return request(`/admin/customers/${id}`, {
    method: 'DELETE'
  });
}

export function verifyCustomer(details) {
  return request('/customer/verify', {
    method: 'POST',
    body: JSON.stringify(details)
  });
}

export function createCustomerPassword(passwordDetails) {
  return request('/customer/create-password', {
    method: 'POST',
    body: JSON.stringify(passwordDetails)
  });
}

export function customerLogin(credentials) {
  return request('/customer/login', {
    method: 'POST',
    body: JSON.stringify(credentials)
  }).then(data => {
    if (data.token && data.customer) {
      setCustomerToken(data.token);
      setStoredCustomer(data.customer);
    }
    return data;
  });
}

export function getCustomerProfile(accountNumber) {
  return request(`/customer/${accountNumber}`);
}

export function depositMoney(accountNumber, amount) {
  return moneyAction('deposit', accountNumber, amount);
}

export function withdrawMoney(accountNumber, amount) {
  return moneyAction('withdraw', accountNumber, amount);
}

export function moneyAction(type, accountNumber, amount) {
  return request(`/customer/${type}`, {
    method: 'POST',
    body: JSON.stringify({ accountNumber, amount: Number(amount) })
  });
}

export function getTransactions(accountNumber) {
  return request(`/customer/${accountNumber}/transactions`);
}

export function getCustomerByAccountNumber(accountNumber) {
  return request(`/customer/search/${accountNumber}`);
}

export function transferMoney(fromAccountNumber, toAccountNumber, amount) {
  return request('/customer/transfer', {
    method: 'POST',
    body: JSON.stringify({ 
      fromAccountNumber, 
      toAccountNumber, 
      amount: Number(amount) 
    })
  });
}

export function adminLogout() {
  clearAdminToken();
}

export function getGoals(accountNumber) {
  return request(`/customer/goals/${accountNumber}`);
}

export function createGoal(accountNumber, name, targetAmount) {
  return request(`/customer/goals/${accountNumber}`, {
    method: 'POST',
    body: JSON.stringify({ name, targetAmount: Number(targetAmount) })
  });
}

export function addMoneyToGoal(accountNumber, goalId, amount) {
  return request(`/customer/goals/${accountNumber}/add`, {
    method: 'POST',
    body: JSON.stringify({ goalId, amount: Number(amount) })
  });
}

export function withdrawFromGoal(accountNumber, goalId, amount) {
  return request(`/customer/goals/${accountNumber}/withdraw`, {
    method: 'POST',
    body: JSON.stringify({ goalId, amount: Number(amount) })
  });
}

export function deleteGoal(accountNumber, goalId) {
  return request(`/customer/goals/${accountNumber}/${goalId}`, {
    method: 'DELETE'
  });
}

export function customerLogout() {
  clearCustomerToken();
  clearStoredCustomer();
}

export function createDeleteRequest(accountNumber, reason) {
  return request(`/customer/request-delete`, {
    method: 'POST',
    body: JSON.stringify({ accountNumber, reason })
  });
}

export function getMyDeleteRequest(accountNumber) {
  return request(`/customer/my-delete-request/${accountNumber}`);
}

export function getAdminDeleteRequests() {
  return request('/admin/delete-requests/list');
}

export function approveDeleteRequest(requestId) {
  return request('/admin/delete-requests/approve', {
    method: 'POST',
    body: JSON.stringify({ requestId, action: 'approve' })
  });
}

export function rejectDeleteRequest(requestId) {
  return request('/admin/delete-requests/reject', {
    method: 'POST',
    body: JSON.stringify({ requestId, action: 'reject' })
  });
}