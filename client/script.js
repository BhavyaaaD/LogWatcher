const chat = document.getElementById("console");

const protocol = window.location.protocol === 'https:' ? 'wss' : 'ws';
const hostname = window.location.hostname;

const wsUrl = `${protocol}://${hostname}/log`;
console.log(wsUrl);
const websocket = new WebSocket('ws://localhost:3000/log');


const appendLogMessage = (message) => {
    const p = document.createElement('p');
    p.textContent = message;
    chat.appendChild(p);
}

websocket.addEventListener("message", (event) => {
    const lines = event.data.split('\n');
    console.log('lines:', lines);
    lines.forEach(line => {
        appendLogMessage(line);
        
    });

});

websocket.addEventListener("open", () => {
    console.log('client connected');
    appendLogMessage('Client Connected');

})

websocket.addEventListener("close", () => {
    appendLogMessage('Socket Disconnected');
})

// websocket.addEventListener("error", () => {
//     appendLogMessage('Error occured:' + JSON.stringify(error));
// })

