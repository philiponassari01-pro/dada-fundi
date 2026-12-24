"use client"
import { useEffect, useState, useRef } from "react"
import { supabase } from "../supabase"

function RotatablePic({ src, alt, height }) {
  const [angle, setAngle] = useState(0); const [spin, setSpin] = useState(false)
  const drag = useRef(null); const moved = useRef(false)
  useEffect(() => { if (!spin) return; const t = setInterval(() => setAngle(a => a + 3), 30); return () => clearInterval(t) }, [spin])
  const start = x => { drag.current = x; moved.current = false; setSpin(false) }
  const move = x => { if (drag.current === null) return; if (Math.abs(x - drag.current) > 2) moved.current = true; setAngle(a => a + (x - drag.current) * 0.6); drag.current = x }
  return (
    <div className="dress-stage" style={height ? { height, aspectRatio: "auto" } : {}}
      onClick={e => { if (moved.current) e.stopPropagation() }}
      onMouseDown={e => start(e.clientX)} onMouseMove={e => move(e.clientX)} onMouseUp={() => drag.current = null} onMouseLeave={() => drag.current = null}
      onTouchStart={e => start(e.touches[0].clientX)} onTouchMove={e => move(e.touches[0].clientX)} onTouchEnd={() => drag.current = null}>
      <img src={src} alt={alt} draggable={false} style={{ transform: `rotateY(${angle}deg)`, userSelect: "none" }} />
      <div className="spin-controls" onClick={e => e.stopPropagation()}>
        <button onClick={() => setAngle(a => a - 45)}>↺</button>
        <button onClick={() => { if (spin) setAngle(0); setSpin(s => !s) }}>{spin ? "⏸ Stop" : "▶ Spin"}</button>
        <button onClick={() => setAngle(a => a + 45)}>↻</button>
        <button onClick={() => { setAngle(0); setSpin(false) }}>Reset</button>
      </div>
    </div>
  )
}
const InstagramIcon = () => (<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><rect x="2.5" y="2.5" width="19" height="19" rx="5.5" /><circle cx="12" cy="12" r="4.2" /><circle cx="17.4" cy="6.6" r="1.1" fill="currentColor" stroke="none" /></svg>)
const FacebookIcon = () => (<svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor"><path d="M22 12a10 10 0 1 0-11.6 9.9v-7H7.9V12h2.5V9.8c0-2.5 1.5-3.9 3.8-3.9 1.1 0 2.2.2 2.2.2v2.5h-1.3c-1.2 0-1.6.8-1.6 1.6V12h2.8l-.4 2.9h-2.4v7A10 10 0 0 0 22 12z" /></svg>)
const TikTokIcon = () => (<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M19.6 6.3a4.8 4.8 0 0 1-3.5-4.6h-3.4v13.1a2.9 2.9 0 1 1-2-2.7V8.6a6.3 6.3 0 1 0 5.4 6.2V8.1a8 8 0 0 0 4.7 1.5V6.2c-.4 0-.8 0-1.2.1z" /></svg>)
const WhatsAppIcon = () => (<svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.2 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.4-.7-2.9-1.2-4.7-4.1-4.9-4.3-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .6l-.4.6-.4.5c-.1.1-.3.3-.1.6.2.3.8 1.4 1.8 2.2 1.2 1.1 2.3 1.5 2.6 1.6.3.1.5.1.7-.1l1-1.2c.2-.3.4-.2.7-.1l2.1 1c.3.2.5.3.6.4 0 .1 0 .7-.2 1.3z" /></svg>)

const TEXT = {
  sw: { about:"About", gallery:"Gallery", bookings:"Miadi", contact:"Contact", search:"Tafuta gauni au occasion...", hero1:"Uzuri", hero2:"Unaoshonwa", hero3:"Kwa Ajili Yako.", heroSub:"Mavazi ya kipekee, yaliyobuniwa kwa ustadi na kushonwa kwa upendo.", fittingBtn:"PANGA MIADI", signature:"Ubunifu wako. Mshono wetu. Uzuri wako.", edit:"THE DADA FUNDI EDIT", editTitle:"Ubunifu unaokutambulisha.", editSub:"Chagua muonekano unaoendana na siku yako. Kila design ina nafasi ya kuonesha haiba yako.", all:"Yote ✨", drag:"👆 Buruta picha kuzungusha", like:"❤️ Napenda Hii +", loading:"Tunapakia mavazi...", empty:"Hakuna design iliyolingana na utafutaji wako.", atelier:"INSIDE THE ATELIER", atelierTitle:"Uzuri huanzia kwenye", atelierEm:"maelezo.", atelierSub:"Safari ya vazi lako hujengwa hatua kwa hatua, kwa umakini, mawasiliano na ufundi.", storyTitle:"Kila mshono una hadithi yake.", story1:"Dada Fundi ni atelier ya ubunifu na ushonaji inayokusaidia kuvaa kwa kujiamini kwenye siku zako za kipekee. Tunajali umbo, kitambaa, vipimo na umaliziaji ili kila vazi lihisi kuwa lako kweli.", story2:"Kuanzia Harusi na Send Off hadi Kitchen Party na mitoko, tunaanza kwa kusikiliza unachotaka kisha tunakusaidia kukibadilisha kuwa vazi lenye upekee.", talk:"ZUNGUMZA NA FUNDI ↗", bookTitle:"📅 Panga Miadi Yako", bookSub:"Jaza fomu. Weka email au WhatsApp, angalau moja.", name:"👩 Jina Lako *", whatsapp:"📞 WhatsApp", email:"✉️ Email", contactHint:"Jaza angalau moja: WhatsApp au Email", dress:"👗 Aina ya Gauni", fitting:"📅 Tarehe ya Miadi *", time:"🕐 Saa ya Miadi", event:"🎉 Shughuli *", notes:"💬 Maelezo", send:"Tuma Miadi 💬", sending:"Inatuma... ⏳", saved:"♡ Ulizohifadhi", noSaved:"Bado hujahifadhi design. Gusa moyo kwenye gauni unalolipenda.", chosen:"❤️ Uliyochagua", noChosen:"Bado hujachagua gauni.", askWa:"Uliza kwa WhatsApp 💬", saveDesign:"♡ Hifadhi Design", savedDesign:"♥ Imehifadhiwa — Ondoa", addChosen:"❤️ Napenda Hii, Weka Kwenye Chaguo", askDress:"Uliza kuhusu gauni", reminder:"⏰ Weka Reminder Dakika 30 Kabla", thanks:"✅ Asante", bookAgain:"Panga Miadi Nyingine", appointment:"Miadi" },
  en: { about:"About", gallery:"Gallery", bookings:"Appointments", contact:"Contact", search:"Search a dress or occasion...", hero1:"Beauty", hero2:"Tailored", hero3:"Just For You.", heroSub:"Unique garments, designed with skill and sewn with love.", fittingBtn:"ARRANGE APPOINTMENT", signature:"Your design. Our stitch. Your beauty.", edit:"THE DADA FUNDI EDIT", editTitle:"Design that expresses you.", editSub:"Choose a look that suits your day. Every design has room to show your personality.", all:"All ✨", drag:"👆 Drag the picture to rotate", like:"❤️ I Like This +", loading:"Loading dresses...", empty:"No design matches your search.", atelier:"INSIDE THE ATELIER", atelierTitle:"Beauty begins with", atelierEm:"the details.", atelierSub:"Your garment journey is built step by step, with care, communication and craftsmanship.", storyTitle:"Every stitch has its story.", story1:"Dada Fundi is a design and tailoring atelier that helps you dress with confidence on your special days. We care about shape, fabric, measurements and finishing so every garment truly feels yours.", story2:"From weddings and send-offs to kitchen parties and outings, we start by listening to what you want, then help turn it into a unique garment.", talk:"TALK TO THE TAILOR ↗", bookTitle:"📅 Arrange Your Appointment", bookSub:"Fill the form. Add email or WhatsApp, at least one.", name:"👩 Your Name *", whatsapp:"📞 WhatsApp", email:"✉️ Email", contactHint:"Fill at least one: WhatsApp or Email", dress:"👗 Dress Type", fitting:"📅 Appointment Date *", time:"🕐 Appointment Time", event:"🎉 Event *", notes:"💬 Notes", send:"Send Appointment 💬", sending:"Sending... ⏳", saved:"♡ Saved Designs", noSaved:"You have not saved a design yet. Tap the heart on a dress you like.", chosen:"❤️ Your Choices", noChosen:"You have not chosen a dress yet.", askWa:"Ask on WhatsApp 💬", saveDesign:"♡ Save Design", savedDesign:"♥ Saved — Remove", addChosen:"❤️ I Like This, Add to Choices", askDress:"Ask about this dress", reminder:"⏰ Set Reminder 30 Minutes Before", thanks:"✅ Thank you", bookAgain:"Arrange Another Appointment", appointment:"Appointment" }
}
const CARD_DEFAULTS = {
  sw: [["Wazo na ubunifu","Tunasikiliza unachopenda na kupanga muonekano unaoendana na tukio lako."],["Vitambaa na rangi","Tunachagua muundo, rangi na kitambaa kulingana na design yako."],["Vipimo na miadi","Tunazingatia vipimo na marekebisho ili vazi likae vizuri mwilini."],["Ushonaji","Kila sehemu ya vazi hushughulikiwa kwa umakini wa mshono na umbo."],["Umaliziaji","Tunakagua maelezo ya mwisho kabla ya vazi lako kuwa tayari."]],
  en: [["Idea and design","We listen to what you like and plan a look for your event."],["Fabric and colour","We choose style, colour and fabric for your design."],["Measurements and appointment","We focus on measurements and adjustments for a good fit."],["Sewing","Every part is handled with care for stitch and shape."],["Finishing","We check final details before your garment is ready."]]
}

export default function Home() {
  const [lang, setLang] = useState("sw"); const t = TEXT[lang]
  const [content, setContent] = useState({})
  const c = (key, fallback) => content[`${key}_${lang}`] || fallback
  const [products, setProducts] = useState([]); const [cart, setCart] = useState([])
  const [cat, setCat] = useState("All"); const [search, setSearch] = useState("")
  const [showCart, setShowCart] = useState(false); const [selected, setSelected] = useState(null); const [showTips, setShowTips] = useState(false)
  const [savedIds, setSavedIds] = useState([]); const [savedReady, setSavedReady] = useState(false); const [showSaved, setShowSaved] = useState(false); const [menuOpen, setMenuOpen] = useState(false)
  const [name, setName] = useState(""); const [phone, setPhone] = useState(""); const [email, setEmail] = useState("")
  const [dressType, setDressType] = useState("Harusi"); const [fittingDate, setFittingDate] = useState("")
  const [fittingTime, setFittingTime] = useState("10:00"); const [eventDate, setEventDate] = useState("")
  const [notes, setNotes] = useState(""); const [bookingDone, setBookingDone] = useState(false)
  const [errors, setErrors] = useState({}); const [submitting, setSubmitting] = useState(false); const [productsLoading, setProductsLoading] = useState(true)

  useEffect(() => { try { setSavedIds(JSON.parse(window.localStorage.getItem("dada-fundi-saved") || "[]")); setLang(window.localStorage.getItem("dada-fundi-lang") || "sw") } catch {} setSavedReady(true) }, [])
  useEffect(() => { if (savedReady) { try { window.localStorage.setItem("dada-fundi-saved", JSON.stringify(savedIds)); window.localStorage.setItem("dada-fundi-lang", lang) } catch {} } }, [savedIds, savedReady, lang])
  useEffect(() => { let active = true; supabase.from("products").select("id,name,cat,event,img,rating").order("id", { ascending: true }).then(({ data, error }) => { if (!active) return; if (error) console.error(error); setProducts(data || []); setProductsLoading(false) }); return () => { active = false } }, [])
  useEffect(() => { let active = true; supabase.from("site_content").select("content").eq("id", 1).single().then(({ data }) => { if (active && data?.content) setContent(data.content) }); return () => { active = false } }, [])

  const filtered = products.filter(p => (cat === "All" || p.cat === cat || p.event === cat) && [p.name, p.cat, p.event].some(v => (v || "").toLowerCase().includes(search.toLowerCase())))
  const whatsappMsg = encodeURIComponent(`Habari Dada Fundi! Napenda mavazi haya:\n${cart.map(i => `- ${i.name} (${i.event || i.cat || ""}) x${i.qty}`).join("\n")}\nNaomba maelezo zaidi.`)
  const pad = n => String(n).padStart(2, "0")
  const dateStr = d => `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`
  const todayStr = dateStr(new Date())
  const nextSlot = () => { const d = new Date(Date.now() + 30*60000); d.setSeconds(0,0); d.setMinutes(Math.ceil(d.getMinutes()/30)*30); return `${pad(d.getHours())}:${pad(d.getMinutes())}` }
  const minTime = fittingDate === todayStr ? nextSlot() : "08:00"
  const openPicker = e => { try { e.currentTarget.showPicker?.() } catch {} }
  const stars = r => { const n = Math.min(5, Math.max(0, Number(r) || 5)); return "★".repeat(n) + "☆".repeat(5 - n) }
  const addToCart = p => { const f = cart.find(i => i.id === p.id); if (f) setCart(cart.map(i => i.id === p.id ? { ...i, qty: i.qty + 1 } : i)); else setCart([...cart, { ...p, qty: 1 }]) }
  const toggleSaved = p => setSavedIds(ids => ids.includes(p.id) ? ids.filter(id => id !== p.id) : [...ids, p.id])
  const savedProducts = products.filter(p => savedIds.includes(p.id))
  const scrollTo = id => { setMenuOpen(false); document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }) }
  const logo = "https://qtfvkqzawapgmhpahbxp.supabase.co/storage/v1/object/public/products/pic2.png"
  const heroImage = content.hero_image || "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=1200&q=85"

  const chooseFittingDate = value => {
    setFittingDate(value); setErrors({ ...errors, fittingDate: "", fittingTime: "" })
    if (value === todayStr) { const slot = nextSlot(); if (fittingTime < slot) setFittingTime(slot) }
  }
  const validateBooking = () => {
    const e = {}; const cleanName = name.trim().replace(/\s+/g, " "); const cleanPhone = phone.replace(/[\s-]/g, ""); const cleanEmail = email.trim().toLowerCase()
    if (cleanName.length < 3) e.name = lang === "sw" ? "Andika jina kamili" : "Enter your full name"
    else if (!/^[A-Za-zÀ-ÿ' ]+$/.test(cleanName)) e.name = lang === "sw" ? "Jina liwe herufi tu" : "Name must be letters only"
    if (!cleanPhone && !cleanEmail) e.contact = t.contactHint
    if (cleanPhone && !/^(?:\+255|255|0)(6|7)\d{8}$/.test(cleanPhone)) e.phone = "Mfano: 0764073485"
    if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail)) e.email = lang === "sw" ? "Email si sahihi" : "Email is not valid"
    if (!fittingDate) e.fittingDate = lang === "sw" ? "Chagua tarehe ya miadi" : "Choose appointment date"
    else if (fittingDate < todayStr) e.fittingDate = lang === "sw" ? "Tarehe imepita" : "Date has passed"
    if (!eventDate) e.eventDate = lang === "sw" ? "Chagua tarehe ya shughuli" : "Choose event date"
    else if (fittingDate && eventDate < fittingDate) e.eventDate = lang === "sw" ? "Shughuli iwe baada ya miadi" : "Event must be after appointment"
    if (!fittingTime) e.fittingTime = lang === "sw" ? "Chagua saa ya miadi" : "Choose appointment time"
    else if (fittingTime < "08:00" || fittingTime > "19:00") e.fittingTime = "08:00 - 19:00"
    else if (fittingDate === todayStr && fittingTime < nextSlot()) e.fittingTime = lang === "sw" ? `Leo chagua kuanzia ${nextSlot()} (dakika 30 kutoka sasa)` : `Today choose from ${nextSlot()} (30 minutes from now)`
    setErrors(e); return Object.keys(e).length === 0 ? { cleanName, cleanPhone, cleanEmail } : null
  }
  const scheduleReminder = () => {
    const when = new Date(`${fittingDate}T${fittingTime}:00`).getTime() - 30*60000
    const delay = when - Date.now()
    if ("Notification" in window && delay > 0 && delay < 2147483647) {
      Notification.requestPermission().then(p => {
        if (p === "granted") setTimeout(() => new Notification("Dada Fundi 👗", { body: lang === "sw" ? `Miadi yako ni baada ya dakika 30, saa ${fittingTime}` : `Your appointment is in 30 minutes, at ${fittingTime}` }), delay)
      })
    }
  }
  const downloadReminder = () => {
    const start = new Date(`${fittingDate}T${fittingTime}:00`); const end = new Date(start.getTime() + 60*60000)
    const fmt = d => d.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z"
    const ics = ["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Dada Fundi//Appointment//EN","BEGIN:VEVENT",`UID:${Date.now()}@dadafundi`,`DTSTAMP:${fmt(new Date())}`,`DTSTART:${fmt(start)}`,`DTEND:${fmt(end)}`,"SUMMARY:Appointment - Dada Fundi","LOCATION:Dar es Salaam","DESCRIPTION:Miadi na Dada Fundi. Simu 0764073485","BEGIN:VALARM","TRIGGER:-PT30M","ACTION:DISPLAY","DESCRIPTION:Miadi Dada Fundi baada ya dakika 30","END:VALARM","END:VEVENT","END:VCALENDAR"].join("\r\n")
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" })); a.download = "dada-fundi-appointment.ics"; a.click(); URL.revokeObjectURL(a.href)
  }
  const submitBooking = async e => {
    e.preventDefault(); if (submitting) return
    const valid = validateBooking(); if (!valid) { alert(lang === "sw" ? "Rekebisha makosa yenye rangi nyekundu" : "Fix the fields in red"); return }
    setSubmitting(true)
    const phone255 = !valid.cleanPhone ? null : valid.cleanPhone.startsWith("+") ? valid.cleanPhone.slice(1) : valid.cleanPhone.startsWith("0") ? "255" + valid.cleanPhone.slice(1) : valid.cleanPhone
    const fullNotes = [valid.cleanEmail && `Email: ${valid.cleanEmail}`, notes.trim()].filter(Boolean).join(" | ").slice(0,300)
    const { error } = await supabase.from("bookings").insert([{ name: valid.cleanName, phone: phone255, dress_type: dressType, fitting_date: fittingDate, fitting_time: fittingTime, event_date: eventDate, notes: fullNotes, total_amount: 0, amount_paid: 0, payment_status: "Hajailipa" }])
    setSubmitting(false); if (error) { alert((lang === "sw" ? "Miadi imeshindikana: " : "Appointment failed: ") + error.message); return }
    scheduleReminder()
    const msg = encodeURIComponent(`MIADI MPYA - DADA FUNDI\n\nJina: ${valid.cleanName}\nWhatsApp: ${phone255 || "-"}\nEmail: ${valid.cleanEmail || "-"}\nAina: ${dressType}\nTarehe ya Miadi: ${fittingDate} Saa ${fittingTime}\nShughuli: ${eventDate}\nMaelezo: ${notes.trim() || "-"}`)
    window.open(`https://wa.me/255764073485?text=${msg}`, "_blank", "noopener,noreferrer"); setBookingDone(true)
  }
  const labelStyle = { fontWeight: 600, fontSize: 14, display: "block", marginBottom: 6 }
  const errStyle = { color: "#ff3b30", fontSize: 12, display: "block", marginTop: 4 }

  return (
    <div className="site-shell"><div className="site-content">
      <style dangerouslySetInnerHTML={{ __html: `
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,600;0,700;1,500&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
        :root{--bg:#F7F3ED;--card:#FFFDF9;--burgundy:#4A2630;--dark:#21151A;--gold:#B9955B;--gold-soft:#E5D1AA;--ink:#2B2020;--muted:#766B67}
        *{box-sizing:border-box} html{scroll-behavior:smooth} body{margin:0;background:var(--bg);color:var(--ink);font-family:'Plus Jakarta Sans',system-ui,sans-serif;overflow-x:hidden}
        @keyframes fadeUp{from{opacity:0;transform:translateY(30px)}to{opacity:1;transform:none}}
        @keyframes sparkle{0%,100%{opacity:.5;transform:scale(1)}50%{opacity:1;transform:scale(1.18)}}
        @keyframes marquee{from{transform:translateX(0)}to{transform:translateX(-50%)}}
        @keyframes waPulse{0%,100%{box-shadow:0 0 0 0 rgba(37,211,102,.45)}50%{box-shadow:0 0 0 12px rgba(37,211,102,0)}}
        @keyframes logoBgRotate{from{transform:translate(-50%,-50%) rotate(0deg)}to{transform:translate(-50%,-50%) rotate(360deg)}}
        @keyframes logoSlowRotate{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
        @keyframes heartBeat{0%,100%{transform:scale(1)}50%{transform:scale(1.035)}}
        .site-shell{background:var(--bg);position:relative;min-height:100vh}
        .site-shell::before{content:'';position:fixed;left:50%;top:50%;width:min(88vmin,720px);height:min(88vmin,720px);background:url('https://qtfvkqzawapgmhpahbxp.supabase.co/storage/v1/object/public/products/pic2.png') center/contain no-repeat;opacity:.055;pointer-events:none;z-index:0;animation:logoBgRotate 90s linear infinite}
        .site-content{background:transparent;position:relative;z-index:1;min-height:100vh}
        .anim-fade{animation:fadeUp .8s ease both}.anim-sparkle{display:inline-block;animation:sparkle 1.6s ease-in-out infinite}
        .top-sticky{position:sticky;top:0;z-index:60;box-shadow:0 8px 30px rgba(20,12,15,.14)}
        .marquee-bar{background:var(--burgundy);color:#fff;overflow:hidden;padding:8px 0}
        .marquee-track{display:flex;gap:50px;white-space:nowrap;width:max-content;animation:marquee 24s linear infinite}
        .site-header{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:13px clamp(16px,5vw,64px);background:rgba(33,21,26,.98);backdrop-filter:blur(14px);border-bottom:1px solid rgba(229,209,170,.3)}
        .brand-lockup{display:flex;align-items:center;gap:9px;text-decoration:none;color:#FFF;min-width:0}
        .brand-lockup img{width:54px;height:48px;object-fit:contain;flex-shrink:0}
        .brand-title{font-family:'Cormorant Garamond',serif;font-size:1.3rem;font-weight:700;letter-spacing:.07em;white-space:nowrap;line-height:1}
        .brand-sub{font-size:8px;color:var(--gold-soft);letter-spacing:1.8px;white-space:nowrap}
        .desktop-nav{display:flex;align-items:center;gap:clamp(16px,2.6vw,34px)}
        .desktop-nav a{color:#F7EEE8;text-decoration:none;font-size:11px;letter-spacing:.13em;text-transform:uppercase;font-weight:600}
        .desktop-nav a:hover{color:var(--gold-soft)}
        .header-actions{display:flex;align-items:center;gap:8px;flex-shrink:0}
        .icon-btn{position:relative;display:inline-flex;align-items:center;justify-content:center;width:42px;height:42px;border-radius:999px;border:1px solid rgba(229,209,170,.4);background:rgba(255,255,255,.07);color:var(--gold-soft);cursor:pointer;font-size:16px;transition:.3s}
        .lang-btn{width:auto;padding:0 13px;font-size:11px;font-weight:800;letter-spacing:.08em}
        .badge-count{position:absolute;top:-4px;right:-4px;min-width:18px;height:18px;padding:0 5px;border-radius:999px;background:var(--gold);color:var(--dark);font-size:.7rem;font-weight:800;display:grid;place-items:center}
        .menu-toggle,.mobile-menu,.mobile-actionbar{display:none}
        .hero{position:relative;isolation:isolate;display:grid;grid-template-columns:1.02fr .98fr;align-items:center;gap:clamp(26px,5vw,76px);min-height:clamp(570px,48vw,700px);padding:clamp(58px,7vw,104px) clamp(22px,8vw,118px);background:linear-gradient(115deg,#24171D,#3B222A 55%,#4A2932);color:#fff;overflow:hidden}
        .hero:before{content:'';position:absolute;inset:0;z-index:-1;background:radial-gradient(ellipse at 76% 48%,rgba(210,181,132,.16),transparent 36%),radial-gradient(circle at 12% 15%,rgba(185,149,91,.14),transparent 34%)}
        .hero:after{content:'';position:absolute;z-index:-1;left:-7%;top:8%;width:min(42vw,480px);height:min(42vw,480px);background:url('https://qtfvkqzawapgmhpahbxp.supabase.co/storage/v1/object/public/products/pic2.png') center/contain no-repeat;opacity:.09;filter:grayscale(1) sepia(.25);pointer-events:none;animation:logoSlowRotate 90s linear infinite}
        .hero-copy{position:relative;z-index:1;max-width:610px}
        .hero-eyebrow{font-size:.7rem;letter-spacing:.24em;color:#DFC99F;margin-bottom:22px;font-weight:700}
        .hero h1{margin:0 0 18px;max-width:11ch;font-family:'Cormorant Garamond',serif;font-size:clamp(3.6rem,7vw,6.8rem);line-height:.9;letter-spacing:-.04em;font-weight:600}
        .hero h1 .gold-word{display:block;color:#E4C99B;font-style:italic;font-weight:500}
        .hero-sub{margin:0 0 24px;max-width:36ch;color:#EEE4DD;font-size:1.05rem;line-height:1.8}
        .hero-rating{margin:0 0 28px;color:#D8C29E;font-size:.7rem;letter-spacing:.13em;text-transform:uppercase}
        .rating-stars{color:var(--gold);letter-spacing:.06em}
        .btn-gold{display:inline-flex;align-items:center;justify-content:center;gap:20px;min-width:215px;min-height:54px;padding:15px 24px;border:none;border-radius:2px;background:linear-gradient(135deg,#EAD8B5,#C5A777);color:#2B2020;font:800 10px 'Plus Jakarta Sans';letter-spacing:.16em;cursor:pointer;box-shadow:0 12px 30px rgba(0,0,0,.18);transition:.25s}
        .btn-gold:hover{transform:translateY(-3px)}
        .hero-signature{display:flex;align-items:center;gap:12px;margin-top:28px;color:rgba(246,234,218,.75);font:italic 16px 'Cormorant Garamond',serif}
        .signature-line{width:34px;height:1px;background:#C6A978}
        .hero-visual{position:relative;z-index:1;height:min(58vw,610px);min-height:450px;border:1px solid rgba(229,209,170,.45);padding:10px;background:linear-gradient(145deg,rgba(255,255,255,.18),rgba(255,255,255,.03));box-shadow:24px 24px 0 rgba(185,149,91,.13),0 28px 65px rgba(0,0,0,.2)}
        .hero-visual img{width:100%;height:100%;object-fit:cover;object-position:center 30%;display:block;filter:saturate(.9) contrast(1.03)}
        .hero-visual:after{content:'MADE WITH GRACE';position:absolute;right:-1px;bottom:28px;padding:11px 17px;background:#E5D1AA;color:#2B2020;font-size:9px;letter-spacing:.2em;font-weight:800}
        .search-wrap{max-width:1180px;margin:0 auto;padding:28px 24px 0}
        .search-wrap input{width:100%;max-width:580px;border:1px solid #E2D9CF;border-radius:999px;padding:15px 22px;background:#FFFDF9;font:inherit;outline:none;box-shadow:0 8px 28px rgba(48,35,38,.05)}
        .collection-intro{max-width:1180px;margin:62px auto 0;padding:0 24px;text-align:center}
        .eyebrow{font-size:10px;letter-spacing:.22em;text-transform:uppercase;color:#9B8055;font-weight:800}
        .collection-intro h2{font-family:'Cormorant Garamond',serif;font-size:clamp(2.7rem,5vw,4.2rem);font-weight:600;line-height:1;margin:12px 0;color:#302326}
        .collection-intro p{color:var(--muted);font-size:14px;line-height:1.7;margin:0 auto;max-width:560px}
        .category-bar{display:flex;gap:9px;justify-content:center;padding:28px 24px 30px;flex-wrap:wrap}
        .btn-cat{padding:11px 19px;border-radius:2px;font-size:11px;letter-spacing:.09em;text-transform:uppercase;cursor:pointer;font-family:inherit;transition:.22s}
        .catalog-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,245px),1fr));gap:22px;padding:0 24px 76px;max-width:1180px;margin:0 auto}
        .dress-card{background:var(--card);border-radius:3px;overflow:hidden;border:1px solid #EEE7DF;box-shadow:0 8px 28px rgba(40,27,25,.06);cursor:pointer;transition:.35s}
        .dress-card:hover{transform:translateY(-6px);box-shadow:0 20px 42px rgba(40,27,25,.13)}
        .dress-stage{position:relative;aspect-ratio:4/5;background:#EEE8E1;overflow:hidden;perspective:900px;cursor:grab;touch-action:pan-y}
        .dress-stage img{width:100%;height:100%;object-fit:cover;display:block}
        .spin-controls{position:absolute;left:50%;bottom:10px;transform:translateX(-50%);display:inline-flex;gap:5px;padding:5px 8px;border-radius:999px;background:rgba(33,21,26,.6);backdrop-filter:blur(8px);z-index:3}
        .spin-controls button{border:0;background:transparent;color:#FFF;font-size:.75rem;font-weight:600;padding:4px 7px;border-radius:999px;cursor:pointer;font-family:inherit}
        .save-design{position:absolute;top:12px;right:12px;z-index:4;width:42px;height:42px;border:1px solid rgba(255,255,255,.7);border-radius:50%;background:rgba(33,21,26,.78);color:#fff;font-size:20px;display:grid;place-items:center;cursor:pointer}
        .save-design[aria-pressed="true"]{background:#F7EEE8;color:#8C2943}
        .dress-body{padding:18px 17px 20px;text-align:center}
        .dress-body h3{font-family:'Cormorant Garamond',serif;font-size:1.75rem;font-weight:600;margin:6px 0 4px;color:#302326}
        .btn-dark{cursor:pointer;font-family:inherit;transition:.25s}
        .atelier-section{margin:12px 0 76px;padding:88px max(24px,calc((100vw - 1120px)/2));background:rgba(240,233,225,.92);position:relative;overflow:hidden;scroll-margin-top:110px}
        .atelier-heading{max-width:700px;margin-bottom:38px}
        .atelier-heading h2{font-family:'Cormorant Garamond',serif;font-size:clamp(2.8rem,5.2vw,4.6rem);max-width:12ch;line-height:.92;margin:10px 0}
        .atelier-heading h2 em{color:#A78354;font-weight:500}
        .atelier-heading p{color:var(--muted);line-height:1.8;max-width:47ch}
        .atelier-grid{display:grid;grid-template-columns:repeat(5,1fr);gap:1px;background:rgba(99,70,59,.16);border:1px solid rgba(99,70,59,.16)}
        .atelier-card{min-height:265px;padding:25px 19px;background:#F7F2EC;display:flex;flex-direction:column;transition:.3s}
        .atelier-card:hover{background:#FFFAF3;transform:translateY(-5px)}
        .atelier-card-feature{background:#432A32;color:#F7EEE6}
        .atelier-number{font-size:10px;letter-spacing:.18em;color:#A78354;font-weight:800}
        .atelier-symbol{font:34px 'Cormorant Garamond',serif;color:#A78354;margin:24px 0 16px}
        .atelier-card h3{font:600 1.55rem/1.05 'Cormorant Garamond',serif;margin:0 0 12px}
        .atelier-card p{font-size:12px;line-height:1.75;color:var(--muted);margin:0}
        .atelier-card-feature p{color:#D9C9C0}
        .atelier-rule{width:28px;height:1px;background:#B99A6C;margin-top:auto}
        .atelier-note{display:flex;justify-content:space-between;gap:24px;padding-top:25px}
        .atelier-note span{font-size:9px;letter-spacing:.2em;color:#9B8055;font-weight:800}
        .atelier-note p{font:italic 1.45rem 'Cormorant Garamond',serif;color:#4A3036;margin:0}
        .about-section{background:#2D2025;color:#F8EEE5;padding:84px 24px;margin-bottom:76px;scroll-margin-top:110px}
        .about-inner{max-width:1080px;margin:auto;display:grid;grid-template-columns:.85fr 1.15fr;align-items:center;gap:56px}
        .about-mark{position:relative;min-height:350px;display:grid;place-items:center;background:linear-gradient(145deg,#4A2D37,#261B20);border:1px solid rgba(229,209,170,.24);overflow:hidden}
        .about-mark:before{content:'';position:absolute;inset:0;background:url('https://qtfvkqzawapgmhpahbxp.supabase.co/storage/v1/object/public/products/pic2.png') center/contain no-repeat;opacity:.13;animation:logoSlowRotate 110s linear infinite}
        .heart-logo{position:relative;width:min(78%,340px);aspect-ratio:1;margin:auto;z-index:1;animation:heartBeat 3.2s ease-in-out infinite;filter:drop-shadow(0 24px 38px rgba(0,0,0,.32))}
        .heart-logo svg{position:absolute;inset:0;width:100%;height:100%}
        .heart-logo img{position:absolute;left:50%;top:42%;transform:translate(-50%,-50%);width:52%;height:38%;object-fit:contain}
        .about-kicker{color:#D5B985;font-size:10px;letter-spacing:.2em;font-weight:800}
        .about-copy h2{font-family:'Cormorant Garamond',serif;color:#FFF4E9;font-size:clamp(3rem,5.3vw,4.8rem);line-height:.95;margin:12px 0}
        .about-copy p{color:#D7C9C1;line-height:1.85}
        .fitting-panel{max-width:760px;margin:0 auto 85px;padding:clamp(24px,4vw,46px);background:#FFFDF9;border:1px solid #E5D8C8;border-radius:3px;box-shadow:0 25px 75px rgba(48,35,38,.1);scroll-margin-top:115px}
        .section-title{font-family:'Cormorant Garamond',serif}
        .fitting-grid{display:grid;gap:13px}
        @media(min-width:640px){.fitting-grid .two-col{display:grid;grid-template-columns:1fr 1fr;gap:12px}.fitting-grid .three-col{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}}
        .fitting-grid input,.fitting-grid select,.fitting-grid textarea{width:100%;padding:13px 14px;border-radius:2px;border:1px solid #DDD2C7;background:#FFF;font:inherit}
        .fitting-grid input[type="date"],.fitting-grid input[type="time"]{cursor:pointer;min-height:48px}
        .fitting-grid input:focus,.fitting-grid select:focus,.fitting-grid textarea:focus{outline:none;border-color:var(--burgundy);box-shadow:0 0 0 3px rgba(185,149,91,.3)}
        .whatsapp-float{position:fixed;right:22px;bottom:22px;z-index:50;width:58px;height:58px;border-radius:999px;display:grid;place-items:center;background:#25D366;color:#FFF;text-decoration:none;box-shadow:0 10px 24px rgba(37,211,102,.38);animation:waPulse 2.4s infinite}
        .tips-float{position:fixed;left:22px;bottom:22px;z-index:50;width:52px;height:52px;border-radius:999px;border:1px solid rgba(229,209,170,.6);display:grid;place-items:center;background:#38242B;color:#EAD8B4;font-size:24px;font-weight:800;cursor:pointer;box-shadow:0 10px 24px rgba(33,21,26,.35)}
        .tips-backdrop{position:fixed;inset:0;background:rgba(25,14,18,.55);z-index:90;display:flex;align-items:flex-end;justify-content:center;padding:16px}
        .tips-card{background:#FFFDF9;width:min(460px,100%);max-height:88dvh;overflow:auto;border-radius:18px;padding:24px;box-shadow:0 24px 60px rgba(0,0,0,.3);animation:fadeUp .35s ease both}
        .tips-card h3{font-family:'Cormorant Garamond',serif;font-size:30px;margin:0;color:#302326}
        .tips-list{display:grid;gap:12px;margin:14px 0 0;padding:0;list-style:none}
        .tips-list li{display:flex;gap:12px;align-items:flex-start;line-height:1.55;font-size:14px}
        .tips-icon{flex-shrink:0;width:38px;height:38px;border-radius:50%;display:grid;place-items:center;background:#F3E7D3;font-size:18px}
        .zoom-img{animation:fadeUp .3s ease}
        .drawer-backdrop{position:fixed;inset:0;background:rgba(25,14,18,.52);z-index:68}
        .saved-drawer{position:fixed;right:0;top:0;height:100dvh;width:min(420px,92vw);overflow:auto;background:#FFFDF9;z-index:69;padding:22px;box-shadow:-15px 0 45px rgba(0,0,0,.18)}
        footer#footer{background:#21171B;color:#fff;text-align:center;padding:40px 24px 34px;border-top:1px solid rgba(229,209,170,.35);scroll-margin-top:110px}
        @media(max-width:900px){.atelier-grid{grid-template-columns:repeat(2,1fr)}.atelier-card:last-child{grid-column:span 2}}
        @media(max-width:760px){
          .site-header{padding:9px 12px;min-height:64px}.brand-lockup img{width:46px;height:42px}.brand-title{font-size:1.05rem}.brand-sub{font-size:6.5px}
          .desktop-nav,.header-actions .social-jump{display:none}.header-actions{gap:5px}.icon-btn{width:37px;height:37px}.lang-btn{padding:0 10px}
          .menu-toggle{display:inline-flex;align-items:center;justify-content:center;width:38px;height:38px;border:1px solid rgba(229,209,170,.45);border-radius:50%;background:transparent;color:var(--gold-soft);font-size:19px}
          .mobile-menu{display:flex;flex-direction:column;background:#2B171F;padding:8px 18px 14px}
          .mobile-menu a{padding:14px 4px;color:#fff;text-decoration:none;border-bottom:1px solid rgba(229,209,170,.14);font-size:12px;letter-spacing:.13em;text-transform:uppercase;font-weight:600}
          .hero{grid-template-columns:1fr;min-height:0;padding:42px 21px 34px;gap:26px}
          .hero h1{font-size:clamp(3.1rem,14vw,4.5rem);max-width:10ch}.hero-sub{font-size:.96rem}
          .hero-visual{height:auto;aspect-ratio:4/4.7;min-height:0;padding:7px;box-shadow:10px 10px 0 rgba(185,149,91,.13)}
          .search-wrap{padding:18px 16px 0}.collection-intro{margin-top:46px;padding:0 20px}.collection-intro h2{font-size:2.75rem}
          .category-bar{justify-content:flex-start;flex-wrap:nowrap;overflow-x:auto;padding:22px 16px 20px;scrollbar-width:none}.category-bar::-webkit-scrollbar{display:none}
          .btn-cat{flex:0 0 auto;min-height:42px}
          .catalog-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:11px;padding:0 12px 46px}
          .dress-stage{aspect-ratio:3/4}.spin-controls{bottom:6px;padding:3px 4px;gap:1px}.spin-controls button{font-size:9px;padding:5px 6px}
          .save-design{width:34px;height:34px;font-size:17px;top:8px;right:8px}
          .dress-body{padding:12px 9px 14px}.dress-body h3{font-size:1.35rem}
          .atelier-section{padding:62px 18px 54px;margin-bottom:54px}.atelier-heading h2{font-size:3.1rem}
          .atelier-card{min-height:215px;padding:20px 16px}.atelier-card:last-child{min-height:185px}
          .atelier-note{flex-direction:column;gap:8px}
          .about-section{padding:56px 20px}.about-inner{grid-template-columns:1fr;gap:26px}.about-mark{min-height:300px}.heart-logo{width:min(72vw,300px)}.about-copy h2{font-size:3.2rem}
          .fitting-panel{margin:0 14px 92px;padding:24px 16px}
          .fitting-grid .two-col,.fitting-grid .three-col{display:grid;grid-template-columns:1fr;gap:12px}
          .fitting-grid input,.fitting-grid select,.fitting-grid textarea{font-size:16px;min-height:48px}
          .mobile-actionbar{display:grid;grid-template-columns:repeat(2,1fr);position:fixed;left:0;right:0;bottom:0;z-index:55;padding:8px 10px calc(8px + env(safe-area-inset-bottom));background:rgba(35,20,26,.97);border-top:1px solid rgba(229,209,170,.4)}
          .mobile-actionbar button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;min-height:46px;border:0;background:transparent;color:#F8EEE6;font:600 9px 'Plus Jakarta Sans';letter-spacing:.07em}
          .mobile-actionbar button span:first-child{font-size:19px;color:var(--gold-soft)}
          .whatsapp-float{right:13px;bottom:78px;width:50px;height:50px}
          .tips-float{left:13px;bottom:78px;width:48px;height:48px}
          .tips-backdrop{align-items:center}
          footer#footer{padding-bottom:98px}
        }
        @media(max-width:370px){.atelier-grid{grid-template-columns:1fr}.atelier-card:last-child{grid-column:auto}.hero h1{font-size:2.9rem}.brand-sub{display:none}}
        @media(prefers-reduced-motion:reduce){*,*:before,*:after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important}}
      ` }} />

      <div className="top-sticky">
        <div className="marquee-bar"><div className="marquee-track">{[1,2].map(i => <span key={i} style={{ fontWeight: 600, fontSize: 13 }}>{lang === "sw" ? "👗 Karibu Dada Fundi ✨  Pima • Shona • Ng'aa ✨  Harusi • Send Off • Kitchen Party 💃  Panga Miadi Leo 📅  Buruta Picha Kuzungusha 🔄  " : "👗 Welcome to Dada Fundi ✨  Measure • Sew • Shine ✨  Wedding • Send Off • Kitchen Party 💃  Arrange Your Appointment Today 📅  Drag Pictures to Rotate 🔄  "}</span>)}</div></div>
        <header className="site-header">
          <a className="brand-lockup" href="#" aria-label="Dada Fundi homepage">
            <img src={logo} alt="Dada Fundi official logo" fetchpriority="high" />
            <span><span className="brand-title">DADA <span style={{ color: "var(--gold-soft)" }}>FUNDI</span></span><br /><span className="brand-sub">JUJU STITCHES & DESIGNS</span></span>
          </a>
          <nav className="desktop-nav"><a href="#about">{t.about}</a><a href="#gallery">{t.gallery}</a><a href="#booking">{t.bookings}</a><a href="#footer">{t.contact}</a></nav>
          <div className="header-actions">
            <button className="icon-btn lang-btn" onClick={() => setLang(lang === "sw" ? "en" : "sw")}>{lang === "sw" ? "EN" : "SW"}</button>
            <button className="icon-btn social-jump" onClick={() => scrollTo("footer")}>◎</button>
            <button className="icon-btn" onClick={() => scrollTo("booking")}>♧</button>
            <button className="icon-btn" onClick={() => setShowSaved(true)}>♡{savedIds.length > 0 && <span className="badge-count">{savedIds.length}</span>}</button>
            <button className="menu-toggle" aria-expanded={menuOpen} onClick={() => setMenuOpen(v => !v)}>{menuOpen ? "×" : "☰"}</button>
          </div>
        </header>
        {menuOpen && <nav className="mobile-menu"><a href="#about" onClick={() => setMenuOpen(false)}>{t.about}</a><a href="#gallery" onClick={() => setMenuOpen(false)}>{t.gallery}</a><a href="#booking" onClick={() => setMenuOpen(false)}>{t.bookings}</a><a href="#footer" onClick={() => setMenuOpen(false)}>{t.contact}</a></nav>}
      </div>

      <div className="search-wrap"><input placeholder={t.search} value={search} maxLength={50} onChange={e => setSearch(e.target.value)} /></div>

      <section className="hero">
        <div className="hero-copy">
          <div className="hero-eyebrow anim-fade">JUJU STITCHES & DESIGNS · DAR ES SALAAM</div>
          <h1 className="anim-fade" style={{ animationDelay: ".12s" }}>{c("hero1", t.hero1)} <span className="gold-word">{c("hero2", t.hero2)}</span> {c("hero3", t.hero3)}</h1>
          <p className="hero-sub anim-fade" style={{ animationDelay: ".24s" }}>{c("heroSub", t.heroSub)}</p>
          <div className="hero-rating anim-fade" style={{ animationDelay: ".34s" }}><span className="rating-stars">★★★★★</span> &nbsp; Couture · Custom tailoring · Special occasions</div>
          <div className="anim-fade" style={{ animationDelay: ".44s" }}><button className="btn-gold" onClick={() => scrollTo("booking")}>{t.fittingBtn} <span>↗</span></button></div>
          <div className="hero-signature anim-fade" style={{ animationDelay: ".56s" }}><span className="signature-line" /> {t.signature}</div>
        </div>
        <div className="hero-visual anim-fade" style={{ animationDelay: ".2s" }}><img src={heroImage} alt="Elegant couture styling" /></div>
      </section>

      <section id="shop">
        <div className="collection-intro"><span className="eyebrow">{t.edit}</span><h2>{t.editTitle}</h2><p>{t.editSub}</p></div>
        <div className="category-bar">{["All", "Harusi", "Send Off", "Kitchen Party", "Mitoko"].map(catName => (
          <button key={catName} className="btn-cat" aria-pressed={cat === catName} onClick={() => setCat(catName)} style={{ border: cat === catName ? "1px solid var(--gold)" : "1px solid rgba(74,38,48,.25)", background: cat === catName ? "#38242B" : "#fff", color: cat === catName ? "#EAD8B4" : "var(--ink)", fontWeight: 700 }}>{catName === "All" ? t.all : catName}</button>))}
        </div>
        <div className="catalog-grid">{filtered.map((p, i) => (
          <article key={p.id} className="dress-card anim-fade" onClick={() => setSelected(p)} style={{ animationDelay: `${i * 0.1}s` }}>
            <div style={{ position: "relative" }}>
              <RotatablePic src={p.img || logo} alt={p.name || "Dada Fundi design"} />
              <button className="save-design" aria-pressed={savedIds.includes(p.id)} onClick={e => { e.stopPropagation(); toggleSaved(p) }}>{savedIds.includes(p.id) ? "♥" : "♡"}</button>
              <span style={{ position: "absolute", top: 12, left: 12, background: "rgba(255,255,255,.92)", color: "var(--burgundy)", padding: "6px 11px", borderRadius: 999, fontSize: 10, fontWeight: 800, letterSpacing: 1, pointerEvents: "none", zIndex: 2 }}>BY DADA FUNDI</span>
              <span style={{ position: "absolute", top: 62, right: 12, background: "var(--dark)", color: "var(--gold-soft)", padding: "6px 10px", borderRadius: 999, fontSize: 12, fontWeight: 700, pointerEvents: "none", zIndex: 2 }}>★ {(Number(p.rating) || 5).toFixed(1)}</span>
            </div>
            <div className="dress-body">
              <div style={{ color: "var(--burgundy)", fontSize: 11, fontWeight: 800, letterSpacing: 2 }}>🎉 {(p.event || p.cat || "Mitoko").toUpperCase()}</div>
              <h3>{p.name}</h3>
              <div><span className="rating-stars anim-sparkle" style={{ fontSize: 17 }}>{stars(p.rating)}</span> <span style={{ color: "var(--muted)", fontSize: 13 }}>({(Number(p.rating) || 5).toFixed(1)})</span></div>
              <p style={{ fontSize: 11, color: "#aaa", margin: "6px 0 0" }}>{t.drag}</p>
              <button className="btn-dark" onClick={e => { e.stopPropagation(); addToCart(p) }} style={{ marginTop: 12, width: "100%", background: "#38242B", color: "#EAD8B4", border: "1px solid #A98C61", padding: "12px 16px", borderRadius: 2, fontWeight: 700 }}>{t.like}</button>
            </div>
          </article>))}
        </div>
        {!productsLoading && filtered.length === 0 && <p style={{ textAlign: "center", color: "var(--muted)", padding: "0 24px 60px" }}>{t.empty}</p>}
        {productsLoading && <p style={{ textAlign: "center", color: "var(--muted)", paddingBottom: 60 }}>{t.loading}</p>}
      </section>

      <section id="gallery" className="atelier-section">
        <div className="atelier-heading"><span className="eyebrow">{t.atelier}</span><h2>{c("atelierTitle", t.atelierTitle)} <em>{c("atelierEm", t.atelierEm)}</em></h2><p>{c("atelierSub", t.atelierSub)}</p></div>
        <div className="atelier-grid">
          {CARD_DEFAULTS[lang].map(([title, text], i) => (
            <article key={i} className={`atelier-card ${i === 0 ? "atelier-card-feature" : ""}`}>
              <span className="atelier-number">0{i + 1}</span>
              <span className="atelier-symbol">{["✎","✧","⌁","〰","✦"][i]}</span>
              <h3>{c(`card${i + 1}Title`, title)}</h3>
              <p>{c(`card${i + 1}Text`, text)}</p>
              <span className="atelier-rule" />
            </article>
          ))}
        </div>
        <div className="atelier-note"><span>MADE WITH INTENTION</span><p>{lang === "sw" ? "Si vazi tu. Ni namna unavyojisikia unapolivaa." : "Not just a garment. It is how you feel when you wear it."}</p></div>
      </section>

      <section id="about" className="about-section">
        <div className="about-inner">
          <div className="about-mark">
            <div className="heart-logo" aria-label="Dada Fundi logo in a heart">
              <svg viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="heartGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#F7E8EC" /><stop offset="55%" stopColor="#EFCBD5" /><stop offset="100%" stopColor="#DFA9B8" /></linearGradient></defs><path d="M50 88 C20 64 6 47 6 29 C6 14 17 5 30 5 C40 5 47 10 50 18 C53 10 60 5 70 5 C83 5 94 14 94 29 C94 47 80 64 50 88 Z" fill="url(#heartGrad)" stroke="#D5B985" strokeWidth="1.6" /></svg>
              <img src={logo} alt="Dada Fundi official logo" loading="lazy" />
            </div>
          </div>
          <div className="about-copy"><span className="about-kicker">OUR STORY · JUJU STITCHES & DESIGNS</span><h2>{c("storyTitle", t.storyTitle)}</h2><p>{c("story1", t.story1)}</p><p>{c("story2", t.story2)}</p>
            <button className="btn-gold" onClick={() => scrollTo("booking")}>{t.talk}</button></div>
        </div>
      </section>

      <div id="booking" className="fitting-panel anim-fade">
        <h2 className="section-title" style={{ textAlign: "center", fontSize: 40, margin: "0 0 6px" }}>{t.bookTitle}</h2>
        <p style={{ textAlign: "center", color: "var(--muted)" }}>{t.bookSub}</p>
        {bookingDone ? (
          <div style={{ background: "#e6ffe9", padding: 22, borderRadius: 12, textAlign: "center" }}>
            <h3>{t.thanks} {name}!</h3><p>{t.appointment}: <b>{fittingDate} {fittingTime}</b> • {t.event.replace("🎉 ","")}: <b>{eventDate}</b></p>
            <button onClick={downloadReminder} style={{ background: "var(--dark)", color: "#fff", border: 0, padding: "13px 22px", borderRadius: 999, fontWeight: 700, cursor: "pointer" }}>{t.reminder}</button>
            <br /><button className="btn-gold" onClick={() => setBookingDone(false)} style={{ marginTop: 12, minWidth: 0 }}>{t.bookAgain}</button>
          </div>
        ) : (
          <form className="fitting-grid" onSubmit={submitBooking} noValidate>
            <div><label style={labelStyle}>{t.name}</label><input value={name} maxLength={50} autoComplete="name" placeholder="Neema Mushi" onChange={e => { setName(e.target.value.replace(/[^A-Za-zÀ-ÿ' ]/g, "")); setErrors({ ...errors, name: "" }) }} style={errors.name ? { borderColor: "#ff3b30" } : {}} />{errors.name && <small style={errStyle}>{errors.name}</small>}</div>
            <div className="two-col">
              <div><label style={labelStyle}>{t.whatsapp}</label><input type="tel" inputMode="tel" value={phone} maxLength={13} autoComplete="tel" placeholder="0764 073 485" onChange={e => { setPhone(e.target.value.replace(/[^0-9+]/g, "")); setErrors({ ...errors, phone: "", contact: "" }) }} style={errors.phone || errors.contact ? { borderColor: "#ff3b30" } : {}} />{errors.phone && <small style={errStyle}>{errors.phone}</small>}</div>
              <div><label style={labelStyle}>{t.email}</label><input type="email" inputMode="email" value={email} maxLength={80} autoComplete="email" placeholder="neema@email.com" onChange={e => { setEmail(e.target.value); setErrors({ ...errors, email: "", contact: "" }) }} style={errors.email || errors.contact ? { borderColor: "#ff3b30" } : {}} />{errors.email && <small style={errStyle}>{errors.email}</small>}</div>
            </div>
            {errors.contact && <small style={errStyle}>{errors.contact}</small>}
            <div><label style={labelStyle}>{t.dress}</label><select value={dressType} onChange={e => setDressType(e.target.value)}><option>Harusi</option><option>Send Off</option><option>Kitchen Party</option><option>Mitoko</option><option>Mwingine</option></select></div>
            <div className="three-col">
              <div><label style={labelStyle}>{t.fitting}</label><input type="date" min={todayStr} value={fittingDate} onClick={openPicker} onFocus={openPicker} onChange={e => chooseFittingDate(e.target.value)} style={errors.fittingDate ? { borderColor: "#ff3b30" } : {}} />{errors.fittingDate && <small style={errStyle}>{errors.fittingDate}</small>}</div>
              <div><label style={labelStyle}>{t.time}</label><input type="time" step="1800" min={minTime} max="19:00" value={fittingTime} onClick={openPicker} onFocus={openPicker} onChange={e => { setFittingTime(e.target.value); setErrors({ ...errors, fittingTime: "" }) }} style={errors.fittingTime ? { borderColor: "#ff3b30" } : {}} />{errors.fittingTime && <small style={errStyle}>{errors.fittingTime}</small>}{fittingDate === todayStr && !errors.fittingTime && <small style={{ color: "var(--muted)", fontSize: 12, display: "block", marginTop: 4 }}>{lang === "sw" ? `Leo kuanzia ${minTime}` : `Today from ${minTime}`}</small>}</div>
              <div><label style={labelStyle}>{t.event}</label><input type="date" min={fittingDate || todayStr} value={eventDate} onClick={openPicker} onFocus={openPicker} onChange={e => { setEventDate(e.target.value); setErrors({ ...errors, eventDate: "" }) }} style={errors.eventDate ? { borderColor: "#ff3b30" } : {}} />{errors.eventDate && <small style={errStyle}>{errors.eventDate}</small>}</div>
            </div>
            <div><label style={labelStyle}>{t.notes} <span style={{ color: "#999", fontWeight: 400 }}>({notes.length}/300)</span></label><textarea maxLength={300} style={{ height: 78 }} value={notes} onChange={e => setNotes(e.target.value)} placeholder={lang === "sw" ? "Rangi, vipimo maalum..." : "Colour, special measurements..."} /></div>
            <button type="submit" disabled={submitting} style={{ background: "#38242B", color: "#EAD8B4", border: "1px solid #A98C61", padding: 16, borderRadius: 2, fontWeight: 800, fontSize: 15, cursor: "pointer", opacity: submitting ? .6 : 1 }}>{submitting ? t.sending : t.send}</button>
          </form>
        )}
      </div>

      {selected && (
        <div onClick={() => setSelected(null)} style={{ position: "fixed", inset: 0, background: "rgba(33,21,26,.9)", zIndex: 80, display: "flex", alignItems: "center", justifyContent: "center", padding: 18, overflowY: "auto" }}>
          <div className="zoom-img dress-card" onClick={e => e.stopPropagation()} style={{ maxWidth: 500, width: "100%", position: "relative", cursor: "default" }}>
            <button onClick={() => setSelected(null)} aria-label="Close" style={{ position: "absolute", top: 12, right: 12, background: "#fff", border: "none", fontSize: 20, width: 38, height: 38, borderRadius: "50%", cursor: "pointer", zIndex: 5 }}>✕</button>
            <RotatablePic src={selected.img || logo} alt={selected.name || "Dada Fundi design"} height={480} />
            <div className="dress-body" style={{ padding: 22 }}>
              <div style={{ color: "var(--burgundy)", fontWeight: 800, letterSpacing: 2, fontSize: 12 }}>🎉 {(selected.event || selected.cat || "Mitoko").toUpperCase()}</div>
              <h3 style={{ fontSize: 32 }}>{selected.name}</h3>
              <div><span className="rating-stars anim-sparkle" style={{ fontSize: 21 }}>{stars(selected.rating)}</span> <span style={{ color: "var(--muted)", fontSize: 13 }}>({(Number(selected.rating) || 5).toFixed(1)})</span></div>
              <button onClick={() => toggleSaved(selected)} aria-pressed={savedIds.includes(selected.id)} style={{ marginTop: 14, width: "100%", padding: 13, border: "1px solid #B9955B", background: "#FFFDF9", color: "#4A2630", borderRadius: 2, fontWeight: 700, cursor: "pointer" }}>{savedIds.includes(selected.id) ? t.savedDesign : t.saveDesign}</button>
              <button className="btn-dark" onClick={() => { addToCart(selected); setSelected(null) }} style={{ marginTop: 10, width: "100%", background: "#38242B", color: "#EAD8B4", border: "1px solid #A98C61", padding: 15, borderRadius: 2, fontWeight: 800 }}>{t.addChosen}</button>
            </div>
          </div>
        </div>
      )}

      {showCart && (
        <div className="anim-fade" style={{ position: "fixed", top: 0, right: 0, width: 360, maxWidth: "92vw", height: "100dvh", background: "#fff", padding: 24, zIndex: 85, overflowY: "auto", boxShadow: "-10px 0 30px rgba(0,0,0,.2)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><h2 className="section-title" style={{ fontSize: 34 }}>{t.chosen}</h2><button onClick={() => setShowCart(false)} style={{ border: "none", background: "none", fontSize: 22, cursor: "pointer" }}>✕</button></div>
          {cart.length === 0 && <p style={{ color: "var(--muted)" }}>{t.noChosen}</p>}
          {cart.map(i => <div key={i.id} style={{ display: "flex", gap: 12, marginBottom: 16, alignItems: "center" }}>
            <img src={i.img || logo} alt={i.name} style={{ width: 62, height: 76, objectFit: "cover", borderRadius: 3 }} />
            <div style={{ flex: 1 }}><b>{i.name}</b><div style={{ color: "var(--burgundy)", fontSize: 13 }}>🎉 {i.event || i.cat}</div><div className="rating-stars" style={{ fontSize: 13 }}>{stars(i.rating)}</div></div>
            <button onClick={() => setCart(cart.filter(x => x.id !== i.id))} style={{ border: "none", background: "none", cursor: "pointer" }}>🗑️</button></div>)}
          <hr /><a href={`https://wa.me/255764073485?text=${whatsappMsg}`} target="_blank" rel="noreferrer" style={{ display: "block", textAlign: "center", background: "#25D366", color: "#fff", padding: 15, borderRadius: 3, fontWeight: 800, textDecoration: "none" }}>{t.askWa}</a>
        </div>
      )}

      {showSaved && <>
        <div className="drawer-backdrop" onClick={() => setShowSaved(false)} />
        <aside className="saved-drawer"><div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><h2 className="section-title" style={{ margin: 0, fontSize: 34 }}>{t.saved}</h2><button onClick={() => setShowSaved(false)} style={{ border: 0, background: "transparent", fontSize: 25, cursor: "pointer" }}>×</button></div>
          {savedProducts.length === 0 ? <p style={{ color: "var(--muted)", lineHeight: 1.7 }}>{t.noSaved}</p>
          : savedProducts.map(p => <div key={p.id} style={{ display: "flex", gap: 12, alignItems: "center", padding: "14px 0", borderBottom: "1px solid #EEE5DC" }}>
              <img src={p.img || logo} alt={p.name} loading="lazy" style={{ width: 68, height: 84, objectFit: "cover", borderRadius: 3 }} />
              <div style={{ flex: 1 }}><b>{p.name}</b><div style={{ color: "var(--muted)", fontSize: 12 }}>{p.event || p.cat}</div>
                <button onClick={() => { addToCart(p); setShowSaved(false); setShowCart(true) }} style={{ marginTop: 8, border: 0, background: "#4A2630", color: "#fff", padding: "8px 11px", borderRadius: 2, cursor: "pointer" }}>{t.askDress}</button></div>
              <button onClick={() => toggleSaved(p)} style={{ border: 0, background: "transparent", color: "#8C2943", fontSize: 20, cursor: "pointer" }}>♥</button></div>)}
        </aside></>}

      <button className="tips-float" aria-label={lang === "sw" ? "Msaada" : "Help"} onClick={() => setShowTips(true)}>?</button>
      {showTips && (
        <div className="tips-backdrop" onClick={() => setShowTips(false)}>
          <div className="tips-card" onClick={e => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h3>{lang === "sw" ? "Jinsi ya Kutumia" : "How to Use"}</h3>
              <button onClick={() => setShowTips(false)} aria-label="Close" style={{ border: 0, background: "transparent", fontSize: 24, cursor: "pointer" }}>×</button>
            </div>
            <ul className="tips-list">
              <li><span className="tips-icon">👆</span>{lang === "sw" ? "Buruta picha ya gauni kuizungusha, au bonyeza Spin. Ukibonyeza Stop inarudi kama ilivyokuwa." : "Drag a dress picture to rotate it, or tap Spin. Tap Stop and it returns to normal."}</li>
              <li><span className="tips-icon">♡</span>{lang === "sw" ? "Gusa moyo kuhifadhi design unayoipenda, utaziona kwenye Hifadhi." : "Tap the heart to save a design you like. Find them under Saved."}</li>
              <li><span className="tips-icon">❤️</span>{lang === "sw" ? "Bonyeza Napenda Hii kuweka gauni kwenye chaguo lako." : "Tap I Like This to add a dress to your choices."}</li>
              <li><span className="tips-icon">📅</span>{lang === "sw" ? "Panga Miadi: jaza jina, WhatsApp au email, tarehe na saa ya miadi." : "Arrange an appointment: add your name, WhatsApp or email, date and time."}</li>
              <li><span className="tips-icon">🌐</span>{lang === "sw" ? "Bonyeza EN juu kubadilisha lugha kwenda English." : "Tap SW at the top to change the language to Kiswahili."}</li>
              <li><span className="tips-icon">💬</span>{lang === "sw" ? "WhatsApp ya kijani ni ya kuuliza moja kwa moja." : "The green WhatsApp button is for asking us directly."}</li>
            </ul>
            <button className="btn-gold" onClick={() => setShowTips(false)} style={{ width: "100%", marginTop: 20, minWidth: 0 }}>{lang === "sw" ? "NIMELEWA ✓" : "GOT IT ✓"}</button>
          </div>
        </div>
      )}

      <nav className="mobile-actionbar"><button onClick={() => scrollTo("booking")}><span>◷</span><span>{lang === "sw" ? "MIADI" : "APPOINTMENT"}</span></button><button onClick={() => setShowSaved(true)}><span>♡{savedIds.length > 0 ? ` ${savedIds.length}` : ""}</span><span>{lang === "sw" ? "HIFADHI" : "SAVED"}</span></button></nav>
      <a href="https://wa.me/255764073485" target="_blank" rel="noreferrer" className="whatsapp-float" aria-label="WhatsApp Dada Fundi"><WhatsAppIcon /></a>

      <footer id="footer">
        <img src={logo} alt="Dada Fundi official logo" loading="lazy" style={{ width: 114, height: 70, objectFit: "contain", border: "1px solid rgba(229,209,170,.5)", marginBottom: 10 }} />
        <div className="rating-stars"><span className="anim-sparkle">★★★★★</span></div>
        <p style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: 30, margin: "8px 0 2px" }}>Dada <span style={{ color: "var(--gold-soft)" }}>Fundi</span></p>
        <p style={{ color: "var(--gold-soft)", fontSize: 11, letterSpacing: 3, margin: "0 0 14px" }}>JUJU STITCHES & DESIGNS</p>
        <div style={{ display: "flex", gap: 12, justifyContent: "center", margin: "16px 0" }}>
          <a href="https://instagram.com/jujustitches_" target="_blank" rel="noreferrer" aria-label="Instagram" style={{ width: 46, height: 46, borderRadius: "50%", display: "grid", placeItems: "center", color: "#fff", background: "linear-gradient(45deg,#feda75,#fa7e1e,#d62976,#962fbf,#4f5bd5)" }}><InstagramIcon /></a>
          <a href="https://www.facebook.com/share/18wsNvpi6f/?mibextid=wwXIfr" target="_blank" rel="noreferrer" aria-label="Facebook" style={{ width: 46, height: 46, borderRadius: "50%", display: "grid", placeItems: "center", color: "#fff", background: "#1877F2" }}><FacebookIcon /></a>
          <a href="https://www.tiktok.com/@jujustitches_" target="_blank" rel="noreferrer" aria-label="TikTok" style={{ width: 46, height: 46, borderRadius: "50%", display: "grid", placeItems: "center", color: "#fff", background: "#000" }}><TikTokIcon /></a>
          <a href="https://wa.me/255764073485" target="_blank" rel="noreferrer" aria-label="WhatsApp" style={{ width: 46, height: 46, borderRadius: "50%", display: "grid", placeItems: "center", color: "#fff", background: "#25D366" }}><WhatsAppIcon /></a>
        </div>
        <p style={{ color: "#E9DED7", fontSize: 14 }}>@jujustitches_ • 0764 073 485</p>
        <p style={{ opacity: .65, fontSize: 13 }}>{lang === "sw" ? "Tunashona Nguo za Harusi, Send Off, Kitchen Party na Mitoko Mingine" : "We sew wedding, send-off, kitchen party and other occasion garments"}</p>
        <p style={{ opacity: .45, fontSize: 11, marginTop: 18 }}>© {new Date().getFullYear()} Dada Fundi • Juju Stitches & Designs</p>
      </footer>
    </div></div>
  )
}