(function () {
  "use strict";

  const nav = document.getElementById("siteNav");
  const toggle = document.getElementById("navToggle");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      const open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    nav.querySelectorAll(".nav-links a").forEach(function (link) {
      link.addEventListener("click", function () {
        nav.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  document.querySelectorAll("#faqList .faq-item button").forEach(function (button) {
    button.addEventListener("click", function () {
      const item = button.parentElement;
      const open = item.classList.contains("open");
      document.querySelectorAll("#faqList .faq-item").forEach(function (other) {
        other.classList.remove("open");
        const mark = other.querySelector("span");
        if (mark) mark.textContent = "+";
      });
      if (!open) {
        item.classList.add("open");
        const mark = button.querySelector("span");
        if (mark) mark.textContent = "–";
      }
    });
  });

  function closeModals() {
    document.querySelectorAll(".modal-backdrop.open").forEach(function (modal) {
      modal.classList.remove("open");
    });
  }

  document.querySelectorAll("[data-modal]").forEach(function (button) {
    button.addEventListener("click", function () {
      const modal = document.getElementById(button.getAttribute("data-modal"));
      if (modal) modal.classList.add("open");
    });
  });

  document.querySelectorAll("[data-close]").forEach(function (button) {
    button.addEventListener("click", closeModals);
  });

  document.querySelectorAll(".modal-backdrop").forEach(function (backdrop) {
    backdrop.addEventListener("click", function (event) {
      if (event.target === backdrop) closeModals();
    });
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") closeModals();
  });

  const form = document.getElementById("waitlistForm");
  const status = document.getElementById("waitlistStatus");
  if (form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      const name = document.getElementById("waitlistName").value.trim();
      const email = document.getElementById("waitlistEmail").value.trim();
      const role = document.getElementById("waitlistRole").value.trim();
      if (!name || !email || !role || email.indexOf("@") === -1) {
        status.style.color = "#fca5a5";
        status.textContent = "Please add your name, a valid email, and your role or company.";
        return;
      }
      let entries = [];
      try {
        entries = JSON.parse(localStorage.getItem("launchreel_waitlist") || "[]");
        if (!Array.isArray(entries)) entries = [];
      } catch (err) {
        entries = [];
      }
      entries.push({
        name: name,
        email: email,
        role: role,
        savedAt: new Date().toISOString()
      });
      localStorage.setItem("launchreel_waitlist", JSON.stringify(entries));
      status.style.color = "#86efac";
      status.textContent = "You are on the list, " + name.split(" ")[0] + ". We saved this early-access request in your browser.";
      form.reset();
    });
  }

  const canvas = document.getElementById("heroCanvas");
  if (canvas && window.LaunchReelMotion && window.LaunchReelData) {
    const startPreview = function () {
      const player = new window.LaunchReelMotion.LaunchReelPlayer(canvas, {
        autoplay: true,
        loop: true,
        aspect: "16:9"
      });
      player.load(window.LaunchReelData.clone(window.LaunchReelData.SAMPLES[0]));
    };
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(startPreview).catch(startPreview);
    } else {
      startPreview();
    }
  }
})();
