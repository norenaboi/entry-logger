const entryListEl = document.getElementById('entryList');
const form = document.getElementById('entryForm');
const importBtn = document.getElementById('importBtn');
const exportBtn = document.getElementById('exportBtn');
const exportMainBtn = document.getElementById('exportMainBtn');
const exportSecondBtn = document.getElementById('exportSecondBtn');
const exportThirdBtn = document.getElementById('exportThirdBtn');

let entries = [];

function showNotification(message, type = 'success') {
    const notif = document.createElement('div');
    notif.className = `notification ${type}`;
    notif.textContent = message;
    document.body.appendChild(notif);

    setTimeout(() => notif.classList.add('show'), 100);
    
    setTimeout(() => {
        notif.classList.remove('show');
        setTimeout(() => {
            if (document.body.contains(notif)) {
                document.body.removeChild(notif);
            }
        }, 300);
    }, 3000);
}

async function loadEntries() {
    try {
        const response = await fetch('/api/entries');
        entries = await response.json();
        renderEntries();
    } catch (err) {
        entries = [];
    }
}

function renderEntries() {
    entryListEl.innerHTML = `
        <table>
            <thead>
                <tr>
                    <th>Main</th>
                    <th>Second</th>
                    <th>Third</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>
                ${entries.map((entry, index) => `
                    <tr>
                        <td>${entry.main}</td>
                        <td>${entry.second}</td>
                        <td>${entry.third}</td>
                        <td><button onclick="deleteEntry(${index})">Delete</button></td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
}

form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const main = document.getElementById('main').value.trim();
    const second = document.getElementById('second').value.trim();
    const third = document.getElementById('third').value.trim();
            
    if (main) {
        try {
            await fetch('/api/entries', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ main, second, third })
            });
            console.log(`${main} | ${second} | ${third}`);
            form.reset();
            await loadEntries();
        } catch (err) {
            showNotification('Error adding entry. Check console.', 'error');
        }
    }
});

async function deleteEntry(index) {
    try {
        await fetch(`/api/entries/${index}`, { method: 'DELETE' });
        await loadEntries();
    } catch (err) {
        console.error('Error deleting entry:', err);
        showNotification('Error deleting entry.', 'error');
    }
}

exportBtn.addEventListener('click', async () => {
    try {
        const response = await fetch('/api/export');
        if (!response.ok) {
            throw new Error(`Export failed: ${response.status}`);
        }
        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `logs-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        console.log('[LOG] Exported logs to file');
        showNotification('Export all succeeded');
    } catch (err) {
        showNotification('Export all failed', 'error');
    }
});

exportMainBtn.addEventListener('click', async () => {
    try {
        const response = await fetch('/api/exportMain');
        if (!response.ok) {
            throw new Error(`Export failed: ${response.status}`);
        }
        const data = await response.json();
        console.log('[LOG] Exported main values via Python script');
        showNotification(data.message || 'Export main succeeded');
    } catch (err) {
        showNotification('Export main failed', 'error');
    }
});

exportSecondBtn.addEventListener('click', async () => {
    try {
        const response = await fetch('/api/exportSecond');
        if (!response.ok) {
            throw new Error(`Export failed: ${response.status}`);
        }
        const data = await response.json();
        showNotification(data.message || 'Export second succeeded');
    } catch (err) {
        showNotification('Export second failed', 'error');
    }
});

exportThirdBtn.addEventListener('click', async () => {
    try {
        const response = await fetch('/api/exportThird');
        if (!response.ok) {
            throw new Error(`Export failed: ${response.status}`);
        }
        const data = await response.json();
        showNotification(data.message || 'Export third succeeded');
    } catch (err) {
        showNotification('Export third failed', 'error');
    }
});

importBtn.addEventListener('click', () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = async (event) => {
            try {
                const importedEntries = JSON.parse(event.target.result);
                if (!Array.isArray(importedEntries)) {
                    throw new Error('Invalid JSON: Expected an array of entries.');
                }

                let importedCount = 0;
                let skippedCount = 0; 
                let errorCount = 0;

                const existingMains = new Set(entries.map(entry => entry.main));
                const importedMains = new Set();

                for (const entry of importedEntries) {
                    const main = entry.main.trim();
                    const second = entry.second.trim() || '';
                    const third = entry.third.trim() || '';
                    
                    if (main) {
                        if (existingMains.has(main) || importedMains.has(main)) {
                            skippedCount++;
                            continue; 
                        }

                        importedMains.add(main);

                        try {
                            await fetch('/api/entries', {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ main, second, third })
                            });
                            importedCount++;
                        } catch (err) {
                            console.error('Import entry error:', err);
                            errorCount++;
                        }
                    } else {
                        errorCount++;
                    }
                }

                await loadEntries();

                showNotification(
                    `Import complete!\nAdded: ${importedCount}\nSkipped (duplicates): ${skippedCount}\nErrors (missing main): ${errorCount}`,
                    importedCount > 0 ? 'success' : 'error'
                );
            } catch (parseErr) {
                console.error('JSON parse error:', parseErr);
                showNotification('Import failed: Invalid JSON file.', 'error');
            }
        };

        reader.readAsText(file);
    };
    input.click();
});

loadEntries();