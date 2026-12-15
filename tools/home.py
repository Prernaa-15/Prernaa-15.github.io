"""Homepage content and renderer. Edit the data below, then run `python tools/build.py`.

PROJECTS drive three places at once: the featured cards (featured=True), the domain filter
counts and the full archive table. `repo` is where a click on the title goes; projects with
private code set `writeup` instead and are labelled "Private".
"""
import html

GH = "https://github.com/Prernaa-15"

DOMAINS = [  # key, label
    ("aiml", "AI / ML & Data"),
    ("vlsi", "VLSI & Chips"),
    ("hardware", "Embedded & Hardware"),
    ("robotics", "Robotics"),
    ("software", "Software"),
    ("finance", "Finance"),
    ("product", "Product"),
]

PROJECTS = [
    dict(title="Post-quantum security engine for implantable chips", year="2025–26", at="IIT Bombay · Dual Degree Project",
         featured=True, domains=["vlsi", "hardware"], built=["CRYSTALS-Kyber", "RTL", "NTT", "Karatsuba"],
         writeup="projects/kyber-ntt.html", private=True, icon="ntt",
         desc="Kyber (ML-KEM) hardware sized for an implant. A study of what post-quantum costs over AES + ECC "
              "(about 2× the area, several times the memory), then a 256-point NTT built by reusing one 8-point "
              "core across 32 transforms, with butterfly pipelining and area, power and latency profiling."),
    dict(title="Onset detection for a miniature brain–machine interface", year="2025", at="IIT Bombay · EE 451 research",
         featured=True, domains=["aiml", "hardware"], built=["Python", "NumPy", "SciPy", "Neural signals"],
         writeup="projects/mibmi.html", private=True, icon="spike",
         desc="The module that wakes a hardware handwriting decoder at the right moment: 32 informative channels "
              "per class, a weighted activity signal, threshold-and-sustain onset checks and onset/peak timers. "
              "Onsets found in 99.5% of 3,627 trials across 31 characters, 91.7% inside the expected window."),
    dict(title="Real-time inverter monitoring platform", year="2025", at="Selec Controls · internship",
         featured=True, domains=["software", "product"], built=["React", "Node.js", "MongoDB", "Redis"],
         writeup="projects/selec.html", private=True, icon="dash",
         desc="Built with a fellow intern as a two-person team: a web app for solar inverters across customer sites, "
              "with live power curves and energy totals, plant and device drill-down, map-based onboarding, alerts "
              "with remedies and CSV reports, refreshed every 15 minutes instead of logged by hand."),
    dict(title="Sutra: cross-border payments product", year="2026", at="Product Management 101 · Learner's Space",
         featured=True, domains=["product", "finance"], built=["JTBD personas", "MoSCoW PRD", "Google Stitch", "React MVP"],
         writeup="projects/sutra.html", thumb="assets/img/sutra/thumb.jpg",
         desc="A fintech for India's service exporters, taken from discovery to a live MVP: three JTBD personas, "
              "a competitor-gap map, a MoSCoW-prioritised PRD and roadmap, a 1% + $12/month go-to-market model "
              "and a 13-screen React app that auto-generates compliance paperwork."),
    dict(title="Portable air-quality monitor", year="2025", at="IIT Bombay · EE 344, team of 4",
         featured=True, domains=["hardware"], built=["Raspberry Pi Pico W", "KiCad", "MicroPython", "3D printing"],
         writeup="projects/aqi-monitor.html", thumb="assets/img/aqi/thumb.jpg",
         desc="PM2.5, temperature, humidity and VOC sensing on a custom PCB in a 3D-printed enclosure, streaming "
              "live AQI to a web dashboard with WHO-guideline health alerts."),
    dict(title="Nifty-50 move predictor", year="2026", at="Quant take-home, extended", featured=True,
         domains=["finance", "aiml"], built=["Python", "scikit-learn", "NumPy"],
         repo=f"{GH}/nifty-move-predictor", thumb="assets/img/nifty/regime.png",
         desc="Predicts before the open which Nifty-50 stocks will trade more than 2% from yesterday's close, "
              "from option-implied volatility and realised ranges. Regularised logistic regression beats tree "
              "ensembles on 41 held-out days (precision 0.68); calibration exposes the regime shift."),
    dict(title="QueuePulse", year="2026", at="Assignment, extended", featured=True,
         domains=["software", "aiml", "product"], built=["Node.js", "Hono", "WebSocket", "Bayesian model"],
         repo=f"{GH}/queuepulse", live="https://queuepulse-t5hg.onrender.com", thumb="assets/img/queuepulse/doctor-console.jpg",
         desc="A clinic queue with a live waiting-room display, voice calls and a learned wait-time model: "
              "recency-weighted Bayesian estimates of consultation time give each patient an expected wait "
              "with an 80% range. Error 9 min, against 21–28 min for simple rules."),
    # archive only
    dict(title="TinyVLA: vision-language-action study", year="2026", at="Personal ML project",
         domains=["aiml"], built=["PyTorch", "LoRA", "Fine-tuning"], repo=f"{GH}/tiny-vla"),
    dict(title="MiniArm-Lab: sim-to-real for a robot arm", year="2026", at="Personal simulation project",
         domains=["aiml"], built=["Python", "SciPy", "System ID"], repo=f"{GH}/miniarm-lab"),
    dict(title="Urban food-delivery analytics dashboard", year="2026", at="Big Data Handling · Learner's Space",
         domains=["aiml"], built=["PostgreSQL", "Power BI", "DAX"]),
    dict(title="Nifty 50 trend-following backtest", year="2025", at="Quant 101 · Finance Club",
         domains=["finance"], built=["Excel", "Moving averages", "VaR"], writeup="projects/finance.html"),
    dict(title="Standard cell library design and characterisation", year="2024", at="IIT Bombay · EE 671, team of 3",
         domains=["vlsi"], built=["NGSpice", "Magic", "Liberty", "LEF"],
         desc="Three cells matched to inverter-1x timing, DRC-clean and LVS-verified, characterised from PEX netlists."),
    dict(title="PDLZW hardware data compressor", year="2024", at="IIT Bombay · EE 671, team project",
         domains=["vlsi"], built=["Verilog", "FSM", "Testbench"],
         desc="Lossless compression in hardware: four parallel dictionaries hold strings of one to four 4-bit "
              "symbols, so the longest match is found in one step and sent as a 7-bit code."),
    dict(title="IITB-CPU: 16-bit multi-cycle processor", year="2024", at="IIT Bombay · EE 224, team of 4",
         domains=["vlsi", "hardware"], built=["VHDL", "ModelSim", "FPGA", "Python assembler"]),
    dict(title="Active noise cancellation in headphones", year="2024", at="IIT Bombay · EE 324",
         domains=["hardware"], built=["LF353 op-amps", "Loop shaping", "MATLAB", "DSO"]),
    dict(title="PID line-follower robot", year="2024", at="IIT Bombay · EE 324",
         domains=["robotics", "hardware"], built=["AVR assembly", "Spark V", "IR sensors"]),
    dict(title="Remote-controlled aircraft", year="2024", at="Aeromodelling Club, IIT Bombay",
         domains=["hardware", "robotics"], built=["Airframe design", "6-ch receiver", "ESC"]),
    dict(title="Four-way traffic signal controller", year="2023", at="IIT Bombay · EE 214",
         domains=["vlsi"], built=["VHDL", "FSM", "FPGA"]),
    dict(title="Venture-capital firm data analysis", year="2023–24", at="Smart HR Consultants · internship",
         domains=["aiml", "finance"], built=["Python", "SQL", "Excel", "Web scraping"]),
]

