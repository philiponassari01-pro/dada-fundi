"use client"
import { useEffect, useState, useRef } from "react"
import { supabase } from "../supabase"

function DressMedia({ product, alt, height }) {
  const media = [
    product?.video_url && { type: "video", src: product.video_url },
    product?.img && { type: "img", src: product.img },
    product?.img2 && { type: "img", src: product.img2 },
    product?.img3 && { type: "img", src: product.img3 },
    product?.img4 && { type: "img", src: product.img4 },
    product?.img5 && { type: "img", src: product.img5 },
    product?.img6 && { type: "img", src: product.img6 },
    product?.img7 && { type: "img", src: product.img7 },
  ].filter(Boolean)
  const [index, setIndex] = useState(0)
  const onScroll = e => {
    const el = e.currentTarget
    setIndex(Math.round(el.scrollLeft / el.clientWidth))
  }
  return (
    <div className="ig-stage" style={height ? { height, aspectRatio: "auto" } : {}}>
      <div className="ig-track" onScroll={onScroll}>
        {media.map((m, i) => (
          <div className="ig-slide" key={i}>
            {m.type === "video"
              ? <video src={m.src} poster={product.img || undefined} autoPlay muted loop playsInline preload="metadata" />
              : <img src={m.src} alt={alt} draggable={false} loading="lazy" />}
          </div>
        ))}
      </div>
      {media.length > 1 && <>
        <span className="ig-counter">{index + 1}/{media.length}</span>
        <div className="ig-dots">
          {media.map((_, i) => <span key={i} className={i === index ? "ig-dot active" : "ig-dot"} />)}
        </div>
      </>}
    </div>
  )
}

function HeroSlideshow({ slides, products, fallback, logo }) {
  const heroList = (slides || []).map(s => ({
    img: s.media_type === "img" ? s.media_url : null,
    video_url: s.media_type === "video" ? s.media_url : null,
    name: s.title || "Dada Fundi"
  }))
  const productList = products.filter(p => p.video_url || p.img).slice(0, 5)
  const list = heroList.length ? heroList : productList.length ? productList : [{ img: fallback, name: "Dada Fundi" }]
  const [index, setIndex] = useState(0); const touch = useRef(null)
  useEffect(() => { if (list.length < 2) return; const t = setInterval(() => setIndex(i => (i + 1) % list.length), 5000); return () => clearInterval(t) }, [list.length])
  const slide = list[Math.min(index, list.length - 1)]
  const go = d => setIndex(i => (i + d + list.length) % list.length)
  return (
    <div className="hero-visual"
      onTouchStart={e => touch.current = e.touches[0].clientX}
      onTouchEnd={e => { if (touch.current === null) return; const dx = e.changedTouches[0].clientX - touch.current; if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1); touch.current = null }}>
      {slide.video_url
        ? <video key={slide.video_url} src={slide.video_url} poster={slide.img || logo} autoPlay muted loop playsInline preload="metadata" />
        : <img key={slide.img} src={slide.img || fallback} alt={slide.name || "Dada Fundi"} className="hero-slide-img" />}
      {list.length > 1 && <>
        <button className="carousel-arrow left" onClick={() => go(-1)}>‹</button>
        <button className="carousel-arrow right" onClick={() => go(1)}>›</button>
        <div className="carousel-dots">{list.map((_, i) => <button key={i} onClick={() => setIndex(i)} className={i === index ? "dot active" : "dot"} />)}</div>
      </>}
    </div>
  )
}

