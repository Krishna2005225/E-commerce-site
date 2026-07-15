const API_BASE = 'http://127.0.0.1:8000/api';

const CATEGORY_IMAGES = {
    'Electronics': 'https://images.unsplash.com/photo-1468495244123-6c6c332eeece?w=200&h=200&fit=crop',
    'Fashion': 'https://images.unsplash.com/photo-1445205170230-053b83016050?w=200&h=200&fit=crop',
    'Home and Living': 'https://images.unsplash.com/photo-1556228453-efd6c1ff04f6?w=200&h=200&fit=crop',
    'Sports': 'https://images.unsplash.com/photo-1461896836934-bd45ba8fcf9b?w=200&h=200&fit=crop',
    'Beauty': 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=200&h=200&fit=crop',
    'Books': 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=200&h=200&fit=crop',
    'Toys': 'https://images.unsplash.com/photo-1558060370-d644479cb6f7?w=200&h=200&fit=crop',
    'Grocery': 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=200&h=200&fit=crop',
};

const DEFAULT_CATEGORY_IMG = 'https://images.unsplash.com/photo-1472851294608-062f824d29cc?w=200&h=200&fit=crop';

const BADGE_POOL = ['badge-sale', 'badge-new', 'badge-hot'];
const BADGE_TEXT = ['Sale', 'New', 'Hot'];

function getUser() {
    const data = localStorage.getItem('user');
    return data ? JSON.parse(data) : null;
}

function setUser(user) {
    localStorage.setItem('user', JSON.stringify(user));
}

function logout() {
    localStorage.removeItem('user');
    window.location.href = '/';
}

function updateNav() {
    const user = getUser();
    const navUser = document.getElementById('nav-user');
    const logoutBtn = document.getElementById('logout-btn');
    const loginLink = document.getElementById('login-link');
    if (user) {
        if (navUser) {
            navUser.style.display = 'flex';
            navUser.textContent = user.full_name.charAt(0).toUpperCase();
        }
        if (logoutBtn) logoutBtn.style.display = 'inline-flex';
        if (loginLink) loginLink.style.display = 'none';
    } else {
        if (navUser) navUser.style.display = 'none';
        if (logoutBtn) logoutBtn.style.display = 'none';
        if (loginLink) loginLink.style.display = 'inline-flex';
    }
}

function updateCartCount() {
    const user = getUser();
    const badge = document.getElementById('cart-count');
    if (!badge) return;
    if (!user) { badge.textContent = '0'; badge.style.display = 'none'; return; }
    fetch(`${API_BASE}/cart/?customer_id=${user.customer_id}`)
        .then(r => r.json())
        .then(data => {
            const count = data.cart_items ? data.cart_items.length : 0;
            badge.textContent = count;
            badge.style.display = count > 0 ? 'flex' : 'none';
        })
        .catch(() => { badge.textContent = '0'; badge.style.display = 'none'; });
}

function toggleMenu() {
    document.getElementById('nav-links').classList.toggle('active');
}

document.addEventListener('DOMContentLoaded', () => {
    updateNav();
    updateCartCount();
});

// ==================== AUTH ====================

function handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    const errorDiv = document.getElementById('login-error');
    errorDiv.style.display = 'none';

    fetch(`${API_BASE}/login/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
    })
    .then(r => r.json().then(d => ({ status: r.status, data: d })))
    .then(({ status, data }) => {
        if (status !== 200) {
            errorDiv.textContent = data.error;
            errorDiv.style.display = 'block';
            return;
        }
        setUser(data.customer);
        window.location.href = '/';
    })
    .catch(() => {
        errorDiv.textContent = 'Network error. Please try again.';
        errorDiv.style.display = 'block';
    });
}

function handleRegister(e) {
    e.preventDefault();
    const errorDiv = document.getElementById('register-error');
    const successDiv = document.getElementById('register-success');
    errorDiv.style.display = 'none';
    successDiv.style.display = 'none';

    const body = {
        full_name: document.getElementById('reg-name').value,
        email: document.getElementById('reg-email').value,
        phone: document.getElementById('reg-phone').value,
        address: document.getElementById('reg-address').value,
        password: document.getElementById('reg-password').value
    };

    fetch(`${API_BASE}/customers/add/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
    })
    .then(r => r.json().then(d => ({ status: r.status, data: d })))
    .then(({ status, data }) => {
        if (status !== 201) {
            errorDiv.textContent = data.error;
            errorDiv.style.display = 'block';
            return;
        }
        successDiv.textContent = 'Registration successful! Redirecting to login...';
        successDiv.style.display = 'block';
        setTimeout(() => { window.location.href = '/login.html'; }, 1500);
    })
    .catch(() => {
        errorDiv.textContent = 'Network error. Please try again.';
        errorDiv.style.display = 'block';
    });
}

