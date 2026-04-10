import { type FormEvent, useEffect, useState, useCallback } from "react";
import { useAuth } from "../context/useAuth";
import { getClientsRequest } from "../services/client.service";
import {
  createAppointmentRequest,
  deleteAppointmentRequest,
  getAppointmentsRequest,
  updateAppointmentRequest,
} from "../services/appointment.service";
import type { Client } from "../types/client.types";
import type { Appointment, AppointmentStatus } from "../types/appointment.types";

const appointmentStatuses: AppointmentStatus[] = [
  "PENDING",
  "CONFIRMED",
  "COMPLETED",
  "CANCELLED",
  "NO_SHOW",
];

const toDatetimeLocalValue = (isoString: string) => {
  const date = new Date(isoString);
  const offset = date.getTimezoneOffset();
  const localDate = new Date(date.getTime() - offset * 60 * 1000);
  return localDate.toISOString().slice(0, 16);
};

const toIsoString = (datetimeLocal: string) => {
  return new Date(datetimeLocal).toISOString();
};

const AppointmentsPage = () => {
  const { token } = useAuth();

  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [clients, setClients] = useState<Client[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | AppointmentStatus>("ALL");

  const [editingAppointmentId, setEditingAppointmentId] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [status, setStatus] = useState<AppointmentStatus>("PENDING");
  const [location, setLocation] = useState("");
  const [notes, setNotes] = useState("");
  const [clientId, setClientId] = useState("");

  

  const fetchData = useCallback(async () => {
    if (!token) return;

    try {
      setIsLoading(true);
      setError("");

      const [appointmentsData, clientsData] = await Promise.all([
        getAppointmentsRequest(token),
        getClientsRequest(token),
      ]);

      setAppointments(appointmentsData);
      setClients(clientsData);

      if (!clientId && clientsData.length > 0) {
        setClientId(clientsData[0].id);
      }
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message || "Errore nel caricamento appuntamenti");
      } else {
        setError("Errore sconosciuto nel caricamento appuntamenti");
      }
    } finally {
      setIsLoading(false);
    }
  }, [token, clientId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const resetForm = () => {
    setEditingAppointmentId(null);
    setTitle("");
    setDescription("");
    setStartTime("");
    setEndTime("");
    setStatus("PENDING");
    setLocation("");
    setNotes("");
    setClientId(clients.length > 0 ? clients[0].id : "");
  };

  const startEditAppointment = (appointment: Appointment) => {
    setEditingAppointmentId(appointment.id);
    setTitle(appointment.title);
    setDescription(appointment.description || "");
    setStartTime(toDatetimeLocalValue(appointment.startTime));
    setEndTime(toDatetimeLocalValue(appointment.endTime));
    setStatus(appointment.status);
    setLocation(appointment.location || "");
    setNotes(appointment.notes || "");
    setClientId(appointment.clientId);
    setError("");
  };

  const handleDeleteAppointment = async (appointmentId: string) => {
    if (!token) return;

    const confirmed = window.confirm(
      "Sei sicuro di voler eliminare questo appuntamento?"
    );

    if (!confirmed) return;

    try {
      setError("");
      await deleteAppointmentRequest(token, appointmentId);

      if (editingAppointmentId === appointmentId) {
        resetForm();
      }

      await fetchData();
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message || "Errore nell'eliminazione dell'appuntamento");
      } else {
        setError("Errore sconosciuto nell'eliminazione dell'appuntamento");
      }
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!token) return;

    if (!clientId) {
      setError("Seleziona un cliente");
      return;
    }

    try {
      setIsSubmitting(true);
      setError("");

      const payload = {
        title,
        description: description || undefined,
        startTime: toIsoString(startTime),
        endTime: toIsoString(endTime),
        status,
        location: location || undefined,
        notes: notes || undefined,
        clientId,
      };

      if (editingAppointmentId) {
        await updateAppointmentRequest(token, editingAppointmentId, payload);
      } else {
        await createAppointmentRequest(token, payload);
      }

      resetForm();
      await fetchData();
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message || "Errore nel salvataggio dell'appuntamento");
      } else {
        setError("Errore sconosciuto nel salvataggio dell'appuntamento");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const getStatusLabelClasses = (appointmentStatus: AppointmentStatus) => {
    switch (appointmentStatus) {
      case "CONFIRMED":
        return "border border-blue-800 bg-blue-950 text-blue-300";
      case "COMPLETED":
        return "border border-emerald-800 bg-emerald-950 text-emerald-300";
      case "CANCELLED":
        return "border border-red-800 bg-red-950 text-red-300";
      case "NO_SHOW":
        return "border border-amber-800 bg-amber-950 text-amber-300";
      default:
        return "border border-slate-700 bg-slate-800 text-slate-300";
    }
  };

  const filteredAppointments = appointments.filter((appointment) => {
  const titleValue = appointment.title.toLowerCase();
  const clientName =
    `${appointment.client.firstName} ${appointment.client.lastName}`.toLowerCase();
  const descriptionValue = (appointment.description || "").toLowerCase();
  const locationValue = (appointment.location || "").toLowerCase();
  const notesValue = (appointment.notes || "").toLowerCase();
  const query = searchTerm.toLowerCase();

  const matchesSearch =
    titleValue.includes(query) ||
    clientName.includes(query) ||
    descriptionValue.includes(query) ||
    locationValue.includes(query) ||
    notesValue.includes(query);

  const matchesStatus =
    statusFilter === "ALL" || appointment.status === statusFilter;

  return matchesSearch && matchesStatus;
  });

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Appuntamenti</h1>
        <p className="mt-2 text-slate-400">
          Gestisci appuntamenti, clienti associati e stato delle prenotazioni.
        </p>
      </div>

      {error && (
        <div className="mb-6 rounded-2xl border border-red-800 bg-red-950 px-4 py-3 text-red-300">
          {error}
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-[460px_minmax(0,1fr)]">
        <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <div className="mb-5 flex items-center justify-between gap-3">
            <h2 className="text-xl font-semibold">
              {editingAppointmentId ? "Modifica appuntamento" : "Nuovo appuntamento"}
            </h2>

            {editingAppointmentId && (
              <button
                type="button"
                onClick={resetForm}
                className="rounded-xl border border-slate-700 px-3 py-2 text-sm text-slate-300 transition hover:bg-slate-800 hover:text-white"
              >
                Annulla
              </button>
            )}
          </div>

          {isLoading ? (
                <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 text-slate-400">
                  Caricamento form appuntamento...
                </div>
              ) : clients.length === 0 ? (
                <div className="rounded-xl border border-amber-800 bg-amber-950/60 p-4 text-amber-300">
                  Prima devi creare almeno un cliente.
                </div>
              ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-2 block text-sm text-slate-300">Titolo</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 outline-none focus:border-slate-500"
                  placeholder="Consulenza iniziale"
                  required
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-slate-300">Cliente</label>
                <select
                  value={clientId}
                  onChange={(e) => setClientId(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 outline-none focus:border-slate-500"
                  required
                >
                  {clients.map((client) => (
                    <option key={client.id} value={client.id}>
                      {client.firstName} {client.lastName}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm text-slate-300">Descrizione</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="min-h-22.5 w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 outline-none focus:border-slate-500"
                  placeholder="Dettagli appuntamento..."
                />
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm text-slate-300">Inizio</label>
                  <input
                    type="datetime-local"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 outline-none focus:border-slate-500"
                    required
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-slate-300">Fine</label>
                  <input
                    type="datetime-local"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 outline-none focus:border-slate-500"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm text-slate-300">Stato</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as AppointmentStatus)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 outline-none focus:border-slate-500"
                >
                  {appointmentStatuses.map((statusItem) => (
                    <option key={statusItem} value={statusItem}>
                      {statusItem}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm text-slate-300">Luogo</label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 outline-none focus:border-slate-500"
                  placeholder="Studio Milano / Online"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-slate-300">Note</label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="min-h-27.5 w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 outline-none focus:border-slate-500"
                  placeholder="Note aggiuntive..."
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full rounded-xl bg-white px-4 py-3 font-semibold text-slate-950 transition hover:opacity-90 disabled:opacity-50"
              >
                {isSubmitting
                  ? editingAppointmentId
                    ? "Salvataggio..."
                    : "Creazione..."
                  : editingAppointmentId
                  ? "Salva modifiche"
                  : "Aggiungi appuntamento"}
              </button>
            </form>
          )}
        </section>

        <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <div className="mb-5 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Lista appuntamenti</h2>
              <span className="rounded-full border border-slate-700 px-3 py-1 text-sm text-slate-300">
                Totale: {filteredAppointments.length}
              </span>
            </div>

            <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_220px]">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Cerca per titolo, cliente, luogo, note..."
                className="w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 outline-none focus:border-slate-500"
              />

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as "ALL" | AppointmentStatus)}
                className="w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 outline-none focus:border-slate-500"
              >
                <option value="ALL">Tutti gli stati</option>
                {appointmentStatuses.map((statusItem) => (
                  <option key={statusItem} value={statusItem}>
                    {statusItem}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {isLoading ? (
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 text-slate-400">
              Caricamento appuntamenti...
            </div>
          ) : filteredAppointments.length === 0 ? (
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 text-slate-400">
              Nessun appuntamento presente.
            </div>
          ) : (
            <div className="grid gap-4">
              {filteredAppointments.map((appointment) => (
                <article
                  key={appointment.id}
                  className="rounded-2xl border border-slate-800 bg-slate-950/60 p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-semibold">{appointment.title}</h3>
                      <p className="mt-1 text-sm text-slate-400">
                        Cliente: {appointment.client.firstName} {appointment.client.lastName}
                      </p>
                      <p className="mt-1 text-sm text-slate-400">
                        Creato da: {appointment.createdBy.firstName} {appointment.createdBy.lastName}
                      </p>
                    </div>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium ${getStatusLabelClasses(
                        appointment.status
                      )}`}
                    >
                      {appointment.status}
                    </span>
                  </div>

                  <div className="mt-4 grid gap-3 md:grid-cols-2">
                    <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
                      <p className="text-xs uppercase tracking-wide text-slate-500">Inizio</p>
                      <p className="mt-2 text-sm text-slate-300">
                        {new Intl.DateTimeFormat("it-IT", {
                          dateStyle: "short",
                          timeStyle: "short",
                        }).format(new Date(appointment.startTime))}
                      </p>
                    </div>

                    <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
                      <p className="text-xs uppercase tracking-wide text-slate-500">Fine</p>
                      <p className="mt-2 text-sm text-slate-300">
                        {new Intl.DateTimeFormat("it-IT", {
                          dateStyle: "short",
                          timeStyle: "short",
                        }).format(new Date(appointment.endTime))}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 rounded-xl border border-slate-800 bg-slate-900/70 p-4">
                    <p className="text-sm text-slate-300">
                      {appointment.description || "Nessuna descrizione disponibile."}
                    </p>
                    <p className="mt-3 text-sm text-slate-400">
                      Luogo: {appointment.location || "Non specificato"}
                    </p>
                    <p className="mt-1 text-sm text-slate-400">
                      Note: {appointment.notes || "Nessuna nota"}
                    </p>
                  </div>

                  <div className="mt-4 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => startEditAppointment(appointment)}
                      className="rounded-xl border border-slate-700 px-3 py-2 text-sm text-slate-300 transition hover:bg-slate-800 hover:text-white"
                    >
                      Modifica
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeleteAppointment(appointment.id)}
                      className="rounded-xl border border-red-800 bg-red-950 px-3 py-2 text-sm text-red-300 transition hover:opacity-90"
                    >
                      Elimina
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default AppointmentsPage;