const express = require('express');
const fs = require('fs');
const path = require('path');
const app = express();
const PORT = 3001;
const LOG_FILE = path.join(__dirname, './logs/entries.json');

app.use(express.static(__dirname)); 
app.use(express.json());

if (!fs.existsSync(LOG_FILE)) {
    fs.writeFileSync(LOG_FILE, JSON.stringify({ entries: [] }, null, 2));
}

app.get('/api/entries', (req, res) => {
    try {
        const data = fs.readFileSync(LOG_FILE, 'utf8');
        const logs = JSON.parse(data);
        res.json(logs.entries || []);
    } catch (err) {
        console.error('[ERROR] Error reading logs:', err);
        res.json([]);
    }
});

app.post('/api/entries', (req, res) => {
    try {
        const data = fs.readFileSync(LOG_FILE, 'utf8');
        const logs = JSON.parse(data);
        logs.entries.push(req.body); 
        fs.writeFileSync(LOG_FILE, JSON.stringify(logs, null, 2));
        console.log(`[LOG] Added entry: ${req.body.main} | ${req.body.second} | ${req.body.third}`);
        res.json({ success: true });
    } catch (err) {
        console.error('[ERROR] Error saving entry:', err);
        res.status(500).json({ error: 'Save failed' });
    }
});

app.delete('/api/entries/:index', (req, res) => {
    try {
        const index = parseInt(req.params.index);
        const data = fs.readFileSync(LOG_FILE, 'utf8');
        const logs = JSON.parse(data);
        if (logs.entries[index]) {
            logs.entries.splice(index, 1);
            fs.writeFileSync(LOG_FILE, JSON.stringify(logs, null, 2));
            console.log(`[LOG] Deleted entry at index ${index}`);
        }
        res.json({ success: true });
    } catch (err) {
        console.error('[ERROR] Error deleting entry:', err);
        res.status(500).json({ error: 'Delete failed' });
    }
});

app.get('/api/export', (req, res) => {
    try {
        const data = fs.readFileSync(LOG_FILE, 'utf8');
        const logs = JSON.parse(data);
        const jsonContent = JSON.stringify(logs.entries, null, 2);
        res.set({
            'Content-Type': 'application/json',
            'Content-Disposition': `attachment; filename="logs-${new Date().toISOString().split('T')[0]}.json"`
        });
        res.send(jsonContent);
    } catch (err) {
        console.error('[ERROR] Export failed:', err);
        res.status(500).send('Export all failed');
    }
});

app.get('/api/exportMain', (req, res) => {
    try {
        const { execSync } = require('child_process');
        const pythonScript = path.join(__dirname, './src/exportMain.py');
        const output = execSync(`python ${pythonScript}`, { encoding: 'utf8' });
        console.log('[LOG] Exported main values to ./logs/logs_main.json');
        res.json({ success: true, message: 'Export main succeeded' });
    } catch (error) {
        console.error('[ERROR] Error running Python script:', error.message);
        res.status(500).json({ error: 'Export main failed' });
    }
});

app.get('/api/exportSecond', (req, res) => {
    try {
        const { execSync } = require('child_process');
        const pythonScript = path.join(__dirname, './src/exportSecond.py');
        const output = execSync(`python ${pythonScript}`, { encoding: 'utf8' });
        console.log('[LOG] Exported second values to ./logs/logs_second.json');
        res.json({ success: true, message: 'Export second succeeded' });
    } catch (error) {
        console.error('[ERROR] Error running Python script:', error.message);
        res.status(500).json({ error: 'Export second failed' });
    }
});

app.get('/api/exportThird', (req, res) => {
    try {
        const { execSync } = require('child_process');
        const pythonScript = path.join(__dirname, './src/exportThird.py');
        const output = execSync(`python ${pythonScript}`, { encoding: 'utf8' });
        console.log('[LOG] Exported third values to ./logs/logs_third.json');
        res.json({ success: true, message: 'Export third succeeded' });
    } catch (error) {
        console.error('[ERROR] Error running Python script:', error.message);
        res.status(500).json({ error: 'Export third failed' });
    }
});

app.post('/api/import', (req, res) => {
    res.json({ message: 'Use the Import button in the app for file uploads.' });
});

app.listen(PORT, () => {
    console.log(`[SERVER] Running at http://localhost:${PORT}`);
});