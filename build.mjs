import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const out = path.join(root, 'dist');
const source = path.join(root, 'editions');
const DOMAIN = 'https://read.chchweekly.co.nz';
const MAIN = 'https://www.chchweekly.co.nz';
const escapeHTML = (value = '') => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');
const xml = escapeHTML;
const slugDate = (iso) => {
  const d = new Date(`${iso}T12:00:00Z`);
  if (Number.isNaN(+d)) throw new Error(`Invalid date: ${iso}`);
  return d.toLocaleDateString('en-NZ', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
};
const shortDate = (iso) => {
  const d = new Date(`${iso}T12:00:00Z`);
  return d.toLocaleDateString('en-NZ', {day:'numeric', month:'short', year:'numeric', timeZone:'UTC'});
};
const write = (relative, body) => {
  const dest = path.join(out, relative);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, body, 'utf8');
};

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, {recursive: true});

const editions = fs.readdirSync(source).filter(f => f.endsWith('.html')).map(f => {
  const raw = fs.readFileSync(path.join(source, f), 'utf8');
  const match = raw.match(/^\s*<!--\s*(\{[\s\S]*?\})\s*-->\s*/);
  if (!match) throw new Error(`Missing JSON metadata comment at beginning of ${f}`);
  const data = JSON.parse(match[1]);
  for (const field of ['title','description','date']) if (!data[field]) throw new Error(`Missing ${field} in ${f}`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data.date)) throw new Error(`Invalid ISO date in ${f}`);
  if (f !== `${data.date}.html`) throw new Error(`${f}: filename must match date (${data.date}.html)`);
  return {...data, html:raw.slice(match[0].length), slug:data.date};
}).filter(e => !e.draft).sort((a,b) => b.date.localeCompare(a.date));

