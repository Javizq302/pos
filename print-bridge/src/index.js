const express = require('express');
const cors = require('cors');
const {
  printer: ThermalPrinter,
  types: PrinterTypes,
} = require('node-thermal-printer');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = 9100;

// Printer config — adjust interface per client hardware
const printerConfig = {
  type: PrinterTypes.EPSON,
  interface: process.env.PRINTER_INTERFACE || '/dev/usb/lp0',
  characterSet: 'LATINA',
  removeSpecialCharacters: false,
  lineCharacter: '-',
};

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.post('/print/receipt', async (req, res) => {
  try {
    const { businessName, address, phone, items, subtotal, discount, total, payments, footer, date, currencySymbol } = req.body;
    const currency = currencySymbol || '$';

    const printer = new ThermalPrinter(printerConfig);
    const isConnected = await printer.isPrinterConnected();
    if (!isConnected) {
      return res.status(503).json({ error: 'Impresora no conectada' });
    }

    // Header with client branding
    printer.alignCenter();
    printer.bold(true);
    printer.println(businessName || 'Mi Negocio');
    printer.bold(false);
    if (address) printer.println(address);
    if (phone) printer.println(phone);
    printer.drawLine();

    printer.println(date || new Date().toLocaleString('es-DO'));
    printer.drawLine();

    // Items table
    printer.alignLeft();
    printer.tableCustom([
      { text: 'Producto', align: 'LEFT', width: 0.5 },
      { text: 'Cant', align: 'CENTER', width: 0.15 },
      { text: 'Total', align: 'RIGHT', width: 0.35 },
    ]);

    for (const item of items) {
      printer.tableCustom([
        { text: item.name, align: 'LEFT', width: 0.5 },
        { text: String(item.quantity), align: 'CENTER', width: 0.15 },
        { text: `${currency}${item.subtotal.toFixed(2)}`, align: 'RIGHT', width: 0.35 },
      ]);
    }

    // Totals
    printer.drawLine();
    printer.alignRight();
    printer.println(`Subtotal: ${currency}${subtotal.toFixed(2)}`);
    if (discount > 0) printer.println(`Descuento: -${currency}${discount.toFixed(2)}`);
    printer.bold(true);
    printer.println(`TOTAL: ${currency}${total.toFixed(2)}`);
    printer.bold(false);

    // Payment methods
    printer.drawLine();
    for (const p of payments) {
      printer.println(`${p.method}: ${currency}${p.amount.toFixed(2)}`);
    }

    // Footer with client branding
    printer.drawLine();
    printer.alignCenter();
    printer.println(footer || 'Gracias por su compra');

    printer.cut();
    await printer.execute();

    res.json({ success: true });
  } catch (error) {
    console.error('Print error:', error);
    res.status(500).json({ error: 'Error al imprimir' });
  }
});

app.post('/print/open-drawer', async (_req, res) => {
  try {
    const printer = new ThermalPrinter(printerConfig);
    await printer.openCashDrawer();
    await printer.execute();
    res.json({ success: true });
  } catch (error) {
    console.error('Cash drawer error:', error);
    res.status(500).json({ error: 'Error al abrir gaveta' });
  }
});

app.listen(PORT, () => {
  console.log(`Print bridge running on port ${PORT}`);
});
