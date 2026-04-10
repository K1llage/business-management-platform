import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../context/useAuth";
import { getDashboardData } from "../services/dashboard.service";
import type { DashboardResponse } from "../types/dashboard.types";

const DashboardPage = () => {
  const { token } = useAuth();

  const [dashboardData, setDashboardData] = useState<DashboardResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboard = async () => {
      if (!token) return;

      try {
        setIsLoading(true);
        setError("");

        const data = await getDashboardData(token);
        setDashboardData(data);
      } catch (err: unknown) {
        if (err instanceof Error) {
          setError(err.message || "Failed to load dashboard");
        } else {
          setError("Failed to load dashboard");
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboard();
  }, [token]);

  const stats = useMemo(() => {
    return dashboardData?.stats;
  }, [dashboardData]);

  const formatCurrency = (value: string | number) => {
    return new Intl.NumberFormat("it-IT", {
      style: "currency",
      currency: "EUR",
    }).format(Number(value));
  };

  const formatDateTime = (value: string) => {
    return new Intl.DateTimeFormat("it-IT", {
      dateStyle: "short",
      timeStyle: "short",
    }).format(new Date(value));
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-950 text-white p-8">
        <h1 className="text-3xl font-bold mb-6">Dashboard</h1>
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 text-slate-300">
          Caricamento dashboard...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-950 text-white p-8">
        <h1 className="text-3xl font-bold mb-6">Dashboard</h1>
        <div className="rounded-2xl border border-red-800 bg-red-950 p-6 text-red-300">
          {error}
        </div>
      </div>
    );
  }

  if (!dashboardData || !stats) {
    return (
      <div className="min-h-screen bg-slate-950 text-white p-8">
        <h1 className="text-3xl font-bold mb-6">Dashboard</h1>
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 text-slate-300">
          Nessun dato disponibile.
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white p-8">
      <h1 className="text-3xl font-bold mb-8">Dashboard</h1>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 mb-10">
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <p className="text-sm text-slate-400">Clienti totali</p>
          <p className="mt-2 text-3xl font-bold">{stats.totalClients}</p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <p className="text-sm text-slate-400">Clienti attivi</p>
          <p className="mt-2 text-3xl font-bold">{stats.activeClients}</p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <p className="text-sm text-slate-400">Appuntamenti totali</p>
          <p className="mt-2 text-3xl font-bold">{stats.totalAppointments}</p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <p className="text-sm text-slate-400">Appuntamenti di oggi</p>
          <p className="mt-2 text-3xl font-bold">{stats.todayAppointments}</p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <p className="text-sm text-slate-400">Pagamenti totali</p>
          <p className="mt-2 text-3xl font-bold">{stats.totalPayments}</p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <p className="text-sm text-slate-400">Revenue totale</p>
          <p className="mt-2 text-3xl font-bold">{formatCurrency(stats.totalRevenue)}</p>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <h2 className="text-xl font-semibold mb-4">Clienti recenti</h2>

          <div className="space-y-3">
            {dashboardData.recentClients.length === 0 ? (
              <p className="text-slate-400">Nessun cliente recente.</p>
            ) : (
              dashboardData.recentClients.map((client) => (
                <div
                  key={client.id}
                  className="rounded-xl border border-slate-800 bg-slate-950/60 p-4"
                >
                  <p className="font-medium">
                    {client.firstName} {client.lastName}
                  </p>
                  <p className="text-sm text-slate-400">
                    {client.email || "Email non disponibile"}
                  </p>
                  <p className="text-xs text-slate-500 mt-2">
                    Creato il {formatDateTime(client.createdAt)}
                  </p>
                </div>
              ))
            )}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <h2 className="text-xl font-semibold mb-4">Appuntamenti recenti</h2>

          <div className="space-y-3">
            {dashboardData.recentAppointments.length === 0 ? (
              <p className="text-slate-400">Nessun appuntamento recente.</p>
            ) : (
              dashboardData.recentAppointments.map((appointment) => (
                <div
                  key={appointment.id}
                  className="rounded-xl border border-slate-800 bg-slate-950/60 p-4"
                >
                  <p className="font-medium">{appointment.title}</p>
                  <p className="text-sm text-slate-400">
                    Cliente: {appointment.client.firstName} {appointment.client.lastName}
                  </p>
                  <p className="text-sm text-slate-400">
                    Stato: {appointment.status}
                  </p>
                  <p className="text-xs text-slate-500 mt-2">
                    {formatDateTime(appointment.startTime)}
                  </p>
                </div>
              ))
            )}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <h2 className="text-xl font-semibold mb-4">Pagamenti recenti</h2>

          <div className="space-y-3">
            {dashboardData.recentPayments.length === 0 ? (
              <p className="text-slate-400">Nessun pagamento recente.</p>
            ) : (
              dashboardData.recentPayments.map((payment) => (
                <div
                  key={payment.id}
                  className="rounded-xl border border-slate-800 bg-slate-950/60 p-4"
                >
                  <p className="font-medium">{formatCurrency(payment.amount)}</p>
                  <p className="text-sm text-slate-400">
                    Cliente: {payment.client.firstName} {payment.client.lastName}
                  </p>
                  <p className="text-sm text-slate-400">
                    Metodo: {payment.method} • Stato: {payment.status}
                  </p>
                  <p className="text-xs text-slate-500 mt-2">
                    {formatDateTime(payment.paymentDate)}
                  </p>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
};

export default DashboardPage;