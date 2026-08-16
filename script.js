document.addEventListener('DOMContentLoaded', function () {
    const cartButton = document.getElementById('cartButton');
    const cartPanel = document.getElementById('cartPanel');
    const closeCart = document.getElementById('closeCart');
    const cartBackdrop = document.getElementById('cartBackdrop');
    const cartItemsContainer = document.getElementById('cartItems');


    let cart = [];


    function saveCart() {
        localStorage.setItem('cart', JSON.stringify(cart));
    }


    function loadCart() {
        try {
            const raw = localStorage.getItem('cart');
            cart = raw ? JSON.parse(raw) : [];
        } catch (e) {
            cart = [];
        }
    }


    function updateCartButton() {
        const count = cart.reduce((s, it) => s + it.qty, 0);
        if (cartButton) cartButton.textContent = `Кошик (${count})`;
    }


    function renderCart() {
        if (!cartItemsContainer) return;
        if (cart.length === 0) {
            cartItemsContainer.innerHTML = 'Порожній';
            updateCartButton();
            return;
        }


        const rows = cart.map((item, idx) => {
            const subtotal = (item.price * item.qty).toLocaleString('uk-UA');
            return `
                <div class="cart-item" data-index="${idx}">
                    <div class="cart-item__name">${item.name}</div>
                    <div class="cart-item__meta">${item.qty} × ${item.price.toLocaleString('uk-UA')} грн = ${subtotal} грн</div>
                    <div class="cart-item__actions">
                        <button class="cart-dec">−</button>
                        <button class="cart-inc">+</button>
                        <button class="cart-remove">Видалити</button>
                    </div>
                </div>
            `;
        });


        const total = cart.reduce((s, it) => s + it.price * it.qty, 0).toLocaleString('uk-UA');
        cartItemsContainer.innerHTML = rows.join('') + `<div class="cart-total">Разом: ${total} грн</div>`;
        updateCartButton();
    }


    function addToCart(name, price) {
        const existing = cart.find((c) => c.name === name);
        if (existing) existing.qty += 1;
        else cart.push({ name, price: Number(price), qty: 1 });
        saveCart();
        renderCart();
        openCart();
    }


    function openCart() {
        cartPanel.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
    }


    function closeCartPanel() {
        cartPanel.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
    }


    // Event handlers
    if (cartButton) cartButton.addEventListener('click', openCart);
    if (closeCart) closeCart.addEventListener('click', closeCartPanel);
    if (cartBackdrop) cartBackdrop.addEventListener('click', closeCartPanel);


    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeCartPanel();
    });


    // Add-to-cart buttons (delegation)
    document.addEventListener('click', (e) => {
        const add = e.target.closest && e.target.closest('.add-to-cart');
        if (add) {
            const name = add.getAttribute('data-name');
            const price = add.getAttribute('data-price');
            addToCart(name, price);
            return;
        }


        // cart item actions
        const cartItem = e.target.closest && e.target.closest('.cart-item');
        if (cartItem) {
            const idx = Number(cartItem.getAttribute('data-index'));
            if (e.target.classList.contains('cart-remove')) {
                cart.splice(idx, 1);
                saveCart(); renderCart();
            } else if (e.target.classList.contains('cart-inc')) {
                cart[idx].qty += 1; saveCart(); renderCart();
            } else if (e.target.classList.contains('cart-dec')) {
                cart[idx].qty = Math.max(1, cart[idx].qty - 1); saveCart(); renderCart();
            }
        }
    });


    // Initialize
    loadCart();
    renderCart();
});



