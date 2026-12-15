#!/usr/bin/env python3
"""Generate static SEO pages for Applywork: examples/, advice/, sitemap.xml.
Run from anywhere: python3 tools/build-pages.py  (paths resolve from repo root)
"""
import html
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = "https://applywork.cv"

# slug, title, template, intro, skills, experience bullets, education guidance
EXAMPLES = [
 ("accountant","Accountant","Clarity ATS",
  "A strong accountant CV proves accuracy, trustworthiness and command of financial systems. Lead with your qualification level, the size of accounts you have handled, and the software you use daily.",
  ["Bookkeeping","Financial reporting","Excel (advanced)","Tax compliance","Account reconciliation","Payroll","Attention to detail","Audit support"],
  ["Prepared monthly management accounts and reconciled bank statements for a portfolio of client accounts.",
   "Reduced month-end closing time by streamlining the reconciliation checklist.",
   "Supported annual audit by preparing schedules and resolving auditor queries.",
   "Processed payroll accurately and on schedule, including statutory deductions."],
  "List your degree (e.g. BA in Accounting & Finance) and any professional progress such as ACCA or CPA studies, with the institution and graduation year."),
 ("software-developer","Software Developer","Signal Tech",
  "A software developer CV should show what you have built, the stack you used, and the impact it had. Link your portfolio or GitHub, and put your strongest technical skills where a recruiter — and an ATS — will find them fast.",
  ["JavaScript","HTML & CSS","React","Node.js","REST APIs","SQL","Git & GitHub","Testing","Agile teamwork"],
  ["Built and maintained customer-facing web features used daily by the support and sales teams.",
   "Refactored legacy code, cutting page load times and reducing bug reports.",
   "Wrote automated tests for critical flows, improving release confidence.",
   "Collaborated with designers to ship accessible, responsive interfaces."],
  "Include your computer science degree or equivalent training, plus relevant certifications. Self-taught developers should list structured courses and notable projects."),
 ("teacher","Teacher","Nordic Minimal",
  "A teacher CV must balance subject expertise with classroom craft: planning, assessment and the progress your learners make. Name the levels and subjects you teach and any responsibilities beyond the classroom.",
  ["Lesson planning","Classroom management","Assessment & feedback","Curriculum design","Differentiated instruction","Parent communication","Mentoring","Record keeping"],
  ["Planned and delivered engaging lessons aligned to the national curriculum for classes of 35+ learners.",
   "Raised average assessment scores through targeted revision and feedback routines.",
   "Mentored new teachers and led departmental planning sessions.",
   "Organised extracurricular clubs that improved learner participation."],
  "State your teaching qualification (e.g. BEd or PGDT), subject specialisation, institution and year. Add continuous professional development courses."),
 ("civil-engineer","Civil Engineer","Atlas Professional",
  "A civil engineer CV should evidence project scale, your exact responsibilities, and an uncompromising approach to safety and quality. Quantify project values, team sizes and timelines where you can.",
  ["Site supervision","AutoCAD","Structural drawings","BOQ preparation","Quality control","Health & safety","Project planning","Report writing"],
  ["Supervised daily site works, ensuring construction matched approved drawings and specifications.",
   "Prepared bills of quantities and progress reports for management and consultants.",
   "Coordinated subcontractors and materials deliveries to keep the programme on schedule.",
   "Enforced site safety procedures, contributing to an incident-free project phase."],
  "List your BSc in Civil Engineering, institution and year, plus any professional registration or software certifications."),
 ("nurse","Nurse","Clarity ATS",
  "A nurse CV must communicate clinical competence, compassion and reliability. State your registration, clinical areas, and the patient volumes you have safely supported.",
  ["Patient assessment","Vital signs monitoring","Medication administration","Infection prevention","Wound care","Medical record keeping","Patient education","Teamwork under pressure"],
  ["Provided direct nursing care on a busy medical ward, monitoring and escalating changes in patient condition.",
   "Administered medication safely in line with prescriptions and hospital policy.",
   "Educated patients and families on treatment plans and discharge care.",
   "Maintained accurate, timely clinical documentation for every shift."],
  "Include your nursing degree or diploma, institution, graduation year and professional licence status."),
 ("marketing-manager","Marketing Manager","Vertex Modern",
  "A marketing manager CV sells results: growth, engagement and return on spend. Pair creative strengths with the numbers that prove your campaigns worked.",
  ["Digital strategy","SEO","Social media management","Meta & Google Ads","Email marketing","Content planning","Analytics & reporting","Team leadership"],
  ["Led a small creative team delivering quarterly campaigns across social, email and paid media.",
   "Grew qualified leads year on year through audience testing and landing-page improvements.",
   "Managed the marketing budget and reported performance to senior management monthly.",
   "Launched a content series that doubled average post engagement."],
  "List your marketing or business degree and platform certifications such as Google Digital Marketing or Meta Blueprint."),
 ("administrative-assistant","Administrative Assistant","First Step",
  "An administrative assistant CV should radiate organisation: calendars kept, documents controlled, visitors welcomed. Show the tools you use and the volume you handle without dropping a detail.",
  ["Microsoft Office","Scheduling & calendars","Data entry","Filing & document control","Customer service","Email management","Minute taking","Confidentiality"],
  ["Managed executive calendars, meetings and travel arrangements without scheduling conflicts.",
   "Maintained accurate filing systems, cutting document retrieval time for the whole office.",
   "Served as first point of contact for visitors and callers, resolving routine queries directly.",
   "Prepared reports, letters and presentations to professional standard."],
  "Include your diploma or degree (e.g. Office Administration, Management) and any computer-skills certificates such as ICDL."),
 ("graphic-designer","Graphic Designer","Studio Creative",
  "A graphic designer CV is a design piece in itself — but clarity still wins interviews. Link your portfolio, name your tools, and describe the briefs you have delivered and for whom.",
  ["Adobe Photoshop","Illustrator","Figma","Brand identity","Typography","Layout design","Social media design","Print preparation"],
  ["Designed brand identities, marketing materials and social campaigns for retail and service clients.",
   "Produced print-ready artwork, checking colour, bleed and resolution before release.",
   "Worked directly with clients from brief to final delivery, meeting tight deadlines.",
   "Built reusable template systems that sped up recurring design requests."],
  "List your design degree or diploma and software certifications. A strong portfolio link matters as much as formal education."),
 ("project-manager","Project Manager","Atlas Professional",
  "A project manager CV should prove delivery: scope, budget, timeline and stakeholders, all held together by you. Name your methodology and the size of teams and budgets you have led.",
  ["Project planning","Budget management","Risk management","Stakeholder communication","Agile & Waterfall","Team leadership","Reporting","Vendor coordination"],
  ["Delivered cross-functional projects on time and within approved budgets.",
   "Built project plans, tracked milestones and reported risks and progress to sponsors weekly.",
   "Coordinated vendors and internal teams across multiple workstreams.",
   "Introduced a simple status-reporting rhythm that reduced surprise escalations."],
  "Include your degree and project credentials such as PMP, PRINCE2 or Agile certifications, with years obtained."),
 ("customer-service","Customer Service","First Step",
  "A customer service CV should show patience, product knowledge and problem-solving speed. Mention channels you have handled — phone, email, chat, in person — and any satisfaction results.",
  ["Customer communication","Problem solving","CRM software","Complaint handling","Product knowledge","Multitasking","Empathy","Data entry"],
  ["Resolved customer queries across phone, email and in-person channels to service standards.",
   "Turned complaints into positive outcomes through calm, clear communication.",
   "Logged every interaction accurately in the CRM for follow-up and reporting.",
   "Helped train new team members on products and service procedures."],
  "List your highest qualification and any customer-service or computer-skills training."),
 ("graduate","Graduate","Launch Graduate",
  "A graduate CV leads with education, projects and transferable skills. Employers expect limited experience — they are hiring potential, reliability and evidence you can learn fast.",
  ["Communication","Teamwork","Research","Microsoft Office","Time management","Presentation","Problem solving","Adaptability"],
  ["Completed a final-year project researching a real organisational problem and presenting recommendations.",
   "Served in a student association role, organising events and managing a small budget.",
   "Tutored junior students, strengthening communication and patience.",
   "Completed an internship supporting daily operations and reporting."],
  "Put education near the top: degree, institution, graduation year, and notable results or relevant coursework."),
 ("student","Student","Launch Graduate",
  "A student CV for internships and part-time work highlights coursework, campus involvement and any work — paid or voluntary — that shows responsibility and people skills.",
  ["Communication","Teamwork","Computer literacy","Customer service","Organisation","Languages","Social media","Reliability"],
  ["Volunteered at community events, welcoming guests and coordinating registrations.",
   "Worked part-time in retail, handling cash and helping customers.",
   "Led a group coursework project, dividing tasks and presenting final results.",
   "Maintained strong grades while balancing study with extracurricular commitments."],
  "List your current school or university, programme, expected graduation year and relevant subjects."),
]