// ==================== PRODUCT CARD ====================

function starsHtml(price) {
    const rating = 3.5 + Math.random() * 1.5;
    const full = Math.floor(rating);
    const half = rating % 1 >= 0.5 ? 1 : 0;
    let html = '';
    for (let i = 0; i < full; i++) html += '&#9733;';
    if (half) html += '&#9734;';
    const reviews = Math.floor(Math.random() * 500) + 10;
    return `<div class="product-rating"><span class="stars">${html}</span><span class="rating-count">(${reviews})</span></div>`;
}

function productCard(p, idx) {
    const badgeIdx = idx % 3;
    const badges = ['badge-sale', 'badge-new', 'badge-hot'];
    const badgeTexts = ['Sale', 'New', 'Hot'];
    const discount = p.price > 1000 ? Math.floor(Math.random() * 20 + 5) : 0;
    const original = discount > 0 ? Math.floor(p.price * (1 + discount / 100)) : 0;
    const imgUrl = p.image_url && p.image_url.startsWith('http') ? p.image_url : `https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=400&fit=crop`;

    return `
        <div class="product-card">
            <span class="product-badge ${badges[badgeIdx]}">${badgeTexts[badgeIdx]}</span>
            <button class="product-wishlist" onclick="event.stopPropagation()">&#9825;</button>
            <div class="product-image">
                <img src="${imgUrl}" alt="${p.product_name}" loading="lazy"
                     onerror="this.src='https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=400&fit=crop'">
                <div class="quick-actions">
                    <button class="btn btn-primary btn-sm" onclick="addToCart(${p.product_id})">Add to Cart</button>
                </div>
            </div>
            <div class="product-info">
                <div class="product-brand">${p.brand || ''}</div>
                <h3>${p.product_name}</h3>
                <span class="product-category">${p.category}</span>
                ${starsHtml(p.price)}
                <div class="product-price">
                    <span class="current">₹${Number(p.price).toLocaleString()}</span>
                    ${original > 0 ? `<span class="original">₹${original.toLocaleString()}</span><span class="discount">${discount}% off</span>` : ''}
                </div>
            </div>
        </div>
    `;
}

function categoryCard(cat) {
    const imgUrl = CATEGORY_IMAGES[cat.category_name] || DEFAULT_CATEGORY_IMG;
    return `
        <div class="category-card" onclick="window.location.href='/products.html?category=${encodeURIComponent(cat.category_name)}'">
            <div class="cat-icon"><img src="${imgUrl}" alt="${cat.category_name}"></div>
            <h3>${cat.category_name}</h3>
            <p>${cat.description || ''}</p>
        </div>
    `;
}

// ==================== HOME PAGE ====================

function loadHomePage() {
    fetch(`${API_BASE}/categories/`)
        .then(r => r.json())
        .then(data => {
            const grid = document.getElementById('home-categories');
            if (!data.categories || data.categories.length === 0) {
                grid.innerHTML = '<p style="text-align:center;color:#6c757d;grid-column:1/-1">Categories coming soon</p>';
                return;
            }
            grid.innerHTML = data.categories.map(cat => categoryCard(cat)).join('');
        })
        .catch(() => {});

    fetch(`${API_BASE}/products/`)
        .then(r => r.json())
        .then(data => {
            const grid = document.getElementById('featured-products');
            if (!data.products || data.products.length === 0) {
                grid.innerHTML = '<p style="text-align:center;color:#6c757d;grid-column:1/-1">Products coming soon</p>';
                return;
            }
            grid.innerHTML = data.products.slice(0, 8).map((p, i) => productCard(p, i)).join('');
        })
        .catch(() => {});

    const searchInput = document.getElementById('home-search');
    if (searchInput) {
        searchInput.addEventListener('keyup', function(e) {
            if (e.key === 'Enter') searchFromHome();
        });
    }
}

function searchFromHome() {
    const q = document.getElementById('home-search').value;
    window.location.href = `/products.html?search=${encodeURIComponent(q)}`;
}

