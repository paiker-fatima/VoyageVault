// server.js
const http = require("http");
const app = require("./index");
const initSocket = require("./socket");

const server = http.createServer(app);
initSocket(server);

// Only ONE place where the server starts
server.listen(process.env.PORT || 5000, () => {
  console.log(`Server running on port ${process.env.PORT || 5000}`);
});