const InstagramIcon = () => (<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2.5" y="2.5" width="19" height="19" rx="5.5" /><circle cx="12" cy="12" r="4.2" /><circle cx="17.4" cy="6.6" r="1.1" fill="currentColor" stroke="none" /></svg>)
const FacebookIcon = () => (<svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor"><path d="M22 12a10 10 0 1 0-11.6 9.9v-7H7.9V12h2.5V9.8c0-2.5 1.5-3.9 3.8-3.9 1.1 0 2.2.2 2.2.2v2.5h-1.3c-1.2 0-1.6.8-1.6 1.6V12h2.8l-.4 2.9h-2.4v7A10 10 0 0 0 22 12z" /></svg>)
const TikTokIcon = () => (<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M19.6 6.3a4.8 4.8 0 0 1-3.5-4.6h-3.4v13.1a2.9 2.9 0 1 1-2-2.7V8.6a6.3 6.3 0 1 0 5.4 6.2V8.1a8 8 0 0 0 4.7 1.5V6.2c-.4 0-.8 0-1.2.1z" /></svg>)
const WhatsAppIcon = () => (<svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.2 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.4-.7-2.9-1.2-4.7-4.1-4.9-4.3-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .6l-.4.6-.4.5c-.1.1-.3.3-.1.6.2.3.8 1.4 1.8 2.2 1.2 1.1 2.3 1.5 2.6 1.6.3.1.5.1.7-.1l1-1.2c.2-.3.4-.2.7-.1l2.1 1c.3.2.5.3.6.4 0 .1 0 .7-.2 1.3z" /></svg>)

const TEXT = {
  sw: { about:"About", gallery:"Gallery", bookings:"Miadi", contact:"Contact", search:"Tafuta gauni au occasion...", hero1:"Uzuri", hero2:"Unaoshonwa", hero3:"Kwa Ajili Yako.", heroSub:"Mavazi ya kipekee, yaliyobuniwa kwa ustadi na kushonwa kwa upendo.", fittingBtn:"PANGA MIADI", signature:"Ubunifu wako. Mshono wetu. Uzuri wako.", edit:"THE DADA FUNDI EDIT", editTitle:"Ubunifu unaokutambulisha.", editSub:"Chagua muonekano unaoendana na siku yako.", drag:"Swipe kuona picha na video zaidi", like:"Napenda Hii +", loading:"Tunapakia mavazi...", empty:"Hakuna design iliyolingana na utafutaji wako.", storyTitle:"Kila mshono una hadithi yake.", story1:"Dada Fundi ni atelier ya ubunifu na ushonaji inayokusaidia kuvaa kwa kujiamini kwenye siku zako za kipekee.", story2:"Kuanzia Harusi na Send Off hadi Kitchen Party na mitoko, tunaanza kwa kusikiliza unachotaka.", talk:"ZUNGUMZA NA FUNDI ↗", bookTitle:"Panga Miadi Yako", bookSub:"Jaza fomu. Weka WhatsApp au Email, angalau moja. Kama huna WhatsApp, weka Email tu.", name:"Jina Lako *", whatsapp:"WhatsApp (kama unayo)", email:"Email (kama huna WhatsApp)", contactHint:"Jaza angalau moja: WhatsApp au Email", dress:"Aina ya Gauni", fitting:"Tarehe ya Miadi *", time:"Saa ya Miadi", event:"Shughuli *", notes:"Maelezo", send:"Tuma Miadi", sending:"Inatuma...", saved:"Ulizohifadhi", noSaved:"Bado hujahifadhi design. Gusa moyo kwenye gauni unalolipenda.", chosen:"Uliyochagua", noChosen:"Bado hujachagua gauni.", askWa:"Uliza kwa WhatsApp", askEmail:"Tuma kwa Email", saveDesign:"♡ Hifadhi Design", savedDesign:"♥ Imehifadhiwa, Ondoa", addChosen:"Napenda Hii, Weka Kwenye Chaguo", askDress:"Uliza kuhusu gauni", reminder:"Weka Reminder Dakika 30 Kabla", thanks:"Asante", bookAgain:"Panga Miadi Nyingine", appointment:"Miadi", remove:"Ondoa", contactWa:"Tutawasiliana nawe kwa WhatsApp.", contactEmail:"Miadi yako imepokelewa. Tutawasiliana nawe kwa email." },
  en: { about:"About", gallery:"Gallery", bookings:"Appointments", contact:"Contact", search:"Search a dress or occasion...", hero1:"Beauty", hero2:"Tailored", hero3:"Just For You.", heroSub:"Unique garments, designed with skill and sewn with love.", fittingBtn:"ARRANGE APPOINTMENT", signature:"Your design. Our stitch. Your beauty.", edit:"THE DADA FUNDI EDIT", editTitle:"Design that expresses you.", editSub:"Choose a look that suits your day.", drag:"Swipe to see more pictures and videos", like:"I Like This +", loading:"Loading dresses...", empty:"No design matches your search.", storyTitle:"Every stitch has its story.", story1:"Dada Fundi is a design and tailoring atelier that helps you dress with confidence on your special days.", story2:"From weddings and send-offs to kitchen parties and outings, we start by listening to what you want.", talk:"TALK TO THE TAILOR ↗", bookTitle:"Arrange Your Appointment", bookSub:"Fill the form. Add WhatsApp or Email, at least one. If you have no WhatsApp, add Email only.", name:"Your Name *", whatsapp:"WhatsApp (if you have it)", email:"Email (if you have no WhatsApp)", contactHint:"Fill at least one: WhatsApp or Email", dress:"Dress Type", fitting:"Appointment Date *", time:"Appointment Time", event:"Event *", notes:"Notes", send:"Send Appointment", sending:"Sending...", saved:"Saved Designs", noSaved:"You have not saved a design yet. Tap the heart on a dress you like.", chosen:"Your Choices", noChosen:"You have not chosen a dress yet.", askWa:"Ask on WhatsApp", askEmail:"Send by Email", saveDesign:"♡ Save Design", savedDesign:"♥ Saved, Remove", addChosen:"I Like This, Add to Choices", askDress:"Ask about this dress", reminder:"Set Reminder 30 Minutes Before", thanks:"Thank you", bookAgain:"Arrange Another Appointment", appointment:"Appointment", remove:"Remove", contactWa:"We will contact you on WhatsApp.", contactEmail:"Your appointment has been received. We will contact you by email." }
}

export default function Home() {
  const [lang, setLang] = useState("sw"); const t = TEXT[lang]
  const [content, setContent] = useState({})
  const c = (key, fallback) => content[`${key}_${lang}`] || fallback
  const [products, setProducts] = useState([]); const [cart, setCart] = useState([])
  const [search, setSearch] = useState("")
  const [showCart, setShowCart] = useState(false); const [selected, setSelected] = useState(null); const [showTips, setShowTips] = useState(false)
  const [savedIds, setSavedIds] = useState([]); const [savedReady, setSavedReady] = useState(false); const [showSaved, setShowSaved] = useState(false); const [menuOpen, setMenuOpen] = useState(false)
  const [name, setName] = useState(""); const [phone, setPhone] = useState(""); const [email, setEmail] = useState("")
  const [dressType, setDressType] = useState("Harusi"); const [fittingDate, setFittingDate] = useState("")
  const [fittingTime, setFittingTime] = useState("10:00"); const [eventDate, setEventDate] = useState("")
  const [notes, setNotes] = useState(""); const [bookingDone, setBookingDone] = useState(false)
  const [errors, setErrors] = useState({}); const [submitting, setSubmitting] = useState(false); const [productsLoading, setProductsLoading] = useState(true)
  const [heroSlides, setHeroSlides] = useState([])

  useEffect(() => { try { setSavedIds(JSON.parse(window.localStorage.getItem("dada-fundi-saved") || "[]")); setLang(window.localStorage.getItem("dada-fundi-lang") || "sw") } catch {} setSavedReady(true) }, [])
  useEffect(() => { if (savedReady) { try { window.localStorage.setItem("dada-fundi-saved", JSON.stringify(savedIds)); window.localStorage.setItem("dada-fundi-lang", lang) } catch {} } }, [savedIds, savedReady, lang])
  useEffect(() => { let active = true; supabase.from("products").select("id,name,cat,event,img,img2,img3,img4,img5,img6,img7,video_url,rating").order("id", { ascending: true }).then(({ data, error }) => { if (!active) return; if (error) console.error(error); setProducts(data || []); setProductsLoading(false) }); return () => { active = false } }, [])
  useEffect(() => { let active = true; supabase.from("site_content").select("content").eq("id", 1).single().then(({ data }) => { if (active && data?.content) setContent(data.content) }); return () => { active = false } }, [])
  useEffect(() => {
    let active = true
    supabase.from("hero_slides").select("*").order("sort_order", { ascending: true }).order("id", { ascending: true })
      .then(({ data }) => { if (active) setHeroSlides(data || []) })
    return () => { active = false }
  }, [])

  const whatsappMsg = encodeURIComponent(`Habari Dada Fundi! Napenda mavazi haya:\n${cart.map(i => `- ${i.name} (${i.event || i.cat || ""}) x${i.qty}`).join("\n")}\nNaomba maelezo zaidi.`)
  const pad = n => String(n).padStart(2, "0")
  const todayStr = `${new Date().getFullYear()}-${pad(new Date().getMonth()+1)}-${pad(new Date().getDate())}`
  const nextSlot = () => { const d = new Date(Date.now() + 30*60000); d.setSeconds(0,0); d.setMinutes(Math.ceil(d.getMinutes()/30)*30); return `${pad(d.getHours())}:${pad(d.getMinutes())}` }
  const minTime = fittingDate === todayStr ? nextSlot() : "08:00"
  const openPicker = e => { try { e.currentTarget.showPicker?.() } catch {} }
  const stars = r => { const n = Math.min(5, Math.max(0, Number(r) || 5)); return "★".repeat(n) + "☆".repeat(5 - n) }
  const addToCart = p => { const f = cart.find(i => i.id === p.id); if (f) setCart(cart.map(i => i.id === p.id ? { ...i, qty: i.qty + 1 } : i)); else setCart([...cart, { ...p, qty: 1 }]) }
  const chooseDress = p => { addToCart(p); setShowCart(true) }
  const toggleSaved = p => setSavedIds(ids => ids.includes(p.id) ? ids.filter(id => id !== p.id) : [...ids, p.id])
  const savedProducts = products.filter(p => savedIds.includes(p.id))
  const scrollTo = id => { setMenuOpen(false); document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }) }
  const logo = "https://qtfvkqzawapgmhpahbxp.supabase.co/storage/v1/object/public/products/pic2.png"
  const heroImage = content.hero_image || "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=1200&q=85"

  const chooseFittingDate = value => { setFittingDate(value); setErrors({ ...errors, fittingDate: "", fittingTime: "" }); if (value === todayStr) { const slot = nextSlot(); if (fittingTime < slot) setFittingTime(slot) } }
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
    else if (fittingDate === todayStr && fittingTime < nextSlot()) e.fittingTime = lang === "sw" ? `Leo chagua kuanzia ${nextSlot()}` : `Today choose from ${nextSlot()}`
    setErrors(e); return Object.keys(e).length === 0 ? { cleanName, cleanPhone, cleanEmail } : null
  }
  const downloadReminder = () => {
    const start = new Date(`${fittingDate}T${fittingTime}:00`); const end = new Date(start.getTime() + 60*60000)
    const fmt = d => d.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z"
    const ics = ["BEGIN:VCALENDAR","VERSION:2.0","BEGIN:VEVENT",`UID:${Date.now()}@dadafundi`,`DTSTAMP:${fmt(new Date())}`,`DTSTART:${fmt(start)}`,`DTEND:${fmt(end)}`,"SUMMARY:Appointment - Dada Fundi","LOCATION:Dar es Salaam","BEGIN:VALARM","TRIGGER:-PT30M","ACTION:DISPLAY","DESCRIPTION:Miadi Dada Fundi baada ya dakika 30","END:VALARM","END:VEVENT","END:VCALENDAR"].join("\r\n")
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
    if (phone255) {
      const msg = encodeURIComponent(`MIADI MPYA - DADA FUNDI\n\nJina: ${valid.cleanName}\nWhatsApp: ${phone255}\nEmail: ${valid.cleanEmail || "-"}\nAina: ${dressType}\nTarehe ya Miadi: ${fittingDate} Saa ${fittingTime}\nShughuli: ${eventDate}\nMaelezo: ${notes.trim() || "-"}`)
      window.open(`https://wa.me/255764073485?text=${msg}`, "_blank", "noopener,noreferrer")
    }
    setBookingDone(true)
  }
  const labelStyle = { fontWeight: 600, fontSize: 14, display: "block", marginBottom: 6 }
  const errStyle = { color: "#ff3b30", fontSize: 12, display: "block", marginTop: 4 }

  return (
    <div className="site-shell"><div className="site-content">
      <style dangerouslySetInnerHTML={{ __html: `
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,600;0,700;1,500&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
        :root{--bg:#F7F3ED;--burgundy:#4A2630;--dark:#21151A;--gold:#B9955B;--gold-soft:#E5D1AA;--ink:#2B2020;--muted:#766B67}
        *{box-sizing:border-box} html{scroll-behavior:smooth} body{margin:0;background:var(--bg);color:var(--ink);font-family:'Plus Jakarta Sans',system-ui,sans-serif;overflow-x:hidden}
        @keyframes fadeUp{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:none}}
        @keyframes heroFade{from{opacity:0;transform:scale(1.04)}to{opacity:1;transform:scale(1)}}
        @keyframes marquee{from{transform:translateX(0)}to{transform:translateX(-50%)}}
        @keyframes waPulse{0%,100%{box-shadow:0 0 0 0 rgba(37,211,102,.45)}50%{box-shadow:0 0 0 12px rgba(37,211,102,0)}}
        .site-shell{background:var(--bg);min-height:100vh;position:relative}
        .site-shell::before{content:'';position:fixed;inset:0;z-index:0;pointer-events:none;background:url('https://qtfvkqzawapgmhpahbxp.supabase.co/storage/v1/object/public/products/pic2.png') center/220px auto repeat;opacity:.05}
        .site-content{position:relative;z-index:1;min-height:100vh}
        .anim-fade{animation:fadeUp .8s ease both}
        .top-sticky{position:sticky;top:0;z-index:60;box-shadow:0 8px 30px rgba(20,12,15,.14)}
        .marquee-bar{background:var(--burgundy);color:#fff;overflow:hidden;padding:8px 0}
        .marquee-track{display:flex;gap:50px;white-space:nowrap;width:max-content;animation:marquee 24s linear infinite}
        .site-header{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:13px clamp(16px,5vw,64px);background:rgba(33,21,26,.98);border-bottom:1px solid rgba(229,209,170,.3)}
        .brand-lockup{display:flex;align-items:center;gap:9px;text-decoration:none;color:#FFF}
        .brand-lockup img{width:54px;height:48px;object-fit:contain}
        .brand-title{font-family:'Cormorant Garamond',serif;font-size:1.3rem;font-weight:700;letter-spacing:.07em;white-space:nowrap;line-height:1}
        .brand-sub{font-size:8px;color:var(--gold-soft);letter-spacing:1.8px;white-space:nowrap}
        .desktop-nav{display:flex;gap:clamp(16px,2.6vw,34px)}
        .desktop-nav a{color:#F7EEE8;text-decoration:none;font-size:11px;letter-spacing:.13em;text-transform:uppercase;font-weight:600}
        .header-actions{display:flex;gap:8px}
        .icon-btn{position:relative;display:inline-flex;align-items:center;justify-content:center;width:42px;height:42px;border-radius:999px;border:1px solid rgba(229,209,170,.4);background:rgba(255,255,255,.07);color:var(--gold-soft);cursor:pointer;font-size:16px}
        .lang-btn{width:auto;padding:0 13px;font-size:11px;font-weight:800}
        .badge-count{position:absolute;top:-4px;right:-4px;min-width:18px;height:18px;border-radius:999px;background:var(--gold);color:var(--dark);font-size:.7rem;font-weight:800;display:grid;place-items:center}
        .menu-toggle,.mobile-menu,.mobile-actionbar{display:none}
        .hero{display:grid;grid-template-columns:1.02fr .98fr;align-items:center;gap:clamp(26px,5vw,76px);min-height:clamp(570px,48vw,700px);padding:clamp(58px,7vw,104px) clamp(22px,8vw,118px);background:linear-gradient(115deg,#24171D,#3B222A 55%,#4A2932);color:#fff;overflow:hidden}
        .hero-eyebrow{font-size:.7rem;letter-spacing:.24em;color:#DFC99F;margin-bottom:22px;font-weight:700}
        .hero h1{margin:0 0 18px;max-width:11ch;font-family:'Cormorant Garamond',serif;font-size:clamp(3.6rem,7vw,6.8rem);line-height:.9;font-weight:600}
        .hero h1 .gold-word{display:block;color:#E4C99B;font-style:italic;font-weight:500}
        .hero-sub{margin:0 0 24px;max-width:36ch;color:#EEE4DD;font-size:1.05rem;line-height:1.8}
        .hero-rating{margin:0 0 28px;color:#D8C29E;font-size:.7rem;letter-spacing:.13em;text-transform:uppercase}
        .rating-stars{color:var(--gold)}
        .btn-gold{display:inline-flex;align-items:center;justify-content:center;gap:14px;min-width:215px;min-height:54px;padding:15px 24px;border:none;border-radius:2px;background:linear-gradient(135deg,#EAD8B5,#C5A777);color:#2B2020;font:800 10px 'Plus Jakarta Sans';letter-spacing:.16em;cursor:pointer}
        .hero-signature{display:flex;align-items:center;gap:12px;margin-top:28px;color:rgba(246,234,218,.75);font:italic 16px 'Cormorant Garamond',serif}
        .signature-line{width:34px;height:1px;background:#C6A978}
        .hero-visual{position:relative;height:min(58vw,610px);min-height:450px;border:1px solid rgba(229,209,170,.45);padding:10px;background:rgba(255,255,255,.06);box-shadow:24px 24px 0 rgba(185,149,91,.13);overflow:hidden}
        .hero-visual img,.hero-visual video{width:100%;height:100%;object-fit:cover;object-position:center 30%;display:block}
        .hero-slide-img{animation:heroFade 1s ease both}
        .hero-visual:after{content:'MADE WITH GRACE';position:absolute;right:-1px;bottom:28px;padding:11px 17px;background:#E5D1AA;color:#2B2020;font-size:9px;letter-spacing:.2em;font-weight:800;z-index:2}
        .carousel-arrow{position:absolute;top:50%;transform:translateY(-50%);z-index:5;width:38px;height:38px;border-radius:50%;border:1px solid rgba(229,209,170,.7);background:rgba(33,21,26,.65);color:#EAD8B4;font-size:24px;cursor:pointer;display:grid;place-items:center}
        .carousel-arrow.left{left:10px}.carousel-arrow.right{right:10px}
        .carousel-dots{position:absolute;left:50%;bottom:18px;transform:translateX(-50%);display:flex;gap:6px;z-index:5}
        .carousel-dots .dot{width:8px;height:8px;border-radius:999px;border:0;padding:0;background:rgba(255,255,255,.55);display:block}
        .carousel-dots .dot.active{width:22px;background:#E5D1AA}
        .search-wrap{max-width:1180px;margin:0 auto;padding:28px 24px 0}
        .search-wrap input{width:100%;max-width:580px;border:1px solid #E2D9CF;border-radius:999px;padding:15px 22px;background:#FFFDF9;font:inherit;outline:none}
        .collection-intro{max-width:1180px;margin:62px auto 0;padding:0 24px;text-align:center}
        .eyebrow{font-size:10px;letter-spacing:.22em;text-transform:uppercase;color:#9B8055;font-weight:800}
        .collection-intro h2{font-family:'Cormorant Garamond',serif;font-size:clamp(2.7rem,5vw,4.2rem);font-weight:600;line-height:1;margin:12px 0;color:#302326}
        .collection-intro p{color:var(--muted);font-size:14px;line-height:1.7;margin:0 auto;max-width:560px}
        .category-section{max-width:1180px;margin:0 auto;padding:38px 0 8px}
        .category-heading{display:flex;align-items:baseline;justify-content:space-between;padding:0 24px;margin-bottom:16px}
        .category-heading h3{font-family:'Cormorant Garamond',serif;font-size:2.5rem;font-weight:600;margin:0;color:#302326}
        .category-heading span{color:var(--muted);font-size:12px;letter-spacing:.08em;text-transform:uppercase}
        .category-row{display:flex;gap:18px;overflow-x:auto;padding:2px 24px 28px;scroll-snap-type:x mandatory;scrollbar-width:none}
        .category-row::-webkit-scrollbar{display:none}
        .category-card{flex:0 0 290px;scroll-snap-align:start}
        .dress-card{background:transparent;overflow:hidden}
        .dress-media-wrap{position:relative;cursor:pointer}
        .ig-stage{position:relative;aspect-ratio:4/5;background:#EEE8E1;overflow:hidden}
        .ig-track{display:flex;height:100%;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none}
        .ig-track::-webkit-scrollbar{display:none}
        .ig-slide{flex:0 0 100%;height:100%;scroll-snap-align:start;overflow:hidden}
        .ig-slide img,.ig-slide video{width:100%;height:100%;object-fit:cover;display:block;transition:transform .6s ease}
        .dress-card:hover .ig-slide img{transform:scale(1.04)}
        .ig-counter{position:absolute;top:12px;left:12px;z-index:4;background:rgba(33,21,26,.65);color:#fff;font-size:11px;font-weight:700;padding:4px 9px;border-radius:999px}
        .ig-dots{position:absolute;left:50%;bottom:12px;transform:translateX(-50%);display:flex;gap:5px;z-index:4}
        .ig-dot{width:6px;height:6px;border-radius:50%;background:rgba(255,255,255,.55)}
        .ig-dot.active{background:#fff}
        .save-design{position:absolute;top:8px;right:8px;z-index:4;width:38px;height:38px;border:0;border-radius:50%;background:rgba(33,21,26,.55);color:#fff;font-size:19px;display:grid;place-items:center;cursor:pointer}
        .save-design[aria-pressed="true"]{background:#F7EEE8;color:#8C2943}
        .dress-body{padding:14px 2px 6px;text-align:left}
        .dress-body h3{font-family:'Cormorant Garamond',serif;font-size:1.3rem;font-weight:600;margin:3px 0 2px;color:#302326;cursor:pointer}
        .like-btn{position:relative;z-index:6;margin-top:10px;width:100%;min-height:48px;background:#38242B;color:#EAD8B4;border:1px solid #A98C61;padding:12px 14px;font-weight:700;cursor:pointer;font-family:inherit;touch-action:manipulation}
        .like-btn:active{transform:scale(.98)}
        .about-section{background:#2D2025;color:#F8EEE5;padding:84px 24px;margin:60px 0 76px;scroll-margin-top:110px;text-align:center}
        .about-section h2{font-family:'Cormorant Garamond',serif;font-size:clamp(3rem,5.3vw,4.8rem);line-height:.95;margin:12px 0}
        .about-section p{color:#D7C9C1;line-height:1.85;max-width:700px;margin:12px auto}
        .fitting-panel{max-width:760px;margin:0 auto 85px;padding:clamp(24px,4vw,46px);background:#FFFDF9;border:1px solid #E5D8C8;box-shadow:0 25px 75px rgba(48,35,38,.1);scroll-margin-top:115px}
        .section-title{font-family:'Cormorant Garamond',serif}
        .fitting-grid{display:grid;gap:13px}
        @media(min-width:640px){.fitting-grid .two-col{display:grid;grid-template-columns:1fr 1fr;gap:12px}.fitting-grid .three-col{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}}
        .fitting-grid input,.fitting-grid select,.fitting-grid textarea{width:100%;padding:13px 14px;border:1px solid #DDD2C7;background:#FFF;font:inherit}
        .whatsapp-float{position:fixed;right:22px;bottom:22px;z-index:50;width:58px;height:58px;border-radius:999px;display:grid;place-items:center;background:#25D366;color:#FFF;text-decoration:none;animation:waPulse 2.4s infinite}
        .tips-float{position:fixed;left:22px;bottom:22px;z-index:50;width:52px;height:52px;border-radius:999px;border:1px solid rgba(229,209,170,.6);display:grid;place-items:center;background:#38242B;color:#EAD8B4;font-size:24px;font-weight:800;cursor:pointer}
        .tips-backdrop{position:fixed;inset:0;background:rgba(25,14,18,.55);z-index:90;display:flex;align-items:center;justify-content:center;padding:16px}
        .tips-card{background:#FFFDF9;width:min(460px,100%);max-height:88dvh;overflow:auto;border-radius:18px;padding:24px}
        .tips-card h3{font-family:'Cormorant Garamond',serif;font-size:30px;margin:0}
        .tips-list{display:grid;gap:12px;margin:14px 0 0;padding:0;list-style:none}
        .tips-list li{display:flex;gap:12px;line-height:1.55;font-size:14px}
        .tips-icon{flex-shrink:0;width:38px;height:38px;border-radius:50%;display:grid;place-items:center;background:#F3E7D3;color:#8C6D3F;font-weight:800}
        .drawer-backdrop{position:fixed;inset:0;background:rgba(25,14,18,.52);z-index:68}
        .saved-drawer{position:fixed;right:0;top:0;height:100dvh;width:min(420px,92vw);overflow:auto;background:#FFFDF9;z-index:69;padding:22px}
        footer#footer{background:#21171B;color:#fff;text-align:center;padding:40px 24px 34px;border-top:1px solid rgba(229,209,170,.35)}
        @media(max-width:760px){
          .site-shell::before{background-size:150px auto}
          .site-header{padding:9px 12px}.brand-lockup img{width:46px;height:42px}.brand-title{font-size:1.05rem}.brand-sub{font-size:6.5px}
          .desktop-nav{display:none}.icon-btn{width:37px;height:37px}
          .menu-toggle{display:inline-flex;align-items:center;justify-content:center;width:38px;height:38px;border:1px solid rgba(229,209,170,.45);border-radius:50%;background:transparent;color:var(--gold-soft);font-size:19px}
          .mobile-menu{display:flex;flex-direction:column;background:#2B171F;padding:8px 18px 14px}
          .mobile-menu a{padding:14px 4px;color:#fff;text-decoration:none;border-bottom:1px solid rgba(229,209,170,.14);font-size:12px;letter-spacing:.13em;text-transform:uppercase;font-weight:600}
          .hero{grid-template-columns:1fr;min-height:0;padding:42px 21px 34px;gap:26px}
          .hero h1{font-size:clamp(3.1rem,14vw,4.5rem)}
          .hero-visual{height:auto;aspect-ratio:4/4.7;min-height:0;padding:7px}
          .search-wrap{padding:18px 16px 0}.collection-intro{margin-top:46px}
          .category-section{padding-top:30px}
          .category-heading{padding:0 16px}.category-heading h3{font-size:2.1rem}
          .category-row{gap:12px;padding:2px 16px 24px}
          .category-card{flex-basis:72vw}
          .ig-stage{aspect-ratio:3/4}
          .save-design{width:34px;height:34px;font-size:17px}
          .dress-body h3{font-size:1.2rem}
          .about-section{padding:56px 20px}
          .fitting-panel{margin:0 14px 92px;padding:24px 16px}
          .fitting-grid .two-col,.fitting-grid .three-col{display:grid;grid-template-columns:1fr;gap:12px}
          .fitting-grid input,.fitting-grid select,.fitting-grid textarea{font-size:16px;min-height:48px}
          .mobile-actionbar{display:grid;grid-template-columns:repeat(2,1fr);position:fixed;left:0;right:0;bottom:0;z-index:55;padding:8px 10px;background:rgba(35,20,26,.97);border-top:1px solid rgba(229,209,170,.4)}
          .mobile-actionbar button{display:flex;flex-direction:column;align-items:center;gap:3px;min-height:46px;border:0;background:transparent;color:#F8EEE6;font:600 9px 'Plus Jakarta Sans'}
          .mobile-actionbar button span:first-child{font-size:19px;color:var(--gold-soft)}
          .whatsapp-float{right:13px;bottom:78px;width:50px;height:50px}
          .tips-float{left:13px;bottom:78px;width:48px;height:48px}
          footer#footer{padding-bottom:98px}
        }
      ` }} />

      <div className="top-sticky">
        <div className="marquee-bar"><div className="marquee-track">{[1,2].map(i => <span key={i} style={{ fontWeight: 600, fontSize: 13, letterSpacing: 1 }}>{lang === "sw" ? "Karibu Dada Fundi · Pima · Shona · Ng'aa · Harusi · Send Off · Kitchen Party · Panga Miadi Leo · " : "Welcome to Dada Fundi · Measure · Sew · Shine · Wedding · Send Off · Kitchen Party · Arrange Your Appointment Today · "}</span>)}</div></div>
        <header className="site-header">
          <a className="brand-lockup" href="#">
            <img src={logo} alt="Dada Fundi official logo" />
            <span><span className="brand-title">DADA <span style={{ color: "var(--gold-soft)" }}>FUNDI</span></span><br /><span className="brand-sub">JUJU STITCHES & DESIGNS</span></span>
          </a>
          <nav className="desktop-nav"><a href="#about">{t.about}</a><a href="#shop">{t.gallery}</a><a href="#booking">{t.bookings}</a><a href="#footer">{t.contact}</a></nav>
          <div className="header-actions">
            <button className="icon-btn lang-btn" onClick={() => setLang(lang === "sw" ? "en" : "sw")}>{lang === "sw" ? "EN" : "SW"}</button>
            <button className="icon-btn" onClick={() => scrollTo("booking")}>♧</button>
            <button className="icon-btn" onClick={() => setShowSaved(true)}>♡{savedIds.length > 0 && <span className="badge-count">{savedIds.length}</span>}</button>
            <button className="menu-toggle" onClick={() => setMenuOpen(v => !v)}>{menuOpen ? "×" : "☰"}</button>
          </div>
        </header>
        {menuOpen && <nav className="mobile-menu"><a href="#about" onClick={() => setMenuOpen(false)}>{t.about}</a><a href="#shop" onClick={() => setMenuOpen(false)}>{t.gallery}</a><a href="#booking" onClick={() => setMenuOpen(false)}>{t.bookings}</a><a href="#footer" onClick={() => setMenuOpen(false)}>{t.contact}</a></nav>}
      </div>

      <div className="search-wrap"><input placeholder={t.search} value={search} maxLength={50} onChange={e => setSearch(e.target.value)} /></div>

      <section className="hero">
        <div>
          <div className="hero-eyebrow anim-fade">JUJU STITCHES & DESIGNS · DAR ES SALAAM</div>
          <h1 className="anim-fade">{c("hero1", t.hero1)} <span className="gold-word">{c("hero2", t.hero2)}</span> {c("hero3", t.hero3)}</h1>
          <p className="hero-sub anim-fade">{c("heroSub", t.heroSub)}</p>
          <div className="hero-rating anim-fade"><span className="rating-stars">★★★★★</span> &nbsp; Couture · Custom tailoring · Special occasions</div>
          <div className="anim-fade"><button className="btn-gold" onClick={() => scrollTo("booking")}>{t.fittingBtn} <span>↗</span></button></div>
          <div className="hero-signature anim-fade"><span className="signature-line" /> {t.signature}</div>
        </div>
        <HeroSlideshow slides={heroSlides} products={products} fallback={heroImage} logo={logo} />
      </section>

      <section id="shop">
        <div className="collection-intro"><span className="eyebrow">{t.edit}</span><h2>{t.editTitle}</h2><p>{t.editSub}</p></div>

        {["Harusi", "Send Off", "Kitchen Party", "Mitoko"].map(category => {
          const items = products.filter(p =>
            (p.cat === category || p.event === category) &&
            [p.name, p.cat, p.event].some(v => (v || "").toLowerCase().includes(search.toLowerCase()))
          )
          if (!items.length) return null
          return (
            <div key={category} className="category-section">
              <div className="category-heading">
                <h3>{category}</h3>
                <span>{items.length} {lang === "sw" ? "design" : "designs"}</span>
              </div>
              <div className="category-row">
                {items.map(p => (
                  <article key={p.id} className="dress-card category-card anim-fade">
                    <div className="dress-media-wrap" onClick={() => setSelected(p)}>
                      <DressMedia product={{ ...p, img: p.img || logo }} alt={p.name || "Dada Fundi design"} />
                      <button type="button" className="save-design" aria-pressed={savedIds.includes(p.id)} onClick={e => { e.stopPropagation(); toggleSaved(p) }}>{savedIds.includes(p.id) ? "♥" : "♡"}</button>
                    </div>
                    <div className="dress-body">
                      <h3 onClick={() => setSelected(p)}>{p.name}</h3>
                      <div style={{ color: "var(--muted)", fontSize: 12 }}>
                        {p.event || p.cat} · <span className="rating-stars">{stars(p.rating)}</span> {(Number(p.rating) || 5).toFixed(1)}
                      </div>
                      <p style={{ fontSize: 11, color: "#aaa", margin: "5px 0 0" }}>{t.drag}</p>
                      <button type="button" className="like-btn" onClick={e => { e.stopPropagation(); chooseDress(p) }}>{t.like}</button>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )
        })}

        {!productsLoading && products.length === 0 && <p style={{ textAlign: "center", color: "var(--muted)", padding: "0 24px 60px" }}>{t.empty}</p>}
        {productsLoading && <p style={{ textAlign: "center", color: "var(--muted)", paddingBottom: 60 }}>{t.loading}</p>}
      </section>

      <section id="about" className="about-section">
        <img src={logo} alt="Dada Fundi" loading="lazy" style={{ width: 130, height: 90, objectFit: "contain" }} />
        <div className="eyebrow" style={{ color: "#D5B985" }}>OUR STORY · JUJU STITCHES & DESIGNS</div>
        <h2>{c("storyTitle", t.storyTitle)}</h2>
        <p>{c("story1", t.story1)}</p><p>{c("story2", t.story2)}</p>
        <button className="btn-gold" onClick={() => scrollTo("booking")}>{t.talk}</button>
      </section>

      <div id="booking" className="fitting-panel anim-fade">
        <h2 className="section-title" style={{ textAlign: "center", fontSize: 40, margin: "0 0 6px" }}>{t.bookTitle}</h2>
        <p style={{ textAlign: "center", color: "var(--muted)" }}>{t.bookSub}</p>
        {bookingDone ? (
          <div style={{ background: "#e6ffe9", padding: 22, borderRadius: 12, textAlign: "center" }}>
            <h3>{t.thanks} {name}!</h3>
            <p>{t.appointment}: <b>{fittingDate} {fittingTime}</b></p>
            <p>{phone ? t.contactWa : t.contactEmail}</p>
            <button onClick={downloadReminder} style={{ background: "var(--dark)", color: "#fff", border: 0, padding: "13px 22px", borderRadius: 999, fontWeight: 700, cursor: "pointer" }}>{t.reminder}</button>
            <br /><button className="btn-gold" onClick={() => setBookingDone(false)} style={{ marginTop: 12, minWidth: 0 }}>{t.bookAgain}</button>
          </div>
        ) : (
          <form className="fitting-grid" onSubmit={submitBooking} noValidate>
            <div><label style={labelStyle}>{t.name}</label><input value={name} maxLength={50} placeholder="Neema Mushi" onChange={e => { setName(e.target.value.replace(/[^A-Za-zÀ-ÿ' ]/g, "")); setErrors({ ...errors, name: "" }) }} style={errors.name ? { borderColor: "#ff3b30" } : {}} />{errors.name && <small style={errStyle}>{errors.name}</small>}</div>
            <div className="two-col">
              <div><label style={labelStyle}>{t.whatsapp}</label><input type="tel" value={phone} maxLength={13} placeholder="0764 073 485" onChange={e => { setPhone(e.target.value.replace(/[^0-9+]/g, "")); setErrors({ ...errors, phone: "", contact: "" }) }} style={errors.phone || errors.contact ? { borderColor: "#ff3b30" } : {}} />{errors.phone && <small style={errStyle}>{errors.phone}</small>}</div>
              <div><label style={labelStyle}>{t.email}</label><input type="email" value={email} maxLength={80} placeholder="neema@email.com" onChange={e => { setEmail(e.target.value); setErrors({ ...errors, email: "", contact: "" }) }} style={errors.email || errors.contact ? { borderColor: "#ff3b30" } : {}} />{errors.email && <small style={errStyle}>{errors.email}</small>}</div>
            </div>
            {errors.contact && <small style={errStyle}>{errors.contact}</small>}
            <div><label style={labelStyle}>{t.dress}</label><select value={dressType} onChange={e => setDressType(e.target.value)}><option>Harusi</option><option>Send Off</option><option>Kitchen Party</option><option>Mitoko</option><option>Mwingine</option></select></div>
            <div className="three-col">
              <div><label style={labelStyle}>{t.fitting}</label><input type="date" min={todayStr} value={fittingDate} onClick={openPicker} onChange={e => chooseFittingDate(e.target.value)} style={errors.fittingDate ? { borderColor: "#ff3b30" } : {}} />{errors.fittingDate && <small style={errStyle}>{errors.fittingDate}</small>}</div>
              <div><label style={labelStyle}>{t.time}</label><input type="time" step="1800" min={minTime} max="19:00" value={fittingTime} onClick={openPicker} onChange={e => { setFittingTime(e.target.value); setErrors({ ...errors, fittingTime: "" }) }} style={errors.fittingTime ? { borderColor: "#ff3b30" } : {}} />{errors.fittingTime && <small style={errStyle}>{errors.fittingTime}</small>}</div>
              <div><label style={labelStyle}>{t.event}</label><input type="date" min={fittingDate || todayStr} value={eventDate} onClick={openPicker} onChange={e => { setEventDate(e.target.value); setErrors({ ...errors, eventDate: "" }) }} style={errors.eventDate ? { borderColor: "#ff3b30" } : {}} />{errors.eventDate && <small style={errStyle}>{errors.eventDate}</small>}</div>
            </div>
            <div><label style={labelStyle}>{t.notes} ({notes.length}/300)</label><textarea maxLength={300} style={{ height: 78 }} value={notes} onChange={e => setNotes(e.target.value)} placeholder={lang === "sw" ? "Rangi, vipimo maalum..." : "Colour, special measurements..."} /></div>
            <button type="submit" disabled={submitting} style={{ background: "#38242B", color: "#EAD8B4", border: "1px solid #A98C61", padding: 16, fontWeight: 800, fontSize: 15, cursor: "pointer", opacity: submitting ? .6 : 1 }}>{submitting ? t.sending : t.send}</button>
          </form>
        )}
      </div>

      {selected && (
        <div onClick={() => setSelected(null)} style={{ position: "fixed", inset: 0, background: "rgba(33,21,26,.9)", zIndex: 80, display: "flex", alignItems: "center", justifyContent: "center", padding: 18, overflowY: "auto" }}>
          <div onClick={e => e.stopPropagation()} style={{ maxWidth: 500, width: "100%", position: "relative", background: "#FFFDF9" }}>
            <button onClick={() => setSelected(null)} style={{ position: "absolute", top: 12, right: 12, background: "#fff", border: "none", fontSize: 20, width: 38, height: 38, borderRadius: "50%", cursor: "pointer", zIndex: 5 }}>✕</button>
            <DressMedia product={{ ...selected, img: selected.img || logo }} alt={selected.name || "Dada Fundi design"} height={480} />
            <div style={{ padding: 22 }}>
              <h3 className="section-title" style={{ fontSize: 32, margin: "0 0 4px" }}>{selected.name}</h3>
              <div style={{ color: "var(--muted)", fontSize: 13 }}>{selected.event || selected.cat} · <span className="rating-stars">{stars(selected.rating)}</span></div>
              <button onClick={() => toggleSaved(selected)} style={{ marginTop: 14, width: "100%", padding: 13, border: "1px solid #B9955B", background: "#FFFDF9", color: "#4A2630", fontWeight: 700, cursor: "pointer" }}>{savedIds.includes(selected.id) ? t.savedDesign : t.saveDesign}</button>
              <button type="button" className="like-btn" onClick={() => { chooseDress(selected); setSelected(null) }}>{t.addChosen}</button>
            </div>
          </div>
        </div>
      )}

      {showCart && (
        <div style={{ position: "fixed", top: 0, right: 0, width: 360, maxWidth: "92vw", height: "100dvh", background: "#fff", padding: 24, zIndex: 85, overflowY: "auto" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><h2 className="section-title" style={{ fontSize: 34 }}>{t.chosen}</h2><button onClick={() => setShowCart(false)} style={{ border: "none", background: "none", fontSize: 22, cursor: "pointer" }}>✕</button></div>
          {cart.length === 0 && <p style={{ color: "var(--muted)" }}>{t.noChosen}</p>}
          {cart.map(i => <div key={i.id} style={{ display: "flex", gap: 12, marginBottom: 16, alignItems: "center" }}>
            <img src={i.img || logo} alt={i.name} style={{ width: 62, height: 76, objectFit: "cover" }} />
            <div style={{ flex: 1 }}><b>{i.name}</b><div style={{ color: "var(--burgundy)", fontSize: 13 }}>{i.event || i.cat}</div></div>
            <button onClick={() => setCart(cart.filter(x => x.id !== i.id))} style={{ border: "none", background: "none", cursor: "pointer", color: "#8C2943", fontWeight: 700 }}>{t.remove}</button></div>)}
          <hr />
          <a href={`https://wa.me/255764073485?text=${whatsappMsg}`} target="_blank" rel="noreferrer" style={{ display: "block", textAlign: "center", background: "#25D366", color: "#fff", padding: 15, fontWeight: 800, textDecoration: "none" }}>{t.askWa}</a>
          <a href={`mailto:philiponassari01@gmail.com?subject=${encodeURIComponent("Napenda mavazi haya - Dada Fundi")}&body=${whatsappMsg}`} style={{ display: "block", textAlign: "center", background: "#38242B", color: "#EAD8B4", padding: 15, fontWeight: 800, textDecoration: "none", marginTop: 10 }}>{t.askEmail}</a>
        </div>
      )}

      {showSaved && <>
        <div className="drawer-backdrop" onClick={() => setShowSaved(false)} />
        <aside className="saved-drawer"><div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><h2 className="section-title" style={{ margin: 0, fontSize: 34 }}>{t.saved}</h2><button onClick={() => setShowSaved(false)} style={{ border: 0, background: "transparent", fontSize: 25, cursor: "pointer" }}>×</button></div>
          {savedProducts.length === 0 ? <p style={{ color: "var(--muted)", lineHeight: 1.7 }}>{t.noSaved}</p>
          : savedProducts.map(p => <div key={p.id} style={{ display: "flex", gap: 12, alignItems: "center", padding: "14px 0", borderBottom: "1px solid #EEE5DC" }}>
              <img src={p.img || logo} alt={p.name} loading="lazy" style={{ width: 68, height: 84, objectFit: "cover" }} />
              <div style={{ flex: 1 }}><b>{p.name}</b><div style={{ color: "var(--muted)", fontSize: 12 }}>{p.event || p.cat}</div>
                <button onClick={() => { setShowSaved(false); chooseDress(p) }} style={{ marginTop: 8, border: 0, background: "#4A2630", color: "#fff", padding: "8px 11px", cursor: "pointer" }}>{t.askDress}</button></div>
              <button onClick={() => toggleSaved(p)} style={{ border: 0, background: "transparent", color: "#8C2943", fontSize: 20, cursor: "pointer" }}>♥</button></div>)}
        </aside></>}

      <button className="tips-float" onClick={() => setShowTips(true)}>?</button>
      {showTips && (
        <div className="tips-backdrop" onClick={() => setShowTips(false)}>
          <div className="tips-card" onClick={e => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h3>{lang === "sw" ? "Jinsi ya Kutumia" : "How to Use"}</h3>
              <button onClick={() => setShowTips(false)} style={{ border: 0, background: "transparent", fontSize: 24, cursor: "pointer" }}>×</button>
            </div>
            <ul className="tips-list">
              <li><span className="tips-icon">1</span>{lang === "sw" ? "Slide picha pembeni kuona picha na video nyingine za gauni." : "Slide the picture sideways to see other pictures and videos."}</li>
              <li><span className="tips-icon">2</span>{lang === "sw" ? "Gusa moyo kuhifadhi design unayoipenda." : "Tap the heart to save a design you like."}</li>
              <li><span className="tips-icon">3</span>{lang === "sw" ? "Bonyeza Napenda Hii chini ya picha, chaguo lako litafunguka moja kwa moja." : "Tap I Like This below the picture, your choices will open straight away."}</li>
              <li><span className="tips-icon">4</span>{lang === "sw" ? "Panga Miadi: jina, WhatsApp au email, tarehe na saa. Kama huna WhatsApp, weka email tu." : "Arrange an appointment: name, WhatsApp or email, date and time. If you have no WhatsApp, add email only."}</li>
              <li><span className="tips-icon">5</span>{lang === "sw" ? "Bonyeza EN kubadilisha lugha. WhatsApp ya kijani ni ya kuuliza moja kwa moja." : "Tap SW for Kiswahili. The green WhatsApp button is for asking directly."}</li>
            </ul>
            <button className="btn-gold" onClick={() => setShowTips(false)} style={{ width: "100%", marginTop: 20, minWidth: 0 }}>{lang === "sw" ? "NIMELEWA" : "GOT IT"}</button>
          </div>
        </div>
      )}

      <nav className="mobile-actionbar"><button onClick={() => scrollTo("booking")}><span>◷</span><span>{lang === "sw" ? "MIADI" : "APPOINTMENT"}</span></button><button onClick={() => setShowSaved(true)}><span>♡{savedIds.length > 0 ? ` ${savedIds.length}` : ""}</span><span>{lang === "sw" ? "HIFADHI" : "SAVED"}</span></button></nav>
      <a href="https://wa.me/255764073485" target="_blank" rel="noreferrer" className="whatsapp-float" aria-label="WhatsApp"><WhatsAppIcon /></a>

      <footer id="footer">
        <img src={logo} alt="Dada Fundi" loading="lazy" style={{ width: 114, height: 70, objectFit: "contain", marginBottom: 10 }} />
        <div className="rating-stars">★★★★★</div>
        <p style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: 30, margin: "8px 0 2px" }}>Dada <span style={{ color: "var(--gold-soft)" }}>Fundi</span></p>
        <p style={{ color: "var(--gold-soft)", fontSize: 11, letterSpacing: 3 }}>JUJU STITCHES & DESIGNS</p>
        <div style={{ display: "flex", gap: 12, justifyContent: "center", margin: "16px 0" }}>
          <a href="https://instagram.com/jujustitches_" target="_blank" rel="noreferrer" style={{ width: 46, height: 46, borderRadius: "50%", display: "grid", placeItems: "center", color: "#fff", background: "linear-gradient(45deg,#feda75,#fa7e1e,#d62976,#962fbf,#4f5bd5)" }}><InstagramIcon /></a>
          <a href="https://www.facebook.com/share/18wsNvpi6f/?mibextid=wwXIfr" target="_blank" rel="noreferrer" style={{ width: 46, height: 46, borderRadius: "50%", display: "grid", placeItems: "center", color: "#fff", background: "#1877F2" }}><FacebookIcon /></a>
          <a href="https://www.tiktok.com/@jujustitches_" target="_blank" rel="noreferrer" style={{ width: 46, height: 46, borderRadius: "50%", display: "grid", placeItems: "center", color: "#fff", background: "#000" }}><TikTokIcon /></a>
          <a href="https://wa.me/255764073485" target="_blank" rel="noreferrer" style={{ width: 46, height: 46, borderRadius: "50%", display: "grid", placeItems: "center", color: "#fff", background: "#25D366" }}><WhatsAppIcon /></a>
        </div>
        <p style={{ color: "#E9DED7", fontSize: 14 }}>@jujustitches_ • 0764 073 485</p>
        <p style={{ opacity: .65, fontSize: 13 }}>{lang === "sw" ? "Tunashona Nguo za Harusi, Send Off, Kitchen Party na Mitoko Mingine" : "We sew wedding, send-off, kitchen party and other occasion garments"}</p>
        <p style={{ opacity: .45, fontSize: 11, marginTop: 18 }}>© {new Date().getFullYear()} Dada Fundi • Juju Stitches & Designs</p>
      </footer>
    </div></div>
  )
}