ADVICE = [
 ("how-to-write-a-cv","How to Write a CV That Gets Interviews",
  "Structure, length and the sections recruiters actually read.",
  [("Start with a clear structure","Use standard headings — Professional Summary, Work Experience, Education, Skills — in that order for most roles. Recruiters scan in seconds, and applicant tracking systems look for exactly these labels."),
   ("Write a summary that earns the next line","Three or four lines: your title, years or level of experience, two or three strongest skills, and what you are looking for. Tailor it to each job; a generic summary is invisible."),
   ("Prove it with bullets","Under each role, use 3–5 bullets starting with action verbs — led, built, improved, delivered. Add real numbers where you honestly can: team size, volume handled, percentage improved."),
   ("Keep it tight","One page for early career, two at most for experienced professionals. Cut duties everyone in the role performs; keep achievements that are yours."),
   ("Finish like a professional","Consistent dates, no spelling errors, a professional email address, and a PDF download so formatting survives. Then proofread once more, out loud.")]),
 ("ats-friendly-cv","How to Make Your CV ATS-Friendly",
  "Formatting and keyword choices that help applicant tracking systems parse your CV.",
  [("What an ATS actually does","An applicant tracking system stores your CV, extracts its text into fields, and lets recruiters search and filter. If the extraction fails, your experience may never be seen — however good it is."),
   ("Use standard headings and structure","Professional Summary, Work Experience, Education and Skills. Avoid text boxes, tables for layout, images containing text, and headers or footers for contact details."),
   ("Mirror the job description — honestly","If the advert asks for 'inventory management' and you have done it, use that phrase. Include tools, certifications and skills by their common names, in a dedicated Skills section and in your bullets."),
   ("Choose a clean template","Single-column or well-structured layouts with selectable text parse best. Applywork's ATS-Friendly templates are built for this, and the ATS checker flags missing sections before you apply."),
   ("No guarantees — just better odds","Every employer configures their system differently, so no tool can promise a pass. Clean structure plus honest, tailored keywords is the strongest position you can be in.")]),
 ("cv-summary-examples","Professional Summary Examples That Work",
  "A simple formula plus examples for different career stages.",
  [("The formula","Title + experience level + two or three proven strengths + what you bring to this employer. Four lines maximum, written in third person or without pronouns."),
   ("Experienced professional","'Marketing manager with 6 years of experience planning digital campaigns for retail and technology brands. Known for turning audience insight into measurable growth and leading small creative teams.'"),
   ("Graduate","'Recent accounting graduate with strong Excel and reconciliation skills from internship experience. Detail-focused, reliable, and eager to contribute to a finance team while progressing toward professional qualification.'"),
   ("Career changer","Lead with transferable skills and name the change confidently. Employers respect a clear story: what you did, what transfers, and why this role is the deliberate next step."),
   ("Let AI draft, then edit","Applywork can generate a summary from your title and skills in one click. Always edit the draft so it sounds like you and claims only what is true.")]),
 ("cover-letter-guide","How to Write a Cover Letter",
  "A clear four-paragraph structure you can adapt for any role.",
  [("Paragraph one: the application","Name the role, where you saw it, and one sentence on why you fit. Specific beats enthusiastic."),
   ("Paragraph two: your evidence","Pick two achievements from your CV that match the job's top requirements and expand them briefly. This is the paragraph that earns interviews."),
   ("Paragraph three: why them","Show you researched the organisation — its customers, projects or values — and connect it to how you work."),
   ("Paragraph four: the close","Thank them, restate availability for interview, and sign off professionally. Keep the whole letter under one page."),
   ("Generate, then personalise","Applywork's cover letter generator drafts from your CV, the role and the company. Edit every line so the voice is yours before sending.")]),
 ("interview-preparation","Interview Preparation Checklist",
  "Research, stories and questions to prepare before the day.",
  [("Research the organisation","What they do, who they serve, recent news, and the exact requirements in the job description. Prepare to connect your experience to each requirement."),
   ("Prepare three stories","Use Situation–Task–Action–Result. One about a challenge, one about teamwork, one about a result you are proud of. Rehearse them out loud, briefly."),
   ("Know your CV cold","Anything on it is fair game. Be ready to expand every bullet with honest detail and numbers."),
   ("Prepare your questions","Ask about the team's priorities, how success is measured, and next steps. Thoughtful questions signal serious intent."),
   ("Logistics","Confirm time, place or link, plan the route, dress one level above the workplace norm, and bring copies of your CV.")]),
 ("graduate-job-search","A Graduate's Guide to the First Job Search",
  "Where to look, how to tailor applications, and staying organised.",
  [("Build a strong base CV","Education first, then projects, internships and transferable skills. Use a graduate template and keep it to one page."),
   ("Tailor every application","Adjust your summary and skills order to each advert. Ten tailored applications beat fifty identical ones."),
   ("Look beyond job boards","Company career pages, professional associations, university networks, internships that convert, and direct approaches to organisations you admire."),
   ("Track everything","Keep a simple list: company, role, date applied, contact, status, follow-up date. Organisation is itself a professional signal."),
   ("Keep learning visibly","Short courses and certifications in your field show momentum while you search — and give you fresh lines for your CV.")]),
]


