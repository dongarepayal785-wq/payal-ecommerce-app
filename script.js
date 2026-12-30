
/* =====================================
   PAYAL STORE - PRODUCT DATA
===================================== */

const products = [
    {
        id: 1,
        name: "Notebook",
        price: 120,
        category: "Stationery",
        image: "📓"
    },
    {
        id: 2,
        name: "Pen Pack",
        price: 80,
        category: "Stationery",
        image: "🖊️"
    },
    {
        id: 3,
        name: "Desk Lamp",
        price: 650,
        category: "Electronics",
        image: "💡"
    },
    {
        id: 4,
        name: "Water Bottle",
        price: 250,
        category: "Accessories",
        image: "🧴"
    },
    {
        id: 5,
        name: "Backpack",
        price: 899,
        category: "Accessories",
        image: "🎒"
    },
    {
        id: 6,
        name: "Wireless Mouse",
        price: 499,
        category: "Electronics",
        image: "🖱️"
    },
    {
        id: 7,
        name: "Keyboard",
        price: 799,
        category: "Electronics",
        image: "⌨️"
    },
    {
        id: 8,
        name: "USB Drive",
        price: 399,
        category: "Electronics",
        image: "💾"
    }
];


/* =====================================
   SELECT HTML ELEMENTS
===================================== */

const productsContainer = document.getElementById("products");
const cartItems = document.getElementById("cart-items");
const cartCount = document.getElementById("cart-count");
const emptyCart = document.getElementById("empty-cart");
const cartTable = document.getElementById("cart-table");

const subtotalElement = document.getElementById("cart-subtotal");
const deliveryElement = document.getElementById("delivery-fee");
const grandTotalElement = document.getElementById("grand-total");

const checkoutButton = document.getElementById("checkout-button");
const checkoutDialog = document.getElementById("checkout-dialog");
const checkoutSummary = document.getElementById("checkout-summary");
const closeCheckout = document.getElementById("close-checkout");


/* =====================================
   FORMAT INDIAN CURRENCY
===================================== */

function formatMoney(amount) {

    return amount.toLocaleString("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0
    });

}


/* =====================================
   LOAD CART FROM LOCAL STORAGE
===================================== */

function loadCart() {

    try {

        const savedCart = JSON.parse(
            localStorage.getItem("payalStoreCart") || "{}"
        );

        if (
            !savedCart ||
            typeof savedCart !== "object" ||
            Array.isArray(savedCart)
        ) {
            return {};
        }

        const validCart = {};

        Object.entries(savedCart).forEach(function(entry) {

            const id = Number(entry[0]);
            const quantity = entry[1];

            const productExists = products.some(function(product) {
                return product.id === id;
            });

            if (
                productExists &&
                Number.isInteger(quantity) &&
                quantity > 0
            ) {
                validCart[id] = quantity;
            }

        });

        return validCart;

    } catch (error) {

        console.error("Could not load cart:", error);

        return {};

    }

}


// Store cart in one object
let cart = loadCart();


/* =====================================
   SAVE CART
===================================== */

function save() {

    try {

        localStorage.setItem(
            "payalStoreCart",
            JSON.stringify(cart)
        );

    } catch (error) {

        console.error("Could not save cart:", error);

    }

}


/* =====================================
   DISPLAY PRODUCTS
===================================== */

function renderProducts() {

    productsContainer.replaceChildren();

    products.forEach(function(product) {

        const card = document.createElement("article");
        card.className = "product-card";

        const visual = document.createElement("div");
        visual.className = "product-visual";
        visual.textContent = product.image;

        const name = document.createElement("h3");
        name.className = "product-name";
        name.textContent = product.name;

        const category = document.createElement("p");
        category.className = "product-category";
        category.textContent = product.category;

        const price = document.createElement("p");
        price.className = "product-price";
        price.textContent = formatMoney(product.price);

        const button = document.createElement("button");
        button.className = "add-to-cart";
        button.textContent = "Add to Cart";
        button.type = "button";

        button.dataset.id = product.id;

        card.append(
            visual,
            name,
            category,
            price,
            button
        );

        productsContainer.append(card);

    });

}


/* =====================================
   ADD PRODUCT TO CART
===================================== */

function addToCart(id) {

    const product = products.find(function(item) {
        return item.id === id;
    });

    if (!product) return;

    cart[id] = (cart[id] || 0) + 1;

    save();
    renderCart();

}


/* =====================================
   CHANGE PRODUCT QUANTITY
===================================== */

function changeQuantity(id, delta) {

    if (!cart[id]) return;

    cart[id] += delta;

    if (cart[id] <= 0) {

        delete cart[id];

    }

    save();
    renderCart();

}


/* =====================================
   REMOVE PRODUCT FROM CART
===================================== */

function removeItem(id) {

    if (!(id in cart)) return;

    delete cart[id];

    save();
    renderCart();

}


/* =====================================
   CALCULATE TOTALS
===================================== */

function totals() {

    const subtotal = Object.keys(cart).reduce(function(sum, id) {

        const product = products.find(function(item) {
            return item.id === Number(id);
        });

        if (!product) return sum;

        return sum + product.price * cart[id];

    }, 0);

    // Delivery is free on orders of ₹500 or more
    const delivery = subtotal > 0 && subtotal < 500 ? 40 : 0;

    return {
        subtotal: subtotal,
        delivery: delivery,
        total: subtotal + delivery
    };

}


