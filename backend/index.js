require('dotenv').config();
const server = require('./src/server'); 

const PORT = process.env.PORT || 3003; // Default port 3003 for this microservice

server.listen(PORT, () => {
  console.log(`Hall Management Service running on port ${PORT}`); // Log server start
});