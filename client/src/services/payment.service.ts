const API_BASE_URL = "http://localhost:5000/api";

const getErrorMessage = async (response: Response) => {
  const data = await response.json();

  if (data?.errors && Array.isArray(data.errors)) {
    return data.errors.map((error: { message: string }) => error.message).join(", ");
  }

  return data?.message || "Request failed";
};

export type PaymentPayload = {
  amount: number;
  status?: "PENDING" | "PAID" | "FAILED" | "REFUNDED";
  method: "CASH" | "CARD" | "BANK_TRANSFER" | "OTHER";
  description?: string;
  paymentDate?: string;
  clientId: string;
};

export const getPaymentsRequest = async (token: string) => {
  const response = await fetch(`${API_BASE_URL}/payments`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to fetch payments");
  }

  return data;
};

export const createPaymentRequest = async (
  token: string,
  payload: PaymentPayload
) => {
  const response = await fetch(`${API_BASE_URL}/payments`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(await getErrorMessage(response));
  }

  return response.json();
};

export const updatePaymentRequest = async (
  token: string,
  paymentId: string,
  payload: PaymentPayload
) => {
  const response = await fetch(`${API_BASE_URL}/payments/${paymentId}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(await getErrorMessage(response));
  }

  return response.json();
};

export const deletePaymentRequest = async (
  token: string,
  paymentId: string
) => {
  const response = await fetch(`${API_BASE_URL}/payments/${paymentId}`, {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error(await getErrorMessage(response));
  }

  return response.json();
};