/* =====================================
   RENDER SHOPPING CART
===================================== */

function renderCart() {

    cartItems.replaceChildren();

    const totalQuantity = Object.values(cart).reduce(
        function(sum, quantity) {
            return sum + quantity;
        },
        0
    );

    cartCount.textContent = totalQuantity;

    // Show empty cart message
    emptyCart.hidden = totalQuantity > 0;

    // Show table only when cart has items
    cartTable.hidden = totalQuantity === 0;

    // Display cart products
    Object.keys(cart).forEach(function(id) {

        const product = products.find(function(item) {
            return item.id === Number(id);
        });

        if (!product) return;

        const quantity = cart[id];
        const lineTotal = product.price * quantity;

        const row = document.createElement("tr");

        // Product name
        const nameCell = document.createElement("td");
        nameCell.textContent = product.name;

        // Product price
        const priceCell = document.createElement("td");
        priceCell.textContent = formatMoney(product.price);

        // Quantity controls
        const quantityCell = document.createElement("td");

        const controls = document.createElement("div");
        controls.className = "quantity-control";

        const decreaseButton = document.createElement("button");
        decreaseButton.className = "quantity-btn";
        decreaseButton.textContent = "-";
        decreaseButton.type = "button";
        decreaseButton.dataset.action = "decrease";
        decreaseButton.dataset.id = id;
        decreaseButton.setAttribute("aria-label", "Decrease quantity");

        const quantityText = document.createElement("span");
        quantityText.textContent = quantity;

        const increaseButton = document.createElement("button");
        increaseButton.className = "quantity-btn";
        increaseButton.textContent = "+";
        increaseButton.type = "button";
        increaseButton.dataset.action = "increase";
        increaseButton.dataset.id = id;
        increaseButton.setAttribute("aria-label", "Increase quantity");

        controls.append(
            decreaseButton,
            quantityText,
            increaseButton
        );

        quantityCell.append(controls);

        // Line total
        const totalCell = document.createElement("td");
        totalCell.textContent = formatMoney(lineTotal);

        // Remove button
        const removeCell = document.createElement("td");

        const removeButton = document.createElement("button");
        removeButton.className = "remove-btn";
        removeButton.textContent = "Remove";
        removeButton.type = "button";
        removeButton.dataset.action = "remove";
        removeButton.dataset.id = id;

        removeCell.append(removeButton);

        // Add cells to row
        row.append(
            nameCell,
            priceCell,
            quantityCell,
            totalCell,
            removeCell
        );

        cartItems.append(row);

    });


    // Update subtotal, delivery and grand total
    const result = totals();

    subtotalElement.textContent = formatMoney(result.subtotal);

    deliveryElement.textContent = formatMoney(result.delivery);

    grandTotalElement.textContent = formatMoney(result.total);

    // Disable checkout if cart is empty
    checkoutButton.disabled = totalQuantity === 0;

}


/* =====================================
   PRODUCT BUTTON EVENT LISTENER
===================================== */

productsContainer.addEventListener("click", function(event) {

    const button = event.target.closest("button.add-to-cart");

    if (!button) return;

    const id = Number(button.dataset.id);

    addToCart(id);

});


/* =====================================
   CART BUTTON EVENT LISTENER
===================================== */

cartItems.addEventListener("click", function(event) {

    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const id = Number(button.dataset.id);

    if (button.dataset.action === "increase") {

        changeQuantity(id, 1);

    }

    if (button.dataset.action === "decrease") {

        changeQuantity(id, -1);

    }

    if (button.dataset.action === "remove") {

        removeItem(id);

    }

});


/* =====================================
   CHECKOUT PREVIEW
===================================== */

checkoutButton.addEventListener("click", function() {

    if (Object.keys(cart).length === 0) return;

    checkoutSummary.replaceChildren();

    Object.keys(cart).forEach(function(id) {

        const product = products.find(function(item) {
            return item.id === Number(id);
        });

        if (!product) return;

        const item = document.createElement("p");

        item.textContent =
            product.name +
            " x " +
            cart[id] +
            " = " +
            formatMoney(product.price * cart[id]);

        checkoutSummary.append(item);

    });

    const result = totals();

    const subtotalText = document.createElement("p");
    subtotalText.textContent =
        "Subtotal: " + formatMoney(result.subtotal);

    const deliveryText = document.createElement("p");
    deliveryText.textContent =
        "Delivery Fee: " + formatMoney(result.delivery);

    const totalText = document.createElement("h3");
    totalText.textContent =
        "Grand Total: " + formatMoney(result.total);

    checkoutSummary.append(
        subtotalText,
        deliveryText,
        totalText
    );

    // Open checkout preview without taking payment
    checkoutDialog.showModal();

});


// Close checkout preview
closeCheckout.addEventListener("click", function() {

    checkoutDialog.close();

});


/* =====================================
   INITIALIZE APPLICATION
===================================== */

// Display products and saved cart on page load
renderProducts();
renderCart();