// ==================== PRODUCTS PAGE ====================

function loadProductsPage() {
    const params = new URLSearchParams(window.location.search);
    const category = params.get('category');
    const search = params.get('search');

    if (category) document.getElementById('category-filter').value = category;
    if (search) document.getElementById('product-search').value = search;

    fetch(`${API_BASE}/categories/`)
        .then(r => r.json())
        .then(data => {
            const sel = document.getElementById('category-filter');
            data.categories.forEach(cat => {
                const opt = document.createElement('option');
                opt.value = cat.category_name;
                opt.textContent = cat.category_name;
                if (cat.category_name === category) opt.selected = true;
                sel.appendChild(opt);
            });
        });

    loadProducts(category || '', search || '');

    document.getElementById('product-search').addEventListener('keyup', debounce(searchProducts, 300));
    document.getElementById('category-filter').addEventListener('change', searchProducts);
}

function debounce(fn, delay) {
    let timer;
    return function(...args) {
        clearTimeout(timer);
        timer = setTimeout(() => fn.apply(this, args), delay);
    };
}

function loadProducts(category, search) {
    let url = `${API_BASE}/products/`;
    const params = [];
    if (category) params.push(`category=${encodeURIComponent(category)}`);
    if (search) params.push(`search=${encodeURIComponent(search)}`);
    if (params.length) url += '?' + params.join('&');

    const grid = document.getElementById('products-grid');
    grid.innerHTML = '<div class="loading" style="grid-column:1/-1"><div class="spinner"></div></div>';

    fetch(url)
        .then(r => r.json())
        .then(data => {
            if (!data.products || data.products.length === 0) {
                grid.innerHTML = '<div class="empty-state" style="grid-column:1/-1"><div class="empty-icon">&#128270;</div><h3>No products found</h3><p>Try adjusting your search or filter</p></div>';
                return;
            }
            grid.innerHTML = data.products.map((p, i) => productCard(p, i)).join('');
        })
        .catch(() => {
            grid.innerHTML = '<div class="empty-state" style="grid-column:1/-1"><div class="empty-icon">&#9888;</div><h3>Something went wrong</h3><p>Please try again later</p></div>';
        });
}

function searchProducts() {
    const search = document.getElementById('product-search').value;
    const category = document.getElementById('category-filter').value;
    loadProducts(category, search);
}

function filterByCategory() { searchProducts(); }

// ==================== CART ====================

