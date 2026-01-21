const PDFDocument = require('pdfkit');
const QRCode = require('qrcode');

const generateCinemaTicket = async (data) => {
    return new Promise(async (resolve, reject) => {
        try {
            // ටිකට් පතේ ප්‍රමාණය සැකසීම
            const doc = new PDFDocument({ size: [500, 200], margin: 0 });
            let buffers = [];

            doc.on('data', buffers.push.bind(buffers));
            doc.on('end', () => {
                let pdfData = Buffer.concat(buffers);
                resolve(pdfData.toString('base64'));
            });

            // --- Background & Branding ---
            doc.rect(0, 0, 500, 200).fill('#121212'); 
            doc.rect(0, 0, 15, 200).fill('#E50914'); // වම් පස රතු තීරුව
            
            doc.fillColor('#E50914').fontSize(10).font('Helvetica-Bold').text("CINEMAX PREMIUM", 40, 20);
            
            const movieTitle = data.movieName ? data.movieName.toUpperCase() : "MOVIE";
            doc.fillColor('#FFFFFF').fontSize(22).font('Helvetica-Bold').text(movieTitle, 40, 35);
            
            // --- Details ---
            doc.fontSize(9).font('Helvetica').fillColor('#AAAAAA');
            doc.text(`BOOKING REF: ${data.bookingId || 'N/A'}`, 40, 65);
            doc.text(`TICKET ID: ${data.ticketId || 'N/A'}`, 40, 78);
            doc.text(`THEATER: ${data.theaterName || 'CinemaX'}`, 40, 91);
            
            doc.fillColor('#FFFFFF').fontSize(11).font('Helvetica-Bold').text(`${data.showDate}  |  ${data.showTime}`, 40, 110);

            // --- Seat Box (නිවැරදි කරන ලද කොටස) ---
            doc.fillColor('#AAAAAA').fontSize(8).font('Helvetica').text("SEAT NUMBER(S)", 40, 135);
            
            // රතු කොටුවේ ප්‍රමාණය වැඩි කර ඇත (පින්තූරයේ පරිදි)
            doc.rect(40, 145, 145, 45).fill('#E50914'); 
            
            // අසුන් අංක Array එකක් නම් String එකක් බවට පත් කිරීම
            const seatDisplay = Array.isArray(data.seats) ? data.seats.join(', ') : String(data.seats || '');

            // අකුරු කොටුව ඇතුළත මැදි වන ලෙස සහ පේළි කැඩෙන ලෙස (Line Wrap) සැකසීම
            doc.fillColor('#FFFFFF')
               .fontSize(13)
               .font('Helvetica-Bold')
               .text(seatDisplay, 45, 152, { 
                   width: 135, 
                   align: 'center',
                   lineGap: 2 
               });

            // --- QR Code Section (Right Side) ---
            doc.rect(340, 0, 160, 200).fill('#FFFFFF'); 
            doc.moveTo(340, 0).lineTo(340, 200).dash(5, { space: 5 }).stroke('#444444');

            try {
                // සැබෑ QR Code එක ජෙනරේට් කිරීම
                const qrDataURL = await QRCode.toDataURL(data.bookingId || "NO_DATA");
                doc.image(qrDataURL, 365, 25, { width: 110 }); 
            } catch (err) {
                console.error("QR Generation Error:", err);
            }

            doc.fillColor('#000000').fontSize(7).font('Helvetica').text(data.ticketId || '', 340, 145, { width: 160, align: 'center' });
            doc.fontSize(10).font('Helvetica-Bold').text("ADMIT ONE", 340, 165, { width: 160, align: 'center' });

            doc.end();
        } catch (err) {
            console.error("Ticket Generation Error:", err);
            reject(err);
        }
    });
};

module.exports = generateCinemaTicket;