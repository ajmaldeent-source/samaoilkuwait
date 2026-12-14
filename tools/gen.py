# Static page generator for samaoilkw.com. Run: python3 gen.py <outdir>
import sys, os
OUT = sys.argv[1]

SITE = "Sama Company for Supply Oil Field & Drilling"
SHORT = "Sama Oil Field Supply"
EMAIL = "sales@sajakw.com"
EMAILS = ["sales@sajakw.com", "ahmad@sajakw.com", "asik@sajakw.com"]
PHONE = ""  # e.g. "+965 2222 3333" ; empty hides phone
HOURS = "Sun – Thu, 8:00 AM – 5:00 PM"
CITY = "Al Rai, Kuwait"
ADDRESS = "Al Rai – Block 4 – Building No. 1631, Behind The Avenues Mall, P.O. Box 33059, Code 73451 Al Rawdha, Kuwait"
MAP = "https://maps.google.com/maps?q=The%20Avenues%20Mall%2C%20Al%20Rai%2C%20Kuwait&z=15&output=embed"
DOMAIN = "https://samaoilkw.com"

P = {  # svg paths (24x24)
 "mail":"M20 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zm0 4-8 5-8-5V6l8 5 8-5z",
 "clock":"M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm1 10.4 3.6 2.1-.8 1.3L11 13V7h2z",
 "pin":"M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z",
 "phone":"M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z",
 "rig":"M11 2h2l5 20h-2.1l-1-4H9.1l-1 4H6zm1 3.7L9.6 16h4.8zM4 20h16v2H4z",
 "valve":"M2 9h4V7h3v2h6V7h3v2h4v6h-4v2h-3v-2H9v2H6v-2H2zm9-7h2v3h3v2H8V5h3z",
 "gear":"M19.4 13a7.6 7.6 0 0 0 0-2l2.1-1.6-2-3.5-2.5 1a7.4 7.4 0 0 0-1.7-1L15 3h-4l-.3 2.9a7.4 7.4 0 0 0-1.7 1l-2.5-1-2 3.5L6.6 11a7.6 7.6 0 0 0 0 2l-2.1 1.6 2 3.5 2.5-1a7.4 7.4 0 0 0 1.7 1L11 21h4l.3-2.9a7.4 7.4 0 0 0 1.7-1l2.5 1 2-3.5zM13 15.5a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7z",
 "shield":"M12 2 4 5v6c0 5 3.4 9.7 8 11 4.6-1.3 8-6 8-11V5zm-1.2 14.2-3.5-3.5 1.4-1.4 2.1 2.1 4.9-4.9 1.4 1.4z",
 "search":"M15.5 14h-.8l-.3-.3A6.5 6.5 0 1 0 14 15.5l.3.3v.8l5 5 1.5-1.5zm-6 0a4.5 4.5 0 1 1 0-9 4.5 4.5 0 0 1 0 9z",
 "truck":"M20 8h-3V4H3a1 1 0 0 0-1 1v11h2a3 3 0 0 0 6 0h4a3 3 0 0 0 6 0h2v-5zM7 17.5A1.5 1.5 0 1 1 7 14.5a1.5 1.5 0 0 1 0 3zm10 0a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zM17 12V9.5h2.5l1.96 2.5z",
 "doc":"M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zm-1 7V3.5L18.5 9zM8 13h8v2H8zm0 4h8v2H8z",
 "tools":"M22.7 19 13.6 9.9c.9-2.3.4-5-1.5-6.9-2-2-5-2.4-7.4-1.3L9 6 6 9 1.6 4.7C.4 7.1.9 10.1 2.9 12.1c1.9 1.9 4.6 2.4 6.9 1.5l9.1 9.1a1 1 0 0 0 1.4 0l2.3-2.3a1 1 0 0 0 0-1.4z",
 "bolt":"M7 2v11h3v9l7-12h-4l4-8z",
 "hand":"M21 11h-6.5l1.7-1.7a1 1 0 0 0-1.4-1.4L11 11.6V5a1 1 0 0 0-2 0v8.5L6.7 11.2a1 1 0 0 0-1.4 1.4L10 17.3a4 4 0 0 0 2.8 1.2H17a4 4 0 0 0 4-4z",
 "globe":"M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm6.9 6h-2.9a15.7 15.7 0 0 0-1.4-3.6A8 8 0 0 1 18.9 8zM12 4c.8 1.2 1.5 2.5 1.9 4h-3.8c.4-1.4 1.1-2.8 1.9-4zM4.3 14a8 8 0 0 1 0-4h3.4a16.5 16.5 0 0 0 0 4zm.8 2H8a15.7 15.7 0 0 0 1.4 3.6A8 8 0 0 1 5.1 16zM8 8H5.1a8 8 0 0 1 4.3-3.6C8.8 5.5 8.4 6.7 8 8zm4 12c-.8-1.2-1.5-2.5-1.9-4h3.8c-.4 1.5-1.1 2.8-1.9 4zm2.3-6H9.7a14.7 14.7 0 0 1 0-4h4.6a14.7 14.7 0 0 1 0 4zm.3 5.6c.6-1.1 1.1-2.3 1.4-3.6h2.9a8 8 0 0 1-4.3 3.6zm1.7-5.6a16.5 16.5 0 0 0 0-4h3.4a8 8 0 0 1 0 4z",
 "star":"M12 17.3 18.2 21l-1.6-7 5.4-4.7-7.2-.6L12 2 9.2 8.7 2 9.3 7.4 14l-1.6 7z",
 "flask":"M9 2h6v2h-1v5.3l5.6 9.4A2 2 0 0 1 17.9 22H6.1a2 2 0 0 1-1.7-3.3L10 9.3V4H9z",
 "box":"M21 7 12 2 3 7v10l9 5 9-5zm-9 2.8L6.2 6.6 12 3.5l5.8 3.1z",
}
def svg(k): return f'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="{P[k]}"/></svg>'
def icon(k): return f'<div class="icon">{svg(k)}</div>'

