/* =========================
   ELEMENTS
========================= */

const cartButton = document.getElementById("cartButton");
const cartBadge = document.getElementById("cartBadge");

const cartOverlay = document.getElementById("cartOverlay");
const cartPanel = document.getElementById("cartPanel");

const cartBody = document.getElementById("cartBody");
const cartFoot = document.getElementById("cartFoot");

const toast = document.getElementById("toast");

const cartProductModal = document.getElementById("productModal");


/* =========================
   SETTINGS
========================= */

// Messenger link used after the order message is copied.
const MESSENGER_URL = "https://www.facebook.com/messages/t/1336559716215386";

// Local storage key
const CART_STORAGE_KEY = "whimsineryCart";


/* =========================
   CART DATA
========================= */

let cart = [];

try {
    cart = JSON.parse(localStorage.getItem(CART_STORAGE_KEY)) || [];
} catch (error) {
    cart = [];
}

if (!Array.isArray(cart)) {
    cart = [];
}

// Older saved carts stored full URLs for images; keep only the relative path.
cart.forEach(item => {
    if (item && typeof item.image === "string" && /^(https?|file):/i.test(item.image)) {
        const match = decodeURI(item.image).match(/image\/.*$/i);
        item.image = match ? match[0].replace(/ /g, "%20") : item.image;
    }
});


/* =========================
   SAVE CART
========================= */

function saveCart() {

    localStorage.setItem(
        CART_STORAGE_KEY,
        JSON.stringify(cart)
    );

}


/* =========================
   FORMAT PRICE
========================= */

function formatPrice(price) {

    return "₱" + Number(price).toFixed(2);

}


/* =========================
   ESCAPE HTML
========================= */

function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, character => {

        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return entities[character];

    });

}


/* =========================
   TOAST MESSAGE
========================= */

let toastTimer;

function showToast(message) {

    toast.textContent = message;

    toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {

        toast.classList.remove("show");

    }, 2500);

}


/* =========================
   CART TOTAL
========================= */

function getCartTotal() {

    return cart.reduce((total, item) => {

        return total + (item.price * item.quantity);

    }, 0);

}


function getCartQuantity() {

    return cart.reduce((total, item) => {

        return total + item.quantity;

    }, 0);

}


/* =========================
   UPDATE CART BADGE
========================= */

function updateCartBadge() {

    const quantity = getCartQuantity();

    cartBadge.textContent = quantity;

    cartBadge.hidden = quantity === 0;

}


/* =========================
   OPEN CART
========================= */

function openCart() {

    // Close product modal if open
   if (cartProductModal.classList.contains("show")) {

    cartProductModal.classList.remove("show");

    document.body.classList.remove("modal-open");

}

    document.body.classList.remove("product-detail-open");

    cartOverlay.classList.add("active");
    cartPanel.classList.add("active");

    cartPanel.inert = false;

    document.body.style.overflow = "hidden";

    renderCart();

}


/* =========================
   CLOSE CART
========================= */

function closeCart() {

    cartOverlay.classList.remove("active");
    cartPanel.classList.remove("active");

    cartPanel.inert = true;

    document.body.style.overflow = "";

    renderCart();

}


/* =========================
   CART BUTTON EVENTS
========================= */

cartButton.addEventListener("click", openCart);

cartOverlay.addEventListener("click", closeCart);

document.addEventListener("click", event => {

    const closeButton = event.target.closest('[data-act="close"]');

    if (closeButton) {
        closeCart();
    }

});


document.addEventListener("keydown", event => {

    if (
        event.key === "Escape" &&
        cartPanel.classList.contains("active")
    ) {

        closeCart();

    }

});


/* =========================
   PRODUCT CONFIGURATION
========================= */

const productConfig = {

    "button-pins": {
        name: "Button Pins",
        optionNames: ["Size", "Texture"],
        noteId: "pinNotes"
    },

    "acrylic-keychains": {
        name: "Acrylic Keychains",
        optionNames: ["Attachment"],
        noteId: "keychainNotes"
    },

    "sticker-sheets": {
        name: "Sticker Sheets",
        optionNames: ["Finish"],
        noteId: "stickerNotes"
    }

};


/* =========================
   ADD-TO-CART CONTROLS
========================= */

// Add quantity and Add to Cart controls
// inside every product details section.

document.querySelectorAll(".product-details").forEach(details => {

    const controls = document.createElement("div");

    controls.className = "add-to-cart-bar";

    controls.innerHTML = `

        <div class="cart-quantity">

            <button
                type="button"
                class="quantity-minus"
                data-act="minus">
                −
            </button>

            <span class="quantity-value">1</span>

            <button
                type="button"
                class="quantity-plus"
                data-act="plus">
                +
            </button>

        </div>

        <button
            type="button"
            class="add-to-cart-button"
            data-act="add">
            Add to Cart 
        </button>

        <button
            type="button"
            class="view-cart-button"
            data-act="view-cart">
            View Cart
        </button>

    `;

    details.querySelector(".details-content").appendChild(controls);

});