function addToCart(productId) {
    const user = getUser();
    if (!user) {
        window.location.href = '/login.html';
        return;
    }

    fetch(`${API_BASE}/cart/add/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ customer_id: user.customer_id, product_id: productId, quantity: 1 })
    })
    .then(r => r.json())
    .then(data => {
        if (data.error) {
            alert(data.error);
            return;
        }
        updateCartCount();
        showNotification('Added to cart!');
    });
}

function showNotification(msg) {
    const n = document.createElement('div');
    n.style.cssText = 'position:fixed;bottom:2rem;right:2rem;background:#065f46;color:white;padding:1rem 1.5rem;border-radius:12px;font-weight:600;z-index:9999;box-shadow:0 4px 20px rgba(0,0,0,.2);animation:slideUp .3s ease';
    n.textContent = msg;
    document.body.appendChild(n);
    setTimeout(() => { n.style.opacity = '0'; n.style.transition = 'opacity .3s'; setTimeout(() => n.remove(), 300); }, 2000);
}

function loadCartPage() {
    const user = getUser();
    if (!user) {
        document.getElementById('cart-empty').style.display = 'block';
        document.getElementById('cart-content').style.display = 'none';
        return;
    }

    fetch(`${API_BASE}/cart/?customer_id=${user.customer_id}`)
        .then(r => r.json())
        .then(data => {
            const items = data.cart_items || [];
            if (items.length === 0) {
                document.getElementById('cart-empty').style.display = 'block';
                document.getElementById('cart-content').style.display = 'none';
                return;
            }
            document.getElementById('cart-empty').style.display = 'none';
            document.getElementById('cart-content').style.display = 'block';
            renderCartItems(items);
        });
}

function renderCartItems(items) {
    const container = document.getElementById('cart-items');
    let subtotal = 0;

    container.innerHTML = items.map(item => {
        subtotal += item.total_price;
        const imgUrl = item.image_url && item.image_url.startsWith('http') ? item.image_url : 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=100&h=100&fit=crop';
        return `
            <div class="cart-item">
                <div class="cart-item-image">
                    <img src="${imgUrl}" alt="${item.product_name}" onerror="this.src='https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=100&h=100&fit=crop'">
                </div>
                <div class="cart-item-details">
                    <h3>${item.product_name}</h3>
                    <div class="brand">Price: ₹${Number(item.price).toLocaleString()}</div>
                </div>
                <div class="cart-item-qty">
                    <button onclick="updateCartItem('${item.id}', ${item.quantity - 1})">-</button>
                    <span>${item.quantity}</span>
                    <button onclick="updateCartItem('${item.id}', ${item.quantity + 1})">+</button>
                </div>
                <div class="cart-item-price">₹${Number(item.total_price).toLocaleString()}</div>
                <button class="cart-item-remove" onclick="removeCartItem('${item.id}')">&times;</button>
            </div>
        `;
    }).join('');

    document.getElementById('cart-subtotal').textContent = '₹' + subtotal.toLocaleString();
    document.getElementById('cart-total').textContent = '₹' + subtotal.toLocaleString();
    document.getElementById('cart-items-count').textContent = items.length;
}

function updateCartItem(id, qty) {
    if (qty < 1) { removeCartItem(id); return; }
    fetch(`${API_BASE}/cart/update/${id}/`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ quantity: qty })
    })
    .then(() => { loadCartPage(); updateCartCount(); });
}

function removeCartItem(id) {
    fetch(`${API_BASE}/cart/delete/${id}/`, { method: 'DELETE' })
    .then(() => { loadCartPage(); updateCartCount(); });
}

// ==================== CHECKOUT ====================

function loadCheckoutPage() {
    const user = getUser();
    if (!user) {
        document.getElementById('checkout-error').textContent = 'Please login first';
        document.getElementById('checkout-error').style.display = 'block';
        return;
    }

    if (user.address) document.getElementById('checkout-address').value = user.address;

    fetch(`${API_BASE}/cart/?customer_id=${user.customer_id}`)
        .then(r => r.json())
        .then(data => {
            const items = data.cart_items || [];
            let subtotal = 0;
            const container = document.getElementById('checkout-items');
            container.innerHTML = items.map(item => {
                subtotal += item.total_price;
                return `<div class="checkout-item"><span>${item.product_name} x${item.quantity}</span><span>₹${Number(item.total_price).toLocaleString()}</span></div>`;
            }).join('');
            document.getElementById('checkout-subtotal').textContent = '₹' + subtotal.toLocaleString();
            document.getElementById('checkout-total').textContent = '₹' + subtotal.toLocaleString();
        });
}

function placeOrder() {
    const user = getUser();
    if (!user) return;

    const payment = document.querySelector('input[name="payment"]:checked').value;
    const errorDiv = document.getElementById('checkout-error');
    errorDiv.style.display = 'none';

    fetch(`${API_BASE}/orders/add/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ customer_id: user.customer_id, payment_method: payment })
    })
    .then(r => r.json().then(d => ({ status: r.status, data: d })))
    .then(({ status, data }) => {
        if (status !== 201) {
            errorDiv.textContent = data.error;
            errorDiv.style.display = 'block';
            return;
        }
        alert('Order placed successfully!');
        updateCartCount();
        window.location.href = '/orders.html';
    })
    .catch(() => {
        errorDiv.textContent = 'Network error';
        errorDiv.style.display = 'block';
    });
}

// ==================== ORDERS ====================

function loadOrdersPage() {
    const user = getUser();
    if (!user) {
        document.getElementById('orders-empty').style.display = 'block';
        document.getElementById('orders-list').innerHTML = '';
        return;
    }

    fetch(`${API_BASE}/orders/?customer_id=${user.customer_id}`)
        .then(r => r.json())
        .then(data => {
            const orders = data.orders || [];
            if (orders.length === 0) {
                document.getElementById('orders-empty').style.display = 'block';
                document.getElementById('orders-list').innerHTML = '';
                return;
            }
            document.getElementById('orders-empty').style.display = 'none';
            renderOrders(orders.slice().reverse());
        });
}

