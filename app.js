
const products = [
    {id:1,name:"Essential Oversized Tee",category:"T-Shirts",price:3500,image:"https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=700",description:"A relaxed oversized everyday T-shirt with a contemporary streetwear look."},
    {id:2,name:"Classic Street T-Shirt",category:"T-Shirts",price:2900,image:"https://images.unsplash.com/photo-1503341504253-dff4815485f1?w=700",description:"A versatile casual T-shirt designed for everyday styling."},
    {id:3,name:"Premium Casual Shirt",category:"Shirts",price:5200,image:"https://images.unsplash.com/photo-1598033129183-c4f50c736f10?w=700",description:"A refined casual shirt for a clean and modern look."},
    {id:4,name:"Urban Fashion Shirt",category:"Shirts",price:4800,image:"https://images.unsplash.com/photo-1603252109303-2751441dd157?w=700",description:"A modern shirt that works for casual and smart-casual outfits."},
    {id:5,name:"Streetwear Shorts",category:"Shorts",price:3900,image:"https://images.unsplash.com/photo-1591195853828-11db59a44f6b?w=700",description:"Comfortable streetwear-inspired shorts for everyday outfits."},
    {id:6,name:"Everyday Casual Shorts",category:"Shorts",price:3200,image:"https://images.unsplash.com/photo-1517438476312-10d79c077509?w=700",description:"Easy-to-style casual shorts with a relaxed feel."},
    {id:7,name:"Signature Fashion Cap",category:"Caps",price:2200,image:"https://images.unsplash.com/photo-1588850561407-ed78c282e89b?w=700",description:"A classic cap to complete your everyday look."},
    {id:8,name:"Urban Baseball Cap",category:"Caps",price:2500,image:"https://images.unsplash.com/photo-1521369909029-2afed882baee?w=700",description:"A timeless baseball cap with a streetwear-inspired style."},
    {id:9,name:"Elegant Evening Frock",category:"Frocks",price:6900,image:"https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=700",description:"An elegant frock for special occasions and evening styling."},
    {id:10,name:"Modern Casual Frock",category:"Frocks",price:5500,image:"https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=700",description:"A modern casual frock designed for effortless everyday style."},
    {id:11,name:"Classic Mini Skirt",category:"Skirts",price:3500,image:"https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?w=700",description:"A versatile skirt that pairs easily with your favourite tops."},
    {id:12,name:"Elegant Fashion Skirt",category:"Skirts",price:4200,image:"https://images.unsplash.com/photo-1582142306909-195724d33ffc?w=700",description:"An elegant skirt for a polished contemporary outfit."}
];

// DEMO DELIVERY CHARGE — CHANGE THIS WHEN YOUR REAL DELIVERY PRICES ARE SET.
const DELIVERY_FEE = 500;

const SIZE_OPTIONS = {
    "T-Shirts": ["XS","S","M","L","XL"],
    "Shirts": ["XS","S","M","L","XL"],
    "Shorts": ["S","M","L","XL"],
    "Caps": ["One Size"],
    "Frocks": ["XS","S","M","L","XL"],
    "Skirts": ["XS","S","M","L","XL"]
};

const money = amount =>
    "LKR " + amount.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });

function loadCart() {
    try {
        const saved = JSON.parse(localStorage.getItem("dematchCart"));
        if (!Array.isArray(saved)) return [];

        return saved.filter(item =>
            Number.isInteger(item.id) &&
            Number.isInteger(item.quantity) &&
            item.quantity > 0 &&
            typeof item.size === "string" &&
            products.some(product => product.id === item.id) &&
            SIZE_OPTIONS[products.find(p => p.id === item.id).category].includes(item.size)
        );
    } catch {
        return [];
    }
}

let cart = loadCart();
let activeCategory = "All";
let selectedProduct = null;
let selectedSize = "";
let pendingOrder = null;
let toastTimer;

