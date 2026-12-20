(() => {
  'use strict';

  // ===== Helpers =====
  const formatRupiah = (amount) =>
    new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);

  // ===== Header Scroll State (Liquid Glass) =====
  const navbarGlass = document.querySelector('#navbar .liquid-glass-nav');
  const updateNavbarState = () => {
    if (!navbarGlass) return;
    navbarGlass.classList.toggle('is-scrolled', window.scrollY > 18);
  };
  window.addEventListener('scroll', updateNavbarState, { passive: true });
  updateNavbarState();

  // ===== iPhone Camera-style Sliding Liquid Glass Nav Bubble =====
  const desktopNav = document.getElementById('desktop-nav');
  const navBubble = document.getElementById('nav-glass-bubble');
  const navLinks = Array.from(document.querySelectorAll('[data-nav-link]'));
  let activeNavLink = navLinks[0] || null;
  let slideTimer = null;

  const setActiveNavVisual = (targetLink) => {
    navLinks.forEach((link) => {
      const isCurrent = link === targetLink;
      link.classList.toggle('text-ink', isCurrent);
      link.classList.toggle('font-semibold', isCurrent);
      link.classList.toggle('text-ink/65', !isCurrent);
      link.classList.toggle('font-medium', !isCurrent);
    });
  };

  const moveBubbleTo = (targetLink, immediate = false) => {
    if (!desktopNav || !navBubble || !targetLink) return;
    const navRect = desktopNav.getBoundingClientRect();
    const linkRect = targetLink.getBoundingClientRect();
    if (linkRect.width === 0) return;

    const offsetX = linkRect.left - navRect.left - 1;
    if (immediate) {
      navBubble.classList.add('no-transition');
    } else {
      navBubble.classList.remove('no-transition');
      navBubble.classList.add('is-sliding');
      clearTimeout(slideTimer);
      slideTimer = setTimeout(() => {
        navBubble.classList.remove('is-sliding');
        navBubble.style.transform = `translate3d(${offsetX}px, 0, 0) scaleX(1) scaleY(1)`;
      }, 240);
    }

    navBubble.style.width = `${linkRect.width}px`;
    navBubble.style.transform = immediate
      ? `translate3d(${offsetX}px, 0, 0) scaleX(1) scaleY(1)`
      : `translate3d(${offsetX}px, 0, 0) scaleX(1.05) scaleY(0.96)`;
    navBubble.style.opacity = '1';

    if (immediate) {
      void navBubble.offsetWidth;
      navBubble.classList.remove('no-transition');
    }
  };

  if (desktopNav && navBubble && navLinks.length > 0) {
    // Initialize position once layout & fonts are ready
    requestAnimationFrame(() => moveBubbleTo(activeNavLink, true));
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => moveBubbleTo(activeNavLink, true));
    }

    navLinks.forEach((link) => {
      link.addEventListener('mouseenter', () => {
        setActiveNavVisual(link);
        moveBubbleTo(link);
      });
      link.addEventListener('focus', () => {
        setActiveNavVisual(link);
        moveBubbleTo(link);
      });
      link.addEventListener('click', () => {
        activeNavLink = link;
        setActiveNavVisual(activeNavLink);
        moveBubbleTo(activeNavLink);
      });
    });

    desktopNav.addEventListener('mouseleave', () => {
      setActiveNavVisual(activeNavLink);
      moveBubbleTo(activeNavLink);
    });

    window.addEventListener('resize', () => {
      moveBubbleTo(activeNavLink, true);
    }, { passive: true });

    // Scroll-spy to glide the bubble automatically as the user scrolls
    const sectionIds = navLinks.map((l) => l.dataset.navLink).filter(Boolean);
    const sections = sectionIds
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    if (sections.length > 0) {
      const updateActiveOnScroll = () => {
        const scrollMarker = window.scrollY + window.innerHeight * 0.3;
        const nearBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 60;

        let currentId = sections[0].id;
        if (nearBottom) {
          currentId = sections[sections.length - 1].id;
        } else {
          sections.forEach((section) => {
            if (section.offsetTop <= scrollMarker) {
              currentId = section.id;
            }
          });
        }

        const nextLink = navLinks.find((l) => l.dataset.navLink === currentId);
        if (nextLink && nextLink !== activeNavLink) {
          activeNavLink = nextLink;
          if (!desktopNav.matches(':hover')) {
            setActiveNavVisual(activeNavLink);
            moveBubbleTo(activeNavLink);
          }
        }
      };

      window.addEventListener('scroll', updateActiveOnScroll, { passive: true });
    }
  }

  // ===== Mobile Navigation Menu =====
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');
  const menuIconOpen = document.getElementById('menu-icon-open');
  const menuIconClose = document.getElementById('menu-icon-close');

  const setMobileMenuOpen = (isOpen) => {
    if (!mobileMenu || !mobileMenuBtn) return;
    mobileMenu.classList.toggle('hidden', !isOpen);
    mobileMenuBtn.setAttribute('aria-expanded', String(isOpen));
    mobileMenuBtn.setAttribute('aria-label', isOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi');
    if (menuIconOpen && menuIconClose) {
      menuIconOpen.classList.toggle('hidden', isOpen);
      menuIconClose.classList.toggle('hidden', !isOpen);
    }
  };

  if (mobileMenuBtn && mobileMenu) {
    mobileMenuBtn.addEventListener('click', () => {
      const isCurrentlyOpen = mobileMenuBtn.getAttribute('aria-expanded') === 'true';
      setMobileMenuOpen(!isCurrentlyOpen);
    });

    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMobileMenuOpen(false));
    });
  }

  // ===== Search Bar Toggle & Product Filtering =====
  const searchToggleBtn = document.getElementById('search-toggle-btn');
  const searchPanel = document.getElementById('search-panel');
  const searchInput = document.getElementById('search-input');
  const searchClearBtn = document.getElementById('search-clear-btn');
  const productCards = Array.from(document.querySelectorAll('[data-product-card]'));
  const filterButtons = Array.from(document.querySelectorAll('[data-filter-btn]'));
  const categoryLinks = Array.from(document.querySelectorAll('[data-category-select]'));
  const emptyProductsState = document.getElementById('empty-products-state');
  const resetFilterBtn = document.getElementById('reset-filter-btn');
  const productCountLabel = document.getElementById('product-count-label');

  let activeCategory = 'semua';
  let searchQuery = '';

  const applyProductFilters = () => {
    let visibleCount = 0;
    const query = searchQuery.trim().toLowerCase();

    productCards.forEach((card) => {
      const category = (card.dataset.category || '').toLowerCase();
      const name = (card.dataset.name || '').toLowerCase();
      const matchesCategory = activeCategory === 'semua' || category === activeCategory;
      const matchesQuery = !query || name.includes(query) || category.includes(query);
      const isVisible = matchesCategory && matchesQuery;

      card.classList.toggle('hidden', !isVisible);
      if (isVisible) {
        visibleCount += 1;
        if (activeCategory !== 'semua' || query) {
          card.classList.add('is-visible');
        }
      }
    });

    if (emptyProductsState) {
      emptyProductsState.classList.toggle('hidden', visibleCount > 0);
    }

    if (productCountLabel) {
      productCountLabel.textContent = `${visibleCount} produk ditampilkan`;
    }

    filterButtons.forEach((btn) => {
      const isActive = (btn.dataset.filterBtn || '').toLowerCase() === activeCategory;
      btn.setAttribute('aria-pressed', String(isActive));
      btn.classList.toggle('bg-ink', isActive);
      btn.classList.toggle('text-alabaster', isActive);
      btn.classList.toggle('border', isActive);
      btn.classList.toggle('border-ink', isActive);
      btn.classList.toggle('liquid-pill', !isActive);
      btn.classList.toggle('text-ink/80', !isActive);
    });
  };

  if (searchToggleBtn && searchPanel) {
    searchToggleBtn.addEventListener('click', () => {
      const isHidden = searchPanel.classList.toggle('hidden');
      searchToggleBtn.setAttribute('aria-expanded', String(!isHidden));
      if (!isHidden && searchInput) {
        searchInput.focus();
      }
    });
  }

  if (searchInput) {
    searchInput.addEventListener('input', (event) => {
      searchQuery = event.target.value;
      if (searchClearBtn) {
        searchClearBtn.classList.toggle('hidden', !searchQuery.trim());
      }
      applyProductFilters();
    });

    searchInput.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' && searchQuery.trim()) {
        event.preventDefault();
        const produkSection = document.getElementById('produk');
        if (produkSection) {
          const navOffset = navbarGlass ? navbarGlass.getBoundingClientRect().height + 24 : 88;
          smoothScrollTo(produkSection.getBoundingClientRect().top + window.scrollY - navOffset);
        }
      }
    });
  }

  if (searchClearBtn && searchInput) {
    searchClearBtn.addEventListener('click', () => {
      searchInput.value = '';
      searchQuery = '';
      searchClearBtn.classList.add('hidden');
      applyProductFilters();
      searchInput.focus();
    });
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCategory = (btn.dataset.filterBtn || 'semua').toLowerCase();
      applyProductFilters();
    });
  });

  categoryLinks.forEach((link) => {
    link.addEventListener('click', () => {
      activeCategory = (link.dataset.categorySelect || 'semua').toLowerCase();
      applyProductFilters();
    });
  });

  if (resetFilterBtn) {
    resetFilterBtn.addEventListener('click', () => {
      activeCategory = 'semua';
      searchQuery = '';
      if (searchInput) searchInput.value = '';
      if (searchClearBtn) searchClearBtn.classList.add('hidden');
      applyProductFilters();
    });
  }

  // ===== Toast Notification =====
  const toastEl = document.getElementById('toast-notification');
  const toastMessageEl = document.getElementById('toast-message');
  const toastTitleEl = document.getElementById('toast-title');
  let toastTimeout = null;

  const showToast = (title, message) => {
    if (!toastEl || !toastMessageEl) return;
    if (toastTitleEl) toastTitleEl.textContent = title;
    toastMessageEl.textContent = message;

    toastEl.classList.remove('translate-y-6', 'scale-95', 'opacity-0', 'pointer-events-none');
    toastEl.classList.add('translate-y-0', 'scale-100', 'opacity-100');

    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      toastEl.classList.add('translate-y-6', 'scale-95', 'opacity-0', 'pointer-events-none');
      toastEl.classList.remove('translate-y-0', 'scale-100', 'opacity-100');
    }, 3200);
  };

  // ===== Shopping Cart State & Drawer =====
  const cartItems = new Map();
  const cartBadges = document.querySelectorAll('[data-cart-badge]');
  const cartToggleBtn = document.getElementById('cart-toggle-btn');
  const cartDrawer = document.getElementById('cart-drawer');
  const cartBackdrop = document.getElementById('cart-backdrop');
  const cartCloseBtn = document.getElementById('cart-close-btn');
  const cartItemsList = document.getElementById('cart-items-list');
  const cartSubtotalEl = document.getElementById('cart-subtotal');
  const cartCheckoutBtn = document.getElementById('cart-checkout-btn');

  const getTotalCartCount = () => {
    let total = 0;
    cartItems.forEach((item) => {
      total += item.qty;
    });
    return total;
  };

  const getCartSubtotal = () => {
    let subtotal = 0;
    cartItems.forEach((item) => {
      subtotal += item.price * item.qty;
    });
    return subtotal;
  };

  const updateCartBadges = () => {
    const total = getTotalCartCount();
    cartBadges.forEach((badge) => {
      badge.textContent = String(total);
      badge.classList.toggle('scale-0', total === 0);
      badge.classList.toggle('scale-100', total > 0);
      if (total > 0) {
        badge.classList.remove('badge-pop');
        void badge.offsetWidth;
        badge.classList.add('badge-pop');
      }
    });
  };

  const renderCartDrawer = () => {
    if (!cartItemsList || !cartSubtotalEl || !cartCheckoutBtn) return;

    if (cartItems.size === 0) {
      cartItemsList.innerHTML = `
        <div class="flex flex-col items-center justify-center py-14 text-center">
          <div class="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-sand/70 text-ink/50">
            <svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
              <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 10.5V6a3.75 3.75 0 1 0-7.5 0v4.5m11.356-1.993 1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 0 1-1.12-1.243l1.264-12A1.125 1.125 0 0 1 5.513 7.5h12.974c.576 0 1.059.435 1.119 1.007Z" />
            </svg>
          </div>
          <p class="font-medium text-ink">Keranjang Anda masih kosong</p>
          <p class="mt-1 text-sm text-ink/60">Pilih koleksi favorit untuk mulai berbelanja.</p>
        </div>
      `;
      cartSubtotalEl.textContent = formatRupiah(0);
      cartCheckoutBtn.disabled = true;
      return;
    }

    const fragment = document.createDocumentFragment();
    cartItems.forEach((item, id) => {
      const row = document.createElement('div');
      row.className = 'flex items-center justify-between gap-4 border-b border-ink/10 py-4';
      row.innerHTML = `
        <div class="min-w-0 flex-1">
          <p class="truncate text-sm font-semibold text-ink">${item.name}</p>
          <p class="mt-0.5 text-xs text-ink/60">${item.category} · ${formatRupiah(item.price)}</p>
        </div>
        <div class="flex items-center gap-2">
          <button type="button" data-cart-dec="${id}" aria-label="Kurangi jumlah ${item.name}" class="flex h-7 w-7 items-center justify-center rounded-full border border-ink/15 text-sm text-ink transition hover:border-ink hover:bg-ink hover:text-alabaster">−</button>
          <span class="w-5 text-center text-sm font-medium tabular-nums">${item.qty}</span>
          <button type="button" data-cart-inc="${id}" aria-label="Tambah jumlah ${item.name}" class="flex h-7 w-7 items-center justify-center rounded-full border border-ink/15 text-sm text-ink transition hover:border-ink hover:bg-ink hover:text-alabaster">+</button>
        </div>
      `;
      fragment.appendChild(row);
    });

    cartItemsList.innerHTML = '';
    cartItemsList.appendChild(fragment);
    cartSubtotalEl.textContent = formatRupiah(getCartSubtotal());
    cartCheckoutBtn.disabled = false;

    cartItemsList.querySelectorAll('[data-cart-inc]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.cartInc;
        const item = cartItems.get(id);
        if (!item) return;
        item.qty += 1;
        updateCartBadges();
        renderCartDrawer();
      });
    });

    cartItemsList.querySelectorAll('[data-cart-dec]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.cartDec;
        const item = cartItems.get(id);
        if (!item) return;
        if (item.qty <= 1) {
          cartItems.delete(id);
        } else {
          item.qty -= 1;
        }
        updateCartBadges();
        renderCartDrawer();
      });
    });
  };

  const setCartDrawerOpen = (isOpen) => {
    if (!cartDrawer || !cartBackdrop) return;
    cartDrawer.classList.toggle('translate-x-[calc(100%+1rem)]', !isOpen);
    cartDrawer.classList.toggle('translate-x-0', isOpen);
    cartBackdrop.classList.toggle('opacity-0', !isOpen);
    cartBackdrop.classList.toggle('pointer-events-none', !isOpen);
    cartDrawer.setAttribute('aria-hidden', String(!isOpen));
    document.body.classList.toggle('overflow-hidden', isOpen);
    if (isOpen) renderCartDrawer();
  };

  if (cartToggleBtn) {
    cartToggleBtn.addEventListener('click', () => setCartDrawerOpen(true));
  }
  if (cartCloseBtn) {
    cartCloseBtn.addEventListener('click', () => setCartDrawerOpen(false));
  }
  if (cartBackdrop) {
    cartBackdrop.addEventListener('click', () => setCartDrawerOpen(false));
  }

  document.querySelectorAll('[data-add-to-cart]').forEach((button) => {
    button.addEventListener('click', () => {
      const id = button.dataset.productId;
      const name = button.dataset.productName;
      const category = button.dataset.productCategory || 'Koleksi';
      const price = Number(button.dataset.productPrice || 0);

      if (!id || !name) return;
      const existing = cartItems.get(id);
      if (existing) {
        existing.qty += 1;
      } else {
        cartItems.set(id, { id, name, category, price, qty: 1 });
      }

      updateCartBadges();
      renderCartDrawer();
      showToast('Ditambahkan ke Keranjang', `${name} (${formatRupiah(price)}) berhasil ditambahkan.`);
    });
  });

  if (cartCheckoutBtn) {
    cartCheckoutBtn.addEventListener('click', () => {
      if (cartItems.size === 0) return;
      const totalItems = getTotalCartCount();
      const subtotal = formatRupiah(getCartSubtotal());
      setCartDrawerOpen(false);
      showToast('Pesanan Disiapkan', `${totalItems} item dengan total ${subtotal}. Fitur checkout pembayaran segera hadir.`);
    });
  }

  // ===== FAQ Accordion =====
  const accordionButtons = Array.from(document.querySelectorAll('[data-accordion-trigger]'));
  accordionButtons.forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const targetId = trigger.getAttribute('aria-controls');
      const panel = targetId ? document.getElementById(targetId) : null;
      const icon = trigger.querySelector('[data-accordion-icon]');
      const isExpanded = trigger.getAttribute('aria-expanded') === 'true';

      // Tutup item lain agar tetap rapi
      accordionButtons.forEach((otherBtn) => {
        if (otherBtn === trigger) return;
        const otherId = otherBtn.getAttribute('aria-controls');
        const otherPanel = otherId ? document.getElementById(otherId) : null;
        const otherIcon = otherBtn.querySelector('[data-accordion-icon]');
        otherBtn.setAttribute('aria-expanded', 'false');
        if (otherPanel) otherPanel.classList.remove('is-open');
        if (otherIcon) otherIcon.classList.remove('rotate-45');
      });

      trigger.setAttribute('aria-expanded', String(!isExpanded));
      if (panel) panel.classList.toggle('is-open', !isExpanded);
      if (icon) icon.classList.toggle('rotate-45', !isExpanded);
    });
  });

  // ===== Newsletter Form Validation =====
  const newsletterForm = document.getElementById('newsletter-form');
  const newsletterEmail = document.getElementById('newsletter-email');
  const newsletterFeedback = document.getElementById('newsletter-feedback');

  if (newsletterForm && newsletterEmail && newsletterFeedback) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    const showFeedback = (message, isError) => {
      newsletterFeedback.textContent = message;
      newsletterFeedback.classList.remove('hidden', 'text-red-300', 'text-emerald-300');
      newsletterFeedback.classList.add(isError ? 'text-red-300' : 'text-emerald-300');
      newsletterEmail.setAttribute('aria-invalid', String(isError));
    };

    newsletterForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const value = newsletterEmail.value.trim();

      if (!value) {
        showFeedback('Mohon masukkan alamat email Anda terlebih dahulu.', true);
        newsletterEmail.focus();
        return;
      }

      if (!emailRegex.test(value)) {
        showFeedback('Format email belum valid. Contoh: nama@email.com', true);
        newsletterEmail.focus();
        return;
      }

      showFeedback(
        `Terima kasih! Email ${value} berhasil terdaftar untuk info koleksi terbaru dan promo eksklusif.`,
        false
      );
      newsletterForm.reset();
      newsletterEmail.setAttribute('aria-invalid', 'false');
    });

    newsletterEmail.addEventListener('input', () => {
      if (!newsletterFeedback.classList.contains('hidden')) {
        newsletterFeedback.classList.add('hidden');
        newsletterEmail.setAttribute('aria-invalid', 'false');
      }
    });
  }

  // ===== Local Image Graceful Fallback =====
  document.querySelectorAll('img[data-fallback-img]').forEach((img) => {
    const handleSuccess = () => {
      img.classList.remove('opacity-0');
      img.classList.add('opacity-100');
      const placeholder = img.parentElement?.querySelector('[data-img-placeholder]');
      if (placeholder) placeholder.classList.add('opacity-0');
    };

    const handleError = () => {
      img.classList.add('hidden');
    };

    if (img.complete) {
      if (img.naturalWidth > 0) {
        handleSuccess();
      } else {
        handleError();
      }
    } else {
      img.addEventListener('load', handleSuccess, { once: true });
      img.addEventListener('error', handleError, { once: true });
    }
  });

  // ===== iOS Apple-Style Smooth Scroll Engine =====
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const scrollProgressBar = document.getElementById('scroll-progress-bar');
  const heroParallaxEl = document.querySelector('[data-parallax="hero"]');

  const easeOutQuint = (t) => 1 - Math.pow(1 - t, 5);
  const clamp = (val, min, max) => Math.min(Math.max(val, min), max);
  const getMaxScroll = () => Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

  let anchorRafId = null;
  let wheelRafId = null;
  let wheelTargetY = window.scrollY;
  let wheelCurrentY = window.scrollY;
  let isWheelAnimating = false;

  const stopCustomScroll = () => {
    if (anchorRafId) {
      cancelAnimationFrame(anchorRafId);
      anchorRafId = null;
    }
    if (wheelRafId) {
      cancelAnimationFrame(wheelRafId);
      wheelRafId = null;
    }
    isWheelAnimating = false;
    wheelTargetY = window.scrollY;
    wheelCurrentY = window.scrollY;
  };

  const smoothScrollTo = (rawTargetY) => {
    const targetY = clamp(rawTargetY, 0, getMaxScroll());
    if (prefersReducedMotion) {
      window.scrollTo(0, targetY);
      return;
    }

    stopCustomScroll();
    const startY = window.scrollY;
    const distance = targetY - startY;
    if (Math.abs(distance) < 2) return;

    // Distance-scaled Apple-like duration (snappy yet silky)
    const duration = clamp(480 + Math.abs(distance) * 0.28, 560, 1020);
    const startTime = performance.now();

    const step = (now) => {
      const elapsed = now - startTime;
      const progress = clamp(elapsed / duration, 0, 1);
      const eased = easeOutQuint(progress);
      window.scrollTo(0, startY + distance * eased);

      if (progress < 1) {
        anchorRafId = requestAnimationFrame(step);
      } else {
        anchorRafId = null;
        wheelTargetY = window.scrollY;
        wheelCurrentY = window.scrollY;
      }
    };

    anchorRafId = requestAnimationFrame(step);
  };

  // Smooth anchor link navigation with sticky navbar offset
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (event) => {
      const href = anchor.getAttribute('href');
      if (!href || href === '#') return;
      const target = document.getElementById(href.slice(1));
      if (!target) return;

      event.preventDefault();
      if (href === '#beranda') {
        smoothScrollTo(0);
      } else {
        const navOffset = navbarGlass ? navbarGlass.getBoundingClientRect().height + 24 : 88;
        const targetTop = target.getBoundingClientRect().top + window.scrollY - navOffset;
        smoothScrollTo(targetTop);
      }
      if (history.replaceState) {
        history.replaceState(null, '', href);
      }
    });
  });

  // Gentle inertia damping for discrete mouse-wheel ticks (keeps macOS trackpad & touch native)
  const isInsideScrollable = (target) => {
    let el = target;
    while (el && el !== document.body) {
      if (el instanceof HTMLElement) {
        const style = getComputedStyle(el);
        const canScrollY = /(auto|scroll)/.test(style.overflowY) && el.scrollHeight > el.clientHeight;
        if (canScrollY) return true;
      }
      el = el.parentElement;
    }
    return false;
  };

  if (!prefersReducedMotion) {
    const startWheelLoop = () => {
      if (wheelRafId) return;
      isWheelAnimating = true;

      const tick = () => {
        const diff = wheelTargetY - wheelCurrentY;
        if (Math.abs(diff) < 0.4) {
          window.scrollTo(0, wheelTargetY);
          wheelCurrentY = wheelTargetY;
          wheelRafId = null;
          isWheelAnimating = false;
          return;
        }
        wheelCurrentY += diff * 0.12;
        window.scrollTo(0, wheelCurrentY);
        wheelRafId = requestAnimationFrame(tick);
      };

      wheelRafId = requestAnimationFrame(tick);
    };

    window.addEventListener('wheel', (event) => {
      // Cancel any running anchor transition when user manually scrolls
      if (anchorRafId) {
        cancelAnimationFrame(anchorRafId);
        anchorRafId = null;
      }
      if (event.ctrlKey || document.body.classList.contains('overflow-hidden')) return;
      if (isInsideScrollable(event.target)) return;

      // Only smooth discrete mouse-wheel steps; leave native Apple trackpad micro-deltas untouched
      const isMouseWheel = event.deltaMode === 1 || (event.deltaMode === 0 && event.deltaX === 0 && Math.abs(event.deltaY) >= 48 && Number.isInteger(event.deltaY));
      if (!isMouseWheel) {
        if (isWheelAnimating) {
          cancelAnimationFrame(wheelRafId);
          wheelRafId = null;
          isWheelAnimating = false;
        }
        wheelTargetY = window.scrollY;
        wheelCurrentY = window.scrollY;
        return;
      }

      event.preventDefault();
      if (!isWheelAnimating) {
        wheelCurrentY = window.scrollY;
        wheelTargetY = window.scrollY;
      }
      const deltaPx = event.deltaMode === 1 ? event.deltaY * 32 : event.deltaY;
      wheelTargetY = clamp(wheelTargetY + deltaPx * 1.15, 0, getMaxScroll());
      startWheelLoop();
    }, { passive: false });

    window.addEventListener('touchstart', stopCustomScroll, { passive: true });
    window.addEventListener('mousedown', (event) => {
      if (event.target === document.documentElement || event.target === document.body) {
        stopCustomScroll();
      }
    }, { passive: true });
    window.addEventListener('keydown', (event) => {
      if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(event.key)) {
        if (anchorRafId || isWheelAnimating) stopCustomScroll();
      }
    }, { passive: true });
  }

  // Smooth Scroll Progress Hairline & Subtle Hero Parallax (rAF synced)
  let effectsRafPending = false;
  let currentProgress = 0;
  let currentParallax = 0;

  const updateScrollEffects = () => {
    const maxScroll = getMaxScroll();
    const targetProgress = maxScroll > 0 ? clamp(window.scrollY / maxScroll, 0, 1) : 0;
    const targetParallax = !prefersReducedMotion && window.scrollY < window.innerHeight * 1.2
      ? clamp(window.scrollY * 0.045, 0, 34)
      : 0;

    currentProgress += (targetProgress - currentProgress) * 0.24;
    currentParallax += (targetParallax - currentParallax) * 0.18;

    if (scrollProgressBar) {
      scrollProgressBar.style.transform = `scaleX(${currentProgress.toFixed(4)})`;
    }
    if (heroParallaxEl && !prefersReducedMotion && window.innerWidth >= 1024) {
      heroParallaxEl.style.transform = `translate3d(0, ${currentParallax.toFixed(2)}px, 0)`;
    } else if (heroParallaxEl) {
      heroParallaxEl.style.transform = '';
    }

    const stillMoving =
      Math.abs(targetProgress - currentProgress) > 0.0005 ||
      Math.abs(targetParallax - currentParallax) > 0.08;

    if (stillMoving) {
      requestAnimationFrame(updateScrollEffects);
    } else {
      if (scrollProgressBar) {
        scrollProgressBar.style.transform = `scaleX(${targetProgress.toFixed(4)})`;
      }
      effectsRafPending = false;
    }
  };

  const scheduleScrollEffects = () => {
    if (effectsRafPending) return;
    effectsRafPending = true;
    requestAnimationFrame(updateScrollEffects);
  };

  window.addEventListener('scroll', scheduleScrollEffects, { passive: true });
  window.addEventListener('resize', scheduleScrollEffects, { passive: true });
  scheduleScrollEffects();

  // ===== Smooth Scroll Reveal =====
  const revealElements = document.querySelectorAll('[data-reveal]');

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealElements.forEach((el) => el.classList.add('is-visible'));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
    );

    revealElements.forEach((el) => revealObserver.observe(el));
  }

  // ===== Subtle Liquid Glass Specular Sheen on Hover =====
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches && !prefersReducedMotion) {
    document.querySelectorAll('.liquid-glass-sheen').forEach((card) => {
      card.addEventListener('pointermove', (event) => {
        const rect = card.getBoundingClientRect();
        const x = ((event.clientX - rect.left) / rect.width) * 100;
        const y = ((event.clientY - rect.top) / rect.height) * 100;
        card.style.setProperty('--mx', `${x.toFixed(1)}%`);
        card.style.setProperty('--my', `${y.toFixed(1)}%`);
      });
    });
  }

  // ===== Global Escape Key Handler =====
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      setMobileMenuOpen(false);
      setCartDrawerOpen(false);
      if (searchPanel && !searchPanel.classList.contains('hidden')) {
        searchPanel.classList.add('hidden');
        if (searchToggleBtn) searchToggleBtn.setAttribute('aria-expanded', 'false');
      }
    }
  });

  applyProductFilters();
})();