EXPERIENCE = [
    dict(when="2025 — now", title="Dual Degree Project: post-quantum security engine", org="Prof. Laxmeesha Somappa, IIT Bombay",
         href="projects/kyber-ntt.html",
         text="A post-quantum (CRYSTALS-Kyber) security engine for implantable chips: NTT architecture, core reuse, "
              "butterfly pipelining and area, power and latency trade-offs.",
         chips=["Hardware security", "RTL", "Low power"]),
    dict(when="Jul — Nov 2025", title="Supervised Research Exposition: miniature brain–machine interface", org="Prof. Laxmeesha Somappa, IIT Bombay",
         href="projects/mibmi.html",
         text="Onset-detection module for a hardware-efficient neural decoder, with temporal alignment and a "
              "power-saving idle mode.",
         chips=["Neural signals", "Python", "Hardware-aware ML"]),
    dict(when="2026 — now", title="Teaching Assistant", org="MS 101 Makerspace, IIT Bombay",
         text="Weekly labs on circuits and instruments (AFG, DSO, Keithley) for 16 first-year students; mentor a "
              "capstone team building a robotic arm from circuit design to hardware integration.",
         chips=["Instrumentation", "Mentoring", "Robotics"]),
    dict(when="May — Jul 2026", title="Mentor, Summer of Science", org="Maths & Physics Club, IIT Bombay",
         text="Mentored 8–10 students through three-statement models, DCF, WACC, NPV/IRR and Monte Carlo; guided "
              "quantitative portfolio management (CAPM, beta, VaR, Sharpe and Treynor ratios).",
         chips=["Financial modelling", "Portfolio theory"]),
    dict(when="May — Jul 2025", title="Full-stack Web Developer Intern", org="Selec Controls, Navi Mumbai",
         href="projects/selec.html",
         text="With one other intern, built a real-time inverter monitoring platform end to end: React front end, "
              "Node.js and MongoDB backend with Redis caching, 15-minute refresh, alerts and CSV reports. I led the "
              "dashboard, device-statistics and sign-in screens. Also traced the in-house PCB lifecycle.",
         chips=["React", "Node.js", "MongoDB", "Team of 2"]),
    dict(when="Dec 2023 — Jan 2024", title="Data Analyst Intern", org="Smart HR Consultants, Mumbai",
         text="Cleaned and analysed large datasets with Python, SQL and Excel; scraped and categorised "
              "venture-capital firms and reported findings for workforce planning.",
         chips=["Python", "SQL", "Excel"]),
    dict(when="Oct — Dec 2023", title="Coordinator, Mood Indigo", org="IIT Bombay's cultural festival",
         text="Coordinated part of Mood Indigo, the annual cultural festival of IIT Bombay, a year after "
              "joining its organising team.",
         chips=["Event operations", "Teamwork"]),
    dict(when="Sep 2023", title="XLR8 Mentor", org="Electronics & Robotics Club, IIT Bombay",
         text="Guided first-year teams through building line-following robots on Arduino: sensor calibration, "
              "motor control tuning and debugging.",
         chips=["Arduino", "Robotics"]),
    dict(when="Nov — Dec 2022", title="Organizer, Techfest and Mood Indigo", org="IIT Bombay's technology and cultural festivals",
         text="Organising-team member for both of IIT Bombay's flagship festivals in my first year: Techfest, its "
              "science and technology festival, and Mood Indigo, its cultural festival.",
         chips=["Event operations", "Teamwork"]),
]