NAV = [("index.html","Home"),("about.html","About"),("agencies.html","Agencies"),("services.html","Services"),("products.html","Products"),("clients.html","Clients"),("partner.html","Partner with us")]

def header(cur):
    items = "".join(f'<li><a href="{h}"{" aria-current=\"page\"" if h==cur else ""}>{t}</a></li>' for h,t in NAV)
    items += f'<li><a class="cta-link" href="contact.html"{" aria-current=\"page\"" if cur=="contact.html" else ""}>Contact us</a></li>'
    ph = f'<a href="tel:{PHONE.replace(" ","")}">{svg("phone")}{PHONE}</a>' if PHONE else ""
    return f'''<a class="skip" href="#main">Skip to content</a>
<div class="topbar"><div class="wrap">
 <div class="group"><a href="mailto:{EMAIL}">{svg("mail")}{EMAIL}</a>{ph}</div>
 <div class="group"><span>{svg("clock")}{HOURS}</span><span>{svg("pin")}{CITY}</span></div>
</div></div>
<header class="header"><div class="wrap">
 <a class="brand" href="index.html"><img src="assets/logo.jpg" alt="Sama logo" width="54" height="54"><span><b>{SHORT}</b><small>Oil Field &amp; Drilling Supply · Kuwait</small></span></a>
 <button class="menu-btn" aria-label="Menu" aria-expanded="false" aria-controls="nav"><span></span><span></span><span></span></button>
 <nav class="nav" id="nav" aria-label="Main"><ul>{items}</ul></nav>
</div></header>'''

def footer():
    em = "".join(f'<li><a href="mailto:{e}">{e}</a></li>' for e in EMAILS)
    ph = f'<li><a href="tel:{PHONE.replace(" ","")}">{PHONE}</a></li>' if PHONE else ""
    return f'''<section class="cta"><div class="wrap">
 <div><h2>Need supplies for your next job?</h2><p>Send us your requirement list. We reply with availability and a quotation.</p></div>
 <a class="btn btn-gold" href="contact.html">Request a quote</a>
</div></section>
<footer class="footer"><div class="wrap">
 <div class="cols">
  <div><a class="brand" href="index.html"><img src="assets/logo.jpg" alt="" width="54" height="54"><span><b>{SHORT}</b><small>Kuwait</small></span></a>
   <p style="margin-top:16px">{SITE}. Kuwait-based supplier of drilling equipment, oil field supplies, spare parts, safety products and logistics.</p>
   <p>{ADDRESS}</p></div>
  <div><h4>Company</h4><ul>
   <li><a href="about.html">Company profile</a></li><li><a href="about.html#vision-mission">Vision &amp; mission</a></li><li><a href="agencies.html">Our agencies</a></li>
   <li><a href="products.html">Products</a></li><li><a href="clients.html">Clients</a></li>
   <li><a href="partner.html">Partner with us</a></li><li><a href="contact.html">Contact us</a></li></ul></div>
  <div><h4>Services</h4><ul>
   <li><a href="services.html#procurement">Procurement &amp; sourcing</a></li><li><a href="services.html#supply">Oil field supply</a></li>
   <li><a href="services.html#drilling">Drilling support</a></li><li><a href="services.html#logistics">Logistics &amp; delivery</a></li>
   <li><a href="services.html#tenders">Tender support</a></li><li><a href="services.html#aftersales">After-sales support</a></li></ul></div>
  <div><h4>Contact</h4><ul>{em}{ph}<li>{HOURS}</li></ul></div>
 </div>
 <div class="legal"><span>© <span id="year">2026</span> {SITE}. All rights reserved.</span><span>samaoilkw.com</span></div>
</div></footer>
<a class="totop" href="#top" aria-label="Back to top">↑</a>
<script src="assets/site.js" defer></script>'''

def page(fname, title, desc, body, img="hero-rig.jpg"):
    full = f"{title} | {SHORT}" if fname!="index.html" else f"{SITE} | Kuwait"
    canon = DOMAIN + "/" + ("" if fname=="index.html" else fname.replace(".html",""))
    html = f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{full}</title>
<meta name="description" content="{desc}">
<meta name="theme-color" content="#0b2a4f">
<link rel="canonical" href="{canon}">
<link rel="icon" type="image/png" href="favicon.png">
<meta property="og:type" content="website"><meta property="og:title" content="{full}">
<meta property="og:description" content="{desc}"><meta property="og:image" content="{DOMAIN}/assets/{img}">
<link rel="stylesheet" href="assets/site.css">
<script>document.documentElement.className+=" js"</script>
</head>
<body id="top">
{header(fname)}
<main id="main">
{body}
</main>
{footer()}
</body>
</html>
'''
    open(os.path.join(OUT, fname), "w").write(html)

def banner(title, text, crumb, img):
    return f'''<section class="banner" style="background-image:url(assets/{img})"><div class="wrap">
