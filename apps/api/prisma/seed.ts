import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Clean existing data
  await prisma.jobActivityLog.deleteMany();
  await prisma.attachment.deleteMany();
  await prisma.invoice.deleteMany();
  await prisma.job.deleteMany();
  await prisma.serviceType.deleteMany();
  await prisma.customer.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash('password123', 10);

  // ─── Users ────────────────────────────────────────────
  const admin = await prisma.user.create({
    data: {
      firstName: 'Max',
      lastName: 'Müller',
      email: 'admin@serviceops.de',
      passwordHash,
      role: 'admin',
      phone: '+49 170 1234567',
    },
  });

  const worker1 = await prisma.user.create({
    data: {
      firstName: 'Hans',
      lastName: 'Schmidt',
      email: 'hans.schmidt@serviceops.de',
      passwordHash,
      role: 'worker',
      phone: '+49 171 2345678',
    },
  });

  const worker2 = await prisma.user.create({
    data: {
      firstName: 'Lisa',
      lastName: 'Weber',
      email: 'lisa.weber@serviceops.de',
      passwordHash,
      role: 'worker',
      phone: '+49 172 3456789',
    },
  });

  const worker3 = await prisma.user.create({
    data: {
      firstName: 'Thomas',
      lastName: 'Fischer',
      email: 'thomas.fischer@serviceops.de',
      passwordHash,
      role: 'worker',
      phone: '+49 173 4567890',
    },
  });

  const workers = [worker1, worker2, worker3];
  console.log('✅ Users created');

  // ─── Service Types ────────────────────────────────────
  const serviceTypes = await Promise.all([
    prisma.serviceType.create({
      data: { name: 'Installation', description: 'New system or device installation', defaultPrice: 250, estimatedDurationMinutes: 120 },
    }),
    prisma.serviceType.create({
      data: { name: 'Repair', description: 'Repair of existing systems or equipment', defaultPrice: 150, estimatedDurationMinutes: 90 },
    }),
    prisma.serviceType.create({
      data: { name: 'Maintenance', description: 'Regular maintenance and check-up', defaultPrice: 100, estimatedDurationMinutes: 60 },
    }),
    prisma.serviceType.create({
      data: { name: 'Inspection', description: 'Safety and compliance inspection', defaultPrice: 120, estimatedDurationMinutes: 45 },
    }),
    prisma.serviceType.create({
      data: { name: 'Emergency Visit', description: 'Urgent on-site emergency service', defaultPrice: 350, estimatedDurationMinutes: 60 },
    }),
  ]);
  console.log('✅ Service types created');

  // ─── Customers ────────────────────────────────────────
  const customerData = [
    { contactName: 'Anna Becker', companyName: 'Becker Haustechnik GmbH', phone: '+49 30 12345678', email: 'anna@becker-haustechnik.de', street: 'Friedrichstraße 100', postalCode: '10117', city: 'Berlin' },
    { contactName: 'Michael Wagner', phone: '+49 40 23456789', email: 'michael.wagner@gmx.de', street: 'Mönckebergstraße 18', postalCode: '20095', city: 'Hamburg' },
    { contactName: 'Sabine Hoffmann', companyName: 'Hoffmann Immobilien', phone: '+49 89 34567890', email: 'sabine@hoffmann-immo.de', street: 'Maximilianstraße 35', postalCode: '80539', city: 'München' },
    { contactName: 'Klaus Richter', phone: '+49 221 45678901', email: 'klaus.richter@web.de', street: 'Hohenzollernring 50', postalCode: '50672', city: 'Köln' },
    { contactName: 'Petra Schulz', companyName: 'Schulz & Partner OHG', phone: '+49 69 56789012', email: 'petra@schulz-partner.de', street: 'Bockenheimer Landstraße 24', postalCode: '60323', city: 'Frankfurt' },
    { contactName: 'Stefan Braun', phone: '+49 711 67890123', street: 'Königstraße 28', postalCode: '70173', city: 'Stuttgart' },
    { contactName: 'Julia Klein', companyName: 'Klein Gebäudeservice', phone: '+49 211 78901234', email: 'j.klein@gebaeudeservice.de', street: 'Schadowstraße 66', postalCode: '40212', city: 'Düsseldorf' },
    { contactName: 'Martin Wolf', phone: '+49 351 89012345', email: 'martin.wolf@outlook.de', street: 'Prager Straße 12', postalCode: '01069', city: 'Dresden' },
    { contactName: 'Karin Schäfer', companyName: 'Schäfer Elektrotechnik', phone: '+49 511 90123456', email: 'karin@schaefer-elektro.de', street: 'Georgstraße 36', postalCode: '30159', city: 'Hannover' },
    { contactName: 'Uwe Fischer', phone: '+49 341 01234567', street: 'Grimmaische Straße 15', postalCode: '04109', city: 'Leipzig' },
    { contactName: 'Monika Neumann', companyName: 'Neumann Facility Management', phone: '+49 201 12345678', email: 'monika@neumann-fm.de', street: 'Kettwiger Straße 3', postalCode: '45127', city: 'Essen' },
    { contactName: 'Jürgen Hartmann', phone: '+49 231 23456789', email: 'juergen.hartmann@t-online.de', street: 'Westenhellweg 55', postalCode: '44137', city: 'Dortmund' },
    { contactName: 'Ingrid Zimmermann', phone: '+49 421 34567890', street: 'Obernstraße 20', postalCode: '28195', city: 'Bremen' },
    { contactName: 'Ralf Krüger', companyName: 'Krüger Sanitärtechnik', phone: '+49 911 45678901', email: 'ralf@krueger-sanitaer.de', street: 'Königstraße 74', postalCode: '90402', city: 'Nürnberg' },
    { contactName: 'Birgit Meier', phone: '+49 381 56789012', email: 'birgit.meier@yahoo.de', street: 'Kröpeliner Straße 44', postalCode: '18055', city: 'Rostock' },
  ];

  const customers = await Promise.all(
    customerData.map((c) => prisma.customer.create({ data: c })),
  );
  console.log('✅ Customers created');

  // ─── Jobs ─────────────────────────────────────────────
  const statuses = ['draft', 'scheduled', 'assigned', 'in_progress', 'completed', 'cancelled', 'completed', 'in_progress', 'assigned', 'scheduled'];
  const priorities = ['low', 'medium', 'medium', 'high', 'urgent', 'medium', 'low', 'high'];

  const jobs = [];
  for (let i = 0; i < 30; i++) {
    const customer = customers[i % customers.length];
    const serviceType = serviceTypes[i % serviceTypes.length];
    const worker = workers[i % workers.length];
    const status = statuses[i % statuses.length];
    const priority = priorities[i % priorities.length];

    const scheduledDate = new Date();
    scheduledDate.setDate(scheduledDate.getDate() + (i - 15)); // Mix of past and future
    scheduledDate.setHours(8 + (i % 8), 0, 0, 0);

    const job = await prisma.job.create({
      data: {
        jobNumber: `JOB-2426-${String(i + 1).padStart(4, '0')}`,
        customerId: customer.id,
        serviceTypeId: serviceType.id,
        assignedWorkerId: status !== 'draft' ? worker.id : null,
        title: `${serviceType.name} - ${customer.contactName}`,
        description: `${serviceType.description} at ${customer.street}, ${customer.city}`,
        scheduledDate,
        scheduledStartTime: `${String(8 + (i % 8)).padStart(2, '0')}:00`,
        scheduledEndTime: `${String(9 + (i % 8)).padStart(2, '0')}:30`,
        status,
        priority,
        locationStreet: customer.street,
        locationPostalCode: customer.postalCode,
        locationCity: customer.city,
        price: serviceType.defaultPrice + (i * 10),
        isInvoiced: false,
        internalNotes: i % 3 === 0 ? 'Customer prefers afternoon appointments' : null,
        customerNotes: i % 4 === 0 ? 'Please call 30 minutes before arrival' : null,
      },
    });

    // Add activity log for created jobs
    await prisma.jobActivityLog.create({
      data: {
        jobId: job.id,
        userId: admin.id,
        action: 'created',
        message: `Job ${job.jobNumber} created`,
      },
    });

    if (status !== 'draft') {
      await prisma.jobActivityLog.create({
        data: {
          jobId: job.id,
          userId: admin.id,
          action: 'status_changed',
          message: `Status changed to "${status}"`,
        },
      });
    }

    jobs.push(job);
  }
  console.log('✅ Jobs created');

  // ─── Invoices ─────────────────────────────────────────
  const completedJobs = jobs.filter((j) => j.status === 'completed');
  const invoiceStatuses = ['draft', 'sent', 'paid', 'paid', 'sent', 'overdue', 'paid', 'draft'];

  for (let i = 0; i < Math.min(8, completedJobs.length); i++) {
    const job = completedJobs[i];
    const subtotal = job.price;
    const taxRate = 19;
    const taxAmount = Math.round(subtotal * (taxRate / 100) * 100) / 100;
    const totalAmount = Math.round((subtotal + taxAmount) * 100) / 100;
    const invoiceStatus = invoiceStatuses[i % invoiceStatuses.length];

    const issueDate = new Date();
    issueDate.setDate(issueDate.getDate() - (20 - i * 3));

    const dueDate = new Date(issueDate);
    dueDate.setDate(dueDate.getDate() + 30);

    await prisma.invoice.create({
      data: {
        invoiceNumber: `INV-202604-${String(i + 1).padStart(4, '0')}`,
        customerId: job.customerId,
        jobId: job.id,
        issueDate,
        dueDate,
        subtotal,
        taxRate,
        taxAmount,
        totalAmount,
        status: invoiceStatus,
      },
    });

    await prisma.job.update({
      where: { id: job.id },
      data: { isInvoiced: true, status: 'invoiced' },
    });
  }
  console.log('✅ Invoices created');

  console.log('');
  console.log('🎉 Seed completed successfully!');
  console.log('');
  console.log('Login credentials:');
  console.log('  Admin: admin@serviceops.de / password123');
  console.log('  Worker: hans.schmidt@serviceops.de / password123');
}

main()
  .catch((e) => {
    console.error('Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
