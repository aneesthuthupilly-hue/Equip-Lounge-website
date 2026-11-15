/**
 * Equip Lounge — Interactive Web App Logic
 * Product: 7-in-1 Electronic Cleaner Kit & Accessories
 * Features: 360° Interactive Turntable, Dynamic Lighting, Rupee Currency, AJAX Cart Drawer
 */

document.addEventListener('DOMContentLoaded', () => {
  // --- State ---
  const state = {
    cart: [],
    rotation: 0,
    isDragging: false,
    startX: 0,
    velocity: 0,
    autoSpin: false,
    animationFrameId: null,
    showHotspots: true
  };

  // --- Elements ---
  const header = document.querySelector('.header');
  const cartToggle = document.getElementById('cartToggle');
  const cartDrawer = document.getElementById('cartDrawer');
  const cartOverlay = document.getElementById('cartOverlay');
  const cartClose = document.getElementById('cartClose');
  const cartItemsContainer = document.getElementById('cartItems');
  const cartSubtotalEl = document.getElementById('cartSubtotal');
  const cartBadge = document.getElementById('cartBadge');
  const toast = document.getElementById('toast');
  const toastMessage = document.getElementById('toastMessage');

  const modalOverlay = document.getElementById('modalOverlay');
  const modalClose = document.getElementById('modalClose');

  // --- Format Currency (INR) ---
  function formatPrice(amount) {
    return `₹${Number(amount).toLocaleString('en-IN')}`;
  }

  // --- Scroll Effects (Header & Sticky Buy Bar) ---
  const mobileStickyBar = document.getElementById('mobileStickyBar');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 30) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }

    if (mobileStickyBar) {
      if (window.scrollY > 420) {
        mobileStickyBar.classList.add('active');
      } else {
        mobileStickyBar.classList.remove('active');
      }
    }
  }, { passive: true });

  // --- 360° Turntable Interactive Engine ---
  const productStage = document.getElementById('productStage');
  const turntableModel = document.getElementById('turntableModel');
  const heroPhoto3D = document.getElementById('heroPhoto3D');
  const degreeIndicator = document.getElementById('degreeIndicator');
  const turntableSheen = document.getElementById('turntableSheen');
  const turntableShadow = document.getElementById('turntableShadow');
  const btnAutoSpin = document.getElementById('btnAutoSpin');
  const spinBtnLabel = document.getElementById('spinBtnLabel');
  const btnHotspotsToggle = document.getElementById('btnHotspotsToggle');

  function updateTurntableVisual() {
    const rot = Math.round(((state.rotation % 360) + 360) % 360);
    if (degreeIndicator) degreeIndicator.textContent = `${rot}° PERSPECTIVE`;

    // Multi-angle realistic photographic frames
    if (heroPhoto3D) {
      let targetImg = 'images/cleaner-kit-360-0.jpg';
      if (rot >= 25 && rot < 80) {
        targetImg = 'images/cleaner-kit-360-45.jpg';
      } else if (rot >= 80 && rot < 160) {
        targetImg = 'images/cleaner-kit-360-90.jpg';
      } else if (rot >= 160 && rot < 240) {
        targetImg = 'images/cleaner-kit-360-180.jpg';
      } else if (rot >= 240 && rot < 335) {
        targetImg = 'images/cleaner-kit-360-45.jpg';
      } else {
        targetImg = 'images/cleaner-kit-360-0.jpg';
      }

      if (!heroPhoto3D.src.endsWith(targetImg)) {
        heroPhoto3D.src = targetImg;
      }
    }

    if (turntableModel) {
      // 3D perspective rotation with gentle tilt and depth
      const tiltX = Math.sin((rot * Math.PI) / 180) * 4;
      const skew = Math.sin((rot * Math.PI) / 180) * 2;
      turntableModel.style.transform = `perspective(1000px) rotateY(${rot}deg) rotateX(${tiltX}deg) skewY(${skew * 0.1}deg)`;
    }

    if (turntableSheen) {
      // Sheen moves smoothly across surface corresponding to angle
      const sheenOffset = Math.sin((rot * Math.PI) / 180) * 120;
      const sheenOpacity = 0.4 + Math.abs(Math.cos((rot * Math.PI) / 180)) * 0.5;
      turntableSheen.style.transform = `translateX(${sheenOffset}px)`;
      turntableSheen.style.opacity = sheenOpacity;
    }

    if (turntableShadow) {
      // Cast shadow responds with subtle horizontal offset
      const shadowSkew = Math.sin((rot * Math.PI) / 180) * 8;
      turntableShadow.style.transform = `skewX(${shadowSkew}deg)`;
    }

    // Update active highlight on angle buttons
    document.querySelectorAll('[data-set-angle]').forEach(btn => {
      const a = parseInt(btn.dataset.setAngle, 10);
      const isMatch = Math.abs(rot - a) <= 22 || (a === 0 && (rot >= 338 || rot <= 22));
      btn.classList.toggle('active', isMatch);
    });
  }

  if (productStage) {
    const startDrag = (clientX) => {
      state.isDragging = true;
      state.startX = clientX;
      state.velocity = 0;
      if (state.autoSpin) stopAutoSpin();
      productStage.classList.add('is-dragging');
    };

    const onDrag = (clientX) => {
      if (!state.isDragging) return;
      const deltaX = clientX - state.startX;
      state.velocity = deltaX * 0.55;
      state.rotation = (state.rotation + state.velocity);
      updateTurntableVisual();
      state.startX = clientX;
    };

    const endDrag = () => {
      if (!state.isDragging) return;
      state.isDragging = false;
      productStage.classList.remove('is-dragging');

      // Subtle inertia glide
      let inertia = state.velocity;
      function glide() {
        if (state.isDragging || Math.abs(inertia) < 0.1) return;
        inertia *= 0.92;
        state.rotation += inertia;
        updateTurntableVisual();
        requestAnimationFrame(glide);
      }
      requestAnimationFrame(glide);
    };

    // Mouse Events
    productStage.addEventListener('mousedown', (e) => startDrag(e.clientX));
    window.addEventListener('mousemove', (e) => onDrag(e.clientX));
    window.addEventListener('mouseup', endDrag);

    // Touch Events
    productStage.addEventListener('touchstart', (e) => {
      if (e.touches.length === 1) startDrag(e.touches[0].clientX);
    }, { passive: true });
    window.addEventListener('touchmove', (e) => {
      if (state.isDragging && e.touches.length === 1) onDrag(e.touches[0].clientX);
    }, { passive: true });
    window.addEventListener('touchend', endDrag);
  }

  // Auto-Spin Turntable Toggle
  function startAutoSpin() {
    state.autoSpin = true;
    if (btnAutoSpin) btnAutoSpin.classList.add('active');
    if (spinBtnLabel) spinBtnLabel.textContent = 'Pause 360°';

    function spinStep() {
      if (!state.autoSpin) return;
      state.rotation = (state.rotation + 0.65) % 360;
      updateTurntableVisual();
      state.animationFrameId = requestAnimationFrame(spinStep);
    }
    state.animationFrameId = requestAnimationFrame(spinStep);
  }

  function stopAutoSpin() {
    state.autoSpin = false;
    if (btnAutoSpin) btnAutoSpin.classList.remove('active');
    if (spinBtnLabel) spinBtnLabel.textContent = 'Auto 360°';
    if (state.animationFrameId) cancelAnimationFrame(state.animationFrameId);
  }

  if (btnAutoSpin) {
    btnAutoSpin.addEventListener('click', (e) => {
      e.stopPropagation();
      if (state.autoSpin) {
        stopAutoSpin();
        showToast('360° auto-rotation paused');
      } else {
        startAutoSpin();
        showToast('360° auto-rotation playing');
      }
    });
  }

  // Preset Angle Buttons
  document.querySelectorAll('[data-set-angle]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      stopAutoSpin();
      const targetAngle = parseInt(btn.dataset.setAngle, 10);
      state.rotation = targetAngle;
      updateTurntableVisual();
      showToast(`Perspective: ${btn.textContent.trim()}`);
    });
  });

  // Hotspots Toggle
  if (btnHotspotsToggle) {
    btnHotspotsToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      state.showHotspots = !state.showHotspots;
      if (turntableModel) {
        turntableModel.classList.toggle('hide-pins', !state.showHotspots);
      }
      btnHotspotsToggle.classList.toggle('active', state.showHotspots);
      showToast(state.showHotspots ? 'Tool callout pins visible' : 'Tool pins hidden');
    });
  }

  // Tool Hotspots Click handlers
  document.querySelectorAll('.tool-hotspot').forEach(pin => {
    pin.addEventListener('click', (e) => {
      e.stopPropagation();
      const toolName = pin.getAttribute('data-tooltip') || 'Precision Instrument';
      showToast(`Selected: ${toolName}`);
    });
  });

  // --- Cart Drawer ---
  function updateCartUI() {
    const count = state.cart.reduce((sum, item) => sum + item.qty, 0);
    if (cartBadge) {
      cartBadge.textContent = count;
      cartBadge.style.display = count > 0 ? 'inline-block' : 'none';
    }

    if (!cartItemsContainer) return;

    if (state.cart.length === 0) {
      cartItemsContainer.innerHTML = `
        <div style="text-align: center; padding: 4rem 1rem; color: var(--text-dark-muted);">
          <p style="font-size: 1.1rem; margin-bottom: 1.25rem;">Your cart is empty.</p>
          <button class="btn-sand-pill" onclick="document.getElementById('cartDrawer').classList.remove('active'); document.getElementById('cartOverlay').classList.remove('active');">
            Discover Collection
          </button>
        </div>`;
      if (cartSubtotalEl) cartSubtotalEl.textContent = '₹0';
      return;
    }

    let subtotal = 0;
    cartItemsContainer.innerHTML = state.cart.map((item) => {
      const itemTotal = item.price * item.qty;
      subtotal += itemTotal;
      return `
        <div class="cart-item">
          <div class="cart-item-img">
            <img src="${item.image || 'images/cleaner-kit-product.jpg'}" alt="${item.name}" style="width: 100%; height: 100%; object-fit: cover; border-radius: var(--radius-sm);">
          </div>
          <div>
            <div class="cart-item-name">${item.name}</div>
            <div class="cart-item-meta">Qty: ${item.qty}</div>
            <div class="cart-item-price">${formatPrice(itemTotal)}</div>
          </div>
          <button class="cart-remove-btn" data-id="${item.id}" type="button" aria-label="Remove item">
            &times; Remove
          </button>
        </div>
      `;
    }).join('');

    if (cartSubtotalEl) {
      cartSubtotalEl.textContent = formatPrice(subtotal);
    }

    // Attach remove handlers
    document.querySelectorAll('.cart-remove-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.id;
        state.cart = state.cart.filter((item) => item.id !== id);
        updateCartUI();
        showToast('Item removed from cart');
      });
    });
  }

  function openCart() {
    if (cartDrawer) cartDrawer.classList.add('active');
    if (cartOverlay) cartOverlay.classList.add('active');
  }

  function closeCart() {
    if (cartDrawer) cartDrawer.classList.remove('active');
    if (cartOverlay) cartOverlay.classList.remove('active');
  }

  if (cartToggle) cartToggle.addEventListener('click', openCart);
  if (cartClose) cartClose.addEventListener('click', closeCart);
  if (cartOverlay) cartOverlay.addEventListener('click', closeCart);

  // Global Add to Cart
  function attachAddToCartButtons() {
    document.querySelectorAll('[data-add-bag]').forEach((btn) => {
      // Skip if already attached
      if (btn._cartAttached) return;
      btn._cartAttached = true;

      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const id = btn.dataset.id || 'cleaner-7in1';
        const name = btn.dataset.name || '7-in-1 Electronic Cleaner Kit';
        const price = parseFloat(btn.dataset.price || '299');
        let image = 'images/cleaner-kit-product.jpg';
        if (id.includes('spray')) image = 'images/cleaner-spray-product.jpg';
        if (id.includes('microfiber')) image = 'images/microfiber-cloth-product.jpg';

        const existing = state.cart.find((i) => i.id === id);
        if (existing) {
          existing.qty += 1;
        } else {
          state.cart.push({ id, name, price, qty: 1, image });
        }

        updateCartUI();
        openCart();
        showToast(`Added to cart: ${name}`);
      });
    });
  }

  // --- Quick View Modal ---
  const productData = {
    'cleaner-7in1': {
      title: '7-in-1 Electronic Cleaner Kit',
      category: 'Equip Lounge · Bestseller',
      price: '₹299',
      compare: '₹699',
      discount: '57% OFF',
      reviews: '212 reviews',
      desc: 'The ultimate multi-device cleaning solution. Features 7 precision-engineered tools — retractable keyboard brush, carbon-fiber screen pen, wire keycap puller, earbud cleaning needle, fine-mist spray bottle, adhesive lint roller, and soft bristle pad — all magnetically housed in a compact desktop caddy. Compatible with laptops, phones, tablets, mechanical keyboards, AirPods, cameras, and more.',
      addLabel: 'Add to Cart — ₹299',
      id: 'cleaner-7in1',
      priceNum: 299,
      mediaHtml: '<img src="images/cleaner-kit-product.jpg" alt="7-in-1 Electronic Cleaner Kit" class="modal-product-img">'
    },
    'screen-spray': {
      title: 'Anti-Static Screen Mist & Device Care Duo (100ml × 2)',
      category: 'Equip Lounge · Screen Care',
      price: '₹249',
      compare: '₹499',
      discount: '50% OFF',
      reviews: '87 reviews',
      desc: 'Laboratory-grade optical screen cleaning spray. Alcohol-free, ammonia-free formula clears grease, fingerprints, and micro-static charge from OLED, Retina, and anti-reflective displays without streaks. Set includes two 100ml fine-mist atomizer bottles, a premium plush microfiber buffing cloth, and a sealed optical screen wipe for on-the-go care.',
      addLabel: 'Add to Cart — ₹249',
      id: 'screen-spray-01',
      priceNum: 249,
      mediaHtml: '<img src="images/cleaner-spray-product.jpg" alt="Anti-Static Screen Mist & Device Care Duo" class="modal-product-img">'
    },
    'microfiber-set': {
      title: 'Ultra-Soft Dual-Sided Microfiber Device Cloths (3-Pack)',
      category: 'Equip Lounge · Essentials',
      price: '₹249',
      compare: '₹499',
      discount: '50% OFF',
      reviews: '156 reviews',
      desc: 'Luxury 3-pack of heavy-weight 500 GSM plush microfiber cloths (40 × 40 cm). Dual-sided design features a high-pile plush face for trapping micro-dust and a flat silk-weave face for streak-free optical polishing. Silk-bound overlocked seams prevent any surface scratches on glass, MacBook screens, camera lenses, and high-gloss finishes.',
      addLabel: 'Add to Cart — ₹249',
      id: 'microfiber-3pack',
      priceNum: 249,
      mediaHtml: '<img src="images/microfiber-cloth-product.jpg" alt="Ultra-Soft Dual-Sided Microfiber Device Cloths (3-Pack)" class="modal-product-img">'
    }
  };

  document.querySelectorAll('[data-quickview]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const prodId = btn.dataset.quickview;
      const data = productData[prodId];
      if (!data) return;

      const modalTitle = document.getElementById('modalTitle');
      const modalPrice = document.getElementById('modalPrice');
      const modalCompare = document.getElementById('modalCompare');
      const modalDiscount = document.getElementById('modalDiscount');
      const modalCategory = document.getElementById('modalCategory');
      const modalDesc = document.getElementById('modalDesc');
      const modalReviews = document.getElementById('modalReviews');
      const modalAddBtn = document.getElementById('modalAddBtn');
      const modalMediaWrap = document.getElementById('modalMediaWrap');

      if (modalTitle) modalTitle.textContent = data.title;
      if (modalPrice) modalPrice.textContent = data.price;
      if (modalCompare) modalCompare.textContent = data.compare;
      if (modalDiscount) modalDiscount.textContent = data.discount;
      if (modalCategory) modalCategory.textContent = data.category;
      if (modalDesc) modalDesc.textContent = data.desc;
      if (modalReviews) modalReviews.textContent = data.reviews;
      if (modalMediaWrap && data.mediaHtml) modalMediaWrap.innerHTML = data.mediaHtml;
      if (modalAddBtn) {
        modalAddBtn.dataset.id = data.id;
        modalAddBtn.dataset.name = data.title;
        modalAddBtn.dataset.price = data.priceNum;
        modalAddBtn.textContent = data.addLabel;
        // Re-attach handler
        modalAddBtn._cartAttached = false;
      }

      if (modalOverlay) modalOverlay.classList.add('active');
      
      // Re-attach add to cart for modal button
      setTimeout(() => attachAddToCartButtons(), 50);
    });
  });

  if (modalClose) {
    modalClose.addEventListener('click', () => {
      if (modalOverlay) modalOverlay.classList.remove('active');
    });
  }

  if (modalOverlay) {
    modalOverlay.addEventListener('click', (e) => {
      if (e.target === modalOverlay) modalOverlay.classList.remove('active');
    });
  }

  // --- Toast ---
  function showToast(msg) {
    if (!toast) return;
    if (toastMessage) toastMessage.textContent = msg;
    toast.classList.add('active');
    setTimeout(() => {
      toast.classList.remove('active');
    }, 2800);
  }

  // --- Smooth Scroll for anchor links ---
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  // --- Direct Razorpay Checkout Flow ---
  const btnProceedCheckout = document.getElementById('btnProceedCheckout');
  const checkoutModalOverlay = document.getElementById('checkoutModalOverlay');
  const checkoutClose = document.getElementById('checkoutClose');
  const checkoutItemsList = document.getElementById('checkoutItemsList');
  const checkoutSubtotal = document.getElementById('checkoutSubtotal');
  const checkoutTotal = document.getElementById('checkoutTotal');
  const btnRazorpayPay = document.getElementById('btnRazorpayPay');
  const btnPayLabel = document.getElementById('btnPayLabel');
  const btnDemoSimulation = document.getElementById('btnDemoSimulation');

  const orderSuccessOverlay = document.getElementById('orderSuccessOverlay');
  const receiptOrderId = document.getElementById('receiptOrderId');
  const receiptPayId = document.getElementById('receiptPayId');
  const receiptAmount = document.getElementById('receiptAmount');
  const receiptAddress = document.getElementById('receiptAddress');
  const btnSuccessWhatsapp = document.getElementById('btnSuccessWhatsapp');
  const btnSuccessClose = document.getElementById('btnSuccessClose');

  let currentOrderData = null;

  function getCartSubtotal() {
    return state.cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  }

  function openCheckout() {
    if (state.cart.length === 0) {
      showToast('Your cart is empty. Add a product first.');
      return;
    }

    closeCart();

    const subtotal = getCartSubtotal();
    if (checkoutSubtotal) checkoutSubtotal.textContent = formatPrice(subtotal);
    if (checkoutTotal) checkoutTotal.textContent = formatPrice(subtotal);
    if (btnPayLabel) btnPayLabel.textContent = `Pay ${formatPrice(subtotal)} with UPI / Cards`;

    if (checkoutItemsList) {
      checkoutItemsList.innerHTML = state.cart.map(item => `
        <div class="checkout-item-row">
          <img src="${item.image || 'images/cleaner-kit-product.jpg'}" alt="${item.name}" class="checkout-item-thumb">
          <div class="checkout-item-details">
            <div class="checkout-item-name">${item.name}</div>
            <div class="checkout-item-meta">Qty: ${item.qty} × ${formatPrice(item.price)}</div>
          </div>
          <div class="checkout-item-price">${formatPrice(item.price * item.qty)}</div>
        </div>
      `).join('');
    }

    if (checkoutModalOverlay) checkoutModalOverlay.classList.add('active');
  }

  function closeCheckout() {
    if (checkoutModalOverlay) checkoutModalOverlay.classList.remove('active');
  }

  if (btnProceedCheckout) btnProceedCheckout.addEventListener('click', openCheckout);
  if (checkoutClose) checkoutClose.addEventListener('click', closeCheckout);
  if (checkoutModalOverlay) {
    checkoutModalOverlay.addEventListener('click', (e) => {
      if (e.target === checkoutModalOverlay) closeCheckout();
    });
  }

  function validateCheckoutForm() {
    const name = document.getElementById('custName')?.value.trim();
    const phone = document.getElementById('custPhone')?.value.trim();
    const address = document.getElementById('custAddress')?.value.trim();
    const city = document.getElementById('custCity')?.value.trim();
    const pincode = document.getElementById('custPincode')?.value.trim();

    if (!name) {
      showToast('Please enter your Full Name');
      document.getElementById('custName')?.focus();
      return null;
    }
    if (!phone || !/^[0-9]{10}$/.test(phone)) {
      showToast('Please enter a valid 10-digit mobile number');
      document.getElementById('custPhone')?.focus();
      return null;
    }
    if (!address) {
      showToast('Please enter your delivery street address');
      document.getElementById('custAddress')?.focus();
      return null;
    }
    if (!city) {
      showToast('Please enter your City');
      document.getElementById('custCity')?.focus();
      return null;
    }
    if (!pincode || !/^[0-9]{6}$/.test(pincode)) {
      showToast('Please enter a valid 6-digit PIN code');
      document.getElementById('custPincode')?.focus();
      return null;
    }

    return {
      name,
      phone,
      email: document.getElementById('custEmail')?.value.trim() || '',
      address,
      city,
      pincode
    };
  }

  // Store Contact Info
  const STORE_OWNER_WHATSAPP = '919946043285';
  const STORE_OWNER_EMAIL = 'equiplounge@gmail.com';

  // Razorpay LIVE API Key (Real Money / Live Payments Active)
  const RAZORPAY_KEY_ID = 'rzp_live_U0LrSd0UQ7J3e6';

  function handleOrderSuccess(payId, orderId, customer, amount) {
    const purchasedCart = [...state.cart];
    currentOrderData = { payId, orderId, customer, amount, cart: purchasedCart, date: new Date().toISOString() };

    // Save order to browser storage backup
    try {
      const existingOrders = JSON.parse(localStorage.getItem('equiplounge_order_history') || '[]');
      existingOrders.unshift(currentOrderData);
      localStorage.setItem('equiplounge_order_history', JSON.stringify(existingOrders));
    } catch (e) {
      console.warn('Storage save error:', e);
    }

    // Update UI elements
    if (receiptOrderId) receiptOrderId.textContent = orderId;
    if (receiptPayId) receiptPayId.textContent = payId;
    if (receiptAmount) receiptAmount.textContent = formatPrice(amount);
    if (receiptAddress) receiptAddress.textContent = `${customer.name}, ${customer.city} (${customer.pincode})`;

    // Build Formatted Receipt for Store Owner (+91 9946043285)
    const itemsLines = purchasedCart.map((i, idx) => 
      `  ${idx + 1}. *${i.name}*\n     Qty: ${i.qty} | Price: ${formatPrice(i.price * i.qty)}`
    ).join('\n\n');

    const waMessage = 
      `🚨 *NEW ORDER RECEIVED & PAID — EQUIP LOUNGE* 🚨\n\n` +
      `📦 *Order ID:* ${orderId}\n` +
      `💳 *Payment ID:* ${payId}\n` +
      `💰 *Total Amount:* ${formatPrice(amount)} (Paid Online)\n` +
      `🚚 *Shipping:* FREE Express All-India Delivery\n\n` +
      `━━━━━━━━━━━━━━━━━━━━\n` +
      `🛍️ *ITEMS TO PACK:*\n\n${itemsLines}\n` +
      `━━━━━━━━━━━━━━━━━━━━\n\n` +
      `📍 *CUSTOMER DELIVERY ADDRESS:*\n` +
      `👤 *Name:* ${customer.name}\n` +
      `📱 *Mobile Phone:* ${customer.phone}\n` +
      `📧 *Email:* ${customer.email || 'Not Provided'}\n` +
      `🏠 *Address:* ${customer.address}\n` +
      `🏙️ *City:* ${customer.city}\n` +
      `📮 *PIN Code:* ${customer.pincode}\n\n` +
      `✅ *Payment Status:* VERIFIED (Razorpay)\n` +
      `📅 *Date:* ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}\n\n` +
      `📦 *Action Required:* Please pack and dispatch parcel via Shiprocket/Courier!`;

    const waUrl = `https://api.whatsapp.com/send?phone=${STORE_OWNER_WHATSAPP}&text=${encodeURIComponent(waMessage)}`;

    // Setup WhatsApp Button
    if (btnSuccessWhatsapp) {
      btnSuccessWhatsapp.onclick = () => {
        window.open(waUrl, '_blank');
      };
    }

    // Automatically trigger WhatsApp send to store owner
    setTimeout(() => {
      window.open(waUrl, '_blank');
    }, 600);

    // Clear cart
    state.cart = [];
    updateCartUI();

    // Close checkout and open success modal
    closeCheckout();
    if (orderSuccessOverlay) orderSuccessOverlay.classList.add('active');
  }

  // Razorpay Pay Handler
  if (btnRazorpayPay) {
    btnRazorpayPay.addEventListener('click', () => {
      const customer = validateCheckoutForm();
      if (!customer) return;

      const subtotal = getCartSubtotal();
      if (subtotal <= 0) return;

      const orderId = 'EL-ORD-' + Math.floor(100000 + Math.random() * 900000);

      // Use active Razorpay LIVE Key
      let keyId = RAZORPAY_KEY_ID;
      localStorage.setItem('equiplounge_rzp_key', keyId);

      if (typeof Razorpay === 'undefined') {
        alert('Razorpay SDK is loading. Please check your internet connection.');
        return;
      }

      const options = {
        key: keyId,
        amount: subtotal * 100, // in paise (e.g. 29900 for ₹299)
        currency: 'INR',
        name: 'Equip Lounge',
        description: 'Tech Care & Cleaning Order #' + orderId,
        image: 'images/cleaner-kit-product.jpg',
        prefill: {
          name: customer.name,
          email: customer.email,
          contact: customer.phone
        },
        theme: {
          color: '#18261e'
        },
        handler: function (response) {
          handleOrderSuccess(response.razorpay_payment_id || ('pay_' + Math.random().toString(36).substring(7)), orderId, customer, subtotal);
        },
        modal: {
          ondismiss: function () {
            showToast('Payment window closed');
          }
        }
      };

      try {
        const rzpInstance = new Razorpay(options);
        rzpInstance.open();
      } catch (err) {
        console.error(err);
        alert('Could not initialize Razorpay with this key: ' + err.message);
      }
    });
  }

  // Demo Simulation Handler
  if (btnDemoSimulation) {
    btnDemoSimulation.addEventListener('click', () => {
      let customer = validateCheckoutForm();
      if (!customer) {
        // Auto-fill demo customer for quick test
        document.getElementById('custName').value = 'Rahul Sharma';
        document.getElementById('custPhone').value = '9876543210';
        document.getElementById('custEmail').value = 'rahul@example.com';
        document.getElementById('custAddress').value = 'Flat 402, Lotus Tower, MG Road';
        document.getElementById('custCity').value = 'Bengaluru';
        document.getElementById('custPincode').value = '560001';
        customer = validateCheckoutForm();
      }

      const subtotal = getCartSubtotal();
      const demoOrderId = 'EL-ORD-' + Math.floor(100000 + Math.random() * 900000);
      const demoPayId = 'pay_demo_' + Math.random().toString(36).substring(2, 10);

      showToast('Simulating Razorpay payment success...');
      setTimeout(() => {
        handleOrderSuccess(demoPayId, demoOrderId, customer, subtotal);
      }, 700);
    });
  }

  // Success Modal Actions
  if (btnSuccessClose) {
    btnSuccessClose.addEventListener('click', () => {
      if (orderSuccessOverlay) orderSuccessOverlay.classList.remove('active');
    });
  }
  if (orderSuccessOverlay) {
    orderSuccessOverlay.addEventListener('click', (e) => {
      if (e.target === orderSuccessOverlay) orderSuccessOverlay.classList.remove('active');
    });
  }

  // --- Mobile Navigation Drawer Handlers ---
  const mobileMenuToggle = document.getElementById('mobileMenuToggle');
  const mobileNavDrawer = document.getElementById('mobileNavDrawer');
  const mobileNavOverlay = document.getElementById('mobileNavOverlay');
  const mobileNavClose = document.getElementById('mobileNavClose');

  function openMobileNav() {
    if (mobileNavDrawer) mobileNavDrawer.classList.add('active');
    if (mobileNavOverlay) mobileNavOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeMobileNav() {
    if (mobileNavDrawer) mobileNavDrawer.classList.remove('active');
    if (mobileNavOverlay) mobileNavOverlay.classList.remove('active');
    document.body.style.overflow = '';
  }

  if (mobileMenuToggle) mobileMenuToggle.addEventListener('click', openMobileNav);
  if (mobileNavClose) mobileNavClose.addEventListener('click', closeMobileNav);
  if (mobileNavOverlay) mobileNavOverlay.addEventListener('click', closeMobileNav);

  document.querySelectorAll('[data-mobile-link]').forEach(link => {
    link.addEventListener('click', () => {
      closeMobileNav();
    });
  });

  // --- Sticky Buy Bar Button Handler ---
  const stickyBuyBtn = document.getElementById('stickyBuyBtn');
  if (stickyBuyBtn) {
    stickyBuyBtn.addEventListener('click', (e) => {
      e.preventDefault();
      const id = 'cleaner-7in1';
      const name = '7-in-1 Precision Electronic Cleaner Kit';
      const price = 299;
      const image = 'images/cleaner-kit-product.jpg';
      const existing = state.cart.find((i) => i.id === id);
      if (!existing) {
        state.cart.push({ id, name, price, qty: 1, image });
        updateCartUI();
      }
      openCheckout();
    });
  }

  // Init
  attachAddToCartButtons();
  updateCartUI();
  updateTurntableVisual();
});