<h1>{title}</h1><p>{text}</p><div class="crumbs"><a href="index.html">Home</a> / {crumb}</div></div></section>'''

def cards(items, cls="g3", more=None):
    out = []
    for it in items:
        k, t, d = it[0], it[1], it[2]
        extra = ""
        if len(it) > 3 and it[3]: extra += "<ul>" + "".join(f"<li>{x}</li>" for x in it[3]) + "</ul>"
        aid = f' id="{it[4]}"' if len(it) > 4 and not more else ""
        link = f'<a class="more" href="{more}{"#"+it[4] if len(it)>4 else ""}">Learn more →</a>' if more else ""
        out.append(f'<article class="card reveal"{aid}>{icon(k)}<h3>{t}</h3><p>{d}</p>{extra}{link}</article>')
    return f'<div class="grid {cls}">' + "".join(out) + "</div>"

SECTORS = [
 ("hero-rig.jpg","Upstream oil &amp; gas","Exploration and production operations."),
 ("hero-pumpjack.jpg","Drilling contractors","Land drilling and workover rigs."),
 ("hero-logistics.jpg","Oil field service companies","Well services, maintenance and support."),
 ("hero-pumpjack.jpg","Industrial &amp; petrochemical","Plants, refineries and industrial facilities."),
]
def tiles():
    return '<div class="grid g4">' + "".join(f'<div class="tile reveal" style="background-image:url(assets/{i})"><div><h3>{t}</h3><p>{d}</p></div></div>' for i,t,d in SECTORS) + "</div>"

SERVICES = [
 ("search","Procurement &amp; sourcing","We find, qualify and buy the items you need, including hard-to-find parts.",["Sourcing from approved manufacturers","Technical matching to your specs","Price and lead-time comparison"],"procurement"),
 ("box","Oil field supply","One supplier for equipment, spares and daily consumables.",["Equipment and genuine spare parts","Consumables for rig and workshop","Repeat and framework orders"],"supply"),
 ("rig","Drilling support","Supply of drilling tools and rig items for contractors and service companies.",["Drilling tools and accessories","Rig floor and handling items","Urgent rig-down replacements"],"drilling"),
 ("truck","Logistics &amp; delivery","Shipping, clearance and delivery coordinated to your site in Kuwait.",["Import and customs coordination","Delivery to site, yard or store","Packing and documentation"],"logistics"),
 ("doc","Tender support","Support for tenders and registrations with Kuwait's energy sector buyers.",["Technical and commercial offers","Document and certificate packs","Bid follow-up"],"tenders"),
 ("hand","After-sales support","We stay involved after delivery to keep your operations running.",["Warranty and claims follow-up","Spare parts continuity","Manufacturer liaison"],"aftersales"),
]
PRODUCTS = [
 ("rig","Drilling tools &amp; consumables","Tools and consumables used every day on the rig.",["Bits, subs and stabilisers","Handling tools and slips","Rig consumables"]),
 ("valve","Pipes, valves &amp; fittings","Piping items across common grades and sizes.",["Line pipe and tubing","Gate, ball and check valves","Flanges, gaskets and fittings"]),
 ("gear","Mechanical &amp; rotating spares","Parts for pumps, engines and rotating equipment.",["Pump spares and seals","Bearings and couplings","Filters and hoses"]),
 ("bolt","Electrical &amp; instrumentation","Field electrical and measuring items.",["Cables and glands","Switchgear and lighting","Gauges and transmitters"]),
 ("shield","Safety &amp; PPE","Protective equipment for crews on site.",["Coveralls, boots and gloves","Head, eye and hearing protection","Gas detection and safety signage"]),
 ("tools","Workshop tools &amp; hardware","Hand tools, power tools and fasteners.",["Hand and power tools","Bolts, studs and fasteners","Lifting and rigging gear"]),
]


# Approved agencies (principals) in Kuwait. Product lines taken from each manufacturer's own website (Dec 2026).
# (slug, name, location, country, lines, website, note)
AGENCIES = [
 ("control-flow","Control Flow Inc.","Houston, Texas, U.S.A.","USA",["Flocon ram &amp; annular blowout preventers","Wellhead equipment, chokes and gate valves","Pipeline and ball valves; DW-10 subsea fail-safe valve","Standpipe, cement and choke &amp; kill manifolds","MoComp drill string compensators and riser tensioners","WesTech pipe handling, pipe tension systems and winches"],"https://www.controlflow.com/",""),
 ("tiw","TIW Corporation","Houston, Texas, U.S.A.","USA",["Liner hanger systems","Production and service tools","Inflatable service packers","Float equipment and stage cementing"],"https://www.innovex-inc.com/","TIW is now part of Innovex International."),
 ("norriseal","Norriseal Controls","Houston, Texas, U.S.A.","USA",["Control, back pressure, check and relief valves","Butterfly valves","Liquid level controllers","Level control switches","Regulators, valve positioners and accessories"],"https://championx.com/our-brands/norriseal-wellmark/",""),
 ("quick-connectors","Quick Connectors Inc.","Houston, Texas, U.S.A.","USA",["QCI ESP wellhead penetrators (P3, P3X epoxy-less, P5)","Packer penetrators","Tension tubing hangers","Penetrators and connectors for artificial lift"],"https://www.innovex-inc.com/our-products/production/penetrators-connectors/qci-p3/","QCI is now part of Innovex International."),
 ("uhde","Uhde High Pressure Technologies","Hagen, Germany","Germany",["Ultra-high-pressure pumps","Customized high-pressure pumps","Repairs, spare parts and support"],"https://www.uhde-hpt.com/",""),
 ("schmidt-clemens","Schmidt + Clemens (Centracero)","Spain","Spain",["Centrifugally cast components for steam crackers","Steam reformer and direct reduction components","Solutions for industrial furnace construction","Cast pumps and fittings components"],"https://www.schmidt-clemens.com/",""),
 ("al-hamrani","Al Hamrani Industrial Group","Saudi Arabia","Saudi Arabia",["Industrial products"],"",""),
 ("parveen","Parveen Industries Pvt. Ltd.","India","India",["Gate valves, choke manifolds, wellheads and X-mas trees","Unions, swivels, treating irons and circulating heads","Oilfield tubulars, drilling &amp; workover tools, cementing equipment","Surface pressure control equipment","Coiled tubing tools; wireline tools &amp; accessories","Completion, flow control and gas lift equipment"],"https://parveen.in/",""),
 ("suraj","Suraj Limited","Ahmedabad, India","India",["Seamless heat exchanger tubes and U-tubes","Seamless instrumentation tubes","Seamless pipes and buttweld fittings","Flanges, stub ends and forged rings","Precision steel and carbon steel tubes"],"https://www.surajgroup.com/",""),
 ("multimetals","Multimetals Limited","Kota, India","India",["Copper nickel tubes","Copper tubes","U-bend tubes","Brass and phosphor bronze alloys and rods"],"",""),
 ("gemscab","Gemscab Industries","India","India",["HT XLPE and EHV cables","LT power &amp; control cables","Instrumentation and thermocouple extension cables","Fire survival and fire alarm cables","Industrial, braided and submersible cables"],"https://gemscab.com/",""),
 ("shalimar","Shalimar Valves Pvt. Ltd.","Navi Mumbai, India","India",["Gate, globe and check valves","Ball valves","Pressure seal and forged steel valves","Bellow seal and slurry valves","Strainers and accessories"],"https://www.shalimarvalves.com/",""),
 ("laxmi-udyog","M/s. Laxmi Udyog","Jodhpur, India","India",["Mud / slush pump components &amp; spares","Artificial lift equipment &amp; components","Well completion &amp; cementing aids","Rotary drill stem members and tool joints"],"https://www.laxmiudyog.com/",""),
]
SINCE = {'control-flow': 1980, 'tiw': 1980, 'parveen': 1980, 'al-hamrani': 1990, 'quick-connectors': 2002, 'norriseal': 1985, 'uhde': 2003, 'schmidt-clemens': 2002, 'suraj': 2004, 'multimetals': 2004, 'gemscab': 2005, 'shalimar': 2007, 'laxmi-udyog': 2007}
AGENCIES = sorted(AGENCIES, key=lambda a: ['control-flow', 'tiw', 'parveen', 'al-hamrani', 'quick-connectors', 'norriseal', 'uhde', 'schmidt-clemens', 'suraj', 'multimetals', 'gemscab', 'shalimar', 'laxmi-udyog'].index(a[0]))
AG = {a[0]:a for a in AGENCIES}
import datetime
YEAR = datetime.date.today().year
# Product groups: (icon, title, desc, [(slug, "lines from this principal")])
PRODUCT_GROUPS = [
 ("rig","Pressure control &amp; wellhead","Blowout preventers, wellheads, X-mas trees, chokes and manifolds.",[("control-flow","BOPs, wellhead equipment, chokes, manifolds"),("parveen","Wellheads, X-mas trees, choke manifolds, surface pressure control")]),
 ("tools","Drilling &amp; workover equipment","Drill stem members, mud pump spares, workover tools and motion compensation.",[("laxmi-udyog","Drill stem members, tool joints, mud pump spares"),("parveen","Drilling &amp; workover tools, coiled tubing and wireline tools"),("control-flow","MoComp compensators, WesTech pipe handling")]),
 ("doc","Completion &amp; cementing","Liner hangers, packers, float equipment and cementing aids.",[("tiw","Liner hangers, packers, float equipment, stage cementing"),("parveen","Completion and cementing equipment"),("laxmi-udyog","Well completion &amp; cementing aids")]),
 ("bolt","Artificial lift","ESP penetrators, gas lift and artificial lift components.",[("quick-connectors","ESP wellhead and packer penetrators"),("parveen","Gas lift equipment"),("laxmi-udyog","Artificial lift equipment &amp; components")]),
 ("valve","Valves &amp; level controls","Industrial and wellhead valves, level controllers and switches.",[("shalimar","Gate, globe, check, ball, pressure seal and slurry valves"),("norriseal","Control and butterfly valves, level controllers and switches"),("control-flow","Gate, pipeline and ball valves")]),
 ("gear","High-pressure pumps","Ultra-high-pressure pumps, spares and service.",[("uhde","Ultra-high-pressure pumps, spares and support")]),
 ("box","Pipes, tubes, fittings &amp; castings","Stainless and copper alloy tubes, fittings, flanges and cast components.",[("suraj","Seamless pipes and tubes, fittings, flanges"),("multimetals","Copper nickel, copper and U-bend tubes"),("schmidt-clemens","Centrifugally cast furnace components")]),
 ("bolt","Cables","Power, control, instrumentation and fire-rated cables.",[("gemscab","HT/LT power, control, instrumentation and fire survival cables")]),
 ("star","Industrial products","Industrial supply from our Saudi principal.",[("al-hamrani","Industrial products")]),
]
def agency_cards(items):
    out=[]
    for slug,name,loc,country,lines,web,note in items:
        lis="".join(f"<li>{x}</li>" for x in lines)
        ini="".join(w[0] for w in name.replace("M/s. ","").replace("+","").split()[:2]).upper()
        dk=''
        sc=SINCE[slug]
        logo=f'<img class="logo{dk}" src="assets/agencies/{slug}.png" alt="{name} logo" loading="lazy" onerror="this.replaceWith(Object.assign(document.createElement(\'span\'),{{className:\'mono\',textContent:\'{ini}\'}}))">'
        nt=f'<p class="note">{note}</p>' if note else ""
        wl=f'<a class="more" href="{web}" target="_blank" rel="noopener">Manufacturer website ↗</a>' if web else ""
        out.append(f'<article class="card agency reveal" id="{slug}"><div class="ahead">{logo}<div class="flag">{country}</div></div><h3>{name}</h3><p>{loc}</p><p class="since">Partner since {sc} · <span data-since="{sc}">{YEAR-sc}</span> years</p><ul>{lis}</ul>{nt}<div class="links"><a class="more" href="products.html">See products →</a>{wl}</div></article>')
    return '<div class="grid g3">'+"".join(out)+'</div>'
def agency_chips():
    return '<div class="chips">'+"".join(f'<a href="agencies.html#{a[0]}"><img src="assets/agencies/{a[0]}.png" alt="" loading="lazy">{a[1]}</a>' for a in AGENCIES)+'</div>'

# ---------------- HOME ----------------
slides = [
 ("hero-rig.jpg","Oil field &amp; drilling supply","Supplying Kuwait's oil fields with confidence","Equipment, spare parts and consumables sourced to the standards your operations demand."),
 ("hero-pumpjack.jpg","Drilling equipment","The right drilling tools, when you need them","Drilling tools, pipes, valves and fittings for drilling contractors and service companies."),
 ("hero-logistics.jpg","Your local partner","Local presence. Dependable delivery.","Procurement, sourcing and delivery coordinated from our base in Kuwait."),
]
sl = "".join(f'<div class="slide{" on" if n==0 else ""}" style="background-image:url(assets/{i})"></div>' for n,(i,_,_,_) in enumerate(slides))
cp = "".join(f'<div class="copy"{"" if n==0 else " hidden"}><span class="eyebrow">{e}</span><{"h1" if n==0 else "h2"} style="font-size:clamp(2.1rem,4.6vw,3.6rem);line-height:1.12;margin:0 0 18px;max-width:760px">{t}</{"h1" if n==0 else "h2"}><p>{d}</p></div>' for n,(_,e,t,d) in enumerate(slides))
dots = "".join(f'<button aria-label="Slide {n+1}"{" class=\"on\"" if n==0 else ""}></button>' for n in range(len(slides)))
home = f'''<section class="hero" aria-label="Introduction">{sl}
<div class="wrap">{cp}<div class="actions"><a class="btn btn-gold" href="contact.html">Request a quote</a><a class="btn btn-ghost" href="products.html">Our products</a></div></div>
<div class="hero-dots">{dots}</div></section>
<nav class="strip" aria-label="Quick links"><div class="wrap">
 <a href="products.html">{svg("valve")}<span>Products<small>What we supply</small></span></a>
 <a href="services.html">{svg("gear")}<span>Services<small>How we help</small></span></a>
 <a href="partner.html">{svg("globe")}<span>Partner with us<small>For manufacturers</small></span></a>
 <a href="contact.html">{svg("mail")}<span>Contact us<small>Get a quotation</small></span></a>