COURSES = [  # (icon, title, [(course, note)], wide)
    ("chip", "Circuits, VLSI & chips", [
        ("VLSI Design", ""), ("Mixed-Signal VLSI Design", ""), ("Testing & Verification of VLSI Circuits", ""),
        ("Foundations of VLSI CAD", ""), ("Processor Design", ""), ("Analog Circuits", ""),
        ("Electronic Devices & Circuits", ""), ("Digital Systems", ""), ("Microprocessors", ""),
        ("Electronics Design Lab", "")], False),
    ("wave", "Signals, control & communication", [
        ("Signal Processing", ""), ("Digital Signal Processing", ""), ("Communication Systems", ""),
        ("Control Systems", "")], False),
    ("brain", "AI / ML & data", [
        ("Introduction to Data Science and Machine Learning", ""), ("Energy Data Analytics", ""),
        ("AI-ML", "Apna College · ongoing"), ("Big Data Handling", "Learner's Space")], False),
    ("bolt", "Power & energy", [
        ("Power Engineering", ""), ("EV Powertrains", ""), ("Energy Data Analytics", "")], False),
    ("chart", "Finance", [
        ("Quant 101", "Finance Club"), ("NCFM Financial Modelling", "NSE certification · 82%"),
        ("Financial modelling & portfolio management", "SoS mentor")], False),
    ("lock", "Security & cryptography", [
        ("Topics in Cryptology", ""), ("Post-quantum hardware", "dual degree project")], False),
    ("compass", "Product & management", [
        ("Product Management 101", "Learner's Space"), ("Managing Technological Innovation", ""),
        ("Organizational Behaviour & Implications for Management", ""), ("Concept Ideation in VR", "")], False),
    ("code", "Software", [
        ("Full Stack Web Development", "Udemy"), ("Data Structures & Algorithms in Java", "Apna College")], False),
    ("book", "Humanities & beyond", [
        ("Professional Ethics", ""), ("Analytical Reading & Writing", ""), ("An Introduction to the City", ""),
        ("Bamboo Construction for Rural Infrastructure", ""), ("START programme in space science", "ISRO")], True),
]