/* =========================
   GET PRODUCT INFORMATION
========================= */

function getSelectedProduct(details) {

    const productId = details.id;

    const config = productConfig[productId];

    if (!config) {
        return null;
    }

    const designName = details.querySelector(
        ".details-content h2"
    ).textContent.trim();

    const designCode = details.dataset.designCode || "";

    const image = details.querySelector(
        ".details-image img"
    ).getAttribute("src");

    const options = {};

    let price = 0;

    // Get selected options
    for (const optionName of config.optionNames) {

        const selectedOption = details.querySelector(
            `.option-group[data-group="${optionName}"] input:checked`
        );

        if (!selectedOption) {

            showToast(`Please choose your ${optionName.toLowerCase()}.`);

            return null;

        }

        options[optionName] = selectedOption.value;

        // Get price from selected option
        if (selectedOption.dataset.price) {

            price = Number(selectedOption.dataset.price);

        }

    }

    // Sticker sheet fixed price
    if (productId === "sticker-sheets") {

        price = Number(details.dataset.basePrice);

    }

    const notes = document.getElementById(
        config.noteId
    ).value.trim();

    return {

        productId,
        productName: config.name,
        designName,
        designCode,
        image,
        options,
        notes,
        price

    };

}


/* =========================
   ADD PRODUCT TO CART
========================= */

function addToCart(details) {

    const product = getSelectedProduct(details);

    if (!product) {
        return;
    }

    const quantityElement = details.querySelector(
        ".quantity-value"
    );

    const quantity = Number(quantityElement.textContent);

    // Identify identical product selections
    const existingItem = cart.find(item => {

        return (
            item.productId === product.productId &&
            item.designName === product.designName &&
            item.designCode === product.designCode &&
            JSON.stringify(item.options) === JSON.stringify(product.options) &&
            item.notes === product.notes
        );

    });

    if (existingItem) {

        existingItem.quantity += quantity;

    } else {

        cart.push({

            ...product,
            quantity

        });

    }

    saveCart();

    updateCartBadge();

    renderCart();

    showToast("Added to your cart!");

    // Reset quantity
    quantityElement.textContent = "1";

}


/* =========================
   RENDER CART
========================= */

function renderCart() {

    updateCartBadge();

    if (cart.length === 0) {

        cartBody.innerHTML = `

            <div class="empty-cart">

                <h3>Your cart is feeling a little empty!</h3>

                <p>
                    Discover something cute from our little collection.
                </p>

                <button type="button" data-act="continue">
                    Continue Shopping
                </button>

            </div>

        `;

        cartFoot.innerHTML = "";

        return;

    }


    cartBody.innerHTML = cart.map((item, index) => {

        const options = Object.entries(item.options)
            .map(([name, value]) => `
                <p>
                    <strong>${escapeHTML(name)}:</strong>
                    ${escapeHTML(value)}
                </p>
            `)
            .join("");

        return `

            <div class="cart-item">

                <img
                    src="${escapeHTML(item.image)}"
                    alt="${escapeHTML(item.designName)}">

                <div class="cart-item-info">

                    <h4>${escapeHTML(item.productName)}</h4>

                    <p>${escapeHTML(item.designName)}</p>

                    ${options}

                    ${
                        item.notes
                        ? `<p><strong>Notes:</strong> ${escapeHTML(item.notes)}</p>`
                        : ""
                    }

                    <p>
                        ${formatPrice(item.price)} each
                    </p>

                    <div class="cart-item-controls">

                        <button
                            type="button"
                            data-act="decrease"
                            data-index="${index}">
                            −
                        </button>

                        <span>${item.quantity}</span>

                        <button
                            type="button"
                            data-act="increase"
                            data-index="${index}">
                            +
                        </button>

                        <button
                            type="button"
                            class="remove-item"
                            data-act="remove"
                            data-index="${index}">
                            Remove
                        </button>

                    </div>

                    <p>
                        <strong>
                            Subtotal: ${formatPrice(item.price * item.quantity)}
                        </strong>
                    </p>

                </div>

            </div>

        `;

    }).join("");


    cartFoot.innerHTML = `

        <div class="cart-total-row">

            <span>Total Items</span>

            <span>${getCartQuantity()}</span>

        </div>

        <div class="cart-total-row">

            <span>Subtotal</span>

            <span>${formatPrice(getCartTotal())}</span>

        </div>

        <button type="button" data-act="checkout">
            Order Now 
        </button>

        <p style="font-size: 12px; margin-top: 10px; text-align: center;">
            Shipping fee is not yet included.
        </p>

    `;

}


