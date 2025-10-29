import  fs from 'fs'

const logFilePath = '/Users/bhavyadawra/browserstack/app.log';
const MAX_LOG_SIZE = 1e4;

export const rotateFile = async () => {
    const fileSize = (await fs.promises.stat(logFilePath)).size;

    if(fileSize >= MAX_LOG_SIZE) {
        // archive the file
        const backUpFilePath = `/Users/bhavyadawra/browserstack/app_${Date.now()}.log`;
        await fs.promises.rename(logFilePath, backUpFilePath);
        await fs.promises.writeFile(logFilePath, '');

    }

}

export const appendLogMessages = async (message)  => {
    if(fs.existsSync(logFilePath)) {
        await rotateFile();
    }

    const logMessage = `[${Date.now()}]: ${message}\n`;
    await fs.promises.appendFile(logFilePath, logMessage);
    
}

export const getLogFilePath = () => {
    return logFilePath;
}

// reads last N lines from the file (can be of gbs => cannot be loaded into the memory )
export const readLastNLines = async ( N = 10 ) => {
    // start from the back of the file and read lastN lines 
    let fileSize;
    try {
        fileSize = (await fs.promises.stat(logFilePath)).size;

    } catch(error) {
        console.error('Error in reading file size:', error);
        return '';

    }
    

    let fileHandler;
    let currentPosition = fileSize;
    let buffer = Buffer.alloc(1024) // 1KB
    let data = '';
    let totalLines = 0;
    try {
        fileHandler = await fs.promises.open(logFilePath, 'r');
        while(currentPosition > 0 && totalLines <= N) {
            const bytesToRead = Math.min(buffer.length, currentPosition);
    

            await fileHandler.read(buffer, 0, bytesToRead, currentPosition - bytesToRead);
            const chunk = buffer.toString('utf-8', 0, bytesToRead);

            totalLines += (chunk.match(/\n/g) || []).length;
            data = chunk + data;

            currentPosition -= bytesToRead;

        }


        if(data.endsWith('\n')) {
            return data.split('\n').slice(-(N + 1)).join('\n');
        }

        return data.split('\n').slice(-(N)).join('\n');

    } catch(error) {
        console.log('Error in reading N lines from the file:', error);

    } finally {
        if(fileHandler) {
            await fileHandler.close();
        }
    }


}

