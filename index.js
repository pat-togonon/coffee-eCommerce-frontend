let currentIndex = 0;
const prevArrow = document.getElementById("prev-arrow");
const nextArrow = document.getElementById("next-arrow");
const slides = document.querySelectorAll(".slide");

function showSlide(index) {
  slides.forEach(s => s.classList.remove("active"));
  slides[index].classList.add("active");
}
nextArrow.addEventListener("click", function() {
  currentIndex++;
  if (currentIndex === slides.length) {
    currentIndex = 0;
  }
  showSlide(currentIndex);
})

prevArrow.addEventListener("click", function() {
  currentIndex--;
  if (currentIndex === -1) {
    currentIndex = slides.length - 1;
  }
  showSlide(currentIndex);
})

setInterval(() => {
  currentIndex++;
  if (currentIndex === slides.length) {
    currentIndex = 0;
  }
  showSlide(currentIndex);
}, 5000);

const storeName = document.querySelector("header h1");
storeName.addEventListener("click", function() {
  windowScrollUp();
})

const productsContainer = document.querySelector(".products-container");

let productsData = [];

fetch("/products.json")
  .then(response => response.json())
  .then(data => {
    productsData = data.product;
    // display products
    displayProducts(productsData);
    // attach events
    attachCartEvents();
  })
  .catch(error => console.error("Error loading JSON: ", error));
  // need a better error handling cos this would look unprofessional

  function displayProducts(productsData) {
    productsData.forEach(p => {
      productsContainer.innerHTML +=
      `
        <div class="card">
          <div class="card-image-discount">
            <img src=${p.productImage} />
            ${p.percentDiscount > 0 ? `<p>${p.percentDiscount}% OFF</p>` : ''}
          </div>
          <div>
            <h3>${p.name}, ${p.weight}</h3>
            <h4 class="price-on-card">
            ${p.percentDiscount > 0 ? 
              `<span class="slashed-price">$${p.originalPrice.toFixed(2)}</span> $${calculateDiscountedPrice(p.percentDiscount, p.originalPrice)}` 
              :
              `$${p.originalPrice.toFixed(2)}`
            }            
            </h4>
            <p>${p.description}</p>
            <div>
              <p class="roast-grind">${p.roastLevel} Roast${p.grind ? ` | ${p.grind}` : ''}</p>
              <button type="button" class="add-to-cart-btn" data-id="${p.productId}">Add to cart →</button>
            <div>
          </div>
        </div>
      `
    })

  }

  function attachCartEvents() {
   const addToCartBtns = document.querySelectorAll(".add-to-cart-btn");
   addToCartBtns.forEach(btn => {
    btn.addEventListener("click", function() {

      hideModal();
      
      const productId = this.dataset.id;
      if (!productId) {
        alert("Invalid product. Please shop other products.")
        return;
      }

      const product = productsData.find(p => p.productId == productId);
      if (!product) {
        alert("Invalid product. Please shop other products.")
        return;
      }

      let cartProducts = JSON.parse(localStorage.getItem("cart"));
      if (!cartProducts) {
        cartProducts = [];
      }

      let productInCart = cartProducts.find(p => p.productId == productId);

      if (productInCart) {
        alert(`${product.name} is already in your cart.`);
        return;
      } else {
        alert(`${product.name} is added to your cart.`);
      }

      cartProducts.push({ ...product, quantity: 1 });
      localStorage.setItem("cart", JSON.stringify(cartProducts));

    })
   })
  }


  const year = document.getElementById("year");
  year.textContent = new Date().getFullYear();

  const cart = document.getElementById("cart");
  const modalOverlay = document.getElementById("modal-overlay");

  document.addEventListener("keydown", function(e) {
    if (e.key === "Escape") {
      hideModal();
    }
  })

  cart.addEventListener("click", function() {
    showModal();
    showCartDetails();

  })

  function windowScrollUp() {
    window.scrollTo({
      top: 0,
      behavior: "smooth"
    })
  }
  function showModal() {
    if (!modalOverlay.classList.contains("hidden")) {
      windowScrollUp();
      return;
    }

    modalOverlay.classList.remove("hidden");
    windowScrollUp();
  }

  function hideModal() {
    if (!modalOverlay.classList.contains("hidden")) {
      modalOverlay.classList.add("hidden");
      windowScrollUp();
    }
  }

  function showCartDetails() {
    const cartProducts = JSON.parse(localStorage.getItem("cart"));
    if (!cartProducts || cartProducts.length == 0) {
      emptyCartDetails();
      attachEmptyCartEvents();
    } else {
      cartDetails(cartProducts);

      const productRow = document.querySelectorAll(".product-row");
      productRow.forEach(p => {
        const quantityCell = p.querySelector(".quantity");
        const productIdCell = p.querySelector(".product-id");
        const productId = productIdCell.textContent;
        quantityCell.innerHTML += setQuantity(productId);
        const addQty = quantityCell.querySelector(".addQty");
        const lessQty = quantityCell.querySelector(".lessQty");
        const qtyCell = quantityCell.querySelector(".qty");
        attachQuantityAndPriceEvents(addQty, qtyCell, lessQty, p, productId);
        const removeItem = quantityCell.querySelector(".remove-item");
        attachRemoveItemEvent(productId, removeItem, p, qtyCell);
                

      })
      addShoppingEvent();

      updateTotalPrice();
      addCheckoutEvent();
      
  }
}

  function updateTotalPrice() {
    const totalPrice = document.getElementById("total");
    totalPrice.textContent = `$${calculateTotalPrice()}`;
  }
  function calculateTotalPrice() {
    const subTotal = document.querySelectorAll(".sub-total");
    let totalPrice = 0;
    subTotal.forEach(s => {
      totalPrice += parseFloat(s.textContent);
    })

    return totalPrice.toFixed(2);
  }
     
  function emptyCartDetails() {
    modalOverlay.innerHTML = `
      <div id="empty-cart-div">
        <h2>Your Cart</h2> 
        <p>There are no items in your cart.</p>
        <button type="button" id="empty-cart-btn">Find Your Perfect Roast →</button>
      </div>
    `
  }

  function attachEmptyCartEvents() {
    const emptyCartButton = document.getElementById("empty-cart-btn");

    emptyCartButton.addEventListener("click", function() {
      modalOverlay.classList.add("hidden");
    })
}