/* =========================
   CART ITEM ACTIONS
========================= */

cartPanel.addEventListener("click", event => {

    const button = event.target.closest("[data-act]");

    if (!button) {
        return;
    }

    const action = button.dataset.act;

    const index = Number(button.dataset.index);


    // Continue shopping
    if (action === "continue") {

        closeCart();

        return;

    }


    // Increase quantity
    if (action === "increase") {

        cart[index].quantity++;

        saveCart();

        renderCart();

        return;

    }


    // Decrease quantity
    if (action === "decrease") {

        cart[index].quantity--;

        if (cart[index].quantity <= 0) {

            cart.splice(index, 1);

        }

        saveCart();

        renderCart();

        return;

    }


    // Remove item
    if (action === "remove") {

        cart.splice(index, 1);

        saveCart();

        renderCart();

        showToast("Item removed from cart.");

        return;

    }


    // Checkout
    if (action === "checkout") {

        renderCheckout();

        return;

    }


    // Back to cart
    if (action === "back-to-cart") {

        renderCart();

        return;

    }

});


/* =========================
   CHECKOUT SUMMARY
========================= */

function getOrderSummary() {

    return cart.map(item => {

        const options = Object.entries(item.options)
            .map(([name, value]) => `${name}: ${value}`)
            .join(" | ");

        return `

            <div class="summary-item">

                <div>

                    <strong>${escapeHTML(item.designName)}</strong>

                    <p>${escapeHTML(item.productName)}</p>

                    <p>${escapeHTML(options)}</p>

                    <p>Quantity: ${item.quantity}</p>

                    ${
                        item.notes
                        ? `<p>Notes: ${escapeHTML(item.notes)}</p>`
                        : ""
                    }

                </div>

                <strong>
                    ${formatPrice(item.price * item.quantity)}
                </strong>

            </div>

        `;

    }).join("");

}


/* =========================
   CHECKOUT VIEW
========================= */

function renderCheckout() {

    cartFoot.innerHTML = "";

    cartBody.innerHTML = `

        <div class="checkout-view active">

           <button
              type="button"
              class="back-to-cart-button"
              data-act="back-to-cart">
              <span>←</span>
              Back to Cart
              </button>
 
            <h2>Complete Your Order</h2>

            <p>
                Please review your order and provide your customer details.
            </p>


            <div class="order-summary">

                <h3>Order Summary</h3>

                ${getOrderSummary()}

                <div class="cart-total-row">

                    <strong>Total</strong>

                    <strong>${formatPrice(getCartTotal())}</strong>

                </div>

            </div>


            <form id="customerForm">

                <h3>Customer Details</h3>

                <div>

                    <label for="customerName">
                        Full Name *
                    </label>

                    <input
                        type="text"
                        id="customerName"
                        name="customerName"
                        placeholder="Enter your full name"
                        required>

                </div>


                <div>

                    <label for="customerAddress">
                        Complete Address & Exact Location *
                    </label>

                    <textarea
                        id="customerAddress"
                        name="customerAddress"
                        placeholder="House number, street, barangay, city, province..."
                        required></textarea>

                </div>


                <div>

                    <label for="customerContact">
                        Contact Number *
                    </label>

                    <input
                        type="tel"
                        id="customerContact"
                        name="customerContact"
                        placeholder="09XXXXXXXXX"
                        required>

                </div>


                <div>

                    <label for="customerInstagram">
                        Instagram Account *
                    </label>

                    <input
                        type="text"
                        id="customerInstagram"
                        name="customerInstagram"
                        placeholder="@username"
                        required>

                </div>


                <div class="order-reminders">

                    <h3>Important Order Reminders</h3>

                    <ul>

                        <li>
                            Shipping fees will be shouldered by the customer
                            and are not included in the product prices.
                        </li>

                        <li>
                            No payment is required yet when submitting
                            your order details.
                        </li>

                        <li>
                            WhimSinery will review and finalize your items,
                            quantities, total amount, and shipping fee.
                        </li>

                        <li>
                            Payment instructions will be provided
                            after order confirmation.
                        </li>

                    </ul>

             <div class="order-note-message">

                   <p>Please double-check your information before submitting.</p>

                   <p>
                      Once you click <strong>Prepare Order Message</strong>,
                      your order details will be copied automatically.
                   </p>

                    <p>
                       Simply paste the copied message into WhimSinery Messenger
                       and tap Send to place your order.
                    </p>

                    <p>Thank you for choosing WhimSinery!</p>

             </div>

             </div>


                <button
                    type="submit"
                    class="submit-order-button">

                    Prepare Order Message 

                </button>

            </form>

        </div>

    `;

}



