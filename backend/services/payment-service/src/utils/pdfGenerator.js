const { jsPDF } = require("jspdf");

const generateInvoicePDF = async (paymentData) => {
    try {
        const doc = new jsPDF();

        // Colors
        const cinemaRed = [220, 38, 38];
        const darkGray = [31, 41, 55];
        const gold = [234, 179, 8];
        const lightBg = [249, 250, 251];
        const white = [255, 255, 255];
        const borderGray = [220, 220, 220];

        // --- HEADER ---
        doc.setFillColor(...darkGray);
        doc.rect(0, 0, 210, 50, "F");



        doc.setFont("helvetica", "bold");
        doc.setFontSize(32);
        doc.setTextColor(...white);
        doc.text("CinemaX", 40, 24);

        doc.setFontSize(9);
        doc.setTextColor(...gold);
        doc.text("PREMIUM ENTERTAINMENT EXPERIENCE", 40, 30);

        doc.setFillColor(...gold);
        doc.rect(150, 10, 50, 15, "F");
        doc.setFontSize(20);
        doc.setTextColor(...darkGray);
        doc.text("INVOICE", 156, 20);

        doc.setDrawColor(...gold);
        doc.setLineWidth(2);
        doc.line(0, 50, 210, 50);

        // --- INVOICE DETAILS ---
        let currentY = 65;
        doc.setDrawColor(...cinemaRed);
        doc.setLineWidth(0.5);
        doc.rect(15, currentY - 5, 85, 35);
        
        doc.setFillColor(...cinemaRed);
        doc.rect(15, currentY - 5, 85, 8, "F");
        doc.setFontSize(11);
        doc.setTextColor(...white);
        doc.text("BILLED TO", 20, currentY);

        doc.setTextColor(...darkGray);
        doc.setFontSize(11);
        doc.text(paymentData.customerName || "Valued Customer", 20, currentY + 10);
        doc.setFontSize(9);
        doc.setTextColor(100, 100, 100);
        doc.text(`Email: ${paymentData.customerEmail || "customer@email.com"}`, 20, currentY + 16);
        doc.text("Payment Method: Online Payment", 20, currentY + 21);
        doc.text(`Customer ID: ${paymentData.customerId || "N/A"}`, 20, currentY + 26);

        doc.setDrawColor(...darkGray);
        doc.rect(110, currentY - 5, 85, 35);
        doc.setFillColor(...darkGray);
        doc.rect(110, currentY - 5, 85, 8, "F");
        doc.setTextColor(...white);
        doc.text("INVOICE DETAILS", 115, currentY);

        doc.setTextColor(...darkGray);
        doc.setFontSize(9);
        const invoiceDate = new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
        doc.text(`Invoice No: INV-${Date.now().toString().slice(-8)}`, 115, currentY + 10);
        doc.text(`Date Issued: ${invoiceDate}`, 115, currentY + 16);
        doc.text(`Booking ID: ${paymentData.bookingId || "N/A"}`, 115, currentY + 21);
        doc.text(`Transaction ID: ${paymentData.transactionId || "N/A"}`, 115, currentY + 26);

        // --- BOOKING DETAILS (FIXED HEIGHT FOR SEATS PADDING) ---
        currentY = 108;
        const bookingDetails = paymentData.bookingDetails || {};

        doc.setFillColor(...lightBg);
        doc.setDrawColor(...borderGray);
        doc.setLineWidth(0.3);
       
        doc.rect(15, currentY, 180, 55, "FD");

        doc.setFillColor(240, 240, 240);
        doc.rect(15, currentY, 180, 10, "F");
        doc.setFont("helvetica", "bold");
        doc.setFontSize(11);
        doc.setTextColor(...darkGray);
        doc.text("BOOKING DETAILS", 20, currentY + 7);

        currentY += 18;
        doc.setFont("helvetica", "normal");
        doc.setFontSize(10);
        doc.text(`Movie: ${bookingDetails.movieName || "N/A"}`, 20, currentY);
        currentY += 8;
        doc.text(`Theater: ${bookingDetails.theaterName || "N/A"} - Hall ${bookingDetails.hallNumber || "N/A"}`, 20, currentY);
        currentY += 8;
        doc.text(`Show Date: ${bookingDetails.showDate || "N/A"}`, 20, currentY);
        doc.text(`Show Time: ${bookingDetails.showTime || "N/A"}`, 110, currentY);
        currentY += 8;
        doc.text(`Screen: ${bookingDetails.screenType || "N/A"}`, 20, currentY);
        doc.text(`Audio: ${bookingDetails.audioSystem || "N/A"}`, 110, currentY);
        currentY += 8;
        const seats = Array.isArray(bookingDetails.seatNumbers) ? bookingDetails.seatNumbers.join(", ") : "N/A";
        // Final line has more space from the border now
        doc.text(`Seats: ${seats}`, 20, currentY);

        // --- DESCRIPTION TABLE ---
        currentY += 18;
        doc.setFillColor(...cinemaRed);
        doc.rect(15, currentY, 180, 12, "F");
        doc.setTextColor(...white);
        doc.setFont("helvetica", "bold");
        doc.text("DESCRIPTION", 20, currentY + 8);
        doc.text("QTY", 125, currentY + 8);
        doc.text("AMOUNT", 165, currentY + 8);

        currentY += 12;
        doc.setDrawColor(...borderGray);
        doc.setLineWidth(0.1);
        doc.setFillColor(255, 255, 255);
        doc.rect(15, currentY, 180, 15);

        doc.setTextColor(...darkGray);
        doc.setFont("helvetica", "normal");
        const seatCount = Array.isArray(bookingDetails.seatNumbers) ? bookingDetails.seatNumbers.length : 1;
        doc.text(`Movie Tickets - ${bookingDetails.movieName || "Movie"}`, 20, currentY + 10);
        doc.text(seatCount.toString(), 128, currentY + 10);
        doc.text(`Rs. ${Number(paymentData.amount).toFixed(2)}`, 160, currentY + 10);

        // --- TOTALS SECTION ---
        currentY += 25;
        doc.setFontSize(10);
        doc.text("Subtotal:", 125, currentY);
        doc.text(`Rs. ${Number(paymentData.amount).toFixed(2)}`, 165, currentY);
        // Service Charge removed completely

        // --- FINAL TOTAL WITH EQUAL SIGN ---
        currentY += 12;
        doc.setDrawColor(...gold);
        doc.setLineWidth(1.5);
        doc.rect(110, currentY - 6, 90, 15);

        doc.setFontSize(12);
        doc.setFont("helvetica", "bold");
        doc.setTextColor(...darkGray);
        // Properly spaced equal sign
        doc.text("TOTAL AMOUNT  =", 115, currentY + 4); 
        
        doc.setTextColor(...cinemaRed);
        doc.text(`Rs. ${Number(paymentData.amount).toFixed(2)}`, 162, currentY + 4);

        // PAID BADGE
        doc.setFillColor(34, 197, 94);
        doc.roundedRect(20, currentY - 6, 45, 15, 3, 3, "F");
        doc.setTextColor(255, 255, 255);
        doc.text("PAID", 33, currentY + 4);

        // --- TERMS & CONDITIONS ---
        let footerY = 240; 
        doc.setDrawColor(...gold);
        doc.setLineWidth(0.8);
        doc.line(15, footerY, 195, footerY);

        footerY += 8;
        doc.setFont("helvetica", "bold");
        doc.setFontSize(10);
        doc.setTextColor(...darkGray);
        doc.text("TERMS & CONDITIONS:", 15, footerY);

        footerY += 6;
        doc.setFont("helvetica", "normal");
        doc.setFontSize(8.5);
        doc.setTextColor(80, 80, 80);
        const terms = [
            "• Please arrive 15 minutes before showtime",
            "• No refunds or exchanges after booking confirmation",
            "• Please bring a valid ID for verification",
            "• Outside food and beverages are not permitted"
        ];
        
        // This loop with 5.5 spacing ensures the last line is visible
        terms.forEach(term => {
            doc.text(term, 15, footerY);
            footerY += 5.5; 
        });

        // --- DARK BOTTOM BAR ---
        const pageHeight = doc.internal.pageSize.height;
        doc.setFillColor(...darkGray);
        doc.rect(0, pageHeight - 25, 210, 25, "F");

        doc.setFont("helvetica", "bold");
        doc.setFontSize(11);
        doc.setTextColor(...gold);
        doc.text("CinemaX Online (Pvt) Ltd.", 105, pageHeight - 15, { align: "center" });

        doc.setFont("helvetica", "normal");
        doc.setFontSize(8.5);
        doc.setTextColor(...white);
        doc.text("123 Cinema Plaza, Film District | +94 11 234 5678 | support@cinemax.lk", 105, pageHeight - 10, { align: "center" });
        

        doc.setFontSize(7.5);
        doc.setTextColor(150, 150, 150);
        doc.text("This is a computer-generated invoice. No signature required.", 105, pageHeight - 5, { align: "center" });

        return doc.output("datauristring").split(",")[1];
        
    } catch (error) {
        console.error("PDF Generation Error:", error);
        throw error;
    }
};

module.exports = generateInvoicePDF;