const css = `
:root{--ink:#191e1b;--green:#084930;--sage:#dfe9de;--paper:#fff;--white:#fff;--muted:#52605a;--line:#d8e1db;--rule:var(--line);--soft:#f2f8f4}
*{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;background:var(--paper);color:var(--ink);font-family:Arial,Helvetica,sans-serif;line-height:1.6;font-size:16px}
a{color:var(--green)}a:hover{text-decoration-color:var(--green)}.container{width:min(100% - 40px,850px);margin-inline:auto}
.wrap{width:min(90%,1200px);margin:auto}
.site-header,#cwNavigation,.site-footer{display:flex;align-items:center;justify-content:space-between;gap:2rem}
.site-header{height:82px;border-bottom:1px solid var(--line);position:relative}
.logo{display:block;width:211px}
.site-header a{color:var(--green);text-decoration:none}
.site-header a:hover{text-decoration:underline;text-underline-offset:4px}
#cwNavigation a{font:500 .9375rem/1.35 system-ui,sans-serif;color:#283b32;white-space:nowrap}#cwNavigation svg{display:none}
#cwNavigation{gap:clamp(1rem,2.25vw,2.2rem)}
.menu,.btn{font:inherit;border-radius:7px;padding:0 1.2rem;min-height:50px}
.btn,.menu{background:var(--green);color:white;font:500 .9375rem/1.3 system-ui,sans-serif;cursor:pointer;transition:background-color .16s,color .16s;border:0;display:inline-flex;align-items:center;justify-content:center;text-align:center}
.btn:hover,.menu:hover{background:#11613f;text-decoration:none}
#cwNavigation .btn{color:white;text-decoration:none;min-height:40px;padding:0 17px;font-size:.875rem}
@media(min-width:1001px){
#cwNavigation a:not(.btn){position:relative;padding-block:12px}
#cwNavigation a:not(.btn)::after{content:"";position:absolute;inset:auto 0 4px;height:2px;background:var(--green);transform:scaleX(0);transform-origin:left;transition:transform .18s}
#cwNavigation a:not(.btn):is(:hover,:focus-visible){color:var(--green);text-decoration:none}
#cwNavigation a:not(.btn):is(:hover,:focus-visible)::after{transform:scaleX(1)}
}
.menu{display:none}
:focus-visible{outline:3px solid #ba7225;outline-offset:3px}
.site-footer{font-size:.94rem;color:var(--muted)}
.site-footer{margin:42px 0 0;padding:24px 0 32px;border-top:1px solid var(--line)}
.site-footer div{display:flex;gap:1.5rem;flex-wrap:wrap}
@media(max-width:1000px){
.site-header{height:73px;gap:10px}.logo{width:min(47vw,174px)}.menu{flex:none}
.menu{display:flex;background:white;color:var(--green);border:1px solid var(--line);border-radius:50%;width:44px;padding:0;min-height:44px}
.menu[aria-expanded=true]{background:var(--green);color:white}
.menu[aria-expanded=true] path{d:path("M3 3L17 17M3 17L17 3")}
#cwNavigation{display:none;position:absolute;right:0;top:calc(100% + 6px);width:min(100%,355px);background:white;z-index:110;box-shadow:0 14px 36px #082f221c,0 2px 6px #082f2209;padding:6px 15px 15px;border:1px solid var(--line);border-radius:16px}
#cwNavigation.open{display:grid;gap:0;justify-content:stretch;max-height:calc(100dvh - 92px);overflow:auto}
#cwNavigation a:not(.btn){display:flex;gap:13px;align-items:center;padding:12px 6px;min-height:54px}
#cwNavigation a:not(.btn)+a:not(.btn){border-top:1px solid #e7eee9}
#cwNavigation a:not(.btn):is(:hover,:focus-visible){background:#f4f9f5;text-decoration:none;color:var(--green)}
#cwNavigation svg{display:block;color:var(--green);width:20px}
#cwNavigation .btn{margin-top:8px;border-radius:8px;min-height:46px;font-size:.9375rem}
@media(prefers-reduced-motion:no-preference){
#cwNavigation.open{animation:enter .16s ease-out}
@keyframes enter{from{transform:translateY(-4px)}}
}
.site-footer{flex-direction:column-reverse;gap:18px;margin:30px 0 0}.site-footer div{justify-content:center;gap:10px 17px}
}
@media(max-width:360px){.site-footer div{gap:10px 16px}}
.site-footer{gap:16px}
.site-footer div{justify-content:center}
.cw-social{display:flex;align-items:center;gap:2px}
.cw-social a{display:grid;place-items:center;width:44px;height:44px;border-radius:50%;color:var(--green);transition:background .16s}
.cw-social a:hover,.cw-social a:focus-visible{background:#edf5ef}
@media(max-width:1000px){
.site-footer{flex-direction:column;gap:10px;padding-top:20px}
.site-footer>span:first-child{order:1}
.site-footer div{font-size:.875rem;gap:10px 14px}
}
@media(max-width:370px){.site-footer div{display:grid;grid-template-columns:auto auto;text-align:center;column-gap:30px}}
#cwNavigation [aria-current]:not(.btn){color:var(--green);font-weight:650}

.site-footer a{text-decoration:none}
.site-footer a:hover{text-decoration:underline}
.site-footer.wrap{margin:44px auto 0}
#cwNavigation [aria-current]::after{transform:scaleX(1)}
@media(min-width:1001px) and (max-width:1100px){.logo{width:180px}#cwNavigation{gap:18px}}
@media(max-width:1000px){.site-header:has(.menu[hidden]){height:auto;display:block;padding-block:15px}
.site-header .menu[hidden]{display:none}
.menu[hidden]+#cwNavigation{display:grid;position:static;box-shadow:none;border:0;width:100%;gap:0;justify-content:stretch}}
.hero{padding:58px 0 40px}.eyebrow{text-transform:uppercase;letter-spacing:2px;font-size:12px;color:var(--green);font-weight:800;margin:0 0 13px}h1,h2,h3{font-family:Georgia,'Times New Roman',serif;letter-spacing:-.035em;line-height:1.18}h1{font-size:clamp(37px,6vw,57px);margin:0 0 18px}h2{font-size:clamp(26px,3vw,32px);margin:36px 0 14px}h3{font-size:22px;margin:30px 0 8px}.subhead{font-size:18px;color:var(--muted);max-width:690px;margin:0 0 24px}.meta{font-size:13px;color:var(--muted);margin-bottom:24px}
.card{background:var(--white);border:1px solid var(--rule);border-radius:14px;padding:25px 28px;box-shadow:0 2px 14px rgba(35,57,44,.025)}.card h2{font-size:26px;margin:7px 0 12px}.card p{color:var(--muted);margin:0 0 14px}.card .meta{margin:0}.card a.title-link{text-decoration:none;color:var(--ink)}.card a.title-link:hover{text-decoration:underline}.card + .card{margin-top:15px}
.label{font-size:12px;font-weight:700;color:var(--green);letter-spacing:.06em;text-transform:uppercase}.link{font-size:14px;font-weight:700;text-decoration:none}.link:hover{text-decoration:underline}
.featured{background:var(--soft);border-color:#dce5d8;padding:31px}.featured .label{display:inline-block;background:#d7e5d4;padding:5px 9px;border-radius:999px}
.section-heading{font-size:27px;margin:45px 0 20px}.article{background:var(--white);border:1px solid var(--rule);border-radius:14px;padding:clamp(20px,5vw,48px);line-height:1.75}.article h2{border-top:1px solid var(--rule);padding-top:30px;margin-top:36px}.article h2:first-child{border-top:0;padding-top:0}.article h3{font-size:22px}.article p{margin:13px 0}.article ul{padding-left:21px}.article li{margin:8px 0}.article img{max-width:100%;height:auto;border-radius:10px}.article a{text-underline-offset:3px}.article .lead{font-family:Georgia,serif;font-size:20px;line-height:1.6;color:#465a49}
.cta{margin:42px 0 54px;padding:34px;background:var(--green);border-radius:14px;color:white}.cta h2{font-size:29px;margin:0 0 13px;color:white}.cta p{color:#d6e5d9;margin:0 0 19px}.button{display:inline-block;background:#f5f6ef;padding:11px 19px;color:var(--ink);border-radius:7px;text-decoration:none;font-weight:700;font-size:14px}.button:hover{background:#dfe8de}
.crumbs{padding-top:27px;font-size:13px;color:var(--muted)}.crumbs a{color:var(--muted)}.issue-header{padding:28px 0 12px}.article{overflow-wrap:anywhere}.article nav a{font-weight:600}.issue-header .subhead{margin-bottom:14px}.issue-headline{font: bold clamp(22px,3vw,30px)/1.18 Georgia,serif;letter-spacing:-.025em;margin:0 0 12px}
.issue-header h1{font-size:clamp(33px,5vw,48px)}.issue-footer{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:23px 0;border-top:1px solid var(--rule);margin-top:28px;font-size:14px}
.empty{text-align:center;border:1px dashed #c7d6ca;border-radius:14px;padding:50px 22px;background:white;color:var(--muted)}.empty h2{margin:0 0 12px;color:var(--ink)}
@media(max-width:640px){.container{width:min(100% - 28px,850px)}.hero{padding:44px 0 27px}.card{padding:20px}.cta{padding:24px}.issue-footer{align-items:flex-start;flex-direction:column}}

/* In-flow subscription cards are deliberately not sticky on archive listing or older editions. */
.cta .cta-copy{min-width:0}.cta .cta-copy h2{margin:0 0 13px}
.cta .cta-copy p{margin:0 0 19px}
.hero--with-banner{padding-bottom:16px}
/* Only the newest newsletter gets a scroll-triggered floating CTA. */
.cta-floating{position:fixed;z-index:100;left:50%;bottom:12px;transform:translateX(-50%);width:min(850px,calc(100% - 28px));margin:0;padding:16px 52px 16px 20px;display:flex;align-items:center;justify-content:space-between;gap:18px;border:1px solid #385346;box-shadow:0 10px 36px rgba(21,38,27,.22)}
.cta-floating[hidden]{display:none!important}
.cta-floating .cta-copy h2{font-size:20px;line-height:1.2;margin:0 0 5px}
.cta-floating .cta-copy p{font-size:13px;line-height:1.35;margin:0}
.cta-floating .button{flex-shrink:0;white-space:nowrap;padding:10px 14px}
.cta-dismiss{position:absolute;top:7px;right:10px;border:0;background:transparent;color:#d6e5d9;font-size:22px;line-height:1;cursor:pointer;padding:5px 8px}
.cta-dismiss:hover,.cta-dismiss:focus-visible{color:white}
body.has-floating-cta{padding-bottom:calc(112px + env(safe-area-inset-bottom, 0px))}
@media(max-width:640px){
  .hero--with-banner{padding-bottom:12px}
  .cta-floating{bottom:8px;width:calc(100% - 16px);padding:12px 38px 12px 14px;gap:10px}
  .cta-floating .cta-copy h2{font-size:15px;margin:0;line-height:1.28}
  .cta-floating .cta-copy p{display:none}
  .cta-floating .button{font-size:12px;padding:9px 10px}
  .cta-dismiss{right:3px;top:2px;font-size:20px}
  body.has-floating-cta{padding-bottom:calc(108px + env(safe-area-inset-bottom, 0px))}
}

`;
write('assets/site.css', css);

