(() => {
  const D = window.CV;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const view = $("#view");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  let cleanups = [];

  /* ---------- theme ---------- */
  const root = document.documentElement;
  let saved = null; try { saved = localStorage.getItem("theme"); } catch (e) {}
  root.dataset.theme = saved || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  $("#theme").onclick = () => {
    const t = root.dataset.theme === "dark" ? "light" : "dark";
    root.dataset.theme = t; try { localStorage.setItem("theme", t); } catch (e) {}
  };
  $("#yr").textContent = new Date().getFullYear();

  /* ---------- mobile menu ---------- */
  const burger = $("#burger"), links = $("#links");
  burger.onclick = () => { burger.classList.toggle("open"); links.classList.toggle("open"); };

  /* ---------- views ---------- */
  const projCard = (p, i) => `
    <a class="pcard rv" href="#/project/${p.id}" style="--h:${p.hue};--h2:${p.hue2};--i:${i}">
      <div class="art"><span class="big">${esc(p.name.split(" ").map(w => w[0]).slice(0, 3).join(""))}</span></div>
      <div class="pbody">
        <div class="kind">${esc(p.kind)} ${p.status ? `<span class="badge">${esc(p.status)}</span>` : ""}</div>
        <h3>${esc(p.name)}</h3>
        <p>${esc(p.summary)}</p>
        <div class="chips">${p.tech.map(t => `<span class="chip">${esc(t)}</span>`).join("")}</div>
        <span class="link">View project <b>›</b></span>
      </div>
    </a>`;

  const skillsTiles = () => D.skills.map((s, i) => `
    <div class="tile rv ${i < 2 ? "s3" : i === 2 ? "s2" : i === 3 ? "s4" : "s6"}" style="--i:${i}">
      <span class="glow"></span>
      <h3><i>${s.icon}</i>${esc(s.group)}</h3>
      <div class="chips">${s.items.map(x => `<span class="chip">${esc(x)}</span>`).join("")}</div>
    </div>`).join("");

  const views = {
    home: () => `
      <section class="hero">
        <div class="orb o1"></div><div class="orb o2"></div><div class="orb o3"></div>
        <div>
          <div class="avatar fade"><img src="photo.jpg" alt="Portrait of Reeja Shakya" width="120" height="120"></div>
          <p class="tag fade" style="animation-delay:.1s">${esc(D.title)} · ${esc(D.location)}</p>
          <h1 class="display"><span class="ln"><span>Hi, I’m</span></span><span class="ln"><span class="grad">${esc(D.first)}.</span></span></h1>
          <div class="role-line fade" style="animation-delay:.7s" aria-live="polite"><span id="role"></span></div>
          <div class="cta fade" style="animation-delay:.95s">
            <a class="pill" href="#/projects">See my work</a>
            <a class="link" href="Reeja-Shakya-CV.docx" download>Download CV <b>›</b></a>
          </div>
        </div>
        <div class="scroll-cue" aria-hidden="true"></div>
      </section>

      <section>
        <div class="wrap">
          <p class="statement" id="statement">${esc(D.statement)}</p>
          <div class="stats">${D.stats.map((s, i) => `<div class="stat rv" style="--i:${i}"><b data-n="${s.n}" ${s.plain ? "data-plain" : ""}>0</b><span>${esc(s.label)}</span></div>`).join("")}</div>
        </div>
      </section>

      <section class="alt">
        <div class="wrap center">
          <h2 class="rv">Projects that<br><span class="grad">ship and teach.</span></h2>
          <p class="lede rv" style="--i:1;margin-top:18px">Data analysis and Django apps, built hands-on.</p>
        </div>
        <div class="wrap"><div class="pgrid">${D.projects.map(projCard).join("")}</div></div>
      </section>

      <section>
        <div class="wrap center">
          <h2 class="rv">Tools I think in.</h2>
          <div class="marquee rv" style="--i:1"><div class="mtrack">${[...D.strengths, ...D.strengths].map(s => `<span>${esc(s)}</span>`).join("")}</div></div>
          <p class="lede rv" style="margin-top:50px">Looking for a Python Developer or Data Analyst internship.</p>
          <p class="rv" style="margin-top:28px;--i:1"><a class="pill" href="#/contact">Get in touch</a></p>
        </div>
      </section>`,

    projects: () => `
      <section style="padding-bottom:60px"><div class="wrap center">
        <h1 class="display rv" style="font-size:clamp(44px,8vw,88px)">Projects.</h1>
        <p class="lede rv" style="--i:1;margin-top:18px">Three things I’ve built or am building.</p>
        <div class="pgrid" style="text-align:left">${D.projects.map(projCard).join("")}</div>
      </div></section>`,

    project: id => {
      const idx = D.projects.findIndex(p => p.id === id);
      if (idx < 0) return views.notfound();
      const p = D.projects[idx], n = D.projects[(idx + 1) % D.projects.length];
      return `
      <div class="wrap"><a class="back" href="#/projects">‹ All projects</a></div>
      <div style="--h:${p.hue};--h2:${p.hue2}">
        <div class="phero">
          <div class="kind fade">${esc(p.kind)} ${p.status ? `<span class="badge" style="background:rgba(255,255,255,.22);color:#fff">${esc(p.status)}</span>` : ""}</div>
          <h1 class="fade" style="animation-delay:.1s">${esc(p.name)}</h1>
          <p class="fade" style="animation-delay:.2s">${esc(p.summary)}</p>
        </div>
        <div class="narrow pdetail">
          <h2 class="rv" style="font-size:clamp(28px,4vw,44px)">What it does</h2>
          <ul>${p.points.map((x, i) => `<li class="rv" style="--i:${i}">${esc(x)}</li>`).join("")}</ul>
          <h2 class="rv" style="font-size:clamp(28px,4vw,44px);margin-top:70px">Built with</h2>
          <div class="chips rv" style="margin-top:24px">${p.tech.map(t => `<span class="chip">${esc(t)}</span>`).join("")}</div>
        </div>
      </div>
      <a class="next" href="#/project/${n.id}"><small>Next project</small><h3>${esc(n.name)} ›</h3></a>`;
    },

    skills: () => `
      <section style="padding-bottom:60px"><div class="wrap">
        <div class="center"><h1 class="display rv" style="font-size:clamp(44px,8vw,88px)">Skills.</h1>
        <p class="lede rv" style="--i:1;margin-top:18px">From clean data to working web apps.</p></div>
        <div class="bento">${skillsTiles()}</div>
      </div></section>`,

    about: () => `
      <section style="padding-bottom:60px"><div class="narrow">
        <h1 class="display rv" style="font-size:clamp(44px,8vw,88px)">Background.</h1>
        <figure class="portrait rv" style="--i:1"><img src="photo.jpg" alt="Reeja Shakya seated outdoors in a black embroidered kurta" loading="lazy"></figure>
        <p class="lede rv" style="--i:1;margin-top:26px">${esc(D.profile)}</p>
      </div></section>

      <section class="alt"><div class="narrow">
        <h2 class="rv">Education</h2>
        <p class="edu rv" style="margin-top:30px;--i:1">${esc(D.education.degree)}<br><span class="grad">${esc(D.education.grad.replace("Expected graduation ", "Class of "))}</span></p>
        <p class="lede rv" style="margin-top:18px;--i:2">${esc(D.education.school)} — ${esc(D.education.note)}</p>
      </div></section>

      <section><div class="narrow">
        <h2 class="rv">Training &amp; certifications</h2>
        <div class="tl" id="tl"><div class="fill"></div>
          ${D.training.map((t, i) => `<div class="ti rv" style="--i:${i % 2}"><h3>${esc(t.title)}</h3>
            <div class="org">${esc(t.org)} ${t.status ? `<span class="ok">${esc(t.status)}</span>` : ""}</div>
            <ul>${t.points.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>`).join("")}
        </div>
      </div></section>

      <section class="alt"><div class="narrow">
        <h2 class="rv">Languages</h2>
        ${D.languages.map((l, i) => `<div class="lang rv" style="--i:${i}"><div>${esc(l.name)}<span>${esc(l.level)}</span></div><div class="bar"><i data-w="${l.pct}"></i></div></div>`).join("")}
      </div></section>

      <section><div class="wrap center">
        <h2 class="rv">Core strengths</h2>
        <div class="chips rv" style="justify-content:center;margin-top:40px;--i:1">${D.strengths.map(s => `<span class="chip" style="font-size:19px;padding:11px 22px">${esc(s)}</span>`).join("")}</div>
      </div></section>`,

    contact: () => `
      <section style="min-height:calc(100vh - 140px);display:grid;align-items:center"><div class="wrap center">
        <h1 class="display rv" style="font-size:clamp(44px,8vw,96px)">Let’s <span class="grad">talk.</span></h1>
        <p class="lede rv" style="--i:1;margin-top:18px">Open to Python Developer and Data Analyst internships.</p>
        <div class="cgrid">
          <a class="ccard rv" href="mailto:${D.email}" data-copy="${D.email}"><small>Email</small><b>${esc(D.email)}</b><em>Send a message ›</em></a>
          <a class="ccard rv" style="--i:1" href="tel:${D.phone.replace(/\s/g, "")}" data-copy="${D.phone}"><small>Phone</small><b>${esc(D.phone)}</b><em>Call ›</em></a>
          <a class="ccard rv" style="--i:2" href="${D.linkedin}" target="_blank" rel="noopener"><small>LinkedIn</small><b>reeja-shakya</b><em>Connect ›</em></a>
          <a class="ccard rv" style="--i:3" href="${D.github}" target="_blank" rel="noopener"><small>GitHub</small><b>reejashakya01</b><em>See code ›</em></a>
        </div>
        <p class="rv" style="margin-top:44px"><a class="pill ghost" href="Reeja-Shakya-CV.docx" download>Download CV</a></p>
      </div></section>`,

    notfound: () => `<section><div class="wrap center"><h1 class="display">Not found.</h1><p class="lede" style="margin:18px 0 30px">That page doesn’t exist.</p><a class="pill" href="#/">Back to overview</a></div></section>`
  };

  /* ---------- effects ---------- */
  const fx = {
    reveal() {
      const io = new IntersectionObserver(es => es.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      }), { threshold: .12, rootMargin: "0px 0px -6% 0px" });
      $$(".rv", view).forEach(el => io.observe(el));
      cleanups.push(() => io.disconnect());
    },
    counters() {
      const io = new IntersectionObserver(es => es.forEach(e => {
        if (!e.isIntersecting) return; io.unobserve(e.target);
        const el = e.target, to = +el.dataset.n, plain = "plain" in el.dataset;
        if (reduce) { el.textContent = to; return; }
        const t0 = performance.now(), from = plain ? to - 40 : 0, dur = 1800;
        const tick = t => { const k = Math.min(1, (t - t0) / dur), v = Math.round(from + (to - from) * (1 - Math.pow(1 - k, 4))); el.textContent = v; if (k < 1) requestAnimationFrame(tick); };
        requestAnimationFrame(tick);
      }), { threshold: .6 });
      $$("[data-n]", view).forEach(el => io.observe(el));
      cleanups.push(() => io.disconnect());
    },
    roles() {
      const el = $("#role"); if (!el) return;
      let i = 0; const show = () => {
        el.style.opacity = 0; el.style.transform = "translateY(-60%)";
        setTimeout(() => {
          el.textContent = D.roles[i++ % D.roles.length];
          el.style.transition = "none"; el.style.transform = "translateY(60%)";
          requestAnimationFrame(() => requestAnimationFrame(() => { el.style.transition = ""; el.style.opacity = 1; el.style.transform = "none"; }));
        }, 450);
      };
      el.textContent = D.roles[i++];
      if (reduce) return;
      const id = setInterval(show, 2600);
      cleanups.push(() => clearInterval(id));
    },
    statement() {
      const el = $("#statement"); if (!el) return;
      el.innerHTML = el.textContent.split(" ").map(w => `<span class="w">${esc(w)}</span>`).join(" ");
      const ws = $$(".w", el);
      const upd = () => {
        const r = el.getBoundingClientRect(), vh = innerHeight;
        const p = Math.min(1, Math.max(0, (vh * .85 - r.top) / (r.height + vh * .35)));
        const n = Math.round(p * ws.length);
        ws.forEach((w, i) => w.classList.toggle("lit", i < n));
      };
      addEventListener("scroll", upd, { passive: true }); upd();
      cleanups.push(() => removeEventListener("scroll", upd));
    },
    tilt() {
      if (reduce || matchMedia("(hover:none)").matches) return;
      $$(".tile", view).forEach(t => {
        t.addEventListener("pointermove", e => {
          const r = t.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
          t.style.setProperty("--mx", x * 100 + "%"); t.style.setProperty("--my", y * 100 + "%");
          t.style.transform = `perspective(900px) rotateX(${(.5 - y) * 5}deg) rotateY(${(x - .5) * 6}deg) translateY(-3px)`;
        });
        t.addEventListener("pointerleave", () => { t.style.transform = ""; });
      });
    },
    parallax() {
      const orbs = $$(".orb", view); if (!orbs.length || reduce) return;
      const f = () => orbs.forEach((o, i) => o.style.translate = `0 ${scrollY * (.12 + i * .06)}px`);
      addEventListener("scroll", f, { passive: true });
      cleanups.push(() => removeEventListener("scroll", f));
    },
    timeline() {
      const tl = $("#tl"); if (!tl) return;
      const upd = () => { const r = tl.getBoundingClientRect(); const p = Math.min(1, Math.max(0, (innerHeight * .6 - r.top) / r.height)); tl.style.setProperty("--fh", p * 100 + "%"); };
      addEventListener("scroll", upd, { passive: true }); upd();
      cleanups.push(() => removeEventListener("scroll", upd));
    },
    bars() {
      const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.style.width = e.target.dataset.w + "%"; io.unobserve(e.target); } }), { threshold: .5 });
      $$(".bar i", view).forEach(b => io.observe(b));
      cleanups.push(() => io.disconnect());
    },
    copy() {
      $$("[data-copy]", view).forEach(a => a.addEventListener("contextmenu", () => {}));
    }
  };

  /* ---------- toast (copy on shift-click) ---------- */
  const toast = $("#toast") || Object.assign(document.body.appendChild(document.createElement("div")), { className: "toast", role: "status" });
  document.addEventListener("click", e => {
    const a = e.target.closest("[data-copy]");
    if (a && (e.shiftKey || e.metaKey)) {
      e.preventDefault();
      navigator.clipboard?.writeText(a.dataset.copy).then(() => { toast.textContent = "Copied to clipboard"; toast.classList.add("show"); setTimeout(() => toast.classList.remove("show"), 1800); });
    }
  });

  /* ---------- router ---------- */
  let first = true;
  const render = () => {
    cleanups.forEach(f => f()); cleanups = [];
    const parts = (location.hash.replace(/^#\/?/, "") || "").split("/");
    const name = parts[0] || "home";
    const html = name === "project" ? views.project(parts[1]) : (views[name] || views.notfound)();
    const titles = { home: "", projects: "Projects", skills: "Skills", about: "Background", contact: "Contact", project: "Project" };
    const p = name === "project" ? D.projects.find(x => x.id === parts[1]) : null;
    document.title = (p ? p.name : titles[name] ? titles[name] : "") ? `${p ? p.name : titles[name]} — Reeja Shakya` : "Reeja Shakya — Data Science & Python Developer";
    view.innerHTML = html;
    view.classList.remove("leave", "enter"); void view.offsetWidth; if (!reduce) view.classList.add("enter");
    scrollTo({ top: 0, behavior: "instant" });
    $$("#links a").forEach(a => a.classList.toggle("on", a.dataset.route === (name === "project" ? "projects" : name)));
    burger.classList.remove("open"); links.classList.remove("open");
    Object.values(fx).forEach(f => f());
    first = false;
  };
  const go = () => {
    if (first || reduce) return render();
    view.classList.add("leave");
    setTimeout(render, 240);
  };
  addEventListener("hashchange", go);

  /* ---------- global scroll ---------- */
  const bar = $("#progress"), nav = $("#nav");
  const onScroll = () => {
    const h = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${h > 0 ? scrollY / h : 0})`;
    nav.classList.toggle("scrolled", scrollY > 8);
  };
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  render();
})();