function renderOrders(orders) {
    const container = document.getElementById('orders-list');
    container.innerHTML = orders.map(order => {
        const items = (order.items || []).map(item =>
            `<div class="order-item-row"><span>${item.product_name} x${item.quantity}</span><span>₹${Number(item.total_price).toLocaleString()}</span></div>`
        ).join('');

        const date = order.order_date ? new Date(order.order_date).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' }) : 'N/A';

        return `
            <div class="order-card">
                <div class="order-header">
                    <h3>Order #${order.order_id}</h3>
                    <span class="order-date">${date}</span>
                </div>
                <div class="order-items-list">${items}</div>
                <div class="order-footer">
                    <div style="display:flex;gap:.5rem;flex-wrap:wrap">
                        <span class="status-badge status-${order.payment_status.toLowerCase()}">${order.payment_status}</span>
                        <span class="status-badge status-${order.delivery_status.toLowerCase().replace(/ /g, '-')}">${order.delivery_status}</span>
                    </div>
                    <div style="font-weight:700;font-size:1.05rem">Total: ₹${Number(order.total_amount).toLocaleString()}</div>
                </div>
            </div>
        `;
    }).join('');
}

// ==================== DASHBOARD ====================

function loadDashboard() {
    const user = getUser();
    if (!user) {
        document.getElementById('dashboard-unauthorized').style.display = 'block';
        document.getElementById('dashboard-content').style.display = 'none';
        return;
    }
    document.getElementById('dashboard-unauthorized').style.display = 'none';
    document.getElementById('dashboard-content').style.display = 'block';
    loadCustomerStats();
}

function loadCustomerStats() {
    const user = getUser();
    fetch(`${API_BASE}/orders/?customer_id=${user.customer_id}`)
        .then(r => r.json())
        .then(data => {
            const orders = data.orders || [];
            const total = orders.length;
            const active = orders.filter(o => !['Delivered', 'Cancelled'].includes(o.delivery_status)).length;
            const delivered = orders.filter(o => o.delivery_status === 'Delivered').length;

            document.getElementById('stat-total-orders').textContent = total;
            document.getElementById('stat-active-orders').textContent = active;
            document.getElementById('stat-delivered-orders').textContent = delivered;

            const recent = orders.slice().reverse().slice(0, 5);
            const container = document.getElementById('recent-orders');
            if (recent.length === 0) {
                container.innerHTML = '<div class="empty-state"><p>No recent orders</p></div>';
            } else {
                container.innerHTML = recent.map(o => {
                    const date = o.order_date ? new Date(o.order_date).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' }) : '';
                    return `<div class="order-card">
                        <div class="order-header"><h3>Order #${o.order_id}</h3><span class="order-date">${date}</span></div>
                        <div class="order-footer">
                            <span class="status-badge status-${o.delivery_status.toLowerCase().replace(/ /g, '-')}">${o.delivery_status}</span>
                            <strong>₹${Number(o.total_amount).toLocaleString()}</strong>
                        </div>
                    </div>`;
                }).join('');
            }
        });
}

function switchDashTab(tab) {
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');

    if (tab === 'customer') {
        document.getElementById('customer-dash').style.display = 'block';
        document.getElementById('admin-dash').style.display = 'none';
        loadCustomerStats();
    } else {
        document.getElementById('customer-dash').style.display = 'none';
        document.getElementById('admin-dash').style.display = 'block';
        loadAdminStats();
    }
}

function loadAdminStats() {
    const endpoints = ['customers', 'categories', 'products', 'cart', 'orders'];
    const idMap = { customers: 'admin-cust-count', categories: 'admin-cat-count', products: 'admin-prod-count', cart: 'admin-cart-count', orders: 'admin-order-count' };

    endpoints.forEach(ep => {
        fetch(`${API_BASE}/${ep}/`)
            .then(r => r.json())
            .then(data => {
                const key = ep === 'cart' ? 'cart_items' : ep;
                const count = data[key] ? data[key].length : 0;
                document.getElementById(idMap[ep]).textContent = count;
            })
            .catch(() => {});
    });
}

// ==================== ADMIN SECTIONS ====================

let currentAdminSection = '';

function showAdminSection(section) {
    currentAdminSection = section;
    document.querySelector('.admin-actions').style.display = 'none';
    document.getElementById('admin-section').style.display = 'block';
    document.getElementById('admin-add-form').style.display = 'none';
    document.getElementById('admin-section-title').textContent = 'Manage ' + section.charAt(0).toUpperCase() + section.slice(1);
    loadAdminTable(section);
}

function hideAdminSection() {
    document.querySelector('.admin-actions').style.display = 'block';
    document.getElementById('admin-section').style.display = 'none';
    loadAdminStats();
}

