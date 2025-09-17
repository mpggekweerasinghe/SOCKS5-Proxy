// Import standard Node.js modules
const net = require('net');
const os = require('os');

// Configuration
const DEFAULT_PORT = 1080;
const USERNAME = 'proxyuser';
const PASSWORD = 'proxypass';

// Get port from environment variable or use default
const port = process.env.PROXY_PORT || DEFAULT_PORT;

// Create the SOCKS5 server
const server = net.createServer((clientSocket) => {
  console.log(`New connection from ${clientSocket.remoteAddress}:${clientSocket.remotePort}`);
  
  // Step 1: Read SOCKS5 greeting (version and auth methods)
  clientSocket.once('data', (data) => {
    if (data[0] !== 0x05) {
      console.log('Unsupported version');
      clientSocket.end();
      return;
    }

    const numMethods = data[1];
    const methods = data.slice(2, 2 + numMethods);

    if (!methods.includes(0x02)) {
      clientSocket.write(Buffer.from([0x05, 0xFF]));
      clientSocket.end();
      return;
    }

    clientSocket.write(Buffer.from([0x05, 0x02]));

    // Now wait for auth credentials
    clientSocket.once('data', handleAuth);
  });

  // Handle authentication
  function handleAuth(data) {
    if (data[0] !== 0x01) {
      console.log('Unsupported auth version');
      clientSocket.end();
      return;
    }

    const usernameLen = data[1];
    const username = data.slice(2, 2 + usernameLen).toString();
    const passwordLen = data[2 + usernameLen];
    const password = data.slice(3 + usernameLen, 3 + usernameLen + passwordLen).toString();

    if (username !== USERNAME || password !== PASSWORD) {
      clientSocket.write(Buffer.from([0x01, 0x01]));
      console.log(`Auth failed for user: ${username}`);
      clientSocket.end();
      return;
    }

    clientSocket.write(Buffer.from([0x01, 0x00]));

    // Now wait for the connection request
    clientSocket.once('data', handleRequest);
  }

  // ADD THIS: Handle SOCKS5 request
  function handleRequest(data) {
    if (data[0] !== 0x05 || data[1] !== 0x01) {  // SOCKS5 and CONNECT command
      console.log('Unsupported request');
      clientSocket.end();
      return;
    }

    let destAddr;
    let destPort;
    const addrType = data[3];

    if (addrType === 0x01) {  // IPv4
      destAddr = `${data[4]}.${data[5]}.${data[6]}.${data[7]}`;
      destPort = (data[8] << 8) | data[9];
    } else if (addrType === 0x03) {  // Domain name
      const addrLen = data[4];
      destAddr = data.slice(5, 5 + addrLen).toString();
      destPort = (data[5 + addrLen] << 8) | data[6 + addrLen];
    } else {
      console.log('Unsupported address type');
      clientSocket.end();
      return;
    }

    // Log the destination
    console.log(`Connecting to ${destAddr}:${destPort} from ${clientSocket.remoteAddress}`);

    // Connect to the destination
    const destSocket = net.connect(destPort, destAddr, () => {
      // Success response to client (bound address 0.0.0.0:0)
      clientSocket.write(Buffer.from([0x05, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00]));

      // Pipe data between client and destination (tunneling)
      clientSocket.pipe(destSocket);
      destSocket.pipe(clientSocket);
    });

    // Handle destination errors
    destSocket.on('error', (err) => {
      console.log(`Destination error: ${err.message}`);
      clientSocket.write(Buffer.from([0x05, 0x05, 0x00, 0x01, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00]));
      clientSocket.end();
    });

    // Close both on end
    clientSocket.on('end', () => destSocket.end());
    destSocket.on('end', () => clientSocket.end());
  }
}); // End of net.createServer callback

// Start listening
server.listen(port, () => {
  console.log(`SOCKS5 proxy server listening on port ${port}`);
});

// Handle server errors
server.on('error', (err) => {
  console.error(`Server error: ${err.message}`);
});