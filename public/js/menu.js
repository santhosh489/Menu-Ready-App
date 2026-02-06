const urlParams = new URLSearchParams(window.location.search);
const restaurantId = urlParams.get('restaurantId');
let cart = [];

document.addEventListener('DOMContentLoaded', () => {
    if (!restaurantId) {
        alert('No restaurant selected');
        window.location.href = 'index.html';
        return;
    }
    fetchMenu();
    document.getElementById('book-btn').addEventListener('click', placeOrder);
});

async function fetchMenu() {
    try {
        const response = await fetch(`/api/menu/${restaurantId}`);
        const menu = await response.json();
        const container = document.getElementById('menu-list');

        container.innerHTML = '';

        menu.forEach(item => {
            const card = document.createElement('div');
            card.className = 'card';
            card.innerHTML = `
                <img src="${item.image}" alt="${item.name}" class="card-img" onerror="this.src='https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=200'">
                <div class="card-content">
                    <h3>${item.name}</h3>
                    <p>${item.category}</p>
                    <span class="price">$${item.price.toFixed(2)}</span>
                    <button class="btn btn-secondary" onclick="addToCart('${item.id}', '${item.name}', ${item.price})">Add +</button>
                </div>
            `;
            container.appendChild(card);
        });
    } catch (error) {
        console.error('Error loading menu:', error);
    }
}

function addToCart(id, name, price) {
    cart.push({ id, name, price });
    updateCartUI();
}

function updateCartUI() {
    const container = document.getElementById('cart-items');
    const totalEl = document.getElementById('total-price');

    if (cart.length === 0) {
        container.innerHTML = '<p style="color: var(--text-secondary);">Cart is empty</p>';
        totalEl.innerText = '0.00';
        return;
    }

    container.innerHTML = cart.map((item, index) => `
        <div class="cart-item">
            <span>${item.name}</span>
            <span>$${item.price.toFixed(2)} <span style="cursor:pointer; color:red;" onclick="removeFromCart(${index})">x</span></span>
        </div>
    `).join('');

    const total = cart.reduce((sum, item) => sum + item.price, 0);
    totalEl.innerText = total.toFixed(2);
}

function removeFromCart(index) {
    cart.splice(index, 1);
    updateCartUI();
}

async function placeOrder() {
    const name = document.getElementById('customer-name').value;
    if (!name) {
        alert('Please enter your name');
        return;
    }
    if (cart.length === 0) {
        alert('Cart is empty');
        return;
    }

    const bookingDate = document.getElementById('booking-date').value;
    const bookingTime = document.getElementById('booking-time').value;

    if (!bookingDate || !bookingTime) {
        alert('Please select a date and time.');
        return;
    }

    const orderData = {
        restaurantId,
        customerName: name,
        items: cart,
        bookingDate,
        bookingTime
    };

    try {
        const res = await fetch('/api/orders', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(orderData)
        });
        const result = await res.json();

        if (result.success) {
            document.getElementById('booking-id-display').innerText = result.bookingId;
            document.getElementById('table-no-display').innerText = result.tableNo;
            document.getElementById('success-modal').classList.add('active');
            cart = []; // Clear cart
        }
    } catch (error) {
        alert('Failed to place order.');
    }
}
