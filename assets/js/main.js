/* ==========================================================================
   Veer Trust — interactions
   ========================================================================== */
(function () {
  "use strict";

  var header = document.getElementById("site-header");
  var nav = document.getElementById("primary-nav");
  var navToggle = document.getElementById("nav-toggle");

  /* Header shadow on scroll ------------------------------------------------ */
  function onScroll() {
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 8);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* Mobile navigation ------------------------------------------------------ */
  function closeNav() {
    if (!nav || !navToggle) return;
    nav.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", "Open menu");
  }

  if (nav && navToggle) {
    navToggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(open));
      navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });

    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) closeNav();
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeNav();
    });
  }

  /* Scroll reveal ---------------------------------------------------------- */
  var revealEls = document.querySelectorAll(".reveal");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach(function (el) { el.classList.add("is-visible"); });
  } else {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });

    revealEls.forEach(function (el) { revealObserver.observe(el); });
  }

  /* Animated counters ------------------------------------------------------ */
  function animateCount(el) {
    var target = Number(el.getAttribute("data-count")) || 0;
    var suffix = el.getAttribute("data-suffix") || "";
    var duration = 1600;
    var start = null;

    function frame(now) {
      if (start === null) start = now;
      var progress = Math.min((now - start) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(target * eased).toLocaleString("en-IN") + suffix;
      if (progress < 1) requestAnimationFrame(frame);
    }

    if (reduceMotion) {
      el.textContent = target.toLocaleString("en-IN") + suffix;
      return;
    }
    requestAnimationFrame(frame);
  }

  var counters = document.querySelectorAll("[data-count]");
  if (counters.length) {
    if (!("IntersectionObserver" in window) || reduceMotion) {
      counters.forEach(animateCount);
    } else {
      var counterObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            animateCount(entry.target);
            counterObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.5 });
      counters.forEach(function (el) { counterObserver.observe(el); });
    }
  }

  /* Impact bars ------------------------------------------------------------ */
  var impactPanel = document.querySelector(".impact-panel");
  if (impactPanel) {
    if (!("IntersectionObserver" in window) || reduceMotion) {
      impactPanel.classList.add("is-visible");
    } else {
      var barObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            barObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.35 });
      barObserver.observe(impactPanel);
    }
  }

  /* Active nav link -------------------------------------------------------- */
  var sections = Array.prototype.slice.call(document.querySelectorAll("main section[id]"));
  var navLinks = Array.prototype.slice.call(document.querySelectorAll(".nav a"));
  if (sections.length && navLinks.length && "IntersectionObserver" in window) {
    var sectionObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var id = entry.target.getAttribute("id");
        navLinks.forEach(function (link) {
          link.classList.toggle("is-active", link.getAttribute("href") === "#" + id);
        });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach(function (section) { sectionObserver.observe(section); });
  }

  /* Project tabs ----------------------------------------------------------- */
  var tabs = Array.prototype.slice.call(document.querySelectorAll("[data-project-tab]"));
  var panels = Array.prototype.slice.call(document.querySelectorAll("[data-project-panel]"));

  function selectTab(name) {
    tabs.forEach(function (tab) {
      var active = tab.getAttribute("data-project-tab") === name;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", String(active));
      tab.setAttribute("tabindex", active ? "0" : "-1");
    });
    panels.forEach(function (panel) {
      var active = panel.getAttribute("data-project-panel") === name;
      panel.classList.toggle("is-active", active);
      panel.hidden = !active;
      if (active) {
        panel.querySelectorAll(".project-card").forEach(function (card, i) {
          card.classList.remove("is-visible");
          /* let the browser paint the reset before re-revealing */
          window.setTimeout(function () { card.classList.add("is-visible"); }, 40 + i * 60);
        });
      }
    });
  }

  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      selectTab(tab.getAttribute("data-project-tab"));
    });
    tab.addEventListener("keydown", function (event) {
      if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
      event.preventDefault();
      var index = tabs.indexOf(tab);
      var next = event.key === "ArrowRight" ? (index + 1) % tabs.length : (index - 1 + tabs.length) % tabs.length;
      tabs[next].focus();
      selectTab(tabs[next].getAttribute("data-project-tab"));
    });
  });

  /* Donation amount picker ------------------------------------------------- */
  var amounts = Array.prototype.slice.call(document.querySelectorAll(".amount"));
  var customAmount = document.getElementById("custom-amount");
  var donateCta = document.getElementById("donate-cta");
  var amountImpact = document.getElementById("amount-impact");
  var modalAmount = document.getElementById("modal-amount");
  var selectedAmount = 1500;

  var impactCopy = {
    500: "₹500 provides a month of learning materials and a hot midday meal for one child.",
    1500: "₹1,500 covers a full school kit — bag, books, uniform and shoes — for one child.",
    3000: "₹3,000 funds a health camp for an entire village, including medicines.",
    5000: "₹5,000 supports a woman through a full month of livelihood training."
  };

  function formatINR(value) {
    return "₹" + Number(value).toLocaleString("en-IN");
  }

  function setAmount(value, fromCustom) {
    var amount = Math.max(0, Math.round(Number(value) || 0));
    selectedAmount = amount;
    if (!fromCustom) {
      if (customAmount) customAmount.value = "";
      amounts.forEach(function (btn) {
        btn.classList.toggle("is-active", Number(btn.getAttribute("data-amount")) === amount);
      });
    } else {
      amounts.forEach(function (btn) { btn.classList.remove("is-active"); });
    }

    if (donateCta) {
      donateCta.textContent = amount >= 100 ? "Donate " + formatINR(amount) : "Donate ₹1,500";
    }
    if (modalAmount) modalAmount.textContent = formatINR(amount || 1500);
    if (amountImpact) {
      amountImpact.textContent = impactCopy[amount] ||
        (amount >= 100
          ? formatINR(amount) + " goes directly into our field programmes — and every rupee is receipted."
          : "Choose an amount to see the difference it makes.");
    }
  }

  amounts.forEach(function (btn) {
    btn.addEventListener("click", function () {
      setAmount(btn.getAttribute("data-amount"), false);
    });
  });

  if (customAmount) {
    customAmount.addEventListener("input", function () {
      if (customAmount.value === "") {
        setAmount(1500, false);
      } else {
        setAmount(customAmount.value, true);
      }
    });
  }

  /* Donation modal --------------------------------------------------------- */
  var modal = document.getElementById("donate-modal");
  var lastFocused = null;

  function openModal() {
    if (!modal) return;
    lastFocused = document.activeElement;
    if (modalAmount) modalAmount.textContent = formatINR(selectedAmount || 1500);
    modal.hidden = false;
    document.body.classList.add("modal-open");
    var closeBtn = modal.querySelector(".modal-close");
    if (closeBtn) closeBtn.focus();
  }

  function closeModal() {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.classList.remove("modal-open");
    if (lastFocused && typeof lastFocused.focus === "function") lastFocused.focus();
  }

  if (donateCta) donateCta.addEventListener("click", openModal);

  if (modal) {
    modal.addEventListener("click", function (event) {
      if (event.target.hasAttribute("data-close-modal")) closeModal();
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeModal();

      if (event.key === "Tab" && !modal.hidden) {
        var focusable = modal.querySelectorAll("button, a[href], input, [tabindex]:not([tabindex='-1'])");
        if (!focusable.length) return;
        var first = focusable[0];
        var last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });
  }

  /* Copy to clipboard ------------------------------------------------------ */
  document.querySelectorAll("[data-copy]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var text = btn.getAttribute("data-copy");
      var done = function () {
        var original = btn.textContent;
        btn.textContent = "Copied";
        btn.classList.add("is-copied");
        window.setTimeout(function () {
          btn.textContent = original;
          btn.classList.remove("is-copied");
        }, 2000);
      };

      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(done).catch(function () {});
      } else {
        var temp = document.createElement("textarea");
        temp.value = text;
        temp.setAttribute("readonly", "");
        temp.style.position = "absolute";
        temp.style.left = "-9999px";
        document.body.appendChild(temp);
        temp.select();
        try { document.execCommand("copy"); done(); } catch (e) { /* no-op */ }
        document.body.removeChild(temp);
      }
    });
  });

  /* Forms ------------------------------------------------------------------ */
  function validateForm(form) {
    var valid = true;
    form.querySelectorAll("[required]").forEach(function (field) {
      var value = field.value.trim();
      var fieldValid = value !== "";
      if (fieldValid && field.type === "email") {
        fieldValid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
      }
      field.classList.toggle("is-invalid", !fieldValid);
      field.setAttribute("aria-invalid", String(!fieldValid));
      if (!fieldValid) valid = false;
    });
    return valid;
  }

  function mailtoHref(form, subjectPrefix) {
    var data = new FormData(form);
    var name = (data.get("name") || "").toString().trim();
    var lines = [];
    data.forEach(function (value, key) {
      if (key === "name") return;
      if (String(value).trim() === "") return;
      lines.push(key.charAt(0).toUpperCase() + key.slice(1) + ": " + String(value).trim());
    });
    var subject = subjectPrefix + (name ? " — " + name : "");
    return "mailto:hello@veertrust.org?subject=" + encodeURIComponent(subject) +
      "&body=" + encodeURIComponent(lines.join("\n"));
  }

  var volunteerForm = document.getElementById("volunteer-form");
  var volunteerStatus = document.getElementById("volunteer-status");
  if (volunteerForm && volunteerStatus) {
    volunteerForm.addEventListener("submit", function (event) {
      event.preventDefault();
      if (!validateForm(volunteerForm)) {
        volunteerStatus.classList.add("is-error");
        volunteerStatus.textContent = "Please fill in the highlighted fields with a valid email.";
        return;
      }
      volunteerStatus.classList.remove("is-error");
      volunteerStatus.textContent = "Thanks! Opening your email app so you can send these details to our volunteer coordinator.";
      window.location.href = mailtoHref(volunteerForm, "Volunteer application");
    });

    volunteerForm.addEventListener("input", function (event) {
      if (event.target.classList.contains("is-invalid")) {
        event.target.classList.remove("is-invalid");
        event.target.removeAttribute("aria-invalid");
      }
    });
  }

  var contactForm = document.getElementById("contact-form");
  var contactStatus = document.getElementById("contact-status");
  if (contactForm && contactStatus) {
    contactForm.addEventListener("submit", function (event) {
      event.preventDefault();
      if (!validateForm(contactForm)) {
        contactStatus.classList.add("is-error");
        contactStatus.textContent = "Please complete the highlighted fields so we can reply.";
        return;
      }
      contactStatus.classList.remove("is-error");
      contactStatus.textContent = "Thanks for writing — opening your email app to send this to us.";
      window.location.href = mailtoHref(contactForm, "Website enquiry");
    });

    contactForm.addEventListener("input", function (event) {
      if (event.target.classList.contains("is-invalid")) {
        event.target.classList.remove("is-invalid");
        event.target.removeAttribute("aria-invalid");
      }
    });
  }

  /* Footer year ------------------------------------------------------------ */
  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