SKILLS = [
    ("Hardware & EDA", "Cadence Virtuoso, Magic, NGSpice, LTspice, Vivado, Quartus, ModelSim, KiCad, TINA-TI, Simulink, AutoCAD"),
    ("Lab instruments", "Oscilloscope (DSO), function generator, Keithley source-measure units, soldering and PCB bring-up"),
    ("Languages", "Python, C, VHDL, SQL, JavaScript, HTML/CSS, LaTeX, AVR assembly"),
    ("ML & data", "PyTorch, scikit-learn, NumPy, Pandas, Matplotlib, MuJoCo, experiment tracking and statistical evaluation"),
    ("Software", "Node.js, React, MongoDB, PostgreSQL, Git and GitHub"),
    ("Finance & analytics", "Excel, Power BI, three-statement and DCF models, portfolio risk metrics"),
]

NOTES = []

# ------------------------------------------------------------------------------------------- icons
I = {
    "github": '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.53-1.33-1.28-1.69-1.28-1.69-1.05-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a10.9 10.9 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.69 5.38-5.25 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z"/></svg>',
    "linkedin": '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z"/></svg>',
    "ext": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>',
    "doc": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M14 3H6v18h12V7z"/><path d="M14 3v4h4M9 13h6M9 17h6"/></svg>',
    "chip": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="6" y="6" width="12" height="12" rx="1.5"/><rect x="9.5" y="9.5" width="5" height="5"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/></svg>',
    "wave": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M2 12c2.5 0 2.5-7 5-7s2.5 14 5 14 2.5-14 5-14 2.5 7 5 7"/></svg>',
    "brain": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="5" cy="6" r="2"/><circle cx="5" cy="18" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="6" r="2"/><circle cx="19" cy="18" r="2"/><path d="M7 7l3.5 3.5M7 17l3.5-3.5M13.5 10.5 17 7M13.5 13.5 17 17"/></svg>',
    "bolt": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M13 2 4 14h7l-1 8 9-12h-7z"/></svg>',
    "chart": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 6-7"/></svg>',
    "lock": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/></svg>',
    "compass": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/></svg>',
    "code": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m8 7-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/></svg>',
    "book": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 4h6a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H4zM20 4h-6a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h6z"/></svg>',
}