function shell({title, description, canonical, content, index = true, type = 'website', structured = null, floatingCta = false}) {
  const isNewest = floatingCta || canonical === `${DOMAIN}/latest/`;
  const ld = structured ? `<script type="application/ld+json">${JSON.stringify(structured).replaceAll('<','\\u003c')}</script>` : '';
  const floatingScript = floatingCta ? `<script>
  (() => {
    const banner = document.querySelector('.cta-floating');
    if (!banner) return;
    let dismissed = false;
    const check = () => {
      if (dismissed || !banner.hidden) return;
      const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      if (maxScroll > 0 && window.scrollY / maxScroll >= 0.5) {
        banner.hidden = false;
        document.body.classList.add('has-floating-cta');
      }
    };
    banner.querySelector('.cta-dismiss')?.addEventListener('click', () => {
      dismissed = true;
      banner.hidden = true;
      document.body.classList.remove('has-floating-cta');
    });
    window.addEventListener('scroll', check, { passive: true });
    window.addEventListener('resize', check);
    check();
  })();
  </script>` : '';
  return `<!doctype html><html lang="en-NZ"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHTML(title)} | ChchWeekly</title><meta name="description" content="${escapeHTML(description)}">
<meta name="robots" content="${index ? 'index,follow' : 'noindex,follow'}">
<link rel="icon" href="${MAIN}/favicon.ico">
<link rel="canonical" href="${escapeHTML(canonical)}"><link rel="stylesheet" href="/assets/site.css">
<meta property="og:type" content="${type}"><meta property="og:site_name" content="ChchWeekly">
<meta property="og:title" content="${escapeHTML(title)}"><meta property="og:description" content="${escapeHTML(description)}"><meta property="og:url" content="${escapeHTML(canonical)}">
${ld}</head><body>
<header class="site-header wrap"><a href="${MAIN}/"><img class="logo" src="/assets/logo.png" alt="ChchWeekly home"></a>
<button hidden type="button" class="menu" aria-expanded="false" aria-controls="cwNavigation" aria-label="Open menu"><svg width="24" height="24" viewBox="0 0 20 20" aria-hidden="true"><path d="M2 5H18M2 10H18M2 15H18" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button>
<nav id="cwNavigation" aria-label="Main"><a href="/latest/"${isNewest ? ' aria-current="page"' : ''}><svg aria-hidden="true" width="21" height="21" stroke="currentColor" fill="none" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" viewBox="0 0 24 24"><path d="M3 4h15v15a2 2 0 0 0 4 0V8h-4M3 4v15q0 2 2 2h15M7 9h7M7 13h7M7 17h4"/></svg>Latest Edition</a>
<a href="/editions/"${isNewest ? '' : ' aria-current="location"'}><svg aria-hidden="true" width="21" height="21" stroke="currentColor" fill="none" stroke-width="1.7" stroke-linejoin="round" viewBox="0 0 24 24"><path d="M2 4h20v5H2zM4 9v12h16V9M9 13h6"/></svg>Past Editions</a>
<a href="${MAIN}/about/"><svg aria-hidden="true" width="21" height="21" stroke="currentColor" fill="none" stroke-width="1.7" stroke-linecap="round" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.5v.2"/></svg>About Us</a>
<a href="${MAIN}/perks/"><svg aria-hidden="true" width="21" height="21" stroke="currentColor" fill="none" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" viewBox="0 0 24 24"><path d="M3 3h9l10 10-9 9L3 12zM8 7a1 1 0 1 0 .01 0"/></svg>Local Deals</a>
<a href="${MAIN}/contact/"><svg aria-hidden="true" width="21" height="21" stroke="currentColor" fill="none" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" viewBox="0 0 24 24"><path d="M3 9h5l12-5v15L8 14H3zM8 9v5M5 14l2 6h4l-2-6"/></svg>Advertise</a>
<a class="btn" href="${MAIN}/signup/">Subscribe</a></nav></header>
<script>
(()=>{
const root=document.querySelector('.site-header');
const menu=root.querySelector('.menu'),nav=root.querySelector('nav');
function toggle(open){menu.setAttribute("aria-label",open?"Close menu":"Open menu");nav.classList.toggle('open',open);menu.setAttribute('aria-expanded',String(open))}
menu.hidden=false;
menu.onclick=()=>toggle(!nav.classList.contains('open'));
document.addEventListener('click',e=>{if(!menu.contains(e.target))toggle(false)});
document.addEventListener('focusin',e=>{if(!nav.contains(e.target)&&!menu.contains(e.target))toggle(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){toggle(false);menu.focus()}});
matchMedia('(max-width:1000px)').addEventListener('change',()=>toggle(false));
})();</script>
<main>${content}</main>
<footer class="site-footer wrap"><span>© ChchWeekly · Christchurch, NZ</span><div><a href="${MAIN}/about/">About</a><a href="${MAIN}/perks/">Local Deals</a><a href="/editions/">Past Editions</a><a href="${MAIN}/contact/">Advertise</a></div><span class="cw-social">
<a href="https://www.instagram.com/chchweekly/" aria-label="ChchWeekly on Instagram" target="_blank" rel="noopener noreferrer"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="2.5" y="2.5" width="19" height="19" rx="5.5"/><circle cx="12" cy="12" r="4.6"/><circle cx="17.7" cy="6.4" r="1.25" stroke="none" fill="currentColor"/></svg></a>
<a href="https://www.facebook.com/people/chchweekly/61585876448416/" aria-label="ChchWeekly on Facebook" target="_blank" rel="noopener noreferrer"><svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M23 12a11 11 0 1 0-12.72 10.87v-7.69h-2.8V12h2.8V9.58c0-2.76 1.64-4.28 4.15-4.28 1.21 0 2.47.22 2.47.22v2.71h-1.39c-1.37 0-1.79.85-1.79 1.72V12h3.05l-.49 3.18h-2.56v7.69A11 11 0 0 0 23 12Z"/></svg></a>
</span></footer>${floatingScript}</body></html>`;
}
function signup(floating = false) {
  const text = `<div class="cta-copy"><h2>Love knowing what's happening in Christchurch?</h2><p>Join 3,000+ Christchurch locals getting events and local news in their inbox every Thursday. Free to subscribe.</p></div>`;
  if (!floating) return `<section class="cta" aria-label="Subscribe to ChchWeekly">${text}<a class="button" href="${MAIN}/signup/">Get ChchWeekly free →</a></section>`;
  return `<section data-nosnippet class="cta cta-floating" aria-label="Subscribe to ChchWeekly" hidden>${text}<a class="button" href="${MAIN}/signup/">Join 3,000+ →</a><button type="button" class="cta-dismiss" aria-label="Dismiss signup banner">×</button></section>`;
}