</div></nav>
<section class="section"><div class="wrap split">
 <div class="reveal"><span class="eyebrow">About Sama</span><h2>A dedicated partner for oil field and drilling supply</h2>
 <p>{SITE} is a Kuwait-based supplier serving the oil and gas sector. We source and deliver drilling equipment, oil field supplies, spare parts and safety products, helping our customers keep their operations running safely and on schedule.</p>
 <ul class="ticks"><li>Kuwait-based team</li><li>Quality-checked supply</li><li>Fast quotations</li><li>Site delivery</li></ul>
 <a class="btn btn-navy" href="about.html">Company profile</a></div>
 <img class="reveal" src="assets/hero-pumpjack.jpg" alt="Oil pump jack at sunset" loading="lazy" width="1536" height="1024">
</div></section>
<section class="section soft"><div class="wrap">
 <div class="head center"><span class="eyebrow">Our services</span><h2>Support from sourcing to site delivery</h2><p>One point of contact for everything your field operations need.</p></div>
 {cards(SERVICES, "g3", "services.html")}
</div></section>
<section class="section"><div class="wrap">
 <div class="head center"><span class="eyebrow">Products</span><h2>Everything your field operations require</h2><p>Products from our approved principals, plus general oil field supply.</p></div>
 {cards([(k,t,d) for k,t,d,_ in PRODUCT_GROUPS[:6]], "g3")}
 <p style="text-align:center;margin-top:34px"><a class="btn btn-navy" href="products.html">View all products</a></p>