const productGrid = document.getElementById("productGrid");
const cartPanel = document.getElementById("cartPanel");
const cartOverlay = document.getElementById("cartOverlay");

function saveCart() {
    localStorage.setItem("dematchCart", JSON.stringify(cart));
}

function getProduct(id) {
    return products.find(product => product.id === Number(id));
}

// PRODUCT LISTING

function displayProducts() {
    const search = document.getElementById("searchInput")
        .value.trim().toLowerCase();

    const filtered = products.filter(product => {
        const categoryMatch =
            activeCategory === "All" || product.category === activeCategory;

        const searchMatch =
            product.name.toLowerCase().includes(search);

        return categoryMatch && searchMatch;
    });

    if (!filtered.length) {
        productGrid.innerHTML = `
            <div class="empty-products">
                <h3>NO PRODUCTS FOUND.</h3>
                <p>Try another search or category.</p>
            </div>`;
        return;
    }

    productGrid.innerHTML = filtered.map(product => `
        <article class="product-card">
            <div class="product-image" data-view="${product.id}" role="button" tabindex="0" aria-label="View ${product.name}">
                <span class="product-badge">DEMATCH</span>
                <img src="${product.image}" alt="${product.name}" loading="lazy">
            </div>

            <p class="product-category">${product.category}</p>
            <h3>${product.name}</h3>

            <div class="product-bottom">
                <span class="product-price">${money(product.price)}</span>
                <button class="add-button" data-view="${product.id}">
                    VIEW ITEM ↗
                </button>
            </div>
        </article>
    `).join("");
}

// PRODUCT DETAILS

function openProduct(id) {
    const product = getProduct(id);
    if (!product) return;

    selectedProduct = product;
    selectedSize = "";

    const sizes = SIZE_OPTIONS[product.category];

    document.getElementById("productDetails").innerHTML = `
        <div class="product-detail-layout">
            <div class="product-detail-image">
                <img src="${product.image}" alt="${product.name}">
            </div>

            <div class="product-detail-info">
                <p class="eyebrow">${product.category.toUpperCase()} / DEMATCH</p>
                <h2>${product.name}</h2>
                <div class="detail-price">${money(product.price)}</div>
                <p>${product.description}</p>

                <span class="field-label">SELECT YOUR SIZE *</span>

                <div class="size-options">
                    ${sizes.map(size => `
                        <button type="button" class="size-option" data-size="${size}">
                            ${size}
                        </button>
                    `).join("")}
                </div>

                <p class="size-help">Please select a size before adding this item to your bag.</p>

                <button class="checkout-button detail-add-button" id="detailAddButton">
                    ADD TO YOUR BAG ↗
                </button>
            </div>
        </div>
    `;

    showModal("productModal");
}

document.getElementById("productGrid").addEventListener("click", event => {
    const button = event.target.closest("[data-view]");
    if (button) openProduct(button.dataset.view);
});

document.getElementById("productGrid").addEventListener("keydown", event => {
    if ((event.key === "Enter" || event.key === " ") &&
        event.target.matches("[data-view]")) {
        event.preventDefault();
        openProduct(event.target.dataset.view);
    }
});

document.getElementById("productDetails").addEventListener("click", event => {
    const sizeButton = event.target.closest("[data-size]");
    if (sizeButton) {
        selectedSize = sizeButton.dataset.size;

        document.querySelectorAll(".size-option").forEach(button => {
            button.classList.toggle("selected", button === sizeButton);
        });
    }

    if (event.target.closest("#detailAddButton")) {
        if (!selectedProduct || !selectedSize) {
            showToast("PLEASE SELECT A SIZE FIRST");
            return;
        }

        addToCart(selectedProduct.id, selectedSize);
        closeModal("productModal");
    }
});

// CART

function addToCart(id, size) {
    const existing = cart.find(item =>
        item.id === id && item.size === size
    );

    if (existing) {
        existing.quantity++;
    } else {
        cart.push({id, size, quantity:1});
    }

    saveCart();
    updateCart();
    showToast("ADDED TO YOUR DEMATCH BAG");
}

