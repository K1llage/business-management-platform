const API_BASE_URL = "http://localhost:5000/api";

const getErrorMessage = async (response: Response) => {
  const data = await response.json();

  if (data?.errors && Array.isArray(data.errors)) {
    return data.errors.map((error: { message: string }) => error.message).join(", ");
  }

  return data?.message || "Request failed";
};

export type AppointmentPayload = {
  title: string;
  description?: string;
  startTime: string;
  endTime: string;
  status?: "PENDING" | "CONFIRMED" | "COMPLETED" | "CANCELLED" | "NO_SHOW";
  location?: string;
  notes?: string;
  clientId: string;
};

export const getAppointmentsRequest = async (token: string) => {
  const response = await fetch(`${API_BASE_URL}/appointments`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to fetch appointments");
  }

  return data;
};

export const createAppointmentRequest = async (
  token: string,
  payload: AppointmentPayload
) => {
  const response = await fetch(`${API_BASE_URL}/appointments`, {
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

export const updateAppointmentRequest = async (
  token: string,
  appointmentId: string,
  payload: AppointmentPayload
) => {
  const response = await fetch(`${API_BASE_URL}/appointments/${appointmentId}`, {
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

export const deleteAppointmentRequest = async (
  token: string,
  appointmentId: string
) => {
  const response = await fetch(`${API_BASE_URL}/appointments/${appointmentId}`, {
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