function loadAdminTable(section) {
    const container = document.getElementById('admin-table-container');
    container.innerHTML = '<div class="loading"><div class="spinner"></div></div>';

    fetch(`${API_BASE}/${section}/`)
        .then(r => r.json())
        .then(data => {
            const items = data[section === 'cart' ? 'cart_items' : section] || [];
            renderAdminTable(section, items);
        })
        .catch(() => {
            container.innerHTML = '<div class="empty-state"><p>Failed to load data</p></div>';
        });
}

function renderAdminTable(section, items) {
    const container = document.getElementById('admin-table-container');
    if (items.length === 0) {
        container.innerHTML = '<div class="empty-state"><div class="empty-icon">&#128203;</div><h3>No records</h3><p>Click "Add New" to create one</p></div>';
        return;
    }

    let headers = '', rows = '';

    if (section === 'customers') {
        headers = '<tr><th>ID</th><th>Name</th><th>Email</th><th>Phone</th><th>Address</th><th>Actions</th></tr>';
        rows = items.map(i => `<tr><td>${i.customer_id}</td><td>${i.full_name}</td><td>${i.email}</td><td>${i.phone}</td><td>${i.address}</td><td class="actions"><button class="btn btn-danger btn-sm" onclick="deleteAdminItem('${section}','${i.id}')">Delete</button></td></tr>`).join('');
    } else if (section === 'categories') {
        headers = '<tr><th>ID</th><th>Name</th><th>Description</th><th>Actions</th></tr>';
        rows = items.map(i => `<tr><td>${i.category_id}</td><td>${i.category_name}</td><td>${i.description || ''}</td><td class="actions"><button class="btn btn-danger btn-sm" onclick="deleteAdminItem('${section}','${i.id}')">Delete</button></td></tr>`).join('');
    } else if (section === 'products') {
        headers = '<tr><th>ID</th><th>Name</th><th>Category</th><th>Brand</th><th>Price</th><th>Stock</th><th>Actions</th></tr>';
        rows = items.map(i => `<tr><td>${i.product_id}</td><td>${i.product_name}</td><td>${i.category}</td><td>${i.brand}</td><td>₹${Number(i.price).toLocaleString()}</td><td>${i.stock}</td><td class="actions"><button class="btn btn-danger btn-sm" onclick="deleteAdminItem('${section}','${i.id}')">Delete</button></td></tr>`).join('');
    } else if (section === 'cart') {
        headers = '<tr><th>ID</th><th>Customer</th><th>Product</th><th>Qty</th><th>Price</th><th>Total</th><th>Actions</th></tr>';
        rows = items.map(i => `<tr><td>${i.cart_id}</td><td>${i.customer_name}</td><td>${i.product_name}</td><td>${i.quantity}</td><td>₹${Number(i.price).toLocaleString()}</td><td>₹${Number(i.total_price).toLocaleString()}</td><td class="actions"><button class="btn btn-danger btn-sm" onclick="deleteAdminItem('${section}','${i.id}')">Delete</button></td></tr>`).join('');
    } else if (section === 'orders') {
        headers = '<tr><th>ID</th><th>Customer</th><th>Date</th><th>Total</th><th>Payment</th><th>Status</th><th>Delivery</th><th>Actions</th></tr>';
        rows = items.map(i => `<tr><td>${i.order_id}</td><td>${i.customer_name}</td><td>${i.order_date ? new Date(i.order_date).toLocaleDateString() : ''}</td><td>₹${Number(i.total_amount).toLocaleString()}</td><td>${i.payment_method}</td><td><span class="status-badge status-${i.payment_status.toLowerCase()}">${i.payment_status}</span></td><td><span class="status-badge status-${i.delivery_status.toLowerCase().replace(/ /g, '-')}">${i.delivery_status}</span></td><td class="actions"><button class="btn btn-danger btn-sm" onclick="deleteAdminItem('${section}','${i.id}')">Delete</button></td></tr>`).join('');
    }

    container.innerHTML = `<div style="overflow-x:auto"><table class="admin-table"><thead>${headers}</thead><tbody>${rows}</tbody></table></div>`;
}

function deleteAdminItem(section, id) {
    if (!confirm('Are you sure you want to delete this item?')) return;
    fetch(`${API_BASE}/${section}/${id}/`, { method: 'DELETE' })
    .then(() => { loadAdminTable(section); loadAdminStats(); });
}

