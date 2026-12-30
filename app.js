/* Verba Language House — Cross-Page Theme, CEFR Check, Fluency Planner & Enrollment Handoff */
(function () {
  "use strict";

  var THEME_KEY = "vl_theme_v1";
  var DRAFT_KEY = "vl_enroll_draft_v1";
  var VALID_THEMES = ["editorial-paper", "library-linen", "evening-seminar"];

  function applyTheme(theme) {
    if (VALID_THEMES.indexOf(theme) === -1) theme = "editorial-paper";
    document.documentElement.setAttribute("data-theme", theme);
    try { localStorage.setItem(THEME_KEY, theme); } catch (e) {}
    document.querySelectorAll("[data-theme-option]").forEach(function (btn) {
      btn.setAttribute("aria-pressed", btn.getAttribute("data-theme-option") === theme ? "true" : "false");
    });
  }

  function initThemes() {
    var saved = "editorial-paper";
    try { saved = localStorage.getItem(THEME_KEY) || "editorial-paper"; } catch (e) {}
    applyTheme(saved);
    document.querySelectorAll("[data-theme-option]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        applyTheme(btn.getAttribute("data-theme-option"));
      });
    });
  }

  function initMobileMenu() {
    var toggle = document.getElementById("mobile-menu-toggle");
    var drawer = document.getElementById("mobile-drawer");
    if (!toggle || !drawer) return;
    toggle.addEventListener("click", function () {
      var open = drawer.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    drawer.querySelectorAll("a, button.view-tab-btn").forEach(function (el) {
      el.addEventListener("click", function () {
        drawer.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  function switchStandaloneView(viewId) {
    var views = document.querySelectorAll(".standalone-page-view");
    if (!views.length) return false;
    views.forEach(function (v) {
      v.classList.toggle("is-active", v.getAttribute("data-view") === viewId);
    });
    document.querySelectorAll("[data-switch-view]").forEach(function (btn) {
      btn.classList.toggle("is-active", btn.getAttribute("data-switch-view") === viewId);
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
    if (viewId === "enroll") hydrateEnrollDraft();
    return true;
  }

  function initStandaloneSwitcher() {
    document.querySelectorAll("[data-switch-view]").forEach(function (btn) {
      btn.addEventListener("click", function (e) {
        var target = btn.getAttribute("data-switch-view");
        if (switchStandaloneView(target)) e.preventDefault();
      });
    });
  }

  function saveAndGoEnroll(draftObj) {
    try { localStorage.setItem(DRAFT_KEY, JSON.stringify(draftObj)); } catch (e) {}
    if (!switchStandaloneView("enroll")) {
      window.location.href = "enroll.html";
    }
  }

  /* Page 2 Tool 01: 4-Question CEFR Placement Check */
  function initCefrEstimator() {
    var root = document.getElementById("cefr-tool");
    if (!root) return;

    var scores = { q1: 1, q2: 1, q3: 1, q4: 1 };
    var lang = "Spanish";
    var currentCefr = "A2";

    var badgeEl = document.getElementById("cefr-level-out");
    var cohortEl = document.getElementById("cefr-cohort-out");
    var focusEl = document.getElementById("cefr-focus-list");
    var enrollBtn = document.getElementById("cefr-enroll-btn");

    var levelMap = {
      A1: { cohort: "Foundations Seminar (A1)", focus: ["Core pronunciation & everyday greetings", "Present-tense speaking drills in pairs", "Survival travel & café roleplays"] },
      A2: { cohort: "Everyday Conversation (A2)", focus: ["Past & future narrative storytelling", "Listening comprehension at natural pace", "Weekly Newbury St culture salon"] },
      B1: { cohort: "Independent Fluency (B1)", focus: ["Expressing opinions & defending viewpoints", "Newspaper essays & short film debates", "Reducing translation lag in live dialogue"] },
      B2: { cohort: "Advanced Seminar & Debate (B2)", focus: ["Nuanced idiom, register & persuasion", "Professional meetings & presentation feedback", "Unabridged literature & podcast analysis"] },
      C1: { cohort: "Executive Mastery Salon (C1)", focus: ["Precision rhetoric & subtle humor", "Industry-specific negotiation simulations", "Near-native accent & pacing refinement"] }
    };

    function computeCefr() {
      var sum = scores.q1 + scores.q2 + scores.q3 + scores.q4;
      if (sum <= 5) currentCefr = "A1";
      else if (sum <= 8) currentCefr = "A2";
      else if (sum <= 11) currentCefr = "B1";
      else if (sum <= 14) currentCefr = "B2";
      else currentCefr = "C1";

      var info = levelMap[currentCefr];
      if (badgeEl) badgeEl.textContent = lang + " · CEFR " + currentCefr;
      if (cohortEl) cohortEl.textContent = info.cohort;
      if (focusEl) {
        focusEl.innerHTML = "";
        info.focus.forEach(function (f) {
          var li = document.createElement("li");
          li.textContent = f;
          focusEl.appendChild(li);
        });
      }
    }

    root.querySelectorAll("[data-cefr-lang]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        lang = btn.getAttribute("data-cefr-lang");
        root.querySelectorAll("[data-cefr-lang]").forEach(function (b) {
          b.setAttribute("aria-pressed", b === btn ? "true" : "false");
        });
        computeCefr();
      });
    });

    root.querySelectorAll("[data-cefr-q]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var q = btn.getAttribute("data-cefr-q");
        var val = Number(btn.getAttribute("data-cefr-val")) || 1;
        scores[q] = val;
        root.querySelectorAll('[data-cefr-q="' + q + '"]').forEach(function (b) {
          b.setAttribute("aria-pressed", b === btn ? "true" : "false");
        });
        computeCefr();
      });
    });

    if (enrollBtn) {
      enrollBtn.addEventListener("click", function () {
        saveAndGoEnroll({
          language: lang,
          level: currentCefr,
          plan: "Placement Result: " + lang + " CEFR " + currentCefr + " — " + levelMap[currentCefr].cohort
        });
      });
    }

    computeCefr();
  }

  /* Page 2 Tool 02: Fluency Timeline & Tuition Estimator */
  function initFluencyPlanner() {
    var root = document.getElementById("fluency-planner");
    if (!root) return;

    var pState = {
      lang: "Spanish",
      goal: "Conversational Fluency",
      format: "group"
    };

    var formats = {
      group: { name: "Small Group Seminar (2x/wk)", monthly: 340, hrsPerWeek: 4 },
      intensive: { name: "Intensive Immersion (4x/wk)", monthly: 620, hrsPerWeek: 8 },
      private: { name: "Private 1-on-1 Coaching (3x/wk)", monthly: 780, hrsPerWeek: 4.5 }
    };

    var goalHours = {
      "Travel Survival": 48,
      "Conversational Fluency": 96,
      "Business / Exam Prep": 120
    };

    var weeksEl = document.getElementById("plan-weeks");
    var hoursEl = document.getElementById("plan-hours");
    var monthlyEl = document.getElementById("plan-monthly");
    var hourlyEl = document.getElementById("plan-hourly");
    var summaryEl = document.getElementById("plan-summary");
    var carryBtn = document.getElementById("plan-carry-btn");
    var lastPlanStr = "";

    function computePlan() {
      var f = formats[pState.format];
      var langFactor = pState.lang === "Japanese" ? 1.35 : (pState.lang === "German" ? 1.15 : 1.0);
      var totalHrs = Math.round((goalHours[pState.goal] || 96) * langFactor);
      var weeks = Math.max(6, Math.ceil(totalHrs / f.hrsPerWeek));
      var hrsPerMonth = f.hrsPerWeek * 4;
      var perHour = f.monthly / hrsPerMonth;

      if (weeksEl) weeksEl.textContent = weeks + " weeks";
      if (hoursEl) hoursEl.textContent = totalHrs + " hrs";
      if (monthlyEl) monthlyEl.textContent = "$" + f.monthly + "/mo";
      if (hourlyEl) hourlyEl.textContent = "$" + perHour.toFixed(2) + "/hr";
      if (summaryEl) {
        summaryEl.textContent = pState.lang + " · " + pState.goal + " via " + f.name + " (" + f.hrsPerWeek + " guided hrs/week).";
      }

      lastPlanStr = pState.lang + " — " + f.name + " ($" + f.monthly + "/mo, ~" + weeks + " wks to " + pState.goal + ")";
    }

    root.querySelectorAll("[data-plan-lang]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        pState.lang = btn.getAttribute("data-plan-lang");
        root.querySelectorAll("[data-plan-lang]").forEach(function (b) {
          b.setAttribute("aria-pressed", b === btn ? "true" : "false");
        });
        computePlan();
      });
    });

    root.querySelectorAll("[data-plan-goal]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        pState.goal = btn.getAttribute("data-plan-goal");
        root.querySelectorAll("[data-plan-goal]").forEach(function (b) {
          b.setAttribute("aria-pressed", b === btn ? "true" : "false");
        });
        computePlan();
      });
    });

    root.querySelectorAll("[data-plan-format]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        pState.format = btn.getAttribute("data-plan-format");
        root.querySelectorAll("[data-plan-format]").forEach(function (b) {
          b.setAttribute("aria-pressed", b === btn ? "true" : "false");
        });
        computePlan();
      });
    });

    if (carryBtn) {
      carryBtn.addEventListener("click", function () {
        saveAndGoEnroll({
          language: pState.lang,
          level: "A2",
          plan: lastPlanStr
        });
      });
    }

    computePlan();
  }

  /* Page 3: Enrollment & Free Trial Intake */
  function hydrateEnrollDraft() {
    var banner = document.getElementById("enroll-handoff");
    var bannerText = document.getElementById("enroll-handoff-text");
    var langSel = document.getElementById("en-lang");
    var levelSel = document.getElementById("en-level");
    var planInput = document.getElementById("en-plan");
    if (!planInput) return;

    try {
      var raw = localStorage.getItem(DRAFT_KEY);
      if (!raw) return;
      var d = JSON.parse(raw);
      if (d && d.plan) {
        planInput.value = d.plan;
        if (langSel && d.language) langSel.value = d.language;
        if (levelSel && d.level) levelSel.value = d.level;
        if (banner && bannerText) {
          bannerText.textContent = "Loaded from Placement & Planner: " + d.plan;
          banner.classList.add("is-visible");
        }
      }
    } catch (e) {}
  }

  function initEnrollForm() {
    var form = document.getElementById("enroll-form");
    if (!form) return;

    hydrateEnrollDraft();

    var cohortSchedule = "Weekday Evenings (18:30)";
    document.querySelectorAll("[data-cohort-time]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        cohortSchedule = btn.getAttribute("data-cohort-time");
        document.querySelectorAll("[data-cohort-time]").forEach(function (b) {
          b.setAttribute("aria-pressed", b === btn ? "true" : "false");
        });
      });
    });

    var clearBtn = document.getElementById("clear-enroll-draft");
    if (clearBtn) {
      clearBtn.addEventListener("click", function () {
        try { localStorage.removeItem(DRAFT_KEY); } catch (e) {}
        var banner = document.getElementById("enroll-handoff");
        if (banner) banner.classList.remove("is-visible");
        var planInput = document.getElementById("en-plan");
        if (planInput) planInput.value = "Complimentary Trial Seminar";
      });
    }

    var errBox = document.getElementById("en-error");
    var confirmBox = document.getElementById("en-confirm");
    var codeEl = document.getElementById("en-code");
    var detailEl = document.getElementById("en-detail");
    var resetBtn = document.getElementById("en-reset-btn");

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = (document.getElementById("en-name").value || "").trim();
      var email = (document.getElementById("en-email").value || "").trim();
      var lang = document.getElementById("en-lang").value;
      var level = document.getElementById("en-level").value;
      var mode = document.getElementById("en-mode").value;
      var plan = (document.getElementById("en-plan").value || "").trim();

      var emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      if (name.length < 2 || !emailOk) {
        if (errBox) {
          errBox.textContent = "Please enter your full name and a valid email address to reserve your trial seminar.";
          errBox.classList.add("is-visible");
        }
        return;
      }

      if (errBox) errBox.classList.remove("is-visible");
      var code = "VL-" + (1000 + Math.floor(Math.random() * 9000));
      if (codeEl) codeEl.textContent = "Enrollment Reference: " + code;
      if (detailEl) {
        detailEl.textContent =
          "Trial seat reserved for " + name + " (" + email + ") in " + lang + " (" + level + ") · " +
          cohortSchedule + " · Mode: " + mode + ". Study note: " + plan + ".";
      }
      form.style.display = "none";
      if (confirmBox) confirmBox.classList.add("is-visible");
    });

    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        form.reset();
        form.style.display = "block";
        if (confirmBox) confirmBox.classList.remove("is-visible");
      });
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    initThemes();
    initMobileMenu();
    initStandaloneSwitcher();
    initCefrEstimator();
    initFluencyPlanner();
    initEnrollForm();
  });
})();
