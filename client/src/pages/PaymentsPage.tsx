import { type FormEvent, useEffect, useState, useCallback } from "react";
import { useAuth } from "../context/useAuth";
import { getClientsRequest } from "../services/client.service";
import {
  createPaymentRequest,
  deletePaymentRequest,
  getPaymentsRequest,
  updatePaymentRequest,
} from "../services/payment.service";
import type { Client } from "../types/client.types";
import type {
  Payment,
  PaymentMethod,
  PaymentStatus,
} from "../types/payment.types";

const paymentStatuses: PaymentStatus[] = [
  "PENDING",
  "PAID",
  "FAILED",
  "REFUNDED",
];

const paymentMethods: PaymentMethod[] = [
  "CASH",
  "CARD",
  "BANK_TRANSFER",
  "OTHER",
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

const formatCurrency = (value: string | number) => {
  return new Intl.NumberFormat("it-IT", {
    style: "currency",
    currency: "EUR",
  }).format(Number(value));
};

const PaymentsPage = () => {
  const { token } = useAuth();

  const [payments, setPayments] = useState<Payment[]>([]);
  const [clients, setClients] = useState<Client[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | PaymentStatus>("ALL");
  const [methodFilter, setMethodFilter] = useState<"ALL" | PaymentMethod>("ALL");

  const [editingPaymentId, setEditingPaymentId] = useState<string | null>(null);

  const [amount, setAmount] = useState("");
  const [status, setStatus] = useState<PaymentStatus>("PAID");
  const [method, setMethod] = useState<PaymentMethod>("CARD");
  const [description, setDescription] = useState("");
  const [paymentDate, setPaymentDate] = useState("");
  const [clientId, setClientId] = useState("");

  

  const fetchData = useCallback(async () => {
    if (!token) return;

    try {
      setIsLoading(true);
      setError("");

      const [paymentsData, clientsData] = await Promise.all([
        getPaymentsRequest(token),
        getClientsRequest(token),
      ]);

      setPayments(paymentsData);
      setClients(clientsData);

      if (!clientId && clientsData.length > 0) {
        setClientId(clientsData[0].id);
      }
    } catch (err: unknown) {
      setError((err as Error).message || "Errore nel caricamento pagamenti");
    } finally {
      setIsLoading(false);
    }
  },[token, clientId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const resetForm = () => {
    setEditingPaymentId(null);
    setAmount("");
    setStatus("PAID");
    setMethod("CARD");
    setDescription("");
    setPaymentDate("");
    setClientId(clients.length > 0 ? clients[0].id : "");
  };

  const startEditPayment = (payment: Payment) => {
    setEditingPaymentId(payment.id);
    setAmount(String(payment.amount));
    setStatus(payment.status);
    setMethod(payment.method);
    setDescription(payment.description || "");
    setPaymentDate(toDatetimeLocalValue(payment.paymentDate));
    setClientId(payment.clientId);
    setError("");
  };

  const handleDeletePayment = async (paymentId: string) => {
    if (!token) return;

    const confirmed = window.confirm(
      "Sei sicuro di voler eliminare questo pagamento?"
    );

    if (!confirmed) return;

    try {
      setError("");
      await deletePaymentRequest(token, paymentId);

      if (editingPaymentId === paymentId) {
        resetForm();
      }

      await fetchData();
    } catch (err: unknown) {
      setError((err as Error).message || "Errore nell'eliminazione del pagamento");
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!token) return;

    if (!clientId) {
      setError("Seleziona un cliente");
      return;
    }

    const parsedAmount = Number(amount);

    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setError("Inserisci un importo valido maggiore di 0");
      return;
    }

    try {
      setIsSubmitting(true);
      setError("");

      const payload = {
        amount: parsedAmount,
        status,
        method,
        description: description || undefined,
        paymentDate: paymentDate ? toIsoString(paymentDate) : undefined,
        clientId,
      };

      if (editingPaymentId) {
        await updatePaymentRequest(token, editingPaymentId, payload);
      } else {
        await createPaymentRequest(token, payload);
      }

      resetForm();
      await fetchData();
    } catch (err: unknown) {
      setError((err as Error).message || "Errore nel salvataggio del pagamento");
    } finally {
      setIsSubmitting(false);
    }
  };

  const getStatusClasses = (paymentStatus: PaymentStatus) => {
    switch (paymentStatus) {
      case "PAID":
        return "border border-emerald-800 bg-emerald-950 text-emerald-300";
      case "PENDING":
        return "border border-amber-800 bg-amber-950 text-amber-300";
      case "FAILED":
        return "border border-red-800 bg-red-950 text-red-300";
      case "REFUNDED":
        return "border border-blue-800 bg-blue-950 text-blue-300";
      default:
        return "border border-slate-700 bg-slate-800 text-slate-300";
    }
  };

  const filteredPayments = payments.filter((payment) => {
  const clientName =
    `${payment.client.firstName} ${payment.client.lastName}`.toLowerCase();
  const descriptionValue = (payment.description || "").toLowerCase();
  const methodValue = payment.method.toLowerCase();
  const query = searchTerm.toLowerCase();

  const matchesSearch =
    clientName.includes(query) ||
    descriptionValue.includes(query) ||
    methodValue.includes(query) ||
    String(payment.amount).includes(query);

  const matchesStatus =
    statusFilter === "ALL" || payment.status === statusFilter;

  const matchesMethod =
    methodFilter === "ALL" || payment.method === methodFilter;

  return matchesSearch && matchesStatus && matchesMethod;
});

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Pagamenti</h1>
        <p className="mt-2 text-slate-400">
          Gestisci i pagamenti dei clienti, il metodo e lo stato delle transazioni.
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
              {editingPaymentId ? "Modifica pagamento" : "Nuovo pagamento"}
            </h2>

            {editingPaymentId && (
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
              Caricamento form pagamento...
            </div>
          ) : clients.length === 0 ? (
            <div className="rounded-xl border border-amber-800 bg-amber-950/60 p-4 text-amber-300">
              Prima devi creare almeno un cliente.
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-2 block text-sm text-slate-300">Importo</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 outline-none focus:border-slate-500"
                  placeholder="120.50"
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

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm text-slate-300">Stato</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as PaymentStatus)}
                    className="w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 outline-none focus:border-slate-500"
                  >
                    {paymentStatuses.map((statusItem) => (
                      <option key={statusItem} value={statusItem}>
                        {statusItem}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm text-slate-300">Metodo</label>
                  <select
                    value={method}
                    onChange={(e) => setMethod(e.target.value as PaymentMethod)}
                    className="w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 outline-none focus:border-slate-500"
                  >
                    {paymentMethods.map((methodItem) => (
                      <option key={methodItem} value={methodItem}>
                        {methodItem}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm text-slate-300">Data pagamento</label>
                <input
                  type="datetime-local"
                  value={paymentDate}
                  onChange={(e) => setPaymentDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 outline-none focus:border-slate-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-slate-300">Descrizione</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="min-h-30 w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 outline-none focus:border-slate-500"
                  placeholder="Descrizione del pagamento..."
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full rounded-xl bg-white px-4 py-3 font-semibold text-slate-950 transition hover:opacity-90 disabled:opacity-50"
              >
                {isSubmitting
                  ? editingPaymentId
                    ? "Salvataggio..."
                    : "Creazione..."
                  : editingPaymentId
                  ? "Salva modifiche"
                  : "Aggiungi pagamento"}
              </button>
            </form>
          )}
        </section>

        <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <div className="mb-5 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Lista pagamenti</h2>
              <span className="rounded-full border border-slate-700 px-3 py-1 text-sm text-slate-300">
                Totale: {filteredPayments.length}
              </span>
            </div>

            <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_200px_200px]">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Cerca per cliente, importo, metodo..."
                className="w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 outline-none focus:border-slate-500"
              />

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as "ALL" | PaymentStatus)}
                className="w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 outline-none focus:border-slate-500"
              >
                <option value="ALL">Tutti gli stati</option>
                {paymentStatuses.map((statusItem) => (
                  <option key={statusItem} value={statusItem}>
                    {statusItem}
                  </option>
                ))}
              </select>

              <select
                value={methodFilter}
                onChange={(e) => setMethodFilter(e.target.value as "ALL" | PaymentMethod)}
                className="w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 outline-none focus:border-slate-500"
              >
                <option value="ALL">Tutti i metodi</option>
                {paymentMethods.map((methodItem) => (
                  <option key={methodItem} value={methodItem}>
                    {methodItem}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {isLoading ? (
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 text-slate-400">
              Caricamento pagamenti...
            </div>
          ) : filteredPayments.length === 0 ? (
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 text-slate-400">
              Nessun pagamento presente.
            </div>
          ) : (
            <div className="grid gap-4">
             {filteredPayments.map((payment) => (
                <article
                  key={payment.id}
                  className="rounded-2xl border border-slate-800 bg-slate-950/60 p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-semibold">
                        {formatCurrency(payment.amount)}
                      </h3>
                      <p className="mt-1 text-sm text-slate-400">
                        Cliente: {payment.client.firstName} {payment.client.lastName}
                      </p>
                      <p className="mt-1 text-sm text-slate-400">
                        Registrato da: {payment.recordedBy.firstName} {payment.recordedBy.lastName}
                      </p>
                    </div>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium ${getStatusClasses(
                        payment.status
                      )}`}
                    >
                      {payment.status}
                    </span>
                  </div>

                  <div className="mt-4 grid gap-3 md:grid-cols-2">
                    <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
                      <p className="text-xs uppercase tracking-wide text-slate-500">Metodo</p>
                      <p className="mt-2 text-sm text-slate-300">{payment.method}</p>
                    </div>

                    <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
                      <p className="text-xs uppercase tracking-wide text-slate-500">
                        Data pagamento
                      </p>
                      <p className="mt-2 text-sm text-slate-300">
                        {new Intl.DateTimeFormat("it-IT", {
                          dateStyle: "short",
                          timeStyle: "short",
                        }).format(new Date(payment.paymentDate))}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 rounded-xl border border-slate-800 bg-slate-900/70 p-4">
                    <p className="text-sm text-slate-300">
                      {payment.description || "Nessuna descrizione disponibile."}
                    </p>
                  </div>

                  <div className="mt-4 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => startEditPayment(payment)}
                      className="rounded-xl border border-slate-700 px-3 py-2 text-sm text-slate-300 transition hover:bg-slate-800 hover:text-white"
                    >
                      Modifica
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeletePayment(payment.id)}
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

export default PaymentsPage;