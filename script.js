/**
 * Keshav Kumar — Clean Portfolio Engine
 * Features: Subtle Scroll Reveal, Typewriter, REST API Simulator,
 * Skills Filter, Web Audio SFX, Dev CLI Console, and Resume Modal.
 */

document.addEventListener("DOMContentLoaded", () => {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ==========================================
  // 1. WEB AUDIO API SYNTHESIZER (Opt-in)
  // ==========================================
  let audioCtx = null;
  let audioEnabled = false;

  function initAudio() {
    if (!audioCtx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) {
        audioCtx = new AudioContext();
      }
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume();
    }
  }

  function playUiSound(freq = 480, type = "sine", duration = 0.08, gainVal = 0.05) {
    if (!audioEnabled || !audioCtx) return;
    try {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(gainVal, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + duration);
    } catch (e) {
      console.warn("Audio play error", e);
    }
  }

  const audioToggle = document.getElementById("audioToggle");
  if (audioToggle) {
    audioToggle.addEventListener("click", () => {
      initAudio();
      audioEnabled = !audioEnabled;
      document.body.setAttribute("data-audio", audioEnabled ? "on" : "off");
      if (audioEnabled) {
        playUiSound(620, "triangle", 0.12, 0.08);
        showToast("Audio SFX enabled 🔊", "info");
      } else {
        showToast("Audio SFX muted 🔇", "info");
      }
    });
  }

  document.addEventListener("click", (e) => {
    if (e.target.closest("button, a, .skill-box, .project-showcase, .contact-info-card")) {
      playUiSound(540, "sine", 0.05, 0.035);
    }
  });

  // ==========================================
  // 2. TOAST NOTIFICATION ENGINE
  // ==========================================
  const toastContainer = document.getElementById("toastContainer");

  function showToast(message, type = "info") {
    if (!toastContainer) return;
    const toast = document.createElement("div");
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
      <span class="toast-dot" style="color: var(--accent-secondary);">●</span>
      <span>${message}</span>
    `;
    toastContainer.appendChild(toast);
    playUiSound(720, "sine", 0.1, 0.05);

    setTimeout(() => {
      toast.style.transition = "opacity 0.3s ease";
      toast.style.opacity = "0";
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  }

  // ==========================================
  // 3. COPY EMAIL TO CLIPBOARD
  // ==========================================
  document.querySelectorAll(".copy-email-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const email = btn.getAttribute("data-email") || "keshav93a@gmail.com";
      navigator.clipboard
        .writeText(email)
        .then(() => {
          showToast("Email copied to clipboard! (keshav93a@gmail.com)", "success");
        })
        .catch(() => {
          showToast("Email: keshav93a@gmail.com", "info");
        });
    });
  });

  // ==========================================
  // 5. SCROLL PROGRESS BAR & NAVBAR SCROLL-SPY
  // ==========================================
  const scrollBar = document.getElementById("scrollBar");
  const navbar = document.getElementById("navbar");
  const navLinks = document.querySelectorAll(".nav-link");
  const sections = document.querySelectorAll("section[id]");

  function handleScroll() {
    const totalHeight = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
    const progress = (window.scrollY / totalHeight) * 100;
    if (scrollBar) {
      scrollBar.style.width = `${progress}%`;
    }

    if (navbar) {
      navbar.classList.toggle("scrolled", window.scrollY > 40);
    }

    let current = "";
    sections.forEach((sec) => {
      const top = sec.offsetTop - 170;
      if (window.scrollY >= top) {
        current = sec.getAttribute("id");
      }
    });

    navLinks.forEach((link) => {
      link.classList.toggle("active", link.getAttribute("href") === `#${current}`);
    });
  }

  window.addEventListener("scroll", handleScroll, { passive: true });
  handleScroll();

  // ==========================================
  // 6. SUBTLE SCROLL REVEAL
  // ==========================================
  const revealItems = document.querySelectorAll("[data-reveal]");
  if ("IntersectionObserver" in window && !prefersReducedMotion) {
    const revealObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("revealed");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    revealItems.forEach((el) => revealObserver.observe(el));
  } else {
    revealItems.forEach((el) => el.classList.add("revealed"));
  }

  // ==========================================
  // 7. TYPEWRITER EFFECT
  // ==========================================
  const typewriterEl = document.getElementById("typewriter");
  const titles = [
    "Java Backend Developer",
    "Spring Boot & REST Architect",
    "Spring Security & JWT Specialist",
    "Hibernate / JPA & MySQL Engineer",
    "Layered MVC Practitioner",
  ];

  let titleIndex = 0;
  let charIndex = 0;
  let isDeleting = false;

  function typeEffect() {
    if (!typewriterEl) return;
    const currentTitle = titles[titleIndex];

    if (!isDeleting) {
      typewriterEl.textContent = currentTitle.substring(0, charIndex + 1);
      charIndex++;
      if (charIndex === currentTitle.length) {
        isDeleting = true;
        setTimeout(typeEffect, 1800);
        return;
      }
      setTimeout(typeEffect, 70);
    } else {
      typewriterEl.textContent = currentTitle.substring(0, charIndex - 1);
      charIndex--;
      if (charIndex === 0) {
        isDeleting = false;
        titleIndex = (titleIndex + 1) % titles.length;
        setTimeout(typeEffect, 280);
        return;
      }
      setTimeout(typeEffect, 35);
    }
  }
  setTimeout(typeEffect, 400);

  // ==========================================
  // 8. CODE WINDOW TABS & REST SANDBOX
  // ==========================================
  const codeTabs = document.querySelectorAll(".code-tab");
  const codeTabContents = document.querySelectorAll(".code-tab-content");

  codeTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      codeTabs.forEach((t) => t.classList.remove("active"));
      codeTabContents.forEach((c) => c.classList.remove("active"));

      tab.classList.add("active");
      const targetId = tab.getAttribute("data-tab");
      const targetContent = document.getElementById(targetId);
      if (targetContent) {
        targetContent.classList.add("active");
      }
    });
  });

  const runApiBtn = document.getElementById("runApiDemoBtn");
  const sandboxStatus = document.getElementById("sandboxStatus");
  const sandboxTime = document.getElementById("sandboxTime");
  const sandboxJson = document.getElementById("sandboxJson");

  if (runApiBtn) {
    runApiBtn.addEventListener("click", () => {
      runApiBtn.disabled = true;
      runApiBtn.innerHTML = `<span>Executing...</span>`;

      setTimeout(() => {
        const latency = Math.floor(Math.random() * 20 + 28);
        if (sandboxTime) sandboxTime.textContent = `Latency: ${latency}ms`;
        if (sandboxStatus) {
          sandboxStatus.innerHTML = `<span class="status-dot"></span> Status: 200 OK`;
        }
        if (sandboxJson) {
          sandboxJson.innerHTML = `<code>{
  "timestamp": "${new Date().toISOString()}",
  "status": 200,
  "message": "Authenticated JWT claim verified via RSA-2048",
  "data": {
    "totalEvents": 3,
    "events": [
      {
        "id": "EVT-902",
        "title": "Spring Boot 3.3 Microservices Deep Dive",
        "organizer": "Keshav Kumar",
        "seatsAvailable": 142,
        "securityRole": "ROLE_CUSTOMER"
      },
      {
        "id": "EVT-903",
        "title": "Hibernate Performance Tuning & N+1 Solved",
        "organizer": "Gurugram Tech Community",
        "seatsAvailable": 65,
        "securityRole": "ROLE_ORGANIZER"
      }
    ]
  }
}</code>`;
        }

        runApiBtn.disabled = false;
        runApiBtn.innerHTML = `<span>Send Request</span><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="5 3 19 12 5 21 5 3"/></svg>`;
        showToast("REST Endpoint returned 200 OK (" + latency + "ms)", "success");
      }, 300);
    });
  }

  document.querySelectorAll(".test-api-trigger").forEach((btn) => {
    btn.addEventListener("click", () => {
      const apiTab = document.querySelector('.code-tab[data-tab="tab-api"]');
      if (apiTab) {
        apiTab.click();
        const heroSection = document.getElementById("hero");
        if (heroSection) {
          heroSection.scrollIntoView({ behavior: "smooth" });
        }
        setTimeout(() => {
          if (runApiBtn) runApiBtn.click();
        }, 450);
      }
    });
  });

  document.querySelectorAll(".inspect-mvc-trigger").forEach((btn) => {
    btn.addEventListener("click", () => {
      const archSection = document.getElementById("architecture");
      if (archSection) {
        archSection.scrollIntoView({ behavior: "smooth" });
        showToast("Inspecting Layered MVC Architecture", "info");
      }
    });
  });

  // ==========================================
  // 9. SKILLS FILTERING & PROGRESS BARS
  // ==========================================
  const filterBtns = document.querySelectorAll(".filter-btn");
  const skillBoxes = document.querySelectorAll(".skill-box");

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const filter = btn.getAttribute("data-filter");

      skillBoxes.forEach((box) => {
        const cat = box.getAttribute("data-category");
        if (filter === "all" || cat === filter) {
          box.classList.remove("hidden");
          box.classList.add("revealed", "animated");
        } else {
          box.classList.add("hidden");
        }
      });
    });
  });

  const skillObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("animated");
        }
      });
    },
    { threshold: 0.2 }
  );
  skillBoxes.forEach((box) => skillObserver.observe(box));

  // Hero Metrics Counter
  const counters = document.querySelectorAll(".counter");
  const counterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const target = parseFloat(entry.target.getAttribute("data-target"));
          const isDecimal = target % 1 !== 0;
          let current = 0;
          const step = target / 25;
          const interval = setInterval(() => {
            current += step;
            if (current >= target) {
              entry.target.textContent = isDecimal ? target.toFixed(1) : target;
              clearInterval(interval);
            } else {
              entry.target.textContent = isDecimal ? current.toFixed(1) : Math.floor(current);
            }
          }, 25);
          counterObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 }
  );
  counters.forEach((c) => counterObserver.observe(c));

  // ==========================================
  // 10. RESUME MODAL SYSTEM
  // ==========================================
  const resumeModal = document.getElementById("resumeModal");
  const openResumeBtn = document.getElementById("openResumeModalBtn");
  const openResumeHubBtn = document.getElementById("openResumeModalFromHub");
  const closeResumeBtn = document.getElementById("closeResumeModalBtn");

  function openModal() {
    if (resumeModal) {
      resumeModal.classList.add("open");
      resumeModal.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
    }
  }

  function closeModal() {
    if (resumeModal) {
      resumeModal.classList.remove("open");
      resumeModal.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
    }
  }

  if (openResumeBtn) openResumeBtn.addEventListener("click", openModal);
  if (openResumeHubBtn) openResumeHubBtn.addEventListener("click", openModal);
  if (closeResumeBtn) closeResumeBtn.addEventListener("click", closeModal);

  if (resumeModal) {
    resumeModal.addEventListener("click", (e) => {
      if (e.target === resumeModal) closeModal();
    });
  }

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeModal();
      closeCli();
    }
  });

  // ==========================================
  // 11. INTERACTIVE DEVELOPER CLI (TERMINAL)
  // ==========================================
  const cliDrawer = document.getElementById("cliDrawer");
  const openCliBtn = document.getElementById("openCliBtn");
  const closeCliBtn = document.getElementById("closeCliBtn");
  const cliInput = document.getElementById("cliInput");
  const cliHistory = document.getElementById("cliHistory");

  function openCli() {
    if (cliDrawer) {
      cliDrawer.classList.add("open");
      if (cliInput) cliInput.focus();
    }
  }

  function closeCli() {
    if (cliDrawer) {
      cliDrawer.classList.remove("open");
    }
  }

  if (openCliBtn) openCliBtn.addEventListener("click", openCli);
  if (closeCliBtn) closeCliBtn.addEventListener("click", closeCli);

  window.addEventListener("keydown", (e) => {
    if (e.key === "`" || e.key === "~") {
      if (document.activeElement.tagName !== "INPUT" && document.activeElement.tagName !== "TEXTAREA") {
        e.preventDefault();
        if (cliDrawer && cliDrawer.classList.contains("open")) {
          closeCli();
        } else {
          openCli();
        }
      }
    }
  });

  const cliCommands = {
    help: "Commands: bio, skills, projects, education, training, contact, resume, api-test, clear, exit",
    bio: "Keshav Kumar: B.Tech CSE (2026, Gurugram Univ GPA 7.6). Specialized in Core Java, Spring Boot, Spring Security, Hibernate, MySQL, and DSA.",
    skills: "Java, SQL, Spring Boot, Spring MVC, Spring Security, Servlets, JSP, JDBC, Hibernate/JPA, MySQL, REST APIs, Thymeleaf, Git, Maven.",
    projects: "1. EventHub (Spring Boot REST + JWT/RSA) | 2. E-Commerce Web App (Spring Boot + MVC) | 3. Student Management System (CRUD).",
    education: "Gurugram University — B.Tech Computer Science & Engineering (2022-2026) | GPA: 7.6 / 10.0.",
    training: "Qspiders (Full Stack Java), SDK ITS (Data Structures & Algorithms), MENTORTCA (Java & Backend).",
    contact: "Email: keshav93a@gmail.com | Phone: +91 9350854280 | LinkedIn: /in/keshavkumar2457 | GitHub: /keshav-144",
    resume: () => {
      openModal();
      return "Opening Keshav's verified resume modal...";
    },
    "api-test": () => {
      if (runApiBtn) runApiBtn.click();
      return "Triggering simulated Spring Boot REST endpoint call (GET /api/v1/events/upcoming)...";
    },
    clear: () => {
      if (cliHistory) cliHistory.innerHTML = "";
      return "";
    },
    exit: () => {
      closeCli();
      return "Closing developer terminal...";
    },
    whoami: "You are a tech recruiter / software engineer visiting Keshav Kumar's portfolio.",
  };

  if (cliInput) {
    cliInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        const val = cliInput.value.trim().toLowerCase();
        if (!val) return;

        const line = document.createElement("div");
        line.className = "cli-line";
        line.innerHTML = `<span class="cli-prompt">&gt;</span> ${val}`;
        cliHistory.appendChild(line);

        let response = "";
        if (cliCommands[val]) {
          response = typeof cliCommands[val] === "function" ? cliCommands[val]() : cliCommands[val];
        } else {
          response = `Command not recognized: '${val}'. Type <span class="cli-highlight">'help'</span> for list of commands.`;
        }

        if (response) {
          const respLine = document.createElement("div");
          respLine.className = "cli-line";
          respLine.innerHTML = response;
          cliHistory.appendChild(respLine);
        }

        cliInput.value = "";
        cliHistory.scrollTop = cliHistory.scrollHeight;
      }
    });
  }

  // ==========================================
  // 12. MOBILE HAMBURGER MENU
  // ==========================================
  const mobileToggle = document.getElementById("mobileToggle");
  const navMenu = document.getElementById("navMenu");

  if (mobileToggle && navMenu) {
    mobileToggle.addEventListener("click", () => {
      navMenu.classList.toggle("open");
    });

    navMenu.querySelectorAll(".nav-link").forEach((link) => {
      link.addEventListener("click", () => {
        navMenu.classList.remove("open");
      });
    });
  }

  // ==========================================
  // 13. CONTACT FORM HANDLER
  // ==========================================
  const contactForm = document.getElementById("contactForm");
  if (contactForm) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("formName").value;
      const email = document.getElementById("formEmail").value;
      const subject = document.getElementById("formSubject").value;
      const message = document.getElementById("formMessage").value;

      showToast(`Thank you ${name}! Opening email client...`, "success");

      const mailtoUrl = `mailto:keshav93a@gmail.com?subject=${encodeURIComponent(
        subject
      )}&body=${encodeURIComponent(`Hi Keshav,\n\nName: ${name}\nEmail: ${email}\n\n${message}`)}`;

      setTimeout(() => {
        window.location.href = mailtoUrl;
      }, 600);

      contactForm.reset();
    });
  }
});
