// Load HTTP module
import http from "node:http";

const hostname = "127.0.0.1";
const port = 8000;

// Create HTTP server
const server = http.createServer((req, res) => {
  // Set the response HTTP header with HTTP status and Content-Type.
  res.writeHead(200, { "Content-Type": "text/plain" });
  // Send the response body "Hello World".
  res.end("Hello World");
});

// Prints a log once the server starts listening.
server.listen(port, hostname, () => {
  console.log(`Server running at http://${hostname}:${port}`);
});