function changeQuantity(id, size, amount) {
    const item = cart.find(item =>
        item.id === id && item.size === size
    );

    if (!item) return;

    item.quantity += amount;

    if (item.quantity <= 0) {
        cart = cart.filter(cartItem =>
            !(cartItem.id === id && cartItem.size === size)
        );
    }

    saveCart();
    updateCart();
}

function removeFromCart(id, size) {
    cart = cart.filter(item =>
        !(item.id === id && item.size === size)
    );

    saveCart();
    updateCart();
    showToast("PRODUCT REMOVED");
}

function getSubtotal() {
    return cart.reduce((total, item) => {
        const product = getProduct(item.id);
        return total + (product ? product.price * item.quantity : 0);
    }, 0);
}

function updateCart() {
    const count = cart.reduce((total, item) => total + item.quantity, 0);
    const subtotal = getSubtotal();

    document.getElementById("cartCount").textContent = count;
    document.getElementById("cartTotal").textContent = money(subtotal);

    const cartItems = document.getElementById("cartItems");

    if (!cart.length) {
        cartItems.innerHTML = `
            <div class="empty-products">
                <h3>YOUR BAG IS EMPTY.</h3>
                <p>Discover your next favourite style.</p>
            </div>`;
        return;
    }

    cartItems.innerHTML = cart.map(item => {
        const product = getProduct(item.id);
        if (!product) return "";

        return `
            <div class="cart-item">
                <img src="${product.image}" alt="${product.name}">

                <div class="cart-item-info">
                    <h4>${product.name}</h4>
                    <p>${money(product.price)}</p>
                    <p class="cart-size">SIZE: ${item.size}</p>

                    <div class="quantity-controls">
                        <button data-decrease="${product.id}" data-item-size="${item.size}">−</button>
                        <span>${item.quantity}</span>
                        <button data-increase="${product.id}" data-item-size="${item.size}">+</button>
                        <button class="remove-button" data-remove="${product.id}" data-item-size="${item.size}">REMOVE</button>
                    </div>
                </div>
            </div>`;
    }).join("");
}

document.getElementById("cartItems").addEventListener("click", event => {
    const increase = event.target.closest("[data-increase]");
    const decrease = event.target.closest("[data-decrease]");
    const remove = event.target.closest("[data-remove]");

    if (increase) {
        changeQuantity(Number(increase.dataset.increase), increase.dataset.itemSize, 1);
    }

    if (decrease) {
        changeQuantity(Number(decrease.dataset.decrease), decrease.dataset.itemSize, -1);
    }

    if (remove) {
        removeFromCart(Number(remove.dataset.remove), remove.dataset.itemSize);
    }
});

// CART OPEN / CLOSE

function openCart() {
    cartPanel.classList.add("show");
    cartOverlay.classList.add("show");
    document.body.style.overflow = "hidden";
}

function closeCart() {
    cartPanel.classList.remove("show");
    cartOverlay.classList.remove("show");
    document.body.style.overflow = "";
}

document.getElementById("openCart").addEventListener("click", openCart);
document.getElementById("closeCart").addEventListener("click", closeCart);
cartOverlay.addEventListener("click", closeCart);

// CATEGORY FILTERS

document.querySelectorAll("[data-filter]").forEach(button => {
    button.addEventListener("click", () => {
        activeCategory = button.dataset.filter;

        document.querySelectorAll("[data-filter]").forEach(filter => {
            filter.classList.toggle("active", filter === button);
        });

        displayProducts();
    });
});

document.querySelectorAll("[data-category]").forEach(button => {
    button.addEventListener("click", () => {
        activeCategory = button.dataset.category;

        document.querySelectorAll("[data-filter]").forEach(filter => {
            filter.classList.toggle(
                "active",
                filter.dataset.filter === activeCategory
            );
        });

        displayProducts();
        document.getElementById("shop").scrollIntoView({behavior:"smooth"});
    });
});