</div></section>
<section class="band"><div class="wrap grid g4">
 <div><b>Kuwait-based</b><span>Close to your operations</span></div>
 <div><b>Quality first</b><span>Every item checked to spec</span></div>
 <div><b>Fast response</b><span>Quick, clear quotations</span></div>
 <div><b>Safety first</b><span>HSE in every delivery</span></div>
</div></section>
<section class="section"><div class="wrap">
 <div class="head center"><span class="eyebrow">Approved agencies in Kuwait</span><h2>Our principals</h2><p>Approved Kuwait agent for international manufacturers, with partnerships going back to 1980.</p></div>
 {agency_chips()}
 <p style="text-align:center;margin-top:30px"><a class="btn btn-navy" href="agencies.html">View all agencies</a></p>
</div></section>
<section class="section soft"><div class="wrap">
 <div class="head center"><span class="eyebrow">Sectors we serve</span><h2>Built around the energy sector</h2></div>
 {tiles()}
 <p style="text-align:center;margin-top:34px"><a class="btn btn-navy" href="clients.html">Who we work with</a></p>
</div></section>
<section class="section"><div class="wrap split">
 <img class="reveal" src="assets/hero-logistics.jpg" alt="Cargo and logistics yard" loading="lazy" width="1536" height="1024">
 <div class="reveal"><span class="eyebrow">Partner with us</span><h2>Manufacturers: enter Kuwait's energy market with a local partner</h2>
 <p>Selling to Kuwait's oil and gas sector usually needs a registered local company. Sama acts as your local representative for tenders, supply, logistics and after-sales support.</p>
 <a class="btn btn-navy" href="partner.html">Become a partner</a></div>
