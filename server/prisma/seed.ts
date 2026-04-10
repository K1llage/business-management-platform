import { PrismaClient, AppointmentStatus, PaymentMethod, PaymentStatus, UserRole } from '@prisma/client';
import "dotenv/config";
import bcrypt from "bcrypt";
import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is missing");
}

const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

const addDays = (date: Date, days: number) => {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
};

const setTime = (date: Date, hour: number, minute = 0) => {
  const result = new Date(date);
  result.setHours(hour, minute, 0, 0);
  return result;
};

async function main() {
  console.log('Seeding database...');

  await prisma.payment.deleteMany();
  await prisma.appointment.deleteMany();
  await prisma.client.deleteMany();
  await prisma.user.deleteMany();

  const hashedPassword = await bcrypt.hash('Admin123!', 10);

  const admin = await prisma.user.create({
    data: {
      firstName: 'Demo',
      lastName: 'Admin',
      email: 'admin@demo.com',
      password: hashedPassword,
      role: UserRole.ADMIN,
    },
  });

  const clientData = [
    {
      firstName: 'Marco',
      lastName: 'Bianchi',
      email: 'marco.bianchi@demo.com',
      phone: '3331000001',
      notes: 'Cliente interessato a consulenze periodiche.',
      isActive: true,
    },
    {
      firstName: 'Laura',
      lastName: 'Rossi',
      email: 'laura.rossi@demo.com',
      phone: '3331000002',
      notes: 'Preferisce appuntamenti serali.',
      isActive: true,
    },
    {
      firstName: 'Simone',
      lastName: 'Ferrari',
      email: 'simone.ferrari@demo.com',
      phone: '3331000003',
      notes: 'Follow-up mensile attivo.',
      isActive: true,
    },
    {
      firstName: 'Giulia',
      lastName: 'Romano',
      email: 'giulia.romano@demo.com',
      phone: '3331000004',
      notes: 'Cliente online, preferisce video call.',
      isActive: true,
    },
    {
      firstName: 'Davide',
      lastName: 'Conti',
      email: 'davide.conti@demo.com',
      phone: '3331000005',
      notes: 'Richiede revisione completa del piano.',
      isActive: true,
    },
    {
      firstName: 'Elisa',
      lastName: 'Greco',
      email: 'elisa.greco@demo.com',
      phone: '3331000006',
      notes: 'Cliente acquisita da poco, da ricontattare.',
      isActive: true,
    },
    {
      firstName: 'Luca',
      lastName: 'Moretti',
      email: 'luca.moretti@demo.com',
      phone: '3331000007',
      notes: 'Ha sospeso temporaneamente gli incontri.',
      isActive: false,
    },
    {
      firstName: 'Sara',
      lastName: 'Villa',
      email: 'sara.villa@demo.com',
      phone: '3331000008',
      notes: 'Interessata a un pacchetto premium.',
      isActive: true,
    },
  ];

  const clients = [];
  for (const client of clientData) {
    const created = await prisma.client.create({ data: client });
    clients.push(created);
  }

  const now = new Date();

  const appointments = [
    {
      title: 'Consulenza iniziale',
      description: 'Primo incontro conoscitivo e raccolta obiettivi.',
      startTime: setTime(addDays(now, 1), 10, 0),
      endTime: setTime(addDays(now, 1), 11, 0),
      status: AppointmentStatus.CONFIRMED,
      location: 'Studio Milano',
      notes: 'Portare documentazione iniziale.',
      clientId: clients[0].id,
      createdById: admin.id,
    },
    {
      title: 'Check-in mensile',
      description: 'Verifica progressi e aggiornamento piano.',
      startTime: setTime(addDays(now, 2), 18, 0),
      endTime: setTime(addDays(now, 2), 18, 45),
      status: AppointmentStatus.PENDING,
      location: 'Online',
      notes: 'Inviare link video call la mattina stessa.',
      clientId: clients[1].id,
      createdById: admin.id,
    },
    {
      title: 'Follow-up performance',
      description: 'Analisi risultati ultimo mese.',
      startTime: setTime(addDays(now, 3), 12, 0),
      endTime: setTime(addDays(now, 3), 12, 30),
      status: AppointmentStatus.CONFIRMED,
      location: 'Studio Milano',
      notes: 'Cliente molto puntuale.',
      clientId: clients[2].id,
      createdById: admin.id,
    },
    {
      title: 'Sessione online',
      description: 'Sessione di revisione da remoto.',
      startTime: setTime(addDays(now, 4), 9, 0),
      endTime: setTime(addDays(now, 4), 10, 0),
      status: AppointmentStatus.CONFIRMED,
      location: 'Online',
      notes: 'Preferisce Google Meet.',
      clientId: clients[3].id,
      createdById: admin.id,
    },
    {
      title: 'Revisione piano completo',
      description: 'Aggiornamento strategia e obiettivi trimestrali.',
      startTime: setTime(addDays(now, 5), 15, 0),
      endTime: setTime(addDays(now, 5), 16, 0),
      status: AppointmentStatus.PENDING,
      location: 'Studio Milano',
      notes: 'Preparare report precedente.',
      clientId: clients[4].id,
      createdById: admin.id,
    },
    {
      title: 'Incontro conoscitivo',
      description: 'Valutazione iniziale delle esigenze del cliente.',
      startTime: setTime(addDays(now, 6), 17, 30),
      endTime: setTime(addDays(now, 6), 18, 15),
      status: AppointmentStatus.CONFIRMED,
      location: 'Online',
      notes: 'Cliente arrivato da referral.',
      clientId: clients[5].id,
      createdById: admin.id,
    },
  ];

  for (const appointment of appointments) {
    await prisma.appointment.create({ data: appointment });
  }

  const payments = [
    {
      amount: 80,
      status: PaymentStatus.PAID,
      method: PaymentMethod.CARD,
      description: 'Pagamento consulenza iniziale',
      paymentDate: addDays(now, -10),
      clientId: clients[0].id,
      recordedById: admin.id,
    },
    {
      amount: 120,
      status: PaymentStatus.PAID,
      method: PaymentMethod.BANK_TRANSFER,
      description: 'Pacchetto mensile di supporto',
      paymentDate: addDays(now, -8),
      clientId: clients[1].id,
      recordedById: admin.id,
    },
    {
      amount: 60,
      status: PaymentStatus.PAID,
      method: PaymentMethod.CASH,
      description: 'Follow-up singolo',
      paymentDate: addDays(now, -6),
      clientId: clients[2].id,
      recordedById: admin.id,
    },
    {
      amount: 150,
      status: PaymentStatus.PENDING,
      method: PaymentMethod.CARD,
      description: 'Revisione completa del piano',
      paymentDate: addDays(now, -4),
      clientId: clients[4].id,
      recordedById: admin.id,
    },
    {
      amount: 90,
      status: PaymentStatus.PAID,
      method: PaymentMethod.CARD,
      description: 'Sessione online',
      paymentDate: addDays(now, -3),
      clientId: clients[3].id,
      recordedById: admin.id,
    },
    {
      amount: 110,
      status: PaymentStatus.REFUNDED,
      method: PaymentMethod.BANK_TRANSFER,
      description: 'Pagamento rimborsato per disdetta',
      paymentDate: addDays(now, -1),
      clientId: clients[5].id,
      recordedById: admin.id,
    },
  ];

  for (const payment of payments) {
    await prisma.payment.create({ data: payment });
  }

  console.log('Seed completed successfully.');
  console.log('Demo credentials: admin@demo.com / Admin123!');
}

main()
  .then(async () => {
    await prisma.$disconnect();
    await pool.end();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    await pool.end();
    process.exit(1);
  });