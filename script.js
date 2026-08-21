(() => {
  'use strict';

  const menuItems = [
    { id: 'bruschetta', name: 'Tomato Bruschetta', category: 'starters', categoryLabel: 'Starter', price: 14.90, image: 'assets/bruschetta.png', alt: 'Illustrated plate of tomato bruschetta', description: 'Toasted sourdough with tomato, basil and extra virgin olive oil.' },
    { id: 'prawns', name: 'Garlic Prawns', category: 'starters', categoryLabel: 'Starter', price: 18.90, image: 'assets/salmon.png', alt: 'Illustrated seafood dish with lemon and greens', description: 'Pan-seared prawns with garlic butter, lemon and fresh herbs.' },
    { id: 'pizza', name: 'Margherita Pizza', category: 'main', categoryLabel: 'Main Course', price: 18.90, image: 'assets/pizza.png', alt: 'Illustrated Margherita pizza with tomato, cheese and basil', description: 'Classic pizza with tomato sauce, mozzarella and basil.' },
    { id: 'salmon', name: 'Grilled Salmon', category: 'main', categoryLabel: 'Main Course', price: 27.90, image: 'assets/salmon.png', alt: 'Illustrated grilled salmon fillet with lemon and greens', description: 'Fresh salmon with lemon butter, seasonal greens and herbs.' },
    { id: 'alfredo', name: 'Chicken Alfredo', category: 'main', categoryLabel: 'Main Course', price: 22.90, image: 'assets/pasta.png', alt: 'Illustrated creamy chicken pasta', description: 'Creamy pasta with grilled chicken, herbs and parmesan.' },
    { id: 'lava-cake', name: 'Chocolate Lava Cake', category: 'desserts', categoryLabel: 'Dessert', price: 12.90, image: 'assets/cake.png', alt: 'Illustrated chocolate cake with cherry garnish', description: 'Warm chocolate cake with a soft centre and vanilla cream.' },
    { id: 'tiramisu', name: 'Classic Tiramisu', category: 'desserts', categoryLabel: 'Dessert', price: 11.90, image: 'assets/cake.png', alt: 'Illustrated layered chocolate dessert', description: 'Coffee-soaked layers with mascarpone and cocoa.' },
    { id: 'lemonade', name: 'Sparkling Lemonade', category: 'drinks', categoryLabel: 'Drink', price: 6.90, image: 'assets/lemonade.png', alt: 'Illustrated glass of sparkling lemon drink', description: 'Fresh lemon, sparkling water, mint and a touch of honey.' }
  ];

  const STORAGE_KEYS = {
    theme: 'bellaVistaTheme',
    fontScale: 'bellaVistaFontScale',
    favourites: 'bellaVistaFavourites',
    booking: 'bellaVistaBooking'
  };

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  const menuGrid = $('#menu-grid');
  const noResults = $('#no-menu-results');
  const menuSearch = $('#menu-search');
  const categorySelect = $('#category-select');
  const categoryButtons = $$('.category-buttons button');
  const favouritesFilterButton = $('.favourites-filter');
  const bookingForm = $('#booking-form');
  const bookingDialog = $('#booking-dialog');
  const savedBookingDialog = $('#saved-booking-dialog');
  const savedBookingSummary = $('#saved-booking-summary');
  const toast = $('#toast');

  let activeCategory = 'all';
  let favouritesOnly = false;
  let favourites = readJSON(STORAGE_KEYS.favourites, []);
  let currentBooking = readJSON(STORAGE_KEYS.booking, null);
  let toastTimer;

  function readJSON(key, fallback) {
    try {
      const value = localStorage.getItem(key);
      return value ? JSON.parse(value) : fallback;
    } catch {
      return fallback;
    }
  }

  function writeJSON(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function escapeHTML(value) {
    return String(value)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#039;');
  }

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 3200);
  }

  function renderMenu() {
    const query = menuSearch.value.trim().toLowerCase();
    const filtered = menuItems.filter(item => {
      const categoryMatch = activeCategory === 'all' || item.category === activeCategory;
      const textMatch = !query || `${item.name} ${item.description} ${item.categoryLabel}`.toLowerCase().includes(query);
      const favouriteMatch = !favouritesOnly || favourites.includes(item.id);
      return categoryMatch && textMatch && favouriteMatch;
    });

    menuGrid.innerHTML = filtered.map(item => {
      const isFavourite = favourites.includes(item.id);
      return `
        <article class="menu-card">
          <div class="menu-image-wrap">
            <img src="${item.image}" alt="${escapeHTML(item.alt)}" loading="lazy" width="900" height="600">
            <button class="favourite-button" type="button" data-favourite="${item.id}" aria-pressed="${isFavourite}" aria-label="${isFavourite ? 'Remove' : 'Add'} ${escapeHTML(item.name)} ${isFavourite ? 'from' : 'to'} favourites">
              <span aria-hidden="true">${isFavourite ? '♥' : '♡'}</span>
            </button>
          </div>
          <div class="menu-card-body">
            <span class="menu-card-category">${escapeHTML(item.categoryLabel)}</span>
            <h3>${escapeHTML(item.name)}</h3>
            <p>${escapeHTML(item.description)}</p>
            <div class="menu-card-meta">
              <span class="menu-card-price">$${item.price.toFixed(2)}</span>
              <button class="secondary compact" type="button" data-book-dish="${item.id}">Book to try it</button>
            </div>
          </div>
        </article>`;
    }).join('');

    noResults.hidden = filtered.length > 0;
  }

  function setCategory(category) {
    activeCategory = category;
    categorySelect.value = category;
    categoryButtons.forEach(button => {
      const selected = button.dataset.category === category;
      button.classList.toggle('active', selected);
      button.setAttribute('aria-pressed', String(selected));
    });
    renderMenu();
  }

  menuGrid.addEventListener('click', event => {
    const favouriteButton = event.target.closest('[data-favourite]');
    if (favouriteButton) {
      const id = favouriteButton.dataset.favourite;
      favourites = favourites.includes(id) ? favourites.filter(item => item !== id) : [...favourites, id];
      writeJSON(STORAGE_KEYS.favourites, favourites);
      renderMenu();
      showToast(favourites.includes(id) ? 'Dish saved to favourites.' : 'Dish removed from favourites.');
      return;
    }

    const bookDishButton = event.target.closest('[data-book-dish]');
    if (bookDishButton) {
      const item = menuItems.find(menuItem => menuItem.id === bookDishButton.dataset.bookDish);
      $('#special-requests').value = `I am interested in trying the ${item.name}.`;
      updateRequestCount();
      scrollToId('booking');
      showToast(`${item.name} added to your booking note.`);
    }
  });

  menuSearch.addEventListener('input', renderMenu);
  categorySelect.addEventListener('change', () => setCategory(categorySelect.value));
  categoryButtons.forEach(button => button.addEventListener('click', () => setCategory(button.dataset.category)));
  favouritesFilterButton.addEventListener('click', () => {
    favouritesOnly = !favouritesOnly;
    favouritesFilterButton.setAttribute('aria-pressed', String(favouritesOnly));
    favouritesFilterButton.innerHTML = `<span aria-hidden="true">${favouritesOnly ? '♥' : '♡'}</span> ${favouritesOnly ? 'Showing favourites' : 'Show favourites'}`;
    renderMenu();
  });

  function scrollToId(id) {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  $$('[data-scroll-to]').forEach(button => button.addEventListener('click', () => scrollToId(button.dataset.scrollTo)));

  const mobileMenuButton = $('.mobile-menu-button');
  const navigation = $('#main-navigation');
  mobileMenuButton.addEventListener('click', () => {
    const open = mobileMenuButton.getAttribute('aria-expanded') === 'true';
    mobileMenuButton.setAttribute('aria-expanded', String(!open));
    navigation.classList.toggle('open', !open);
  });
  $$('#main-navigation a').forEach(link => link.addEventListener('click', () => {
    mobileMenuButton.setAttribute('aria-expanded', 'false');
    navigation.classList.remove('open');
  }));

  const themeButton = $('.theme-button');
  const themeIcon = $('.theme-icon');
  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    const isDark = theme === 'dark';
    themeButton.setAttribute('aria-pressed', String(isDark));
    themeButton.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
    themeIcon.textContent = isDark ? '☀' : '☾';
    localStorage.setItem(STORAGE_KEYS.theme, theme);
  }
  const savedTheme = localStorage.getItem(STORAGE_KEYS.theme);
  applyTheme(savedTheme || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
  themeButton.addEventListener('click', () => applyTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'));

  let fontScale = Number(localStorage.getItem(STORAGE_KEYS.fontScale)) || 1;
  function applyFontScale(nextScale) {
    fontScale = Math.min(1.25, Math.max(.9, Number(nextScale.toFixed(2))));
    document.documentElement.style.setProperty('--font-scale', fontScale);
    localStorage.setItem(STORAGE_KEYS.fontScale, String(fontScale));
    showToast(`Text size set to ${Math.round(fontScale * 100)}%.`);
  }
  document.documentElement.style.setProperty('--font-scale', fontScale);
  $$('[data-font]').forEach(button => button.addEventListener('click', () => {
    const action = button.dataset.font;
    applyFontScale(action === 'increase' ? fontScale + .1 : action === 'decrease' ? fontScale - .1 : 1);
  }));

  const storyVideo = $('#story-video');
  $('#play-video-button').addEventListener('click', async () => {
    storyVideo.scrollIntoView({ behavior: 'smooth', block: 'center' });
    try { await storyVideo.play(); } catch { showToast('Use the video controls to start playback.'); }
  });

  const dateInput = $('#booking-date');
  const today = new Date();
  const minDate = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
  dateInput.min = minDate.toISOString().split('T')[0];

  const requestField = $('#special-requests');
  function updateRequestCount() { $('#request-count').textContent = requestField.value.length; }
  requestField.addEventListener('input', updateRequestCount);

  const validators = {
    fullName: value => value.trim().length >= 2 ? '' : 'Please enter your full name.',
    email: value => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) ? '' : 'Please enter a valid email address.',
    phone: value => /^[+()\d\s-]{8,20}$/.test(value.trim()) ? '' : 'Please enter a valid phone number.',
    date: value => {
      if (!value) return 'Please select a date.';
      const selected = new Date(`${value}T12:00:00`);
      return selected >= minDate ? '' : 'Please choose a future date.';
    },
    time: value => value ? '' : 'Please select a time.',
    guests: value => value ? '' : 'Please select the number of guests.'
  };

  function setFieldError(field, message) {
    const error = document.getElementById(`${field.id}-error`);
    if (error) error.textContent = message;
    field.setAttribute('aria-invalid', String(Boolean(message)));
  }

  function validateField(field) {
    const validator = validators[field.name];
    if (!validator) return true;
    const message = validator(field.value);
    setFieldError(field, message);
    return !message;
  }

  ['full-name', 'email', 'phone', 'booking-date', 'booking-time', 'guests'].forEach(id => {
    const field = document.getElementById(id);
    field.addEventListener('blur', () => validateField(field));
    field.addEventListener('input', () => {
      if (field.getAttribute('aria-invalid') === 'true') validateField(field);
    });
    field.addEventListener('change', () => validateField(field));
  });

  function formatDate(value) {
    return new Intl.DateTimeFormat('en-AU', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(`${value}T12:00:00`));
  }

  function generateReference() {
    const part = Math.random().toString(36).slice(2, 7).toUpperCase();
    return `BV${part}`;
  }

  function fillConfirmation(booking) {
    $('#confirmation-name').textContent = booking.fullName.split(' ')[0];
    $('#confirmation-date').textContent = formatDate(booking.date);
    $('#confirmation-time').textContent = booking.time;
    $('#confirmation-guests').textContent = `${booking.guests} ${Number(booking.guests) === 1 ? 'guest' : 'guests'}`;
    $('#confirmation-email').textContent = booking.email;
    $('#confirmation-reference').textContent = booking.reference;
  }

  function renderSavedBooking() {
    if (!currentBooking) {
      savedBookingSummary.innerHTML = '<div><dt>Status</dt><dd>No active booking</dd></div>';
      return;
    }
    const rows = [
      ['Name', currentBooking.fullName],
      ['Date', formatDate(currentBooking.date)],
      ['Time', currentBooking.time],
      ['Guests', currentBooking.guests],
      ['Phone', currentBooking.phone],
      ['Email', currentBooking.email],
      ['Reference', currentBooking.reference],
      ['Requests', currentBooking.requests || 'None']
    ];
    savedBookingSummary.innerHTML = rows.map(([label, value]) => `<div><dt>${escapeHTML(label)}</dt><dd>${escapeHTML(value)}</dd></div>`).join('');
  }

  function openDialog(dialog) {
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
  }

  function closeDialog(dialog) {
    if (typeof dialog.close === 'function') dialog.close();
    else dialog.removeAttribute('open');
  }

  bookingForm.addEventListener('submit', event => {
    event.preventDefault();
    const fields = ['full-name', 'email', 'phone', 'booking-date', 'booking-time', 'guests'].map(id => document.getElementById(id));
    const valid = fields.map(validateField).every(Boolean);
    if (!valid) {
      const firstInvalid = fields.find(field => field.getAttribute('aria-invalid') === 'true');
      firstInvalid?.focus();
      showToast('Please correct the highlighted booking details.');
      return;
    }

    const data = new FormData(bookingForm);
    currentBooking = {
      fullName: data.get('fullName').trim(),
      email: data.get('email').trim(),
      phone: data.get('phone').trim(),
      date: data.get('date'),
      time: data.get('time'),
      guests: data.get('guests'),
      requests: data.get('requests').trim(),
      reference: currentBooking?.reference || generateReference()
    };
    writeJSON(STORAGE_KEYS.booking, currentBooking);
    fillConfirmation(currentBooking);
    renderSavedBooking();
    openDialog(bookingDialog);
  });

  bookingForm.addEventListener('reset', () => {
    setTimeout(() => {
      $$('.field-error', bookingForm).forEach(error => error.textContent = '');
      $$('[aria-invalid]', bookingForm).forEach(field => field.setAttribute('aria-invalid', 'false'));
      updateRequestCount();
    }, 0);
  });

  function populateForm(booking) {
    if (!booking) return;
    $('#full-name').value = booking.fullName;
    $('#email').value = booking.email;
    $('#phone').value = booking.phone;
    $('#booking-date').value = booking.date;
    $('#booking-time').value = booking.time;
    $('#guests').value = booking.guests;
    $('#special-requests').value = booking.requests || '';
    updateRequestCount();
  }

  function editBooking(dialogToClose) {
    if (!currentBooking) return;
    populateForm(currentBooking);
    closeDialog(dialogToClose);
    scrollToId('booking');
    $('#full-name').focus({ preventScroll: true });
    showToast('Booking loaded for editing. Confirm again to save changes.');
  }

  function cancelBooking(dialogToClose) {
    if (!currentBooking) return;
    const confirmed = window.confirm(`Cancel booking ${currentBooking.reference}?`);
    if (!confirmed) return;
    currentBooking = null;
    localStorage.removeItem(STORAGE_KEYS.booking);
    bookingForm.reset();
    renderSavedBooking();
    closeDialog(dialogToClose);
    showToast('Your booking has been cancelled.');
  }

  $('#view-booking-button').addEventListener('click', () => {
    closeDialog(bookingDialog);
    renderSavedBooking();
    openDialog(savedBookingDialog);
  });
  $('#edit-booking-button').addEventListener('click', () => editBooking(bookingDialog));
  $('#cancel-booking-button').addEventListener('click', () => cancelBooking(bookingDialog));
  $('#saved-edit-button').addEventListener('click', () => editBooking(savedBookingDialog));
  $('#saved-cancel-button').addEventListener('click', () => cancelBooking(savedBookingDialog));
  $('#back-home-button').addEventListener('click', () => {
    closeDialog(bookingDialog);
    scrollToId('home');
  });

  // Escape key and clicking navigation update active state naturally.
  const navLinks = $$('#main-navigation a');
  const observedSections = ['home', 'menu', 'booking', 'story', 'contact'].map(id => document.getElementById(id)).filter(Boolean);
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      const visible = entries.filter(entry => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!visible) return;
      navLinks.forEach(link => link.classList.toggle('active', link.getAttribute('href') === `#${visible.target.id}`));
    }, { rootMargin: '-20% 0px -65% 0px', threshold: [0, .15, .4] });
    observedSections.forEach(section => observer.observe(section));
  }

  $('#current-year').textContent = new Date().getFullYear();
  renderSavedBooking();
  renderMenu();
  updateRequestCount();
})();