def page(title, desc, canonical, body):
    t, d = html.escape(title), html.escape(desc)
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{t}</title>
<meta name="description" content="{d}">
<link rel="canonical" href="{canonical}">
<meta name="robots" content="index,follow">
<meta property="og:type" content="article">
<meta property="og:site_name" content="Applywork">
<meta property="og:title" content="{t}">
<meta property="og:description" content="{d}">
<meta property="og:url" content="{canonical}">
<meta property="og:image" content="{BASE}/og-image.svg">
<meta name="theme-color" content="#142B4A">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Manrope:wght@500;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="../styles.css?v=20261216r2">
</head>
<body>
<header class="site-header"><div class="wrap nav-wrap">
<a class="brand" href="/#home" aria-label="Applywork home"><span class="brand-mark"><svg viewBox="0 0 48 48"><rect width="48" height="48" rx="12" fill="#142B4A"/><path d="M14 35 24 12l10 23h-6l-2-5H22l-2 5zM24 24l-1.6 4h3.2z" fill="#fff"/><path d="m31 34 3 3 6-7" fill="none" stroke="#14B8A6" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg></span><span>Apply<strong>work</strong></span></a>
<nav class="main-nav" style="display:flex" aria-label="Main navigation">
<a href="/#templates">CV Templates</a><a href="/#examples">CV Examples</a><a href="/#cover-letter">Cover Letter</a><a href="/#ai">AI CV Builder</a><a href="/#advice">Career Advice</a><a href="/#pricing">Pricing</a>
</nav>
<div class="nav-actions"><a class="btn btn-primary" href="/#builder">Create My CV</a></div>
</div></header>
<main>
{body}
</main>
<footer class="site-footer"><div class="wrap footer-grid">
<div><p><strong style="color:#fff">Applywork</strong> by KEDRE TECH</p>
<p>Your career journey starts with a better CV.</p>
<p><a href="https://kedre.tech" rel="noopener">kedre.tech</a> | <a href="https://kedre.pro.et" rel="noopener">kedre.pro.et</a></p></div>
<nav aria-label="Product"><h3>Product</h3><a href="/#templates">CV Templates</a><a href="/#builder">CV Builder</a><a href="/#cover-letter">Cover Letter</a><a href="/#pricing">Pricing</a></nav>
<nav aria-label="Resources"><h3>Resources</h3><a href="/#examples">CV Examples</a><a href="/#advice">Career Advice</a><a href="/#privacy">Privacy Policy</a><a href="/#terms">Terms</a></nav>
</div>
<div class="wrap footer-bottom"><span>© Applywork · KEDRE TECH</span><span>Free CV maker · ATS-friendly templates · PDF &amp; Word downloads</span></div>
</footer>
</body>
</html>
"""

def cta_block(role):
    return f"""<section class="section soft"><div class="wrap center">
