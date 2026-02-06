document.addEventListener('DOMContentLoaded', () => {
    fetchOrders();
    setInterval(fetchOrders, 5000); // Poll every 5s
});

async function fetchOrders() {
    try {
        const response = await fetch('/api/orders');
        const orders = await response.json();
        const container = document.getElementById('kitchen-orders');

        container.innerHTML = '';

        // Filter out "Served" orders to keep board clean
        const activeOrders = orders.filter(o => o.status !== 'Served');

        if (activeOrders.length === 0) {
            container.innerHTML = '<p>No pending orders.</p>';
            return;
        }

        activeOrders.forEach(order => {
            const card = document.createElement('div');
            card.className = 'card';

            let actionBtn = '';
            if (order.status === 'New') {
                actionBtn = `<button class="btn" style="background-color: var(--warning); color: black;" onclick="updateStatus('${order.id}', 'Preparing')">Start Cooking</button>`;
            } else if (order.status === 'Preparing') {
                actionBtn = `<button class="btn" style="background-color: var(--success);" onclick="updateStatus('${order.id}', 'Ready')">Mark Ready</button>`;
            } else if (order.status === 'Ready') {
                actionBtn = `<button class="btn" style="background-color: var(--text-secondary);" onclick="updateStatus('${order.id}', 'Served')">Complete Order</button>`;
            }

            card.innerHTML = `
                <div class="card-content">
                    <div style="display:flex; justify-content:space-between;">
                        <h3>${order.id}</h3>
                        <span class="badge status-${order.status}">${order.status}</span>
                    </div>
                    <p><strong>Table:</strong> ${order.tableNo}</p>
                    <p style="color: var(--accent); font-weight: bold; font-size: 1.1rem;">📅 ${order.bookingDate} 🕒 ${order.bookingTime}</p>
                    <ul style="list-style:none; margin:15px 0; font-size: 1.1rem; font-weight: bold;">
                        ${order.items.map(i => `<li>${i.name}</li>`).join('')}
                    </ul>
                    <div style="margin-top: 10px;">
                        ${actionBtn}
                    </div>
                </div>
            `;
            container.appendChild(card);
        });
    } catch (error) {
        console.error('Error fetching orders:', error);
    }
}

async function updateStatus(id, status) {
    try {
        await fetch(`/api/orders/${id}/status`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status })
        });
        fetchOrders(); // Refresh immediately
    } catch (error) {
        console.error('Error updating status:', error);
    }
}
