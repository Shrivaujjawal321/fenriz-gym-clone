import PDFDocument from 'pdfkit';
import { Response } from 'express';

interface InvoiceItem {
  description: string;
  quantity: number;
  unitPrice: number;
}

interface InvoiceData {
  invoiceNumber: string;
  createdAt: Date;
  dueDate: Date;
  member: {
    firstName: string;
    lastName: string;
    email: string;
    address?: string | null;
    city?: string | null;
    postalCode?: string | null;
  };
  items: InvoiceItem[];
  amount: string;
  tax: string;
  total: string;
  status: string;
}

export const generateInvoicePDF = (invoice: InvoiceData, res: Response): void => {
  const doc = new PDFDocument({ margin: 50 });

  // Pipe to response
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader(
    'Content-Disposition',
    `attachment; filename=invoice-${invoice.invoiceNumber}.pdf`
  );
  doc.pipe(res);

  // Colors from Fenriz design
  const accentColor = '#ff6b00';
  const darkColor = '#0a0a0a';
  const grayColor = '#666666';

  // Header
  doc
    .fillColor(accentColor)
    .fontSize(28)
    .font('Helvetica-Bold')
    .text('FENRIZ', 50, 45);

  doc
    .fillColor(darkColor)
    .fontSize(10)
    .font('Helvetica')
    .text('TRAININGSZENTRUM', 50, 75);

  // Invoice title
  doc
    .fillColor(darkColor)
    .fontSize(24)
    .font('Helvetica-Bold')
    .text('INVOICE', 400, 45, { align: 'right' });

  doc
    .fillColor(grayColor)
    .fontSize(10)
    .font('Helvetica')
    .text(`#${invoice.invoiceNumber}`, 400, 75, { align: 'right' });

  // Divider
  doc
    .strokeColor(accentColor)
    .lineWidth(2)
    .moveTo(50, 110)
    .lineTo(550, 110)
    .stroke();

  // Invoice details
  const detailsY = 130;
  doc
    .fillColor(grayColor)
    .fontSize(9)
    .text('INVOICE DATE', 50, detailsY)
    .text('DUE DATE', 200, detailsY)
    .text('STATUS', 350, detailsY);

  doc
    .fillColor(darkColor)
    .fontSize(11)
    .font('Helvetica-Bold')
    .text(formatDate(invoice.createdAt), 50, detailsY + 15)
    .text(formatDate(invoice.dueDate), 200, detailsY + 15)
    .text(invoice.status, 350, detailsY + 15);

  // Bill To
  const billToY = 190;
  doc
    .fillColor(grayColor)
    .fontSize(9)
    .font('Helvetica')
    .text('BILL TO', 50, billToY);

  doc
    .fillColor(darkColor)
    .fontSize(11)
    .font('Helvetica-Bold')
    .text(`${invoice.member.firstName} ${invoice.member.lastName}`, 50, billToY + 15);

  doc
    .fillColor(grayColor)
    .fontSize(10)
    .font('Helvetica')
    .text(invoice.member.email, 50, billToY + 30);

  if (invoice.member.address) {
    doc.text(invoice.member.address, 50, billToY + 45);
    if (invoice.member.postalCode && invoice.member.city) {
      doc.text(`${invoice.member.postalCode} ${invoice.member.city}`, 50, billToY + 60);
    }
  }

  // From (Gym address)
  doc
    .fillColor(grayColor)
    .fontSize(9)
    .text('FROM', 350, billToY);

  doc
    .fillColor(darkColor)
    .fontSize(11)
    .font('Helvetica-Bold')
    .text('Fenriz Trainingszentrum GmbH', 350, billToY + 15);

  doc
    .fillColor(grayColor)
    .fontSize(10)
    .font('Helvetica')
    .text('Lobeckstrasse 36', 350, billToY + 30)
    .text('10969 Berlin, Germany', 350, billToY + 45)
    .text('help@fenriz-gym.com', 350, billToY + 60);

  // Items table header
  const tableY = 310;
  doc
    .fillColor(darkColor)
    .rect(50, tableY, 500, 25)
    .fill();

  doc
    .fillColor('#ffffff')
    .fontSize(9)
    .font('Helvetica-Bold')
    .text('DESCRIPTION', 60, tableY + 8)
    .text('QTY', 340, tableY + 8, { width: 50, align: 'center' })
    .text('UNIT PRICE', 400, tableY + 8, { width: 70, align: 'right' })
    .text('AMOUNT', 480, tableY + 8, { width: 60, align: 'right' });

  // Items
  let itemY = tableY + 35;
  const items = invoice.items as InvoiceItem[];

  items.forEach((item, index) => {
    const bgColor = index % 2 === 0 ? '#f9f9f9' : '#ffffff';
    doc.fillColor(bgColor).rect(50, itemY - 5, 500, 25).fill();

    doc
      .fillColor(darkColor)
      .fontSize(10)
      .font('Helvetica')
      .text(item.description, 60, itemY)
      .text(item.quantity.toString(), 340, itemY, { width: 50, align: 'center' })
      .text(formatCurrency(item.unitPrice), 400, itemY, { width: 70, align: 'right' })
      .text(formatCurrency(item.quantity * item.unitPrice), 480, itemY, { width: 60, align: 'right' });

    itemY += 25;
  });

  // Totals
  const totalsY = itemY + 20;

  // Subtotal line
  doc
    .strokeColor('#cccccc')
    .lineWidth(0.5)
    .moveTo(350, totalsY)
    .lineTo(550, totalsY)
    .stroke();

  doc
    .fillColor(grayColor)
    .fontSize(10)
    .text('Subtotal', 350, totalsY + 10)
    .fillColor(darkColor)
    .text(formatCurrency(parseFloat(invoice.amount)), 480, totalsY + 10, { width: 60, align: 'right' });

  doc
    .fillColor(grayColor)
    .text('Tax (19%)', 350, totalsY + 30)
    .fillColor(darkColor)
    .text(formatCurrency(parseFloat(invoice.tax)), 480, totalsY + 30, { width: 60, align: 'right' });

  // Total line
  doc
    .strokeColor(accentColor)
    .lineWidth(2)
    .moveTo(350, totalsY + 50)
    .lineTo(550, totalsY + 50)
    .stroke();

  doc
    .fillColor(accentColor)
    .fontSize(12)
    .font('Helvetica-Bold')
    .text('TOTAL', 350, totalsY + 60)
    .text(formatCurrency(parseFloat(invoice.total)), 480, totalsY + 60, { width: 60, align: 'right' });

  // Footer
  const footerY = 700;
  doc
    .strokeColor('#cccccc')
    .lineWidth(0.5)
    .moveTo(50, footerY)
    .lineTo(550, footerY)
    .stroke();

  doc
    .fillColor(grayColor)
    .fontSize(8)
    .font('Helvetica')
    .text('Payment is due within 14 days of the invoice date.', 50, footerY + 15, { align: 'center' })
    .text('Bank: Deutsche Bank | IBAN: DE89 3704 0044 0532 0130 00 | BIC: COBADEFFXXX', 50, footerY + 30, { align: 'center' })
    .text('Thank you for training with Fenriz!', 50, footerY + 50, { align: 'center' });

  doc.end();
};

function formatDate(date: Date): string {
  return new Date(date).toLocaleDateString('de-DE', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('de-DE', {
    style: 'currency',
    currency: 'EUR',
  }).format(amount);
}