</div></section>'''
page("index.html", SITE, "Kuwait-based supplier of drilling tools, oil field equipment, pipes, valves, PPE, procurement and logistics for the oil and gas sector.", home)

# ---------------- ABOUT ----------------
about = banner("About us","A Kuwait-based supplier for the oil field and drilling sector.","About","hero-pumpjack.jpg") + f'''
<section class="section" id="profile"><div class="wrap split">
 <div class="reveal"><span class="eyebrow">Company profile</span><h2>Who we are</h2>
 <p>{SITE} supplies the oil and gas sector in Kuwait. We source and deliver drilling equipment, oil field supplies, spare parts and safety products for operators, drilling contractors and service companies.</p>
 <p>Our team handles the full cycle: understanding your requirement, sourcing from qualified manufacturers, checking quality, and delivering to your site. We also represent international manufacturers who want a reliable local partner in Kuwait.</p></div>
 <img class="reveal" src="assets/hero-rig.jpg" alt="Drilling rig" loading="lazy" width="1536" height="1024">
</div></section>
<section class="section soft" id="vision-mission"><div class="wrap">
 <div class="head center"><span class="eyebrow">Vision &amp; mission</span><h2>What drives us</h2></div>
 <div class="vm">
  <article class="card reveal">{icon("star")}<h3>Our vision</h3><p>To be a trusted name in oil field and drilling supply in Kuwait and the region.</p></article>
  <article class="card reveal">{icon("rig")}<h3>Our mission</h3><p>To provide dependable, high-quality supplies and responsive service that keep our customers' operations moving.</p></article>
 </div>
</div></section>
<section class="section"><div class="wrap">
 <div class="head center"><span class="eyebrow">Our values</span><h2>How we work</h2></div>
 {cards([("star","Quality","Products sourced to meet recognised industry standards."),("shield","Safety","Safety first in every product we supply and every delivery we make."),("clock","Reliability","Commitments we keep, on time and as specified."),("hand","Integrity","Honest, transparent dealings with every customer and supplier.")],"g4")}
</div></section>
<section class="section dark"><div class="wrap">
 <div class="head center"><span class="eyebrow">Why choose us</span><h2>A supplier you can rely on</h2></div>
 {cards([("search","Quality assurance","Every item checked against your specification before it ships."),("doc","Competitive pricing","Strong sourcing relationships passed on as fair, clear pricing."),("bolt","Fast response","Quick quotations and a team that answers when you call."),("pin","Local presence","Based in Kuwait, close to your operations and your schedule.")],"g4")}
</div></section>'''
page("about.html","About us","Company profile, vision, mission and values of Sama Company for Supply Oil Field & Drilling, Kuwait.",about,"hero-pumpjack.jpg")

# ---------------- SERVICES ----------------
services = banner("Our services","Sourcing, supply, logistics and support for oil field and drilling operations.","Services","hero-logistics.jpg") + f'''
<section class="section"><div class="wrap">
 <div class="head center"><span class="eyebrow">What we do</span><h2>Six ways we support your operations</h2></div>
 {cards(SERVICES,"g3")}
</div></section>
<section class="section soft"><div class="wrap">
 <div class="head center"><span class="eyebrow">How it works</span><h2>From enquiry to delivery</h2></div>
 <div class="grid g4 steps">
  <article class="card reveal"><h3>Send your requirement</h3><p>Share your item list, specs or drawings by email.</p></article>
  <article class="card reveal"><h3>Get a quotation</h3><p>We confirm availability, price and lead time.</p></article>
  <article class="card reveal"><h3>We source &amp; inspect</h3><p>Items are procured and checked against your spec.</p></article>
  <article class="card reveal"><h3>Delivered to site</h3><p>Shipped, cleared and delivered with full documents.</p></article>
 </div>