function card(e, featured=false) {
  return `<article class="card ${featured ? 'featured':''}">${featured?'<span class="label">Latest edition</span>':`<span class="label">${escapeHTML(shortDate(e.date))}</span>`}<h2><a class="title-link" href="${e.slug === latest?.slug ? '/latest/' : `/editions/${e.slug}/`}">${escapeHTML(e.title)}</a></h2><p>${escapeHTML(e.description)}</p><a class="link" href="${e.slug === latest?.slug ? '/latest/' : `/editions/${e.slug}/`}">Read edition →</a></article>`;
}
const latest = editions[0] || null;
const rootContent = `<div class="container"><section class="hero hero--with-banner"><p class="eyebrow">Christchurch, NZ</p><h1>ChchWeekly archive</h1><p class="subhead">Read the latest issue or catch up on past editions of our Thursday newsletter.</p></section>

${latest ? card(latest,true) : `<div class="empty"><h2>Our archive is almost ready</h2><p>We are getting the latest ChchWeekly edition ready to read online.</p><a class="link" href="${MAIN}/signup/">Subscribe to the newsletter →</a></div>`}
${editions.length>1?`<h2 class="section-heading">Previous editions</h2>${editions.slice(1,5).map(e=>card(e)).join('')}<p style="margin:22px 0"><a class="link" href="/editions/">Browse all editions →</a></p>`:''}${signup()}</div>`;
write('index.html',shell({title:'Christchurch Events & Weekly Newsletter Archive',description:'Explore the latest Christchurch events, weekend activities, local news and ChchWeekly newsletter editions.',canonical:`${DOMAIN}/`,content:rootContent,index:!!latest}));
write('editions/index.html',shell({title:'Past Editions – Christchurch Events and Local News',description:'Browse previous ChchWeekly editions featuring Christchurch events, things to do, local headlines and subscriber news.',canonical:`${DOMAIN}/editions/`,content:`<div class="container"><section class="hero hero--with-banner"><p class="eyebrow">All editions</p><h1>ChchWeekly archive</h1><p class="subhead">Catch up on events, local news and ideas for exploring Christchurch from previous weeks.</p></section>${editions.length?editions.map(e=>card(e)).join(''):'<div class="empty"><h2>No published editions yet</h2><p>We are adding our first issue soon.</p></div>'}${signup()}</div>`,index:!!latest}));
// Keep archive warnings on old editions, not the newest dated issue or /latest/.
function editionBody(e) {
  if (e.slug !== latest?.slug) return e.html;
  return e.html
    .replace(/<p\b[^>]*class=["'][^"']*\bchch-archive-notice\b[^"']*["'][^>]*>[\s\S]*?<\/p>\s*/i, '')
    .replace(/<aside\b[^>]*>\s*<strong>\s*From our archive:\s*<\/strong>[\s\S]*?<\/aside>\s*/i, '');
}
function issuePage(e, isLatest=false, index=true) {
  // The newest issue has two routes. Prefer /latest/ until the next issue is published.
  const canonical = e.slug === latest?.slug ? `${DOMAIN}/latest/` : `${DOMAIN}/editions/${e.slug}/`;
  const title = isLatest ? 'Latest Edition' : e.title;
  const description = isLatest
    ? 'See what’s on in Christchurch this week, from markets and live music to free events and local news. A new edition of ChchWeekly arrives every Thursday.'
    : e.description;
  return shell({title, description, canonical,index,type:'article',floatingCta:e.slug === latest?.slug,structured:index?{
    '@context':'https://schema.org','@type':'BlogPosting',headline:e.title,description:e.description,datePublished:e.date,dateModified:e.updatedDate||e.date,
    mainEntityOfPage:canonical,publisher:{'@type':'Organization',name:'ChchWeekly',url:MAIN},inLanguage:'en-NZ'
  }:null,content:`<div class="container"><div class="crumbs"><a href="${MAIN}/">Home</a> / <a href="/editions/">Editions</a> / ${escapeHTML(shortDate(e.date))}</div>
<header class="issue-header">
<p class="eyebrow">${isLatest?'This week in Christchurch':'ChchWeekly edition'}</p>
<h1>${escapeHTML(title)}</h1>
${isLatest ? `<div data-nosnippet><p class="issue-headline">${escapeHTML(e.title)}</p>` : ''}<p class="subhead">${escapeHTML(e.description)}</p><div class="meta">Published ${escapeHTML(slugDate(e.date))} · Ōtautahi Christchurch</div>${isLatest ? '</div>' : ''}</header>
<article class="article">${isLatest ? `<div data-nosnippet>${editionBody(e)}</div>` : editionBody(e)}</article><div class="issue-footer" data-nosnippet><a class="link" href="/editions/">← Browse past editions</a>${e.slug === latest?.slug ? `<a class="link" href="${MAIN}/perks/">Explore reader perks →</a>` : `<a class="link" href="/latest/">Read the latest edition →</a>`}</div>${signup(e.slug === latest?.slug)}</div>`});
}
for (const e of editions) write(`editions/${e.slug}/index.html`,issuePage(e));
if (latest) {
  write('latest/index.html',issuePage(latest,true,true));
} else {
  write('latest/index.html',shell({title:'Latest Christchurch Newsletter Edition',description:'The latest ChchWeekly edition will be available here soon.',canonical:`${DOMAIN}/latest/`,index:false,content:`<div class="container"><section class="hero"><h1>The latest ChchWeekly is coming soon.</h1><p class="subhead">In the meantime, subscribe for your weekly guide to Christchurch.</p><p><a class="button" href="${MAIN}/signup/">Subscribe free →</a></p></section></div>`}));
}
// Optional aliases and crawler discovery files.
write('_redirects', '/archive /editions/ 301\n');
write('robots.txt',`User-agent: *\nAllow: /\nSitemap: ${DOMAIN}/sitemap.xml\n`);
const sitemapEntries = latest ? ['/', '/latest/', '/editions/', ...editions.slice(1).map(e=>`/editions/${e.slug}/`)] : [];
write('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapEntries.map(p=>`  <url><loc>${xml(DOMAIN+p)}</loc></url>`).join('\n')}\n</urlset>\n`);
write('feed.xml',`<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>ChchWeekly editions</title><link>${DOMAIN}/</link><description>Christchurch events and local news every week</description><language>en-nz</language>${editions.map(e=>`<item><title>${xml(e.title)}</title><link>${DOMAIN}/editions/${e.slug}/</link><guid>${DOMAIN}/editions/${e.slug}/</guid><description>${xml(e.description)}</description><pubDate>${new Date(e.date+'T09:00:00+13:00').toUTCString()}</pubDate></item>`).join('')}</channel></rss>`);
console.log(`Built ${editions.length} published edition(s) in dist/. Drafts are excluded.`);

// Bundle the homepage logo so the archive builds offline.
fs.writeFileSync(path.join(out,'assets/logo.png'), Buffer.from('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','base64'));
