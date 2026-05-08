const express = require('express');
const app = express();

// Enable CORS for all routes
app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept');
    next();
});

// SSE endpoint for notifications
app.get('/notifications', (req, res) => {
    res.writeHead(200, {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Cache-Control'
    });

    // Send a notification every 2 seconds
    let count = 1;
    const interval = setInterval(() => {
        if (count <= 10) {
            const notification = {
                id: count,
                message: `Notification #${count}`,
                timestamp: new Date().toISOString(),
                type: 'info'
            };
            res.write(`data: ${JSON.stringify(notification)}\n\n`);
            count++;
        } else {
            clearInterval(interval);
            res.end();
        }
    }, 2000);

    // Clean up on client disconnect
    req.on('close', () => {
        clearInterval(interval);
    });
});

const PORT = 3001;
app.listen(PORT, () => {
    console.log(`Mock notification server running at http://localhost:${PORT}`);
    console.log(`SSE endpoint: http://localhost:${PORT}/notifications`);
});