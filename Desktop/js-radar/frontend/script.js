async function startScan() {
    const url = document.getElementById('urlInput').value;
    if(!url) return alert("Please enter a URL to scan.");

    document.getElementById('loader').style.display = 'block';
    document.getElementById('results').style.display = 'none';
    document.getElementById('stats').innerText = "";
    document.getElementById('scanBtn').disabled = true;

    try {
        const response = await fetch('http://127.0.0.1:5000/api/scan', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ url: url })
        });
        
        const data = await response.json();
        
        if(data.error) {
            alert("Error: " + data.error);
        } else {
            displayResults(data);
        }
    } catch (err) {
        alert("Failed to connect. Is backend running?");
    } finally {
        document.getElementById('loader').style.display = 'none';
        document.getElementById('scanBtn').disabled = false;
    }
}

function displayResults(data) {
    if(data.message) {
        document.getElementById('stats').innerText = data.message;
        return;
    }

    document.getElementById('results').style.display = 'block';
    document.getElementById('stats').innerText = `✅ Scanned ${data.total_files} JS Files.`;
    
    // Secrets
    const secretList = document.getElementById('secretList');
    const secretCount = document.getElementById('secretCount');
    secretList.innerHTML = '';
    secretCount.innerText = data.secrets.length;
    
    data.secrets.forEach(sec => {
        const li = document.createElement('li');
        li.innerHTML = `<strong>[${sec.type}]</strong> ${sec.value} 
        <span onclick="copyText('${sec.value}')" style="cursor:pointer; float:right; color:#58a6ff;" title="Copy">📋</span>
        <br><small>File: ${sec.file}</small>`;
        secretList.appendChild(li);
    });

    // Endpoints
    const endpointList = document.getElementById('endpointList');
    const endpointCount = document.getElementById('endpointCount');
    endpointList.innerHTML = '';
    endpointCount.innerText = data.endpoints.length;

    data.endpoints.forEach(ep => {
        const li = document.createElement('li');
        li.className = 'endpoint-item';
        li.innerHTML = `${ep.endpoint} 
        <span onclick="copyText('${ep.endpoint}')" style="cursor:pointer; float:right; color:#58a6ff;" title="Copy">📋</span>
        <br><small>File: ${ep.file}</small>`;
        endpointList.appendChild(li);
    });
}

function copyText(text) {
    navigator.clipboard.writeText(text).then(() => {
        alert("Copied: " + text);
    });
}