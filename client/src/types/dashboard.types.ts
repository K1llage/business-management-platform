export type DashboardStats = {
  totalClients: number;
  activeClients: number;
  totalAppointments: number;
  todayAppointments: number;
  totalPayments: number;
  totalRevenue: string | number;
};

export type DashboardClient = {
  id: string;
  firstName: string;
  lastName: string;
  email?: string | null;
  phone?: string | null;
  isActive: boolean;
  createdAt: string;
};

export type DashboardUser = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
};

export type DashboardAppointment = {
  id: string;
  title: string;
  status: string;
  startTime: string;
  endTime: string;
  location?: string | null;
  client: DashboardClient;
  createdBy: DashboardUser;
};

export type DashboardPayment = {
  id: string;
  amount: string | number;
  status: string;
  method: string;
  paymentDate: string;
  description?: string | null;
  client: DashboardClient;
  recordedBy: DashboardUser;
};

export type DashboardResponse = {
  stats: DashboardStats;
  recentClients: DashboardClient[];
  recentAppointments: DashboardAppointment[];
  recentPayments: DashboardPayment[];
};