function generateOrderMessage(customer) {

    let message = `HELLO WHIMSINERY! 

I would like to place an order.

CUSTOMER DETAILS

Full Name: ${customer.name}
Complete Address: ${customer.address}
Contact Number: ${customer.contact}
Instagram: ${customer.instagram}


ORDER DETAILS

`;

    cart.forEach((item, index) => {

        message += `${index + 1}. ${item.productName} - ${item.designCode ? `${item.designCode} (${item.designName})` : item.designName}\n`;

        Object.entries(item.options).forEach(([name, value]) => {

            message += `${name}: ${value}\n`;

        });

        if (item.notes) {
            message += `Notes: ${item.notes}\n`;
        }

        message += `Quantity: ${item.quantity}\n`;
        message += `Subtotal: ${formatPrice(item.price * item.quantity)}\n\n`;

    });

    message += `TOTAL ITEMS: ${getCartQuantity()}
ORDER SUBTOTAL: ${formatPrice(getCartTotal())}`;

    return message;

}



/* =========================
   COPY ORDER MESSAGE
========================= */

async function copyOrderMessage(message) {

    try {

        await navigator.clipboard.writeText(message);

        return true;

    } catch (error) {

        const temporaryInput = document.createElement("textarea");

        temporaryInput.value = message;

        temporaryInput.style.position = "fixed";
        temporaryInput.style.opacity = "0";

        document.body.appendChild(temporaryInput);

        temporaryInput.select();

        const copied = document.execCommand("copy");

        temporaryInput.remove();

        return copied;

    }

}


/* =========================
   CUSTOMER FORM SUBMISSION
========================= */

cartPanel.addEventListener("submit", async event => {

    if (event.target.id !== "customerForm") {
        return;
    }

    event.preventDefault();

    if (cart.length === 0) {

        showToast("Your cart is empty.");

        return;

    }

    const form = event.target;

    if (!form.reportValidity()) {
        return;
    }

    const customer = {

        name: form.customerName.value.trim(),

        address: form.customerAddress.value.trim(),

        contact: form.customerContact.value.trim(),

        instagram: form.customerInstagram.value.trim()

    };

    const message = generateOrderMessage(customer);

    const copied = await copyOrderMessage(message);

    if (!copied) {

        showToast("Unable to copy. Please try again.");

        return;

    }

    saveCart();

    renderOrderCopied();

    showToast("Order message copied!");

});


/* =========================
   ORDER COPIED VIEW
========================= */

// A real link is used instead of window.open() because browsers
// (especially Safari on iPhone) block pop-ups opened after an await.
function renderOrderCopied() {

    cartFoot.innerHTML = "";

    cartBody.innerHTML = `

        <div class="order-copied">

            <h2>Your order message is copied!</h2>

            <p>
                Open WhimSinery Messenger, paste the message,
                and tap Send to place your order.
            </p>

            <a
                class="messenger-link"
                href="${MESSENGER_URL}"
                target="_blank"
                rel="noopener noreferrer">
                Open Messenger
            </a>

            <button
                type="button"
                class="order-copied-done"
                data-act="finish-order">
                I've sent my order
            </button>

            <button
                type="button"
                class="order-copied-back"
                data-act="back-to-cart">
                Back to Cart
            </button>

        </div>

    `;

}


/* =========================
   FINISH ORDER
========================= */

cartPanel.addEventListener("click", event => {

    const button = event.target.closest(
        '[data-act="finish-order"]'
    );

    if (!button) {
        return;
    }

    cart = [];

    saveCart();

    updateCartBadge();

    closeCart();

    showToast("Thank you for choosing WhimSinery!");

});


/* =========================
   PRODUCT MODAL CONTROLS
========================= */

document.addEventListener("click", event => {

    const button = event.target.closest("[data-act]");

    if (!button) {
        return;
    }

    const action = button.dataset.act;

    // Find the product details containing the clicked button
    const details = button.closest(".product-details");

    if (!details) {
        return;
    }

    const quantityElement = details.querySelector(
        ".quantity-value"
    );

    let quantity = Number(quantityElement.textContent);


    if (action === "minus") {

        quantity = Math.max(1, quantity - 1);

        quantityElement.textContent = quantity;

    }


    if (action === "plus") {

        quantity++;

        quantityElement.textContent = quantity;

    }


    if (action === "add") {

        addToCart(details);

    }


    if (action === "view-cart") {

        openCart();

    }

});


/* =========================
   INITIAL CART DISPLAY
========================= */

renderCart();

updateCartBadge();
