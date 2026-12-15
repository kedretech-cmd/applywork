"use strict";
/* Applywork — original vanilla-JS SPA. Data lives in localStorage until cloud backend keys are connected (see README). */
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const store={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){toast("Storage is full — try removing the profile photo.")}},del(k){localStorage.removeItem(k)}};
function toast(msg){const t=document.createElement("div");t.className="toast";t.textContent=msg;$("#toastRoot").appendChild(t);setTimeout(()=>t.remove(),3600)}
async function sha256(text){const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(text));return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("")}
function download(name,content,type){const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([content],{type:type||"text/plain"}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}

const TEMPLATES=[
 {id:"atlas",name:"Atlas Professional",cat:"Professional",level:"Experienced",ats:true,layout:"topbar",accent:"#142B4A",font:"Inter",desc:"Confident navy header for corporate roles."},
 {id:"clarity",name:"Clarity ATS",cat:"ATS-Friendly",level:"Any",ats:true,layout:"classic",accent:"#2563EB",font:"Inter",desc:"Single-column, parser-safe structure with clear headings."},
 {id:"nordic",name:"Nordic Minimal",cat:"Minimalist",level:"Any",ats:true,layout:"classic",accent:"#0f766e",font:"Manrope",desc:"Calm whitespace and quiet typography."},
 {id:"vertex",name:"Vertex Modern",cat:"Modern",level:"Experienced",ats:true,layout:"sidebar",accent:"#1e40af",font:"Inter",desc:"Bold sidebar for skills-forward profiles."},
 {id:"studio",name:"Studio Creative",cat:"Creative",level:"Any",ats:false,layout:"sidebar",accent:"#7c3aed",font:"Manrope",desc:"Expressive colour for design and media roles."},
 {id:"summit",name:"Summit Executive",cat:"Executive",level:"Senior",ats:true,layout:"centered",accent:"#142B4A",font:"Georgia",desc:"Serif gravitas for leadership positions."},
 {id:"scholar",name:"Scholar Academic",cat:"Academic",level:"Experienced",ats:true,layout:"classic",accent:"#334155",font:"Georgia",desc:"Room for publications, teaching and research."},
 {id:"launch",name:"Launch Graduate",cat:"Graduate",level:"Entry-Level",ats:true,layout:"topbar",accent:"#0d9488",font:"Manrope",desc:"Education-first layout for new graduates."},
 {id:"firststep",name:"First Step",cat:"Entry-Level",level:"Entry-Level",ats:true,layout:"classic",accent:"#2563EB",font:"Inter",desc:"Friendly, skills-led start for first jobs."},
 {id:"duo",name:"Duo Columns",cat:"Modern",level:"Experienced",ats:false,layout:"twocol",accent:"#be185d",font:"Inter",desc:"Two-column balance of experience and skills."},
 {id:"heritage",name:"Heritage Classic",cat:"Professional",level:"Senior",ats:true,layout:"centered",accent:"#92400e",font:"Georgia",desc:"Traditional centred heading, timeless feel."},
 {id:"signal",name:"Signal Tech",cat:"ATS-Friendly",level:"Any",ats:true,layout:"sidebar",accent:"#0f172a",font:"Inter",desc:"Dark sidebar built for technical skill lists."},
 {id:"burgundyclassic",premium:true,name:"Burgundy Classic",cat:"Professional",level:"Any",ats:false,layout:"sidebar",accent:"#8e2434",font:"Georgia",photo:true,desc:"Deep burgundy sidebar, round photo and classic serif headings."},
 {id:"sahara",premium:true,name:"Sahara Elegant",cat:"Creative",level:"Any",ats:false,layout:"classic",accent:"#8a5a44",font:"'Playfair Display',Georgia",photo:true,desc:"Warm beige elegance, serif name, pill headings and skill bars."},
 {id:"citrus",premium:true,name:"Citrus Portfolio",cat:"Creative",level:"Any",ats:false,layout:"sidebar",accent:"#ea580c",font:"Poppins,Inter",photo:true,desc:"Bright orange boxed sections for portfolio-led profiles."},
 {id:"mono",name:"Mono Bold",cat:"Creative",level:"Experienced",ats:false,layout:"classic",accent:"#dc2626",font:"Poppins,Inter",photo:true,desc:"Black-and-white editorial boldness with red accents."},
 {id:"emerald",premium:true,name:"Emerald Timeline",cat:"Modern",level:"Experienced",ats:false,layout:"sidebar",accent:"#16a34a",font:"Poppins,Inter",photo:true,desc:"Green timeline panel with a diamond photo frame."},
 {id:"azure",premium:true,name:"Azure Wave",cat:"Modern",level:"Any",ats:false,layout:"sidebar",accent:"#0369a1",font:"Poppins,Inter",photo:true,desc:"Blue wave header, round photo and pill section titles."},
 {id:"burgundy",premium:true,name:"Burgundy Serif",cat:"Professional",level:"Experienced",ats:false,layout:"sidebar",accent:"#881337",font:"Georgia",photo:true,desc:"Deep burgundy sidebar with classic serif headings."},
 {id:"amber",premium:true,name:"Amber Graphite",cat:"Creative",level:"Any",ats:false,layout:"sidebar",accent:"#f59e0b",font:"Inter",photo:true,desc:"Graphite sidebar, amber timeline dots and skill bars."},
 {id:"noir",name:"Noir Diagonal",cat:"Creative",level:"Experienced",ats:false,layout:"sidebar",accent:"#ea580c",font:"Poppins,Inter",photo:true,premium:true,price:1,desc:"Black diagonal design with orange skill bars."},
 {id:"violet",premium:true,name:"Violet Fresher",cat:"Graduate",level:"Entry-Level",ats:false,layout:"sidebar",accent:"#581c87",font:"Poppins,Inter",photo:true,desc:"Purple page with a rounded white sidebar, great for freshers."},
 {id:"cyanedge",name:"Cyan Edge",cat:"Modern",level:"Any",ats:false,layout:"sidebar",accent:"#0891b2",font:"Inter",photo:true,premium:true,price:1,desc:"Cyan and charcoal sidebar with sharp diagonal edges."},
 {id:"midnightgold",premium:true,name:"Midnight Gold",cat:"Creative",level:"Any",ats:false,layout:"sidebar",accent:"#f59e0b",font:"Poppins,Inter",photo:true,desc:"Midnight navy sidebar, gold pill headings and skill bars."},
 {id:"ivorynavy",premium:true,name:"Ivory Navy",cat:"Professional",level:"Any",ats:true,layout:"sidebar",accent:"#1e3a5f",font:"Georgia",photo:true,desc:"Light ivory sidebar, navy serif name and clean timeline."},
 {id:"tealgeo",name:"Teal Geometry",cat:"Creative",level:"Any",ats:false,layout:"classic",accent:"#0d9488",font:"Poppins,Inter",photo:true,premium:true,price:1,desc:"Teal geometric bands with slanted pill headings."},
 {id:"navywave",name:"Navy Wave",cat:"Modern",level:"Any",ats:false,layout:"sidebar",accent:"#142B4A",font:"Inter",photo:true,premium:true,price:1,desc:"Deep navy panels with white heading bars."},
 {id:"onyxgold",premium:true,name:"Onyx Gold",cat:"Executive",level:"Senior",ats:false,layout:"sidebar",accent:"#b45309",font:"Inter",photo:true,desc:"Onyx sidebar with a gold curve and elegant gold headings."},
 {id:"stonearch",name:"Stone Arch",cat:"Minimalist",level:"Experienced",ats:false,layout:"sidebar",accent:"#57534e",font:"Poppins,Inter",photo:true,premium:true,price:1,desc:"Stone-grey arch sidebar and circle timeline."},
 {id:"slashmin",name:"Slash Minimal",cat:"Minimalist",level:"Experienced",ats:true,layout:"classic",accent:"#eab308",font:"Inter",photo:true,desc:"Clean white minimalism with a yellow slash accent."},
 {id:"elegantslash",name:"Elegant Slash",cat:"Modern",level:"Any",ats:false,layout:"twocol",accent:"#eab308",font:"Inter",photo:true,desc:"Elegant light layout, yellow diagonal and dot skills."},
 {id:"hexred",premium:true,name:"Hexagon Red",cat:"Creative",level:"Any",ats:false,layout:"sidebar",accent:"#dc2626",font:"Poppins,Inter",photo:true,desc:"Bold red and black design with hexagon photo frame."},
 {id:"campusnavy",premium:true,name:"Campus Navy",cat:"Professional",level:"Any",ats:false,layout:"sidebar",accent:"#1e40af",font:"Inter",photo:true,desc:"Navy sidebar, icon-style headings and skill sliders."},
 {id:"slateteal",name:"Slate Teal",cat:"Modern",level:"Any",ats:false,layout:"sidebar",accent:"#3d7a8c",font:"Poppins,Inter",photo:true,premium:true,price:1,desc:"Slate-teal sidebar with ribbon headings and segmented skills."},
 {id:"forestblush",name:"Forest Blush",cat:"Creative",level:"Any",ats:false,layout:"twocol",accent:"#134e4a",font:"Poppins,Inter",photo:true,premium:true,price:1,desc:"Forest green and blush blocks with a round photo."},
 {id:"amberoutline",name:"Amber Outline",cat:"Modern",level:"Any",ats:false,layout:"sidebar",accent:"#f59e0b",font:"Inter",photo:true,premium:true,price:1,desc:"Graphite sidebar with amber outline pill headings."},
 {id:"navyoval",premium:true,name:"Navy Oval",cat:"Professional",level:"Experienced",ats:false,layout:"sidebar",accent:"#172554",font:"Georgia",photo:true,desc:"Navy oval header, serif name and timeline body."},
 {id:"sageforest",premium:true,name:"Sage Forest",cat:"Creative",level:"Any",ats:false,layout:"sidebar",accent:"#365314",font:"Poppins,Inter",photo:true,desc:"Sage and dark forest green with pill labels."},
 {id:"navyarch",premium:true,name:"Navy Arch",cat:"Modern",level:"Any",ats:false,layout:"sidebar",accent:"#1e3a5f",font:"Poppins,Inter",photo:true,desc:"Arched navy sidebar and outlined section headings."},
 {id:"cocoabanner",premium:true,name:"Cocoa Banner",cat:"Creative",level:"Experienced",ats:false,layout:"sidebar",accent:"#9a6b4f",font:"Poppins,Inter",photo:true,desc:"Cocoa banner header, charcoal sidebar and star skills."},
 {id:"mayaminimal",name:"Maya Minimal",cat:"Minimalist",level:"Any",ats:true,layout:"classic",accent:"#a18072",font:"Inter",desc:"Letterspaced minimal elegance with a fine rule."},
 {id:"slateoval",name:"Slate Oval",cat:"Professional",level:"Any",ats:false,layout:"sidebar",accent:"#374151",font:"Inter",photo:true,desc:"Slate header, oval photo and light grey sidebar."},
 {id:"ribbongrey",name:"Ribbon Grey",cat:"Modern",level:"Any",ats:false,layout:"sidebar",accent:"#4b5563",font:"Poppins,Inter",photo:true,premium:true,price:1,desc:"Grey arch sidebar with ribbon section headings."},
 {id:"graphiteheader",name:"Graphite Header",cat:"Professional",level:"Any",ats:true,layout:"sidebar",accent:"#3f3f46",font:"Inter",photo:true,desc:"Graphite header band with a light sidebar and timeline."},
 {id:"yellowcurve",name:"Yellow Curve",cat:"Creative",level:"Any",ats:false,layout:"sidebar",accent:"#eab308",font:"Poppins,Inter",photo:true,premium:true,price:1,desc:"Black curved sidebar with yellow label headings."},
 {id:"charcoalportrait",name:"Charcoal Portrait",cat:"Minimalist",level:"Experienced",ats:false,layout:"sidebar",accent:"#27272a",font:"Inter",photo:true,desc:"Charcoal sidebar, monochrome portrait and clean rules."}
];
const CATS=["All","Professional","Modern","Minimalist","Creative","Executive","Academic","Graduate","Entry-Level","ATS-Friendly"];
const EXTRA_SECTIONS=[["certifications","Certifications"],["awards","Awards"],["projects","Projects"],["volunteer","Volunteer Experience"],["publications","Publications"],["memberships","Professional Memberships"],["references","References"],["languages","Languages"],["hobbies","Hobbies & Interests"]];
const SECTION_LABELS={summary:"Professional Summary",experience:"Work Experience",education:"Education",skills:"Skills",certifications:"Certifications",awards:"Awards",projects:"Projects",volunteer:"Volunteer Experience",publications:"Publications",memberships:"Professional Memberships",references:"References",languages:"Languages",hobbies:"Hobbies & Interests"};

function blankCV(templateId){return{id:uid(),name:"Untitled CV",updated:Date.now(),template:templateId||"clarity",
 personal:{fullName:"",title:"",email:"",phone:"",location:"",website:"",linkedin:"",photo:""},
 summary:"",experience:[],education:[],skills:{technical:[],soft:[],language:[]},
 extras:Object.fromEntries(EXTRA_SECTIONS.map(([k])=>[k,[]])),
 design:{accent:"",font:"",fontSize:13,spacing:1.45,margin:8,layout:"",showPhoto:true},
 order:["summary","experience","education","skills"]}}
function sampleCV(){const c=blankCV("vertex");c.name="Sample CV — Amina Yusuf";
 c.personal={fullName:"Amina Yusuf",title:"Marketing Manager",email:"amina.yusuf@example.com",phone:"",location:"Addis Ababa, Ethiopia",website:"",linkedin:"linkedin.com/in/aminayusuf",photo:""};
 c.summary="Marketing manager with 6 years of experience planning digital campaigns for retail and technology brands. Known for turning audience insight into measurable growth, leading small creative teams, and reporting results clearly to senior stakeholders.";
 c.experience=[{id:uid(),title:"Marketing Manager",company:"Bright Retail Group",location:"Addis Ababa",start:"2021-03",end:"",current:true,responsibilities:"Lead a team of four across social media, email and paid campaigns.\nPlan quarterly campaign calendars aligned with sales targets.",achievements:"Grew qualified leads by [X]% year on year.\nReduced cost per acquisition by [X]% through audience testing."},
 {id:uid(),title:"Digital Marketing Specialist",company:"Nova Media",location:"Addis Ababa",start:"2018-06",end:"2021-02",current:false,responsibilities:"Managed social channels and monthly content production for client accounts.",achievements:"Launched a content series that doubled average post engagement."}];
 c.education=[{id:uid(),institution:"Addis Ababa University",degree:"BA",field:"Marketing Management",location:"Addis Ababa",start:"2014",end:"2018",details:"Graduated with distinction."}];
 c.skills={technical:["SEO","Google Analytics","Meta Ads","Email Marketing","Content Strategy"],soft:["Team Leadership","Communication","Budget Planning"],language:["Amharic (Native)","English (Fluent)"]};
 c.extras.certifications=[{id:uid(),title:"Google Digital Marketing Certificate",detail:"Google, 2022"}];
 c.order=["summary","experience","education","skills","certifications"];return c}

const SKILL_MAP={
 developer:["JavaScript","HTML & CSS","Git","REST APIs","SQL","Testing","Problem Solving","Agile"],
 engineer:["Project Planning","AutoCAD","Site Supervision","Safety Compliance","Report Writing","Problem Solving"],
 teacher:["Lesson Planning","Classroom Management","Assessment","Curriculum Design","Communication","Mentoring"],
 nurse:["Patient Care","Vital Signs","Medication Administration","Infection Control","Record Keeping","Empathy"],
 accountant:["Bookkeeping","Financial Reporting","Excel","Tax Compliance","Reconciliation","Attention to Detail"],
 marketing:["SEO","Social Media","Content Strategy","Google Analytics","Email Marketing","Copywriting"],
 designer:["Figma","Adobe Photoshop","Illustrator","Typography","Brand Identity","Prototyping"],
 manager:["Team Leadership","Budgeting","Stakeholder Management","Planning","Reporting","Negotiation"],
 sales:["Prospecting","Negotiation","CRM","Customer Relations","Presentation","Target Achievement"],
 admin:["Microsoft Office","Scheduling","Data Entry","Filing Systems","Communication","Organisation"],
 customer:["Communication","Problem Solving","CRM Software","Patience","Product Knowledge"],
 data:["Excel","SQL","Python","Data Visualisation","Statistics","Reporting"],
 default:["Communication","Teamwork","Time Management","Microsoft Office","Problem Solving","Adaptability"]};
function suggestedSkills(title){const t=(title||"").toLowerCase();for(const k in SKILL_MAP){if(k!=="default"&&t.includes(k))return SKILL_MAP[k]}if(/software|web|program|it\b/.test(t))return SKILL_MAP.developer;if(/civil|construction/.test(t))return SKILL_MAP.engineer;if(/graphic|ui|ux/.test(t))return SKILL_MAP.designer;return SKILL_MAP.default}

const EXAMPLES=[
 ["accountant","Accountant","clarity"],["software-developer","Software Developer","signal"],["teacher","Teacher","nordic"],
 ["civil-engineer","Civil Engineer","atlas"],["nurse","Nurse","clarity"],["marketing-manager","Marketing Manager","vertex"],
 ["administrative-assistant","Administrative Assistant","firststep"],["graphic-designer","Graphic Designer","studio"],
 ["project-manager","Project Manager","atlas"],["customer-service","Customer Service","firststep"],
 ["graduate","Graduate","launch"],["student","Student","launch"]];
const ADVICE=[
 ["how-to-write-a-cv","How to Write a CV That Gets Interviews","Structure, length and the sections recruiters actually read."],
 ["ats-friendly-cv","How to Make Your CV ATS-Friendly","Formatting and keyword choices that help applicant tracking systems parse your CV."],
 ["cv-summary-examples","Professional Summary Examples That Work","A simple formula plus examples for different career stages."],
 ["cover-letter-guide","How to Write a Cover Letter","A clear four-paragraph structure you can adapt for any role."],
 ["interview-preparation","Interview Preparation Checklist","Research, stories and questions to prepare before the day."],
 ["graduate-job-search","A Graduate's Guide to the First Job Search","Where to look, how to tailor applications, and staying organised."]];

/* ---------- accounts & documents (local until cloud backend is connected) ---------- */
const session=()=>store.get("aw_session",null);
const ownerKey=()=>{const s=session();return s?s.email:"guest"};
const loadCVs=()=>store.get("aw_cvs_"+ownerKey(),[]);
const saveCVs=list=>store.set("aw_cvs_"+ownerKey(),list);
const loadLetters=()=>store.get("aw_letters_"+ownerKey(),[]);
const saveLetters=list=>store.set("aw_letters_"+ownerKey(),list);
const favs=()=>store.get("aw_favs_"+ownerKey(),[]);
const hiddenTemplates=()=>store.get("aw_tpl_hidden",[]);
const tplPremiumOverrides=()=>store.get("aw_tpl_premium",{});
const isTplPremium=t=>{const o=tplPremiumOverrides();return t.id in o?!!o[t.id]:!!t.premium};
const tplPrice=t=>{const o=store.get("aw_tpl_price",{});if(t.id in o)return +o[t.id];
 return t.price!=null?t.price:(isTplPremium(t)?2:0)};
const priceBirr=usd=>usd>=10?"1,500":String(usd*100);
const paidTier=()=>{const s=session();if(!s)return 0;
 const v=store.get("aw_paid_tier_"+s.email,null);
 return v==null?(premiumUnlocked()?10:0):+v};
const visibleTemplates=()=>TEMPLATES.filter(t=>!hiddenTemplates().includes(t.id)).slice().sort((a,b)=>(isTplPremium(b)?1:0)-(isTplPremium(a)?1:0));
let currentCVId=store.get("aw_current_"+ownerKey(),null);
function currentCV(){const list=loadCVs();return list.find(c=>c.id===currentCVId)||list[0]||null}
function persistCV(cv){cv.updated=Date.now();const list=loadCVs();const i=list.findIndex(c=>c.id===cv.id);if(i>=0)list[i]=cv;else list.unshift(cv);saveCVs(list);currentCVId=cv.id;store.set("aw_current_"+ownerKey(),cv.id)}

/* ---------- CV rendering ---------- */
function tplOf(cv){return TEMPLATES.find(t=>t.id===cv.template)||TEMPLATES[1]}
function fmtDate(d){if(!d)return"";const m=/^(\d{4})-(\d{2})$/.exec(d);if(!m)return d;return["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][+m[2]-1]+" "+m[1]}
function bullets(text){return String(text||"").split("\n").map(s=>s.trim()).filter(Boolean)}
function sectionHTML(cv,key){
 const p=cv.personal;
 if(key==="summary")return cv.summary?`<section><h4 class="cv-h">Professional Summary</h4><p>${esc(cv.summary)}</p></section>`:"";
 if(key==="experience"&&cv.experience.length)return`<section><h4 class="cv-h">Work Experience</h4>${cv.experience.map(e=>`<div class="cv-item"><div class="cv-item-head"><span>${esc(e.title)||"Job Title"}</span><span class="cv-dates">${esc(fmtDate(e.start))}${e.start||e.end||e.current?" – ":""}${e.current?"Present":esc(fmtDate(e.end))}</span></div><div class="cv-item-sub">${esc([e.company,e.location].filter(Boolean).join(" · "))}</div>${bullets(e.responsibilities).length?`<ul>${bullets(e.responsibilities).map(b=>`<li>${esc(b)}</li>`).join("")}</ul>`:""}${bullets(e.achievements).length?`<ul>${bullets(e.achievements).map(b=>`<li>${esc(b)}</li>`).join("")}</ul>`:""}</div>`).join("")}</section>`;
 if(key==="education"&&cv.education.length)return`<section><h4 class="cv-h">Education</h4>${cv.education.map(e=>`<div class="cv-item"><div class="cv-item-head"><span>${esc([e.degree,e.field].filter(Boolean).join(", "))||"Qualification"}</span><span class="cv-dates">${esc(fmtDate(e.start))}${e.start||e.end?" – ":""}${esc(fmtDate(e.end))}</span></div><div class="cv-item-sub">${esc([e.institution,e.location].filter(Boolean).join(" · "))}</div>${e.details?`<p>${esc(e.details)}</p>`:""}</div>`).join("")}</section>`;
 if(key==="skills"){const all=[...cv.skills.technical,...cv.skills.soft];const lang=cv.skills.language;
   if(!all.length&&!lang.length)return"";
   return`<section><h4 class="cv-h">Skills</h4>${all.length?`<div class="cv-tags">${all.map(s=>`<span>${esc(s)}<i class="cv-bar"></i></span>`).join("")}</div>`:""}${lang.length?`<p style="margin-top:5px"><strong>Languages:</strong> ${esc(lang.join(" · "))}</p>`:""}</section>`}
 const items=(cv.extras&&cv.extras[key])||[];
 if(items.length)return`<section><h4 class="cv-h">${esc(SECTION_LABELS[key]||key)}</h4>${items.map(i=>`<div class="cv-item"><strong>${esc(i.title)}</strong>${i.detail?`<p>${esc(i.detail)}</p>`:""}</div>`).join("")}</section>`;
 return""}
function renderCV(cv,opts){
 opts=opts||{};const t=tplOf(cv),p=cv.personal,d=cv.design||{};
 const layout=d.layout||t.layout,accent=d.accent||t.accent,font=d.font||t.font;
 const style=`--cv-accent:${accent};font-family:${font},Inter,system-ui,sans-serif;--cv-fs:${opts.fontSize||13};line-height:${d.spacing||1.45}`;
 const contact=[p.email,p.phone,p.location,p.website,p.linkedin].filter(Boolean).map(esc).join(" &nbsp;·&nbsp; ");
 const initials=(p.fullName||"Your Name").split(/\s+/).filter(Boolean).slice(0,2).map(w=>w[0]).join("").toUpperCase();
 const photo=d.showPhoto===false?"":(p.photo?`<img class="cv-photo" src="${p.photo}" alt="">`:(t.photo?`<div class="cv-photo cv-initials" aria-hidden="true">${esc(initials)}</div>`:""));
 const head=`<div class="cv-head">${photo}<div class="cv-name">${esc(p.fullName)||"Your Name"}</div><div class="cv-title">${esc(p.title)||"Professional Title"}</div><div class="cv-contact">${contact}</div></div>`;
 const order=cv.order&&cv.order.length?cv.order:["summary","experience","education","skills"];
 const body=order.map(k=>sectionHTML(cv,k)).join("");
 const pad=`padding:${d.margin||8}% ${Math.max(5,(d.margin||8))}%`;
 if(layout==="sidebar"){
   const sideKeys=["skills",...order.filter(k=>["languages","certifications","memberships","hobbies"].includes(k))];
   const mainKeys=order.filter(k=>!sideKeys.includes(k));
   return`<div class="cv-doc layout-sidebar tpl-${t.id}" style="${style}"><div class="cv-inner"><aside class="cv-side">${head}${[...new Set(sideKeys)].map(k=>sectionHTML(cv,k)).join("")}</aside><div class="cv-maincol">${mainKeys.map(k=>sectionHTML(cv,k)).join("")}</div></div></div>`}
 if(layout==="topbar")return`<div class="cv-doc layout-topbar tpl-${t.id}" style="${style}"><div class="cv-top">${head}</div><div class="cv-inner" style="${pad}">${body}</div></div>`;
 if(layout==="twocol"){const half=Math.ceil(order.length/2);
   return`<div class="cv-doc layout-twocol tpl-${t.id}" style="${style}"><div class="cv-inner" style="${pad}">${head}<div class="cv-cols"><div>${order.slice(0,half).map(k=>sectionHTML(cv,k)).join("")}</div><div>${order.slice(half).map(k=>sectionHTML(cv,k)).join("")}</div></div></div></div>`}
 return`<div class="cv-doc layout-${layout} tpl-${t.id}" style="${style}"><div class="cv-inner" style="${pad}">${head}${body}</div></div>`}
function cvPlainText(cv){const p=cv.personal;let out=[p.fullName,p.title,[p.email,p.phone,p.location,p.website,p.linkedin].filter(Boolean).join(" | "),"","PROFESSIONAL SUMMARY",cv.summary,"","WORK EXPERIENCE"];
 cv.experience.forEach(e=>{out.push(`${e.title} — ${e.company} (${e.start} - ${e.current?"Present":e.end})`,e.responsibilities,e.achievements,"")});
 out.push("EDUCATION");cv.education.forEach(e=>out.push(`${e.degree} ${e.field}, ${e.institution} (${e.start} - ${e.end})`,e.details||""));
 out.push("","SKILLS",[...cv.skills.technical,...cv.skills.soft,...cv.skills.language].join(", "));
 EXTRA_SECTIONS.forEach(([k,label])=>{const items=cv.extras[k]||[];if(items.length){out.push("",label.toUpperCase());items.forEach(i=>out.push(i.title+(i.detail?" — "+i.detail:"")))}});
 return out.filter(x=>x!==undefined).join("\n")}

/* ---------- AI: server proxy first, local writing engine fallback ---------- */
async function aiAssist(task,prompt,localFn){
 try{const ctl=new AbortController();setTimeout(()=>ctl.abort(),25000);
  const r=await fetch("/api/ai",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({task,prompt}),signal:ctl.signal});
  if(r.ok){const j=await r.json();if(j&&j.text)return j.text.trim()}}catch(e){/* offline / static preview */}
 return localFn()}
const isPro=()=>paidTier()>=10;
function aiGate(){if(isPro())return true;
 const used=+store.get("aw_ai_trials",0);
 if(used>=2){openModal(`${modalHead("★ Pro AI")}
  <p>ነጻ AI trial 2 ጊዜ ጨርሰሃል። <strong>Pro ($10 or 1,500 ብር)</strong> unlimited AI ለCV እና cover letter፣ AI help በሁሉም ቦታ፣ ሁሉም template እና እስከ 5 real-name edit ይሰጣል።</p>
  <button class="btn btn-primary" style="width:100%" onclick="awOpenChat(false)">💬 Get Pro — Chat with Admin</button>`,true);return false}
 store.set("aw_ai_trials",used+1);return true}
function setLoading(btn,on,label){if(!btn)return;
 if(on){btn.dataset.old=btn.innerHTML;btn.disabled=true;
  btn.innerHTML='<span class="spinner"></span> '+(label||"Generating… እየተሠራ ነው")}
 else{btn.disabled=false;if(btn.dataset.old)btn.innerHTML=btn.dataset.old}}
const VERBS={did:"Delivered",made:"Produced",helped:"Supported",worked:"Collaborated",handled:"Managed",was:"Served as",got:"Achieved",used:"Applied",fixed:"Resolved",ran:"Led",wrote:"Authored",sold:"Generated sales of",taught:"Trained",checked:"Reviewed",gave:"Provided",kept:"Maintained",started:"Launched",built:"Developed",led:"Led",managed:"Managed",improved:"Improved",created:"Created",designed:"Designed"};
function fixGrammar(text){let t=String(text||"").trim().replace(/\s+/g," ").replace(/\bi\b/g,"I").replace(/\s+([,.!?;:])/g,"$1");
 t=t.replace(/(^|[.!?]\s+)([a-z])/g,(m,a,b)=>a+b.toUpperCase());if(t&&!/[.!?]$/.test(t))t+=".";return t}
function strengthenLine(line){let t=line.trim().replace(/^[-•*]\s*/,"");if(!t)return"";
 const first=t.split(/\s+/)[0].toLowerCase().replace(/[^a-z]/g,"");
 if(VERBS[first])t=VERBS[first]+t.slice(t.split(/\s+/)[0].length);
 else if(/^(responsible for|in charge of|tasked with)/i.test(t))t="Led "+t.replace(/^(responsible for|in charge of|tasked with)\s*/i,"");
 else if(!/^[A-Z][a-z]+(ed|d)\b/.test(t))t="Delivered "+t.charAt(0).toLowerCase()+t.slice(1);
 return fixGrammar(t)}
const localAI={
 summary(cv){const p=cv.personal,skills=[...cv.skills.technical,...cv.skills.soft].slice(0,5);
  const exp=cv.experience.length?` with experience at ${cv.experience.map(e=>e.company).filter(Boolean).slice(0,2).join(" and ")||"previous employers"}`:"";
  return fixGrammar(`${p.title||"Professional"}${exp}, skilled in ${skills.length?skills.join(", "):"communication, organisation and problem solving"}. Recognised for reliable delivery, clear communication and a practical, results-focused approach. Now seeking an opportunity to contribute these strengths and continue growing professionally.`)},
 improve(text){return bullets(text).map(strengthenLine).join("\n")||strengthenLine(text)},
 achievements(text){const base=bullets(text);const src=base.length?base:[text];
  return src.map(l=>strengthenLine(l.replace(/\.*$/,"")) .replace(/\.$/,"")+" — resulting in measurable improvement of [X]% (replace [X] with your real figure).").join("\n")},
 professional(text){return bullets(text).map(l=>fixGrammar(strengthenLine(l).replace(/\b(a lot of|stuff|things|got)\b/gi,"significant"))).join("\n")},
 measurable(text){return bullets(text).map(l=>{const s=strengthenLine(l);return /\d|%|\[X\]/.test(s)?s:s.replace(/\.$/,"")+", improving results by [X]% across [number] projects (add your real numbers)."}).join("\n")},
 grammar(text){return bullets(text).map(fixGrammar).join("\n")},
 coverLetter(o){const name=o.name||"Your Name",title=o.title||"the advertised role",company=o.company||"your organisation";
  const skills=o.skills&&o.skills.length?o.skills.slice(0,4).join(", "):"communication, organisation and problem solving";
  return `Dear Hiring Manager,\n\nI am writing to apply for the ${title} position at ${company}. With a background that includes strengths in ${skills}, I believe I can make a reliable and positive contribution to your team.\n\nIn my previous work I have focused on delivering quality results, communicating clearly with colleagues and customers, and taking responsibility for seeing tasks through to completion. ${o.summary?o.summary+" ":""}I would welcome the opportunity to bring the same commitment to ${company}.\n\nI have attached my CV for your review and would be glad to discuss how my experience fits your needs in an interview. Thank you for your time and consideration.\n\nKind regards,\n${name}`},
 draft(o){const cv=blankCV(o.template||"clarity");cv.name=(o.title||"New")+" CV";
  cv.personal.title=o.title||"";cv.skills.technical=(o.skills||"").split(",").map(s=>s.trim()).filter(Boolean);
  cv.skills.soft=["Communication","Teamwork","Time Management"];
  if(o.education)cv.education=[{id:uid(),institution:"",degree:o.education,field:"",location:"",start:"",end:"",details:""}];
  cv.summary=fixGrammar(`${o.level||"Motivated"} ${o.title||"professional"} skilled in ${cv.skills.technical.join(", ")||"communication and problem solving"}. ${o.goals?"Career goal: "+o.goals.replace(/\.*$/,"")+".":"Seeking an opportunity to contribute and grow."} Recognised for reliability, clear communication and a results-focused approach.`);
  cv.experience=[{id:uid(),title:o.title||"",company:"",location:"",start:"",end:"",current:true,responsibilities:"Add your main responsibilities here — one per line.\nUse strong action verbs: led, delivered, improved, built.",achievements:"Add a measurable achievement, e.g. improved results by [X]%."}];
  return cv}
};
function keywordSet(text){const stop=new Set("the and for with you your our are will have has from this that work team role job years experience skills ability including strong good excellent required responsibilities qualifications candidate apply please who can all any per etc using use used within across day".split(" "));
 const words=String(text||"").toLowerCase().replace(/[^a-z0-9+#. ]/g," ").split(/\s+/).filter(w=>w.length>2&&!stop.has(w));
 const freq={};words.forEach(w=>freq[w]=(freq[w]||0)+1);
 return Object.entries(freq).sort((a,b)=>b[1]-a[1]).map(([w])=>w)}
function atsCheck(text,cv){
 const t=text||"",low=t.toLowerCase();const parts=[];const tips=[];
 const has=(re,label,pts,tip)=>{const ok=re.test(t);parts.push({label,score:ok?pts:0,max:pts});if(!ok)tips.push(tip);return ok};
 has(/[\w.+-]+@[\w-]+\.[\w.]+/,"Contact email",10,"Add a professional email address at the top of your CV.");
 has(/(\+?\d[\d\s-]{7,}\d)/,"Phone number",8,"Add a phone number employers can reach you on.");
 has(/summary|profile|objective/i,"Professional summary",12,"Add a 3–4 line professional summary tailored to the role.");
 has(/experience|employment|work history/i,"Work experience section",16,"Include a clearly headed Work Experience section.");
 has(/education|degree|university|college|school/i,"Education section",12,"Include an Education section with institution and dates.");
 has(/skills/i,"Skills section",14,"Add a Skills section listing your technical and soft skills.");
 const bulletsCount=(t.match(/\n\s*[-•]/g)||[]).length;
 parts.push({label:"Achievement bullets",score:bulletsCount>=4?12:bulletsCount>=1?7:0,max:12});
 if(bulletsCount<4)tips.push("Use bullet points for responsibilities and achievements (aim for 3–5 per role).");
 const numbers=(t.match(/\d+%|\$\d|\d+\s*(people|clients|projects|users|customers)/gi)||[]).length;
 parts.push({label:"Measurable impact",score:numbers>=2?8:numbers===1?4:0,max:8});
 if(numbers<2)tips.push("Add measurable results where true — percentages, counts, time saved. Never invent figures.");
 const words=t.split(/\s+/).filter(Boolean).length;
 parts.push({label:"Length & readability",score:words>=250&&words<=900?8:words>=120?5:2,max:8});
 if(words<250)tips.push("Your CV looks short — expand experience and skills (roughly 400–800 words is typical).");
 if(words>900)tips.push("Your CV is long — trim older roles so the most relevant detail stands out.");
 const score=parts.reduce((a,p)=>a+p.score,0);
 return{score,parts,tips,words}}

/* ---------- DOCX export: real OOXML zip (stored entries + CRC32) ---------- */
const CRC_TABLE=(()=>{const t=[];for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
function crc32(bytes){let c=0xFFFFFFFF;for(let i=0;i<bytes.length;i++)c=CRC_TABLE[(c^bytes[i])&0xFF]^(c>>>8);return(c^0xFFFFFFFF)>>>0}
function zipStore(files){const enc=new TextEncoder();let offset=0;const chunks=[],central=[];
 for(const f of files){const name=enc.encode(f.name),data=typeof f.data==="string"?enc.encode(f.data):f.data,crc=crc32(data);
  const head=new DataView(new ArrayBuffer(30));
  head.setUint32(0,0x04034b50,true);head.setUint16(4,20,true);head.setUint16(8,0,true);
  head.setUint32(14,crc,true);head.setUint32(18,data.length,true);head.setUint32(22,data.length,true);head.setUint16(26,name.length,true);
  chunks.push(new Uint8Array(head.buffer),name,data);
  const cen=new DataView(new ArrayBuffer(46));
  cen.setUint32(0,0x02014b50,true);cen.setUint16(4,20,true);cen.setUint16(6,20,true);
  cen.setUint32(16,crc,true);cen.setUint32(20,data.length,true);cen.setUint32(24,data.length,true);
  cen.setUint16(28,name.length,true);cen.setUint32(42,offset,true);
  central.push(new Uint8Array(cen.buffer),name);offset+=30+name.length+data.length}
 const cenSize=central.reduce((a,c)=>a+c.length,0);
 const end=new DataView(new ArrayBuffer(22));
 end.setUint32(0,0x06054b50,true);end.setUint16(8,files.length,true);end.setUint16(10,files.length,true);
 end.setUint32(12,cenSize,true);end.setUint32(16,offset,true);
 return new Blob([...chunks,...central,new Uint8Array(end.buffer)],{type:"application/vnd.openxmlformats-officedocument.wordprocessingml.document"})}
function buildDocx(cv){const p=cv.personal,t=tplOf(cv),d=cv.design||{};
 const accent=(d.accent||t.accent||"#142B4A").replace("#","").toUpperCase();
 const LIGHT={violet:["FFFFFF","3B0764"],sageforest:["EEF2E4","1A2E05"],azure:["F1F5F9","0C2D48"],citrus:["FFF7ED","431407"],ivorynavy:["F8F5EF","1E3A5F"],stonearch:["F5F5F4","292524"],ribbongrey:["F3F4F6","1F2937"],graphiteheader:["F4F4F5","27272A"],slateoval:["F1F5F9","1E293B"],sahara:["F5EFE6","3F2D20"]};
 const SIDE={burgundyclassic:"8E2434",burgundy:"881337",emerald:"181818",hexred:"111111",noir:"111111",cyanedge:"164E63",midnightgold:"0B1E3A",navywave:"0B1E3A",onyxgold:"171717",amber:"262626",amberoutline:"262626",yellowcurve:"111111",charcoalportrait:"27272A",campusnavy:"172554",navyarch:"1E3A5F",navyoval:"FFFFFF",cocoabanner:"292524",slateteal:"3D7A8C",forestblush:"134E4A"};
 const light=LIGHT[t.id],sideBg=light?light[0]:(SIDE[t.id]||accent),sideFg=light?light[1]:"FFFFFF";
 const mainDark=["violet","sageforest","emerald"].includes(t.id);
 const mainBg=t.id==="violet"?"581C87":t.id==="sageforest"?"052E16":t.id==="emerald"?"14532D":"FFFFFF";
 const mainFg=mainDark?"FFFFFF":"1F2937";
 const x=s=>esc(s||"");
 const run=(text,o={})=>`<w:r><w:rPr>${o.b?"<w:b/>":""}${o.i?"<w:i/>":""}<w:color w:val="${o.color||mainFg}"/><w:sz w:val="${o.sz||21}"/><w:rFonts w:ascii="${o.font||"Calibri"}" w:hAnsi="${o.font||"Calibri"}"/></w:rPr><w:t xml:space="preserve">${x(text)}</w:t></w:r>`;
 const para=(text,o={})=>`<w:p><w:pPr><w:spacing w:before="${o.before||40}" w:after="${o.after||40}"/>${o.align?`<w:jc w:val="${o.align}"/>`:""}${o.border?`<w:pBdr><w:bottom w:val="single" w:sz="8" w:space="4" w:color="${o.border}"/></w:pBdr>`:""}</w:pPr>${run(text,o)}</w:p>`;
 const bullet=(text,color)=>`<w:p><w:pPr><w:ind w:left="300" w:hanging="150"/><w:spacing w:before="90" w:after="90"/></w:pPr>${run("•  "+text,{color:color||mainFg,sz:23})}</w:p>`;
 const heading=(text,color,border)=>para(text.toUpperCase(),{b:true,sz:27,color:color,before:520,after:160,border:border});
 // photo
 let photoXml="",photoPart=null;
 if(p.photo&&d.showPhoto!==false&&/^data:image\/(jpeg|png);base64,/.test(p.photo)){
  const ext=p.photo.startsWith("data:image/png")?"png":"jpg";
  const b64=p.photo.split(",")[1],bin=atob(b64),bytes=new Uint8Array(bin.length);
  for(let i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);
  photoPart={name:"word/media/photo."+ext,data:bytes,ext};
  const cx=1371600,cy=1371600;
  photoXml=`<w:p><w:pPr><w:jc w:val="center"/><w:spacing w:after="120"/></w:pPr><w:r><w:drawing><wp:inline xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"><wp:extent cx="${cx}" cy="${cy}"/><wp:docPr id="1" name="Profile photo"/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="0" name="photo.${ext}"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" r:embed="rId2"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="ellipse"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>`}
 const order=cv.order&&cv.order.length?cv.order:["summary","experience","education","skills"];
 const section=(key,fg,headColor,border)=>{
  if(key==="summary"&&cv.summary)return heading("Professional Summary",headColor,border)+para(cv.summary,{color:fg,sz:24});
  if(key==="experience"&&cv.experience.length){let s=heading("Work Experience",headColor,border);
   cv.experience.forEach(e=>{s+=para(e.title,{b:true,sz:22,color:fg,before:140,after:10})
    +para([e.company,e.location].filter(Boolean).join(" · "),{b:true,sz:20,color:headColor,after:10})
    +para(`${fmtDate(e.start)} – ${e.current?"Present":fmtDate(e.end)}`,{i:true,sz:19,color:fg,after:50});
    bullets(e.responsibilities).forEach(b=>s+=bullet(b,fg));bullets(e.achievements).forEach(b=>s+=bullet(b,fg))});return s}
  if(key==="education"&&cv.education.length){let s=heading("Education",headColor,border);
   cv.education.forEach(e=>{s+=para([e.degree,e.field].filter(Boolean).join(", "),{b:true,sz:22,color:fg,before:140,after:10})
    +para(e.institution,{b:true,sz:20,color:headColor,after:10})
    +para(`${fmtDate(e.start)} – ${fmtDate(e.end)}`,{i:true,sz:19,color:fg,after:50});
    if(e.details)s+=para(e.details,{color:fg,sz:20})});return s}
  if(key==="skills"){const all=[...cv.skills.technical,...cv.skills.soft];
   if(!all.length&&!cv.skills.language.length)return "";
   let s=heading("Skills",headColor,border);
   all.forEach(sk=>s+=bullet(sk,fg));
   if(cv.skills.language.length)s+=para("Languages: "+cv.skills.language.join(" · "),{color:fg,sz:20,before:100});
   return s}
  const items=(cv.extras&&cv.extras[key])||[];
  if(items.length){let s=heading(SECTION_LABELS[key]||key,headColor,border);
   items.forEach(i=>s+=bullet(i.title+(i.detail?" — "+i.detail:""),fg));return s}
  return ""};
 const contact=[p.email,p.phone,p.location,p.website,p.linkedin].filter(Boolean);
 let body;
 if((d.layout||t.layout)==="sidebar"){
  const sideKeys=["skills",...order.filter(k=>["languages","certifications","memberships","hobbies"].includes(k))];
  const mainKeys=order.filter(k=>!sideKeys.includes(k));
  const side=photoXml
   +para(p.fullName||"Your Name",{b:true,sz:40,color:sideFg,align:"center",after:30})
   +para(p.title||"",{b:true,sz:26,color:light?accent:sideFg,align:"center",after:120})
   +contact.map(c=>para(c,{sz:18,color:sideFg,align:"center",after:20})).join("")
   +[...new Set(sideKeys)].map(k=>section(k,sideFg,sideFg,light?accent:sideFg)).join("");
  const main=mainKeys.map(k=>section(k,mainFg,mainDark?"FFFFFF":accent,accent)).join("")||para("",{});
  body=`<w:tbl><w:tblPr><w:tblW w:w="11906" w:type="dxa"/><w:tblLayout w:type="fixed"/><w:tblCellMar><w:top w:w="220" w:type="dxa"/><w:left w:w="260" w:type="dxa"/><w:bottom w:w="220" w:type="dxa"/><w:right w:w="260" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid><w:gridCol w:w="3810"/><w:gridCol w:w="8096"/></w:tblGrid><w:tr><w:trPr><w:trHeight w:val="16838" w:hRule="atLeast"/></w:trPr><w:tc><w:tcPr><w:tcW w:w="3810" w:type="dxa"/><w:shd w:fill="${sideBg}"/></w:tcPr>${side}</w:tc><w:tc><w:tcPr><w:tcW w:w="8096" w:type="dxa"/><w:shd w:fill="${mainBg}"/></w:tcPr>${main}</w:tc></w:tr></w:tbl>`;
 }else{
  body=photoXml+para(p.fullName||"Your Name",{b:true,sz:44,color:accent,align:"center"})
   +para(p.title||"",{b:true,sz:26,color:accent,align:"center"})
   +para(contact.join("  |  "),{sz:19,color:"475569",align:"center",after:160})
   +order.map(k=>section(k,mainFg,accent,accent)).join("")}
 const documentXml=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${body}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="0" w:right="0" w:bottom="0" w:left="0" w:header="0" w:footer="0"/></w:sectPr></w:body></w:document>`;
 const stylesXml=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/><w:sz w:val="21"/></w:rPr></w:style></w:styles>`;
 const files=[
  {name:"[Content_Types].xml",data:`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="jpg" ContentType="image/jpeg"/><Default Extension="png" ContentType="image/png"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>`},
  {name:"_rels/.rels",data:`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>`},
  {name:"word/_rels/document.xml.rels",data:`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>${photoPart?`<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/photo.${photoPart.ext}"/>`:""}</Relationships>`},
  {name:"word/document.xml",data:documentXml},
  {name:"word/styles.xml",data:stylesXml}];
 if(photoPart)files.push({name:photoPart.name,data:photoPart.data});
 return zipStore(files)}


/* ---------- Premium manual payment (Telebirr / CBE / Binance USDT) ---------- */
const payDetails=()=>store.get("aw_paydetails",{priceEtb:"1,500",priceUsdt:"10",telebirr:"0982923434",telebirrName:"Kedre",cbe:"1000189574804",cbeName:"Kedre Seman",usdt:"TLwB2hgehcmrNLysWUgdoF6J8om9xeEkUG",usdtNetwork:"TRC20"});
const isPremiumTpl=cv=>isTplPremium(tplOf(cv));
const premiumUnlocked=()=>{const s=session();return !!(s&&store.get("aw_premium_"+s.email,false))};
const premiumName=()=>{const s=session();return s?store.get("aw_premium_name_"+s.email,""):""};
async function nameFixCodeFor(email,name){const h=await sha256("applywork-name-fix-v1:"+email.trim().toLowerCase()+":"+name.trim().toLowerCase().replace(/\s+/g," "));
 return ("FIX-"+h.slice(0,4)+"-"+h.slice(4,8)+"-"+h.slice(8,12)).toUpperCase()}
async function unlockCodeFor(email,tier){const h=await sha256("applywork-premium-v1:"+email.trim().toLowerCase()+(tier&&+tier!==10?":"+tier:""));
 return ("AW-"+h.slice(0,4)+"-"+h.slice(4,8)+"-"+h.slice(8,12)).toUpperCase()}
function premiumNameLockModal(){openModal(`${modalHead("🔒 Real full name")}
 <p>Premiumዎ ተከፍቷል። Download ከማድረግዎ በፊት <strong>እውነተኛ ሙሉ ስምዎን</strong> አንድ ጊዜ ያስገቡ።</p>
 <div class="field"><label>Real full name (እውነተኛ ሙሉ ስም)</label><input id="lockName" placeholder="e.g. Abebe Kebede" autocomplete="name">
 <small class="muted">⚠ ስምዎ አንድ ጊዜ ብቻ ይገባል። በደንብ ያረጋግጡ — ከተቀመጠ በኋላ መቀየር አይቻልም፣ Premium ለዚህ ስም ብቻ ይሠራል።</small></div>
 <p class="form-msg" id="lockMsg" role="alert"></p>
 <button class="btn btn-primary" style="width:100%" onclick="AW.savePremiumName()">Save my name</button>`,true)}
function premiumGate(){ensureCV();const need=tplPrice(tplOf(B));
 if(need>0&&premiumUnlocked()&&paidTier()>=need){const ln=premiumName();
  if(!ln){premiumNameLockModal();return false}
  if(B.personal.fullName.trim().toLowerCase()!==ln.trim().toLowerCase()){
   B.personal.fullName=ln;persistCV(B)}
  return true}
 if(need===0)return true;
 const s=session();
 if(!s){toast("Premium template — please sign in first, then pay to download.");authModal("in");return false}
 const d=payDetails();
 const priceLine="$"+need+" or "+priceBirr(need)+" ብር";
 openModal(`${modalHead("★ Premium template")}
 <p><strong>${esc(tplOf(B).name)}</strong> Premium template ነው። CVዎን እንደፈለጉ መቀየር ይችላሉ — download ለማድረግ ክፍያ ይፈጽሙ።</p>
 <p style="font-size:1.15rem"><strong>ዋጋ: ${esc(priceLine)}</strong></p>
 <div class="card" style="margin:12px 0"><h3>1 · Telebirr</h3><p style="display:flex;justify-content:space-between;align-items:center;gap:10px"><span><b style="cursor:pointer;font-size:1.1rem" title="Tap to copy" onclick="AW.copyAccount('${esc(d.telebirr)}',this)">${esc(d.telebirr)}</b>${d.telebirrName?`<br><small class="muted">${esc(d.telebirrName)}</small>`:""}</span><button class="btn btn-ghost btn-sm" onclick="AW.copyAccount('${esc(d.telebirr)}',this)">Copy</button></p></div>
 <div class="card" style="margin:12px 0"><h3>2 · CBE (Commercial Bank of Ethiopia)</h3><p style="display:flex;justify-content:space-between;align-items:center;gap:10px"><span><b style="cursor:pointer;font-size:1.1rem" title="Tap to copy" onclick="AW.copyAccount('${esc(d.cbe)}',this)">${esc(d.cbe)}</b>${d.cbeName?`<br><small class="muted">${esc(d.cbeName)}</small>`:""}</span><button class="btn btn-ghost btn-sm" onclick="AW.copyAccount('${esc(d.cbe)}',this)">Copy</button></p></div>
 <div class="card" style="margin:12px 0"><h3>3 · Binance USDT (${esc(d.usdtNetwork||"TRC20")})</h3><p style="display:flex;justify-content:space-between;align-items:center;gap:10px"><span style="word-break:break-all;cursor:pointer" title="Tap to copy" onclick="AW.copyAccount('${esc(d.usdt)}',this)">${d.usdt?esc(d.usdt):"USDT address በTelegram ይጠይቁ @kedres"}</span>${d.usdt?`<button class="btn btn-ghost btn-sm" style="flex:none" onclick="AW.copyAccount('${esc(d.usdt)}',this)">Copy</button>`:""}</p></div>
 <div class="card" style="margin:12px 0;background:#f0f9ff"><h3>💬 Chat with Admin</h3>
 <p>ከከፈሉ በኋላ screenshot ወይም transaction ID እዚህ chat ላይ ይላኩ። Admin ካረጋገጠ በኋላ የunlock code ይሰጥዎታል።</p>
 <button class="btn btn-primary" style="width:100%" onclick="AW.openChat()">💬 Open Chat with Admin</button></div>
 <div class="field"><label>Real full name (እውነተኛ ሙሉ ስም)</label><input id="unlockName" placeholder="e.g. Abebe Kebede" autocomplete="name">
 <small class="muted">⚠ ስምዎ አንድ ጊዜ ብቻ ይገባል። በደንብ ያረጋግጡ — ከተቀመጠ በኋላ መቀየር አይቻልም፣ Premium ለዚህ ስም ብቻ ይሠራል።</small></div>
 <div class="field"><label>Unlock code</label><input id="unlockCode" placeholder="AW-XXXX-XXXX-XXXX" autocomplete="off"></div>
 <p class="form-msg" id="unlockMsg" role="alert"></p>
 <button class="btn btn-primary" style="width:100%" onclick="AW.redeemUnlock()">Unlock Premium Download</button>
 <p class="muted" style="margin-top:10px">Account: ${esc(s.email)} · Codeው ለዚህ email ብቻ ይሠራል።</p>`,true);
 return false}

function awShowAnnouncement(){const ann=store.get("aw_announcement","");
 let bar=document.querySelector("#annBar");
 if(!ann){if(bar)bar.remove();return}
 if(!bar){bar=document.createElement("div");bar.id="annBar";
  bar.style.cssText="background:#142B4A;color:#fff;text-align:center;padding:10px 16px;font-weight:600";
  document.body.prepend(bar)}
 bar.textContent=ann}
document.addEventListener("DOMContentLoaded",()=>setTimeout(awShowAnnouncement,300));
/* ---------- modal & auth ---------- */
let lastFocus=null;
function openModal(html,wide){lastFocus=document.activeElement;
 $("#modalRoot").innerHTML=`<div class="modal-back" id="modalBack"><div class="modal ${wide?"wide":""}" role="dialog" aria-modal="true">${html}</div></div>`;
 $("#modalBack").addEventListener("click",e=>{if(e.target.id==="modalBack")closeModal()});
 const f=$("#modalRoot input,#modalRoot textarea,#modalRoot button");if(f)f.focus()}
function closeModal(){$("#modalRoot").innerHTML="";if(lastFocus)lastFocus.focus()}
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeModal()});
const modalHead=title=>`<div class="modal-head"><h2>${esc(title)}</h2><button class="modal-close" onclick="AW.closeModal()" aria-label="Close">✕</button></div>`;

function authModal(mode){mode=mode||"in";const s=session();
 if(s){openModal(`${modalHead("Your account")}<p>Signed in as <strong>${esc(s.name)}</strong> (${esc(s.email)}).</p>
  <p class="muted">Your documents currently stay in this browser until cloud accounts launch.</p>
  <div style="display:flex;gap:10px;flex-wrap:wrap"><a class="btn btn-primary" href="#dashboard" onclick="AW.closeModal()">My Dashboard</a>
  <button class="btn btn-ghost" onclick="AW.signOut()">Sign Out</button></div>`);return}
 openModal(`${modalHead(mode==="up"?"Create your free account":"Welcome back")}
 <form id="authForm">
  ${mode==="up"?`<div class="field"><label for="authName">Full name</label><input id="authName" required autocomplete="name"></div>`:""}
  <div class="field"><label for="authEmail">Email address</label><input id="authEmail" type="email" required autocomplete="email"></div>
  <div class="field"><label for="authPass">Password</label><input id="authPass" type="password" required minlength="8" autocomplete="${mode==="up"?"new-password":"current-password"}"></div>
  <p class="form-msg" id="authMsg" role="alert"></p>
  <button class="btn btn-primary" style="width:100%" type="submit">${mode==="up"?"Create Free Account":"Sign In"}</button>
 </form>
 <div id="googleBtn" style="margin-top:14px;display:flex;justify-content:center;min-height:44px"></div>
 <p class="muted" style="margin-top:14px">${mode==="up"?`Already have an account? <a href="#" onclick="AW.authModal('in');return false">Sign in</a>`:`New to Applywork? <a href="#" onclick="AW.authModal('up');return false">Create a free account</a> · <a href="#" onclick="AW.forgot();return false">Forgot password?</a>`}</p>
 <p class="muted" style="font-size:.88rem">Accounts currently live in this browser only, until cloud accounts launch. Your password is stored as a SHA-256 hash, never in plain text.</p>`);
 $("#authForm").addEventListener("submit",async e=>{e.preventDefault();
  const email=$("#authEmail").value.trim().toLowerCase(),pass=$("#authPass").value,msg=$("#authMsg");
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)){msg.textContent="Please enter a valid email address.";return}
  if(pass.length<8){msg.textContent="Password must be at least 8 characters.";return}
  const users=store.get("aw_users",[]),hash=await sha256(email+":"+pass);
  if(mode==="up"){if(users.some(u=>u.email===email)){msg.textContent="An account with this email already exists in this browser. Sign in instead.";return}
   const name=$("#authName").value.trim();if(!name){msg.textContent="Please enter your name.";return}
   users.push({name,email,hash,created:Date.now()});store.set("aw_users",users);
   store.set("aw_session",{name,email});toast("Welcome to Applywork, "+name.split(" ")[0]+"!")}
  else{const u=users.find(u=>u.email===email);
   if(!u||u.hash!==hash){msg.textContent="Email or password not recognised in this browser.";return}
   store.set("aw_session",{name:u.name,email});toast("Welcome back, "+u.name.split(" ")[0]+"!")}
  currentCVId=store.get("aw_current_"+ownerKey(),null);closeModal();updateAuthBtn();route()});AW.googleSignIn()}
function forgot(){openModal(`${modalHead("Password recovery")}
 <p>Cloud password recovery by email launches with cloud accounts. For now, accounts live in this browser — if you cannot sign in, you can keep building as a guest and create a new local account; your guest CVs stay available.</p>
 <button class="btn btn-primary" onclick="AW.authModal('up')">Create a new local account</button>`)}
function signOut(){store.del("aw_session");currentCVId=store.get("aw_current_guest",null);closeModal();updateAuthBtn();toast("Signed out.");route()}
function updateAuthBtn(){const s=session();$("#authBtn").textContent=s?s.name.split(" ")[0]+" ▾":"Sign In";
 const nav=document.querySelector(".nav-signin");
 if(nav){nav.textContent=s?"👤 "+s.name+" · Dashboard":"Sign In";
  nav.onclick=e=>{e.preventDefault();if(session())location.hash="#dashboard";else AW.authModal("in")}}}

/* ---------- shared page pieces ---------- */
function templateCard(t){const sample=sampleCV();sample.template=t.id;const isFav=favs().includes(t.id);
 return`<article class="card tpl-card"><div class="tpl-preview">${renderCV(sample)}</div>
 <div class="tpl-meta"><h3>${esc(t.name)}</h3>
 ${tplPrice(t)>0?`<span class="badge premium">★ $${tplPrice(t)} or ${priceBirr(tplPrice(t))} ብር</span> `:'<span class="badge">Free</span> '}<span class="badge blue">${esc(t.cat)}</span> ${t.ats?'<span class="badge">ATS-Friendly</span>':""} <span class="badge gray">${esc(t.level)}</span>
 <p class="muted">${esc(t.desc)}</p>
 <div class="tpl-actions"><button class="btn btn-ghost btn-sm" onclick="AW.previewTemplate('${t.id}')">Preview</button>
 <button class="btn btn-primary btn-sm" onclick="AW.useTemplate('${t.id}')">Use This Template</button>
 <button class="fav-btn ${isFav?"on":""}" onclick="AW.toggleFav('${t.id}',this)" aria-label="Save ${esc(t.name)} to favourites" aria-pressed="${isFav}">${isFav?"♥ Saved":"♡ Save"}</button></div></div></article>`}
function faqHTML(items){return`<div class="faq">${items.map(([q,a])=>`<details><summary>${esc(q)}</summary><p>${a}</p></details>`).join("")}</div>`}
const FAQS=[
 ["Is Applywork really free?","Yes — the CV builder, free templates, ATS checker and PDF downloads are free to use, with 2 free AI trials (AI writing help and cover letter generator). Free templates download as PDF only; DOCX (Word) needs a Premium template or Pro. Premium templates are $1 or 100 ብር and $2 or 200 ብር (paid once via Telebirr, CBE or Binance USDT); paying unlocks that price and below — $1 does not unlock a $2 template. Pro ($10 or 1,500 ብር) adds all templates, AI for CV and cover letter, AI help everywhere and up to 5 real-name edits. There is no subscription and nothing is charged without you choosing to pay."],
 ["Will my CV pass ATS screening?","Our ATS-friendly templates use clear headings, standard section names and clean single-column or well-structured layouts that applicant tracking systems parse reliably. No tool can guarantee passing every ATS, because each employer configures theirs differently — use our ATS checker and job matcher to tailor keywords honestly to each role."],
 ["Can I download my CV as PDF and Word?","Free templates download as a print-ready A4 PDF. DOCX (Word) — a real .docx file you can keep editing in Microsoft Word, Google Docs or LibreOffice — is for Premium templates ($1 or 100 ብር and $2 or 200 ብር) and Pro users. Both preserve your content and structure."],
 ["Does the AI invent experience for me?","No. Applywork's writing help rewrites and strengthens what you provide and suggests skills for your profession. Where a number would help, it leaves a placeholder like [X]% for you to replace with your real figure."],
 ["Where is my CV stored?","Right now your documents are saved automatically in this browser on this device. Cloud accounts with secure sync across devices are coming; until then, download a PDF or DOCX backup of important CVs."],
 ["Can I make more than one CV?","Yes — create, duplicate, rename and switch between multiple CV versions, for example one tailored to each job you apply for."]];
function pricingCards(){
 return`<div class="grid grid-2" style="max-width:880px;margin:0 auto">
 <article class="card price-card"><span class="badge">Active now</span><h3>Free</h3>
  <div class="price">Free<small> — no card required</small></div>
  <ul class="check-list"><li>Free CV templates</li><li>Full CV builder with live preview</li>
  <li>2 free AI trials — writing help &amp; cover letter</li><li>ATS checker &amp; job matcher</li>
  <li>Multiple CV versions</li><li>PDF download — no watermark (DOCX is Premium/Pro)</li></ul>
  <a class="btn btn-primary" href="#builder" style="width:100%">Create My CV — Free</a></article>
 <article class="card price-card featured"><span class="badge premium">★ Premium</span><h3>Premium</h3>
  <div class="price">$1–$2<small> templates · Pro $10 or 1,500 ብር</small></div>
  <p class="muted">Premium templates are $1 or 100 ብር and $2 or 200 ብር. Pay once via Telebirr, CBE or Binance USDT, send your screenshot in the on-site chat, and admin unlocks that price level — a $1 payment cannot download a $2 template. <strong>Pro ($10 or 1,500 ብር)</strong> is different: all templates, AI for CV and cover letter, AI help everywhere, and up to 5 real-name edits — for pro users.</p>
  <ul class="check-list"><li>Premium templates $1 or 100 ብር / $2 or 200 ብር</li><li>Pro: AI for CV &amp; cover letter</li><li>Pro: AI help everywhere</li><li>Pro: up to 5 real-name edits</li>
  <li>AI writing with Gemini</li><li>Premium PDF &amp; DOCX downloads</li><li>Advanced design controls</li>
  <li>Priority support</li></ul>
  <button class="btn btn-navy" style="width:100%" onclick="awOpenChat(false)">💬 Get Premium — Chat with Admin</button>
  </article></div>`}
function bindWaitlist(){const f=$("#waitlistForm");if(!f)return;
 f.addEventListener("submit",e=>{e.preventDefault();const email=$("#waitlistEmail").value.trim().toLowerCase();
  const list=store.get("aw_waitlist",[]);if(!list.includes(email))list.push(email);store.set("aw_waitlist",list);
  $("#waitlistMsg").textContent="You're on the Premium waitlist. We'll email you when it launches.";f.reset()})}

function homePage(){const sample=sampleCV();
 const featured=visibleTemplates().slice(0,4);
 return`
 <section class="hero"><div class="wrap hero-grid">
  <div><p class="eyebrow">AI-Powered CV Maker</p>
   <h1>Build a Professional CV. Open Doors to Your Future.</h1>
   <p class="lead">Create a standout, ATS-friendly CV in minutes with professionally designed templates and intelligent AI writing assistance. No design skills required.</p>
   <div class="hero-ctas"><a class="btn btn-primary" href="#builder">Create My CV</a><a class="btn btn-ghost" href="#templates">Explore Templates</a></div>
   <p class="trust">Your career journey starts with a better CV.</p>
   <p class="muted">Free to use · PDF download · No watermark</p></div>
  <div class="mockup"><div class="editor-chrome">
   <div class="editor-bar"><span class="dot" style="background:#f87171"></span><span class="dot" style="background:#fbbf24"></span><span class="dot" style="background:#34d399"></span>&nbsp; Applywork CV Editor</div>
   <div class="editor-body"><div class="editor-side"><div class="on">Personal</div><div>Summary</div><div>Experience</div><div>Education</div><div>Skills</div><div>Design</div></div>
   <div class="editor-main"><div style="width:min(330px,100%)">${renderCV(sample)}</div></div></div></div>
   <div class="mini-templates">${visibleTemplates().slice(1,4).map(t=>{const s=sampleCV();s.template=t.id;return`<button class="tpl-thumb" onclick="AW.useTemplate('${t.id}')" aria-label="Use ${esc(t.name)} template">${renderCV(s)}</button>`}).join("")}</div>
  </div></div></section>

 <section class="section"><div class="wrap center"><p class="eyebrow">How It Works</p>
  <h2>From blank page to job-ready in three steps</h2>
  <div class="grid grid-3" style="margin-top:36px;text-align:left">
   <article class="card hover"><div class="step-num">1</div><h3>Choose Your Template</h3><p class="muted">Select from professionally designed CV templates for every industry and career stage.</p></article>
   <article class="card hover"><div class="step-num">2</div><h3>Build Your CV</h3><p class="muted">Add your information and use AI to improve your wording, achievements and skills.</p></article>
   <article class="card hover"><div class="step-num">3</div><h3>Download and Apply</h3><p class="muted">Export your finished CV as a high-quality PDF or Word document and start applying.</p></article>
  </div></div></section>

 <section class="section soft"><div class="wrap">
  <div style="display:flex;justify-content:space-between;align-items:end;gap:16px;flex-wrap:wrap">
   <div><p class="eyebrow">CV Templates</p><h2>Templates that make a first impression</h2>
   <p class="lead">Live previews with real sample content — pick one and your information flows straight in.</p></div>
   <a class="btn btn-ghost" href="#templates">View All Templates</a></div>
  <div class="grid grid-4" style="margin-top:30px">${featured.map(templateCard).join("")}</div></div></section>

 <section class="section"><div class="wrap center"><p class="eyebrow">Why Applywork</p><h2>Everything you need to apply with confidence</h2>
  <div class="grid grid-4" style="margin-top:36px;text-align:left">
   ${[["✦","AI Writing Assistance","Generate summaries, strengthen bullets and fix grammar in one click."],
      ["▦","Professional Templates","Designed layouts for corporate, creative, academic and entry-level roles."],
      ["✓","ATS-Friendly Layouts","Clear structure and headings that applicant tracking systems can read."],
      ["✎","Easy CV Editor","Guided sections with helpful prompts — no design skills needed."],
      ["◉","Real-Time Preview","See every change instantly in a true A4 preview."],
      ["✉","Cover Letter Generator","Tailored, editable cover letters matched to each job."],
      ["⬇","PDF & DOCX Downloads","Free templates: print-ready PDF. Premium & Pro: editable Word file too, watermark-free."],
      ["🔒","Private by Default","Your documents stay on your device until cloud accounts launch."]]
     .map(([i,t,d])=>`<article class="card hover"><div class="icon-badge" aria-hidden="true">${i}</div><h3>${t}</h3><p class="muted">${d}</p></article>`).join("")}
  </div></div></section>

 <section class="section soft"><div class="wrap"><p class="eyebrow">CV Examples</p>
  <h2>Popular CV examples by profession</h2>
  <p class="lead">See what a strong CV looks like in your field, then build yours with the recommended template.</p>
  <div class="grid grid-4" style="margin-top:28px">
   ${EXAMPLES.slice(0,8).map(([slug,name])=>`<a class="card hover" href="/examples/${slug}.html"><h3>${name} CV</h3><p class="muted">Example, skills &amp; tips →</p></a>`).join("")}
  </div><p style="margin-top:18px"><a class="btn btn-ghost" href="#examples">Browse All Examples</a></p></div></section>

 <section class="section"><div class="wrap grid grid-2" style="align-items:center">
  <div><p class="eyebrow">Cover Letters</p><h2>A cover letter that sounds like you — at your best</h2>
   <p class="lead">Generate a tailored cover letter from your CV, the job title and the company, then edit every word before you send it.</p>
   <a class="btn btn-primary" href="#cover-letter">Write My Cover Letter</a></div>
  <div class="card"><h3>CV writing tips</h3><ul class="check-list">
   <li>Tailor your summary and skills to each job description.</li>
   <li>Start bullets with action verbs: led, built, improved, delivered.</li>
   <li>Quantify achievements with real numbers where you can.</li>
   <li>Keep it to one or two pages and proofread twice.</li>
   <li>Save a separate version for every role you apply to.</li></ul>
   <a href="#advice">Read our career advice →</a></div></div></section>

 <section class="section soft"><div class="wrap center"><p class="eyebrow">Pricing</p>
  <h2>Free to build. Premium when you're ready.</h2>
  <p class="lead">Build free and download free templates as PDF. Premium templates are $1 or 100 ብር and $2 or 200 ብር; Pro ($10 or 1,500 ብር) is a different level — one-time payment, no subscription.</p>
  <div style="margin-top:32px;text-align:left">${pricingCards()}</div></div></section>

 <section class="section"><div class="wrap" style="max-width:820px"><p class="eyebrow center">FAQ</p>
  <h2 class="center">Frequently asked questions</h2><div style="margin-top:28px">${faqHTML(FAQS)}</div>
  <div class="center" style="margin-top:36px"><a class="btn btn-primary" href="#builder" style="padding:15px 32px;font-size:1.05rem">Create My CV — It's Free</a></div>
 </div></section>`}

let tplFilter={cat:"All",q:"",level:"Any"};
function templatesPage(){const list=visibleTemplates().filter(t=>
  (tplFilter.cat==="All"||t.cat===tplFilter.cat)&&
  (tplFilter.level==="Any"||t.level===tplFilter.level||t.level==="Any")&&
  (t.name+" "+t.cat+" "+t.desc).toLowerCase().includes(tplFilter.q.toLowerCase()));
 return`<section class="section"><div class="wrap">
  <p class="eyebrow">CV Templates</p><h1 style="font-size:clamp(2rem,4vw,3rem)">Professional CV templates</h1>
  <p class="lead">Every preview below is a live render with sample content. Choose one, add your details, and switch templates later without losing anything.</p>
  <div class="filters" role="group" aria-label="Filter templates">
   ${CATS.map(c=>`<button class="chip ${tplFilter.cat===c?"active":""}" onclick="AW.setTplCat('${c}')">${c}</button>`).join("")}
  </div>
  <div class="filters">
   <input class="search" type="search" placeholder="Search templates…" value="${esc(tplFilter.q)}" oninput="AW.setTplQ(this.value)" aria-label="Search templates">
   <label for="tplLevel" style="margin:0">Experience level</label>
   <select id="tplLevel" onchange="AW.setTplLevel(this.value)">
    ${["Any","Entry-Level","Experienced","Senior"].map(l=>`<option ${tplFilter.level===l?"selected":""}>${l}</option>`).join("")}</select>
   <span class="muted">${list.length} template${list.length===1?"":"s"}</span>
  </div>
  ${list.length?`<div class="grid grid-3">${list.map(templateCard).join("")}</div>`:`<div class="card center"><h3>No templates match</h3><p class="muted">Try a different category or search.</p></div>`}
 </div></section>`}

function examplesPage(){return`<section class="section"><div class="wrap">
 <p class="eyebrow">CV Examples</p><h1 style="font-size:clamp(2rem,4vw,3rem)">CV examples for every profession</h1>
 <p class="lead">Each example includes a professional introduction, skills to highlight, experience bullets you can adapt, and a recommended template.</p>
 <div class="grid grid-3" style="margin-top:30px">
 ${EXAMPLES.map(([slug,name,tpl])=>{const s=sampleCV();s.template=tpl;s.personal.title=name;
   return`<article class="card tpl-card"><div class="tpl-preview">${renderCV(s)}</div>
   <div class="tpl-meta"><h3>${name} CV Example</h3><p class="muted">Skills, experience bullets and education guidance for ${name.toLowerCase()} roles.</p>
   <div class="tpl-actions"><a class="btn btn-ghost btn-sm" href="/examples/${slug}.html">View Example</a>
   <button class="btn btn-primary btn-sm" onclick="AW.useTemplate('${tpl}')">Create Your CV</button></div></div></article>`}).join("")}
 </div></div></section>`}

function advicePage(){return`<section class="section"><div class="wrap">
 <p class="eyebrow">Career Advice</p><h1 style="font-size:clamp(2rem,4vw,3rem)">Career advice &amp; CV guides</h1>
 <p class="lead">Practical, honest guidance from the Applywork team — no hype, just what helps you get hired.</p>
 <div class="grid grid-3" style="margin-top:30px">
 ${ADVICE.map(([slug,title,desc])=>`<a class="card hover" href="/advice/${slug}.html"><span class="badge blue">Guide</span><h3 style="margin-top:12px">${title}</h3><p class="muted">${desc}</p><span>Read guide →</span></a>`).join("")}
 </div></div></section>`}

function pricingPage(){return`<section class="section"><div class="wrap center">
 <p class="eyebrow">Pricing</p><h1 style="font-size:clamp(2rem,4vw,3rem)">Simple, honest pricing</h1>
 <p class="lead">Build free and download free templates as PDF. Premium templates are $1 or 100 ብር and $2 or 200 ብር; Pro ($10 or 1,500 ብር) adds all templates, unlimited AI for CV and cover letter, AI help everywhere and up to 5 real-name edits. Paid once via Telebirr, CBE or Binance USDT — no subscription, no recurring charges.</p>
 <div style="margin-top:36px;text-align:left">${pricingCards()}</div>
 <div style="max-width:820px;margin:52px auto 0;text-align:left"><h2 class="center">Pricing questions</h2>
 ${faqHTML([FAQS[0],
  ["How do I pay for Premium?","Choose a ★ Premium template and tap Download, or chat with admin using the 💬 button. Pay the price shown on that template ($1 or 100 ብር, or $2 or 200 ብር) via Telebirr, CBE or Binance USDT, send your screenshot or transaction ID in the chat, and admin unlocks that price level for your account. Templates priced above what you paid stay locked until you pay their price. Pro ($10 or 1,500 ብር) is separate: all templates, unlimited AI and up to 5 real-name edits."],
  ["What happens to my CVs if I buy Premium?","Your existing CVs remain yours and stay editable. Free features stay free; Premium unlocks templates up to the price you paid on the same account, and Pro ($10 or 1,500 ብር) unlocks everything plus unlimited AI."],
  ["Is Premium a subscription?","No. Each Premium price level is a one-time payment — there is no recurring charge and nothing to cancel."]])}
 </div></div></section>`}

/* ---------- CV builder ---------- */
let B=null,history=[],histIdx=-1,histTimer=null,builderView="edit";
function ensureCV(){let cv=currentCV();if(!cv){cv=blankCV();persistCV(cv)}B=cv;
 try{const ln=premiumName();if(ln&&B.personal.fullName!==ln){B.personal.fullName=ln;persistCV(B)}}catch(e){}history=[JSON.stringify(cv)];histIdx=0;return cv}
function pushHistory(){clearTimeout(histTimer);histTimer=setTimeout(()=>{const snap=JSON.stringify(B);
 if(history[histIdx]===snap)return;history=history.slice(0,histIdx+1);history.push(snap);if(history.length>60)history.shift();histIdx=history.length-1;updateUndoBtns()},500)}
function updateUndoBtns(){const u=$("#undoBtn"),r=$("#redoBtn");if(u)u.disabled=histIdx<=0;if(r)r.disabled=histIdx>=history.length-1}
function markSaved(){const el=$("#saveStatus");if(el)el.textContent="Saving…";
 persistCV(B);setTimeout(()=>{const e=$("#saveStatus");if(e)e.textContent="✓ Saved "+new Date().toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})},250);pushHistory()}
function refreshPreview(){const el=$("#cvPreview");if(el)el.innerHTML=renderCV(B,{fontSize:B.design.fontSize})}
function rerenderBuilder(){const y=window.scrollY;$("#app").innerHTML=builderPage();bindBuilder();window.scrollTo(0,y)}

function field(label,bind,value,attrs){return`<div class="field"><label>${label}</label><input data-bind="${bind}" value="${esc(value)}" ${attrs||""}></div>`}
function areaField(label,bind,value,rows,ph){return`<div class="field"><label>${label}</label><textarea data-bind="${bind}" rows="${rows||3}" placeholder="${esc(ph||"")}">${esc(value)}</textarea></div>`}
function aiBtns(target){return`<div class="ai-actions">
 <button class="btn btn-ai" onclick="AW.aiField('${target}','improve')">✦ Improve my description</button>
 <button class="btn btn-ai" onclick="AW.aiField('${target}','achievements')">Achievement bullets</button>
 <button class="btn btn-ai" onclick="AW.aiField('${target}','professional')">More professional</button>
 <button class="btn btn-ai" onclick="AW.aiField('${target}','measurable')">Add measurable impact</button>
 <button class="btn btn-ai" onclick="AW.aiField('${target}','grammar')">Fix grammar</button></div>`}
function tagInput(kind,label){const tags=B.skills[kind];
 return`<div class="field"><label>${label}</label><div class="tag-input" data-tags="${kind}">
 ${tags.map((t,i)=>`<span class="tag">${esc(t)}<button type="button" onclick="AW.removeTag('${kind}',${i})" aria-label="Remove ${esc(t)}">✕</button></span>`).join("")}
 <input placeholder="Type and press Enter" aria-label="Add ${label}" onkeydown="AW.tagKey(event,'${kind}')"></div></div>`}

function builderPage(){ensureCV();if(premiumUnlocked()&&premiumName()&&B.personal.fullName!==premiumName()){B.personal.fullName=premiumName();persistCV(B)}const p=B.personal,d=B.design;const cvs=loadCVs();
 const expHTML=B.experience.map((e,i)=>`<div class="entry">
  <div class="entry-head"><strong>Role ${i+1}</strong><button class="btn btn-danger btn-sm" onclick="AW.removeEntry('experience',${i})">Remove</button></div>
  <div class="row2">${field("Job title",`experience.${i}.title`,e.title)}${field("Company",`experience.${i}.company`,e.company)}</div>
  <div class="row3">${field("Location",`experience.${i}.location`,e.location)}
   <div class="field"><label>Start date</label><input type="month" data-bind="experience.${i}.start" value="${esc(e.start)}"></div>
   <div class="field"><label>End date</label><input type="month" data-bind="experience.${i}.end" value="${esc(e.end)}" ${e.current?"disabled":""}></div></div>
  <label class="check-row"><input type="checkbox" data-bind="experience.${i}.current" ${e.current?"checked":""}> I currently work here</label>
  ${areaField("Responsibilities (one per line)",`experience.${i}.responsibilities`,e.responsibilities,3,"Led a team of…")}
  ${areaField("Key achievements (one per line)",`experience.${i}.achievements`,e.achievements,2,"Improved … by [X]%")}
  ${aiBtns("experience."+i+".responsibilities")}</div>`).join("");
 const eduHTML=B.education.map((e,i)=>`<div class="entry">
  <div class="entry-head"><strong>Education ${i+1}</strong><button class="btn btn-danger btn-sm" onclick="AW.removeEntry('education',${i})">Remove</button></div>
  <div class="row2">${field("Institution",`education.${i}.institution`,e.institution)}${field("Degree / qualification",`education.${i}.degree`,e.degree)}</div>
  <div class="row2">${field("Field of study",`education.${i}.field`,e.field)}${field("Location",`education.${i}.location`,e.location)}</div>
  <div class="row2"><div class="field"><label>Start</label><input data-bind="education.${i}.start" value="${esc(e.start)}" placeholder="2020"></div>
  <div class="field"><label>Graduation</label><input data-bind="education.${i}.end" value="${esc(e.end)}" placeholder="2024"></div></div>
  ${areaField("Additional details",`education.${i}.details`,e.details,2,"Honours, relevant coursework…")}</div>`).join("");
 const extrasHTML=EXTRA_SECTIONS.map(([key,label])=>{
  const on=B.order.includes(key);const items=B.extras[key]||[];
  return`<div class="form-section"><h3>${label}</h3>
   <label class="check-row"><input type="checkbox" ${on?"checked":""} onchange="AW.toggleSection('${key}',this.checked)"> Show this section on my CV</label>
   ${on?items.map((it,i)=>`<div class="entry"><div class="entry-head"><strong>${label} ${i+1}</strong>
     <button class="btn btn-danger btn-sm" onclick="AW.removeExtra('${key}',${i})">Remove</button></div>
     ${field("Title",`extras.${key}.${i}.title`,it.title)}${areaField("Details",`extras.${key}.${i}.detail`,it.detail,2,"")}</div>`).join("")
     +`<button class="btn btn-ghost btn-sm" onclick="AW.addExtra('${key}')">+ Add ${label.replace(/s$/,"")}</button>`:""}
  </div>`}).join("");
 const suggestions=suggestedSkills(p.title).filter(s=>![...B.skills.technical,...B.skills.soft].includes(s));
 return`<div class="builder-shell">
 <div class="builder-toolbar"><div class="wrap">
  <label class="sr" for="cvSwitcher">My CVs</label>
  <select id="cvSwitcher" onchange="AW.switchCV(this.value)">${cvs.map(c=>`<option value="${c.id}" ${c.id===B.id?"selected":""}>${esc(c.name)}</option>`).join("")}</select>
  <label class="sr" for="tplSelect">Template</label>
  <select id="tplSelect" onchange="AW.changeTemplate(this.value)">${visibleTemplates().map(t=>`<option value="${t.id}" ${t.id===B.template?"selected":""}>${esc(t.name)} — ${tplPrice(t)>0?"★ $"+tplPrice(t)+" or "+priceBirr(tplPrice(t))+" ብር":"Free"}</option>`).join("")}</select>
  <button class="btn btn-ghost btn-sm" id="undoBtn" onclick="AW.undo()">↶ Undo</button>
  <button class="btn btn-ghost btn-sm" id="redoBtn" onclick="AW.redo()">↷ Redo</button>
  <span class="save-status" id="saveStatus">✓ Autosave on</span>
  <span style="flex:1"></span>
  <button class="btn btn-ghost btn-sm" onclick="AW.newCV()">+ New CV</button>
  <button class="btn btn-navy btn-sm" onclick="AW.downloadPDF()">⬇ Download PDF</button>
  <button class="btn btn-primary btn-sm" onclick="AW.downloadDOCX()">⬇ Download DOCX</button>
 </div></div>
 <div class="mobile-toggle"><button class="chip ${builderView==="edit"?"active":""}" onclick="AW.setBuilderView('edit')">✎ Edit</button>
 <button class="chip ${builderView==="preview"?"active":""}" onclick="AW.setBuilderView('preview')">◉ Preview</button></div>
 <div class="wrap builder-grid ${builderView==="preview"?"show-preview":"show-edit"}">
  <div class="builder-form" id="builderForm">
   <div class="form-section"><h3>Document</h3>
    <div class="field"><label>CV name (only you see this)</label><input data-bind="name" value="${esc(B.name)}"></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap">
     <button class="btn btn-ghost btn-sm" onclick="AW.loadSample()">Load sample CV</button>
     <button class="btn btn-ghost btn-sm" onclick="AW.duplicateCV()">Duplicate</button>
     <button class="btn btn-danger btn-sm" onclick="AW.clearCV()">Clear CV</button>
     <button class="btn btn-danger btn-sm" onclick="AW.deleteCV()">Delete CV</button></div>
    <p class="muted" style="font-size:.88rem">Changes save automatically in this browser${session()?" under your account":" as a guest — sign in to keep CVs under your name"}.</p></div>

   <div class="form-section"><h3>1 · Personal Information</h3>
    <div class="row2">${premiumUnlocked()&&premiumName()
   ?`<div class="field"><label>Full name 🔒</label><input value="${esc(premiumName())}" readonly title="Premium name — cannot be changed"><small class="muted">Premium ስም ተቆልፏል — መቀየር አይቻልም። ስም ተሳስቷል? <a href="#" onclick="AW.applyNameFix();return false">Admin correction code አስገባ</a></small></div>`
   :field("Full name","personal.fullName",p.fullName,'autocomplete="name"')}${field("Professional title","personal.title",p.title,'placeholder="e.g. Software Developer"')}</div>
    <div class="row2">${field("Email address","personal.email",p.email,'type="email"')}${field("Phone number","personal.phone",p.phone,'type="tel"')}</div>
    ${field("City & country","personal.location",p.location,'placeholder="Addis Ababa, Ethiopia"')}
    <div class="row2">${field("Website (optional)","personal.website",p.website)}${field("LinkedIn (optional)","personal.linkedin",p.linkedin)}</div>
    <div class="field"><label>Profile photo (optional)</label>
     ${p.photo?`<img src="${p.photo}" alt="Your profile" style="width:72px;height:72px;border-radius:50%;object-fit:cover;display:block;margin-bottom:8px">
      <button class="btn btn-danger btn-sm" onclick="AW.removePhoto()">Remove photo</button>`
     :`<input type="file" accept="image/*" onchange="AW.uploadPhoto(this)" aria-label="Upload profile photo">`}
    </div></div>

   <div class="form-section"><h3>2 · Professional Summary</h3>
    ${areaField("Summary","summary",B.summary,4,"2–4 lines: who you are, your strengths, what you're looking for.")}
    <button class="btn btn-ai" onclick="AW.aiSummary()">✦ Generate with AI</button></div>

   <div class="form-section"><h3>3 · Work Experience</h3>${expHTML||'<p class="muted">No roles yet — add your most recent job first.</p>'}
    <button class="btn btn-ghost btn-sm" onclick="AW.addExperience()">+ Add Experience</button></div>

   <div class="form-section"><h3>4 · Education</h3>${eduHTML||'<p class="muted">Add your highest qualification first.</p>'}
    <button class="btn btn-ghost btn-sm" onclick="AW.addEducation()">+ Add Education</button></div>

   <div class="form-section"><h3>5 · Skills</h3>
    ${tagInput("technical","Technical skills")}${tagInput("soft","Soft skills")}${tagInput("language","Language skills")}
    ${suggestions.length?`<p style="font-weight:700;margin-bottom:8px">✦ Suggested for ${esc(p.title||"your role")}:</p>
     <div style="display:flex;flex-wrap:wrap;gap:7px">${suggestions.map(s=>`<button class="chip" onclick="AW.addSkill('${esc(s)}')">+ ${esc(s)}</button>`).join("")}</div>`:""}
   </div>
   ${extrasHTML}

   <div class="form-section"><h3>Design & Layout</h3>
    <div class="field"><label>Accent colour</label><div class="swatches">
     ${["#142B4A","#2563EB","#14B8A6","#0f766e","#7c3aed","#be185d","#92400e","#0f172a"].map(c=>`<button class="swatch ${(d.accent||tplOf(B).accent)===c?"on":""}" style="background:${c}" onclick="AW.setDesign('accent','${c}')" aria-label="Accent ${c}"></button>`).join("")}
     <input type="color" value="${esc(d.accent||tplOf(B).accent)}" onchange="AW.setDesign('accent',this.value)" aria-label="Custom accent colour"></div></div>
    <div class="row2">
     <div class="field"><label>Font</label><select onchange="AW.setDesign('font',this.value)">
      ${["Inter","Manrope","Georgia"].map(f=>`<option ${((d.font||tplOf(B).font)===f)?"selected":""}>${f}</option>`).join("")}</select></div>
     <div class="field"><label>Layout</label><select onchange="AW.setDesign('layout',this.value)">
      ${[["","Template default"],["classic","Classic"],["sidebar","Sidebar"],["topbar","Top bar"],["centered","Centered"],["twocol","Two columns"]].map(([v,l])=>`<option value="${v}" ${((d.layout||"")===v)?"selected":""}>${l}</option>`).join("")}</select></div></div>
    <div class="row3">
     <div class="field"><label>Font size: ${d.fontSize}px</label><input type="range" min="11" max="16" step="0.5" value="${d.fontSize}" onchange="AW.setDesign('fontSize',parseFloat(this.value))"></div>
     <div class="field"><label>Spacing: ${d.spacing}</label><input type="range" min="1.25" max="1.8" step="0.05" value="${d.spacing}" onchange="AW.setDesign('spacing',parseFloat(this.value))"></div>
     <div class="field"><label>Margins: ${d.margin}%</label><input type="range" min="4" max="12" step="1" value="${d.margin}" onchange="AW.setDesign('margin',parseFloat(this.value))"></div></div>
    <label class="check-row"><input type="checkbox" ${d.showPhoto!==false?"checked":""} onchange="AW.setDesign('showPhoto',this.checked)"> Show profile photo</label>
    <div class="field" style="margin-top:16px"><label>Section order</label>
     <ul class="section-order">${B.order.map((k,i)=>`<li>${esc(SECTION_LABELS[k]||k)}<span>
      <button onclick="AW.moveSection(${i},-1)" ${i===0?"disabled":""} aria-label="Move ${esc(SECTION_LABELS[k]||k)} up">↑</button>
      <button onclick="AW.moveSection(${i},1)" ${i===B.order.length-1?"disabled":""} aria-label="Move ${esc(SECTION_LABELS[k]||k)} down">↓</button></span></li>`).join("")}</ul></div>
   </div>
  </div>
  <div class="preview-pane"><div class="preview-frame"><div id="cvPreview" style="width:100%;display:grid;place-items:start center">${renderCV(B,{fontSize:d.fontSize})}</div></div>
   <p class="muted center" style="margin-top:12px">Live A4 preview · Template: <strong>${esc(tplOf(B).name)}</strong>${tplOf(B).ats?" · ATS-Friendly":""}</p></div>
 </div></div>`}
function setPath(obj,path,value){const parts=path.split(".");let o=obj;
 for(let i=0;i<parts.length-1;i++)o=o[isNaN(parts[i])?parts[i]:+parts[i]];
 const last=parts[parts.length-1];o[isNaN(last)?last:+last]=value}
function getPath(obj,path){return path.split(".").reduce((o,k)=>o==null?o:o[isNaN(k)?k:+k],obj)}
function bindBuilder(){const form=$("#builderForm");if(!form)return;updateUndoBtns();
 form.addEventListener("input",e=>{const el=e.target,bind=el.dataset&&el.dataset.bind;if(!bind)return;
  setPath(B,bind,el.type==="checkbox"?el.checked:el.value);refreshPreview();markSaved();
  if(bind.endsWith(".current"))rerenderBuilder()})}

/* ---------- AI tools & cover letter ---------- */
let aiTab="generator";
function aiPage(){const tabs=[["generator","AI CV Generator"],["improver","AI CV Improver"],["ats","ATS Checker"],["matcher","Job Matcher"]];
 let body="";
 if(aiTab==="generator")body=`<div class="card"><h2>AI CV Generator</h2>
  <p class="muted">Tell us about the role you want — we'll draft an editable CV you can refine in the builder. It never invents qualifications. ${isPro()?'★ Pro: unlimited AI.':'Free: 2 AI trials, then Pro ($10 or 1,500 ብር) for unlimited.'}</p>
  <form id="genForm"><div class="row2">
   <div class="field"><label>Job title</label><input id="genTitle" required placeholder="e.g. Nurse"></div>
   <div class="field"><label>Experience level</label><select id="genLevel"><option>Entry-level</option><option>Experienced</option><option>Senior</option><option>Recent graduate</option></select></div></div>
   <div class="field"><label>Your skills (comma separated)</label><input id="genSkills" placeholder="Patient care, record keeping, communication"></div>
   <div class="field"><label>Education</label><input id="genEdu" placeholder="BSc Nursing"></div>
   <div class="field"><label>Career goals</label><textarea id="genGoals" rows="2" placeholder="To join a hospital team where I can…"></textarea></div>
   <button class="btn btn-primary" type="submit">✦ Generate My CV Draft</button></form></div>`;
 if(aiTab==="improver")body=`<div class="card"><h2>AI CV Improver</h2>
  <p class="muted">Paste CV text — a summary, responsibilities or achievements, one point per line. We strengthen verbs, fix grammar and sharpen wording. We never invent qualifications, experience or numbers.</p>
  <div class="field"><label>Your text</label><textarea id="impIn" rows="8" placeholder="responsible for sales team&#10;helped customers with problems"></textarea></div>
  <button class="btn btn-primary" onclick="AW.runImprove()">✦ Improve My Text</button>
  <div class="field" style="margin-top:18px"><label>Improved version</label><textarea id="impOut" rows="8" readonly placeholder="Your improved text will appear here."></textarea></div>
  <button class="btn btn-ghost btn-sm" onclick="AW.copyText('impOut')">Copy improved text</button></div>`;
 if(aiTab==="ats")body=`<div class="card"><h2>ATS CV Checker</h2>
  <p class="muted">Check structure, contact details, keywords, formatting and readability. This is guidance only — no tool can guarantee passing every employer's ATS.</p>
  <div class="field"><label>Paste your CV text</label><textarea id="atsIn" rows="9" placeholder="Paste your CV here…"></textarea></div>
  <div style="display:flex;gap:9px;flex-wrap:wrap"><button class="btn btn-primary" onclick="AW.runATS(false)">Check My CV</button>
  <button class="btn btn-ghost" onclick="AW.runATS(true)">Use My Current CV</button></div>
  <div id="atsOut" style="margin-top:22px"></div></div>`;
 if(aiTab==="matcher")body=`<div class="card"><h2>AI Job Description Matcher</h2>
  <p class="muted">Paste a job description and compare it with your CV to find matched and missing keywords.</p>
  <div class="field"><label>Job description</label><textarea id="matchJob" rows="7" placeholder="Paste the job advert here…"></textarea></div>
  <div class="field"><label>Your CV text</label><textarea id="matchCV" rows="7" placeholder="Paste your CV, or load your current one below."></textarea></div>
  <div style="display:flex;gap:9px;flex-wrap:wrap"><button class="btn btn-primary" onclick="AW.runMatch()">Match My CV</button>
  <button class="btn btn-ghost" onclick="AW.loadCVInto('matchCV')">Use My Current CV</button></div>
  <div id="matchOut" style="margin-top:22px"></div></div>`;
 return`<section class="section"><div class="wrap" style="max-width:900px">
  <p class="eyebrow">AI Career Tools</p><h1 style="font-size:clamp(2rem,4vw,3rem)">AI CV Builder &amp; Career Assistant</h1>
  <p class="lead">Generate a draft, improve your wording, check ATS readiness and match job descriptions. Normal users get 2 free AI trials; Pro ($10 or 1,500 ብር) is unlimited.</p>
  <div class="tabs" role="tablist">${tabs.map(([id,label])=>`<button class="chip ${aiTab===id?"active":""}" role="tab" aria-selected="${aiTab===id}" onclick="AW.setAiTab('${id}')">${label}</button>`).join("")}
  <a class="chip" href="#cover-letter" style="text-decoration:none;color:inherit">Cover Letter Generator</a></div>
  ${body}</div></section>`}
function bindAI(){const f=$("#genForm");if(!f)return;
 f.addEventListener("submit",async e=>{e.preventDefault();
  if(!aiGate())return;
  const btn=f.querySelector('button[type="submit"]');setLoading(btn,true);
  const o={title:$("#genTitle").value.trim(),level:$("#genLevel").value,skills:$("#genSkills").value,
   education:$("#genEdu").value.trim(),goals:$("#genGoals").value.trim()};
  const cv=localAI.draft(o);
  try{
   const txt=await aiAssist("cv-draft",
    `Create a complete editable CV draft as JSON only, no markdown. Keys: summary (3-4 lines), technicalSkills (array 8-12), softSkills (array 5), responsibilities (array 5 bullet lines for the role), achievements (array 3, use [X]% placeholders), educationDetails (1 line), languages (array). Role: ${o.level} ${o.title}. Known skills: ${o.skills}. Education: ${o.education}. Goals: ${o.goals}. Fill most sections helpfully from this little information, but never invent employers, dates, qualifications or real numbers.`,
    ()=>"");
   const j=JSON.parse(txt.replace(/```json|```/g,"").trim());
   if(j.summary)cv.summary=j.summary;
   if(j.technicalSkills?.length)cv.skills.technical=j.technicalSkills;
   if(j.softSkills?.length)cv.skills.soft=j.softSkills;
   if(j.languages?.length)cv.skills.languages=j.languages;
   if(j.responsibilities?.length)cv.experience[0].responsibilities=j.responsibilities.join("\n");
   if(j.achievements?.length)cv.experience[0].achievements=j.achievements.join("\n");
   if(j.educationDetails&&cv.education[0])cv.education[0].details=j.educationDetails;
  }catch(err){/* local draft already filled */}
  const s=session();if(s)cv.personal.fullName=premiumName()||s.name;
  persistCV(cv);B=cv;setLoading(btn,false);
  toast("Your AI draft is ready — most sections filled. Make it yours in the builder.");
  location.hash="#builder"})}

function coverLetterPage(){const cv=currentCV();const letters=loadLetters();
 return`<section class="section"><div class="wrap" style="max-width:900px">
  <p class="eyebrow">Cover Letter</p><h1 style="font-size:clamp(2rem,4vw,3rem)">Cover Letter Generator</h1>
  <p class="lead">Create a tailored, editable cover letter in seconds — then save, download or print it.</p>
  <div class="card"><form id="clForm"><div class="row2">
   <div class="field"><label>Your name</label><input id="clName" value="${esc(cv?cv.personal.fullName:"")}" required></div>
   <div class="field"><label>Job title you're applying for</label><input id="clTitle" value="${esc(cv?cv.personal.title:"")}" required></div></div>
   <div class="field"><label>Company name</label><input id="clCompany" required placeholder="e.g. Bright Retail Group"></div>
   <div class="field"><label>Job description (optional)</label><textarea id="clJob" rows="4" placeholder="Paste key requirements — we'll reflect your matching skills."></textarea></div>
   <label class="check-row"><input type="checkbox" id="clUseCV" ${cv?"checked":""}> Use my current CV (${esc(cv?cv.name:"none yet")})</label>
   <p style="margin-top:14px"><button class="btn btn-primary" type="submit">✦ Generate Cover Letter</button></p></form>
   <div class="field"><label>Your cover letter (editable)</label><textarea id="clOut" rows="14" placeholder="Your letter will appear here."></textarea></div>
   <div style="display:flex;gap:9px;flex-wrap:wrap">
    <button class="btn btn-navy btn-sm" onclick="AW.saveLetter()">Save to My Cover Letters</button>
    <button class="btn btn-ghost btn-sm" onclick="AW.downloadLetter()">⬇ Download .txt</button>
    <button class="btn btn-ghost btn-sm" onclick="AW.printLetter()">Print</button>
    <button class="btn btn-ghost btn-sm" onclick="AW.copyText('clOut')">Copy</button></div></div>
  ${letters.length?`<h2 style="margin-top:40px">My Cover Letters</h2>${letters.map(l=>`<div class="doc-row">
   <div><h3>${esc(l.title)}</h3><span class="muted">${new Date(l.updated).toLocaleDateString()}</span></div>
   <div class="doc-actions"><button class="btn btn-ghost btn-sm" onclick="AW.openLetter('${l.id}')">Open</button>
   <button class="btn btn-danger btn-sm" onclick="AW.deleteLetter('${l.id}')">Delete</button></div></div>`).join("")}`:""}
 </div></section>`}
function bindCoverLetter(){const f=$("#clForm");if(!f)return;
 f.addEventListener("submit",async e=>{e.preventDefault();
  if(!aiGate())return;const btn=f.querySelector('button[type="submit"]');setLoading(btn,true);
  const cv=currentCV(),useCV=$("#clUseCV").checked&&cv;
  const o={name:$("#clName").value.trim(),title:$("#clTitle").value.trim(),company:$("#clCompany").value.trim(),
   skills:useCV?[...cv.skills.technical,...cv.skills.soft]:[],summary:useCV?cv.summary:""};
  const job=$("#clJob").value.trim();
  $("#clOut").value=await aiAssist("cover-letter",
   `Write a professional cover letter from ${o.name} applying for ${o.title} at ${o.company}. Skills: ${o.skills.join(", ")}. Summary: ${o.summary}. Job description: ${job.slice(0,1500)}. Do not invent qualifications.`,
   ()=>localAI.coverLetter(o));
  setLoading(btn,false);toast("Cover letter generated — edit it to sound like you.")})}

/* ---------- dashboard, admin, static pages ---------- */
function dashboardPage(){const s=session();const cvs=loadCVs(),letters=loadLetters(),favList=TEMPLATES.filter(t=>favs().includes(t.id));
 const recent=[...cvs.map(c=>({name:c.name,when:c.updated,kind:"CV"})),...letters.map(l=>({name:l.title,when:l.updated,kind:"Cover letter"}))].sort((a,b)=>b.when-a.when).slice(0,5);
 return`<section class="section"><div class="wrap">
  <p class="eyebrow">Dashboard</p><h1 style="font-size:clamp(2rem,4vw,3rem)">Welcome${s?", "+esc(s.name.split(" ")[0]):""} 👋</h1>
  ${s?"":`<div class="notice info" style="margin-bottom:20px">You're browsing as a guest. <a href="#" onclick="AW.authModal('up');return false">Create a free account</a> to keep documents under your name in this browser.</div>`}
  <div class="notice" style="margin-bottom:24px">Privacy note: your documents currently stay in this browser on this device until cloud accounts launch. Download PDF/DOCX backups of important CVs.</div>
  <p><button class="btn btn-primary" onclick="AW.newCV()">+ Create New CV</button>
  <a class="btn btn-ghost" href="#cover-letter">New Cover Letter</a> <a class="btn btn-ghost" href="#templates">Browse Templates</a></p>
  <h2 style="margin-top:38px">My CVs (${cvs.length})</h2>
  ${cvs.length?cvs.map(c=>`<div class="doc-row"><div><h3>${esc(c.name)}</h3>
    <span class="muted">${esc(tplOf(c).name)} · Updated ${new Date(c.updated).toLocaleString()}</span></div>
    <div class="doc-actions"><button class="btn btn-primary btn-sm" onclick="AW.openCV('${c.id}')">Open in Builder</button>
    <button class="btn btn-ghost btn-sm" onclick="AW.renameCV('${c.id}')">Rename</button>
    <button class="btn btn-ghost btn-sm" onclick="AW.duplicateCVById('${c.id}')">Duplicate</button>
    <button class="btn btn-danger btn-sm" onclick="AW.deleteCVById('${c.id}')">Delete</button></div></div>`).join("")
   :`<div class="card"><p class="muted">No CVs yet.</p><button class="btn btn-primary" onclick="AW.newCV()">Create your first CV</button></div>`}
  <h2 style="margin-top:38px">My Cover Letters (${letters.length})</h2>
  ${letters.length?letters.map(l=>`<div class="doc-row"><div><h3>${esc(l.title)}</h3><span class="muted">${new Date(l.updated).toLocaleString()}</span></div>
    <div class="doc-actions"><a class="btn btn-ghost btn-sm" href="#cover-letter">Open</a>
    <button class="btn btn-danger btn-sm" onclick="AW.deleteLetter('${l.id}')">Delete</button></div></div>`).join("")
   :`<p class="muted">No cover letters yet. <a href="#cover-letter">Generate one</a>.</p>`}
  <div class="grid grid-2" style="margin-top:38px">
   <div class="card"><h3>Saved Templates</h3>${favList.length?favList.map(t=>`<div class="doc-row" style="margin-bottom:8px"><strong>${esc(t.name)}</strong>
     <button class="btn btn-primary btn-sm" onclick="AW.useTemplate('${t.id}')">Use</button></div>`).join(""):`<p class="muted">Tap ♡ Save on any template to keep it here.</p>`}</div>
   <div class="card"><h3>Recent Documents</h3>${recent.length?recent.map(r=>`<p><span class="badge gray">${r.kind}</span> ${esc(r.name)} <span class="muted">· ${new Date(r.when).toLocaleDateString()}</span></p>`).join(""):`<p class="muted">Nothing yet.</p>`}</div>
   <div class="card"><h3>Subscription</h3><p><span class="badge">Free plan — active</span></p>
    ${premiumUnlocked()?(paidTier()>=10?'<p class="muted">★ Pro is active: all templates, unlimited AI, up to 5 real-name edits.</p>':'<p class="muted">★ Premium is active on this account up to $'+paidTier()+' or '+priceBirr(paidTier())+' ብር templates.</p>'):'<p class="muted">Premium templates start at $1 or 100 ብር. <a href="#pricing">See Premium</a>.</p>'}</div>
   <div class="card"><h3>Account Settings</h3>
    ${s?`<div class="field"><label>Display name</label><input id="acctName" value="${esc(s.name)}"></div>
     <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-ghost btn-sm" onclick="AW.saveAccountName()">Save name</button>
     <button class="btn btn-ghost btn-sm" onclick="AW.signOut()">Sign out</button>
     <button class="btn btn-danger btn-sm" onclick="AW.deleteAccount()">Delete account &amp; my data</button></div>`
    :`<p class="muted">Sign in to manage your account.</p><button class="btn btn-primary btn-sm" onclick="AW.authModal('in')">Sign In</button>`}
   </div></div></div></section>`}

let adminUnlocked=false;
function adminPage(){
 const tab=(location.hash.replace("#admin","").replace("/","")||"dashboard");
 const hasPass=!!store.get("aw_admin_hash",null);
 if(!adminUnlocked)return`<section class="section"><div class="wrap" style="max-width:520px">
  <p class="eyebrow">Admin</p><h1 style="font-size:2.2rem">${hasPass?"Admin sign-in":"Set up admin"}</h1>
  <p class="muted">${hasPass?"Enter your admin passcode.":"First visit: choose an admin passcode for this browser. It is stored only as a hash."}</p>
  <form id="adminGate"><div class="field"><label>Admin passcode</label><input id="adminPass" type="password" required minlength="6" autocomplete="current-password"></div>
  <p class="form-msg" id="adminMsg" role="alert"></p>
  <button class="btn btn-primary" type="submit">${hasPass?"Unlock Admin":"Set Passcode & Open Admin"}</button></form></div></section>`;
 const users=store.get("aw_users",[]),wait=store.get("aw_waitlist",[]),news=store.get("aw_newsletter",[]),sup=store.get("aw_support",[]);
 const allCVs=Object.keys(localStorage).filter(k=>k.startsWith("aw_cvs_")).reduce((n,k)=>n+store.get(k,[]).length,0);
 const allLetters=Object.keys(localStorage).filter(k=>k.startsWith("aw_letters_")).reduce((n,k)=>n+store.get(k,[]).length,0);
 const hidden=hiddenTemplates();
 const menu=[["dashboard","🏠 Dashboard"],["announcement","📢 Announcement"],["messages","💬 Messages"],["templates","🎨 Templates"],["payment","💰 Price & Payment"],["unlock","🔑 Unlock Code"],["namefix","✏️ Name Fix"],["data","🗂 Data"]];
 const nav=`<nav class="admin-menu">${menu.map(([id,l])=>`<a class="chip ${tab===id?"on":""}" href="#admin/${id}">${l}</a>`).join("")}</nav>`;
 let body="";
 if(tab==="dashboard")body=`<div class="stat-grid">
   ${[["Local users",users.length],["CVs",allCVs],["Cover letters",allLetters],["Premium waitlist",wait.length],["Newsletter",news.length],["Support messages",sup.length],["Templates",TEMPLATES.length],["Premium templates",TEMPLATES.filter(isTplPremium).length]]
     .map(([l,n])=>`<div class="card stat"><b>${n}</b>${l}</div>`).join("")}</div>
   <div class="grid grid-2" style="margin-top:26px">
    <div class="card"><h3>💬 Messages</h3><p class="muted">የcustomer መልእክቶች በስማቸው።</p><a class="btn btn-primary btn-sm" href="#admin/messages">Open Messages</a></div>
    <div class="card"><h3>🎨 Templates</h3><p class="muted">Free / Premium እያየህ ቀይር።</p><a class="btn btn-primary btn-sm" href="#admin/templates">Open Templates</a></div>
    <div class="card"><h3>💰 Price & Payment</h3><p class="muted">${esc(payDetails().priceEtb)} ብር / ${esc(payDetails().priceUsdt)} USDT</p><a class="btn btn-primary btn-sm" href="#admin/payment">Open Payment</a></div>
    <div class="card"><h3>🔑 Unlock Code</h3><p class="muted">ክፍያ ለከፈለ customer code ፍጠር።</p><a class="btn btn-primary btn-sm" href="#admin/unlock">Generate Code</a></div>
   </div>`;
 else if(tab==="announcement")body=`<div class="card"><h3>📢 Announcement</h3>
   <p class="muted">በwebsite ላይኛው ላይ ለሁሉም customer የሚታይ ማስታወቂያ። ባዶ ከሆነ አይታይም።</p>
   <div class="field"><input id="annInput" value="${esc(store.get("aw_announcement",""))}" placeholder="e.g. 🎉 Premium discount this week!"></div>
   <button class="btn btn-primary" onclick="AW.saveAnnouncement()">Save announcement</button></div>`;
 else if(tab==="messages")body=`<div class="card"><h3>💬 Messages — Customer Chats</h3>
   <p class="muted">የcustomer መልእክቶች በስማቸው ይመጣሉ — ስሙን ነክተህ reply ስጥ።</p>
   <button class="btn btn-primary" onclick="awOpenChat(true)">💬 Open Customer Chats</button></div>
   <div class="card" style="margin-top:18px"><h3>Support messages (${sup.length})</h3>
   ${sup.length?sup.map(m=>`<p><strong>${esc(m.name)}</strong> (${esc(m.email)})<br>${esc(m.message)}</p>`).join("<hr>"):'<p class="muted">No messages yet.</p>'}</div>`;
 else if(tab==="templates")body=`<p class="muted">Template እያየህ ★ Premium / Free ቀይር። Checkbox = gallery ውስጥ ይታይ / ይደበቅ። ለውጡ ለሁሉም customer ይሠራል።</p>
   <div class="grid grid-3">${TEMPLATES.map(t=>{const s=sampleCV();s.template=t.id;return`<article class="card tpl-card">
    <div class="tpl-preview">${renderCV(s)}</div>
    <div class="tpl-meta"><h3>${esc(t.name)}</h3>
    ${tplPrice(t)>0?`<span class="badge premium">★ $${tplPrice(t)} or ${priceBirr(tplPrice(t))} ብር</span>`:'<span class="badge">Free</span>'}
    <span class="badge gray">${esc(t.cat)}</span>
    <div style="display:flex;gap:8px;align-items:center;margin-top:10px;flex-wrap:wrap">
     <select onchange="AW.setTemplatePrice('${t.id}',this.value)" aria-label="Price">
      ${[0,1,2,3,5,10].map(v=>`<option value="${v}" ${tplPrice(t)===v?"selected":""}>${v===0?"Free":"$"+v+" · "+priceBirr(v)+" ብር"}</option>`).join("")}
     </select>
     <label class="check-row"><input type="checkbox" ${hidden.includes(t.id)?"":"checked"} onchange="AW.toggleTemplateVisible('${t.id}',this.checked)"> Show</label>
    </div></div></article>`}).join("")}</div>`;
 else if(tab==="payment"){const d=payDetails();body=`<div class="card"><h3>💰 Price & Payment settings</h3>
   <p class="muted">Premium download ክፍያ። ለውጡ ለሁሉም customer ይሠራል።</p>
   <div class="row3">
    <div class="field"><label>Price (ብር)</label><input id="payEtb" value="${esc(d.priceEtb)}"></div>
    <div class="field"><label>Price (USDT)</label><input id="payUsdt" value="${esc(d.priceUsdt)}"></div>
    <div class="field"><label>USDT network</label><input id="payUsdtNet" value="${esc(d.usdtNetwork)}"></div></div>
   <div class="row2"><div class="field"><label>Telebirr number</label><input id="payTelebirr" value="${esc(d.telebirr)}"></div>
    <div class="field"><label>Telebirr name</label><input id="payTelebirrName" value="${esc(d.telebirrName)}"></div></div>
   <div class="row2"><div class="field"><label>CBE account</label><input id="payCbe" value="${esc(d.cbe)}"></div>
    <div class="field"><label>CBE name</label><input id="payCbeName" value="${esc(d.cbeName)}"></div></div>
   <div class="field"><label>Binance USDT address</label><input id="payUsdtAddr" value="${esc(d.usdt)}"></div>
   <div class="field"><label>Google Client ID</label><input id="googleClientId" value="${esc(store.get("aw_google_client_id","584342773910-7ocsqmah114q2krl7f01quaj7llcs42v.apps.googleusercontent.com"))}"></div>
   <button class="btn btn-primary" onclick="AW.savePayDetails()">Save payment settings</button></div>`}
 else if(tab==="unlock")body=`<div class="card"><h3>🔑 Generate customer unlock code</h3>
   <p class="muted">ክፍያውን ካረጋገጥክ በኋላ የcustomer email አስገብተህ code ፍጠርለት፣ በchat ላክለት። Customer ራሱ real full name አንድ ጊዜ ያስገባል።</p>
   <div class="field"><label>Customer email (their Applywork account)</label><input id="unlockEmail" type="email"></div>
   <div class="field"><label>Paid tier (የከፈለው)</label><select id="unlockTier">
    <option value="1">$1 · 100 ብር</option><option value="2">$2 · 200 ብር</option>
    <option value="3">$3 · 300 ብር</option><option value="5">$5 · 500 ብር</option>
    <option value="10" selected>$10 · 1,500 ብር (Pro — ሁሉም template + unlimited AI)</option></select></div>
   <p id="unlockOut" style="font-weight:800;font-size:1.2rem;margin:12px 0">—</p>
   <button class="btn btn-primary" onclick="AW.genUnlockCode()">Generate code</button></div>`;
 else if(tab==="namefix")body=`<div class="card"><h3>✏️ Fix customer real name (ስም ማስተካከያ)</h3>
   <p class="muted">Customer ስሙን ተሳስቶ ከጻፈ፣ ትክክለኛውን ስም አስገብተህ correction code ፍጠርለት።</p>
   <div class="row2"><div class="field"><label>Customer email</label><input id="fixEmail" type="email"></div>
   <div class="field"><label>Correct real full name</label><input id="fixName"></div></div>
   <p id="fixOut" style="font-weight:800;font-size:1.2rem;margin:12px 0">—</p>
   <button class="btn btn-primary" onclick="AW.genNameFix()">Generate correction code</button></div>`;
 else body=`<div class="card"><h3>🗂 Data</h3>
   <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-ghost btn-sm" onclick="AW.exportData()">Export all local data (JSON)</button>
   <button class="btn btn-danger btn-sm" onclick="AW.clearDemoData()">Clear demo data</button>
   <button class="btn btn-ghost btn-sm" onclick="AW.lockAdmin()">Lock admin</button></div></div>
   <div class="card" style="margin-top:18px"><h3>Local users (${users.length})</h3>
   ${users.length?`<table><tr><th>Name</th><th>Email</th></tr>${users.map(u=>`<tr><td>${esc(u.name)}</td><td>${esc(u.email)}</td></tr>`).join("")}</table>`:'<p class="muted">No local accounts yet.</p>'}</div>
   <div class="card" style="margin-top:18px"><h3>Newsletter (${news.length}) · Waitlist (${wait.length})</h3>
   <p>${[...news,...wait].map(esc).join("<br>")||"—"}</p></div>`;
 return`<section class="section"><div class="wrap">
  <p class="eyebrow">Admin</p><h1 style="font-size:2.4rem">Applywork Admin</h1>
  ${nav}${body}
 </div></section>`}
function bindAdmin(){const f=$("#adminGate");if(!f)return;
 f.addEventListener("submit",async e=>{e.preventDefault();const pass=$("#adminPass").value,hash=await sha256("admin:"+pass);
  const existing=store.get("aw_admin_hash",null);
  if(!existing){store.set("aw_admin_hash",hash);adminUnlocked=true;toast("Admin passcode set.");route()}
  else if(hash===existing){adminUnlocked=true;route()}
  else $("#adminMsg").textContent="Incorrect passcode."})}

function privacyPage(){return`<section class="section"><div class="wrap prose">
 <h1 style="font-size:2.4rem">Privacy Policy</h1><p class="muted">Applywork by KEDRE TECH · Last updated December 2026</p>
 <h2>What we collect</h2><p>Applywork currently runs in your browser. CVs, cover letters, account details, waitlist and newsletter emails you enter are stored in your browser's local storage on your device — they are not uploaded to a server. Passwords are stored only as SHA-256 hashes.</p>
 <h2>AI features</h2><p>Writing assistance works on your device by default. If the site operator enables a cloud AI provider, the text you submit for AI help is sent to that provider to generate a response. We instruct AI tools never to invent qualifications. Do not paste sensitive identifiers (such as national ID numbers) into AI tools.</p>
 <h2>Your control</h2><p>You can delete individual documents in the dashboard, delete your account and its data from Account Settings, or clear this site's storage in your browser at any time. Download PDF/DOCX backups before clearing.</p>
 <h2>Cookies &amp; local storage</h2><p>We use local storage to save your documents and preferences, and remember your cookie choice. We do not use advertising trackers.</p>
 <h2>When cloud accounts launch</h2><p>This policy will be updated before any document is stored on our servers, covering encryption in transit (HTTPS), access control so only you can open your documents, retention, and deletion.</p>
 <h2>Contact</h2><p>Questions about privacy: use the <a href="#support">support form</a> or contact KEDRE TECH via <a href="https://kedre.tech">kedre.tech</a>.</p>
</div></section>`}
function termsPage(){return`<section class="section"><div class="wrap prose">
 <h1 style="font-size:2.4rem">Terms &amp; Conditions</h1><p class="muted">Applywork by KEDRE TECH · Last updated December 2026</p>
 <h2>The service</h2><p>Applywork provides CV templates, a CV builder, cover letter tools and AI writing assistance. The Free plan is available at no charge. Premium templates are offered at one-time prices shown on each template ($1 or 100 ብር and $2 or 200 ብር) with no recurring charges; free templates download as PDF only, and DOCX download requires a Premium template or Pro. Pro ($10 or 1,500 ብር, one-time) is a separate level: all templates, unlimited AI for CV and cover letter, AI help everywhere and up to 5 real-name edits; normal users get 2 free AI trials. Paying a price unlocks templates at that price and below for one account and one real full name, which is confirmed once and then locked (Pro allows up to 5 real-name edits).</p>
 <h2>Your content</h2><p>Your CVs and letters belong to you. You are responsible for their accuracy — never claim qualifications, experience or achievements you do not have. AI suggestions are drafts for you to review and edit.</p>
 <h2>No guarantees</h2><p>We design templates to be ATS-friendly and provide checking tools, but we cannot guarantee any CV will pass a particular employer's system or result in an interview or job.</p>
 <h2>Acceptable use</h2><p>Do not use Applywork to create fraudulent documents, impersonate others, or abuse the service.</p>
 <h2>Availability</h2><p>Documents currently stored in your browser are your responsibility to back up. The service is provided “as is” while in launch phase.</p>
 <h2>Contact</h2><p>Questions: use the <a href="#support">support form</a>.</p>
</div></section>`}
function supportPage(){return`<section class="section"><div class="wrap" style="max-width:720px">
 <p class="eyebrow">Support</p><h1 style="font-size:2.4rem">Contact &amp; support</h1>
 <p class="lead">Tell us what's happening and we'll help. Messages are saved for the Applywork team; you can also reach KEDRE TECH via <a href="https://kedre.tech">kedre.tech</a>.</p>
 <div class="card"><form id="supportForm">
  <div class="row2"><div class="field"><label>Your name</label><input id="supName" required></div>
  <div class="field"><label>Email</label><input id="supEmail" type="email" required></div></div>
  <div class="field"><label>Message</label><textarea id="supMsg" rows="5" required></textarea></div>
  <button class="btn btn-primary" type="submit">Send Message</button>
  <p class="form-msg" id="supOut" role="status"></p></form></div></div></section>`}
function bindSupport(){const f=$("#supportForm");if(!f)return;
 f.addEventListener("submit",e=>{e.preventDefault();
  const list=store.get("aw_support",[]);list.unshift({name:$("#supName").value.trim(),email:$("#supEmail").value.trim(),message:$("#supMsg").value.trim(),when:Date.now()});
  store.set("aw_support",list);f.reset();
  $("#supOut").innerHTML='Thanks — your message is saved. For urgent help, contact KEDRE TECH via <a href="https://kedre.tech">kedre.tech</a>.'})}

/* ---------- actions (AW) ---------- */
const AW={
 closeModal,authModal,forgot,signOut,
 setTplCat(c){tplFilter.cat=c;route()},setTplLevel(l){tplFilter.level=l;route()},
 setTplQ(q){tplFilter.q=q;const pos=$(".filters .search");route();
  const el=$(".filters .search");if(el){el.focus();el.setSelectionRange(el.value.length,el.value.length)}},
 toggleFav(id,btn){let list=favs();const on=list.includes(id);
  list=on?list.filter(x=>x!==id):[...list,id];store.set("aw_favs_"+ownerKey(),list);
  toast(on?"Removed from saved templates.":"Template saved to your dashboard.");route()},
 previewTemplate(id){const t=TEMPLATES.find(x=>x.id===id);const s=sampleCV();s.template=id;
  openModal(`${modalHead(t.name)}<p>${t.ats?'<span class="badge">ATS-Friendly</span>':""} ${tplPrice(t)>0?`<span class="badge premium">★ $${tplPrice(t)} or ${priceBirr(tplPrice(t))} ብር</span> `:'<span class="badge">Free</span> '}<span class="badge blue">${esc(t.cat)}</span> <span class="badge gray">${esc(t.level)}</span></p>
  <p class="muted">${esc(t.desc)} Preview uses sample content — your details will flow in.</p>
  <div style="max-width:520px;margin:0 auto">${renderCV(s)}</div>
  <p style="text-align:center;margin-top:18px"><button class="btn btn-primary" onclick="AW.useTemplate('${id}')">Use This Template</button></p>`,true)},
 useTemplate(id){ensureCV();B.template=id;persistCV(B);closeModal();location.hash="#builder";if(currentRoute()==="builder")rerenderBuilder();
  toast("Template applied — your content is preserved.")},
 /* builder */
 setBuilderView(v){builderView=v;rerenderBuilder()},
 switchCV(id){const cv=loadCVs().find(c=>c.id===id);if(cv){B=cv;currentCVId=id;store.set("aw_current_"+ownerKey(),id);
  history=[JSON.stringify(cv)];histIdx=0;rerenderBuilder()}},
 newCV(templateId){const cv=blankCV(templateId);persistCV(cv);B=cv;history=[JSON.stringify(cv)];histIdx=0;
  if(location.hash!=="#builder")location.hash="#builder";else rerenderBuilder();toast("New CV created.")},
 openCV(id){currentCVId=id;store.set("aw_current_"+ownerKey(),id);B=loadCVs().find(c=>c.id===id);
  history=[JSON.stringify(B)];histIdx=0;location.hash="#builder";if(currentRoute()==="builder")rerenderBuilder()},
 renameCV(id){const list=loadCVs();const cv=list.find(c=>c.id===id);if(!cv)return;
  openModal(`${modalHead("Rename CV")}<form id="renameForm"><div class="field"><label>CV name</label>
   <input id="renameInput" value="${esc(cv.name)}" required></div>
   <button class="btn btn-primary" type="submit">Save Name</button></form>`);
  $("#renameForm").addEventListener("submit",e=>{e.preventDefault();cv.name=$("#renameInput").value.trim()||cv.name;
   cv.updated=Date.now();saveCVs(list);closeModal();route();toast("CV renamed.")})},
 duplicateCV(){AW.duplicateCVById(B.id)},
 duplicateCVById(id){const src=loadCVs().find(c=>c.id===id);if(!src)return;
  const copy=JSON.parse(JSON.stringify(src));copy.id=uid();copy.name=src.name+" (copy)";copy.updated=Date.now();
  const list=loadCVs();list.unshift(copy);saveCVs(list);toast("CV duplicated.");route()},
 deleteCV(){AW.deleteCVById(B.id)},
 deleteCVById(id){const cv=loadCVs().find(c=>c.id===id);if(!cv)return;
  openModal(`${modalHead("Delete this CV?")}<p>“${esc(cv.name)}” will be permanently deleted from this browser.</p>
   <div style="display:flex;gap:9px"><button class="btn btn-danger" id="confirmDelete">Delete CV</button>
   <button class="btn btn-ghost" onclick="AW.closeModal()">Keep it</button></div>`);
  $("#confirmDelete").addEventListener("click",()=>{saveCVs(loadCVs().filter(c=>c.id!==id));
   if(currentCVId===id){currentCVId=null;B=null}closeModal();toast("CV deleted.");route()})},
 clearCV(){openModal(`${modalHead("Clear this CV?")}<p>All content in “${esc(B.name)}” will be removed. The document and template stay.</p>
   <div style="display:flex;gap:9px"><button class="btn btn-danger" id="confirmClear">Clear CV</button>
   <button class="btn btn-ghost" onclick="AW.closeModal()">Cancel</button></div>`);
  $("#confirmClear").addEventListener("click",()=>{const fresh=blankCV(B.template);fresh.id=B.id;fresh.name=B.name;
   B=fresh;persistCV(B);closeModal();rerenderBuilder();toast("CV cleared.")})},
 loadSample(){const s=sampleCV();s.id=B.id;B=s;persistCV(B);rerenderBuilder();toast("Sample CV loaded — edit it to make it yours.")},
 changeTemplate(id){B.template=id;markSaved();rerenderBuilder();toast("Template changed — all your content is preserved.")},
 undo(){if(histIdx<=0)return;histIdx--;B=JSON.parse(history[histIdx]);persistCV(B);rerenderBuilder()},
 redo(){if(histIdx>=history.length-1)return;histIdx++;B=JSON.parse(history[histIdx]);persistCV(B);rerenderBuilder()},
 addExperience(){B.experience.push({id:uid(),title:"",company:"",location:"",start:"",end:"",current:false,responsibilities:"",achievements:""});markSaved();rerenderBuilder()},
 addEducation(){B.education.push({id:uid(),institution:"",degree:"",field:"",location:"",start:"",end:"",details:""});markSaved();rerenderBuilder()},
 removeEntry(kind,i){B[kind].splice(i,1);markSaved();rerenderBuilder()},
 toggleSection(key,on){if(on&&!B.order.includes(key))B.order.push(key);
  if(!on)B.order=B.order.filter(k=>k!==key);markSaved();rerenderBuilder()},
 addExtra(key){B.extras[key].push({id:uid(),title:"",detail:""});markSaved();rerenderBuilder()},
 removeExtra(key,i){B.extras[key].splice(i,1);markSaved();rerenderBuilder()},
 moveSection(i,dir){const j=i+dir;if(j<0||j>=B.order.length)return;
  [B.order[i],B.order[j]]=[B.order[j],B.order[i]];markSaved();rerenderBuilder()},
 setDesign(key,value){B.design[key]=value;markSaved();rerenderBuilder()},
 tagKey(e,kind){if(e.key!=="Enter"&&e.key!==",")return;e.preventDefault();
  const v=e.target.value.trim();if(!v)return;if(!B.skills[kind].includes(v))B.skills[kind].push(v);
  markSaved();rerenderBuilder();const input=$(`[data-tags="${kind}"] input`);if(input)input.focus()},
 removeTag(kind,i){B.skills[kind].splice(i,1);markSaved();rerenderBuilder()},
 addSkill(s){if(!B.skills.technical.includes(s))B.skills.technical.push(s);markSaved();rerenderBuilder()},
 uploadPhoto(input){const file=input.files&&input.files[0];if(!file)return;
  if(!file.type.startsWith("image/")){toast("Please choose an image file.");return}
  const url=URL.createObjectURL(file);const img=new Image();
  img.onload=()=>{URL.revokeObjectURL(url);
   const max=600,scale=Math.min(1,max/Math.max(img.width,img.height));
   const canvas=document.createElement("canvas");
   canvas.width=Math.max(1,Math.round(img.width*scale));canvas.height=Math.max(1,Math.round(img.height*scale));
   canvas.getContext("2d").drawImage(img,0,0,canvas.width,canvas.height);
   B.personal.photo=canvas.toDataURL("image/jpeg",0.85);
   if(B.design)B.design.showPhoto=true;
   markSaved();rerenderBuilder();toast("Photo added — see it in Preview.")};
  img.onerror=()=>{URL.revokeObjectURL(url);toast("That image could not be read — try another photo.")};
  img.src=url},
 removePhoto(){B.personal.photo="";markSaved();rerenderBuilder()},
 async aiSummary(){if(!aiGate())return;toast("Writing your summary…");
  B.summary=await aiAssist("summary",
   `Write a 3-4 line professional CV summary. Title: ${B.personal.title}. Skills: ${[...B.skills.technical,...B.skills.soft].join(", ")}. Experience: ${B.experience.map(e=>e.title+" at "+e.company).join("; ")}. Do not invent qualifications or numbers.`,
   ()=>localAI.summary(B));
  markSaved();rerenderBuilder();toast("Summary generated — edit it to sound like you.")},
 async aiField(path,action){if(!aiGate())return;const text=getPath(B,path);
  if(!text||!text.trim()){toast("Write something first, then let AI improve it.");return}
  toast("Improving…");
  const prompts={improve:"Rewrite these CV bullet points more strongly with action verbs, one per line",
   achievements:"Turn these into achievement-focused CV bullets. Use [X]% placeholders instead of inventing numbers",
   professional:"Rewrite this CV text in a polished professional tone, one point per line",
   measurable:"Rewrite these CV bullets adding measurable impact placeholders like [X]% — never invent real numbers",
   grammar:"Fix grammar and punctuation in this CV text, one point per line"};
  const out=await aiAssist(action,`${prompts[action]}:\n${text}`,()=>localAI[action](text));
  setPath(B,path,out);markSaved();rerenderBuilder();toast("Done — review the result before applying.")},
 googleSignIn(){const cid=store.get("aw_google_client_id","584342773910-7ocsqmah114q2krl7f01quaj7llcs42v.apps.googleusercontent.com");
  if(!cid){toast("Google sign-in setup: admin must add the Google Client ID in Admin → Payment & Google settings.");return}
  const start=()=>{google.accounts.id.initialize({client_id:cid,callback:resp=>{
    try{const payload=JSON.parse(atob(resp.credential.split(".")[1].replace(/-/g,"+").replace(/_/g,"/")));
     const email=(payload.email||"").toLowerCase(),name=payload.name||email;
     if(!email)throw 0;
     const users=store.get("aw_users",[]);
     if(!users.some(u=>u.email===email)){users.push({name,email,hash:"google",created:Date.now()});store.set("aw_users",users)}
     store.set("aw_session",{name,email});closeModal();updateAuthBtn();toast("Welcome, "+name.split(" ")[0]+"!");route();
    }catch(e){toast("Google sign-in failed — try email sign-in.")}}});
   const el=$("#googleBtn");if(el)google.accounts.id.renderButton(el,{theme:"outline",size:"large",width:300});
   google.accounts.id.prompt()};
  if(window.google&&google.accounts)start();
  else{const sc=document.createElement("script");sc.src="https://accounts.google.com/gsi/client";sc.onload=start;
   sc.onerror=()=>toast("Google sign-in could not load — check connection.");document.head.appendChild(sc)}},
 openChat(){awOpenChat(false)},
 openAdminChat(id){awListenChat(id)},
 sendChat(){awSendChat()},
 copyAccount(txt,btn){const done=()=>{toast('Copied \u2713 '+txt);
   if(btn&&btn.tagName==='BUTTON'){const o=btn.textContent;btn.textContent='Copied \u2713';setTimeout(()=>btn.textContent=o,1800)}};
  const ta=document.createElement('textarea');ta.value=txt;ta.setAttribute('readonly','');
  ta.style.position='fixed';ta.style.top='0';ta.style.left='0';ta.style.opacity='0';
  document.body.appendChild(ta);ta.focus();ta.select();ta.setSelectionRange(0,txt.length);
  let ok=false;try{ok=document.execCommand('copy')}catch(e){}
  document.body.removeChild(ta);
  if(ok){done();return}
  if(navigator.clipboard)navigator.clipboard.writeText(txt).then(done).catch(()=>toast(txt));
  else toast(txt)},
 savePremiumName(){const s=session();if(!s||!premiumUnlocked()||premiumName())return;
  const name=($("#lockName")?.value||"").trim().replace(/\s+/g," ");
  if(name.split(" ").length<2){$("#lockMsg").textContent="እውነተኛ ሙሉ ስምዎን ያስገቡ (ስም + የአባት ስም)።";return}
  if(!confirm("ስምዎ: "+name+"\n\nበደንብ አረጋግጠዋል? ይህ ስም አንድ ጊዜ ብቻ ይቀመጣል፣ በኋላ መቀየር አይቻልም።"))return;
  store.set("aw_premium_name_"+s.email,name);
  ensureCV();B.personal.fullName=name;persistCV(B);
  closeModal();toast("ስምዎ ተቀምጧል 🔒 አሁን download ማድረግ ይችላሉ።");rerenderBuilder()},
 async redeemUnlock(){const s=session();if(!s)return;
  const name=($("#unlockName")?.value||"").trim().replace(/\s+/g," ");
  if(name.split(" ").length<2){$("#unlockMsg").textContent="እውነተኛ ሙሉ ስምዎን ያስገቡ (ስም + የአባት ስም)።";return}
  if(!confirm("ስምዎ: "+name+"\n\nበደንብ አረጋግጠዋል? ይህ ስም አንድ ጊዜ ብቻ ይቀመጣል፣ በኋላ መቀየር አይቻልም።"))return;
  const code=($("#unlockCode").value||"").trim().toUpperCase();
  let tier=0;for(const tr of [1,2,3,5,10]){if(code===await unlockCodeFor(s.email,tr)){tier=tr;break}}
  if(tier){store.set("aw_premium_"+s.email,true);
   store.set("aw_paid_tier_"+s.email,Math.max(paidTier(),tier));store.set("aw_premium_name_"+s.email,name);
   ensureCV();B.personal.fullName=name;persistCV(B);
   closeModal();toast("Premium unlocked ለ"+name+"! አሁን download ማድረግ ይችላሉ።");rerenderBuilder()}
  else{$("#unlockMsg").textContent="Codeው ትክክል አይደለም። ክፍያዎ ከተረጋገጠ በኋላ admin የሚሰጥዎትን code ያስገቡ።"}},
 savePayDetails(){store.set("aw_paydetails",{priceEtb:$("#payEtb").value,priceUsdt:$("#payUsdt").value,
  telebirr:$("#payTelebirr").value,telebirrName:$("#payTelebirrName").value,cbe:$("#payCbe").value,cbeName:$("#payCbeName").value,
  usdt:$("#payUsdtAddr").value,usdtNetwork:$("#payUsdtNet").value});
  store.set("aw_google_client_id",$("#googleClientId").value.trim());
  if(window.awSaveSettings)awSaveSettings({payDetails:store.get("aw_paydetails",{})});
  toast("Payment details saved for all customers.")},
 saveAnnouncement(){const v=$("#annInput").value.trim();store.set("aw_announcement",v);
  if(window.awSaveSettings)awSaveSettings({announcement:v});awShowAnnouncement();
  toast(v?"Announcement live for all customers.":"Announcement removed.")},
 async genNameFix(){const email=($("#fixEmail").value||"").trim(),name=($("#fixName").value||"").trim();
  if(!email||name.split(" ").length<2){$("#fixOut").textContent="Email እና ትክክለኛ ሙሉ ስም አስገባ።";return}
  $("#fixOut").textContent=await nameFixCodeFor(email,name)},
 async applyNameFix(){const s=session();if(!s)return;
  if(paidTier()>=10){const used=+store.get("aw_name_edits_"+s.email,0);
   if(used<5){const name=prompt("Pro: አዲስ ትክክለኛ ሙሉ ስም ያስገቡ ("+(5-used)+" edit ቀርቷል):");
    if(name&&name.trim().split(" ").length>=2){store.set("aw_name_edits_"+s.email,used+1);
     store.set("aw_premium_name_"+s.email,name.trim().replace(/\s+/g," "));
     ensureCV();B.personal.fullName=name.trim();persistCV(B);
     toast("ስም ተቀይሯል። "+(4-used)+" edit ቀርቷል።");rerenderBuilder();return}
    if(name)return}}
  const name=prompt("ትክክለኛ ሙሉ ስምዎን ያስገቡ (admin የሰጠዎት):");if(!name)return;
  const code=prompt("Admin correction code ያስገቡ (FIX-XXXX-XXXX-XXXX):");if(!code)return;
  const expected=await nameFixCodeFor(s.email,name);
  if(code.trim().toUpperCase()===expected){store.set("aw_premium_name_"+s.email,name.trim().replace(/\s+/g," "));
   ensureCV();B.personal.fullName=name.trim();persistCV(B);toast("ስምዎ ተስተካክሏል: "+name);rerenderBuilder()}
  else toast("Codeው ትክክል አይደለም — adminን በchat ይጠይቁ።")},
 async genUnlockCode(){const email=($("#unlockEmail").value||"").trim();
  if(!email){toast("Customer email ያስገቡ።");return}
  $("#unlockOut").textContent=await unlockCodeFor(email,$("#unlockTier")?.value||10)},
 downloadPDF(){if(!premiumGate())return;ensureCV();$("#printArea").innerHTML=renderCV(B,{fontSize:B.design.fontSize});
  toast("Choose “Save as PDF” in the print dialog for a print-ready A4 file.");setTimeout(()=>window.print(),350)},
 downloadDOCX(){ensureCV();
  if(tplPrice(tplOf(B))===0&&paidTier()===0){
   openModal(`${modalHead("DOCX download")}
   <p>Free template <strong>PDF ብቻ</strong> download ይደረጋል። DOCX (Word) ለማውረድ Premium template ($1 or 100 ብር ጀምሮ) ወይም Pro ($10 or 1,500 ብር) ይግዙ።</p>
   <div style="display:flex;gap:9px;flex-wrap:wrap">
    <button class="btn btn-primary" onclick="AW.closeModal();AW.downloadPDF()">⬇ Download PDF</button>
    <a class="btn btn-ghost" href="#templates" onclick="AW.closeModal()">Premium templates እይ</a></div>`,true);return}
  if(!premiumGate())return;ensureCV();const blob=buildDocx(B);const a=document.createElement("a");
  a.href=URL.createObjectURL(blob);a.download=(B.personal.fullName||B.name||"Applywork-CV").replace(/[^\w -]+/g,"").trim().replace(/\s+/g,"-")+"-CV.docx";
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);toast("Word document downloaded.")},
 /* AI tools */
 setAiTab(tab){aiTab=tab;route()},
 async runImprove(){const text=$("#impIn").value;if(!text.trim()){toast("Paste some CV text first.");return}
  if(!aiGate())return;const btn=event?.target;setLoading(btn,true,"Improving…");
  $("#impOut").value=await aiAssist("improve",
   `Improve this CV text: stronger action verbs, grammar fixes, professional tone, one point per line. Never invent qualifications or numbers:\n${text.slice(0,4000)}`,
   ()=>localAI.improve(text));setLoading(btn,false);toast("Improved — copy it into your CV.")},
 loadCVInto(id){const cv=currentCV();if(!cv){toast("No CV yet — create one in the builder.");return}
  $("#"+id).value=cvPlainText(cv);toast("Loaded “"+cv.name+"”.")},
 runATS(useCurrent){let text=$("#atsIn").value;
  if(useCurrent){const cv=currentCV();if(!cv){toast("No CV yet — create one in the builder.");return}
   text=cvPlainText(cv);$("#atsIn").value=text}
  if(!text.trim()){toast("Paste your CV text first.");return}
  const r=atsCheck(text);
  $("#atsOut").innerHTML=`<div class="grid grid-2" style="align-items:start">
   <div class="center"><div class="score-ring" style="background:conic-gradient(var(--teal) ${r.score*3.6}deg,#e2e8f0 0)">
    <div style="background:#fff;width:104px;height:104px;border-radius:50%;display:grid;place-items:center"><div>${r.score}<small>/ 100 ATS score</small></div></div></div>
    <p class="muted">${r.words} words · Guidance only — no CV can be guaranteed to pass every ATS.</p></div>
   <div>${r.parts.map(p=>`<div class="score-row"><span>${esc(p.label)}</span>
     <span class="meter"><i style="width:${p.max?Math.round(p.score/p.max*100):0}%"></i></span><span>${p.score}/${p.max}</span></div>`).join("")}
    ${r.tips.length?`<h3 style="margin-top:16px">Improve these</h3><ul>${r.tips.map(t=>`<li>${esc(t)}</li>`).join("")}</ul>`
     :`<p class="notice info" style="margin-top:16px">Strong structure. Tailor keywords to each job description for the best match.</p>`}
   </div></div>`},
 runMatch(){const job=$("#matchJob").value,cvText=$("#matchCV").value;
  if(!job.trim()||!cvText.trim()){toast("Paste both the job description and your CV.");return}
  const keys=keywordSet(job).slice(0,40),low=cvText.toLowerCase();
  const matched=keys.filter(k=>low.includes(k)),missing=keys.filter(k=>!low.includes(k));
  const pct=keys.length?Math.round(matched.length/keys.length*100):0;
  $("#matchOut").innerHTML=`<div class="center"><div class="score-ring" style="background:conic-gradient(var(--blue) ${pct*3.6}deg,#e2e8f0 0)">
   <div style="background:#fff;width:104px;height:104px;border-radius:50%;display:grid;place-items:center"><div>${pct}%<small>keyword alignment</small></div></div></div></div>
   <h3>Matched keywords (${matched.length})</h3><div class="kw-cloud">${matched.map(k=>`<span class="kw">${esc(k)}</span>`).join("")||'<span class="muted">None yet.</span>'}</div>
   <h3 style="margin-top:18px">Missing keywords (${missing.length})</h3><div class="kw-cloud">${missing.map(k=>`<span class="kw miss">${esc(k)}</span>`).join("")||'<span class="muted">Excellent coverage.</span>'}</div>
   <p class="muted" style="margin-top:16px">Add missing keywords only where they honestly describe your skills and experience — in your summary, skills list and achievement bullets.</p>`},
 copyText(id){const el=$("#"+id);if(!el||!el.value){toast("Nothing to copy yet.");return}
  navigator.clipboard&&navigator.clipboard.writeText(el.value).then(()=>toast("Copied to clipboard."),()=>{el.select();document.execCommand("copy");toast("Copied.")})},
 /* letters */
 saveLetter(){const text=$("#clOut").value;if(!text.trim()){toast("Generate a letter first.");return}
  const title=($("#clTitle").value.trim()||"Cover Letter")+" — "+($("#clCompany").value.trim()||"Company");
  const letters=loadLetters();letters.unshift({id:uid(),title,text,updated:Date.now()});saveLetters(letters);
  toast("Saved to My Cover Letters.");route()},
 openLetter(id){const l=loadLetters().find(x=>x.id===id);if(l){$("#clOut").value=l.text;window.scrollTo(0,0);toast("Opened “"+l.title+"”.")}},
 deleteLetter(id){saveLetters(loadLetters().filter(l=>l.id!==id));toast("Cover letter deleted.");route()},
 downloadLetter(){const text=$("#clOut").value;if(!text.trim()){toast("Generate a letter first.");return}
  download("cover-letter.txt",text)},
 printLetter(){const text=$("#clOut").value;if(!text.trim()){toast("Generate a letter first.");return}
  $("#printArea").innerHTML=`<div style="font-family:Georgia,serif;font-size:12pt;line-height:1.7;padding:20mm;white-space:pre-wrap">${esc(text)}</div>`;
  setTimeout(()=>window.print(),200)},
 /* account & admin */
 saveAccountName(){const s=session();if(!s)return;const name=$("#acctName").value.trim();if(!name)return;
  const users=store.get("aw_users",[]);const u=users.find(x=>x.email===s.email);if(u)u.name=name;
  store.set("aw_users",users);store.set("aw_session",{name,email:s.email});updateAuthBtn();toast("Name saved.");route()},
 deleteAccount(){const s=session();if(!s)return;
  openModal(`${modalHead("Delete account & data?")}<p>This permanently deletes your local account, CVs, cover letters and saved templates in this browser.</p>
   <div style="display:flex;gap:9px"><button class="btn btn-danger" id="confirmDelAcct">Delete Everything</button>
   <button class="btn btn-ghost" onclick="AW.closeModal()">Cancel</button></div>`);
  $("#confirmDelAcct").addEventListener("click",()=>{
   store.set("aw_users",store.get("aw_users",[]).filter(u=>u.email!==s.email));
   ["aw_cvs_","aw_letters_","aw_favs_","aw_current_"].forEach(p=>store.del(p+s.email));
   store.del("aw_session");B=null;currentCVId=null;closeModal();updateAuthBtn();toast("Account and data deleted.");location.hash="#home";route()})},
 setTemplatePrice(id,v){const o=store.get("aw_tpl_price",{});o[id]=+v;store.set("aw_tpl_price",o);
  const po=tplPremiumOverrides();po[id]=+v>0;store.set("aw_tpl_premium",po);
  if(window.awSaveSettings)awSaveSettings({tplPrice:o,tplPremium:po});
  toast("Template price: "+(+v===0?"Free":"$"+v));route()},
 toggleTemplatePremium(id){const o=tplPremiumOverrides();const t=TEMPLATES.find(x=>x.id===id);
  o[id]=!isTplPremium(t);store.set("aw_tpl_premium",o);if(window.awSaveTplSettings)awSaveTplSettings(o);
  toast(t.name+(o[id]?" → ★ Premium":" → Free"));route()},
 toggleTemplateVisible(id,visible){let hidden=hiddenTemplates();
  hidden=visible?hidden.filter(x=>x!==id):[...new Set([...hidden,id])];
  store.set("aw_tpl_hidden",hidden);if(window.awSaveSettings)awSaveSettings({tplHidden:hidden});
  toast(visible?"Template shown in gallery.":"Template hidden from gallery.")},
 savePricing(){const monthly=$("#prMonthly").value,annual=$("#prAnnual").value,currency=$("#prCur").value||"$";
  if(!monthly){toast("Enter a monthly price, or clear pricing to keep prices hidden.");return}
  store.set("aw_pricing",{monthly,annual,currency});toast("Pricing saved — it now shows on the Pricing page.")},
 clearPricing(){store.del("aw_pricing");toast("Legacy prices cleared.");route()},
 exportData(){const data={};Object.keys(localStorage).filter(k=>k.startsWith("aw_")&&!k.includes("hash"))
   .forEach(k=>{try{data[k]=JSON.parse(localStorage.getItem(k))}catch(e){}});
  download("applywork-local-data.json",JSON.stringify(data,null,2),"application/json");toast("Local data exported.")},
 clearDemoData(){openModal(`${modalHead("Clear demo data?")}<p>Waitlist, newsletter and support lists in this browser will be cleared. User CVs are kept.</p>
   <div style="display:flex;gap:9px"><button class="btn btn-danger" id="confirmClearDemo">Clear Lists</button>
   <button class="btn btn-ghost" onclick="AW.closeModal()">Cancel</button></div>`);
  $("#confirmClearDemo").addEventListener("click",()=>{["aw_waitlist","aw_newsletter","aw_support"].forEach(k=>store.del(k));
   closeModal();toast("Demo lists cleared.");route()})},
 lockAdmin(){adminUnlocked=false;route()}
};
window.AW=AW;

/* ---------- router & init ---------- */
const ROUTES={home:homePage,templates:templatesPage,examples:examplesPage,"cover-letter":coverLetterPage,
 ai:aiPage,advice:advicePage,pricing:pricingPage,builder:builderPage,dashboard:dashboardPage,
 admin:adminPage,privacy:privacyPage,terms:termsPage,support:supportPage};
const TITLES={home:"Applywork — Free CV Maker & AI Resume Builder",templates:"CV Templates — Applywork",
 examples:"CV Examples by Profession — Applywork","cover-letter":"Cover Letter Generator — Applywork",
 ai:"AI CV Builder & Career Tools — Applywork",advice:"Career Advice & CV Guides — Applywork",
 pricing:"Pricing — Applywork",builder:"CV Builder — Applywork",dashboard:"My Dashboard — Applywork",
 admin:"Admin — Applywork",privacy:"Privacy Policy — Applywork",terms:"Terms & Conditions — Applywork",
 support:"Contact & Support — Applywork"};
function currentRoute(){let h=(location.hash||"#home").replace("#","").split("?")[0];if(h==="build")h="builder";if(h.startsWith("admin"))h="admin";return ROUTES[h]?h:"home"}
function route(){const r=currentRoute();
 $("#app").innerHTML=ROUTES[r]();document.title=TITLES[r];
 $$(".main-nav a").forEach(a=>a.classList.toggle("active",a.dataset.route===r));
 $("#mainNav").classList.remove("open");$("#navToggle").setAttribute("aria-expanded","false");
 if(r==="builder")bindBuilder();if(r==="ai")bindAI();if(r==="cover-letter")bindCoverLetter();
 if(r==="admin")bindAdmin();if(r==="support")bindSupport();
 bindWaitlist();window.scrollTo(0,0)}
window.addEventListener("hashchange",route);
document.addEventListener("DOMContentLoaded",()=>{
 $("#year").textContent=new Date().getFullYear();updateAuthBtn();
 $("#authBtn").addEventListener("click",()=>authModal("in"));
 $("#navToggle").addEventListener("click",()=>{const nav=$("#mainNav"),open=nav.classList.toggle("open");
  $("#navToggle").setAttribute("aria-expanded",String(open))});
 $("#newsletterForm").addEventListener("submit",e=>{e.preventDefault();
  const email=$("#newsletterEmail").value.trim().toLowerCase();
  const list=store.get("aw_newsletter",[]);if(!list.includes(email))list.push(email);
  store.set("aw_newsletter",list);e.target.reset();
  $("#newsletterMsg").textContent="Subscribed — career tips coming your way."});
 const cookieBar=$("#cookieBar");
 if(!store.get("aw_cookie",null))cookieBar.hidden=false;
 const cookieChoice=v=>{store.set("aw_cookie",v);cookieBar.hidden=true;cookieBar.style.display="none"};
 $("#cookieAccept").addEventListener("click",()=>cookieChoice("accepted"));
 $("#cookieDecline").addEventListener("click",()=>cookieChoice("declined"));
 route()});
