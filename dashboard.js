const BUGS_API_URL = 'http://localhost:5000/api/bugs';
const token = localStorage.getItem('token');
const user = JSON.parse(localStorage.getItem('user'));

const bugListDiv = document.getElementById('bug-list');
const bugReportForm = document.getElementById('bug-report-form');
const formErrorDiv = document.getElementById('form-error');

// Authenticate
if (!token || !user) {
    window.location.href = 'index.html';
}

// Display user info and handle logout
document.getElementById('user-info').textContent = `Welcome, ${user.username} (${user.role})`;
document.getElementById('logout-btn').addEventListener('click', () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = 'index.html';
});

// Fetch and display bugs
const fetchBugs = async () => {
    const status = document.getElementById('filter-status').value;
    const severity = document.getElementById('filter-severity').value;
    const search = document.getElementById('search-title').value;

    let url = `${BUGS_API_URL}?`;
    if(status) url += `status=${status}&`;
    if(severity) url += `severity=${severity}&`;
    if(search) url += `search=${search}&`;

    try {
        const res = await fetch(url, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json();
        if (data.success) {
            displayBugs(data.data);
        } else {
            bugListDiv.innerHTML = `<p class="error">${data.msg}</p>`;
        }
    } catch (error) {
        bugListDiv.innerHTML = `<p class="error">Error fetching bugs.</p>`;
    }
};

// Display bugs in the DOM
const displayBugs = (bugs) => {
    bugListDiv.innerHTML = '';
    if (bugs.length === 0) {
        bugListDiv.innerHTML = '<p>No bugs found.</p>';
        return;
    }
    bugs.forEach(bug => {
        const bugCard = document.createElement('div');
        // Add class for status-based border color, replacing spaces
        bugCard.className = `bug-card status-${bug.status.replace(/\s+/g, '-')}`;

        // Admin can see who reported. Reporter doesn't need to.
        const reporterInfo = user.role === 'Admin' ? `<span>Reported By: ${bug.reportedBy.username}</span>` : '';

        bugCard.innerHTML = `
            <h3>${bug.title}</h3>
            <p>${bug.description}</p>
            <div class="bug-meta">
                <span>Severity: ${bug.severity}</span>
                <span>Status: ${bug.status}</span>
                ${reporterInfo}
            </div>
            <div class="bug-actions">
                <select class="status-updater" data-id="${bug._id}">
                    <option value="Open" ${bug.status === 'Open' ? 'selected' : ''}>Open</option>
                    <option value="In Progress" ${bug.status === 'In Progress' ? 'selected' : ''}>In Progress</option>
                    <option value="Closed" ${bug.status === 'Closed' ? 'selected' : ''}>Closed</option>
                </select>
            </div>
        `;
        bugListDiv.appendChild(bugCard);
    });
};

// Handle bug reporting form submission
bugReportForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    formErrorDiv.textContent = '';
    
    const title = document.getElementById('bug-title').value;
    const description = document.getElementById('bug-description').value;
    const severity = document.getElementById('bug-severity').value;

    try {
        const res = await fetch(BUGS_API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ title, description, severity })
        });
        const data = await res.json();
        if (data.success) {
            bugReportForm.reset();
            fetchBugs(); // Refresh the list
        } else {
            formErrorDiv.textContent = data.msg;
        }
    } catch (error) {
        formErrorDiv.textContent = 'An error occurred.';
    }
});

// Event listener for updating bug status
bugListDiv.addEventListener('change', async (e) => {
    if (e.target.classList.contains('status-updater')) {
        const bugId = e.target.dataset.id;
        const newStatus = e.target.value;
        try {
            const res = await fetch(`${BUGS_API_URL}/${bugId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ status: newStatus })
            });
            const data = await res.json();
            if (data.success) {
                fetchBugs(); // Refresh list to show updated status
            } else {
                alert(`Error updating status: ${data.msg}`);
            }
        } catch (error) {
            alert('An error occurred while updating status.');
        }
    }
});


// Add event listeners to filter/search inputs
document.getElementById('filter-status').addEventListener('change', fetchBugs);
document.getElementById('filter-severity').addEventListener('change', fetchBugs);
document.getElementById('search-title').addEventListener('input', fetchBugs);


// Initial fetch of bugs on page load
fetchBugs();
