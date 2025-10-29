import { WebSocketServer } from "ws";
import fs, { watchFile } from "fs";
import { getLogFilePath, readLastNLines } from "../logFileHandler.js";


export const createWebSocketServer = async (httpServer) => {
    const websocketServer = new WebSocketServer({noServer: true});

    httpServer.on('upgrade', (request, socket, head) => {
        
        if(request.url === '/log') {
            websocketServer.handleUpgrade(request, socket, head, (client) => {
                websocketServer.emit('connection', client, request);
                
            })
        } else{
            socket.reject(); //handle only requests with path '/log'
        }
    })


    // intialize a watcher to watch log file 
    let logFilePath = getLogFilePath(); 
    let watcher;
    let lastKnownFileSize = await fs.promises.stat(logFilePath).then(stats => stats.size);
 

    const startWatcher = () => {

        if(watcher) {
            watcher.close();
        }

        if(!fs.existsSync(logFilePath)) {
            console.log('File which u are wayching does not exist');
            return;
        }

        watcher = fs.watch(logFilePath, (event) => {
            if(event === 'change') {

                fs.stat(logFilePath, (error, stats)=> {
                    if(error) {
                        console.log('Error in getting file stats:', error);
                        return;
                    }

                    const currentFileSize = stats.size;
                    if(currentFileSize > lastKnownFileSize) {
                        // read the diff bytes from file
                        const stream = fs.createReadStream(logFilePath, { start: lastKnownFileSize, end: currentFileSize} );
                        stream.on('data', (chunk)=> {
                            // send to all clients that are connected:
                            const payload = chunk.toString('utf-8');

                            websocketServer.broadcast(payload);

                        })


                    }

                    else if(currentFileSize  < lastKnownFileSize) {
                        console.log('File has been truncated');
                        // see how to handle this case
                    }

                    lastKnownFileSize = currentFileSize; // read till current file size

                })

            }

            else if( event == 'rename') {
                // handle this
                // restart watcher is file is renamed
               
                const waitForSomeTime = () => {
                    if(fs.existsSync(logFilePath)) {
                        lastKnownFileSize = 0;
                        startWatcher();
                        

                    } else{
                        setTimeout(waitForSomeTime, 100);
                    }
                }
                waitForSomeTime();
                return;
            }

        })


    }

    

    websocketServer.broadcast = (message) => {
        websocketServer.clients.forEach(client => {
            if(client.readyState === 1) {
                client.send(message);
            }
        })

    }
    
    // when clients gets connected we need to readLastN lines from the log file
    websocketServer.on('connection', async (client) => {
        try{

            const payload = await readLastNLines(10);
            console.log(payload);
            client.send(payload);

        }catch(error) {
            console.log('Error in reading N lines: ', error);

        }

        client.on('close', () => {
            console.log('client disconnected');
        })

        client.on('error', () => {
            console.log('error ocurred:', error);
        })


    });

    startWatcher();

    return websocketServer;

}