# Line-art thumbnails for projects without a figure (amber on dark, in the spirit of a datasheet diagram)
THUMBS = {
    "ntt": '<svg viewBox="0 0 160 100" fill="none" stroke="#1f4fd1" stroke-width="1.4"><g opacity=".9">'
           + "".join(f'<circle cx="{x}" cy="{y}" r="2.2" fill="#1f4fd1"/>' for x in (20, 60, 100, 140) for y in (15, 38, 62, 85))
           + '<path d="M20 15 60 38M20 38 60 15M20 62 60 85M20 85 60 62M60 15 100 62M60 62 100 15M60 38 100 85M60 85 100 38M100 15 140 15M100 38 140 38M100 62 140 62M100 85 140 85" stroke-opacity=".75"/></g>'
           + '<text x="80" y="98" fill="#5c616b" font-family="monospace" font-size="7" text-anchor="middle" stroke="none">NTT butterfly</text></svg>',
    "spike": '<svg viewBox="0 0 160 100" fill="none" stroke-width="1.4"><path d="M8 60h28l4-4 4 4h10l3-30 4 52 3-22h12l3-26 4 44 3-18h10l2-6 3 6h50" stroke="#1f4fd1"/>'
             '<path d="M57 14v74" stroke="#b2400b" stroke-dasharray="3 3"/><text x="60" y="20" fill="#b2400b" font-family="monospace" font-size="7" stroke="none">onset</text></svg>',
    "pcb": '<svg viewBox="0 0 160 100" fill="none" stroke="#1f4fd1" stroke-width="1.4"><rect x="18" y="12" width="124" height="76" rx="6" stroke-opacity=".6"/>'
           '<rect x="56" y="34" width="40" height="30" rx="2"/><path d="M96 42h22v-16h14M96 56h28v18M56 44H32V24M56 54H38v20h-8" stroke-opacity=".85"/>'
           '<circle cx="132" cy="26" r="3"/><circle cx="124" cy="74" r="3"/><circle cx="32" cy="24" r="3"/><circle cx="30" cy="74" r="3"/>'
           '<text x="76" y="52" fill="#5c616b" font-family="monospace" font-size="7" text-anchor="middle" stroke="none">RP2040</text></svg>',
    "dash": '<svg viewBox="0 0 160 100" fill="none" stroke-width="1.4"><rect x="14" y="12" width="132" height="76" rx="6" stroke="#cfcabd"/>'
            '<path d="M24 70 44 58l14 6 16-20 14 10 16-18 14 8 14-12" stroke="#1f4fd1"/>'
            '<path d="M24 76h112" stroke="#cfcabd"/><circle cx="130" cy="24" r="3" fill="#ef4444" stroke="none"/>'
            '<text x="24" y="26" fill="#5c616b" font-family="monospace" font-size="7" stroke="none">site 07 · kWh</text></svg>',
}

esc = html.escape
label = dict(DOMAINS)


def project_card(p, lead=False):
    href = p.get("repo") or p.get("writeup")
    external = href.startswith("http")
    dom = " ".join(p["domains"])
    thumb = (f'<div class="thumb"><img src="{p["thumb"]}" alt="" loading="lazy" width="320" height="200"></div>' if p.get("thumb")
             else f'<div class="thumb svg" aria-hidden="true">{THUMBS[p["icon"]]}</div>')
    badge = '<span class="badge">Private code</span>' if p.get("private") else ""
    links = []
    if p.get("repo"):
        links.append(f'<a href="{p["repo"]}" target="_blank" rel="noopener">{I["github"]}Code</a>')
    if p.get("live"):
        links.append(f'<a href="{p["live"]}" target="_blank" rel="noopener">{I["ext"]}Live demo</a>')
    if p.get("writeup") and p.get("repo"):
        links.append(f'<a href="{p["writeup"]}">{I["doc"]}Write-up</a>')
    ext = ' target="_blank" rel="noopener"' if external else ""
    arrow = "↗" if external else "→"
    chips = "".join(f"<li>{esc(b)}</li>" for b in p["built"])
    return f'''<li class="project{" lead" if lead else ""}" data-domains="{dom}">
  {thumb}
  <div class="p-body">
    <p class="meta">{esc(p["at"])} · {p["year"]}</p>
    <h3><a href="{href}"{ext}>{esc(p["title"])}<span class="arrow" aria-hidden="true">{arrow}</span></a>{badge}</h3>
    <p class="desc">{esc(p["desc"])}</p>
    {f'<div class="links">{"".join(links)}</div>' if links else ""}
    <ul class="tags" aria-label="Built with">{chips}</ul>
  </div>
</li>'''