function showAdminAddForm() {
    const container = document.getElementById('admin-form-container');
    const section = currentAdminSection;
    let formHtml = '';

    if (section === 'customers') {
        formHtml = `
            <div class="form-row"><div class="form-group"><label>Full Name</label><input type="text" id="add-full_name" placeholder="John Doe"></div>
            <div class="form-group"><label>Email</label><input type="email" id="add-email" placeholder="john@example.com"></div></div>
            <div class="form-row"><div class="form-group"><label>Phone</label><input type="text" id="add-phone" placeholder="9876543210"></div>
            <div class="form-group"><label>Password</label><input type="password" id="add-password" placeholder="Password"></div></div>
            <div class="form-group"><label>Address</label><input type="text" id="add-address" placeholder="City, State"></div>`;
    } else if (section === 'categories') {
        formHtml = `
            <div class="form-group"><label>Category Name</label><input type="text" id="add-category_name" placeholder="e.g. Electronics"></div>
            <div class="form-group"><label>Description</label><textarea id="add-description" rows="3" placeholder="Category description"></textarea></div>`;
    } else if (section === 'products') {
        formHtml = `
            <div class="form-group"><label>Product Name</label><input type="text" id="add-product_name" placeholder="Samsung Galaxy S25"></div>
            <div class="form-row"><div class="form-group"><label>Category</label><input type="text" id="add-category" placeholder="Electronics"></div>
            <div class="form-group"><label>Brand</label><input type="text" id="add-brand" placeholder="Samsung"></div></div>
            <div class="form-row"><div class="form-group"><label>Price (₹)</label><input type="number" id="add-price" placeholder="79999"></div>
            <div class="form-group"><label>Stock</label><input type="number" id="add-stock" placeholder="50"></div></div>
            <div class="form-group"><label>Image URL</label><input type="text" id="add-image_url" placeholder="https://..."></div>
            <div class="form-group"><label>Description</label><textarea id="add-description" rows="3" placeholder="Product description"></textarea></div>`;
    } else if (section === 'orders') {
        formHtml = `
            <div class="form-group"><label>Customer ID</label><input type="number" id="add-customer_id" placeholder="101"></div>
            <div class="form-group"><label>Payment Method</label><select id="add-payment_method"><option>UPI</option><option>Credit Card</option><option>Debit Card</option><option>Net Banking</option><option>Cash on Delivery</option></select></div>`;
    }

    if (section === 'cart') {
        container.innerHTML = '<div class="empty-state"><p>Cart items are managed through the Add to Cart action on products.</p></div>';
    } else {
        container.innerHTML = formHtml + `<div style="margin-top:1.2rem;display:flex;gap:.5rem"><button class="btn btn-primary" onclick="submitAdminAdd()">Save</button> <button class="btn btn-dark btn-sm" onclick="document.getElementById('admin-add-form').style.display='none'">Cancel</button></div>`;
    }

    document.getElementById('admin-add-form').style.display = 'block';
}

function submitAdminAdd() {
    const section = currentAdminSection;
    let body = {};

    if (section === 'customers') {
        body = {
            full_name: document.getElementById('add-full_name').value,
            email: document.getElementById('add-email').value,
            phone: document.getElementById('add-phone').value,
            address: document.getElementById('add-address').value,
            password: document.getElementById('add-password').value
        };
    } else if (section === 'categories') {
        body = {
            category_name: document.getElementById('add-category_name').value,
            description: document.getElementById('add-description').value
        };
    } else if (section === 'products') {
        body = {
            product_name: document.getElementById('add-product_name').value,
            category: document.getElementById('add-category').value,
            brand: document.getElementById('add-brand').value,
            price: document.getElementById('add-price').value,
            stock: document.getElementById('add-stock').value,
            image_url: document.getElementById('add-image_url').value,
            description: document.getElementById('add-description').value
        };
    } else if (section === 'orders') {
        body = {
            customer_id: document.getElementById('add-customer_id').value,
            payment_method: document.getElementById('add-payment_method').value
        };
    }

    fetch(`${API_BASE}/${section}/add/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
    })
    .then(r => r.json().then(d => ({ status: r.status, data: d })))
    .then(({ status, data }) => {
        if (status >= 400) {
            alert(data.error || 'Error adding item');
            return;
        }
        document.getElementById('admin-add-form').style.display = 'none';
        loadAdminTable(section);
        loadAdminStats();
    });
}
