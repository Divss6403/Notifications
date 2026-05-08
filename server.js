const express = require('express');
const path = require('path');
const app = express();


app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept');
    next();
});


app.get('/api/notifications', async (req, res) => {
    try {
        const response = await fetch('http://20.244.56.144/evaluation-service/notifications', {
            headers: {
                // Add authentication headers here if needed
                // 'Authorization': 'Bearer YOUR_TOKEN',
                // 'X-API-Key': 'YOUR_API_KEY'
            }
        });

        if (!response.ok) {
            console.error(`API responded with status: ${response.status}`);
            res.status(response.status).json({ error: `API error: ${response.status}` });
            return;
        }


        res.writeHead(200, {
            'Content-Type': 'text/event-stream',
            'Cache-Control': 'no-cache',
            'Connection': 'keep-alive',
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Headers': 'Cache-Control'
        });

        const reader = response.body.getReader();
        const decoder = new TextDecoder();

     
        req.on('close', () => {
            reader.cancel();
        });

        try {
            while (true) {
                const { done, value } = await reader.read();
                if (done) break;

                const chunk = decoder.decode(value, { stream: true });
                res.write(chunk);
            }
            res.end();
        } catch (streamError) {
            console.error('Stream error:', streamError);
            res.end();
        }

    } catch (error) {
        console.error('Proxy error:', error);
        res.status(500).json({ error: 'Failed to fetch notifications', details: error.message });
    }
});

app.use(express.static(path.join(__dirname, 'frontend')));

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'frontend', 'index.html'));
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
