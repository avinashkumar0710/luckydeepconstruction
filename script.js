/* Lucky Deep Construction — shared interactions, calculators, smart assistant & Hindi/EN toggle */
(function () {
  "use strict";

  var root = document.documentElement;
  root.classList.add("has-js");

  var fmtINR = function (num) {
    return "₹" + Math.round(num).toLocaleString("en-IN");
  };

  /* 1. Header elevation on scroll */
  var header = document.getElementById("siteHeader");
  if (header) {
    var onScroll = function () {
      header.classList.toggle("is-scrolled", window.scrollY > 8);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* 2. Mobile navigation drawer */
  var toggle = document.getElementById("menuToggle");
  var drawer = document.getElementById("mobileNav");

  if (toggle && drawer) {
    var setMenu = function (open) {
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      drawer.classList.toggle("is-open", open);
      document.body.style.overflow = open ? "hidden" : "";
    };

    toggle.addEventListener("click", function () {
      setMenu(toggle.getAttribute("aria-expanded") !== "true");
    });

    drawer.addEventListener("click", function (event) {
      if (event.target.closest("a")) setMenu(false);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && drawer.classList.contains("is-open")) {
        setMenu(false);
      }
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 920) setMenu(false);
    });
  }

  /* 3. Reveal on scroll */
  var revealItems = document.querySelectorAll(".reveal");
  if (revealItems.length) {
    if ("IntersectionObserver" in window) {
      var observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              observer.unobserve(entry.target);
            }
          });
        },
        { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
      );
      revealItems.forEach(function (item) {
        observer.observe(item);
      });
    } else {
      revealItems.forEach(function (item) {
        item.classList.add("is-visible");
      });
    }
  }

  /* 4. Hero video play/pause */
  var heroVideo = document.querySelector("[data-hero-video]");
  var heroVideoToggle = document.querySelector("[data-hero-video-toggle]");

  if (heroVideo && heroVideoToggle) {
    var setVideoState = function (playing) {
      heroVideoToggle.classList.toggle("is-paused", !playing);
      heroVideoToggle.setAttribute(
        "aria-label",
        playing ? "Pause background video" : "Play background video"
      );
      heroVideoToggle.setAttribute("aria-pressed", playing ? "false" : "true");
    };

    var syncVideoState = function () {
      setVideoState(!heroVideo.paused);
    };

    heroVideoToggle.addEventListener("click", function () {
      if (heroVideo.paused) {
        heroVideo.play();
      } else {
        heroVideo.pause();
      }
    });

    heroVideo.addEventListener("play", syncVideoState);
    heroVideo.addEventListener("pause", syncVideoState);

    if (heroVideo.readyState >= 2) {
      syncVideoState();
    } else {
      heroVideo.addEventListener("loadeddata", syncVideoState, { once: true });
    }

    if (
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      heroVideo.removeAttribute("autoplay");
      heroVideo.pause();
      setVideoState(false);
    }
  }

  /* 5. Set minimum date on Site Visit date pickers to today */
  var todayIso = new Date().toISOString().slice(0, 10);
  document.querySelectorAll('input[type="date"][name="visit_date"]').forEach(function (inp) {
    if (!inp.getAttribute("min")) inp.setAttribute("min", todayIso);
  });

  /* 6. Pre-select enquiry interest from URL query parameter (?interest=...) */
  try {
    var params = new URLSearchParams(window.location.search);
    var preselect = params.get("interest");
    if (preselect) {
      document.querySelectorAll('select[name="interest"]').forEach(function (sel) {
        var lower = preselect.toLowerCase();
        for (var i = 0; i < sel.options.length; i++) {
          if (sel.options[i].text.toLowerCase().indexOf(lower) !== -1) {
            sel.selectedIndex = i;
            break;
          }
        }
      });
    }
  } catch (e) {}

  /* 7. Contact & Site Visit Scheduler forms -> Save to XAMPP PHP backend + WhatsApp / Email */
  var persistLeadToBackend = function (payload) {
    if (window.location.protocol === "file:") return Promise.resolve(false);
    return fetch("save-enquiry.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    })
      .then(function (r) {
        return r.ok ? r.json() : null;
      })
      .then(function (res) {
        return !!(res && res.ok);
      })
      .catch(function () {
        return false;
      });
  };

  document.querySelectorAll("[data-contact-form]").forEach(function (form) {
    var buildPayload = function (channel) {
      var data = new FormData(form);
      return {
        name: (data.get("name") || "").toString().trim(),
        phone: (data.get("phone") || "").toString().trim(),
        email: (data.get("email") || "").toString().trim(),
        interest: (data.get("interest") || "Lucky Deep Construction").toString().trim(),
        visit_date: (data.get("visit_date") || "").toString().trim(),
        visit_slot: (data.get("visit_slot") || "").toString().trim(),
        message: (data.get("message") || "").toString().trim(),
        channel: channel,
        source_page: window.location.pathname
      };
    };

    var waBtn = form.querySelector("[data-send-whatsapp]");
    if (waBtn) {
      waBtn.addEventListener("click", function () {
        if (!form.reportValidity()) return;
        var p = buildPayload("WhatsApp");
        persistLeadToBackend(p);

        var text = [
          "Hello Lucky Deep Construction,",
          "I am sending an enquiry from your website:",
          "",
          "Name: " + p.name,
          "Phone: " + p.phone,
          p.email ? "Email: " + p.email : null,
          "Interested in: " + p.interest,
          p.visit_date ? "Preferred Site Visit Date: " + p.visit_date : null,
          p.visit_slot ? "Preferred Time Slot: " + p.visit_slot : null,
          p.message ? "Message: " + p.message : null
        ]
          .filter(Boolean)
          .join("\n");

        var status = form.querySelector(".form-status");
        if (status) {
          status.textContent =
            "Enquiry logged! Opening WhatsApp chat with Lucky Deep Construction (+91 98934 32097)...";
          status.classList.add("is-visible");
        }
        window.open(
          "https://wa.me/919893432097?text=" + encodeURIComponent(text),
          "_blank",
          "noopener"
        );
      });
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var p = buildPayload("Email/Web");
      var status = form.querySelector(".form-status");

      persistLeadToBackend(p).then(function (savedOnServer) {
        var lines = [
          "Name: " + p.name,
          "Phone: " + p.phone,
          "Email: " + (p.email || "(Not provided)"),
          "Interested in: " + p.interest,
          p.visit_date ? "Preferred Visit Date: " + p.visit_date : null,
          p.visit_slot ? "Preferred Time Slot: " + p.visit_slot : null,
          "",
          p.message || "(No message)"
        ].filter(function (v) {
          return v !== null;
        });

        if (status) {
          status.textContent = savedOnServer
            ? "Saved to our Risali office lead desk! Also opening your email app as a copy."
            : "Opening your email app with these details. For an instant reply, use WhatsApp or call 98934 32097.";
          status.classList.add("is-visible");
        }

        var mailto =
          "mailto:luckydeepconstructions@gmail.com" +
          "?subject=" +
          encodeURIComponent("Website enquiry — " + p.interest) +
          "&body=" +
          encodeURIComponent(lines.join("\n"));

        window.location.href = mailto;
      });
    });
  });

  /* 8. Interactive Home Loan EMI Calculator ([data-emi-calc]) */
  document.querySelectorAll("[data-emi-calc]").forEach(function (box) {
    var amountInput = box.querySelector('[data-emi-input="amount"]');
    var rateInput = box.querySelector('[data-emi-input="rate"]');
    var yearsInput = box.querySelector('[data-emi-input="years"]');
    if (!amountInput || !rateInput || !yearsInput) return;

    var amountOut = box.querySelector('[data-emi-val="amount"]');
    var rateOut = box.querySelector('[data-emi-val="rate"]');
    var yearsOut = box.querySelector('[data-emi-val="years"]');
    var emiOut = box.querySelector('[data-emi-out="monthly"]');
    var prinOut = box.querySelector('[data-emi-out="principal"]');
    var intOut = box.querySelector('[data-emi-out="interest"]');
    var totalOut = box.querySelector('[data-emi-out="total"]');
    var meterFill = box.querySelector("[data-emi-meter]");
    var waLink = box.querySelector("[data-emi-wa]");

    var updateEmi = function () {
      var P = parseFloat(amountInput.value) || 3000000;
      var annual = parseFloat(rateInput.value) || 8.5;
      var years = parseInt(yearsInput.value, 10) || 20;
      var r = annual / 12 / 100;
      var n = years * 12;
      var emi = r > 0 ? (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1) : P / n;
      var total = emi * n;
      var interest = Math.max(0, total - P);
      var prinPct = total > 0 ? Math.round((P / total) * 100) : 50;

      if (amountOut) amountOut.textContent = fmtINR(P);
      if (rateOut) rateOut.textContent = annual.toFixed(2) + "% p.a.";
      if (yearsOut) yearsOut.textContent = years + " years";
      if (emiOut) emiOut.textContent = fmtINR(emi) + " / mo";
      if (prinOut) prinOut.textContent = fmtINR(P) + " (" + prinPct + "%)";
      if (intOut) intOut.textContent = fmtINR(interest) + " (" + (100 - prinPct) + "%)";
      if (totalOut) totalOut.textContent = fmtINR(total);
      if (meterFill) meterFill.style.width = prinPct + "%";

      if (waLink) {
        var msg =
          "Hello Lucky Deep Construction, I used your Home Loan EMI Calculator:\n" +
          "• Loan Amount: " + fmtINR(P) + "\n" +
          "• Interest Rate: " + annual.toFixed(2) + "%\n" +
          "• Tenure: " + years + " years\n" +
          "• Estimated EMI: " + fmtINR(emi) + "/month\n" +
          "Please guide me on SBI / AXIS Bank loan approval and unit pricing.";
        waLink.setAttribute(
          "href",
          "https://wa.me/919893432097?text=" + encodeURIComponent(msg)
        );
      }
    };

    [amountInput, rateInput, yearsInput].forEach(function (el) {
      el.addEventListener("input", updateEmi);
    });

    box.querySelectorAll("[data-preset-target]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var targetName = btn.getAttribute("data-preset-target");
        var val = btn.getAttribute("data-preset-val");
        var inp = box.querySelector('[data-emi-input="' + targetName + '"]');
        if (inp && val) {
          inp.value = val;
          box
            .querySelectorAll('[data-preset-target="' + targetName + '"]')
            .forEach(function (b) {
              b.classList.toggle("is-active", b === btn);
            });
          updateEmi();
        }
      });
    });

    updateEmi();
  });

  /* 9. "Book, Buy & Build" Construction Cost Estimator ([data-cost-calc]) */
  document.querySelectorAll("[data-cost-calc]").forEach(function (box) {
    var plotInput = box.querySelector('[data-cost-input="plot"]');
    var floorsSel = box.querySelector('[data-cost-input="floors"]');
    var tierSel = box.querySelector('[data-cost-input="tier"]');
    if (!plotInput || !floorsSel || !tierSel) return;

    var plotOut = box.querySelector('[data-cost-val="plot"]');
    var rangeOut = box.querySelector('[data-cost-out="range"]');
    var builtOut = box.querySelector('[data-cost-out="builtup"]');
    var rateOut = box.querySelector('[data-cost-out="rate"]');
    var timeOut = box.querySelector('[data-cost-out="timeline"]');
    var waLink = box.querySelector("[data-cost-wa]");

    var floorFactors = { simplex: 0.72, duplex: 1.32, triplex: 1.85 };
    var floorTime = {
      simplex: "6 – 8 months",
      duplex: "9 – 11 months",
      triplex: "12 – 14 months"
    };
    var tierRates = { standard: 1550, signature: 1780, luxury: 2100 };

    var fmtLakhs = function (rupees) {
      var l = rupees / 100000;
      return l >= 100 ? "₹" + (l / 100).toFixed(2) + " Cr" : "₹" + l.toFixed(1) + " L";
    };

    var updateCost = function () {
      var plot = parseInt(plotInput.value, 10) || 1500;
      var fKey = floorsSel.value || "duplex";
      var tKey = tierSel.value || "signature";

      var builtUp = Math.round(plot * (floorFactors[fKey] || 1.32));
      var rate = tierRates[tKey] || 1780;
      var base = builtUp * rate;
      var low = base * 0.95;
      var high = base * 1.05;

      if (plotOut) plotOut.textContent = plot.toLocaleString("en-IN") + " sq. ft.";
      if (rangeOut) rangeOut.textContent = fmtLakhs(low) + " – " + fmtLakhs(high);
      if (builtOut) builtOut.textContent = "~" + builtUp.toLocaleString("en-IN") + " sq. ft.";
      if (rateOut) rateOut.textContent = fmtINR(rate) + " / sq. ft.";
      if (timeOut) timeOut.textContent = floorTime[fKey] || "9 – 11 months";

      if (waLink) {
        var fText = floorsSel.options[floorsSel.selectedIndex].text;
        var tText = tierSel.options[tierSel.selectedIndex].text;
        var msg =
          "Hello Lucky Deep Construction, I used your House Construction Cost Estimator:\n" +
          "• Plot Size: " + plot.toLocaleString("en-IN") + " sq. ft.\n" +
          "• Structure: " + fText + " (~" + builtUp.toLocaleString("en-IN") + " sq. ft. built-up)\n" +
          "• Finish Tier: " + tText + "\n" +
          "• Estimated Budget: " + fmtLakhs(low) + " – " + fmtLakhs(high) + "\n" +
          "I would like to discuss Vastu layout planning and construction.";
        waLink.setAttribute(
          "href",
          "https://wa.me/919893432097?text=" + encodeURIComponent(msg)
        );
      }
    };

    plotInput.addEventListener("input", updateCost);
    floorsSel.addEventListener("change", updateCost);
    tierSel.addEventListener("change", updateCost);

    box.querySelectorAll("[data-plot-preset]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        plotInput.value = btn.getAttribute("data-plot-preset");
        box.querySelectorAll("[data-plot-preset]").forEach(function (b) {
          b.classList.toggle("is-active", b === btn);
        });
        updateCost();
      });
    });

    updateCost();
  });

  /* 10. Filterable gallery tabs */
  document.querySelectorAll("[data-gallery-filter]").forEach(function (tabBar) {
    var targetId = tabBar.getAttribute("data-gallery-filter");
    var grid = document.getElementById(targetId);
    if (!grid) return;

    var tabs = Array.prototype.slice.call(tabBar.querySelectorAll("[data-filter]"));
    var items = Array.prototype.slice.call(grid.querySelectorAll("[data-category]"));

    var applyFilter = function (cat) {
      tabs.forEach(function (btn) {
        var active = btn.getAttribute("data-filter") === cat;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-selected", active ? "true" : "false");
      });

      items.forEach(function (fig) {
        var match = cat === "all" || fig.getAttribute("data-category") === cat;
        if (match) {
          fig.removeAttribute("hidden");
          fig.classList.add("is-visible");
        } else {
          fig.setAttribute("hidden", "");
        }
      });
    };

    tabs.forEach(function (btn) {
      btn.addEventListener("click", function () {
        applyFilter(btn.getAttribute("data-filter"));
      });
    });

    var hashMap = {
      "#brochure": "brochure",
      "#site-photos": "site",
      "#sample-interior": "interior",
      "#handover-ceremony": "handover"
    };

    var syncFromHash = function () {
      var mapped = hashMap[window.location.hash];
      if (mapped) {
        applyFilter(mapped);
        var section = tabBar.closest("section");
        if (section) section.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    };

    syncFromHash();
    window.addEventListener("hashchange", syncFromHash);
  });

  /* 11. Accessible full-screen Lightbox */
  var galleryFigures = Array.prototype.slice.call(
    document.querySelectorAll(".gallery-grid figure, .plan-card, .maps-grid-4 figure")
  );

  if (galleryFigures.length) {
    galleryFigures.forEach(function (fig) {
      fig.setAttribute("data-lightbox-item", "");
      fig.setAttribute("tabindex", "0");
      fig.setAttribute("role", "button");
    });

    var lb = document.createElement("div");
    lb.className = "lightbox";
    lb.setAttribute("role", "dialog");
    lb.setAttribute("aria-modal", "true");
    lb.setAttribute("aria-label", "Image preview");
    lb.innerHTML =
      '<button class="lightbox__btn lightbox__close" type="button" aria-label="Close preview">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>' +
      "</button>" +
      '<button class="lightbox__btn lightbox__btn--prev" type="button" aria-label="Previous image">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>' +
      "</button>" +
      '<div class="lightbox__stage">' +
      '<img class="lightbox__img" src="" alt="">' +
      '<div class="lightbox__bar">' +
      '<span class="lightbox__caption"></span>' +
      '<span class="lightbox__counter"></span>' +
      "</div>" +
      "</div>" +
      '<button class="lightbox__btn lightbox__btn--next" type="button" aria-label="Next image">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>' +
      "</button>";

    document.body.appendChild(lb);

    var lbImg = lb.querySelector(".lightbox__img");
    var lbCap = lb.querySelector(".lightbox__caption");
    var lbCount = lb.querySelector(".lightbox__counter");
    var activeList = [];
    var activeIndex = 0;
    var lastFocused = null;

    var getVisibleSiblings = function (fig) {
      var container = fig.closest(".gallery-grid, .plan-grid, .maps-grid-4");
      if (!container) return [fig];
      return Array.prototype.slice
        .call(container.querySelectorAll("[data-lightbox-item]"))
        .filter(function (el) {
          return !el.hasAttribute("hidden");
        });
    };

    var renderSlide = function () {
      var current = activeList[activeIndex];
      if (!current) return;
      var img = current.querySelector("img");
      var cap = current.querySelector("figcaption");
      lbImg.src = img ? img.getAttribute("src") : "";
      lbImg.alt = img ? img.getAttribute("alt") || "" : "";
      lbCap.textContent = cap ? cap.textContent : lbImg.alt;
      lbCount.textContent = activeIndex + 1 + " / " + activeList.length;
    };

    var openLightbox = function (fig) {
      lastFocused = document.activeElement;
      activeList = getVisibleSiblings(fig);
      activeIndex = Math.max(0, activeList.indexOf(fig));
      renderSlide();
      lb.classList.add("is-open");
      document.body.style.overflow = "hidden";
      lb.querySelector(".lightbox__close").focus();
    };

    var closeLightbox = function () {
      if (!lb.classList.contains("is-open")) return;
      lb.classList.remove("is-open");
      document.body.style.overflow = "";
      if (lastFocused && lastFocused.focus) lastFocused.focus();
    };

    var stepSlide = function (delta) {
      if (!activeList.length) return;
      activeIndex = (activeIndex + delta + activeList.length) % activeList.length;
      renderSlide();
    };

    galleryFigures.forEach(function (fig) {
      fig.addEventListener("click", function () {
        openLightbox(fig);
      });
      fig.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openLightbox(fig);
        }
      });
    });

    lb.querySelector(".lightbox__close").addEventListener("click", closeLightbox);
    lb.querySelector(".lightbox__btn--prev").addEventListener("click", function () {
      stepSlide(-1);
    });
    lb.querySelector(".lightbox__btn--next").addEventListener("click", function () {
      stepSlide(1);
    });

    lb.addEventListener("click", function (e) {
      if (e.target === lb) closeLightbox();
    });

    document.addEventListener("keydown", function (e) {
      if (!lb.classList.contains("is-open")) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") stepSlide(-1);
      if (e.key === "ArrowRight") stepSlide(1);
    });
  }

  /* 12. 24/7 Smart Property Assistant Widget (bound to floating "Ask help" button) */
  var helpTriggers = document.querySelectorAll(".float-action--help");
  if (helpTriggers.length) {
    var widget = document.createElement("aside");
    widget.className = "assistant-widget";
    widget.setAttribute("aria-label", "Lucky Deep Property Assistant");
    widget.innerHTML =
      '<div class="assistant-header">' +
      "<div><strong>Lucky Deep Property Desk</strong><span>Instant answers · Risali, Bhilai (Since 1990)</span></div>" +
      '<button class="assistant-close" type="button" aria-label="Close assistant">&times;</button>' +
      "</div>" +
      '<div class="assistant-log">' +
      '<div class="assistant-msg assistant-msg--bot">' +
      "Namaste! Welcome to <strong>Lucky Deep Construction</strong>. Ask me about our ready-to-move RERA flats, residential plots, 3 BHK rentals, EMI or site visits:" +
      "</div>" +
      "</div>" +
      '<div class="assistant-chips">' +
      '<button class="assistant-chip" type="button" data-ask="Deep Heritage flats & RERA">Deep Heritage &amp; RERA</button>' +
      '<button class="assistant-chip" type="button" data-ask="Plots in Shanti Kunj & Dhanora">Plots (Risali / Dhanora)</button>' +
      '<button class="assistant-chip" type="button" data-ask="3 BHK Rental & Resale flats">Rental &amp; Resale</button>' +
      '<button class="assistant-chip" type="button" data-ask="Bank loan & EMI support">Bank Loan &amp; EMI</button>' +
      '<button class="assistant-chip" type="button" data-ask="Download Deep Heritage brochure">E-Brochure PDF</button>' +
      '<button class="assistant-chip" type="button" data-ask="Office address & site visit timings">Book Site Visit</button>' +
      "</div>" +
      '<form class="assistant-input-bar">' +
      '<input type="text" placeholder="Ask about price, RERA, plots, loan..." aria-label="Ask a question">' +
      '<button type="submit">Ask</button>' +
      "</form>";

    document.body.appendChild(widget);

    var log = widget.querySelector(".assistant-log");
    var input = widget.querySelector(".assistant-input-bar input");

    var appendMsg = function (html, isBot) {
      var div = document.createElement("div");
      div.className = "assistant-msg " + (isBot ? "assistant-msg--bot" : "assistant-msg--user");
      if (isBot) {
        div.innerHTML = html;
      } else {
        div.textContent = html;
      }
      log.appendChild(div);
      log.scrollTop = log.scrollHeight;
    };

    var getReply = function (q) {
      var s = q.toLowerCase();
      if (s.indexOf("brochure") !== -1 || s.indexOf("pdf") !== -1 || s.indexOf("plan") !== -1) {
        return 'You can view or save our official printable E-Brochure with 2D/3D floor plans &amp; specs here: <a href="deep-heritage-brochure.html">Open Deep Heritage E-Brochure (PDF)</a>.';
      }
      if (s.indexOf("rera") !== -1 || s.indexOf("heritage") !== -1) {
        return '<strong>Deep Heritage</strong> (Panchsheel Sector B, Borsi Colony, Durg 491001) is CG-RERA registered under <strong>PCG RERA 200618000255</strong>. Ready-to-move 2 BHK (~1,290 sq ft), 3 BHK (~1,490 sq ft) &amp; 3/4 BHK penthouses with KONE lifts &amp; Kerovit fittings. <a href="deep-heritage.html">View 37 photos &amp; specs</a>.';
      }
      if (s.indexOf("plot") !== -1 || s.indexOf("shanti") !== -1 || s.indexOf("dhanora") !== -1 || s.indexOf("build") !== -1) {
        return 'Under <strong>Book, Buy &amp; Build</strong> we offer:<br>1. Diverted residential plots at Street 19 A, Shanti Kunj, Risali (<strong>1,200 – 2,400 sq. ft.</strong>)<br>2. Investment land at Dhanora.<br><a href="upcoming-projects.html">Explore plots &amp; cost estimator</a>.';
      }
      if (s.indexOf("rent") !== -1 || s.indexOf("resale") !== -1 || s.indexOf("resell") !== -1 || s.indexOf("deep apartment") !== -1) {
        return 'Current live inventory:<br>• <strong>Rental:</strong> 3 BHK furnished &amp; unfurnished flats at Deep Heritage, Borsi.<br>• <strong>Resale:</strong> 2, 3 BHK &amp; 3 BHK penthouse flats at Deep Apartment, Risali.<br><a href="services.html#live-listings">Enquire on Services page</a>.';
      }
      if (s.indexOf("loan") !== -1 || s.indexOf("emi") !== -1 || s.indexOf("bank") !== -1 || s.indexOf("sbi") !== -1 || s.indexOf("price") !== -1 || s.indexOf("cost") !== -1) {
        return 'Our projects are approved &amp; financed by <strong>SBI, AXIS Bank, ICICI, LIC HFL &amp; UCO Bank</strong>. Try our <a href="index.html#emi-calculator">Home Loan EMI Calculator</a> or <a href="https://wa.me/919893432097?text=Hello%20Lucky%20Deep%20Construction%2C%20please%20share%20current%20unit%20pricing%20and%20loan%20details." target="_blank" rel="noopener">ask current price on WhatsApp</a>.';
      }
      if (s.indexOf("visit") !== -1 || s.indexOf("office") !== -1 || s.indexOf("address") !== -1 || s.indexOf("time") !== -1 || s.indexOf("phone") !== -1 || s.indexOf("contact") !== -1) {
        return '<strong>Main Office:</strong> Ground Floor, Plot 1 &amp; 2, Street 17, Pragati Nagar (W), Risali, Bhilai 490006.<br><strong>Hours:</strong> Mon–Sat 10:30 AM – 7:30 PM, Sun 11:00 AM – 7:00 PM.<br>Call <a href="tel:+919893432097">+91 98934 32097</a> or <a href="contact.html#enquiry">book a site visit slot</a>.';
      }
      return 'Thank you! For exact unit availability or custom house quotes, call <a href="tel:+919893432097">+91 98934 32097</a> or <a href="https://wa.me/919893432097?text=' + encodeURIComponent("Hello Lucky Deep Construction, " + q) + '" target="_blank" rel="noopener">continue this chat on WhatsApp</a>.';
    };

    var handleQuestion = function (q) {
      if (!q) return;
      appendMsg(q, false);
      window.setTimeout(function () {
        appendMsg(getReply(q), true);
      }, 180);
    };

    helpTriggers.forEach(function (btn) {
      btn.addEventListener("click", function (e) {
        e.preventDefault();
        widget.classList.toggle("is-open");
        if (widget.classList.contains("is-open")) input.focus();
      });
    });

    widget.querySelector(".assistant-close").addEventListener("click", function () {
      widget.classList.remove("is-open");
    });

    widget.querySelectorAll("[data-ask]").forEach(function (chip) {
      chip.addEventListener("click", function () {
        handleQuestion(chip.getAttribute("data-ask"));
      });
    });

    widget.querySelector(".assistant-input-bar").addEventListener("submit", function (e) {
      e.preventDefault();
      var q = input.value.trim();
      if (!q) return;
      input.value = "";
      handleQuestion(q);
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && widget.classList.contains("is-open")) {
        widget.classList.remove("is-open");
      }
    });
  }

  try {
    localStorage.removeItem("ldc_lang");
  } catch (e) {}
})();
