"use client"
import { useEffect, useState, useRef } from "react"
import { supabase } from "../supabase"

function RotatablePic({ src, alt, height }) {
  const [angle, setAngle] = useState(0)
  const [spin, setSpin] = useState(false)
  const drag = useRef(null)
  const moved = useRef(false)
  useEffect(() => {
    if (!spin) return
    const t = setInterval(() => setAngle(a => a + 3), 30)
    return () => clearInterval(t)
  }, [spin])
  const start = x => { drag.current = x; moved.current = false; setSpin(false) }
  const move = x => {
    if (drag.current === null) return
    if (Math.abs(x - drag.current) > 2) moved.current = true
    setAngle(a => a + (x - drag.current) * 0.6); drag.current = x
  }
  return (
    <div className="dress-stage" style={height ? { height, aspectRatio: "auto" } : {}}
      onClick={e => { if (moved.current) e.stopPropagation() }}
      onMouseDown={e => start(e.clientX)} onMouseMove={e => move(e.clientX)}
      onMouseUp={() => drag.current = null} onMouseLeave={() => drag.current = null}
      onTouchStart={e => start(e.touches[0].clientX)} onTouchMove={e => move(e.touches[0].clientX)} onTouchEnd={() => drag.current = null}>
      <img src={src} alt={alt} draggable={false} style={{ transform: `rotateY(${angle}deg)`, userSelect: "none" }} />
      <div className="spin-controls" onClick={e => e.stopPropagation()}>
        <button onClick={() => setAngle(a => a - 45)}>↺</button>
        <button onClick={() => setSpin(s => !s)}>{spin ? "⏸ Stop" : "▶ Spin"}</button>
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
  const [name, setName] = useState(""); const [phone, setPhone] = useState("")
  const [dressType, setDressType] = useState("Harusi"); const [fittingDate, setFittingDate] = useState("")
  const [fittingTime, setFittingTime] = useState("10:00"); const [eventDate, setEventDate] = useState("")
  const [notes, setNotes] = useState(""); const [bookingDone, setBookingDone] = useState(false)
  const [errors, setErrors] = useState({}); const [submitting, setSubmitting] = useState(false)

  useEffect(() => { supabase.from("products").select("id,name,cat,event,img,rating").order("id", { ascending: true }).then(({ data, error }) => { if (error) console.log(error); setProducts(data || []) }) }, [])

  const filtered = products.filter(p => (cat === "All" || p.cat === cat || p.event === cat) && (p.name || "").toLowerCase().includes(search.toLowerCase()))
  const whatsappMsg = encodeURIComponent(`Habari Dada Fundi! 👗 Napenda mavazi haya:\n${cart.map(i => `- ${i.name} (${i.event || i.cat || ""}) x${i.qty}`).join("\n")}\nNaomba maelezo zaidi.`)
  const todayStr = new Date().toISOString().split("T")[0]
  const stars = r => { const n = Math.min(5, Math.max(0, Number(r) || 5)); return "★".repeat(n) + "☆".repeat(5 - n) }
  const addToCart = p => { const f = cart.find(i => i.id === p.id); if (f) setCart(cart.map(i => i.id === p.id ? { ...i, qty: i.qty + 1 } : i)); else setCart([...cart, { ...p, qty: 1 }]) }

  const validateBooking = () => {
    const e = {}
    const cleanName = name.trim().replace(/\s+/g, " ")
    const cleanPhone = phone.replace(/[\s-]/g, "")
    const today = new Date(); today.setHours(0,0,0,0)
    if (cleanName.length < 3) e.name = "Andika jina kamili, angalau herufi 3"
    else if (cleanName.length > 50) e.name = "Jina ni refu sana, max herufi 50"
    else if (!/^[A-Za-zÀ-ÿ' ]+$/.test(cleanName)) e.name = "Jina liwe herufi tu, hakuna namba"
    if (!/^(?:\+255|255|0)(6|7)\d{8}$/.test(cleanPhone)) e.phone = "Simu si sahihi. Mfano: 0764073485 au +255764073485"
    if (!fittingDate) e.fittingDate = "Chagua tarehe ya fitting"
    else if (new Date(fittingDate) < today) e.fittingDate = "Fitting haiwezi kuwa tarehe iliyopita"
    else if (new Date(fittingDate) > new Date(Date.now() + 365*24*60*60*1000)) e.fittingDate = "Fitting ni mbali sana, max mwaka 1"
    if (!eventDate) e.eventDate = "Chagua tarehe ya shughuli"
    else if (fittingDate && new Date(eventDate) < new Date(fittingDate)) e.eventDate = "Shughuli lazima iwe baada ya fitting"
    if (!fittingTime) e.fittingTime = "Chagua saa"
    else if (fittingTime < "08:00" || fittingTime > "19:00") e.fittingTime = "Saa za kazi ni 08:00 hadi 19:00"
    if (notes.length > 300) e.notes = "Maelezo max herufi 300"
    if (!["Harusi","Send Off","Kitchen Party","Mitoko","Mwingine"].includes(dressType)) e.dressType = "Chagua aina ya gauni"
    setErrors(e)
    return Object.keys(e).length === 0 ? { cleanName, cleanPhone } : null
  }

  const submitBooking = async e => {
    e.preventDefault()
    if (submitting) return
    const valid = validateBooking()
    if (!valid) { alert("Tafadhali rekebisha makosa yenye rangi nyekundu"); return }
    setSubmitting(true)
    const phone255 = valid.cleanPhone.startsWith("+") ? valid.cleanPhone.slice(1) : valid.cleanPhone.startsWith("0") ? "255" + valid.cleanPhone.slice(1) : valid.cleanPhone
    const { error } = await supabase.from("bookings").insert([{ name: valid.cleanName, phone: phone255, dress_type: dressType, fitting_date: fittingDate, fitting_time: fittingTime, event_date: eventDate, notes: notes.trim().slice(0,300), total_amount: 0, amount_paid: 0, payment_status: "Hajailipa" }])
    setSubmitting(false)
    if (error) { alert("Booking imeshindikana: " + error.message); return }
    const msg = encodeURIComponent(`👗 BOOKING MPYA - DADA FUNDI\n\nJina: ${valid.cleanName}\nSimu: ${phone255}\nAina: ${dressType}\n📏 Fitting: ${fittingDate} Saa ${fittingTime}\n🎉 Shughuli: ${eventDate}\nMaelezo: ${notes.trim() || "-"}`)
    window.open(`https://wa.me/255748762085?text=${msg}`, "_blank"); setBookingDone(true)
  }
  const calendarLink = () => {
    const date = fittingDate.replaceAll("-", "")
    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent("Fitting - Dada Fundi 👗")}&dates=${date}T070000Z/${date}T080000Z&details=${encodeURIComponent("Fitting na Dada Fundi, Dar es Salaam. Simu 0764073485")}`
  }
  const labelStyle = { fontWeight: 600, fontSize: 14, display: "block", marginBottom: 6 }
  const errStyle = { color: "#ff3b30", fontSize: 12, display: "block", marginTop: 4 }
  const logo = "https://qtfvkqzawapgmhpahbxp.supabase.co/storage/v1/object/public/products/pic2.png"
  const cartCount = cart.reduce((s, i) => s + i.qty, 0)

  return (
    <div style={{ minHeight: "100vh", backgroundImage: `url("${logo}")`, backgroundSize: 400, backgroundRepeat: "repeat", backgroundAttachment: "fixed", backgroundPosition: "center" }}>
      <div style={{ background: "rgba(250,246,242,0.95)", minHeight: "100vh" }}>
        <style dangerouslySetInnerHTML={{ __html: `
          @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap');
          :root{--bg-ivory:#FAF6F2;--surface-card:#FFF;--burgundy:#5A1324;--burgundy-dark:#240B14;--rose-gradient:linear-gradient(160deg,#6E1D31 0%,#3E101D 60%,#240B14 100%);--gold:#D4AF37;--gold-soft:#F3D58D;--blush:#F3D5DC;--ink:#240B14;--muted:#6B555B;--radius-card:16px;--shadow-card:0 10px 28px rgba(36,11,20,.08)}
          *{box-sizing:border-box} body{margin:0;background:var(--bg-ivory);color:var(--ink);font-family:'Plus Jakarta Sans',system-ui,sans-serif}
          @keyframes fadeUp{from{opacity:0;transform:translateY(35px)}to{opacity:1;transform:translateY(0)}}
          @keyframes floaty{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}
          @keyframes sparkle{0%,100%{opacity:.5;transform:scale(1)}50%{opacity:1;transform:scale(1.18)}}
          @keyframes marquee{from{transform:translateX(0)}to{transform:translateX(-50%)}}
          @keyframes waPulse{0%,100%{box-shadow:0 0 0 0 rgba(37,211,102,.45)}50%{box-shadow:0 0 0 12px rgba(37,211,102,0)}}
          .anim-fade{animation:fadeUp .8s ease both}.anim-float{animation:floaty 3.5s ease-in-out infinite}
          .anim-sparkle{display:inline-block;animation:sparkle 1.6s ease-in-out infinite}
          .marquee-track{display:flex;gap:50px;white-space:nowrap;width:max-content;animation:marquee 20s linear infinite}
          .site-header{position:sticky;top:0;z-index:40;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 14px;background:rgba(36,11,20,.96);backdrop-filter:blur(10px);border-bottom:1px solid rgba(212,175,55,.25)}
          .brand-lockup{display:flex;align-items:center;gap:8px;text-decoration:none;color:#FFF;min-width:0}
          .brand-lockup img{width:38px;height:38px;border-radius:999px;object-fit:cover;border:1.5px solid var(--gold);background:#fff;flex-shrink:0}
          .brand-title{font-family:'Cormorant Garamond',Georgia,serif;font-size:1.1rem;font-weight:700;letter-spacing:.04em;white-space:nowrap;line-height:1}
          .brand-sub{font-size:8px;color:var(--gold-soft);letter-spacing:1.5px;white-space:nowrap}
          .header-actions{display:flex;align-items:center;gap:6px;flex-shrink:0}
          .icon-btn{position:relative;display:inline-flex;align-items:center;justify-content:center;width:36px;height:36px;border-radius:999px;border:1px solid rgba(243,213,141,.35);background:rgba(255,255,255,.08);color:var(--gold-soft);cursor:pointer;text-decoration:none;font-size:14px;transition:all .3s}
          .icon-btn:hover{transform:translateY(-2px) scale(1.06);background:rgba(212,175,55,.25)}
          .badge-count{position:absolute;top:-4px;right:-4px;min-width:18px;height:18px;padding:0 5px;border-radius:999px;background:var(--gold);color:var(--burgundy-dark);font-size:.7rem;font-weight:700;display:grid;place-items:center}
          .hero{background:var(--rose-gradient);color:#FFF;padding:44px 18px 48px;text-align:center}
          .hero-eyebrow{color:var(--gold-soft);font-size:.78rem;letter-spacing:.16em;text-transform:uppercase;margin-bottom:10px}
          .hero h1{margin:0 auto 12px;max-width:16ch;font-family:'Cormorant Garamond',Georgia,serif;font-size:clamp(2.2rem,6.2vw,3.6rem);line-height:1.12;color:#FFF}
          .hero h1 .gold-word{color:var(--gold-soft)}
          .hero-sub{margin:0 auto 20px;max-width:36ch;color:var(--blush);font-size:.95rem;line-height:1.45}
          .btn-gold{display:inline-flex;align-items:center;gap:8px;padding:12px 20px;border-radius:999px;border:none;background:linear-gradient(135deg,var(--gold-soft),var(--gold));color:var(--burgundy-dark);font-weight:700;cursor:pointer;transition:all .3s;font-family:inherit}
          .btn-gold:hover{transform:translateY(-3px) scale(1.04);box-shadow:0 12px 25px rgba(212,175,55,.4)}
          .btn-outline{display:inline-flex;padding:12px 20px;border-radius:999px;border:1px solid rgba(243,213,141,.6);background:transparent;color:#fff;font-weight:700;cursor:pointer;transition:all .3s;font-family:inherit}
          .btn-outline:hover{transform:translateY(-3px);background:rgba(255,255,255,.12)}
          .btn-main,.btn-dark,.btn-cat{transition:all .3s ease;cursor:pointer;font-family:inherit}
          .btn-main:hover{transform:translateY(-3px) scale(1.03);box-shadow:0 12px 25px rgba(90,19,36,.35)}
          .btn-dark:hover{transform:translateY(-2px) scale(1.02);box-shadow:0 10px 22px rgba(90,19,36,.3)}
          .btn-cat:hover{transform:translateY(-2px);box-shadow:0 6px 15px rgba(0,0,0,.12)}
          .dress-card{background:var(--surface-card);border-radius:var(--radius-card);overflow:hidden;box-shadow:var(--shadow-card);border:1px solid rgba(90,19,36,.08);transition:all .35s;cursor:pointer}
          .dress-card:hover{transform:translateY(-8px) scale(1.015);box-shadow:0 24px 45px rgba(90,19,36,.22)}
          .dress-stage{position:relative;aspect-ratio:4/5;background:#F4ECE8;overflow:hidden;perspective:900px;cursor:grab;touch-action:pan-y}
          .dress-stage img{width:100%;height:100%;object-fit:cover;display:block}
          .spin-controls{position:absolute;left:50%;bottom:10px;transform:translateX(-50%);display:inline-flex;align-items:center;gap:6px;padding:5px 8px;border-radius:999px;background:rgba(36,11,20,.58);backdrop-filter:blur(8px);border:1px solid rgba(255,255,255,.22);z-index:3}
          .spin-controls button{border:0;background:transparent;color:#FFF;font-size:.78rem;font-weight:600;padding:4px 8px;border-radius:999px;cursor:pointer;font-family:inherit}
          .spin-controls button:hover{background:rgba(212,175,55,.28);color:var(--gold-soft)}
          .dress-body{padding:14px;text-align:center}
          .dress-body h3{font-family:'Cormorant Garamond',Georgia,serif;font-size:1.35rem;margin:6px 0 4px}
          .rating-stars{color:var(--gold);letter-spacing:.06em}
          .fitting-grid{display:grid;grid-template-columns:1fr;gap:12px}
          @media(min-width:640px){.fitting-grid .two-col{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.fitting-grid .three-col{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}}
          .fitting-grid input,.fitting-grid select,.fitting-grid textarea{width:100%;padding:11px 13px;border-radius:12px;border:1px solid rgba(90,19,36,.22);background:#FFF;color:var(--ink);font:inherit}
          .fitting-grid input:focus,.fitting-grid select:focus,.fitting-grid textarea:focus{outline:none;border-color:var(--burgundy);box-shadow:0 0 0 3px rgba(212,175,55,.32)}
          .whatsapp-float{position:fixed;right:16px;bottom:16px;z-index:50;width:54px;height:54px;border-radius:999px;display:grid;place-items:center;background:#25D366;color:#FFF;text-decoration:none;box-shadow:0 10px 24px rgba(37,211,102,.38);animation:waPulse 2.4s infinite,floaty 2.5s ease-in-out infinite}
          .zoom-img{animation:zoomIn .3s ease}@keyframes zoomIn{from{transform:scale(.85);opacity:0}to{transform:scale(1);opacity:1}}
          h2.section-title{font-family:'Cormorant Garamond',Georgia,serif}
        ` }} />

        <div style={{ background: "var(--burgundy)", color: "#fff", overflow: "hidden", padding: "8px 0" }}>
          <div className="marquee-track">{[1,2].map(i => <span key={i} style={{ fontWeight: 600, fontSize: 13 }}>👗 Karibu Dada Fundi ✨ &nbsp; Pima • Shona • Ng'aa ✨ &nbsp; Harusi • Send Off • Kitchen Party 💃 &nbsp; Book Fitting Leo 📏 &nbsp; Buruta Picha Kuzungusha 🔄 &nbsp;</span>)}</div>
        </div>

        <header className="site-header">
          <a className="brand-lockup" href="#">
            <img className="anim-float" src={logo} alt="Dada Fundi" />
            <span><span className="brand-title">DADA <span style={{ color: "var(--gold-soft)" }}>FUNDI</span></span><br /><span className="brand-sub">JUJU STITCHES & DESIGNS</span></span>
          </a>
          <div className="header-actions">
            <button onClick={() => document.getElementById("footer").scrollIntoView({ behavior: "smooth" })} style={{ background: "linear-gradient(135deg,var(--gold-soft),var(--gold))", color: "var(--burgundy-dark)", border: "none", padding: "5px 8px", borderRadius: 999, fontWeight: 700, fontSize: 10, cursor: "pointer", whiteSpace: "nowrap", fontFamily: "inherit", lineHeight: 1 }}>🌐mitandao yetu</button>
            <button className="icon-btn" onClick={() => document.getElementById("booking").scrollIntoView({ behavior: "smooth" })}>📅</button>
            <button className="icon-btn" onClick={() => setShowCart(true)}>❤️{cartCount > 0 && <span className="badge-count">{cartCount}</span>}</button>
          </div>
        </header>

        <div style={{ padding: "14px 18px 0", maxWidth: 1200, margin: "0 auto" }}>
          <input placeholder="🔍 Tafuta gauni..." value={search} maxLength={50} onChange={e => setSearch(e.target.value)} style={{ width: "100%", padding: "12px 18px", borderRadius: 999, border: "1px solid rgba(90,19,36,.22)", outline: "none", font: "inherit", background: "#fff" }} />
        </div>

        <section className="hero">
          <div className="hero-eyebrow anim-fade"><span className="anim-sparkle">✨</span> Juju Stitches & Designs <span className="anim-sparkle">✨</span></div>
          <h1 className="anim-fade" style={{ animationDelay: ".15s" }}>Upendeze Kama <span className="gold-word">Malkia</span> Siku Yako 👑</h1>
          <p className="hero-sub anim-fade" style={{ animationDelay: ".3s" }}>Nguo za Harusi • Send Off • Kitchen Party • Mitoko Mingine</p>
          <div className="anim-fade" style={{ animationDelay: ".45s", marginBottom: 22 }}><span className="rating-stars anim-sparkle" style={{ fontSize: 20 }}>★★★★★</span> <span style={{ color: "var(--blush)", fontSize: 14 }}>Wateja wanatupenda</span></div>
          <div className="anim-fade" style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap", animationDelay: ".6s" }}>
            <button className="btn-gold" onClick={() => document.getElementById("shop").scrollIntoView({ behavior: "smooth" })}>Angalia Mavazi ↓</button>
            <button className="btn-outline" onClick={() => document.getElementById("booking").scrollIntoView({ behavior: "smooth" })}>📅 Book Fitting Yangu</button>
          </div>
        </section>

        <div id="shop" style={{ display: "flex", gap: 10, justifyContent: "center", padding: 24, flexWrap: "wrap" }}>
          {["All", "Harusi", "Send Off", "Kitchen Party", "Mitoko"].map(c => (
            <button key={c} className="btn-cat" onClick={() => setCat(c)} style={{ padding: "10px 22px", borderRadius: 999, border: cat === c ? "1px solid var(--gold)" : "1px solid rgba(90,19,36,.25)", background: cat === c ? "var(--rose-gradient)" : "#fff", color: cat === c ? "var(--gold-soft)" : "var(--ink)", fontWeight: 700 }}>{c === "All" ? "Yote ✨" : c}</button>
          ))}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(260px,1fr))", gap: 24, padding: "0 24px 60px", maxWidth: 1200, margin: "0 auto" }}>
          {filtered.map((p, i) => (
            <article key={p.id} className="dress-card anim-fade" onClick={() => setSelected(p)} style={{ animationDelay: `${i * 0.12}s` }}>
              <div style={{ position: "relative" }}>
                <RotatablePic src={p.img || p.image_url} alt={p.name} />
                <span style={{ position: "absolute", top: 12, left: 12, background: "rgba(255,255,255,.92)", color: "var(--burgundy)", padding: "6px 12px", borderRadius: 999, fontSize: 11, fontWeight: 700, letterSpacing: 1, pointerEvents: "none", zIndex: 2 }}>BY DADA FUNDI</span>
                <span style={{ position: "absolute", top: 12, right: 12, background: "var(--burgundy-dark)", color: "var(--gold-soft)", padding: "6px 10px", borderRadius: 999, fontSize: 12, fontWeight: 700, pointerEvents: "none", zIndex: 2 }}>★ {(Number(p.rating) || 5).toFixed(1)}</span>
              </div>
              <div className="dress-body">
                <div style={{ color: "var(--burgundy)", fontSize: 12, fontWeight: 700, letterSpacing: 2 }}>🎉 {(p.event || p.cat || "Mitoko").toUpperCase()}</div>
                <h3>{p.name}</h3>
                <div><span className="rating-stars anim-sparkle" style={{ fontSize: 18 }}>{stars(p.rating)}</span> <span style={{ color: "var(--muted)", fontSize: 13 }}>({(Number(p.rating) || 5).toFixed(1)})</span></div>
                <p style={{ fontSize: 11, color: "#aaa", margin: "6px 0 0" }}>👆 Buruta picha kuzungusha</p>
                <button className="btn-dark" onClick={e => { e.stopPropagation(); addToCart(p) }} style={{ marginTop: 12, width: "100%", background: "var(--rose-gradient)", color: "#fff", border: "1px solid rgba(212,175,55,.4)", padding: "12px 18px", borderRadius: 999, fontWeight: 700 }}>❤️ Napenda Hii +</button>
              </div>
            </article>
          ))}
        </div>
        {filtered.length === 0 && <p style={{ textAlign: "center", color: "var(--muted)", paddingBottom: 50 }}>Hakuna gauni lililopatikana 😢</p>}

        <div id="booking" className="anim-fade" style={{ maxWidth: 650, margin: "0 18px 70px", marginInline: "auto", background: "#fff", borderRadius: 24, padding: 30, boxShadow: "var(--shadow-card)", border: "1px solid rgba(212,175,55,.35)" }}>
          <h2 className="section-title" style={{ textAlign: "center", fontSize: 32, margin: "0 0 6px" }}>📅 Book Fitting Yako</h2>
          <p style={{ textAlign: "center", color: "var(--muted)" }}>Jaza fomu, tutakutumia kumbusho siku ya fitting</p>
          {bookingDone ? (
            <div style={{ background: "#e6ffe9", padding: 22, borderRadius: 16, textAlign: "center" }}>
              <h3>✅ Asante {name}!</h3><p>Fitting: <b>{fittingDate} Saa {fittingTime}</b> • Shughuli: <b>{eventDate}</b></p>
              <a href={calendarLink()} target="_blank" style={{ display: "inline-block", background: "var(--burgundy-dark)", color: "#fff", padding: "12px 24px", borderRadius: 999, textDecoration: "none", fontWeight: 700, margin: 6 }}>📅 Weka Kumbusho Calendar</a>
              <br /><button className="btn-gold" onClick={() => setBookingDone(false)} style={{ marginTop: 10 }}>Book Mwingine</button>
            </div>
          ) : (
            <form className="fitting-grid" onSubmit={submitBooking} noValidate>
              <div className="two-col">
                <div><label style={labelStyle}>👩 Jina Lako *</label>
                  <input value={name} maxLength={50} autoComplete="name" placeholder="Neema Mushi" onChange={e => { setName(e.target.value.replace(/[^A-Za-zÀ-ÿ' ]/g, "")); setErrors({ ...errors, name: "" }) }} style={errors.name ? { borderColor: "#ff3b30" } : {}} />
                  {errors.name && <small style={errStyle}>{errors.name}</small>}</div>
                <div><label style={labelStyle}>📞 Simu / WhatsApp *</label>
                  <input type="tel" inputMode="tel" value={phone} maxLength={13} autoComplete="tel" placeholder="0764 073 485" onChange={e => { setPhone(e.target.value.replace(/[^0-9+]/g, "")); setErrors({ ...errors, phone: "" }) }} style={errors.phone ? { borderColor: "#ff3b30" } : {}} />
                  {errors.phone && <small style={errStyle}>{errors.phone}</small>}</div>
              </div>
              <div><label style={labelStyle}>👗 Aina ya Gauni</label>
                <select value={dressType} onChange={e => setDressType(e.target.value)}><option>Harusi</option><option>Send Off</option><option>Kitchen Party</option><option>Mitoko</option><option>Mwingine</option></select></div>
              <div className="three-col">
                <div><label style={labelStyle}>📏 Fitting *</label>
                  <input type="date" min={todayStr} value={fittingDate} onChange={e => { setFittingDate(e.target.value); setErrors({ ...errors, fittingDate: "" }) }} style={errors.fittingDate ? { borderColor: "#ff3b30" } : {}} />
                  {errors.fittingDate && <small style={errStyle}>{errors.fittingDate}</small>}</div>
                <div><label style={labelStyle}>🕐 Saa</label>
                  <input type="time" min="08:00" max="19:00" value={fittingTime} onChange={e => { setFittingTime(e.target.value); setErrors({ ...errors, fittingTime: "" }) }} style={errors.fittingTime ? { borderColor: "#ff3b30" } : {}} />
                  {errors.fittingTime && <small style={errStyle}>{errors.fittingTime}</small>}</div>
                <div><label style={labelStyle}>🎉 Shughuli *</label>
                  <input type="date" min={fittingDate || todayStr} value={eventDate} onChange={e => { setEventDate(e.target.value); setErrors({ ...errors, eventDate: "" }) }} style={errors.eventDate ? { borderColor: "#ff3b30" } : {}} />
                  {errors.eventDate && <small style={errStyle}>{errors.eventDate}</small>}</div>
              </div>
              <div><label style={labelStyle}>💬 Maelezo <span style={{ color: "#999", fontWeight: 400 }}>({notes.length}/300)</span></label>
                <textarea maxLength={300} style={{ height: 70 }} value={notes} onChange={e => setNotes(e.target.value)} placeholder="Rangi, vipimo maalum..." /></div>
              <button className="btn-main" type="submit" disabled={submitting} style={{ background: "var(--rose-gradient)", color: "var(--gold-soft)", border: "1px solid rgba(212,175,55,.5)", padding: 16, borderRadius: 14, fontWeight: 700, fontSize: 16, opacity: submitting ? .6 : 1 }}>{submitting ? "Inatuma... ⏳" : "Tuma Booking kwa WhatsApp 💬"}</button>
            </form>
          )}
        </div>

        {selected && (
          <div onClick={() => setSelected(null)} style={{ position: "fixed", inset: 0, background: "rgba(36,11,20,.88)", zIndex: 60, display: "flex", alignItems: "center", justifyContent: "center", padding: 20, overflowY: "auto" }}>
            <div className="zoom-img dress-card" onClick={e => e.stopPropagation()} style={{ maxWidth: 500, width: "100%", position: "relative", cursor: "default" }}>
              <button onClick={() => setSelected(null)} style={{ position: "absolute", top: 12, right: 12, background: "#fff", border: "none", fontSize: 20, width: 38, height: 38, borderRadius: "50%", cursor: "pointer", zIndex: 4 }}>✕</button>
              <RotatablePic src={selected.img || selected.image_url} alt={selected.name} height={480} />
              <div className="dress-body" style={{ padding: 22 }}>
                <div style={{ color: "var(--burgundy)", fontWeight: 700, letterSpacing: 2, fontSize: 12 }}>🎉 {(selected.event || selected.cat || "Mitoko").toUpperCase()}</div>
                <h3 style={{ fontSize: 28 }}>{selected.name}</h3>
                <div><span className="rating-stars anim-sparkle" style={{ fontSize: 22 }}>{stars(selected.rating)}</span> <span style={{ color: "var(--muted)", fontSize: 14 }}>({(Number(selected.rating) || 5).toFixed(1)})</span></div>
                <button className="btn-dark" onClick={() => { addToCart(selected); setSelected(null) }} style={{ marginTop: 16, width: "100%", background: "var(--rose-gradient)", color: "#fff", border: "1px solid rgba(212,175,55,.4)", padding: 15, borderRadius: 999, fontWeight: 700 }}>❤️ Napenda Hii, Weka Kwenye Chaguo</button>
              </div>
            </div>
          </div>
        )}

        {showCart && (
          <div className="anim-fade" style={{ position: "fixed", top: 0, right: 0, width: 360, maxWidth: "90vw", height: "100vh", background: "#fff", padding: 24, zIndex: 70, overflowY: "auto", boxShadow: "-10px 0 30px rgba(0,0,0,.2)" }}>
            <div style={{ display: "flex", justifyContent: "space-between" }}><h2 className="section-title">❤️ Uliyochagua</h2><button onClick={() => setShowCart(false)} style={{ border: "none", background: "none", fontSize: 22, cursor: "pointer" }}>✕</button></div>
            {cart.length === 0 && <p style={{ color: "var(--muted)" }}>Bado hujachagua gauni.</p>}
            {cart.map(i => (
              <div key={i.id} style={{ display: "flex", gap: 12, marginBottom: 16, alignItems: "center" }}>
                <img src={i.img || i.image_url} style={{ width: 62, height: 72, objectFit: "cover", borderRadius: 12 }} />
                <div style={{ flex: 1 }}><b>{i.name}</b><div style={{ color: "var(--burgundy)", fontSize: 13 }}>🎉 {i.event || i.cat}</div><div className="rating-stars" style={{ fontSize: 13 }}>{stars(i.rating)}</div></div>
                <button onClick={() => setCart(cart.filter(x => x.id !== i.id))} style={{ border: "none", background: "none", cursor: "pointer" }}>🗑️</button>
              </div>
            ))}
            <hr />
            <a className="btn-dark" href={`https://wa.me/255764073485?text=${whatsappMsg}`} target="_blank" style={{ display: "block", textAlign: "center", background: "#25D366", color: "#fff", padding: 15, borderRadius: 14, fontWeight: 700, textDecoration: "none" }}>Uliza kwa WhatsApp 💬</a>
          </div>
        )}

        <a href="https://wa.me/255764073485" target="_blank" className="whatsapp-float" title="WhatsApp"><WhatsAppIcon /></a>

        <footer id="footer" style={{ background: "var(--burgundy-dark)", color: "#fff", padding: "36px 24px 30px", textAlign: "center", borderTop: "1px solid rgba(212,175,55,.3)" }}>
          <img className="anim-float" src={logo} style={{ width: 72, height: 72, borderRadius: "50%", objectFit: "cover", background: "#fff", padding: 3, marginBottom: 10, border: "1.5px solid var(--gold)" }} />
          <div className="rating-stars"><span className="anim-sparkle">★★★★★</span></div>
          <p style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: 26, margin: "8px 0 2px", lineHeight: 1.1 }}>Dada <span style={{ color: "var(--gold-soft)" }}>Fundi</span></p>
          <p style={{ color: "var(--gold-soft)", fontSize: 11, letterSpacing: 3, margin: "0 0 14px" }}>JUJU STITCHES & DESIGNS</p>
          <div style={{ display: "flex", gap: 12, justifyContent: "center", margin: "16px 0" }}>
            <a href="https://instagram.com/jujustitches_" target="_blank" title="Instagram @jujustitches_" style={{ width: 46, height: 46, borderRadius: "50%", display: "grid", placeItems: "center", color: "#fff", textDecoration: "none", background: "linear-gradient(45deg,#feda75,#fa7e1e,#d62976,#962fbf,#4f5bd5)", border: "1px solid rgba(212,175,55,.5)" }}><InstagramIcon /></a>
            <a href="https://www.facebook.com/share/18wsNvpi6f/?mibextid=wwXIfr" target="_blank" title="Facebook" style={{ width: 46, height: 46, borderRadius: "50%", display: "grid", placeItems: "center", color: "#fff", textDecoration: "none", background: "#1877F2", border: "1px solid rgba(212,175,55,.5)" }}><FacebookIcon /></a>
            <a href="https://www.tiktok.com/@jujustitches_" target="_blank" title="TikTok @jujustitches_" style={{ width: 46, height: 46, borderRadius: "50%", display: "grid", placeItems: "center", color: "#fff", textDecoration: "none", background: "#000", border: "1px solid rgba(212,175,55,.5)" }}><TikTokIcon /></a>
            <a href="https://wa.me/255764073485" target="_blank" title="WhatsApp 0764 073 485" style={{ width: 46, height: 46, borderRadius: "50%", display: "grid", placeItems: "center", color: "#fff", textDecoration: "none", background: "#25D366", border: "1px solid rgba(212,175,55,.5)" }}><WhatsAppIcon /></a>
          </div>
          <p style={{ color: "var(--blush)", fontSize: 14, margin: "6px 0" }}>@jujustitches_ • 0764 073 485</p>
          <p style={{ opacity: .65, fontSize: 13, margin: "6px 0 16px" }}>Tunashona Nguo za Harusi, Send Off, Kitchen Party na Mitoko Mingine</p>
          <a href="/admin" style={{ border: "1px solid #554", color: "#aa9", padding: "6px 14px", borderRadius: 999, fontSize: 12, textDecoration: "none" }}>🔐 Admin</a>
          <p style={{ opacity: .4, fontSize: 11, marginTop: 18 }}>© {new Date().getFullYear()} Dada Fundi • Juju Stitches & Designs</p>
        </footer>
      </div>
    </div>
  )
}