function cartDetails(cartProducts) {

    modalOverlay.innerHTML = `
    <div id="cart-details-div">
      <h2>Your Cart</h2>
      <p>Number of items in your cart: <span id="cart-qty">${cartProducts.length}</span></p>
        <table id="cart-table">
          <tr>
            <th></th>
            <th class="hide-on-smallest">Price</th>
            <th>Quantity</th>
            <th>Subtotal</th>
          </tr>
          ${cartProducts.map(p => 
            `
            </tr>
            <tr class="product-row">
              <td>
                ${showProductDetails(p)}
                <span class="hidden product-id">${p.productId}</span>
              </td>
              <td class="hide-on-smallest">
                $<span class="price">${calculateDiscountedPrice(p.percentDiscount, p.originalPrice)}</span>
              </td>
              <td class="quantity">              
              </td>
              <td>
                $<span class="sub-total">${(p.quantity * calculateDiscountedPrice(p.percentDiscount, p.originalPrice)).toFixed(2)}</span>
              </td>

            </tr>
            `          
          ).join("")}
        </table>
      
        <div id="total-amount-display">
          Total amount to pay: <span id="total"></span>
        </div>
        <div id="cart-buttons">
          <button type="button" id="checkout-btn">Checkout → </button>
          <button type="button" id="continue-shopping-btn">Continue shopping</button>
        </div>
              
    </div>  
  `  
}

