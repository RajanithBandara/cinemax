const generateInvoicePDF = require('../utils/pdfGenerator');

exports.downloadInvoice = async (req, res) => {
    try {
        const { bookingId, amount, customerName } = req.query;

        const pdfBase64 = await generateInvoicePDF({
            bookingId: bookingId || "BK-UNKNOWN",
            amount: amount || "0.00",
            customerName: customerName || "Customer"
        });

        const pdfBuffer = Buffer.from(pdfBase64, 'base64');

        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename=CinemaX_Invoice_${bookingId}.pdf`);
        res.send(pdfBuffer);
    } catch (error) {
        console.error("Invoice Download Error:", error);
        res.status(500).json({ success: false, message: "Error generating Invoice PDF" });
    }
};