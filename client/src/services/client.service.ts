const API_BASE_URL = "http://localhost:5000/api";

const getErrorMessage = async (response: Response) => {
  const data = await response.json();

  if (data?.errors && Array.isArray(data.errors)) {
    return data.errors.map((error: { message: string }) => error.message).join(", ");
  }

  return data?.message || "Request failed";
};

export const getClientsRequest = async (token: string) => {
  const response = await fetch(`${API_BASE_URL}/clients`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to fetch clients");
  }

  return data;
};

type CreateClientPayload = {
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  notes?: string;
};

export const createClientRequest = async (
  token: string,
  payload: CreateClientPayload
) => {
  const response = await fetch(`${API_BASE_URL}/clients`, {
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

export const updateClientRequest = async (
  token: string,
  clientId: string,
  payload: CreateClientPayload & { isActive?: boolean }
) => {
  const response = await fetch(`${API_BASE_URL}/clients/${clientId}`, {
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

export const deleteClientRequest = async (token: string, clientId: string) => {
  const response = await fetch(`${API_BASE_URL}/clients/${clientId}`, {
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