</div></section>'''
page("services.html","Services","Procurement, oil field supply, drilling support, logistics, tender support and after-sales service in Kuwait.",services,"hero-logistics.jpg")

# ---------------- PRODUCTS ----------------
def group_html():
    out=[]
    for k,t,d,slugs in PRODUCT_GROUPS:
        rows="".join(f'<li><a href="agencies.html#{sl}"><b>{AG[sl][1]}</b> <span>({AG[sl][3]})</span></a><small>{ln}</small></li>' for sl,ln in slugs)
        out.append(f'<article class="card reveal">{icon(k)}<h3>{t}</h3><p>{d}</p><ul class="by">{rows}</ul></article>')
    return '<div class="grid g2">'+"".join(out)+'</div>'
products = banner("Products","Products from our approved principals, grouped by category.","Products","hero-rig.jpg") + f'''
<section class="section"><div class="wrap">
 <div class="head center"><span class="eyebrow">By agency</span><h2>Products from our principals</h2><p>Each group lists the manufacturer we represent in Kuwait.</p></div>
 {group_html()}
</div></section>
<section class="section soft"><div class="wrap">
 <div class="head center"><span class="eyebrow">General supply</span><h2>Also available from Sama</h2><p>Day-to-day oil field items we source to your specification.</p></div>
 {cards(PRODUCTS,"g3")}
</div></section>
<section class="section"><div class="wrap split">
 <div class="reveal"><span class="eyebrow">Can't find it?</span><h2>We source to your specification</h2>
 <p>Send us a part number, datasheet or photo. Our procurement team will locate the item, confirm it matches your specification, and quote price and lead time.</p>
 <a class="btn btn-navy" href="contact.html">Send a requirement</a></div>
 <img class="reveal" src="assets/hero-pumpjack.jpg" alt="Oil field equipment" loading="lazy" width="1536" height="1024">
</div></section>'''
page("products.html","Products","Wellhead, completion tools, ESP penetrators, valves, level controls, high-pressure pumps, pipes, tubes, castings and cables from Sama's approved principals in Kuwait.",products,"hero-rig.jpg")

# ---------------- AGENCIES ----------------
def by_country():
    return agency_cards(AGENCIES)
agencies = banner("Our agencies","Sama is the approved Kuwait agent for leading international manufacturers.","Agencies","hero-logistics.jpg") + f'''
<section class="section"><div class="wrap">
 <div class="head center"><span class="eyebrow">Approved agencies in Kuwait</span><h2>Our principals</h2><p>{len(AGENCIES)} manufacturers from the U.S.A., Germany, Spain, Saudi Arabia and India.</p></div>
 {by_country()}
</div></section>
<section class="section soft"><div class="wrap">
 <div class="head center"><span class="eyebrow">What we do for principals</span><h2>Your products, supported locally</h2></div>
 {cards([("doc","Tenders &amp; bids","Technical and commercial offers to Kuwait's energy buyers."),("truck","Logistics","Import, customs clearance and site delivery."),("hand","After-sales","Warranty, spares and local follow-up."),("globe","Market access","Direct contact with operators and contractors.")],"g4")}
</div></section>'''
page("agencies.html","Agencies","Approved Kuwait agencies of Sama: Control Flow, TIW, Norriseal, Quick Connectors, Uhde HPT, Schmidt + Clemens, Al Hamrani, Parveen, Suraj, Multimetals, Gemscab, Shalimar Valves and Laxmi Udyog.",agencies,"hero-logistics.jpg")

# ---------------- CLIENTS ----------------
clients = banner("Clients","We serve operators, contractors and industrial facilities across Kuwait.","Clients","hero-pumpjack.jpg") + f'''
<section class="section"><div class="wrap">
 <div class="head center"><span class="eyebrow">Sectors</span><h2>Who we work with</h2></div>
 {tiles()}
</div></section>
<section class="section soft"><div class="wrap">
 <div class="head center"><span class="eyebrow">Our commitment</span><h2>What clients can expect</h2></div>
 {cards([("doc","Clear quotations","Itemised offers with price, lead time and origin."),("search","Specification match","Every item checked against your requirement."),("truck","On-time delivery","Delivery planned around your site schedule."),("hand","One point of contact","A dedicated contact from enquiry to after-sales.")],"g4")}
 <p style="text-align:center;margin-top:34px;color:var(--muted)">Client references are available on request.</p>
</div></section>'''
page("clients.html","Clients","Sectors and clients served by Sama: upstream oil and gas, drilling contractors, oil field service companies and industrial facilities.",clients,"hero-pumpjack.jpg")

# ---------------- PARTNER ----------------
partner = banner("Partner with us","Your local partner for Kuwait's oil, gas and industrial market.","Partner with us","hero-logistics.jpg") + f'''
<section class="section"><div class="wrap split">
 <div class="reveal"><span class="eyebrow">For manufacturers &amp; suppliers</span><h2>Why work with a local partner?</h2>
 <p>Kuwait's energy sector buyers generally work through locally registered companies. Sama gives international manufacturers and suppliers a local presence, so you can bid, supply and support customers in Kuwait.</p>
 <ul class="ticks"><li>Local representation</li><li>Tender participation</li><li>Import &amp; logistics</li><li>After-sales support</li></ul></div>
 <img class="reveal" src="assets/hero-logistics.jpg" alt="Logistics yard" loading="lazy" width="1536" height="1024">
