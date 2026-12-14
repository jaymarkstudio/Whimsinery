/* =========================
   ELEMENTS
========================= */

// CATEGORY VIEW
const categoryView = document.getElementById("categoryView");

// COLLECTIONS
const buttonPinsCollection = document.getElementById("buttonPinsCollection");
const acrylicKeychainsCollection = document.getElementById("acrylicKeychainsCollection");
const stickerSheetsCollection = document.getElementById("stickerSheetsCollection");

// BACK BUTTONS
const backToCategories = document.getElementById("backToCategories");
const backFromKeychains = document.getElementById("backFromKeychains");
const backFromStickers = document.getElementById("backFromStickers");

// MODAL
const productModal = document.getElementById("productModal");
const modalClose = document.getElementById("modalClose");

// CARDS
const categoryCards = document.querySelectorAll(".product-card");
const designCards = document.querySelectorAll(".design-card");


/* =========================
   OPEN PRODUCT CATEGORY
========================= */

categoryCards.forEach(card => {

    card.addEventListener("click", () => {

        const category = card.dataset.category;

        if (category === "button-pins") {
            categoryView.style.display = "none";
            buttonPinsCollection.style.display = "block";

            buttonPinsCollection.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });

            return;
        }

        if (category === "acrylic-keychains") {
            categoryView.style.display = "none";
            acrylicKeychainsCollection.style.display = "block";

            acrylicKeychainsCollection.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });

            return;
        }

        if (category === "sticker-sheets") {
            categoryView.style.display = "none";
            stickerSheetsCollection.style.display = "block";

            stickerSheetsCollection.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });

            return;
        }

    });

});


/* =========================
   OPEN PRODUCT DESIGN
========================= */

designCards.forEach(card => {

    card.addEventListener("click", () => {

        const designName = card.dataset.design;
        const designImage = card.querySelector("img");

        const collection = card.closest(".collection-view");

        let detailsId = "";

        if (collection.id === "buttonPinsCollection") {
            detailsId = "button-pins";
        }

        else if (collection.id === "acrylicKeychainsCollection") {
            detailsId = "acrylic-keychains";
        }

        else if (collection.id === "stickerSheetsCollection") {
            detailsId = "sticker-sheets";
        }

        const selectedDetails = document.getElementById(detailsId);

        const detailsTitle = selectedDetails.querySelector(".details-content h2");
        const detailsImage = selectedDetails.querySelector(".details-image img");

        // UPDATE DESIGN INFORMATION
        detailsTitle.textContent = designName;
        detailsImage.setAttribute("src", designImage.getAttribute("src"));
        detailsImage.alt = designName;
        // START EVERY DESIGN WITH A CLEAN FORM
        selectedDetails.querySelectorAll('input[type="radio"]').forEach(input => {
            input.checked = false;
        });
        selectedDetails.querySelectorAll("textarea").forEach(box => {
            box.value = "";
        });
        const quantityBox = selectedDetails.querySelector(".quantity-value");
        if (quantityBox) {
            quantityBox.textContent = "1";
        }

        // SAVE DESIGN CODE
        selectedDetails.dataset.designCode = card.dataset.code || "";

        // SHOW PRODUCT DETAILS
        document.querySelectorAll(".product-details").forEach(detail => {
            detail.classList.remove("active");
        });

        selectedDetails.classList.add("active");

        productModal.classList.add("show");

        // HIDE NAVBAR WHILE MODAL IS OPEN
        document.body.classList.add("modal-open");
        document.body.classList.add("product-detail-open");
        document.body.style.overflow = "hidden";

    });

});


/* =========================
   CLOSE PRODUCT MODAL
========================= */

function closeProductModal() {

    productModal.classList.remove("show");

    // SHOW NAVBAR AGAIN
    document.body.classList.remove("modal-open");

    document.body.style.overflow = "";
    document.body.classList.remove("product-detail-open");
}


// CLOSE BUTTON
modalClose.addEventListener("click", closeProductModal);


// CLICK OUTSIDE MODAL
productModal.addEventListener("click", event => {

    if (event.target === productModal) {
        closeProductModal();
    }

});


// ESCAPE KEY
document.addEventListener("keydown", event => {

    if (event.key === "Escape" && productModal.classList.contains("show")) {
        closeProductModal();
    }

});


/* =========================
   BACK TO CATEGORIES
========================= */

// BUTTON PINS
backToCategories.addEventListener("click", () => {

    buttonPinsCollection.style.display = "none";
    categoryView.style.display = "grid";

    categoryView.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

});


// ACRYLIC KEYCHAINS
backFromKeychains.addEventListener("click", () => {

    acrylicKeychainsCollection.style.display = "none";
    categoryView.style.display = "grid";

    categoryView.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

});


// STICKER SHEETS
backFromStickers.addEventListener("click", () => {

    stickerSheetsCollection.style.display = "none";
    categoryView.style.display = "grid";

    categoryView.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

});
