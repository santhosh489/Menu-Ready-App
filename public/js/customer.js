document.addEventListener('DOMContentLoaded', () => {
    fetchRestaurants();
});

async function fetchRestaurants() {
    try {
        const response = await fetch('/api/restaurants');
        const restaurants = await response.json();
        const container = document.getElementById('restaurant-list');

        container.innerHTML = ''; // Clear loading text

        restaurants.forEach(rest => {
            const card = document.createElement('div');
            card.className = 'card';
            card.innerHTML = `
                <img src="${rest.image}" alt="${rest.name}" class="card-img">
                <div class="card-content">
                    <h3>${rest.name}</h3>
                    <p>${rest.cuisine} • ⭐ ${rest.rating}</p>
                    <a href="menu.html?restaurantId=${rest.id}" class="btn">View Menu</a>
                </div>
            `;
            container.appendChild(card);
        });
    } catch (error) {
        console.error('Error fetching restaurants:', error);
        document.getElementById('restaurant-list').innerHTML = '<p>Failed to load restaurants.</p>';
    }
}

// Basic modal logic for Tracking
const trackModal = document.getElementById('track-modal');

function openTrackModal() {
    trackModal.classList.add('active');
    document.getElementById('track-result').innerHTML = ''; // Clear previous results
    document.getElementById('track-id').value = '';
}

function closeTrackModal() {
    trackModal.classList.remove('active');
}

// Close modal when clicking outside
if (trackModal) {
    trackModal.addEventListener('click', (e) => {
        if (e.target === trackModal) closeTrackModal();
    });
}

async function trackOrder() {
    const id = document.getElementById('track-id').value.trim();
    const resultDiv = document.getElementById('track-result');

    if (!id) {
        alert('Please enter a Booking ID');
        return;
    }

    resultDiv.innerHTML = 'Checking status...';

    try {
        const res = await fetch('/api/orders');
        const orders = await res.json();
        const order = orders.find(o => o.id === id);

        if (order) {
            let color = '#ccc';
            if (order.status === 'New') color = 'var(--text-secondary)';
            if (order.status === 'Preparing') color = 'orange'; // Cooking
            if (order.status === 'Ready') color = 'gold'; // Ready to serve
            if (order.status === 'Served') color = 'var(--success)'; // Done

            resultDiv.innerHTML = `
                Status: <span style="color: ${color}; font-size: 1.2rem;">${order.status}</span><br>
                <small>Table: ${order.tableNo}</small>
            `;
        } else {
            resultDiv.innerHTML = '<span style="color: var(--danger);">Order not found. Check ID.</span>';
        }
    } catch (err) {
        console.error(err);
        resultDiv.innerText = 'Error checking status.';
    }
}
