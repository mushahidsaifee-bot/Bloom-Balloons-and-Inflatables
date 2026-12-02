/**
 * Bloom Balloons and Inflatable — Interactive Behavior (Vanilla ES6)
 * Handles sticky navigation, mobile menu, palette preview, scroll reveal,
 * service detail modal, gallery filtering & lightbox, testimonial carousel,
 * and client-side contact form validation.
 */

document.addEventListener("DOMContentLoaded", () => {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------------------------------
     1. Footer Current Year
     ------------------------------------------------------------------------ */
  const yearEl = document.getElementById("current-year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* ------------------------------------------------------------------------
     2. Sticky Header & Active Section Tracking
     ------------------------------------------------------------------------ */
  const header = document.getElementById("site-header");
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));

  const updateHeaderState = () => {
    if (!header) return;
    if (window.scrollY > 40) {
      header.classList.add("scrolled");
    } else {
      header.classList.remove("scrolled");
    }
  };

  updateHeaderState();
  window.addEventListener("scroll", updateHeaderState, { passive: true });

  const sections = Array.from(document.querySelectorAll("main section[id]"));
  if ("IntersectionObserver" in window && sections.length > 0) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const activeId = entry.target.getAttribute("id");
            navLinks.forEach((link) => {
              const isMatch = link.getAttribute("href") === `#${activeId}`;
              link.classList.toggle("active", isMatch);
            });
          }
        });
      },
      { rootMargin: "-40% 0px -50% 0px" }
    );

    sections.forEach((section) => navObserver.observe(section));
  }

  /* ------------------------------------------------------------------------
     3. Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  const menuToggle = document.getElementById("mobile-menu-toggle");
  const mobileDrawer = document.getElementById("mobile-drawer");
  const mobileLinks = Array.from(document.querySelectorAll(".mobile-nav-link, .mobile-drawer-cta"));

  const setDrawerOpen = (isOpen) => {
    if (!menuToggle || !mobileDrawer) return;
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
    mobileDrawer.setAttribute("aria-hidden", String(!isOpen));
    mobileDrawer.classList.toggle("open", isOpen);
  };

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener("click", () => {
      const currentlyOpen = menuToggle.getAttribute("aria-expanded") === "true";
      setDrawerOpen(!currentlyOpen);
    });

    mobileLinks.forEach((link) => {
      link.addEventListener("click", () => setDrawerOpen(false));
    });

    document.addEventListener("click", (event) => {
      const target = event.target;
      if (
        target instanceof Node &&
        mobileDrawer.classList.contains("open") &&
        !mobileDrawer.contains(target) &&
        !menuToggle.contains(target)
      ) {
        setDrawerOpen(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     4. Scroll Reveal Animations (Intersection Observer)
     ------------------------------------------------------------------------ */
  const revealItems = Array.from(document.querySelectorAll(".reveal-on-scroll"));

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -36px 0px" }
    );

    revealItems.forEach((item) => revealObserver.observe(item));
  }

  /* ------------------------------------------------------------------------
     5. Interactive Studio Palette Selector (About Section)
     ------------------------------------------------------------------------ */
  const paletteDescriptions = {
    blush:
      "Soft Blush Pink, Warm Cream & Brushed Champagne Gold — ideal for milestone birthdays and romantic receptions.",
    lavender:
      "Pastel Lavender, Pearl Ivory & Soft Lilac — a calm, dreamy palette loved for baby showers and garden brunches.",
    peach:
      "Soft Peach, Buttercream & Rose Gold — sunlit warmth tailored for outdoor engagements and summer parties."
  };

  const swatchButtons = Array.from(document.querySelectorAll(".swatch-btn"));
  const paletteCaption = document.getElementById("palette-caption");

  swatchButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.getAttribute("data-palette") || "blush";
      swatchButtons.forEach((item) => {
        const active = item === btn;
        item.classList.toggle("active", active);
        item.setAttribute("aria-pressed", String(active));
      });
      if (paletteCaption && paletteDescriptions[key]) {
        paletteCaption.textContent = paletteDescriptions[key];
      }
    });
  });

  /* ------------------------------------------------------------------------
     6. Helper: Pre-fill Enquiry Form & Smooth Scroll
     ------------------------------------------------------------------------ */
  const eventTypeSelect = document.getElementById("field-event-type");
  const nameInput = document.getElementById("field-name");
  const requirementsInput = document.getElementById("field-message");
  const contactSection = document.getElementById("contact");

  const jumpToEnquiry = (serviceLabel, notePrefix) => {
    if (eventTypeSelect instanceof HTMLSelectElement && serviceLabel) {
      const optionExists = Array.from(eventTypeSelect.options).some(
        (opt) => opt.value === serviceLabel
      );
      if (optionExists) {
        eventTypeSelect.value = serviceLabel;
      }
    }

    if (
      requirementsInput instanceof HTMLTextAreaElement &&
      notePrefix &&
      requirementsInput.value.trim() === ""
    ) {
      requirementsInput.value = notePrefix;
    }

    if (contactSection) {
      contactSection.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth" });
    }

    window.setTimeout(() => {
      if (nameInput instanceof HTMLInputElement) {
        nameInput.focus({ preventScroll: true });
      }
    }, 450);
  };

  document.querySelectorAll("[data-prefill-service]").forEach((el) => {
    el.addEventListener("click", (event) => {
      event.preventDefault();
      const serviceName = el.getAttribute("data-prefill-service") || "";
      jumpToEnquiry(serviceName, "");
    });
  });

  const ctaPlanningBtn = document.getElementById("cta-start-planning");
  if (ctaPlanningBtn) {
    ctaPlanningBtn.addEventListener("click", (event) => {
      event.preventDefault();
      jumpToEnquiry("", "");
    });
  }

  /* ------------------------------------------------------------------------
     7. Service Detail Modal
     ------------------------------------------------------------------------ */
  const serviceDetails = {
    birthday: {
      eyebrow: "01 · Milestone & Private Parties",
      title: "Birthday Balloon Decoration",
      desc: "From intimate living-room backdrops to grand milestone lounges, we design joyful balloon arrangements scaled to your venue and cake table.",
      selectValue: "Birthday Balloon Decoration",
      includes: [
        "Custom double-stuffed pastel or vibrant color blending",
        "Organic garlands paired with arched backdrop panels",
        "Optional fluted cake plinths and number styling",
        "Full on-site delivery, installation, and clean takedown"
      ]
    },
    wedding: {
      eyebrow: "02 · Ceremony & Reception",
      title: "Wedding Decoration",
      desc: "Refined, architectural balloon clouds and soft ivory-and-gold installations crafted to complement floral arrangements and venue architecture.",
      selectValue: "Wedding Decoration",
      includes: [
        "Ceremony arch framing and courtyard entrance clusters",
        "Sweetheart table and reception photo wall styling",
        "Coordinated pearl, blush, ivory, and champagne tones",
        "Venue-conscious rigging with zero wall damage"
      ]
    },
    "baby-shower": {
      eyebrow: "03 · Welcome & Pastel Themes",
      title: "Baby Shower Decoration",
      desc: "Gentle, cloud-like organic balloon arrangements in soft lavender, blush, buttercream, and peach to welcome new beginnings.",
      selectValue: "Baby Shower Decoration",
      includes: [
        "Soft matte pastel garlands and welcome easel accents",
        "Bespoke backdrop arches for family photos and gift tables",
        "Botanical eucalyptus or silk ribbon finishing touches",
        "Indoor pavilion, home, or garden setup options"
      ]
    },
    inflatable: {
      eyebrow: "04 · Statement Installations",
      title: "Inflatable Decoration",
      desc: "Eye-catching sculptural inflatable arches, domes, and entrance installations built for outdoor terraces, festivals, and memorable arrivals.",
      selectValue: "Inflatable Decoration",
      includes: [
        "Large-scale custom inflatable arches and architectural forms",
        "Seamless integration with organic balloon accent clusters",
        "Weather-aware anchoring and discreet airflow management",
        "Dedicated setup and breakdown crew on-site"
      ]
    },
    anniversary: {
      eyebrow: "05 · Romantic Milestones",
      title: "Anniversary Decoration",
      desc: "Warm, intimate celebration backdrops blending soft blush, ivory, and champagne gold accents to honor years together.",
      selectValue: "Anniversary Decoration",
      includes: [
        "Romantic sweetheart backdrop arches and ceiling clusters",
        "Candlelight-friendly floor garlands and dining accents",
        "Tailored palettes matching classic or modern venues",
        "Stress-free setup ahead of guest arrival"
      ]
    },
    engagement: {
      eyebrow: "06 · Proposals & Soirees",
      title: "Engagement Decoration",
      desc: "Stylish circular hoops, asymmetrical organic arches, and photo-ready centerpieces designed for engagement parties and proposal reveals.",
      selectValue: "Engagement Decoration",
      includes: [
        "Sculptural hoop frames and layered organic garlands",
        "Coordinated welcome signage and cocktail area clusters",
        "Discreet surprise-proposal setup scheduling",
        "Custom metallic and matte latex textures"
      ]
    },
    corporate: {
      eyebrow: "07 · Launches & Galas",
      title: "Corporate Event Decoration",
      desc: "Polished brand-matched balloon installations, entrance columns, and stage backdrops crafted for product launches, conferences, and galas.",
      selectValue: "Corporate Event Decoration",
      includes: [
        "Custom color matching to your brand palette",
        "Symmetrical entrance columns and step-and-repeat framing",
        "High-durability installations for multi-day activations",
        "Punctual venue coordination before event opening"
      ]
    },
    arch: {
      eyebrow: "08 · Custom Garlands & Walls",
      title: "Balloon Arch & Backdrop",
      desc: "Signature freestanding arches, multi-layer organic garlands, and full photo walls crafted as the centerpiece of any celebration.",
      selectValue: "Balloon Arch & Backdrop",
      includes: [
        "Full-span doorway arches and asymmetric cascades",
        "Modular neutral arches, shimmer walls, or draped panels",
        "Mixed balloon sizing (5-inch to 36-inch) for depth",
        "Adaptable footprint for homes, halls, and gardens"
      ]
    }
  };

  const serviceModal = document.getElementById("service-modal");
  const serviceModalEyebrow = document.getElementById("service-modal-eyebrow");
  const serviceModalTitle = document.getElementById("service-modal-title");
  const serviceModalDesc = document.getElementById("service-modal-desc");
  const serviceModalList = document.getElementById("service-modal-list");
  const serviceModalClose = document.getElementById("service-modal-close");
  const serviceModalQuote = document.getElementById("service-modal-quote");
  let activeServiceSelectValue = "";

  const openServiceModal = (serviceId) => {
    const detail = serviceDetails[serviceId];
    if (!detail || !serviceModal) return;

    if (serviceModalEyebrow) serviceModalEyebrow.textContent = detail.eyebrow;
    if (serviceModalTitle) serviceModalTitle.textContent = detail.title;
    if (serviceModalDesc) serviceModalDesc.textContent = detail.desc;
    if (serviceModalList) {
      serviceModalList.innerHTML = detail.includes.map((item) => `<li>${item}</li>`).join("");
    }
    activeServiceSelectValue = detail.selectValue;

    serviceModal.hidden = false;
    document.body.style.overflow = "hidden";
    if (serviceModalClose) serviceModalClose.focus();
  };

  const closeServiceModal = () => {
    if (!serviceModal || serviceModal.hidden) return;
    serviceModal.hidden = true;
    document.body.style.overflow = "";
  };

  document.querySelectorAll("[data-open-service]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-open-service") || "";
      openServiceModal(id);
    });
  });

  if (serviceModalClose) {
    serviceModalClose.addEventListener("click", closeServiceModal);
  }

  if (serviceModal) {
    serviceModal.addEventListener("click", (event) => {
      if (event.target === serviceModal) closeServiceModal();
    });
  }

  if (serviceModalQuote) {
    serviceModalQuote.addEventListener("click", () => {
      const targetService = activeServiceSelectValue;
      closeServiceModal();
      jumpToEnquiry(targetService, "");
    });
  }

  /* ------------------------------------------------------------------------
     8. Gallery Category Filtering & Lightbox
     ------------------------------------------------------------------------ */
  const filterButtons = Array.from(document.querySelectorAll(".filter-btn"));
  const galleryItems = Array.from(document.querySelectorAll(".gallery-item"));
  const galleryCountEl = document.getElementById("gallery-count");

  const getVisibleGalleryItems = () =>
    galleryItems.filter((item) => !item.classList.contains("is-hidden"));

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.getAttribute("data-filter") || "all";

      filterButtons.forEach((item) => {
        const isActive = item === btn;
        item.classList.toggle("active", isActive);
        item.setAttribute("aria-selected", String(isActive));
      });

      let visibleCount = 0;
      galleryItems.forEach((card) => {
        const category = card.getAttribute("data-category") || "";
        const shouldShow = filter === "all" || category === filter;
        card.classList.toggle("is-hidden", !shouldShow);
        if (shouldShow) visibleCount += 1;
      });

      if (galleryCountEl) {
        galleryCountEl.textContent = `Showing ${visibleCount} installation${visibleCount === 1 ? "" : "s"}`;
      }
    });
  });

  const lightboxModal = document.getElementById("lightbox-modal");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxTitle = document.getElementById("lightbox-title");
  const lightboxSub = document.getElementById("lightbox-sub");
  const lightboxClose = document.getElementById("lightbox-close");
  const lightboxPrev = document.getElementById("lightbox-prev");
  const lightboxNext = document.getElementById("lightbox-next");
  const lightboxInquire = document.getElementById("lightbox-inquire");

  let currentLightboxIndex = 0;

  const renderLightboxItem = (index) => {
    const visibleItems = getVisibleGalleryItems();
    if (visibleItems.length === 0) return;

    currentLightboxIndex = (index + visibleItems.length) % visibleItems.length;
    const item = visibleItems[currentLightboxIndex];
    const src = item.getAttribute("data-img") || "";
    const title = item.getAttribute("data-title") || "";
    const subtitle = item.getAttribute("data-subtitle") || "";
    const imgEl = item.querySelector("img");
    const altText = imgEl ? imgEl.getAttribute("alt") || title : title;

    if (lightboxImg instanceof HTMLImageElement) {
      lightboxImg.src = src;
      lightboxImg.alt = altText;
    }
    if (lightboxTitle) lightboxTitle.textContent = title;
    if (lightboxSub) lightboxSub.textContent = subtitle;
  };

  const openLightbox = (itemEl) => {
    const visibleItems = getVisibleGalleryItems();
    const index = visibleItems.indexOf(itemEl);
    if (index === -1 || !lightboxModal) return;

    renderLightboxItem(index);
    lightboxModal.hidden = false;
    document.body.style.overflow = "hidden";
    if (lightboxClose) lightboxClose.focus();
  };

  const closeLightbox = () => {
    if (!lightboxModal || lightboxModal.hidden) return;
    lightboxModal.hidden = true;
    document.body.style.overflow = "";
  };

  galleryItems.forEach((item) => {
    const trigger = item.querySelector(".gallery-trigger");
    if (trigger) {
      trigger.addEventListener("click", () => openLightbox(item));
    }
  });

  if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
  if (lightboxPrev) {
    lightboxPrev.addEventListener("click", () => renderLightboxItem(currentLightboxIndex - 1));
  }
  if (lightboxNext) {
    lightboxNext.addEventListener("click", () => renderLightboxItem(currentLightboxIndex + 1));
  }

  if (lightboxModal) {
    lightboxModal.addEventListener("click", (event) => {
      if (event.target === lightboxModal) closeLightbox();
    });
  }

  if (lightboxInquire) {
    lightboxInquire.addEventListener("click", (event) => {
      event.preventDefault();
      const styleName = lightboxTitle ? lightboxTitle.textContent || "" : "";
      closeLightbox();
      jumpToEnquiry("", styleName ? `Interested in a style similar to: ${styleName}. ` : "");
    });
  }

  /* Global Keyboard Support for Modals & Mobile Drawer */
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeLightbox();
      closeServiceModal();
      setDrawerOpen(false);
    } else if (lightboxModal && !lightboxModal.hidden) {
      if (event.key === "ArrowLeft") {
        renderLightboxItem(currentLightboxIndex - 1);
      } else if (event.key === "ArrowRight") {
        renderLightboxItem(currentLightboxIndex + 1);
      }
    }
  });

  /* ------------------------------------------------------------------------
     9. Testimonial Carousel (Sample Placeholder Layout)
     ------------------------------------------------------------------------ */
  const carouselWrapper = document.getElementById("testimonial-carousel");
  const carouselTrack = document.getElementById("carousel-track");
  const prevSlideBtn = document.getElementById("carousel-prev");
  const nextSlideBtn = document.getElementById("carousel-next");
  const dotsContainer = document.getElementById("carousel-dots");
  const slides = carouselTrack ? Array.from(carouselTrack.children) : [];

  let activeSlide = 0;
  let autoSlideTimer = null;

  const updateCarousel = (newIndex) => {
    if (!carouselTrack || slides.length === 0) return;
    activeSlide = (newIndex + slides.length) % slides.length;
    carouselTrack.style.transform = `translateX(-${activeSlide * 100}%)`;

    if (dotsContainer) {
      Array.from(dotsContainer.children).forEach((dot, idx) => {
        const isCurrent = idx === activeSlide;
        dot.classList.toggle("active", isCurrent);
        dot.setAttribute("aria-selected", String(isCurrent));
      });
    }
  };

  if (dotsContainer && slides.length > 0) {
    slides.forEach((_, idx) => {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = idx === 0 ? "carousel-dot active" : "carousel-dot";
      dot.setAttribute("role", "tab");
      dot.setAttribute("aria-label", `View sample testimonial ${idx + 1}`);
      dot.setAttribute("aria-selected", idx === 0 ? "true" : "false");
      dot.addEventListener("click", () => {
        updateCarousel(idx);
        restartAutoSlide();
      });
      dotsContainer.appendChild(dot);
    });
  }

  const startAutoSlide = () => {
    if (prefersReducedMotion || slides.length <= 1) return;
    stopAutoSlide();
    autoSlideTimer = window.setInterval(() => {
      updateCarousel(activeSlide + 1);
    }, 6000);
  };

  const stopAutoSlide = () => {
    if (autoSlideTimer !== null) {
      window.clearInterval(autoSlideTimer);
      autoSlideTimer = null;
    }
  };

  const restartAutoSlide = () => {
    stopAutoSlide();
    startAutoSlide();
  };

  if (prevSlideBtn) {
    prevSlideBtn.addEventListener("click", () => {
      updateCarousel(activeSlide - 1);
      restartAutoSlide();
    });
  }

  if (nextSlideBtn) {
    nextSlideBtn.addEventListener("click", () => {
      updateCarousel(activeSlide + 1);
      restartAutoSlide();
    });
  }

  if (carouselWrapper) {
    carouselWrapper.addEventListener("mouseenter", stopAutoSlide);
    carouselWrapper.addEventListener("mouseleave", startAutoSlide);
    carouselWrapper.addEventListener("focusin", stopAutoSlide);
    carouselWrapper.addEventListener("focusout", startAutoSlide);

    let touchStartX = 0;
    carouselWrapper.addEventListener(
      "touchstart",
      (event) => {
        touchStartX = event.changedTouches[0].screenX;
      },
      { passive: true }
    );
    carouselWrapper.addEventListener(
      "touchend",
      (event) => {
        const diff = event.changedTouches[0].screenX - touchStartX;
        if (Math.abs(diff) > 45) {
          updateCarousel(diff > 0 ? activeSlide - 1 : activeSlide + 1);
          restartAutoSlide();
        }
      },
      { passive: true }
    );
  }

  startAutoSlide();

  /* ------------------------------------------------------------------------
     10. Contact Form Frontend Validation
     ------------------------------------------------------------------------ */
  const enquiryForm = document.getElementById("enquiry-form");
  const successPanel = document.getElementById("form-success-panel");
  const successSummary = document.getElementById("form-success-summary");
  const resetFormBtn = document.getElementById("reset-form-btn");

  const dateInput = document.getElementById("field-date");
  if (dateInput instanceof HTMLInputElement) {
    const todayIso = new Date().toISOString().split("T")[0];
    dateInput.setAttribute("min", todayIso);
  }

  const formFields = [
    {
      inputId: "field-name",
      errorId: "error-name",
      validate: (val) => (val.trim().length >= 2 ? "" : "Please enter your full name (at least 2 characters).")
    },
    {
      inputId: "field-phone",
      errorId: "error-phone",
      validate: (val) => {
        const digits = val.replace(/\D/g, "");
        return digits.length >= 7 && /^[+\d\s().-]+$/.test(val.trim())
          ? ""
          : "Please enter a valid phone number (at least 7 digits).";
      }
    },
    {
      inputId: "field-email",
      errorId: "error-email",
      validate: (val) =>
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim())
          ? ""
          : "Please enter a valid email address."
    },
    {
      inputId: "field-event-type",
      errorId: "error-event-type",
      validate: (val) => (val.trim() !== "" ? "" : "Please choose an event type.")
    },
    {
      inputId: "field-date",
      errorId: "error-date",
      validate: (val) => (val.trim() !== "" ? "" : "Please select your preferred event date.")
    },
    {
      inputId: "field-location",
      errorId: "error-location",
      validate: (val) =>
        val.trim().length >= 2 ? "" : "Please enter your event venue or neighborhood."
    },
    {
      inputId: "field-message",
      errorId: "error-message",
      validate: (val) =>
        val.trim().length >= 10
          ? ""
          : "Please share a few details about your decoration needs (at least 10 characters)."
    }
  ];

  const validateSingleField = (rule) => {
    const inputEl = document.getElementById(rule.inputId);
    const errorEl = document.getElementById(rule.errorId);
    if (
      !(
        inputEl instanceof HTMLInputElement ||
        inputEl instanceof HTMLSelectElement ||
        inputEl instanceof HTMLTextAreaElement
      )
    ) {
      return true;
    }

    const message = rule.validate(inputEl.value);
    if (errorEl) errorEl.textContent = message;
    inputEl.setAttribute("aria-invalid", message ? "true" : "false");
    return message === "";
  };

  formFields.forEach((rule) => {
    const inputEl = document.getElementById(rule.inputId);
    if (inputEl) {
      const eventName = inputEl.tagName === "SELECT" ? "change" : "input";
      inputEl.addEventListener(eventName, () => {
        if (inputEl.getAttribute("aria-invalid") === "true") {
          validateSingleField(rule);
        }
      });
    }
  });

  if (enquiryForm instanceof HTMLFormElement) {
    enquiryForm.addEventListener("submit", (event) => {
      event.preventDefault();

      let allValid = true;
      let firstInvalidInput = null;

      formFields.forEach((rule) => {
        const isFieldValid = validateSingleField(rule);
        if (!isFieldValid) {
          allValid = false;
          if (!firstInvalidInput) {
            firstInvalidInput = document.getElementById(rule.inputId);
          }
        }
      });

      if (!allValid) {
        if (firstInvalidInput) firstInvalidInput.focus();
        return;
      }

      const nameVal = document.getElementById("field-name");
      const eventVal = document.getElementById("field-event-type");
      const dateVal = document.getElementById("field-date");

      const displayName = nameVal instanceof HTMLInputElement ? nameVal.value.trim() : "Guest";
      const displayEvent = eventVal instanceof HTMLSelectElement ? eventVal.value : "your celebration";
      const displayDate = dateVal instanceof HTMLInputElement ? dateVal.value : "";

      if (successSummary) {
        successSummary.textContent = `Thank you, ${displayName}. Your ${displayEvent} enquiry${displayDate ? ` for ${displayDate}` : ""} passed all validation checks.`;
      }

      enquiryForm.hidden = true;
      if (successPanel) {
        successPanel.hidden = false;
        successPanel.focus();
      }
    });
  }

  if (resetFormBtn && enquiryForm instanceof HTMLFormElement) {
    resetFormBtn.addEventListener("click", () => {
      enquiryForm.reset();
      formFields.forEach((rule) => {
        const inputEl = document.getElementById(rule.inputId);
        const errorEl = document.getElementById(rule.errorId);
        if (inputEl) inputEl.setAttribute("aria-invalid", "false");
        if (errorEl) errorEl.textContent = "";
      });
      if (successPanel) successPanel.hidden = true;
      enquiryForm.hidden = false;
      if (nameInput instanceof HTMLInputElement) nameInput.focus();
    });
  }
});
