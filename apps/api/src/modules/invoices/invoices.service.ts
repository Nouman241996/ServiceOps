import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { generateInvoiceNumber, paginate, paginatedResponse } from '../../common/utils';
import PDFDocument from 'pdfkit';

@Injectable()
export class InvoicesService {
  constructor(private prisma: PrismaService) {}

  async findAll(filters: { page?: number; limit?: number; search?: string; status?: string; customerId?: string }) {
    const { page = 1, limit = 20, search, status, customerId } = filters;
    const { take, skip } = paginate(page, limit);

    const where: any = {};
    if (search) {
      where.OR = [
        { invoiceNumber: { contains: search, mode: 'insensitive' } },
        { customer: { contactName: { contains: search, mode: 'insensitive' } } },
      ];
    }
    if (status) where.status = status;
    if (customerId) where.customerId = customerId;

    const [data, total] = await Promise.all([
      this.prisma.invoice.findMany({
        where,
        include: {
          customer: true,
          job: { select: { id: true, jobNumber: true, title: true } },
        },
        orderBy: { issueDate: 'desc' },
        take,
        skip,
      }),
      this.prisma.invoice.count({ where }),
    ]);

    return paginatedResponse(data, total, page, take);
  }

  async findOne(id: string) {
    const invoice = await this.prisma.invoice.findUnique({
      where: { id },
      include: {
        customer: true,
        job: {
          include: {
            serviceType: true,
            assignedWorker: { select: { id: true, firstName: true, lastName: true } },
          },
        },
      },
    });

    if (!invoice) {
      throw new NotFoundException('Invoice not found');
    }

    return invoice;
  }

  async createFromJob(jobId: string) {
    const job = await this.prisma.job.findUnique({
      where: { id: jobId },
      include: { customer: true, serviceType: true },
    });

    if (!job) {
      throw new NotFoundException('Job not found');
    }

    if (job.isInvoiced) {
      throw new BadRequestException('Job already invoiced');
    }

    if (job.status !== 'completed') {
      throw new BadRequestException('Job must be completed before invoicing');
    }

    const subtotal = job.price;
    const taxRate = 19;
    const taxAmount = Math.round(subtotal * (taxRate / 100) * 100) / 100;
    const totalAmount = Math.round((subtotal + taxAmount) * 100) / 100;

    const invoice = await this.prisma.invoice.create({
      data: {
        invoiceNumber: generateInvoiceNumber(),
        customerId: job.customerId,
        jobId: job.id,
        issueDate: new Date(),
        dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
        subtotal,
        taxRate,
        taxAmount,
        totalAmount,
        status: 'draft',
      },
      include: { customer: true, job: true },
    });

    await this.prisma.job.update({
      where: { id: jobId },
      data: { isInvoiced: true, status: 'invoiced' },
    });

    return invoice;
  }

  async updateStatus(id: string, status: string) {
    await this.findOne(id);
    return this.prisma.invoice.update({
      where: { id },
      data: { status },
      include: { customer: true, job: true },
    });
  }

  async generatePdf(id: string): Promise<Buffer> {
    const invoice = await this.findOne(id);

    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({ size: 'A4', margin: 50 });
      const chunks: Buffer[] = [];

      doc.on('data', (chunk: Buffer) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      // Header
      doc.fontSize(24).font('Helvetica-Bold').text('ServiceOps GmbH', 50, 50);
      doc.fontSize(10).font('Helvetica')
        .text('Musterstraße 42, 10115 Berlin', 50, 80)
        .text('Tel: +49 30 1234567 | info@serviceops.de', 50, 95)
        .text('USt-IdNr.: DE123456789', 50, 110);

      // Invoice title
      doc.fontSize(20).font('Helvetica-Bold')
        .text('RECHNUNG', 50, 150);

      doc.fontSize(10).font('Helvetica')
        .text(`Rechnungsnr.: ${invoice.invoiceNumber}`, 50, 180)
        .text(`Datum: ${new Date(invoice.issueDate).toLocaleDateString('de-DE')}`, 50, 195)
        .text(`Fällig: ${new Date(invoice.dueDate).toLocaleDateString('de-DE')}`, 50, 210);

      // Customer details
      const customer = invoice.customer;
      doc.fontSize(10).font('Helvetica-Bold').text('Rechnungsempfänger:', 350, 150);
      doc.font('Helvetica');
      if (customer.companyName) {
        doc.text(customer.companyName, 350, 168);
      }
      doc.text(customer.contactName, 350, customer.companyName ? 183 : 168);
      const yAfterName = customer.companyName ? 198 : 183;
      doc.text(customer.street, 350, yAfterName);
      doc.text(`${customer.postalCode} ${customer.city}`, 350, yAfterName + 15);

      // Table header
      const tableTop = 270;
      doc.font('Helvetica-Bold');
      doc.text('Beschreibung', 50, tableTop);
      doc.text('Betrag', 450, tableTop, { width: 90, align: 'right' });
      doc.moveTo(50, tableTop + 18).lineTo(540, tableTop + 18).stroke();

      // Table row
      const job = invoice.job as any;
      doc.font('Helvetica');
      doc.text(job.title || 'Dienstleistung', 50, tableTop + 28);
      doc.text(`${invoice.subtotal.toFixed(2)} €`, 450, tableTop + 28, { width: 90, align: 'right' });

      if (job.serviceType) {
        doc.fontSize(9).fillColor('#666666')
          .text(job.serviceType.name, 50, tableTop + 45);
        doc.fillColor('#000000').fontSize(10);
      }

      // Totals
      const totalsTop = tableTop + 90;
      doc.moveTo(350, totalsTop).lineTo(540, totalsTop).stroke();
      doc.text('Netto:', 350, totalsTop + 10);
      doc.text(`${invoice.subtotal.toFixed(2)} €`, 450, totalsTop + 10, { width: 90, align: 'right' });
      doc.text(`MwSt. (${invoice.taxRate}%):`, 350, totalsTop + 28);
      doc.text(`${invoice.taxAmount.toFixed(2)} €`, 450, totalsTop + 28, { width: 90, align: 'right' });
      doc.moveTo(350, totalsTop + 48).lineTo(540, totalsTop + 48).stroke();
      doc.font('Helvetica-Bold');
      doc.text('Gesamt:', 350, totalsTop + 55);
      doc.text(`${invoice.totalAmount.toFixed(2)} €`, 450, totalsTop + 55, { width: 90, align: 'right' });

      // Footer
      doc.font('Helvetica').fontSize(9).fillColor('#666666');
      doc.text(
        'Zahlbar innerhalb von 30 Tagen. Bankverbindung: ServiceOps GmbH, IBAN: DE89 3704 0044 0532 0130 00, BIC: COBADEFFXXX',
        50,
        720,
        { width: 490, align: 'center' },
      );

      doc.end();
    });
  }
}