<h2>Build your {html.escape(role)} CV now</h2>
<p class="lead">Free templates, AI writing help, live preview and PDF/Word downloads.</p>
<p style="margin-top:22px"><a class="btn btn-primary" href="/#builder" style="padding:15px 32px;font-size:1.05rem">Create Your CV — Free</a></p>
</div></section>"""

def build_examples():
    out = []
    for slug, title, template, intro, skills, bullets, education in EXAMPLES:
        skills_html = "".join(f'<span class="kw">{html.escape(s)}</span>' for s in skills)
        bullets_html = "".join(f"<li>{html.escape(b)}</li>" for b in bullets)
        others = "".join(
            f'<li><a href="/examples/{s}.html">{html.escape(n)} CV example</a></li>'
            for s, n, *_ in EXAMPLES if s != slug)[:]
        body = f"""<section class="example-hero"><div class="wrap">
<p class="eyebrow" style="color:#5eead4">CV Example</p>
<h1>{html.escape(title)} CV Example</h1>
<p class="lead">{html.escape(intro)}</p>
<p style="margin-top:20px"><a class="btn btn-teal" href="/#builder">Create Your {html.escape(title)} CV</a></p>
</div></section>
<section class="section"><div class="wrap prose">
<h2>Skills to highlight on a {html.escape(title)} CV</h2>
<div class="kw-cloud">{skills_html}</div>
<p style="margin-top:14px">Include only skills you genuinely have, and order them so the ones named in the job description come first.</p>
<h2>Work experience examples</h2>
<p>Adapt these achievement bullets to your own roles — replace general wording with your real results and numbers:</p>
<ul>{bullets_html}</ul>
<h2>Education</h2>
<p>{html.escape(education)}</p>
<h2>Recommended template</h2>
<p>We recommend the <strong>{html.escape(template)}</strong> template for {html.escape(title.lower())} roles: clear headings, an ATS-friendly structure and room for your strongest evidence. You can switch templates in the builder at any time without losing your content.</p>
<p><a class="btn btn-primary" href="/#templates">Browse CV Templates</a></p>
<h2>More CV examples</h2>
<ul>{others}</ul>
</div></section>
{cta_block(title)}"""
        path = os.path.join(ROOT, "examples", slug + ".html")
        with open(path, "w", encoding="utf-8") as f:
            f.write(page(f"{title} CV Example & Writing Guide — Applywork",
                         f"A professional {title.lower()} CV example with skills, experience bullets, education guidance and a recommended template. Build yours free with Applywork.",
                         f"{BASE}/examples/{slug}.html", body))
        out.append(f"{BASE}/examples/{slug}.html")
    return out

def build_advice():
    out = []
    for slug, title, desc, sections in ADVICE:
        secs = "".join(f"<h2>{html.escape(h)}</h2><p>{html.escape(p)}</p>" for h, p in sections)
        others = "".join(
            f'<li><a href="/advice/{s}.html">{html.escape(t)}</a></li>'
            for s, t, *_ in ADVICE if s != slug)
        body = f"""<section class="example-hero"><div class="wrap">