document.getElementById("searchInput").addEventListener("input", displayProducts);

// MOBILE MENU

document.getElementById("mobileMenu").addEventListener("click", () => {
    document.querySelector(".navigation").classList.toggle("open");
});

document.querySelectorAll(".navigation a").forEach(link => {
    link.addEventListener("click", () => {
        document.querySelector(".navigation").classList.remove("open");
    });
});

// MODAL HELPERS

function showModal(id) {
    document.getElementById(id).classList.add("show");
    document.body.style.overflow = "hidden";
}

function closeModal(id) {
    document.getElementById(id).classList.remove("show");

    const anotherModalOpen = [...document.querySelectorAll(".modal-overlay")]
        .some(modal => modal.classList.contains("show"));

    if (!anotherModalOpen && !cartPanel.classList.contains("show")) {
        document.body.style.overflow = "";
    }
}

document.querySelectorAll("[data-close-modal]").forEach(button => {
    button.addEventListener("click", () => {
        closeModal(button.dataset.closeModal);
    });
});

document.querySelectorAll(".modal-overlay").forEach(overlay => {
    overlay.addEventListener("click", event => {
        if (event.target === overlay) closeModal(overlay.id);
    });
});

document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
        document.querySelectorAll(".modal-overlay.show").forEach(modal => {
            closeModal(modal.id);
        });
        closeCart();
    }
});

// DELIVERY METHOD

const deliveryMethod = document.getElementById("deliveryMethod");
const addressFields = document.getElementById("addressFields");
const deliveryAddress = document.getElementById("deliveryAddress");
const deliveryCity = document.getElementById("deliveryCity");

function updateDeliveryFields() {
    const isDelivery = deliveryMethod.value === "delivery";

    addressFields.classList.toggle("hidden", !isDelivery);
    deliveryAddress.required = isDelivery;
    deliveryCity.required = isDelivery;

    updateCheckoutSummary();
}

deliveryMethod.addEventListener("change", updateDeliveryFields);

// CHECKOUT SUMMARY

function updateCheckoutSummary() {
    const summary = document.getElementById("checkoutSummary");
    const subtotal = getSubtotal();
    const fee = deliveryMethod.value === "delivery" ? DELIVERY_FEE : 0;

    summary.innerHTML = cart.map(item => {
        const product = getProduct(item.id);

        return `
            <div class="summary-product">
                <span>${product.name} · ${item.size} × ${item.quantity}</span>
                <span>${money(product.price * item.quantity)}</span>
            </div>`;
    }).join("");

    document.getElementById("checkoutSubtotal").textContent = money(subtotal);
    document.getElementById("deliveryFee").textContent = money(fee);
    document.getElementById("checkoutTotal").textContent = money(subtotal + fee);
}

// OPEN CHECKOUT

document.getElementById("checkoutButton").addEventListener("click", () => {
    if (!cart.length) {
        showToast("YOUR BAG IS EMPTY");
        return;
    }

    closeCart();
    updateCheckoutSummary();
    showModal("checkoutModal");
});

// VALIDATE AND REVIEW CHECKOUT

