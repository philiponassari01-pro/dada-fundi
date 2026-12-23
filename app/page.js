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

export default function Home() {
  const [products, setProducts] = useState([]); const [cart, setCart] = useState([])
  const [cat, setCat] = useState("All"); const [search, setSearch] = useState("")
  const [showCart, setShowCart] = useState(false); const [selected, setSelected] = useState(null)
  const [savedIds, setSavedIds] = useState([]); const [savedReady, setSavedReady] = useState(false); const [showSaved, setShowSaved] = useState(false); const [menuOpen, setMenuOpen] = useState(false)
  const [name, setName] = useState(""); const [phone, setPhone] = useState("")
  const [dressType, setDressType] = useState("Harusi"); const [fittingDate, setFittingDate] = useState("")
  const [fittingTime, setFittingTime] = useState("10:00"); const [eventDate, setEventDate] = useState("")
  const [notes, setNotes] = useState(""); const [bookingDone, setBookingDone] = useState(false)
  const [errors, setErrors] = useState({}); const [submitting, setSubmitting] = useState(false); const [productsLoading, setProductsLoading] = useState(true)

  useEffect(() => { try { setSavedIds(JSON.parse(window.localStorage.getItem("dada-fundi-saved") || "[]")) } catch { setSavedIds([]) } setSavedReady(true) }, [])
  useEffect(() => { if (savedReady) { try { window.localStorage.setItem("dada-fundi-saved", JSON.stringify(savedIds)) } catch (error) { console.warn(error) } } }, [savedIds, savedReady])
  useEffect(() => { let active = true; supabase.from("products").select("id,name,cat,event,img,rating").order("id", { ascending: true }).then(({ data, error }) => { if (!active) return; if (error) console.error(error); setProducts(data || []); setProductsLoading(false) }); return () => { active = false } }, [])

  const filtered = products.filter(p => (cat === "All" || p.cat === cat || p.event === cat) && [p.name, p.cat, p.event].some(v => (v || "").toLowerCase().includes(search.toLowerCase())))
  const whatsappMsg = encodeURIComponent(`Habari Dada Fundi! Napenda mavazi haya:\n${cart.map(i => `- ${i.name} (${i.event || i.cat || ""}) x${i.qty}`).join("\n")}\nNaomba maelezo zaidi.`)
  const localToday = new Date(); localToday.setMinutes(localToday.getMinutes() - localToday.getTimezoneOffset()); const todayStr = localToday.toISOString().split("T")[0]
  const stars = r => { const n = Math.min(5, Math.max(0, Number(r) || 5)); return "★".repeat(n) + "☆".repeat(5 - n) }
  const addToCart = p => { const f = cart.find(i => i.id === p.id); if (f) setCart(cart.map(i => i.id === p.id ? { ...i, qty: i.qty + 1 } : i)); else setCart([...cart, { ...p, qty: 1 }]) }
  const toggleSaved = p => setSavedIds(ids => ids.includes(p.id) ? ids.filter(id => id !== p.id) : [...ids, p.id])
  const savedProducts = products.filter(p => savedIds.includes(p.id))
  const scrollTo = id => { setMenuOpen(false); document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }) }
  const logo = "https://qtfvkqzawapgmhpahbxp.supabase.co/storage/v1/object/public/products/pic2.png"

  const validateBooking = () => {
    const e = {}; const cleanName = name.trim().replace(/\s+/g, " "); const cleanPhone = phone.replace(/[\s-]/g, ""); const today = new Date(); today.setHours(0,0,0,0)
    if (cleanName.length < 3) e.name = "Andika jina kamili, angalau herufi 3"
    else if (cleanName.length > 50) e.name = "Jina ni refu sana, max herufi 50"
    else if (!/^[A-Za-zÀ-ÿ' ]+$/.test(cleanName)) e.name = "Jina liwe herufi tu, hakuna namba"
    if (!/^(?:\+255|255|0)(6|7)\d{8}$/.test(cleanPhone)) e.phone = "Simu si sahihi. Mfano: 0764073485"
    if (!fittingDate) e.fittingDate = "Chagua tarehe ya fitting"
    else if (new Date(fittingDate) < today) e.fittingDate = "Fitting haiwezi kuwa tarehe iliyopita"
    else if (new Date(fittingDate) > new Date(Date.now() + 365*24*60*60*1000)) e.fittingDate = "Fitting ni mbali sana, max mwaka 1"
    if (!eventDate) e.eventDate = "Chagua tarehe ya shughuli"
    else if (fittingDate && new Date(eventDate) < new Date(fittingDate)) e.eventDate = "Shughuli lazima iwe baada ya fitting"
    if (!fittingTime) e.fittingTime = "Chagua saa"
    else if (fittingTime < "08:00" || fittingTime > "19:00") e.fittingTime = "Saa za kazi ni 08:00 hadi 19:00"
    if (notes.length > 300) e.notes = "Maelezo max herufi 300"
    setErrors(e); return Object.keys(e).length === 0 ? { cleanName, cleanPhone } : null
  }
  const submitBooking = async e => {
    e.preventDefault(); if (submitting) return
    const valid = validateBooking(); if (!valid) { alert("Tafadhali rekebisha makosa yenye rangi nyekundu"); return }
    setSubmitting(true)
    const phone255 = valid.cleanPhone.startsWith("+") ? valid.cleanPhone.slice(1) : valid.cleanPhone.startsWith("0") ? "255" + valid.cleanPhone.slice(1) : valid.cleanPhone
    const { error } = await supabase.from("bookings").insert([{ name: valid.cleanName, phone: phone255, dress_type: dressType, fitting_date: fittingDate, fitting_time: fittingTime, event_date: eventDate, notes: notes.trim().slice(0,300), total_amount: 0, amount_paid: 0, payment_status: "Hajailipa" }])
    setSubmitting(false); if (error) { alert("Booking imeshindikana: " + error.message); return }
    const msg = encodeURIComponent(`BOOKING MPYA - DADA FUNDI\n\nJina: ${valid.cleanName}\nSimu: ${phone255}\nAina: ${dressType}\nFitting: ${fittingDate} Saa ${fittingTime}\nShughuli: ${eventDate}\nMaelezo: ${notes.trim() || "-"}`)
    window.open(`https://wa.me/255764073485?text=${msg}`, "_blank", "noopener,noreferrer"); setBookingDone(true)
  }
  const calendarLink = () => { const date = fittingDate.replaceAll("-", ""); return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent("Fitting - Dada Fundi")}&dates=${date}T070000Z/${date}T080000Z&details=${encodeURIComponent("Fitting na Dada Fundi, Dar es Salaam. Simu 0764073485")}` }
  const labelStyle = { fontWeight: 600, fontSize: 14, display: "block", marginBottom: 6 }
  const errStyle = { color: "#ff3b30", fontSize: 12, display: "block", marginTop: 4 }

  return (
    <div className="site-shell">
      <div className="site-content">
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
          .site-shell{background:var(--bg);position:relative;min-height:100vh}
          .site-shell::before{content:'';position:fixed;left:50%;top:50%;width:min(88vmin,720px);height:min(88vmin,720px);background:url('https://qtfvkqzawapgmhpahbxp.supabase.co/storage/v1/object/public/products/pic2.png') center/contain no-repeat;opacity:.055;pointer-events:none;z-index:0;animation:logoBgRotate 90s linear infinite}
          .site-content{background:transparent;position:relative;z-index:1;min-height:100vh}
          .anim-fade{animation:fadeUp .8s ease both}.anim-sparkle{display:inline-block;animation:sparkle 1.6s ease-in-out infinite}
          .marquee-track{display:flex;gap:50px;white-space:nowrap;width:max-content;animation:marquee 24s linear infinite}
          .site-header{position:sticky;top:0;z-index:45;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:14px clamp(16px,5vw,64px);background:rgba(33,21,26,.97);backdrop-filter:blur(14px);border-bottom:1px solid rgba(229,209,170,.3);box-shadow:0 8px 30px rgba(20,12,15,.12)}
          .brand-lockup{display:flex;align-items:center;gap:9px;text-decoration:none;color:#FFF;min-width:0}
          .brand-lockup img{width:54px;height:48px;object-fit:contain;flex-shrink:0}
          .brand-title{font-family:'Cormorant Garamond',serif;font-size:1.3rem;font-weight:700;letter-spacing:.07em;white-space:nowrap;line-height:1}
          .brand-sub{font-size:8px;color:var(--gold-soft);letter-spacing:1.8px;white-space:nowrap}
          .desktop-nav{display:flex;align-items:center;gap:clamp(16px,2.6vw,34px)}
          .desktop-nav a{color:#F7EEE8;text-decoration:none;font-size:11px;letter-spacing:.13em;text-transform:uppercase;font-weight:600}
          .desktop-nav a:hover{color:var(--gold-soft)}
          .header-actions{display:flex;align-items:center;gap:8px;flex-shrink:0}
          .icon-btn{position:relative;display:inline-flex;align-items:center;justify-content:center;width:42px;height:42px;border-radius:999px;border:1px solid rgba(229,209,170,.4);background:rgba(255,255,255,.07);color:var(--gold-soft);cursor:pointer;font-size:16px;transition:.3s}
          .icon-btn:hover{transform:translateY(-2px);background:rgba(185,149,91,.25)}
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
          .btn-cat:hover{transform:translateY(-2px)}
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
          .atelier-section{margin:12px 0 76px;padding:88px max(24px,calc((100vw - 1120px)/2));background:rgba(240,233,225,.92);position:relative;overflow:hidden}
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
          .about-section{background:#2D2025;color:#F8EEE5;padding:84px 24px;margin-bottom:76px}
          .about-inner{max-width:1080px;margin:auto;display:grid;grid-template-columns:.85fr 1.15fr;align-items:center;gap:56px}
          .about-mark{position:relative;min-height:350px;display:grid;place-items:center;background:linear-gradient(145deg,#4A2D37,#261B20);border:1px solid rgba(229,209,170,.24);overflow:hidden}
          .about-mark:before{content:'';position:absolute;inset:0;background:url('https://qtfvkqzawapgmhpahbxp.supabase.co/storage/v1/object/public/products/pic2.png') center/contain no-repeat;opacity:.13;animation:logoSlowRotate 110s linear infinite}
          .about-mark img{position:relative;width:58%;height:180px;object-fit:contain}
          .about-kicker{color:#D5B985;font-size:10px;letter-spacing:.2em;font-weight:800}
          .about-copy h2{font-family:'Cormorant Garamond',serif;color:#FFF4E9;font-size:clamp(3rem,5.3vw,4.8rem);line-height:.95;margin:12px 0}
          .about-copy p{color:#D7C9C1;line-height:1.85}
          .fitting-panel{max-width:760px;margin:0 auto 85px;padding:clamp(24px,4vw,46px);background:#FFFDF9;border:1px solid #E5D8C8;border-radius:3px;box-shadow:0 25px 75px rgba(48,35,38,.1)}
          .section-title{font-family:'Cormorant Garamond',serif}
          .fitting-grid{display:grid;gap:13px}
          @media(min-width:640px){.fitting-grid .two-col{display:grid;grid-template-columns:1fr 1fr;gap:12px}.fitting-grid .three-col{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}}
          .fitting-grid input,.fitting-grid select,.fitting-grid textarea{width:100%;padding:13px 14px;border-radius:2px;border:1px solid #DDD2C7;background:#FFF;font:inherit}
          .fitting-grid input:focus,.fitting-grid select:focus,.fitting-grid textarea:focus{outline:none;border-color:var(--burgundy);box-shadow:0 0 0 3px rgba(185,149,91,.3)}
          .whatsapp-float{position:fixed;right:22px;bottom:22px;z-index:50;width:58px;height:58px;border-radius:999px;display:grid;place-items:center;background:#25D366;color:#FFF;text-decoration:none;box-shadow:0 10px 24px rgba(37,211,102,.38);animation:waPulse 2.4s infinite}
          .zoom-img{animation:fadeUp .3s ease}
          .drawer-backdrop{position:fixed;inset:0;background:rgba(25,14,18,.52);z-index:68}
          .saved-drawer{position:fixed;right:0;top:0;height:100dvh;width:min(420px,92vw);overflow:auto;background:#FFFDF9;z-index:69;padding:22px;box-shadow:-15px 0 45px rgba(0,0,0,.18)}
          footer#footer{background:#21171B;color:#fff;text-align:center;padding:40px 24px 34px;border-top:1px solid rgba(229,209,170,.35)}
          @media(max-width:900px){.atelier-grid{grid-template-columns:repeat(2,1fr)}.atelier-card:last-child{grid-column:span 2}}
          @media(max-width:760px){
            .site-header{padding:10px 14px;min-height:66px}.brand-lockup img{width:48px;height:44px}.brand-title{font-size:1.12rem}.brand-sub{font-size:7px}
            .desktop-nav,.header-actions .social-jump{display:none}.header-actions{gap:6px}.icon-btn{width:38px;height:38px}
            .menu-toggle{display:inline-flex;align-items:center;justify-content:center;width:39px;height:39px;border:1px solid rgba(229,209,170,.45);border-radius:50%;background:transparent;color:var(--gold-soft);font-size:20px}
            .mobile-menu{display:flex;position:sticky;top:66px;z-index:44;flex-direction:column;background:#2B171F;padding:8px 18px 14px}
            .mobile-menu a{padding:14px 4px;color:#fff;text-decoration:none;border-bottom:1px solid rgba(229,209,170,.14);font-size:12px;letter-spacing:.13em;text-transform:uppercase;font-weight:600}
            .hero{grid-template-columns:1fr;min-height:0;padding:44px 21px 34px;gap:26px}
            .hero h1{font-size:clamp(3.1rem,14vw,4.5rem);max-width:10ch}.hero-sub{font-size:.96rem}.hero-actions .btn-gold{width:100%}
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
            .about-section{padding:56px 20px}.about-inner{grid-template-columns:1fr;gap:26px}.about-mark{min-height:230px}.about-copy h2{font-size:3.2rem}
            .fitting-panel{margin:0 14px 92px;padding:24px 16px}
            .fitting-grid .two-col,.fitting-grid .three-col{display:grid;grid-template-columns:1fr;gap:12px}
            .fitting-grid input,.fitting-grid select,.fitting-grid textarea{font-size:16px;min-height:48px}
            .mobile-actionbar{display:grid;grid-template-columns:repeat(2,1fr);position:fixed;left:0;right:0;bottom:0;z-index:55;padding:8px 10px calc(8px + env(safe-area-inset-bottom));background:rgba(35,20,26,.97);border-top:1px solid rgba(229,209,170,.4)}
            .mobile-actionbar button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;min-height:46px;border:0;background:transparent;color:#F8EEE6;font:600 9px 'Plus Jakarta Sans';letter-spacing:.07em}
            .mobile-actionbar button span:first-child{font-size:19px;color:var(--gold-soft)}
            .whatsapp-float{right:13px;bottom:78px;width:50px;height:50px}
            footer#footer{padding-bottom:98px}
          }
          @media(max-width:370px){.atelier-grid{grid-template-columns:1fr}.atelier-card:last-child{grid-column:auto}.hero h1{font-size:2.9rem}}
          @media(prefers-reduced-motion:reduce){*,*:before,*:after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important}}
        ` }} />

        <div style={{ background: "var(--burgundy)", color: "#fff", overflow: "hidden", padding: "8px 0" }}>
          <div className="marquee-track">{[1,2].map(i => <span key={i} style={{ fontWeight: 600, fontSize: 13 }}>👗 Karibu Dada Fundi ✨ &nbsp; Pima • Shona • Ng'aa ✨ &nbsp; Harusi • Send Off • Kitchen Party 💃 &nbsp; Book Fitting Leo 📏 &nbsp; Buruta Picha Kuzungusha 🔄 &nbsp;</span>)}</div>
        </div>

        <header className="site-header">
          <a className="brand-lockup" href="#" aria-label="Dada Fundi homepage">
            <img src={logo} alt="Dada Fundi official logo" fetchpriority="high" />
            <span><span className="brand-title">DADA <span style={{ color: "var(--gold-soft)" }}>FUNDI</span></span><br /><span className="brand-sub">JUJU STITCHES & DESIGNS</span></span>
          </a>
          <nav className="desktop-nav" aria-label="Main navigation">
            <a href="#about">About</a><a href="#gallery">Gallery</a><a href="#booking">Bookings</a><a href="#footer">Contact</a>
          </nav>
          <div className="header-actions">
            <button className="icon-btn social-jump" aria-label="Social media" onClick={() => scrollTo("footer")}>◎</button>
            <button className="icon-btn" aria-label="Open fitting booking" onClick={() => scrollTo("booking")}>♧</button>
            <button className="icon-btn" aria-label="Open saved designs" onClick={() => setShowSaved(true)}>♡{savedIds.length > 0 && <span className="badge-count">{savedIds.length}</span>}</button>
            <button className="menu-toggle" aria-label="Menu" aria-expanded={menuOpen} onClick={() => setMenuOpen(v => !v)}>{menuOpen ? "×" : "☰"}</button>
          </div>
        </header>
        {menuOpen && <nav className="mobile-menu"><a href="#about" onClick={() => setMenuOpen(false)}>About</a><a href="#gallery" onClick={() => setMenuOpen(false)}>Gallery</a><a href="#booking" onClick={() => setMenuOpen(false)}>Bookings</a><a href="#footer" onClick={() => setMenuOpen(false)}>Contact</a></nav>}

        <div className="search-wrap">
          <input aria-label="Tafuta mavazi" placeholder="Tafuta gauni au occasion..." value={search} maxLength={50} onChange={e => setSearch(e.target.value)} />
        </div>

        <section className="hero">
          <div className="hero-copy">
            <div className="hero-eyebrow anim-fade">JUJU STITCHES & DESIGNS · DAR ES SALAAM</div>
            <h1 className="anim-fade" style={{ animationDelay: ".12s" }}>Uzuri <span className="gold-word">Unaoshonwa</span> Kwa Ajili Yako.</h1>
            <p className="hero-sub anim-fade" style={{ animationDelay: ".24s" }}>Mavazi ya kipekee, yaliyobuniwa kwa ustadi na kushonwa kwa upendo.</p>
            <div className="hero-rating anim-fade" style={{ animationDelay: ".34s" }}><span className="rating-stars">★★★★★</span> &nbsp; Couture · Custom tailoring · Special occasions</div>
            <div className="anim-fade" style={{ animationDelay: ".44s" }}>
              <button className="btn-gold" onClick={() => scrollTo("booking")}>PANGA FITTING <span>↗</span></button>
            </div>
            <div className="hero-signature anim-fade" style={{ animationDelay: ".56s" }}><span className="signature-line" /> Ubunifu wako. Mshono wetu. Uzuri wako.</div>
          </div>
          <div className="hero-visual anim-fade" style={{ animationDelay: ".2s" }}>
            <img src="https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=1200&q=85" alt="Elegant couture styling" />
          </div>
        </section>

        <section id="shop">
          <div className="collection-intro">
            <span className="eyebrow">THE DADA FUNDI EDIT</span>
            <h2>Ubunifu unaokutambulisha.</h2>
            <p>Chagua muonekano unaoendana na siku yako. Kila design ina nafasi ya kuonesha haiba yako.</p>
          </div>
          <div className="category-bar">
            {["All", "Harusi", "Send Off", "Kitchen Party", "Mitoko"].map(c => (
              <button key={c} className="btn-cat" aria-pressed={cat === c} onClick={() => setCat(c)} style={{ border: cat === c ? "1px solid var(--gold)" : "1px solid rgba(74,38,48,.25)", background: cat === c ? "#38242B" : "#fff", color: cat === c ? "#EAD8B4" : "var(--ink)", fontWeight: 700 }}>{c === "All" ? "Yote ✨" : c}</button>
            ))}
          </div>
          <div className="catalog-grid">
            {filtered.map((p, i) => (
              <article key={p.id} className="dress-card anim-fade" onClick={() => setSelected(p)} style={{ animationDelay: `${i * 0.1}s` }}>
                <div style={{ position: "relative" }}>
                  <RotatablePic src={p.img || logo} alt={p.name || "Dada Fundi design"} />
                  <button className="save-design" aria-label="Hifadhi design" aria-pressed={savedIds.includes(p.id)} onClick={e => { e.stopPropagation(); toggleSaved(p) }}>{savedIds.includes(p.id) ? "♥" : "♡"}</button>
                  <span style={{ position: "absolute", top: 12, left: 12, background: "rgba(255,255,255,.92)", color: "var(--burgundy)", padding: "6px 11px", borderRadius: 999, fontSize: 10, fontWeight: 800, letterSpacing: 1, pointerEvents: "none", zIndex: 2 }}>BY DADA FUNDI</span>
                  <span style={{ position: "absolute", top: 62, right: 12, background: "var(--dark)", color: "var(--gold-soft)", padding: "6px 10px", borderRadius: 999, fontSize: 12, fontWeight: 700, pointerEvents: "none", zIndex: 2 }}>★ {(Number(p.rating) || 5).toFixed(1)}</span>
                </div>
                <div className="dress-body">
                  <div style={{ color: "var(--burgundy)", fontSize: 11, fontWeight: 800, letterSpacing: 2 }}>🎉 {(p.event || p.cat || "Mitoko").toUpperCase()}</div>
                  <h3>{p.name}</h3>
                  <div><span className="rating-stars anim-sparkle" style={{ fontSize: 17 }}>{stars(p.rating)}</span> <span style={{ color: "var(--muted)", fontSize: 13 }}>({(Number(p.rating) || 5).toFixed(1)})</span></div>
                  <p style={{ fontSize: 11, color: "#aaa", margin: "6px 0 0" }}>👆 Buruta picha kuzungusha</p>
                  <button className="btn-dark" onClick={e => { e.stopPropagation(); addToCart(p) }} style={{ marginTop: 12, width: "100%", background: "#38242B", color: "#EAD8B4", border: "1px solid #A98C61", padding: "12px 16px", borderRadius: 2, fontWeight: 700 }}>❤️ Napenda Hii +</button>
                </div>
              </article>
            ))}
          </div>
          {!productsLoading && filtered.length === 0 && <p style={{ textAlign: "center", color: "var(--muted)", padding: "0 24px 60px" }}>{products.length === 0 ? "Mavazi yanaandaliwa. Tembelea tena hivi karibuni." : "Hakuna design iliyolingana na utafutaji wako."}</p>}
          {productsLoading && <p style={{ textAlign: "center", color: "var(--muted)", paddingBottom: 60 }}>Tunapakia mavazi...</p>}
        </section>

        <section id="gallery" className="atelier-section">
          <div className="atelier-heading"><span className="eyebrow">INSIDE THE ATELIER</span><h2>Uzuri huanzia kwenye <em>maelezo.</em></h2><p>Safari ya vazi lako hujengwa hatua kwa hatua, kwa umakini, mawasiliano na ufundi.</p></div>
          <div className="atelier-grid">
            <article className="atelier-card atelier-card-feature"><span className="atelier-number">01</span><span className="atelier-symbol">✎</span><h3>Wazo na ubunifu</h3><p>Tunasikiliza unachopenda na kupanga muonekano unaoendana na tukio lako.</p><span className="atelier-rule" /></article>
            <article className="atelier-card"><span className="atelier-number">02</span><span className="atelier-symbol">✧</span><h3>Vitambaa na rangi</h3><p>Tunachagua muundo, rangi na kitambaa kulingana na design yako.</p><span className="atelier-rule" /></article>
            <article className="atelier-card"><span className="atelier-number">03</span><span className="atelier-symbol">⌁</span><h3>Vipimo na fitting</h3><p>Tunazingatia vipimo na marekebisho ili vazi likae vizuri mwilini.</p><span className="atelier-rule" /></article>
            <article className="atelier-card"><span className="atelier-number">04</span><span className="atelier-symbol">〰</span><h3>Ushonaji</h3><p>Kila sehemu ya vazi hushughulikiwa kwa umakini wa mshono na umbo.</p><span className="atelier-rule" /></article>
            <article className="atelier-card"><span className="atelier-number">05</span><span className="atelier-symbol">✦</span><h3>Umaliziaji</h3><p>Tunakagua maelezo ya mwisho kabla ya vazi lako kuwa tayari.</p><span className="atelier-rule" /></article>
          </div>
          <div className="atelier-note"><span>MADE WITH INTENTION</span><p>Si vazi tu. Ni namna unavyojisikia unapolivaa.</p></div>
        </section>

        <section id="about" className="about-section">
          <div className="about-inner">
            <div className="about-mark"><img src={logo} alt="Dada Fundi official logo" loading="lazy" /></div>
            <div className="about-copy"><span className="about-kicker">OUR STORY · JUJU STITCHES & DESIGNS</span><h2>Kila mshono una hadithi yake.</h2>
              <p>Dada Fundi ni atelier ya ubunifu na ushonaji inayokusaidia kuvaa kwa kujiamini kwenye siku zako za kipekee. Tunajali umbo, kitambaa, fitting na umaliziaji ili kila vazi lihisi kuwa lako kweli.</p>
              <p>Kuanzia Harusi na Send Off hadi Kitchen Party na mitoko, tunaanza kwa kusikiliza unachotaka kisha tunakusaidia kukibadilisha kuwa vazi lenye upekee.</p>
              <button className="btn-gold" onClick={() => scrollTo("booking")}>ZUNGUMZA NA FUNDI ↗</button></div>
          </div>
        </section>

        <div id="booking" className="fitting-panel anim-fade">
          <h2 className="section-title" style={{ textAlign: "center", fontSize: 40, margin: "0 0 6px" }}>📅 Book Fitting Yako</h2>
          <p style={{ textAlign: "center", color: "var(--muted)" }}>Jaza fomu, tutakutumia kumbusho siku ya fitting</p>
          {bookingDone ? (
            <div style={{ background: "#e6ffe9", padding: 22, borderRadius: 12, textAlign: "center" }}>
              <h3>✅ Asante {name}!</h3><p>Fitting: <b>{fittingDate} Saa {fittingTime}</b> • Shughuli: <b>{eventDate}</b></p>
              <a href={calendarLink()} target="_blank" rel="noreferrer" style={{ display: "inline-block", background: "var(--dark)", color: "#fff", padding: "12px 24px", borderRadius: 999, textDecoration: "none", fontWeight: 700, margin: 6 }}>📅 Weka Kumbusho Calendar</a>
              <br /><button className="btn-gold" onClick={() => setBookingDone(false)} style={{ marginTop: 10, minWidth: 0 }}>Book Mwingine</button>
            </div>
          ) : (
            <form className="fitting-grid" onSubmit={submitBooking} noValidate>
              <div className="two-col">
                <div><label style={labelStyle}>👩 Jina Lako *</label><input value={name} maxLength={50} autoComplete="name" placeholder="Neema Mushi" onChange={e => { setName(e.target.value.replace(/[^A-Za-zÀ-ÿ' ]/g, "")); setErrors({ ...errors, name: "" }) }} style={errors.name ? { borderColor: "#ff3b30" } : {}} />{errors.name && <small style={errStyle}>{errors.name}</small>}</div>
                <div><label style={labelStyle}>📞 Simu / WhatsApp *</label><input type="tel" inputMode="tel" value={phone} maxLength={13} autoComplete="tel" placeholder="0764 073 485" onChange={e => { setPhone(e.target.value.replace(/[^0-9+]/g, "")); setErrors({ ...errors, phone: "" }) }} style={errors.phone ? { borderColor: "#ff3b30" } : {}} />{errors.phone && <small style={errStyle}>{errors.phone}</small>}</div>
              </div>
              <div><label style={labelStyle}>👗 Aina ya Gauni</label><select value={dressType} onChange={e => setDressType(e.target.value)}><option>Harusi</option><option>Send Off</option><option>Kitchen Party</option><option>Mitoko</option><option>Mwingine</option></select></div>
              <div className="three-col">
                <div><label style={labelStyle}>📏 Fitting *</label><input type="date" min={todayStr} value={fittingDate} onChange={e => { setFittingDate(e.target.value); setErrors({ ...errors, fittingDate: "" }) }} style={errors.fittingDate ? { borderColor: "#ff3b30" } : {}} />{errors.fittingDate && <small style={errStyle}>{errors.fittingDate}</small>}</div>
                <div><label style={labelStyle}>🕐 Saa</label><input type="time" min="08:00" max="19:00" value={fittingTime} onChange={e => { setFittingTime(e.target.value); setErrors({ ...errors, fittingTime: "" }) }} style={errors.fittingTime ? { borderColor: "#ff3b30" } : {}} />{errors.fittingTime && <small style={errStyle}>{errors.fittingTime}</small>}</div>
                <div><label style={labelStyle}>🎉 Shughuli *</label><input type="date" min={fittingDate || todayStr} value={eventDate} onChange={e => { setEventDate(e.target.value); setErrors({ ...errors, eventDate: "" }) }} style={errors.eventDate ? { borderColor: "#ff3b30" } : {}} />{errors.eventDate && <small style={errStyle}>{errors.eventDate}</small>}</div>
              </div>
              <div><label style={labelStyle}>💬 Maelezo <span style={{ color: "#999", fontWeight: 400 }}>({notes.length}/300)</span></label><textarea maxLength={300} style={{ height: 78 }} value={notes} onChange={e => setNotes(e.target.value)} placeholder="Rangi, vipimo maalum..." /></div>
              <button type="submit" disabled={submitting} style={{ background: "#38242B", color: "#EAD8B4", border: "1px solid #A98C61", padding: 16, borderRadius: 2, fontWeight: 800, fontSize: 15, cursor: "pointer", opacity: submitting ? .6 : 1 }}>{submitting ? "Inatuma... ⏳" : "Tuma Booking kwa WhatsApp 💬"}</button>
            </form>
          )}
        </div>

        {selected && (
          <div onClick={() => setSelected(null)} style={{ position: "fixed", inset: 0, background: "rgba(33,21,26,.9)", zIndex: 60, display: "flex", alignItems: "center", justifyContent: "center", padding: 18, overflowY: "auto" }}>
            <div className="zoom-img dress-card" onClick={e => e.stopPropagation()} style={{ maxWidth: 500, width: "100%", position: "relative", cursor: "default" }}>
              <button onClick={() => setSelected(null)} aria-label="Funga" style={{ position: "absolute", top: 12, right: 12, background: "#fff", border: "none", fontSize: 20, width: 38, height: 38, borderRadius: "50%", cursor: "pointer", zIndex: 5 }}>✕</button>
              <RotatablePic src={selected.img || logo} alt={selected.name || "Dada Fundi design"} height={480} />
              <div className="dress-body" style={{ padding: 22 }}>
                <div style={{ color: "var(--burgundy)", fontWeight: 800, letterSpacing: 2, fontSize: 12 }}>🎉 {(selected.event || selected.cat || "Mitoko").toUpperCase()}</div>
                <h3 style={{ fontSize: 32 }}>{selected.name}</h3>
                <div><span className="rating-stars anim-sparkle" style={{ fontSize: 21 }}>{stars(selected.rating)}</span> <span style={{ color: "var(--muted)", fontSize: 13 }}>({(Number(selected.rating) || 5).toFixed(1)})</span></div>
                <button onClick={() => toggleSaved(selected)} aria-pressed={savedIds.includes(selected.id)} style={{ marginTop: 14, width: "100%", padding: 13, border: "1px solid #B9955B", background: "#FFFDF9", color: "#4A2630", borderRadius: 2, fontWeight: 700, cursor: "pointer" }}>{savedIds.includes(selected.id) ? "♥ Imehifadhiwa — Ondoa" : "♡ Hifadhi Design"}</button>
                <button className="btn-dark" onClick={() => { addToCart(selected); setSelected(null) }} style={{ marginTop: 10, width: "100%", background: "#38242B", color: "#EAD8B4", border: "1px solid #A98C61", padding: 15, borderRadius: 2, fontWeight: 800 }}>❤️ Napenda Hii, Weka Kwenye Chaguo</button>
              </div>
            </div>
          </div>
        )}

        {showCart && (
          <div className="anim-fade" style={{ position: "fixed", top: 0, right: 0, width: 360, maxWidth: "92vw", height: "100dvh", background: "#fff", padding: 24, zIndex: 70, overflowY: "auto", boxShadow: "-10px 0 30px rgba(0,0,0,.2)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><h2 className="section-title" style={{ fontSize: 34 }}>❤️ Uliyochagua</h2><button onClick={() => setShowCart(false)} style={{ border: "none", background: "none", fontSize: 22, cursor: "pointer" }}>✕</button></div>
            {cart.length === 0 && <p style={{ color: "var(--muted)" }}>Bado hujachagua gauni.</p>}
            {cart.map(i => (
              <div key={i.id} style={{ display: "flex", gap: 12, marginBottom: 16, alignItems: "center" }}>
                <img src={i.img || logo} alt={i.name} style={{ width: 62, height: 76, objectFit: "cover", borderRadius: 3 }} />
                <div style={{ flex: 1 }}><b>{i.name}</b><div style={{ color: "var(--burgundy)", fontSize: 13 }}>🎉 {i.event || i.cat}</div><div className="rating-stars" style={{ fontSize: 13 }}>{stars(i.rating)}</div></div>
                <button onClick={() => setCart(cart.filter(x => x.id !== i.id))} style={{ border: "none", background: "none", cursor: "pointer" }}>🗑️</button>
              </div>
            ))}
            <hr />
            <a href={`https://wa.me/255764073485?text=${whatsappMsg}`} target="_blank" rel="noreferrer" style={{ display: "block", textAlign: "center", background: "#25D366", color: "#fff", padding: 15, borderRadius: 3, fontWeight: 800, textDecoration: "none" }}>Uliza kwa WhatsApp 💬</a>
          </div>
        )}

        {showSaved && <>
          <div className="drawer-backdrop" onClick={() => setShowSaved(false)} />
          <aside className="saved-drawer" aria-label="Saved designs">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><h2 className="section-title" style={{ margin: 0, fontSize: 34 }}>♡ Ulizohifadhi</h2><button aria-label="Funga" onClick={() => setShowSaved(false)} style={{ border: 0, background: "transparent", fontSize: 25, cursor: "pointer" }}>×</button></div>
            {savedProducts.length === 0 ? <p style={{ color: "var(--muted)", lineHeight: 1.7 }}>Bado hujahifadhi design. Gusa moyo kwenye gauni unalolipenda.</p>
            : savedProducts.map(p => <div key={p.id} style={{ display: "flex", gap: 12, alignItems: "center", padding: "14px 0", borderBottom: "1px solid #EEE5DC" }}>
                <img src={p.img || logo} alt={p.name} loading="lazy" style={{ width: 68, height: 84, objectFit: "cover", borderRadius: 3 }} />
                <div style={{ flex: 1 }}><b>{p.name}</b><div style={{ color: "var(--muted)", fontSize: 12 }}>{p.event || p.cat}</div>
                  <button onClick={() => { addToCart(p); setShowSaved(false); setShowCart(true) }} style={{ marginTop: 8, border: 0, background: "#4A2630", color: "#fff", padding: "8px 11px", borderRadius: 2, cursor: "pointer" }}>Uliza kuhusu gauni</button></div>
                <button aria-label="Ondoa" onClick={() => toggleSaved(p)} style={{ border: 0, background: "transparent", color: "#8C2943", fontSize: 20, cursor: "pointer" }}>♥</button></div>)}
          </aside>
        </>}

        <nav className="mobile-actionbar" aria-label="Quick actions">
          <button onClick={() => scrollTo("booking")}><span>◷</span><span>FITTING</span></button>
          <button onClick={() => setShowSaved(true)}><span>♡{savedIds.length > 0 ? ` ${savedIds.length}` : ""}</span><span>HIFADHI</span></button>
        </nav>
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
          <p style={{ opacity: .65, fontSize: 13 }}>Tunashona Nguo za Harusi, Send Off, Kitchen Party na Mitoko Mingine</p>
          <a href="/admin" style={{ border: "1px solid #665", color: "#CBB", padding: "6px 14px", borderRadius: 999, fontSize: 12, textDecoration: "none" }}>🔐 Admin</a>
          <p style={{ opacity: .45, fontSize: 11, marginTop: 18 }}>© {new Date().getFullYear()} Dada Fundi • Juju Stitches & Designs</p>
        </footer>
      </div>
    </div>
  )
}