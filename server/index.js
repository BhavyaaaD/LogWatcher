import express from 'express'
import http from 'http'
import { appendLogMessages } from './logFileHandler.js'
import { createWebSocketServer } from './websocketServer/websocketServerHandler.js';

// setInterval(() => {
//     const msg = `Hello there: ${Math.random()}`
//     appendLogMessages(msg);

// }, 5000);

const PORT = 3000;

const app = express();
app.use('/log', express.static('/Users/bhavyadawra/browserstack/client'));

const httpServer = http.createServer(app);

// create a web socket to send real time update to client
await createWebSocketServer(httpServer);



httpServer.listen(PORT, () => {
    console.log(`Server is listening to port: ${PORT}`);
})