def archive_row(p):
    dom = " ".join(p["domains"])
    if p.get("repo"):
        link = f'<a href="{p["repo"]}" target="_blank" rel="noopener">GitHub <span aria-hidden="true">↗</span></a>'
    elif p.get("writeup"):
        link = f'<a href="{p["writeup"]}">Write-up <span aria-hidden="true">→</span></a>'
    else:
        link = '<span class="na" aria-label="No public link">—</span>'
    return (f'<tr data-domains="{dom}"><td class="y">{p["year"]}</td>'
            f'<td class="t">{esc(p["title"])}<span class="at-sub">{esc(p["at"])}</span></td>'
            f'<td class="at">{esc(p["at"])}</td><td class="w">{esc(", ".join(p["built"][:3]))}</td><td class="l">{link}</td></tr>')


def exp_card(e):
    title = esc(e["title"])
    h = (f'<a href="{e["href"]}">{title}<span class="arrow" aria-hidden="true">→</span></a>' if e.get("href") else title)
    chips = "".join(f"<li>{esc(c)}</li>" for c in e["chips"])
    return f'''<li class="entry">
  <p class="when">{e["when"]}</p>
  <div><h3>{h}</h3><p class="org">{esc(e["org"])}</p><p class="desc">{esc(e["text"])}</p><ul class="tags">{chips}</ul></div>
</li>'''


def course_block(icon, title, items, wide):
    lis = "".join(f'<li>{esc(c)}{f"<small>{esc(n)}</small>" if n else ""}</li>' for c, n in items)
    return f'<div class="domain{" wide" if wide else ""}"><h3>{esc(title)}</h3><ul>{lis}</ul></div>'


def render(template):
    featured = [p for p in PROJECTS if p.get("featured")]
    counts = {k: sum(k in p["domains"] for p in PROJECTS) for k, _ in DOMAINS}
    filters = '<button type="button" data-filter="all" aria-pressed="true">All<small>' + str(len(PROJECTS)) + "</small></button>"
    filters += "".join(f'<button type="button" data-filter="{k}" aria-pressed="false">{esc(v)}<small>{counts[k]}</small></button>'
                       for k, v in DOMAINS if counts[k])
    notes = "".join(f'<li><a href="{h}"><span class="when">{w}</span><span><b>{esc(t)}</b><span class="d">{esc(d)}</span></span></a></li>'
                    for w, h, t, d in NOTES)
    skills = "".join(f"<dt>{esc(k)}</dt><dd>{esc(v)}</dd>" for k, v in SKILLS)
    return (template
            .replace("{{FILTERS}}", filters)
            .replace("{{PROJECTS}}", "\n".join(project_card(p, lead=i < 2) for i, p in enumerate(featured)))
            .replace("{{ARCHIVE}}", "\n".join(archive_row(p) for p in sorted(PROJECTS, key=lambda p: p["year"], reverse=True)))
            .replace("{{EXPERIENCE}}", "\n".join(exp_card(e) for e in EXPERIENCE))
            .replace("{{COURSES}}", "\n".join(course_block(*c) for c in COURSES))
            .replace("{{SKILLS}}", skills)
            .replace("{{NOTES}}", notes)
            .replace("{{GITHUB_ICON}}", I["github"]).replace("{{LINKEDIN_ICON}}", I["linkedin"]))