<p class="eyebrow" style="color:#5eead4">Career Advice</p>
<h1>{html.escape(title)}</h1>
<p class="lead">{html.escape(desc)}</p>
</div></section>
<section class="section"><div class="wrap prose">
{secs}
<h2>More career guides</h2>
<ul>{others}</ul>
</div></section>
{cta_block("professional")}"""
        path = os.path.join(ROOT, "advice", slug + ".html")
        with open(path, "w", encoding="utf-8") as f:
            f.write(page(f"{title} — Applywork Career Advice", desc,
                         f"{BASE}/advice/{slug}.html", body))
        out.append(f"{BASE}/advice/{slug}.html")
    return out

def build_sitemap(urls):
    entries = "".join(
        f"  <url><loc>{u}</loc><changefreq>weekly</changefreq>"
        f"<priority>{'1.0' if u == BASE + '/' else '0.8'}</priority></url>\n"
        for u in urls)
    xml = ('<?xml version="1.0" encoding="UTF-8"?>\n'
           '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
           + entries + "</urlset>\n")
    with open(os.path.join(ROOT, "sitemap.xml"), "w", encoding="utf-8") as f:
        f.write(xml)

if __name__ == "__main__":
    os.makedirs(os.path.join(ROOT, "examples"), exist_ok=True)
    os.makedirs(os.path.join(ROOT, "advice"), exist_ok=True)
    urls = [BASE + "/"] + build_examples() + build_advice()
    build_sitemap(urls)
    print(f"Generated {len(EXAMPLES)} example pages, {len(ADVICE)} advice pages, sitemap with {len(urls)} URLs.")
