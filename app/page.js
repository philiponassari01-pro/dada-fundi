"use client"
import { useEffect, useState } from "react"
import { supabase } from "../supabase"

export default function Home() {
  const [products, setProducts] = useState([])
  const [cart, setCart] = useState([])
  const [cat, setCat] = useState("All")
  const [search, setSearch] = useState("")
  const [showCart, setShowCart] = useState(false)
  const [selected, setSelected] = useState(null)
  const [bookings, setBookings] = useState([])
  const [showAdmin, setShowAdmin] = useState(false)

  // Booking form
  const [name, setName] = useState("")
  const [phone, setPhone] = useState("")
  const [dressType, setDressType] = useState("Harusi")
  const [fittingDate, setFittingDate] = useState("")
  const [fittingTime, setFittingTime] = useState("10:00")
  const [eventDate, setEventDate] = useState("")
  const [notes, setNotes] = useState("")
  const [bookingDone, setBookingDone] = useState(false)
  const [lastBooking, setLastBooking] = useState(null)

  const loadBookings = async () => {
    const { data } = await supabase.from("bookings").select("*").order("fitting_date", { ascending: true })
    setBookings(data || [])
  }

  useEffect(() => {
    supabase.from("products").select("*").order("id", { ascending: true }).then(({ data }) => setProducts(data || []))
    loadBookings()
  }, [])

  const filtered = products.filter(p => (cat === "All" || p.cat === cat) && p.name.toLowerCase().includes(search.toLowerCase()))
  const total = cart.reduce((s, i) => s + i.price * i.qty, 0)
  const whatsappMsg = encodeURIComponent(`Habari Dada Fundi! Nataka ku-order:\n${cart.map(i => `- ${i.name} x${i.qty} = ${i.price * i.qty} TZS`).join("\n")}\nTotal: ${total} TZS`)

  const todayStr = new Date().toISOString().split("T")[0]
  const todaysFittings = bookings.filter(b => b.fitting_date === todayStr)
  const upcomingFittings = bookings.filter(b => b.fitting_date >= todayStr)

  const addToCart = (p) => {
    const f = cart.find(i => i.id === p.id)
    if (f) setCart(cart.map(i => i.id === p.id ? { ...i, qty: i.qty + 1 } : i))
    else setCart([...cart, { ...p, qty: 1 }])
  }

  const submitBooking = async (e) => {
    e.preventDefault()
    if (!name || !phone || !fittingDate || !eventDate) { alert("Tafadhali jaza Jina, Simu, Fitting na Shughuli"); return }
    const { data } = await supabase.from("bookings").insert([{ name, phone, dress_type: dressType, fitting_date: fittingDate, fitting_time: fittingTime, event_date: eventDate, notes, total_amount: 0, amount_paid: 0, payment_status: "Hajailipa" }]).select().single()
    setLastBooking(data)
    const msg = encodeURIComponent(`👗 BOOKING MPYA - DADA FUNDI\n\nJina: ${name}\nSimu: ${phone}\nAina: ${dressType}\n📏 Fitting: ${fittingDate} Saa ${fittingTime}\n🎉 Shughuli: ${eventDate}\nMaelezo: ${notes || "-"}`)
    window.open(`https://wa.me/255748762085?text=${msg}`, "_blank")
    setBookingDone(true)
    loadBookings()
  }

  const updatePayment = async (id, amount_paid, total_amount) => {
    const remaining = total_amount - amount_paid
    const status = remaining <= 0 && total_amount > 0 ? "Amelipa Kamili ✅" : amount_paid > 0 ? "Amelipa Nusu" : "Hajailipa"
    await supabase.from("bookings").update({ amount_paid, total_amount, payment_status: status }).eq("id", id)
    loadBookings()
  }

  const sendReminder = (b) => {
    const msg = encodeURIComponent(`Habari ${b.name} 🥰\nHii ni kumbusho kutoka Dada Fundi 👗\n\n📏 Fitting yako ni KESHO / LEO: ${b.fitting_date} Saa ${b.fitting_time || "10:00"}\n🎉 Shughuli yako: ${b.event_date}\nAina: ${b.dress_type}\n\n💰 Jumla: ${(b.total_amount || 0).toLocaleString()} TZS\nAmelipa: ${(b.amount_paid || 0).toLocaleString()} TZS\nInabaki: ${((b.total_amount || 0) - (b.amount_paid || 0)).toLocaleString()} TZS\nStatus: ${b.payment_status}\n\nKaribu! Tafadhali kuja na muda. Kama una swali niambie.`)
    window.open(`https://wa.me/${b.phone.replace(/[^0-9]/g, "")}?text=${msg}`, "_blank")
  }

  const calendarLink = (b) => {
    const date = (b?.fitting_date || fittingDate).replaceAll("-", "")
    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent("Fitting - Dada Fundi 👗")}&dates=${date}T070000Z/${date}T080000Z&details=${encodeURIComponent("Fitting na Dada Fundi, Dar es Salaam. Simu 0764073485")}`
  }

  const inputStyle = { padding: "14px", borderRadius: 12, border: "1px solid #e8b4b8", width: "100%", outline: "none", fontSize: 15, boxSizing: "border-box" }
  const labelStyle = { fontWeight: "bold", fontSize: 14, display: "block", marginBottom: 6 }

  return (
<div style={{
  fontFamily: "Inter, Arial",
  minHeight: "100vh",
  backgroundImage: `url("https://qtfvkqzawapgmhpahbxp.supabase.co/storage/v1/object/public/products/pic2.png" )`,
  backgroundSize: "400px",
  backgroundRepeat: "repeat",
  backgroundAttachment: "fixed",
  backgroundPosition: "center",
}}>
  {/* White overlay so text stays readable */}
  <div style={{ background: "rgba(255,250,245,0.92)", minHeight: "100vh" }}>
      <style>{`
        .btn-main { transition: all 0.3s ease; cursor: pointer; }
        .btn-main:hover { transform: translateY(-2px) scale(1.03); box-shadow: 0 10px 25px rgba(142,58,74,0.35); background: #8e3a4a !important; color: #fff !important; }
        .btn-dark { transition: all 0.3s ease; cursor: pointer; }
        .btn-dark:hover { transform: scale(1.05); background: #e8b4b8 !important; color: #1a0a0f !important; }
        .btn-cat { transition: all 0.25s ease; cursor: pointer; }
        .btn-cat:hover { transform: translateY(-2px); box-shadow: 0 6px 15px rgba(0,0,0,0.1); }
        .btn-cat-active:hover { background: #8e3a4a !important; }
        .btn-social { transition: all 0.3s ease; }
        .btn-social:hover { transform: translateY(-2px) scale(1.05); }
        .card { transition: all 0.3s ease; cursor: pointer; }
        .card:hover { transform: translateY(-6px); box-shadow: 0 20px 40px rgba(0,0,0,0.15) !important; }
        .card-img-wrap { overflow: hidden; }
        .card img { transition: transform 0.5s ease; }
        .card:hover img { transform: scale(1.07); }
        .btn-whatsapp { transition: all 0.3s ease; display: inline-block; }
        .btn-whatsapp:hover { transform: scale(1.05); box-shadow: 0 10px 25px rgba(37,211,102,0.4); background: #1eb856 !important; }
        .btn-close { transition: all 0.2s ease; }
        .btn-close:hover { transform: rotate(90deg) scale(1.2); color: #8e3a4a !important; }
        .zoom-img { animation: zoomIn 0.3s ease; }
        @keyframes zoomIn { from { transform: scale(0.7); opacity: 0; } to { transform: scale(1); opacity: 1; } }
      `}</style>

      {/* REMINDER FOR YOU - DADA FUNDI */}
      {todaysFittings.length > 0 && (
        <div style={{ background: "#ff3b30", color: "#fff", padding: "12px 20px", textAlign: "center", fontWeight: "bold", position: "sticky", top: 0, zIndex: 30 }}>
          🔔 LEO UNA FITTING {todaysFittings.length} - {todaysFittings.map(b => b.name).join(", ")} - Bonyeza "My Bookings" kuona malipo
        </div>
      )}

      <header style={{ background: "#1a0a0f", color: "#fff", padding: "16px 24px", display: "flex", justifyContent: "space-between", alignItems: "center", position: "sticky", top: 0, zIndex: 10, flexWrap: "wrap", gap: 10 }}>
       <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
  <img 
    src="https://qtfvkqzawapgmhpahbxp.supabase.co/storage/v1/object/public/products/pic2.png" 
    alt="Juju Stitches & Designs" 
    style={{ width: 52, height: 52, borderRadius: "50%", objectFit: "cover", border: "2px solid #e8b4b8", background: "#fff", padding: 2 }} 
  />
  <div>
    <h1 style={{ margin: 0, fontSize: 22, lineHeight: 1 }}>DADA <span style={{ color: "#e8b4b8" }}>FUNDI</span></h1>
    <span style={{ fontSize: 11, color: "#e8b4b8", letterSpacing: 2 }}>JUJU STITCHES & DESIGNS</span>
  </div>
</div>
        <input placeholder="🔍 Tafuta gauni..." value={search} onChange={e => setSearch(e.target.value)} style={{ padding: "10px 16px", borderRadius: 25, border: "none", width: 180, outline: "none" }} />
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <a className="btn-social" href="https://instagram.com/jujustitches_" target="_blank" style={{ background: "#E1306C", color: "#fff", padding: "10px 14px", borderRadius: 25, textDecoration: "none", fontWeight: "bold", fontSize: 13 }}>📸 IG</a>
          <a className="btn-social" href="https://www.facebook.com/share/18wsNvpi6f/?mibextid=wwXIfr" target="_blank" style={{ background: "#1877F2", color: "#fff", padding: "10px 14px", borderRadius: 25, textDecoration: "none", fontWeight: "bold", fontSize: 13 }}>f FB</a>
          <a className="btn-social" href="https://www.tiktok.com/@jujustitches_" target="_blank" style={{ background: "#000", color: "#fff", padding: "10px 14px", borderRadius: 25, textDecoration: "none", fontWeight: "bold", fontSize: 13, border: "1px solid #fff" }}>🎵 TikTok</a>
          <button className="btn-main" onClick={() => document.getElementById("booking").scrollIntoView({ behavior: "smooth" })} style={{ background: "#fff", color: "#1a0a0f", border: "none", padding: "10px 16px", borderRadius: 25, fontWeight: "bold" }}>📅 Book Fitting</button>
          
          <button className="btn-dark" onClick={() => setShowCart(true)} style={{ background: "#e8b4b8", color: "#1a0a0f", border: "none", padding: "10px 20px", borderRadius: 25, fontWeight: "bold" }}>🛒 Cart ({cart.reduce((s, i) => s + i.qty, 0)})</button>
        </div>
      </header>

      {/* ADMIN PANEL - ONLY FOR YOU */}
      {showAdmin && (
        <div style={{ maxWidth: 1100, margin: "20px auto", background: "#fff", borderRadius: 20, padding: 24, boxShadow: "0 10px 30px rgba(0,0,0,0.1)" }}>
          <h2>🔐 Bookings Zangu - Dada Fundi Only</h2>
          <p style={{ color: "#666" }}>Hapa unaona kila mteja, siku ya fitting, na kama amelipa au anadaiwa.</p>
          {bookings.length === 0 && <p>Hakuna booking bado.</p>}
          {bookings.map(b => {
            const remaining = (b.total_amount || 0) - (b.amount_paid || 0)
            return (
              <div key={b.id} style={{ border: "1px solid #eee", borderRadius: 16, padding: 16, marginBottom: 14, background: b.fitting_date === todayStr ? "#fff0f0" : "#fff" }}>
                <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 10 }}>
                  <div><b>{b.name}</b> • {b.phone}<br /><span style={{ color: "#666", fontSize: 13 }}>{b.dress_type} • 📏 Fitting: {b.fitting_date} {b.fitting_time} • 🎉 Event: {b.event_date}</span><br /><span style={{ fontSize: 13 }}>{b.notes}</span></div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontWeight: "bold", color: remaining <= 0 && b.total_amount > 0 ? "green" : "red" }}>{b.payment_status} • Inabaki: {remaining.toLocaleString()} TZS</div>
                    <div style={{ fontSize: 13 }}>Jumla: {(b.total_amount || 0).toLocaleString()} • Amelipa: {(b.amount_paid || 0).toLocaleString()}</div>
                  </div>
                </div>
                <div style={{ display: "flex", gap: 8, marginTop: 12, flexWrap: "wrap", alignItems: "center" }}>
                  <span style={{ fontSize: 13 }}>Jumla:</span><input type="number" defaultValue={b.total_amount || 0} id={`total-${b.id}`} style={{ width: 100, padding: 8, borderRadius: 8, border: "1px solid #ddd" }} />
                  <span style={{ fontSize: 13 }}>Amelipa:</span><input type="number" defaultValue={b.amount_paid || 0} id={`paid-${b.id}`} style={{ width: 100, padding: 8, borderRadius: 8, border: "1px solid #ddd" }} />
                  <button onClick={() => { const t = Number(document.getElementById(`total-${b.id}`).value); const p = Number(document.getElementById(`paid-${b.id}`).value); updatePayment(b.id, p, t) }} style={{ background: "#1a0a0f", color: "#fff", border: "none", padding: "8px 16px", borderRadius: 20, cursor: "pointer" }}>Save Malipo 💰</button>
                  <button onClick={() => sendReminder(b)} style={{ background: "#25D366", color: "#fff", border: "none", padding: "8px 16px", borderRadius: 20, cursor: "pointer" }}>🔔 Tuma Kumbusho WhatsApp</button>
                  <button onClick={() => supabase.from("bookings").delete().eq("id", b.id).then(loadBookings)} style={{ background: "none", border: "none", cursor: "pointer" }}>🗑️</button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <div style={{ background: "linear-gradient(135deg,#1a0a0f 0%,#8e3a4a 60%,#e8b4b8 100%)", color: "#fff", padding: "70px 24px", textAlign: "center" }}>
        <h2 style={{ fontSize: 52, margin: "12px 0", lineHeight: 1.1 }}>Upendeze Kama<br />Malkia Siku Yako 👑</h2>
        <p style={{ fontSize: 18, opacity: 0.9 }}>Nguo za Harusi • Send Off • Kitchen Party • Mitoko Mingine</p>
        <div style={{ display: "flex", gap: 12, justifyContent: "center", marginTop: 24, flexWrap: "wrap" }}>
          <button className="btn-main" onClick={() => document.getElementById("shop").scrollIntoView({ behavior: "smooth" })} style={{ background: "#fff", color: "#1a0a0f", border: "none", padding: "14px 32px", borderRadius: 30, fontWeight: "bold" }}>Angalia Mavazi ↓</button>
          <button className="btn-main" onClick={() => document.getElementById("booking").scrollIntoView({ behavior: "smooth" })} style={{ background: "#e8b4b8", color: "#1a0a0f", border: "none", padding: "14px 32px", borderRadius: 30, fontWeight: "bold" }}>📅 Book Fitting Yangu</button>
        </div>
      </div>

      <div id="shop" style={{ display: "flex", gap: 10, justifyContent: "center", padding: "24px", flexWrap: "wrap" }}>
        {["All", "Harusi", "Send Off", "Kitchen Party", "Mitoko"].map(c => (
          <button key={c} className={cat === c ? "btn-cat btn-cat-active" : "btn-cat"} onClick={() => setCat(c)} style={{ padding: "10px 22px", borderRadius: 25, border: cat === c ? "none" : "1px solid #e8b4b8", background: cat === c ? "#1a0a0f" : "#fff", color: cat === c ? "#fff" : "#1a0a0f", fontWeight: "bold" }}>{c === "All" ? "Yote" : c}</button>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(260px,1fr))", gap: 24, padding: "0 24px 60px", maxWidth: 1200, margin: "0 auto" }}>
        {filtered.map(p => (
          <div key={p.id} className="card" onClick={() => setSelected(p)} style={{ background: "#fff", borderRadius: 20, overflow: "hidden", boxShadow: "0 10px 30px rgba(0,0,0,0.08)" }}>
            <div className="card-img-wrap" style={{ position: "relative" }}><img src={p.img} alt={p.name} style={{ width: "100%", height: 340, objectFit: "cover", display: "block" }} /><span style={{ position: "absolute", top: 12, left: 12, background: "#e8b4b8", padding: "5px 12px", borderRadius: 20, fontSize: 12, fontWeight: "bold" }}>BY DADA FUNDI</span></div>
            <div style={{ padding: 18 }}><div style={{ color: "#8e3a4a", fontSize: 12, fontWeight: "bold" }}>{p.cat?.toUpperCase()}</div><h3 style={{ margin: "6px 0" }}>{p.name}</h3><div style={{ display: "flex", justifyContent: "space-between", marginTop: 12 }}><b>{p.price.toLocaleString()} TZS</b><button className="btn-dark" onClick={(e) => { e.stopPropagation(); addToCart(p) }} style={{ background: "#1a0a0f", color: "#fff", border: "none", padding: "10px 18px", borderRadius: 20 }}>Weka +</button></div></div>
          </div>
        ))}
      </div>

      <div id="booking" style={{ maxWidth: 650, margin: "0 auto 70px", background: "#fff", borderRadius: 24, padding: 30, boxShadow: "0 15px 40px rgba(0,0,0,0.1)" }}>
        <h2 style={{ textAlign: "center", fontSize: 28 }}>📅 Book Fitting Yako</h2>
        <p style={{ textAlign: "center", color: "#666" }}>Jaza fomu, tutakutumia kumbusho siku ya fitting</p>
        {bookingDone ? (
          <div style={{ background: "#e6ffe9", padding: 22, borderRadius: 16, textAlign: "center" }}>
            <h3>✅ Asante {name}!</h3><p>Fitting: <b>{fittingDate} Saa {fittingTime}</b> • Shughuli: <b>{eventDate}</b></p>
            <a href={calendarLink(lastBooking)} target="_blank" style={{ display: "inline-block", background: "#1a0a0f", color: "#fff", padding: "12px 24px", borderRadius: 25, textDecoration: "none", fontWeight: "bold", margin: 6 }}>📅 Weka Kumbusho kwenye Calendar Yangu</a>
            <br /><button className="btn-dark" onClick={() => setBookingDone(false)} style={{ background: "#e8b4b8", border: "none", padding: "10px 22px", borderRadius: 20, marginTop: 10 }}>Book Mwingine</button>
          </div>
        ) : (
          <form onSubmit={submitBooking} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div><label style={labelStyle}>👩 Jina Lako *</label><input style={inputStyle} value={name} onChange={e => setName(e.target.value)} placeholder="Neema Mushi" /></div>
            <div><label style={labelStyle}>📞 Simu / WhatsApp *</label><input style={inputStyle} value={phone} onChange={e => setPhone(e.target.value)} placeholder="0764 000 000" /></div>
            <div><label style={labelStyle}>👗 Aina ya Gauni</label><select style={inputStyle} value={dressType} onChange={e => setDressType(e.target.value)}><option>Harusi</option><option>Send Off</option><option>Kitchen Party</option><option>Mitoko</option><option>Mwingine</option></select></div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
              <div><label style={labelStyle}>📏 Fitting *</label><input type="date" style={inputStyle} value={fittingDate} onChange={e => setFittingDate(e.target.value)} /></div>
              <div><label style={labelStyle}>🕐 Saa</label><input type="time" style={inputStyle} value={fittingTime} onChange={e => setFittingTime(e.target.value)} /></div>
              <div><label style={labelStyle}>🎉 Shughuli *</label><input type="date" style={inputStyle} value={eventDate} onChange={e => setEventDate(e.target.value)} /></div>
            </div>
            <div><label style={labelStyle}>💬 Maelezo</label><textarea style={{ ...inputStyle, height: 70 }} value={notes} onChange={e => setNotes(e.target.value)} placeholder="Rangi, vipimo maalum..." /></div>
            <button className="btn-main" type="submit" style={{ background: "#1a0a0f", color: "#fff", border: "none", padding: "16px", borderRadius: 14, fontWeight: "bold", fontSize: 16 }}>Tuma Booking kwa WhatsApp 💬</button>
          </form>
        )}
      </div>

      {selected && (
        <div onClick={() => setSelected(null)} style={{ position: "fixed", top: 0, left: 0, width: "100vw", height: "100vh", background: "rgba(0,0,0,0.85)", zIndex: 50, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
          <div className="zoom-img" onClick={(e) => e.stopPropagation()} style={{ background: "#fff", borderRadius: 20, overflow: "hidden", maxWidth: 500, width: "100%", position: "relative" }}>
            <button className="btn-close" onClick={() => setSelected(null)} style={{ position: "absolute", top: 12, right: 12, background: "#fff", border: "none", fontSize: 22, width: 36, height: 36, borderRadius: "50%", cursor: "pointer" }}>✕</button>
            <img src={selected.img} style={{ width: "100%", maxHeight: 550, objectFit: "cover" }} />
            <div style={{ padding: 22, textAlign: "center" }}><h2>{selected.name}</h2><h3>{selected.price.toLocaleString()} TZS</h3><button className="btn-dark" onClick={() => { addToCart(selected); setSelected(null) }} style={{ background: "#1a0a0f", color: "#fff", border: "none", padding: "14px 28px", borderRadius: 25, fontWeight: "bold" }}>🛒 Weka Cart</button></div>
          </div>
        </div>
      )}
      {showCart && (
        <div style={{ position: "fixed", top: 0, right: 0, width: 360, maxWidth: "90vw", height: "100vh", background: "#fff", padding: 24, zIndex: 20, overflowY: "auto" }}>
          <div style={{ display: "flex", justifyContent: "space-between" }}><h2>Cart Yako</h2><button onClick={() => setShowCart(false)} style={{ border: "none", background: "none", fontSize: 22 }}>✕</button></div>
          {cart.map(i => (<div key={i.id} style={{ display: "flex", gap: 12, marginBottom: 16 }}><img src={i.img} style={{ width: 60, height: 60, objectFit: "cover", borderRadius: 10 }} /><div style={{ flex: 1 }}><b>{i.name}</b><div>{i.price.toLocaleString()} x {i.qty}</div></div><button onClick={() => setCart(cart.filter(x => x.id !== i.id))}>🗑️</button></div>))}
          <hr /><h3>Jumla: {total.toLocaleString()} TZS</h3><a href={`https://wa.me/255764073485?text=${whatsappMsg}`} target="_blank" style={{ display: "block", textAlign: "center", background: "#25D366", color: "#fff", padding: 14, borderRadius: 12, fontWeight: "bold", textDecoration: "none" }}>Order kwa WhatsApp 💬</a>
        </div>
      )}
     <footer style={{ background: "#1a0a0f", color: "#fff", padding: "30px", textAlign: "center" }}>
  <img src="https://qtfvkqzawapgmhpahbxp.supabase.co/storage/v1/object/public/products/pic2.png" style={{ width: 70, height: 70, borderRadius: "50%", objectFit: "cover", background: "#fff", padding: 3, marginBottom: 10 }} />
  <p style={{ margin: 0 }}>👗 Dada Fundi • Juju Stitches & Designs • @jujustitches_ • 0764 073 485</p>
  <p style={{ opacity: 0.6, fontSize: 13 }}>Tunashona Nguo za Harusi, Send Off, Kitchen Party na Mitoko Mingine</p>
</footer>
    </div>
    </div>
  )
}