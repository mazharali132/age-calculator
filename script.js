/* ==========================================================================
   AGE CALCULATOR - JAVASCRIPT LOGIC
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // DOM Elements
  const daySelect = document.getElementById('dob-day');
  const monthSelect = document.getElementById('dob-month');
  const yearInput = document.getElementById('dob-year');
  const nativeDobInput = document.getElementById('native-dob');
  const datePickerShortcutBtn = document.getElementById('datepicker-shortcut');
  
  const calculateBtn = document.getElementById('calculate-btn');
  const resetBtn = document.getElementById('reset-btn');
  
  const alertBox = document.getElementById('alert-box');
  const alertMessage = document.getElementById('alert-message');
  
  const resultsWrapper = document.getElementById('results-wrapper');
  
  // Primary Result Elements
  const resYears = document.getElementById('res-years');
  const resMonths = document.getElementById('res-months');
  const resDays = document.getElementById('res-days');
  
  // Secondary Metric Elements
  const metricTotalDays = document.getElementById('metric-total-days');
  const metricTotalWeeks = document.getElementById('metric-total-weeks');
  const metricTotalMonths = document.getElementById('metric-total-months');
  const metricTotalHours = document.getElementById('metric-total-hours');
  const metricDayOfBirth = document.getElementById('metric-day-of-birth');
  const metricZodiac = document.getElementById('metric-zodiac');

  // Birthday Card Elements
  const birthdayCard = document.getElementById('birthday-card');
  const birthdayTitle = document.getElementById('birthday-title');
  const birthdayDesc = document.getElementById('birthday-desc');
  const birthdayCountdownPill = document.getElementById('birthday-countdown-pill');
  
  // FAQ Elements
  const faqItems = document.querySelectorAll('.faq-item');
  
  // Mobile Nav Elements
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const mainNav = document.getElementById('main-nav');
  
  // Action Buttons
  const copyBtn = document.getElementById('copy-results-btn');
  const printBtn = document.getElementById('print-results-btn');

  // Modal Elements
  const modalOverlay = document.getElementById('modal-overlay');
  const modalTitle = document.getElementById('modal-title');
  const modalBody = document.getElementById('modal-body');
  const modalCloseBtn = document.getElementById('modal-close-btn');

  // Initialize Select Options
  initDateSelectors();

  // Event Listeners
  monthSelect.addEventListener('change', updateDaysDropdown);
  yearInput.addEventListener('input', updateDaysDropdown);
  
  calculateBtn.addEventListener('click', handleCalculate);
  resetBtn.addEventListener('click', handleReset);
  
  // Shortcut to invoke native datepicker
  if (datePickerShortcutBtn) {
    datePickerShortcutBtn.addEventListener('click', () => {
      nativeDobInput.showPicker ? nativeDobInput.showPicker() : nativeDobInput.click();
    });
  }

  nativeDobInput.addEventListener('change', (e) => {
    if (!e.target.value) return;
    const [y, m, d] = e.target.value.split('-').map(Number);
    yearInput.value = y;
    monthSelect.value = m;
    updateDaysDropdown();
    daySelect.value = d;
    clearErrors();
  });

  // Enter key press triggers calculation
  [daySelect, monthSelect, yearInput].forEach(el => {
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        handleCalculate();
      }
    });
  });

  // Mobile Menu Toggle
  if (mobileMenuBtn) {
    mobileMenuBtn.addEventListener('click', () => {
      mainNav.classList.toggle('mobile-active');
    });
  }

  // FAQ Accordion Toggle
  faqItems.forEach(item => {
    const questionBtn = item.querySelector('.faq-question');
    questionBtn.addEventListener('click', () => {
      const isActive = item.classList.contains('active');
      faqItems.forEach(otherItem => otherItem.classList.remove('active'));
      if (!isActive) {
        item.classList.add('active');
      }
    });
  });

  // Copy & Print Handlers
  if (copyBtn) {
    copyBtn.addEventListener('click', copyResultsToClipboard);
  }
  if (printBtn) {
    printBtn.addEventListener('click', () => window.print());
  }

  // Modal Open Handlers
  document.querySelectorAll('[data-modal]').forEach(trigger => {
    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      const targetModal = trigger.getAttribute('data-modal');
      openModal(targetModal);
    });
  });

  if (modalCloseBtn) {
    modalCloseBtn.addEventListener('click', closeModal);
  }

  if (modalOverlay) {
    modalOverlay.addEventListener('click', (e) => {
      if (e.target === modalOverlay) closeModal();
    });
  }

  /* ==========================================================================
     HELPER FUNCTIONS
     ========================================================================== */

  // Populate Days (1-31) and Months dropdowns on load
  function initDateSelectors() {
    // Populate Days
    daySelect.innerHTML = '<option value="">Day</option>';
    for (let d = 1; d <= 31; d++) {
      const opt = document.createElement('option');
      opt.value = d;
      opt.textContent = d < 10 ? `0${d}` : d;
      daySelect.appendChild(opt);
    }
  }

  // Check how many days are in a given month/year
  function getDaysInMonth(year, month) {
    if (!month) return 31;
    // month is 1-indexed (1 = Jan, 12 = Dec)
    const y = year || 2024; // default to leap year if year not typed yet so user can pick 29
    return new Date(y, month, 0).getDate();
  }

  // Dynamically update max days in day select based on month & year selection
  function updateDaysDropdown() {
    const month = parseInt(monthSelect.value);
    const year = parseInt(yearInput.value);
    const selectedDay = parseInt(daySelect.value);
    const maxDays = getDaysInMonth(year, month);

    // Re-build days options up to maxDays
    const currentVal = daySelect.value;
    daySelect.innerHTML = '<option value="">Day</option>';
    for (let d = 1; d <= maxDays; d++) {
      const opt = document.createElement('option');
      opt.value = d;
      opt.textContent = d < 10 ? `0${d}` : d;
      daySelect.appendChild(opt);
    }

    if (selectedDay && selectedDay <= maxDays) {
      daySelect.value = selectedDay;
    } else {
      daySelect.value = '';
    }
  }

  // Clear visual validation errors
  function clearErrors() {
    alertBox.classList.remove('visible');
    alertMessage.textContent = '';
    daySelect.classList.remove('is-invalid');
    monthSelect.classList.remove('is-invalid');
    yearInput.classList.remove('is-invalid');
  }

  // Display validation error alert
  function showError(msg, invalidFields = []) {
    alertMessage.textContent = msg;
    alertBox.classList.add('visible');
    invalidFields.forEach(field => field.classList.add('is-invalid'));
    resultsWrapper.classList.remove('visible');
  }

  // Primary Age Calculation Logic
  function handleCalculate() {
    clearErrors();

    const dayVal = daySelect.value;
    const monthVal = monthSelect.value;
    const yearVal = yearInput.value.trim();

    const invalidFields = [];
    if (!dayVal) invalidFields.push(daySelect);
    if (!monthVal) invalidFields.push(monthSelect);
    if (!yearVal) invalidFields.push(yearInput);

    if (invalidFields.length > 0) {
      showError('Please fill in all date of birth fields.', invalidFields);
      return;
    }

    const day = parseInt(dayVal, 10);
    const month = parseInt(monthVal, 10);
    const year = parseInt(yearVal, 10);

    // Year sanity check
    if (isNaN(year) || year < 1900 || year > 2100) {
      showError('Please enter a valid 4-digit year (e.g. 1998).', [yearInput]);
      return;
    }

    // Days in month check (e.g. Feb 30 or April 31)
    const maxDays = getDaysInMonth(year, month);
    if (day > maxDays) {
      const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
      showError(`${monthNames[month - 1]} ${year} only has ${maxDays} days. Please select a valid day.`, [daySelect]);
      return;
    }

    // Construct DOB Date Object
    const dob = new Date(year, month - 1, day, 0, 0, 0, 0);
    const today = new Date();
    today.setHours(0, 0, 0, 0); // normalize time component to midnight for clean day calculation

    // Future date check
    if (dob > today) {
      showError('Date of birth cannot be in the future!', [daySelect, monthSelect, yearInput]);
      return;
    }

    // --- Perform Exact Calculations ---
    calculateAgeMetrics(dob, today, day, month, year);
  }

  function calculateAgeMetrics(dob, today, day, month, year) {
    let tYear = today.getFullYear();
    let tMonth = today.getMonth() + 1; // 1-indexed
    let tDay = today.getDate();

    let years = tYear - year;
    let months = tMonth - month;
    let days = tDay - day;

    if (days < 0) {
      // Borrow days from previous month
      // Previous month relative to tMonth
      let prevMonth = tMonth - 1;
      let prevYear = tYear;
      if (prevMonth === 0) {
        prevMonth = 12;
        prevYear -= 1;
      }
      let daysInPrevMonth = new Date(prevYear, prevMonth, 0).getDate();
      days += daysInPrevMonth;
      months -= 1;
    }

    if (months < 0) {
      months += 12;
      years -= 1;
    }

    // --- Cumulative Totals ---
    const diffTime = today.getTime() - dob.getTime();
    const totalDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    const totalWeeks = Math.floor(totalDays / 7);
    const totalMonths = (years * 12) + months;
    const totalHours = totalDays * 24;

    // Day of the week born
    const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const dayOfWeekBorn = daysOfWeek[dob.getDay()];

    // Zodiac Sign
    const zodiacSign = getZodiacSign(day, month);

    // --- Next Birthday Calculation ---
    let nextBdayYear = tYear;
    let nextBdayDate = new Date(nextBdayYear, month - 1, day, 0, 0, 0, 0);

    // Handle Feb 29 for non-leap years
    if (month === 2 && day === 29 && !isLeapYear(nextBdayYear)) {
      nextBdayDate = new Date(nextBdayYear, 1, 28, 0, 0, 0, 0);
    }

    if (nextBdayDate < today) {
      nextBdayYear += 1;
      nextBdayDate = new Date(nextBdayYear, month - 1, day, 0, 0, 0, 0);
      if (month === 2 && day === 29 && !isLeapYear(nextBdayYear)) {
        nextBdayDate = new Date(nextBdayYear, 1, 28, 0, 0, 0, 0);
      }
    }

    const diffNextBdayTime = nextBdayDate.getTime() - today.getTime();
    const daysUntilNextBday = Math.ceil(diffNextBdayTime / (1000 * 60 * 60 * 24));
    const nextBdayDayOfWeek = daysOfWeek[nextBdayDate.getDay()];

    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const formattedNextBdayDate = `${monthNames[nextBdayDate.getMonth()]} ${nextBdayDate.getDate()}, ${nextBdayDate.getFullYear()}`;

    // --- Update UI with Animations ---
    animateNumber(resYears, years);
    animateNumber(resMonths, months);
    animateNumber(resDays, days);

    metricTotalDays.textContent = totalDays.toLocaleString();
    metricTotalWeeks.textContent = totalWeeks.toLocaleString();
    metricTotalMonths.textContent = totalMonths.toLocaleString();
    metricTotalHours.textContent = totalHours.toLocaleString();
    metricDayOfBirth.textContent = dayOfWeekBorn;
    metricZodiac.textContent = zodiacSign;

    // --- Birthday Card Logic ---
    if (daysUntilNextBday === 0) {
      // Today is Birthday!
      birthdayCard.classList.add('is-today');
      birthdayTitle.innerHTML = 'Happy Birthday! 🎉';
      birthdayDesc.textContent = `Wishing you a fantastic day as you turn ${years} years old today!`;
      birthdayCountdownPill.textContent = 'Today! 🎂';
      triggerConfetti();
    } else {
      birthdayCard.classList.remove('is-today');
      birthdayTitle.textContent = '🎂 Next Birthday';
      birthdayDesc.textContent = `${formattedNextBdayDate} (${nextBdayDayOfWeek})`;
      birthdayCountdownPill.textContent = `In ${daysUntilNextBday} ${daysUntilNextBday === 1 ? 'day' : 'days'}`;
    }

    resultsWrapper.classList.add('visible');
    resultsWrapper.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  // Reset Calculator Form & UI
  function handleReset() {
    daySelect.value = '';
    monthSelect.value = '';
    yearInput.value = '';
    nativeDobInput.value = '';
    clearErrors();
    resultsWrapper.classList.remove('visible');
    initDateSelectors();
  }

  // Counter roll-up animation
  function animateNumber(element, finalVal) {
    let startVal = 0;
    const duration = 800; // ms
    const startTime = performance.now();

    function updateCounter(currentTime) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out quad formula
      const easeProgress = 1 - (1 - progress) * (1 - progress);
      const currentVal = Math.floor(easeProgress * finalVal);
      element.textContent = currentVal;

      if (progress < 1) {
        requestAnimationFrame(updateCounter);
      } else {
        element.textContent = finalVal;
      }
    }

    requestAnimationFrame(updateCounter);
  }

  // Leap Year helper
  function isLeapYear(y) {
    return (y % 4 === 0 && y % 100 !== 0) || (y % 400 === 0);
  }

  // Zodiac Sign helper
  function getZodiacSign(day, month) {
    const zodiacs = [
      { name: "Capricorn ♑", start: [12, 22], end: [1, 19] },
      { name: "Aquarius ♒", start: [1, 20], end: [2, 18] },
      { name: "Pisces ♓", start: [2, 19], end: [3, 20] },
      { name: "Aries ♈", start: [3, 21], end: [4, 19] },
      { name: "Taurus ♉", start: [4, 20], end: [5, 20] },
      { name: "Gemini ♊", start: [5, 21], end: [6, 20] },
      { name: "Cancer ♋", start: [6, 21], end: [7, 22] },
      { name: "Leo ♌", start: [7, 23], end: [8, 22] },
      { name: "Virgo ♍", start: [8, 23], end: [9, 22] },
      { name: "Libra ♎", start: [9, 23], end: [10, 22] },
      { name: "Scorpio ♏", start: [10, 23], end: [11, 21] },
      { name: "Sagittarius ♐", start: [11, 22], end: [12, 21] }
    ];

    for (let z of zodiacs) {
      if (
        (month === z.start[0] && day >= z.start[1]) ||
        (month === z.end[0] && day <= z.end[1])
      ) {
        return z.name;
      }
    }
    return "Capricorn ♑";
  }

  // Copy Results to Clipboard
  function copyResultsToClipboard() {
    const years = resYears.textContent;
    const months = resMonths.textContent;
    const days = resDays.textContent;
    const totalDays = metricTotalDays.textContent;
    const nextBday = birthdayCountdownPill.textContent;

    const textToCopy = `🎉 My Age Calculation Result:\n` +
      `📅 Age: ${years} Years, ${months} Months, ${days} Days\n` +
      `⏳ Total Days Lived: ${totalDays}\n` +
      `🎂 Next Birthday: ${nextBday}\n` +
      `Calculated with Age Calculator`;

    navigator.clipboard.writeText(textToCopy).then(() => {
      showToast('Results copied to clipboard! 📋');
    }).catch(() => {
      showToast('Failed to copy. Please try again.');
    });
  }

  // Toast Notification System
  function showToast(msg) {
    let toastContainer = document.querySelector('.toast-container');
    if (!toastContainer) {
      toastContainer = document.createElement('div');
      toastContainer.className = 'toast-container';
      document.body.appendChild(toastContainer);
    }

    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `<span>${msg}</span>`;
    toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(100%)';
      toast.style.transition = 'all 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  }

  // Lightweight Vanilla Confetti Generator
  function triggerConfetti() {
    let canvas = document.getElementById('confetti-canvas');
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.id = 'confetti-canvas';
      document.body.appendChild(canvas);
    }
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const pieces = [];
    const colors = ['#6366F1', '#8B5CF6', '#EC4899', '#F59E0B', '#10B981'];

    for (let i = 0; i < 120; i++) {
      pieces.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height - canvas.height,
        size: Math.random() * 8 + 4,
        color: colors[Math.floor(Math.random() * colors.length)],
        speedY: Math.random() * 3 + 2,
        speedX: Math.random() * 2 - 1,
        rotation: Math.random() * 360,
        rotSpeed: Math.random() * 6 - 3
      });
    }

    let animationFrame;
    let startTime = performance.now();

    function renderConfetti(time) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      pieces.forEach(p => {
        p.y += p.speedY;
        p.x += p.speedX;
        p.rotation += p.rotSpeed;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rotation * Math.PI) / 180);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
        ctx.restore();
      });

      if (time - startTime < 4000) {
        animationFrame = requestAnimationFrame(renderConfetti);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        cancelAnimationFrame(animationFrame);
      }
    }

    requestAnimationFrame(renderConfetti);
  }

  // Modal Dialog Handlers
  function openModal(type) {
    if (type === 'about') {
      modalTitle.textContent = 'About Age Calculator';
      modalBody.innerHTML = `
        <p><strong>Age Calculator</strong> is a modern, high-precision web utility designed to calculate your exact age down to the day, week, and month.</p>
        <h4>Our Mission</h4>
        <p>We aim to deliver fast, accurate, and visually elegant time-calculation tools that make tracking life milestones, birthdays, and calendar math simple and accessible for everyone.</p>
        <h4>Key Features</h4>
        <p>• Smart calendar logic with leap year adjustments<br>
        • Breakdown of total days, weeks, months, and hours lived<br>
        • Birthday countdown and astrological sign discovery<br>
        • 100% private: all calculations run locally in your browser!</p>
      `;
    } else if (type === 'privacy') {
      modalTitle.textContent = 'Privacy Policy';
      modalBody.innerHTML = `
        <p>Your privacy is paramount to us. Age Calculator operates entirely within your web browser (client-side).</p>
        <h4>Data Collection</h4>
        <p>We do <strong>not</strong> collect, store, or transmit your date of birth or any personal information to external servers.</p>
        <h4>Cookies & Tracking</h4>
        <p>This web application uses zero tracking cookies or third-party analytics scripts that profile your activity.</p>
      `;
    }
    modalOverlay.classList.add('active');
  }

  function closeModal() {
    modalOverlay.classList.remove('active');
  }
});
