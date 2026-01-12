const PDFDocument = require('pdfkit');
const QRCode = require('qrcode'); // QR Code ලයිබ්‍රරිය import කරන්න

const generateCinemaTicket = async (data) => {
    return new Promise(async (resolve, reject) => {
        const doc = new PDFDocument({ size: [500, 200], margin: 0 });
        let buffers = [];

        doc.on('data', buffers.push.bind(buffers));
        doc.on('end', () => {
            let pdfData = Buffer.concat(buffers);
            resolve(pdfData.toString('base64'));
        });

        // --- Background & Branding ---
        doc.rect(0, 0, 500, 200).fill('#121212'); 
        doc.rect(0, 0, 15, 200).fill('#E50914');
        doc.fillColor('#E50914').fontSize(10).font('Helvetica-Bold').text("CINEMAX PREMIUM", 40, 20);
        doc.fillColor('#FFFFFF').fontSize(22).font('Helvetica-Bold').text(data.movieName.toUpperCase(), 40, 35);
        
        // --- Details ---
        doc.fontSize(9).font('Helvetica').fillColor('#AAAAAA');
        doc.text(`BOOKING REF: ${data.bookingId}`, 40, 65);
        doc.text(`TICKET ID: ${data.ticketId}`, 40, 78);
        doc.text(`THEATER: ${data.theaterName}`, 40, 91);
        doc.fillColor('#FFFFFF').fontSize(11).font('Helvetica-Bold').text(`${data.showDate}  |  ${data.showTime}`, 40, 110);

        // --- Seat Box ---
        doc.fillColor('#AAAAAA').fontSize(8).font('Helvetica').text("SEAT NUMBER(S)", 40, 130);
        doc.rect(40, 140, 140, 35).fill('#E50914'); 
        doc.fillColor('#FFFFFF').fontSize(14).font('Helvetica-Bold').text(String(data.seats), 45, 152, { width: 130, align: 'center' });

        // --- QR Code Section (Right Side) ---
        doc.rect(340, 0, 160, 200).fill('#FFFFFF'); 
        doc.moveTo(340, 0).lineTo(340, 200).dash(5, { space: 5 }).stroke('#444444');

        try {
            // සැබෑ QR Code එක ජෙනරේට් කිරීම (Booking ID එක ඇතුළත් කර)
            const qrDataURL = await QRCode.toDataURL(data.bookingId);
            doc.image(qrDataURL, 365, 30, { width: 110 }); // QR Code එක ටිකට් එකේ ඇඳීම
        } catch (err) {
            console.error("QR Generation Error:", err);
        }

        doc.fillColor('#000000').fontSize(7).font('Helvetica').text(data.ticketId, 340, 145, { width: 160, align: 'center' });
        doc.fontSize(10).font('Helvetica-Bold').text("ADMIT ONE", 340, 165, { width: 160, align: 'center' });

        doc.end();
    });
};

module.exports = generateCinemaTicket;