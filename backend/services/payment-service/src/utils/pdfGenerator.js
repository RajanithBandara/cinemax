const { jsPDF } = require("jspdf");

const generateInvoicePDF = async (paymentData) => {
    try {
        const doc = new jsPDF();
        
     
        const primaryColor = [13, 110, 253]; // Modern Blue
        const secondaryColor = [33, 37, 41]; // Dark Charcoal
        const lightGray = [248, 249, 250];
        
        doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
        doc.rect(0, 0, 210, 40, "F"); 

        doc.setFont("helvetica", "bold");
        doc.setFontSize(32);
        doc.setTextColor(255, 255, 255);
        doc.text("CinemaX", 20, 25);
        
        doc.setFontSize(10);
        doc.setFont("helvetica", "normal");
        doc.text("PREMIUM MOVIE ENTERTAINMENT", 20, 32);

        doc.setFontSize(22);
        doc.text("INVOICE", 150, 27);

        
        doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
        doc.setFontSize(10);
        
        
        doc.setFont("helvetica", "bold");
        doc.text("FROM:", 150, 55);
        doc.setFont("helvetica", "normal");
        doc.text("CinemaX Online (Pvt) Ltd.", 150, 60);
        doc.text("Colombo 07, Sri Lanka", 150, 65);

       
        doc.setFont("helvetica", "bold");
        doc.text("BILL TO:", 20, 55);
        doc.setFont("helvetica", "normal");
        doc.text(paymentData.customerName || "Valued Customer", 20, 60);
        doc.text("Verified Online Payment", 20, 65);

        
        doc.setFillColor(lightGray[0], lightGray[1], lightGray[2]);
        doc.rect(20, 75, 170, 20, "F");
        
        doc.setFont("helvetica", "bold");
        doc.text("Invoice Number", 25, 83);
        doc.text("Date", 85, 83);
        doc.text("Booking ID", 145, 83);

        doc.setFont("helvetica", "normal");
        doc.text(`INV-${Date.now().toString().slice(-5)}`, 25, 89);
        doc.text(new Date().toLocaleDateString(), 85, 89);
        doc.text(paymentData.bookingId || "N/A", 145, 89);

       
        let startY = 110;
        doc.setFillColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
        doc.rect(20, startY, 170, 10, "F");
        
        doc.setTextColor(255, 255, 255);
        doc.setFont("helvetica", "bold");
        doc.text("DESCRIPTION", 25, startY + 7);
        doc.text("QTY", 120, startY + 7);
        doc.text("PRICE (LKR)", 155, startY + 7);

       
        doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
        doc.setFont("helvetica", "normal");
        doc.text(`Movie Ticket - Booking Ref: ${paymentData.bookingId}`, 25, startY + 20);
        doc.text("01", 122, startY + 20);
        doc.text(parseFloat(paymentData.amount).toFixed(2), 155, startY + 20);

      
        doc.setDrawColor(220, 220, 220);
        doc.line(20, startY + 25, 190, startY + 25);

        
        let totalY = startY + 45;
        doc.setFontSize(12);
        doc.text("Subtotal:", 120, totalY);
        doc.text(parseFloat(paymentData.amount).toFixed(2), 160, totalY);

        doc.setFontSize(14);
        doc.setFont("helvetica", "bold");
        doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
        doc.text("GRAND TOTAL:", 110, totalY + 10);
        doc.text(`LKR ${parseFloat(paymentData.amount).toFixed(2)}`, 155, totalY + 10);

       
        doc.setDrawColor(40, 167, 69); 
        doc.setLineWidth(1);
        doc.setLineDash([1, 1], 0); 
        doc.rect(20, totalY, 40, 15);
        doc.setFontSize(12);
        doc.setTextColor(40, 167, 69);
        doc.text("PAID ONLINE", 24, totalY + 10);
        doc.setLineDash([], 0); 

        
        doc.setFontSize(9);
        doc.setTextColor(150, 150, 150);
        doc.text("Thank you for choosing CinemaX for your movie experience!", 105, 280, { align: "center" });
        doc.text("This is an electronically generated document. No signature required.", 105, 285, { align: "center" });

        
        return doc.output('datauristring').split(',')[1];
    } catch (error) {
        console.error("PDF Generation Error:", error);
        throw error;
    }
};

module.exports = generateInvoicePDF;