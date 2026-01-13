// seed.js
const http = require('http');

const showData = JSON.stringify({
  movieId: "mv_001",
  movieTitle: "Leo - The Movie",
  showDate: new Date().toISOString(), // අද දිනය
  showTime: "10:30 AM",
  screenNumber: 1,
  format: "2D",
  language: "Tamil",
  pricing: {
    standard: 1000,
    premium: 1500,
    vip: 2500
  },
  seatLayout: {
    totalRows: 5,     // පේළි 5ක් (A, B, C, D, E)
    totalColumns: 10  // එක පේළියක සීට් 10ක්
  }
});

const options = {
  hostname: 'localhost',
  port: 3000,
  path: '/api/shows',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': showData.length
  }
};

console.log("Creating a new show...");

const req = http.request(options, (res) => {
  let data = '';

  res.on('data', (chunk) => {
    data += chunk;
  });

  res.on('end', () => {
    if (res.statusCode === 201) {
      const response = JSON.parse(data);
      console.log("\n✅ Success! Show created.");
      console.log("Show ID:", response.data._id);
      console.log("-----------------------------------------------");
      console.log("Frontend URL එකට මේ ID එක දාන්න:");
      console.log(`http://localhost:3000/booking/${response.data._id}`);
      console.log("-----------------------------------------------");
    } else {
      console.log("\n❌ Error:", data);
    }
  });
});

req.on('error', (error) => {
  console.error("Error:", error);
});

req.write(showData);
req.end();