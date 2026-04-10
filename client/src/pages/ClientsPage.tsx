import { type FormEvent, useCallback, useEffect, useState } from "react";
import { useAuth } from "../context/useAuth";
import {
  createClientRequest,
  deleteClientRequest,
  getClientsRequest,
  updateClientRequest,
} from "../services/client.service.ts";
import type { Client } from "../types/client.types";

const ClientsPage = () => {
  const { token } = useAuth();

  const [clients, setClients] = useState<Client[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "ACTIVE" | "INACTIVE">("ALL");

  const [editingClientId, setEditingClientId] = useState<string | null>(null);

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");

  

  const fetchClients = useCallback(async () => {
    if (!token) return;

    try {
      setIsLoading(true);
      setError("");

      const data = await getClientsRequest(token);
      setClients(data);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message || "Errore nel caricamento clienti");
      } else {
        setError("Errore sconosciuto nel caricamento clienti");
      }
    } finally {
      setIsLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchClients();
  }, [fetchClients]);

  const resetForm = () => {
    setFirstName("");
    setLastName("");
    setEmail("");
    setPhone("");
    setNotes("");
    setEditingClientId(null);
  };

  const startEditClient = (client: Client) => {
    setEditingClientId(client.id);
    setFirstName(client.firstName);
    setLastName(client.lastName);
    setEmail(client.email || "");
    setPhone(client.phone || "");
    setNotes(client.notes || "");
    setError("");
  };

  const handleDeleteClient = async (clientId: string) => {
    if (!token) return;

    const confirmed = window.confirm(
      "Sei sicuro di voler eliminare questo cliente?"
    );

    if (!confirmed) return;

    try {
      setError("");
      await deleteClientRequest(token, clientId);

      if (editingClientId === clientId) {
        resetForm();
      }

      await fetchClients();
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message || "Errore nell'eliminazione del cliente");
      } else {
        setError("Errore sconosciuto nell'eliminazione del cliente");
      }
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!token) return;

    try {
      setIsSubmitting(true);
      setError("");

      const payload = {
        firstName,
        lastName,
        email: email || undefined,
        phone: phone || undefined,
        notes: notes || undefined,
      };

      if (editingClientId) {
        await updateClientRequest(token, editingClientId, payload);
      } else {
        await createClientRequest(token, payload);
      }

      resetForm();
      await fetchClients();
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message || "Errore nel salvataggio del cliente");
      } else {
        setError("Errore sconosciuto nel salvataggio del cliente");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredClients = clients.filter((client) => {
  const fullName = `${client.firstName} ${client.lastName}`.toLowerCase();
  const emailValue = (client.email || "").toLowerCase();
  const phoneValue = (client.phone || "").toLowerCase();
  const notesValue = (client.notes || "").toLowerCase();
  const query = searchTerm.toLowerCase();

  const matchesSearch =
    fullName.includes(query) ||
    emailValue.includes(query) ||
    phoneValue.includes(query) ||
    notesValue.includes(query);

  const matchesStatus =
    statusFilter === "ALL" ||
    (statusFilter === "ACTIVE" && client.isActive) ||
    (statusFilter === "INACTIVE" && !client.isActive);

  return matchesSearch && matchesStatus;
});

  return (
    <div className="p-8">
      <div className="mb-8 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Clienti</h1>
          <p className="mt-2 text-slate-400">
            Gestisci la tua lista clienti e aggiungine di nuovi.
          </p>
        </div>
      </div>

      {error && (
        <div className="mb-6 rounded-2xl border border-red-800 bg-red-950 px-4 py-3 text-red-300">
          {error}
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-[420px_minmax(0,1fr)]">
        <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <div className="mb-5 flex items-center justify-between gap-3">
            <h2 className="text-xl font-semibold">
              {editingClientId ? "Modifica cliente" : "Nuovo cliente"}
            </h2>

            {editingClientId && (
              <button
                type="button"
                onClick={resetForm}
                className="rounded-xl border border-slate-700 px-3 py-2 text-sm text-slate-300 transition hover:bg-slate-800 hover:text-white"
              >
                Annulla
              </button>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-2 block text-sm text-slate-300">Nome</label>
              <input
                type="text"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 outline-none focus:border-slate-500"
                placeholder="Mario"
                required
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-slate-300">Cognome</label>
              <input
                type="text"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 outline-none focus:border-slate-500"
                placeholder="Rossi"
                required
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-slate-300">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 outline-none focus:border-slate-500"
                placeholder="mario.rossi@example.com"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-slate-300">Telefono</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 outline-none focus:border-slate-500"
                placeholder="3331234567"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-slate-300">Note</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="min-h-30 w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 outline-none focus:border-slate-500"
                placeholder="Note sul cliente..."
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-xl bg-white px-4 py-3 font-semibold text-slate-950 transition hover:opacity-90 disabled:opacity-50"
            >
              {isSubmitting
                ? editingClientId
                  ? "Salvataggio..."
                  : "Creazione..."
                : editingClientId
                ? "Salva modifiche"
                : "Aggiungi cliente"}
            </button>
          </form>
        </section>

        <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <div className="mb-5 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Lista clienti</h2>
              <span className="rounded-full border border-slate-700 px-3 py-1 text-sm text-slate-300">
                Totale: {filteredClients.length}
              </span>
            </div>

            <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_200px]">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Cerca per nome, email, telefono, note..."
                className="w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 outline-none focus:border-slate-500"
              />

              <select
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(e.target.value as "ALL" | "ACTIVE" | "INACTIVE")
                }
                className="w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 outline-none focus:border-slate-500"
              >
                <option value="ALL">Tutti</option>
                <option value="ACTIVE">Solo attivi</option>
                <option value="INACTIVE">Solo non attivi</option>
              </select>
            </div>
          </div>

          {isLoading ? (
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 text-slate-400">
              Caricamento clienti...
            </div>
          ) : filteredClients.length === 0 ? (
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 text-slate-400">
              Nessun cliente presente.
            </div>
          ) : (
            <div className="grid gap-4">
              {filteredClients.map((client) => (
                <article
                  key={client.id}
                  className="rounded-2xl border border-slate-800 bg-slate-950/60 p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-semibold">
                        {client.firstName} {client.lastName}
                      </h3>
                      <p className="mt-1 text-sm text-slate-400">
                        {client.email || "Email non disponibile"}
                      </p>
                      <p className="mt-1 text-sm text-slate-400">
                        {client.phone || "Telefono non disponibile"}
                      </p>
                    </div>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium ${
                        client.isActive
                          ? "border border-emerald-800 bg-emerald-950 text-emerald-300"
                          : "border border-slate-700 bg-slate-800 text-slate-300"
                      }`}
                    >
                      {client.isActive ? "Attivo" : "Non attivo"}
                    </span>
                  </div>

                  <div className="mt-4 rounded-xl border border-slate-800 bg-slate-900/70 p-4">
                    <p className="text-sm text-slate-300">
                      {client.notes || "Nessuna nota disponibile."}
                    </p>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    <p className="text-xs text-slate-500">
                      Creato il{" "}
                      {new Intl.DateTimeFormat("it-IT", {
                        dateStyle: "short",
                        timeStyle: "short",
                      }).format(new Date(client.createdAt))}
                    </p>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => startEditClient(client)}
                        className="rounded-xl border border-slate-700 px-3 py-2 text-sm text-slate-300 transition hover:bg-slate-800 hover:text-white"
                      >
                        Modifica
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteClient(client.id)}
                        className="rounded-xl border border-red-800 bg-red-950 px-3 py-2 text-sm text-red-300 transition hover:opacity-90"
                      >
                        Elimina
                      </button>
                    </div>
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

export default ClientsPage;