</div></section>
<section class="section soft"><div class="wrap">
 <div class="head center"><span class="eyebrow">What we offer partners</span><h2>How we represent you</h2></div>
 {cards([("doc","Tenders &amp; bids","We prepare and submit technical and commercial offers."),("globe","Market access","Introductions to buyers in oil, gas and industry."),("truck","Logistics","Import, customs clearance and local delivery."),("hand","Customer support","Local follow-up, warranty and spares support.")],"g4")}
</div></section>
<section class="section"><div class="wrap" style="max-width:820px">
 <div class="head center"><span class="eyebrow">Partnership enquiry</span><h2>Tell us about your company</h2><p>Submitting opens your email app with the details filled in.</p></div>
 <form data-mailto="{EMAIL}" data-subject="Partnership enquiry from website">
  <div class="row"><div class="field"><label for="p1">Company name</label><input id="p1" name="company" data-label="Company" required></div>
  <div class="field"><label for="p2">Country</label><input id="p2" name="country" data-label="Country" required></div></div>
  <div class="row"><div class="field"><label for="p3">Contact person</label><input id="p3" name="name" data-label="Contact" required></div>
  <div class="field"><label for="p4">Email</label><input id="p4" type="email" name="email" data-label="Email" required></div></div>
  <div class="field"><label for="p5">Products / brands</label><input id="p5" name="products" data-label="Products"></div>
  <div class="field"><label for="p6">Message</label><textarea id="p6" name="message" rows="5" data-label="Message"></textarea></div>
  <button class="btn btn-gold" type="submit">Send enquiry</button>
 </form>
</div></section>'''
page("partner.html","Partner with us","International manufacturers and suppliers: partner with Sama as your local company in Kuwait for tenders, logistics and support.",partner,"hero-logistics.jpg")

# ---------------- CONTACT ----------------
em_links = "<br>".join(f'<a href="mailto:{e}">{e}</a>' for e in EMAILS)
ph_card = f'<div class="card">{icon("phone")}<div><h3>Call us</h3><a href="tel:{PHONE.replace(" ","")}">{PHONE}</a></div></div>' if PHONE else ""
contact = banner("Contact us","Send us your requirement. We reply with availability and a quotation.","Contact us","hero-rig.jpg") + f'''
<section class="section"><div class="wrap contact-grid">
 <div class="info">
  <div class="card">{icon("pin")}<div><h3>Visit us</h3><p>{ADDRESS}</p></div></div>
  <div class="card">{icon("mail")}<div><h3>Email us</h3>{em_links}</div></div>
  {ph_card}
  <div class="card">{icon("clock")}<div><h3>Working hours</h3><p>{HOURS}</p></div></div>
 </div>
 <form data-mailto="{EMAIL}" data-subject="Enquiry from website" class="card" style="transform:none">
  <h2 style="margin:0 0 18px;color:var(--navy)">Send an enquiry</h2>
  <div class="row"><div class="field"><label for="c1">Full name</label><input id="c1" name="name" data-label="Name" required></div>
  <div class="field"><label for="c2">Company</label><input id="c2" name="company" data-label="Company"></div></div>
  <div class="row"><div class="field"><label for="c3">Email</label><input id="c3" type="email" name="email" data-label="Email" required></div>
  <div class="field"><label for="c4">Phone</label><input id="c4" name="phone" data-label="Phone"></div></div>
  <div class="field"><label for="c5">Subject</label><select id="c5" name="topic" data-label="Topic"><option>Request a quotation</option><option>Product enquiry</option><option>Partnership</option><option>Other</option></select></div>
  <div class="field"><label for="c6">Message</label><textarea id="c6" name="message" rows="5" data-label="Message" required></textarea></div>
  <button class="btn btn-gold" type="submit">Send message</button>
  <p class="note">This opens your email app with your message ready to send.</p>
 </form>
</div></section>
<section class="section soft" style="padding-top:0;background:#fff"><div class="wrap">
 <iframe class="map" src="{MAP}" title="Map of Al Rai near The Avenues Mall, Kuwait" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>
</div></section>'''
page("contact.html","Contact us","Contact Sama Company for Supply Oil Field & Drilling in Al Rai, Kuwait. Email sales for quotations.",contact,"hero-rig.jpg")

# 404 + extras
page("404.html","Page not found","Page not found.", banner("Page not found","The page you're looking for doesn't exist.","404","hero-rig.jpg") + '<section class="section"><div class="wrap" style="text-align:center"><a class="btn btn-navy" href="index.html">Back to home</a></div></section>')
open(os.path.join(OUT,"robots.txt"),"w").write(f"User-agent: *\nAllow: /\nSitemap: {DOMAIN}/sitemap.xml\n")
urls = ["","about","agencies","services","products","clients","partner","contact"]
open(os.path.join(OUT,"sitemap.xml"),"w").write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + "".join(f"  <url><loc>{DOMAIN}/{u}</loc></url>\n" for u in urls) + "</urlset>\n")
print("ok")
