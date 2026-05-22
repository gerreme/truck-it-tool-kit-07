document.addEventListener("DOMContentLoaded", loadStoredData);

function showPage(pageId) {
    document.querySelectorAll('.page').forEach(page => page.classList.remove('active'));
    document.getElementById(`${pageId}Page`).classList.add('active');
    document.querySelectorAll('.nav-button').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
}

function addNavButton() {
    const newPageName = prompt("Enter the new tab name:");
    if (!newPageName) return;
    createTab(newPageName);
    saveTabs();
}

function createTab(newPageName) {
    const pageId = newPageName.replace(/\s+/g, '');
    
    const navBar = document.querySelector('.nav-bar');
    const newButton = document.createElement('button');
    newButton.className = 'nav-button';
    newButton.innerText = newPageName;
    newButton.onclick = function() { showPage(pageId); };
    navBar.insertBefore(newButton, document.querySelector('.import-button'));
    
    const pagesDiv = document.getElementById('pages');
    const newPage = document.createElement('div');
    newPage.className = 'page';
    newPage.id = `${pageId}Page`;
    newPage.innerHTML = `
        <h1>${newPageName}</h1>
        <label for="inputText${pageId}">Enter details:</label>
        <textarea id="inputText${pageId}" placeholder="Type your notes here..."></textarea>
        <div class="action-buttons">
            <button onclick="postEntry('${pageId}')">Post Entry</button>
            <button onclick="clearAll('${pageId}')">Clear All</button>
        </div>
        <div id="postContainer${pageId}"></div>
    `;
    pagesDiv.appendChild(newPage);
    loadEntries(pageId);
}

function removeNavButton() {
    const buttonLabel = prompt("Enter the label of the button to remove:");
    if (!buttonLabel) return;
    
    const navButtons = document.querySelectorAll('.nav-button');
    for (let btn of navButtons) {
        if (btn.innerText === buttonLabel) {
            btn.remove();
            document.getElementById(buttonLabel.replace(/\s+/g, '') + 'Page').remove();
            saveTabs();
            return;
        }
    }
    alert("Button not found.");
}

function postEntry(page) {
    const input = document.getElementById(`inputText${page}`);
    const text = input.value.trim();

    if (text) {
        const container = document.getElementById(`postContainer${page}`);
        const div = document.createElement('div');
        div.className = 'entry';
        div.innerHTML = `
            <span class="entry-text" contenteditable="true">${text.replace(/\n/g, '<br>')}</span>
            <div class="entry-buttons">
                <button class="copy-button" onclick="copyEntry(this, '${page}')">Copy</button>
                <button class="delete-button" onclick="deleteEntry(this, '${page}')">Delete</button>
            </div>
        `;
        container.prepend(div);
        input.value = '';
        saveEntries(page);
    }
}

function copyEntry(button, page) {
    const entryText = button.closest('.entry').querySelector('.entry-text').innerText;
    const textarea = document.createElement('textarea');
    textarea.value = entryText;
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);
    
    button.innerText = 'Copied!';
    button.style.backgroundColor = '#4bb543';
    setTimeout(() => {
        button.innerText = 'Copy';
        button.style.backgroundColor = '';
    }, 2000);
}

function deleteEntry(button, page) {
    if (confirm('Delete this entry?')) {
        button.closest('.entry').remove();
        saveEntries(page);
    }
}

function clearAll(page) {
    if (confirm('Are you sure you want to delete ALL entries?')) {
        document.getElementById(`postContainer${page}`).innerHTML = '';
        saveEntries(page);
    }
}

function saveTabs() {
    const tabs = [];
    document.querySelectorAll('.nav-button').forEach(btn => {
        if (!['+ Add Tab', '- Remove Tab', '📤 Import', '📥 Export'].includes(btn.innerText)) {
            tabs.push(btn.innerText);
        }
    });
    localStorage.setItem('tabs', JSON.stringify(tabs));
}

function saveEntries(page) {
    const entries = [];
    document.querySelectorAll(`#postContainer${page} .entry .entry-text`).forEach(entry => {
        entries.push({
            text: entry.innerText,
            html: entry.innerHTML
        });
    });
    localStorage.setItem(`entries_${page}`, JSON.stringify(entries));
}

function loadStoredData() {
    const tabs = JSON.parse(localStorage.getItem('tabs')) || [];
    tabs.forEach(tab => createTab(tab));
}

function loadEntries(pageId) {
    const entries = JSON.parse(localStorage.getItem(`entries_${pageId}`)) || [];
    const container = document.getElementById(`postContainer${pageId}`);
    entries.forEach(entry => {
        const div = document.createElement('div');
        div.className = 'entry';
        div.innerHTML = `
            <span class="entry-text" contenteditable="true">${entry.html || entry.text}</span>
            <div class="entry-buttons">
                <button class="copy-button" onclick="copyEntry(this, '${pageId}')">Copy</button>
                <button class="delete-button" onclick="deleteEntry(this, '${pageId}')">Delete</button>
            </div>
        `;
        container.appendChild(div);
    });
}

// NEW IMPORT/EXPORT FUNCTIONS
function exportData() {
    const allData = {
        tabs: JSON.parse(localStorage.getItem('tabs')) || [],
        entries: {}
    };

    // Get all entries from every tab
    allData.tabs.forEach(tab => {
        const pageId = tab.replace(/\s+/g, '');
        allData.entries[pageId] = JSON.parse(localStorage.getItem(`entries_${pageId}`)) || [];
    });

    // Create download link
    const dataStr = JSON.stringify(allData, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+encodeURIComponent(dataStr);
    const exportName = `TruckItToolkit_Backup_${new Date().toISOString().split('T')[0]}.json`;

    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportName);
    linkElement.click();

    alert(`Data exported successfully as ${exportName}`);
}

function importData() {
    if (!confirm('WARNING: This will OVERWRITE all current data. Continue?')) return;

    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';

    input.onchange = e => {
        const file = e.target.files[0];
        const reader = new FileReader();

        reader.onload = event => {
            try {
                const importedData = JSON.parse(event.target.result);
                
                // Validate file structure
                if (!importedData.tabs || !importedData.entries) {
                    throw new Error("Invalid file format - missing required data");
                }

                // Clear existing data
                localStorage.clear();
                
                // Import tabs
                localStorage.setItem('tabs', JSON.stringify(importedData.tabs));
                
                // Import entries
                for (const [pageId, entries] of Object.entries(importedData.entries)) {
                    localStorage.setItem(`entries_${pageId}`, JSON.stringify(entries));
                }

                // Reload UI
                document.getElementById('pages').innerHTML = '';
                document.querySelectorAll('.nav-button').forEach(btn => {
                    if (!['+ Add Tab', '- Remove Tab', '📤 Import', '📥 Export'].includes(btn.innerText)) {
                        btn.remove();
                    }
                });
                loadStoredData();
                
                alert(`Successfully imported ${importedData.tabs.length} tabs with their entries!`);
            } catch (error) {
                alert("Error importing file: " + error.message);
            }
        };

        reader.readAsText(file);
    };

    input.click();
}