document.getElementById("checkoutForm").addEventListener("submit", event => {
    event.preventDefault();

    if (!cart.length) {
        showToast("YOUR BAG IS EMPTY");
        closeModal("checkoutModal");
        return;
    }

    const form = event.currentTarget;

    if (!form.reportValidity()) return;

    const formData = new FormData(form);
    const method = formData.get("deliveryMethod");

    pendingOrder = {
        customer: {
            name: formData.get("customerName").trim(),
            phone: formData.get("phone").trim(),
            email: formData.get("email").trim()
        },
        delivery: {
            method,
            address: method === "delivery" ? formData.get("address").trim() : "",
            city: method === "delivery" ? formData.get("city").trim() : "",
            postalCode: method === "delivery" ? formData.get("postalCode").trim() : ""
        },
        note: formData.get("orderNote").trim(),
        items: cart.map(item => {
            const product = getProduct(item.id);

            return {
                id: product.id,
                name: product.name,
                category: product.category,
                size: item.size,
                quantity: item.quantity,
                unitPrice: product.price,
                lineTotal: product.price * item.quantity
            };
        }),
        subtotal: getSubtotal(),
        deliveryFee: method === "delivery" ? DELIVERY_FEE : 0,
        total: getSubtotal() + (method === "delivery" ? DELIVERY_FEE : 0)
    };

    renderOrderReview();
    closeModal("checkoutModal");
    showModal("reviewModal");
});

// REVIEW

function renderOrderReview() {
    const order = pendingOrder;

    document.getElementById("reviewContent").innerHTML = `
        <div class="review-block">
            <h3>CUSTOMER</h3>
            <p>
                ${escapeHTML(order.customer.name)}<br>
                ${escapeHTML(order.customer.phone)}<br>
                ${escapeHTML(order.customer.email)}
            </p>
        </div>

        <div class="review-block">
            <h3>DELIVERY</h3>
            <p>
                ${order.delivery.method === "delivery" ? "Home delivery" : "Store pickup"}<br>
                ${order.delivery.method === "delivery"
                    ? `${escapeHTML(order.delivery.address)}, ${escapeHTML(order.delivery.city)} ${escapeHTML(order.delivery.postalCode)}`
                    : "Pickup details to be confirmed"}
            </p>
        </div>

        <div class="review-block">
            <h3>ITEMS</h3>
            ${order.items.map(item => `
                <p>
                    ${escapeHTML(item.name)} — ${escapeHTML(item.size)}
                    × ${item.quantity} — ${money(item.lineTotal)}
                </p>
            `).join("")}
        </div>

        ${order.note ? `
            <div class="review-block">
                <h3>ORDER NOTE</h3>
                <p>${escapeHTML(order.note)}</p>
            </div>` : ""}

        <div class="review-total">TOTAL: ${money(order.total)}</div>
    `;
}

// CONFIRM ORDER DETAILS — LOCAL DEMO ONLY

document.getElementById("confirmOrder").addEventListener("click", () => {
    if (!pendingOrder) return;

    const demoReference = "DM-" + Date.now().toString().slice(-8);

    const savedDraft = {
        reference: demoReference,
        createdAt: new Date().toISOString(),
        status: "Draft - payment not completed",
        ...pendingOrder
    };

    // This is a local demonstration only, not a submitted or paid order.
    localStorage.setItem("dematchLastOrderDraft", JSON.stringify(savedDraft));

    cart = [];
    saveCart();
    updateCart();

    document.getElementById("reviewContent").innerHTML = `
        <div class="review-block">
            <h3>ORDER DETAILS SAVED IN THIS BROWSER</h3>
            <p>
                Reference: ${demoReference}<br><br>
                Your order details have been saved locally for testing.
                They have NOT been sent to DEMATCH and no payment has been made.
            </p>
        </div>
    `;

    document.getElementById("confirmOrder").style.display = "none";
    document.getElementById("backToCheckout").textContent = "CLOSE";
    showToast("DEMO ORDER DETAILS SAVED");
});

document.getElementById("backToCheckout").addEventListener("click", () => {
    closeModal("reviewModal");
    document.getElementById("confirmOrder").style.display = "";
    document.getElementById("backToCheckout").textContent = "GO BACK AND EDIT";
});

// SAFE TEXT DISPLAY

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

// TOAST

function showToast(message) {
    const toast = document.getElementById("toast");

    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
        toast.classList.remove("show");
    }, 2500);
}

// YEAR AND INITIAL SETUP

document.getElementById("currentYear").textContent = new Date().getFullYear();

displayProducts();
updateCart();
updateDeliveryFields();
