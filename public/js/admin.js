document.addEventListener('DOMContentLoaded', () => {
    fetchOrders();
    setInterval(fetchOrders, 10000); // Auto-refresh every 10s
});

async function fetchOrders() {
    try {
        const response = await fetch('/api/orders');
        const orders = await response.json();
        const container = document.getElementById('orders-list');
        const completedContainer = document.getElementById('completed-orders-list');

        container.innerHTML = '';
        completedContainer.innerHTML = '';

        if (orders.length === 0) {
            container.innerHTML = '<p>No active orders.</p>';
            completedContainer.innerHTML = '<p>No completed orders yet.</p>';
            return;
        }

        // Sort by newest first
        orders.reverse().forEach(order => {
            const isCompleted = order.status === 'Served';
            const targetContainer = isCompleted ? completedContainer : container;

            const card = document.createElement('div');
            card.className = 'card';

            // Booking Fee: 25 per item
            const total = order.items.length * 25;

            // Defaults for old orders
            const dateDisplay = order.bookingDate ? order.bookingDate : 'Today';
            const timeDisplay = order.bookingTime ? order.bookingTime : 'ASAP';

            card.innerHTML = `
                <div class="card-content">
                    <div style="display:flex; justify-content:space-between;">
                        <h3>${order.id}</h3>
                        <span class="badge status-${order.status}">${order.status}</span>
                    </div>
                    <p><strong>Table:</strong> ${order.tableNo} | <strong>Guest:</strong> ${order.customerName}</p>
                    <p style="color: var(--accent); font-weight: bold;">📅 ${dateDisplay} @ ${timeDisplay}</p>
                    <hr style="border:0; border-top:1px solid #444; margin:10px 0;">
                    <ul style="list-style:none; margin-bottom:10px;">
                        ${order.items.map(i => `<li>- ${i.name}</li>`).join('')}
                    </ul>
                    <p class="price">Booking Fee: ₹${total.toFixed(2)}</p>
                </div>
            `;
            targetContainer.appendChild(card);
        });
    } catch (error) {
        console.error('Error fetching orders:', error);
    }
}