function showProductDetails(product) {
  return `
    <div class="card cart-card">
      <img src=${product.productImage} class="cart-img"/>
      <h3>${product.name}, ${product.weight}</h3>
      ${product.percentDiscount > 0 ? `<span class="slashed-price">$${product.originalPrice.toFixed(2)}</span> $${calculateDiscountedPrice(product.percentDiscount, product.originalPrice)}` : `$${product.originalPrice.toFixed(2)}`}
    <div>
  
  `
}
  
function calculateDiscountedPrice(percentDiscount, originalPrice) {
  return (originalPrice * (100 - percentDiscount)/100).toFixed(2);
}

function setQuantity(productId) {
  const cartProducts = JSON.parse(localStorage.getItem("cart"));
  const product = cartProducts.find(c => c.productId == productId);

  return `
    <div class="quantity-div">
      <button class="addQty">+</button>
      <span class="qty">${product.quantity}</span>
      <button class="lessQty">–</button>
      <p class="remove-item">Remove item</p>
    </div>
  `
}

function attachQuantityAndPriceEvents(addQty, qtyCell, lessQty, productRow, productId) {
  const priceCell = productRow.querySelector(".price");
  let price = parseFloat(priceCell.textContent);
  const subTotalCell = productRow.querySelector(".sub-total");  
  let qty = parseInt(qtyCell.textContent);
  
  addQty.addEventListener("click", function() {
    qty++;
    qtyCell.textContent = qty;
    calculateSubTotal(qty, price, subTotalCell);
    updateQuantityOnJSON(productId, qty);
    updateTotalPrice();
  })

  lessQty.addEventListener("click", function() {
    qty--;
    if (parseInt(qtyCell.textContent) == 1) {
      qty = 1;
      alert("Want to delete this item in your cart? Please click 'Remove item'.");
    }
    qtyCell.textContent = qty;
    calculateSubTotal(qty, price, subTotalCell);
    updateQuantityOnJSON(productId, qty);
    updateTotalPrice();
  })
  
}

function calculateSubTotal(quantity, price, subTotalCell) {
  let subTotal = (quantity * price).toFixed(2);
  subTotalCell.textContent = subTotal;
}

function updateQuantityOnJSON(productId, qty) {
  let cartProducts = JSON.parse(localStorage.getItem("cart"));
  let product = cartProducts.find(c => c.productId == productId);
  product = { ...product, quantity: qty };
  cartProducts = cartProducts.map(c => c.productId == productId ? product : c);
  localStorage.setItem("cart", JSON.stringify(cartProducts));
}


// close cart


function addShoppingEvent() {
  const continueShoppingButton = document.getElementById("continue-shopping-btn"); 

  continueShoppingButton.addEventListener("click", function() {
    hideModal();
  })
}

function addCheckoutEvent() {
  const checkoutButton = document.getElementById("checkout-btn");
  
  checkoutButton.addEventListener("click", function() {
    modalOverlay.innerHTML = `
      <div id="checkout">
        <h2>Checkout</h2>
        <div></div>
        <p>Total amount to pay:</p>
        <p id="total-display-price-checkout">$${calculateTotalPrice()}</p>    
      </div>
    `
    windowScrollUp();
  })  
}

function attachRemoveItemEvent(productId, removeItem, productRow, qtyCell) {

  removeItem.addEventListener("click", function() {
    qtyCell.textContent = 0;
    const subTotalCell = productRow.querySelector(".sub-total");  
    subTotalCell.textContent = 0;
    let cartProducts = JSON.parse(localStorage.getItem("cart"));
    cartProducts = cartProducts.filter(c => Number(c.productId) !== Number(productId));
    localStorage.setItem("cart", JSON.stringify(cartProducts));
    productRow.classList.add("hidden");    
    updateTotalPrice();
    windowScrollUp();

    const itemCountInCart = document.getElementById("cart-qty");
    const itemCount = parseInt(cartProducts.length);
    itemCountInCart.textContent = itemCount;
    showEmptyCartModal(itemCount);
  })
}

function showEmptyCartModal(itemCount) {
  if (itemCount == 0) {
      emptyCartDetails();
      attachEmptyCartEvents();
  }
}
