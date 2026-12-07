(() => {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(pointer: fine)").matches;

  /* 1. Interactive Knowledge Graph Canvas */
  const canvas = document.getElementById("graphCanvas");
  if (canvas) {
    const ctx = canvas.getContext("2d");
    let w = 0;
    let h = 0;
    const pointer = { x: -999, y: -999 };
    const nodes = [];

    const resize = () => {
      w = canvas.width = canvas.offsetWidth;
      h = canvas.height = canvas.offsetHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    for (let i = 0; i < 44; i++) {
      nodes.push({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        r: Math.random() * 1.8 + 1.1,
        gold: i % 3 === 0,
      });
    }

    if (finePointer) {
      window.addEventListener("mousemove", (e) => {
        const rect = canvas.getBoundingClientRect();
        pointer.x = e.clientX - rect.left;
        pointer.y = e.clientY - rect.top;
      }, { passive: true });
    }

    const renderGraph = () => {
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        if (!reducedMotion) {
          a.x += a.vx;
          a.y += a.vy;
          if (a.x < 0 || a.x > w) a.vx *= -1;
          if (a.y < 0 || a.y > h) a.vy *= -1;
        }

        ctx.beginPath();
        ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
        ctx.fillStyle = a.gold ? "rgba(229, 184, 105, 0.55)" : "rgba(56, 189, 248, 0.42)";
        ctx.fill();

        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 145) {
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = `rgba(229, 184, 105, ${(1 - dist / 145) * 0.16})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }

        const pd = Math.hypot(a.x - pointer.x, a.y - pointer.y);
        if (pd < 180) {
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(pointer.x, pointer.y);
          ctx.strokeStyle = `rgba(56, 189, 248, ${(1 - pd / 180) * 0.28})`;
          ctx.stroke();
        }
      }
      if (!reducedMotion) requestAnimationFrame(renderGraph);
    };
    renderGraph();
  }

  /* 2. Cursor Spotlight & 3D Dossier Tilt */
  const spot = document.getElementById("spot");
  const tiltCard = document.getElementById("tiltCard");
  if (finePointer && !reducedMotion) {
    window.addEventListener("mousemove", (e) => {
      if (spot) {
        spot.style.opacity = "1";
        spot.style.left = `${e.clientX}px`;
        spot.style.top = `${e.clientY}px`;
      }
    }, { passive: true });

    if (tiltCard) {
      tiltCard.addEventListener("mousemove", (e) => {
        const r = tiltCard.getBoundingClientRect();
        const rx = ((e.clientY - r.top) / r.height - 0.5) * -9;
        const ry = ((e.clientX - r.left) / r.width - 0.5) * 9;
        tiltCard.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
      });
      tiltCard.addEventListener("mouseleave", () => {
        tiltCard.style.transform = "rotateX(0deg) rotateY(0deg)";
      });
    }
  }

  /* 3. Scroll Line, Auto-Hiding Nav & Active Links */
  const nav = document.getElementById("nav");
  const scrollLine = document.getElementById("scrollLine");
  const navLinks = document.querySelectorAll(".nav-pill a");
  const navSections = Array.from(navLinks)
    .map((a) => document.querySelector(a.getAttribute("href")))
    .filter(Boolean);

  let lastY = window.scrollY;
  const onScroll = () => {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (scrollLine) scrollLine.style.width = `${max > 0 ? Math.min(100, (y / max) * 100) : 0}%`;

    if (nav) {
      nav.classList.toggle("hide", y > 140 && y > lastY);
    }
    lastY = y;

    let activeId = "";
    for (const sec of navSections) {
      if (sec.offsetTop <= y + 180) activeId = sec.id;
    }
    navLinks.forEach((a) => {
      a.classList.toggle("active", a.getAttribute("href") === `#${activeId}`);
    });
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* 4. Hero Rotating Verb */
  const swapEls = document.querySelectorAll("#swap em");
  if (swapEls.length > 1 && !reducedMotion) {
    let idx = 0;
    setInterval(() => {
      swapEls[idx].classList.remove("on");
      idx = (idx + 1) % swapEls.length;
      swapEls[idx].classList.add("on");
    }, 2600);
  }

  /* 5. Scroll Reveal & Stat Counters */
  const rvs = document.querySelectorAll(".rv");
  if (reducedMotion) {
    rvs.forEach((el) => el.classList.add("in"));
  } else {
    const rvObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            rvObs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    rvs.forEach((el) => rvObs.observe(el));
  }

  const counters = document.querySelectorAll("[data-count]");
  const animateCount = (el) => {
    const target = parseFloat(el.dataset.count || "0");
    const decimals = parseInt(el.dataset.decimals || "0", 10);
    if (reducedMotion) {
      el.textContent = target.toFixed(decimals);
      return;
    }
    const start = performance.now();
    const step = (now) => {
      const p = Math.min(1, (now - start) / 1000);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = (target * eased).toFixed(decimals);
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  if (counters.length) {
    const cObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCount(entry.target);
            cObs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.35 }
    );
    counters.forEach((c) => cObs.observe(c));
  }

  /* 6. Interactive Classroom Syllabus Explorer */
  const COURSES = {
    dbms: {
      badge: "CORE CSE / IT · THEORY & LAB",
      tools: "SQL Server · SSMS · PostgreSQL · MySQL · Oracle",
      title: "Database Management Systems",
      desc: "Teaching students how to design normalized schemas, enforce relational integrity, clean large datasets, and optimize query performance across enterprise database engines.",
      modules: [
        ["Module 01", "Relational Modeling & Normalization"],
        ["Module 02", "SQL Extraction, Cleaning & Joins"],
        ["Module 03", "Integrity Constraints & SSMS Tuning"],
        ["Module 04", "Cross-Engine Lab (MySQL, PostgreSQL, Oracle)"],
      ],
      code: `-- Lab Exercise: Clean & aggregate telemetry in SQL Server (SSMS)\nSELECT department_id, COUNT(*) AS records_verified\nFROM dbo.student_lab_metrics\nWHERE integrity_status = 'VALID'\nGROUP BY department_id;`,
    },
    python: {
      badge: "PROGRAMMING · CORE LAB",
      tools: "Python 3 · PyCharm IDE · Debugging",
      title: "Python Programming & Debugging",
      desc: "Guiding students from algorithmic fundamentals to clean, modular Python scripts with hands-on debugging, profiling, and structured data handling in PyCharm IDE.",
      modules: [
        ["Module 01", "Control Flow, Functions & Data Structures"],
        ["Module 02", "Modular Scripting & File Processing"],
        ["Module 03", "PyCharm Breakpoints & Step Debugging"],
        ["Module 04", "SQL-to-Python Analytical Pipelines"],
      ],
      code: `# Lab Exercise: Modular Python dataset validation\ndef summarize_scores(records):\n    valid = [r for r in records if 0 <= r["score"] <= 100]\n    return round(sum(r["score"] for r in valid) / len(valid), 2)`,
    },
    bi: {
      badge: "ANALYTICS & BI · PROJECT LAB",
      tools: "Power BI · SQL Server · Data Visualization",
      title: "Data Analytics & Visualization",
      desc: "Training learners to turn raw SQL datasets into interactive Power BI dashboards, uncover actionable trends, and communicate analytical insights clearly.",
      modules: [
        ["Module 01", "Data Extraction & Cleaning Workflows"],
        ["Module 02", "Star Schema Modeling for BI"],
        ["Module 03", "Interactive Power BI Visuals & KPIs"],
        ["Module 04", "Executive Trend Storytelling"],
      ],
      code: `// Lab Workflow: SQL Server -> Power BI Trend Model\n1. Extract & sanitize raw tables via SSMS\n2. Model KPI relationships & drill-down filters\n3. Publish interactive visual insights`,
    },
    security: {
      badge: "POSTGRADUATE · RESEARCH SEMINAR",
      tools: "Federated Learning · APT Detection · IoMT",
      title: "Federated AI & Threat Defense",
      desc: "Introducing advanced students to privacy-preserving federated threat intelligence, attack path prediction, and clinical blast-radius constrained mitigation.",
      modules: [
        ["Module 01", "Federated Learning Without Raw Log Sharing"],
        ["Module 02", "Multi-Campus APT Detection (FedAPTStop)"],
        ["Module 03", "Attack Path Prediction & Containment"],
        ["Module 04", "IoMT Blast-Radius Constraints (FedHealthStop)"],
      ],
      code: `# Research Seminar: Blast-Radius Constrained Mitigation\nif predicted_blast_radius(action, iomt_graph) <= CLINICAL_SAFE_LIMIT:\n    deploy_autonomous_mitigation(action)`,
    },
  };

  const tabs = document.querySelectorAll(".syl-tab");
  const svBadge = document.getElementById("svBadge");
  const svTools = document.getElementById("svTools");
  const svTitle = document.getElementById("svTitle");
  const svDesc = document.getElementById("svDesc");
  const svModules = document.getElementById("svModules");
  const svCode = document.getElementById("svCode");

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const data = COURSES[tab.dataset.course];
      if (!data) return;

      tabs.forEach((t) => {
        const on = t === tab;
        t.classList.toggle("active", on);
        t.setAttribute("aria-selected", String(on));
      });

      if (svBadge) svBadge.textContent = data.badge;
      if (svTools) svTools.textContent = data.tools;
      if (svTitle) svTitle.textContent = data.title;
      if (svDesc) svDesc.textContent = data.desc;
      if (svModules) {
        svModules.innerHTML = data.modules
          .map(([k, v]) => `<div><span>${k}</span><strong>${v}</strong></div>`)
          .join("");
      }
      if (svCode) {
        svCode.querySelector("code").textContent = data.code;
      }
    });
  });

  /* 7. Interactive Research Architecture Nodes & Card Shine */
  document.querySelectorAll(".arch").forEach((arch) => {
    const key = arch.dataset.arch;
    const noteBox = document.getElementById(`note-${key}`);
    const nodes = arch.querySelectorAll(".arch-node");
    nodes.forEach((btn) => {
      btn.addEventListener("click", () => {
        nodes.forEach((n) => n.classList.remove("active"));
        btn.classList.add("active");
        if (noteBox) noteBox.textContent = btn.dataset.note || "";
      });
    });
  });

  document.querySelectorAll(".pub").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - r.left}px`);
      card.style.setProperty("--my", `${e.clientY - r.top}px`);
    });
  });

  /* 8. Scroll-linked Timeline Progress */
  const tl = document.getElementById("tl");
  const tlFill = document.getElementById("tlFill");
  const steps = document.querySelectorAll(".step");
  const updateTl = () => {
    if (!tl || !tlFill) return;
    const rect = tl.getBoundingClientRect();
    const vh = window.innerHeight;
    const pct = Math.min(100, Math.max(0, ((vh * 0.65 - rect.top) / rect.height) * 100));
    tlFill.style.height = `${pct}%`;
    steps.forEach((s) => s.classList.toggle("on", s.getBoundingClientRect().top < vh * 0.72));
  };
  updateTl();
  window.addEventListener("scroll", updateTl, { passive: true });

  /* 9. Toast, Copy Citations, Copy Email/Phone, Print CV & Live IST Clock */
  const toast = document.getElementById("toast");
  let timer = null;
  const showToast = (msg) => {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(timer);
    timer = setTimeout(() => toast.classList.remove("show"), 2200);
  };

  const copyStr = async (str) => {
    try {
      await navigator.clipboard.writeText(str);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = str;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
  };

  document.querySelectorAll(".copy-cite").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const cite = btn.dataset.cite || "";
      if (!cite) return;
      await copyStr(cite);
      const orig = btn.textContent;
      btn.textContent = "Copied ✓";
      showToast("Citation copied to clipboard");
      setTimeout(() => (btn.textContent = orig), 1800);
    });
  });

  const bindCopy = (btnId, textId, label) => {
    const btn = document.getElementById(btnId);
    const el = document.getElementById(textId);
    if (!btn || !el) return;
    btn.addEventListener("click", async () => {
      await copyStr(el.textContent.trim());
      const orig = btn.textContent;
      btn.textContent = "Copied ✓";
      showToast(`${label} copied`);
      setTimeout(() => (btn.textContent = orig), 1800);
    });
  };
  bindCopy("copyEmailBtn", "emailText", "Email");
  bindCopy("copyPhoneBtn", "phoneText", "Phone");

  ["printBtn", "printBtnBottom"].forEach((id) => {
    const btn = document.getElementById(id);
    if (btn) btn.addEventListener("click", () => window.print());
  });

  const clock = document.getElementById("clock");
  if (clock) {
    const fmt = new Intl.DateTimeFormat("en-IN", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    });
    const tick = () => (clock.textContent = `${fmt.format(new Date())} IST`);
    tick();
    setInterval(tick, 1000);
  }
})();
