document.addEventListener("DOMContentLoaded", () => {
    
    const dropZone = document.getElementById('drop-zone');
    const aiResults = document.getElementById('ai-results');
    const resultList = document.getElementById('result-list');
    
    let currentScannedMeals = 0;
    
    // Connect AI file upload trigger to Backend Python API
    dropZone.addEventListener('click', () => {
        dropZone.innerHTML = `<p style="color: var(--accent-green);">Uploading image to AI Vision Model...</p>`;
        
        fetch('/api/scan_food', {method: 'POST'})
            .then(res => res.json())
            .then(data => {
                dropZone.style.display = 'none';
                aiResults.style.display = 'block';
                document.querySelector('.detecting').innerHTML = "<b>Backend Vision Analysis Complete ✓</b>";
                
                resultList.innerHTML = ''; // reset
                currentScannedMeals = data.total_meals;
                
                data.findings.forEach((f, idx) => {
                    setTimeout(() => {
                        const li = document.createElement('li');
                        li.innerHTML = `<span>${f.item}</span> <span><strong>${f.qty_kg} kg</strong> <small style="color:var(--text-muted)">(Conf: ${f.confidence})</small></span>`;
                        resultList.appendChild(li);
                    }, idx * 400); // Stagger element appearance
                });
            });
    });

    const alertBtn = document.querySelector('.alert-network');
    
    // Connect dispatch button to permanent backend state update API
    alertBtn.addEventListener('click', () => {
        alertBtn.innerHTML = "Dispatching Route to Nearest Volunteer... 🔄";
        alertBtn.style.pointerEvents = "none";
        
        fetch('/api/dispatch_volunteer', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({meals: currentScannedMeals})
        })
        .then(res => res.json())
        .then(data => {
            alertBtn.style.background = "var(--accent-blue)";
            alertBtn.innerHTML = data.message;
            
            // Update Dashboard UI with real new database state dynamically!
            const countUp = (elementId, targetValue, prefix='', suffix='') => {
                const el = document.getElementById(elementId);
                el.innerText = `${prefix}${targetValue.toLocaleString()}${suffix}`;
                el.style.color = "var(--accent-green)";
                setTimeout(() => { el.style.color = ""; }, 1000); // flash green
            }
            
            countUp('stat-meals', data.new_state.meals_saved);
            countUp('stat-meals-sub', data.new_state.meals_saved);
            countUp('stat-co2', data.new_state.co2_reduced, '', ' kg');
            countUp('stat-tax', data.new_state.tax_deduction, '$');
        });
    });
});

window.triggerScan = function() {
    const dropZone = document.getElementById('drop-zone');
    const aiResults = document.getElementById('ai-results');
    const resultList = document.getElementById('result-list');
    
    const alertBtn = document.querySelector('.alert-network');
    alertBtn.innerHTML = "Alert Volunteer Fleet 🚗";
    alertBtn.style.background = "var(--gradient-primary)";
    alertBtn.style.pointerEvents = "auto";
    
    aiResults.style.display = 'none';
    dropZone.style.display = 'flex';
    dropZone.innerHTML = `<div class="scanner-laser"></div><p>Drag photo or click to upload</p>`;
    resultList.innerHTML = '';
    
    dropZone.click();
}
