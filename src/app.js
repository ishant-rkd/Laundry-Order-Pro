// Frontend Prices for estimation
const PRICES = {
    Shirt: 20,
    Pants: 30,
    Saree: 50
};

// Global State
let currentSection = 'dashboard';

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    showSection('dashboard');
    addGarmentRow(); // Start with one row
    
    // Add form listener
    const form = document.getElementById('create-order-form');
    if (form) {
        form.addEventListener('submit', handleCreateOrder);
    }
});

// Navigation
window.showSection = (sectionId) => {
    // Update menu UI
    document.querySelectorAll('nav button').forEach(btn => btn.classList.remove('active'));
    document.getElementById(`nav-${sectionId}`)?.classList.add('active');

    // Update Section Visibility
    document.querySelectorAll('section').forEach(sec => sec.classList.remove('active'));
    document.getElementById(`section-${sectionId}`)?.classList.add('active');
    
    currentSection = sectionId;

    // Trigger data fetch based on section
    if (sectionId === 'dashboard') fetchDashboard();
    if (sectionId === 'orders') fetchOrders();
};

// --- Dashboard Logic ---
async function fetchDashboard() {
    try {
        const response = await fetch('/api/dashboard');
        const data = await response.json();

        document.getElementById('stat-total-orders').textContent = data.totalOrders;
        document.getElementById('stat-total-revenue').textContent = `$${data.totalRevenue}`;

        const countsContainer = document.getElementById('status-counts');
        countsContainer.innerHTML = '';

        Object.entries(data.ordersPerStatus).forEach(([status, count]) => {
            const card = document.createElement('div');
            card.className = 'status-card';
            card.innerHTML = `
                <div class="stat-label">${status}</div>
                <strong>${count}</strong>
            `;
            countsContainer.appendChild(card);
        });
    } catch (err) {
        console.error('Dashboard Fetch Error:', err);
    }
}

// --- Create Order Logic ---
window.addGarmentRow = () => {
    const list = document.getElementById('garments-list');
    const row = document.createElement('div');
    row.className = 'garment-row';
    
    row.innerHTML = `
        <div class="form-group">
            <label>Garment Type</label>
            <select class="garment-type" onchange="updateEstimatedTotal()">
                <option value="Shirt">Shirt ($20)</option>
                <option value="Pants">Pants ($30)</option>
                <option value="Saree">Saree ($50)</option>
            </select>
        </div>
        <div class="form-group">
            <label>Qty</label>
            <input type="number" class="garment-qty" min="1" value="1" oninput="updateEstimatedTotal()">
        </div>
        <button type="button" class="btn-remove" onclick="removeGarmentRow(this)">X</button>
    `;
    list.appendChild(row);
    updateEstimatedTotal();
};

window.removeGarmentRow = (btn) => {
    btn.parentElement.remove();
    updateEstimatedTotal();
};

window.updateEstimatedTotal = () => {
    let total = 0;
    const rows = document.querySelectorAll('.garment-row');
    rows.forEach(row => {
        const type = row.querySelector('.garment-type').value;
        const qty = parseInt(row.querySelector('.garment-qty').value) || 0;
        total += (PRICES[type] || 0) * qty;
    });
    document.getElementById('estimated-total').textContent = `$${total}`;
};

async function handleCreateOrder(e) {
    e.preventDefault();
    
    const customerName = document.getElementById('customerName').value;
    const phone = document.getElementById('customerPhone').value;
    
    const garments = [];
    document.querySelectorAll('.garment-row').forEach(row => {
        garments.push({
            type: row.querySelector('.garment-type').value,
            quantity: parseInt(row.querySelector('.garment-qty').value)
        });
    });

    try {
        const response = await fetch('/api/orders', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ customerName, phone, garments })
        });
        
        if (response.ok) {
            alert('Order Created Successfully!');
            e.target.reset();
            document.getElementById('garments-list').innerHTML = '';
            addGarmentRow();
            showSection('orders');
        } else {
            const err = await response.json();
            alert(`Error: ${err.error}`);
        }
    } catch (err) {
        console.error('Order Submit Error:', err);
    }
}

// --- Orders List Logic ---
window.fetchOrders = async () => {
    const name = document.getElementById('filter-name').value;
    const status = document.getElementById('filter-status').value;
    const garment = document.getElementById('filter-garment').value;

    const query = new URLSearchParams({
        customerName: name,
        status: status,
        garmentType: garment
    });

    try {
        const response = await fetch(`/api/orders?${query}`);
        const orders = await response.json();
        renderOrders(orders);
    } catch (err) {
        console.error('Fetch Orders Error:', err);
    }
};

function renderOrders(orders) {
    const body = document.getElementById('orders-body');
    body.innerHTML = '';

    orders.forEach(order => {
        const tr = document.createElement('tr');
        
        const details = order.garments.map(g => `${g.quantity}x ${g.type}`).join(', ');
        const delDate = new Date(order.estimatedDeliveryDate).toLocaleDateString();
        const statusClass = `badge-${order.status.toLowerCase()}`;

        tr.innerHTML = `
            <td><span class="order-id">${order.id}</span></td>
            <td>
                <strong>${order.customerName}</strong><br>
                <small>${order.phone}</small>
            </td>
            <td><small>${details}</small></td>
            <td>$${order.totalBill}</td>
            <td><span class="badge ${statusClass}">${order.status}</span></td>
            <td>${delDate}</td>
            <td>
                <select class="btn-action" onchange="updateStatus('${order.id}', this.value)">
                    <option value="" disabled selected>Update</option>
                    <option value="RECEIVED">RECEIVED</option>
                    <option value="PROCESSING">PROCESSING</option>
                    <option value="READY">READY</option>
                    <option value="DELIVERED">DELIVERED</option>
                </select>
            </td>
        `;
        body.appendChild(tr);
    });
}

window.updateStatus = async (id, status) => {
    try {
        const response = await fetch(`/api/orders/${id}/status`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status })
        });
        
        if (response.ok) {
            fetchOrders(); // Refresh list
        } else {
            const err = await response.json();
            alert(`Error: ${err.error}`);
        }
    } catch (err) {
        console.error('Status Update Error:', err);
    }
};
