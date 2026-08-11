/* ==========================================================================
   Cala Serena — Cliffside Resort & Spa
   Shared site behaviour
   ========================================================================== */

(function () {
  "use strict";

  /* ---------------- Header: solid on scroll + mobile nav ---------------- */

  var header = document.querySelector(".site-header");
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.querySelector(".main-nav");

  function onScroll() {
    if (!header) return;
    if (window.scrollY > 40) header.classList.add("is-solid");
    else header.classList.remove("is-solid");
  }
  window.addEventListener("scroll", onScroll);
  onScroll();

  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      nav.classList.toggle("open");
      toggle.classList.toggle("open");
    });
    nav.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        nav.classList.remove("open");
      });
    });
  }

  /* ---------------- Scroll reveal ---------------- */

  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealEls.length) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in-view"); });
  }

  /* ---------------- Footer year ---------------- */

  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ======================================================================
     BOOKING ENGINE (booking.html)
     ====================================================================== */

  var calendarEl = document.getElementById("calendar");
  if (calendarEl) {
    initBookingEngine();
  }

  function initBookingEngine() {
    var ROOMS = {
      horizon: {
        name: "Ocean Horizon Suite",
        sub: "Cliffside · Sea View",
        price: 420,
        occupancy: 2,
        img: "https://images.unsplash.com/photo-1582719508461-905c673771fd?q=80&w=300&auto=format&fit=crop"
      },
      garden: {
        name: "Garden Terrace Room",
        sub: "Courtyard · Outdoor Shower",
        price: 290,
        occupancy: 2,
        img: "https://images.unsplash.com/photo-1611892440504-42a792e24d32?q=80&w=300&auto=format&fit=crop"
      },
      terrazza: {
        name: "Terrazza Family Suite",
        sub: "Two Rooms · Sea View",
        price: 540,
        occupancy: 4,
        img: "https://images.unsplash.com/photo-1618773928121-c32242e63f39?q=80&w=300&auto=format&fit=crop"
      },
      grotto: {
        name: "Grotto Pool Villa",
        sub: "Private Plunge Pool",
        price: 780,
        occupancy: 2,
        img: "https://images.unsplash.com/photo-1591088398332-8a7791972843?q=80&w=300&auto=format&fit=crop"
      }
    };

    var today = new Date();
    today.setHours(0, 0, 0, 0);

    var viewMonth = today.getMonth();
    var viewYear = today.getFullYear();

    // Deterministic "sold out" dates: seeded pseudo-random per day-of-month
    function isUnavailable(date) {
      var seed = date.getDate() * 7 + date.getMonth() * 13;
      return seed % 9 === 0 || seed % 13 === 0;
    }

    var rangeStart = null;
    var rangeEnd = null;

    var monthLabel = document.getElementById("cal-month-label");
    var grid = document.getElementById("calendar-grid");
    var prevBtn = document.getElementById("cal-prev");
    var nextBtn = document.getElementById("cal-next");

    var checkinInput = document.getElementById("checkin-display");
    var checkoutInput = document.getElementById("checkout-display");
    var guestsSelect = document.getElementById("guests-select");
    var roomSelect = document.getElementById("room-select");

    var summaryRoomImg = document.getElementById("summary-room-img");
    var summaryRoomName = document.getElementById("summary-room-name");
    var summaryRoomSub = document.getElementById("summary-room-sub");
    var summaryCheckin = document.getElementById("summary-checkin");
    var summaryCheckout = document.getElementById("summary-checkout");
    var summaryNights = document.getElementById("summary-nights");
    var summaryGuests = document.getElementById("summary-guests");
    var summaryRate = document.getElementById("summary-rate");
    var summaryTaxes = document.getElementById("summary-taxes");
    var summaryTotal = document.getElementById("summary-total");
    var confirmBtn = document.getElementById("confirm-booking-btn");
    var bookingFormWrap = document.getElementById("booking-form-wrap");
    var confirmState = document.getElementById("confirm-state");
    var refCodeEl = document.getElementById("ref-code");
    var confirmSummary = document.getElementById("confirm-summary");
    var newBookingBtn = document.getElementById("new-booking-btn");

    var MONTH_NAMES = ["January","February","March","April","May","June","July","August","September","October","November","December"];
    var DOW = ["Su","Mo","Tu","We","Th","Fr","Sa"];

    function fmt(date) {
      if (!date) return "Select date";
      return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
    }

    function renderCalendar() {
      monthLabel.textContent = MONTH_NAMES[viewMonth] + " " + viewYear;
      grid.innerHTML = "";

      DOW.forEach(function (d) {
        var el = document.createElement("div");
        el.className = "dow";
        el.textContent = d;
        grid.appendChild(el);
      });

      var firstDay = new Date(viewYear, viewMonth, 1);
      var startOffset = firstDay.getDay();
      var daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

      for (var i = 0; i < startOffset; i++) {
        var empty = document.createElement("div");
        empty.className = "cal-day empty";
        grid.appendChild(empty);
      }

      for (var day = 1; day <= daysInMonth; day++) {
        var date = new Date(viewYear, viewMonth, day);
        var cell = document.createElement("div");
        cell.textContent = String(day);
        cell.className = "cal-day";

        var isPast = date < today;
        var unavailable = isUnavailable(date);

        if (isPast) {
          cell.classList.add("past");
        } else if (unavailable) {
          cell.classList.add("unavailable");
        } else {
          cell.classList.add("available");
          cell.addEventListener("click", function (d) {
            return function () { handleDayClick(d); };
          }(date));
        }

        if (rangeStart && date.getTime() === rangeStart.getTime()) {
          cell.classList.add("selected", "range-start");
        }
        if (rangeEnd && date.getTime() === rangeEnd.getTime()) {
          cell.classList.add("selected", "range-end");
        }
        if (rangeStart && rangeEnd && date > rangeStart && date < rangeEnd) {
          cell.classList.add("in-range");
        }

        grid.appendChild(cell);
      }
    }

    function handleDayClick(date) {
      if (!rangeStart || (rangeStart && rangeEnd)) {
        rangeStart = date;
        rangeEnd = null;
      } else if (date < rangeStart) {
        rangeStart = date;
        rangeEnd = null;
      } else if (date.getTime() === rangeStart.getTime()) {
        rangeStart = null;
        rangeEnd = null;
      } else {
        // check no unavailable date within range
        var blocked = false;
        var cursor = new Date(rangeStart);
        while (cursor <= date) {
          if (isUnavailable(cursor) && cursor.getTime() !== rangeStart.getTime()) blocked = true;
          cursor.setDate(cursor.getDate() + 1);
        }
        if (blocked) {
          rangeStart = date;
          rangeEnd = null;
        } else {
          rangeEnd = date;
        }
      }
      renderCalendar();
      updateSummary();
    }

    prevBtn.addEventListener("click", function () {
      viewMonth--;
      if (viewMonth < 0) { viewMonth = 11; viewYear--; }
      renderCalendar();
    });
    nextBtn.addEventListener("click", function () {
      viewMonth++;
      if (viewMonth > 11) { viewMonth = 0; viewYear++; }
      renderCalendar();
    });

    function nights() {
      if (!rangeStart || !rangeEnd) return 0;
      return Math.round((rangeEnd - rangeStart) / 86400000);
    }

    function updateSummary() {
      checkinInput.value = fmt(rangeStart);
      checkoutInput.value = fmt(rangeEnd);

      var roomKey = roomSelect.value;
      var room = ROOMS[roomKey];

      summaryRoomImg.src = room.img;
      summaryRoomName.textContent = room.name;
      summaryRoomSub.textContent = room.sub;

      summaryCheckin.textContent = rangeStart ? fmt(rangeStart) : "—";
      summaryCheckout.textContent = rangeEnd ? fmt(rangeEnd) : "—";

      var n = nights();
      summaryNights.textContent = n > 0 ? n + (n === 1 ? " night" : " nights") : "—";
      summaryGuests.textContent = guestsSelect.value + (guestsSelect.value === "1" ? " guest" : " guests");
      summaryRate.textContent = "$" + room.price + " / night";

      var subtotal = n * room.price;
      var taxes = Math.round(subtotal * 0.12);
      var total = subtotal + taxes;

      summaryTaxes.textContent = n > 0 ? "$" + taxes.toLocaleString() : "—";
      summaryTotal.textContent = n > 0 ? "$" + total.toLocaleString() : "$0";

      confirmBtn.disabled = !(rangeStart && rangeEnd && n > 0);
    }

    roomSelect.addEventListener("change", updateSummary);
    guestsSelect.addEventListener("change", updateSummary);

    function generateRef() {
      var chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
      var out = "CS-";
      for (var i = 0; i < 6; i++) {
        out += chars.charAt(Math.floor(Math.random() * chars.length));
      }
      return out;
    }

    confirmBtn.addEventListener("click", function () {
      if (confirmBtn.disabled) return;
      var room = ROOMS[roomSelect.value];
      var ref = generateRef();
      refCodeEl.textContent = ref;
      confirmSummary.textContent =
        room.name + " · " + fmt(rangeStart) + " – " + fmt(rangeEnd) +
        " · " + nights() + " nights · " + guestsSelect.value + " guests · Total " + summaryTotal.textContent;
      bookingFormWrap.style.display = "none";
      confirmState.classList.add("show");
      confirmState.scrollIntoView({ behavior: "smooth", block: "center" });
    });

    if (newBookingBtn) {
      newBookingBtn.addEventListener("click", function () {
        rangeStart = null;
        rangeEnd = null;
        renderCalendar();
        updateSummary();
        confirmState.classList.remove("show");
        bookingFormWrap.style.display = "";
      });
    }

    renderCalendar();
    updateSummary();
  }

  /* ======================================================================
     GALLERY LIGHTBOX (gallery.html)
     ====================================================================== */

  var galleryFigures = document.querySelectorAll("[data-gallery-item]");
  if (galleryFigures.length) {
    var items = Array.prototype.map.call(galleryFigures, function (fig) {
      return {
        src: fig.getAttribute("data-full") || fig.querySelector("img").src,
        caption: fig.getAttribute("data-caption") || "",
        category: fig.getAttribute("data-category") || ""
      };
    });

    var lightbox = document.getElementById("lightbox");
    var lbImg = document.getElementById("lightbox-img");
    var lbCaption = document.getElementById("lightbox-caption-text");
    var lbCategory = document.getElementById("lightbox-category");
    var lbCounter = document.getElementById("lightbox-counter");
    var lbClose = document.getElementById("lightbox-close");
    var lbPrev = document.getElementById("lightbox-prev");
    var lbNext = document.getElementById("lightbox-next");

    var currentIndex = 0;

    function openLightbox(index) {
      currentIndex = index;
      renderLightbox();
      lightbox.classList.add("open");
      document.body.style.overflow = "hidden";
    }

    function renderLightbox() {
      var item = items[currentIndex];
      lbImg.src = item.src;
      lbImg.alt = item.caption;
      lbCaption.textContent = item.caption;
      lbCategory.textContent = item.category;
      lbCounter.textContent = (currentIndex + 1) + " / " + items.length;
    }

    function closeLightbox() {
      lightbox.classList.remove("open");
      document.body.style.overflow = "";
    }

    function nextImage() {
      currentIndex = (currentIndex + 1) % items.length;
      renderLightbox();
    }
    function prevImage() {
      currentIndex = (currentIndex - 1 + items.length) % items.length;
      renderLightbox();
    }

    galleryFigures.forEach(function (fig, i) {
      fig.addEventListener("click", function () { openLightbox(i); });
    });

    lbClose.addEventListener("click", closeLightbox);
    lbNext.addEventListener("click", nextImage);
    lbPrev.addEventListener("click", prevImage);

    lightbox.addEventListener("click", function (e) {
      if (e.target === lightbox) closeLightbox();
    });

    document.addEventListener("keydown", function (e) {
      if (!lightbox.classList.contains("open")) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowRight") nextImage();
      if (e.key === "ArrowLeft") prevImage();
    });
  }

  /* ======================================================================
     CONTACT FORM (contact.html)
     ====================================================================== */

  var contactForm = document.getElementById("contact-form");
  if (contactForm) {
    var successPanel = document.getElementById("contact-success");

    contactForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var valid = true;

      var fields = contactForm.querySelectorAll("[data-required]");
      fields.forEach(function (field) {
        var wrap = field.closest(".form-field");
        var value = field.value.trim();
        var ok = value.length > 0;

        if (field.type === "email" && ok) {
          ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
        }
        if (field.hasAttribute("data-min-length") && ok) {
          ok = value.length >= parseInt(field.getAttribute("data-min-length"), 10);
        }

        if (!ok) {
          valid = false;
          wrap.classList.add("has-error");
        } else {
          wrap.classList.remove("has-error");
        }
      });

      if (!valid) return;

      contactForm.style.display = "none";
      successPanel.classList.add("show");
      successPanel.scrollIntoView({ behavior: "smooth", block: "center" });
    });

    contactForm.querySelectorAll("[data-required]").forEach(function (field) {
      field.addEventListener("input", function () {
        field.closest(".form-field").classList.remove("has-error");
      });
    });
  }

  /* ======================================================================
     ROOMS FILTER (rooms.html)
     ====================================================================== */

  var filterBar = document.querySelector(".filter-bar");
  if (filterBar) {
    var filterButtons = filterBar.querySelectorAll("button");
    var roomCards = document.querySelectorAll("[data-room-type]");

    filterButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        filterButtons.forEach(function (b) { b.classList.remove("active"); });
        btn.classList.add("active");
        var filter = btn.getAttribute("data-filter");

        roomCards.forEach(function (card) {
          if (filter === "all" || card.getAttribute("data-room-type") === filter) {
            card.style.display = "";
          } else {
            card.style.display = "none";
          }
        });
      });
    });
  }
})();
