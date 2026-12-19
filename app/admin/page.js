"use client"
import { useEffect, useState } from "react"
import { supabase } from "../../supabase"

export default function Admin() {
  const [password, setPassword] = useState("")
  const [loggedIn, setLoggedIn] = useState(false)
  const [bookings, setBookings] = useState([])
  const [products, setProducts] = useState([])
  const [filter, setFilter] = useState("All")

  const load = async () => {
    const { data: b } = await supabase.from("bookings").select("*").order("fitting_date", { ascending: true })
    setBookings(b || [])
    const { data: p } = await supabase.from("products").select("*").order("id", { ascending: true })
    setProducts(p || [])
  }

  useEffect(() => { if (loggedIn) load() }, [loggedIn])

  const todayStr = new Date().toISOString().split("T")[0]
  const filteredBookings = bookings.filter(b => {
    if (filter === "Today") return b.fitting_date === todayStr
    if (filter === "Unpaid") return (b.total_amount || 0) - (b.amount_paid || 0) > 0
    if (filter === "Paid") return (b.total_amount || 0) > 0 && (b.total_amount || 0) - (b.amount_paid || 0) <= 0
    return true
  })

  const updatePayment = async (id, amount_paid, total_amount) => {
    const remaining = total_amount - amount_paid
    const status = remaining <= 0 && total_amount > 0 ? "Amelipa Kamili ✅" : amount_paid > 0 ? "Amelipa Nusu" : "Hajailipa"
    await supabase.from("bookings").update({ amount_paid, total_amount, payment_status: status }).eq("id", id)
    load()
  }

  const sendReminder = (b) => {
    const msg = encodeURIComponent(`Habari ${b.name} 🥰\nHii ni kumbusho kutoka Dada Fundi 👗\n\n📏 Fitting yako: ${b.fitting_date} Saa ${b.fitting_time || "10:00"}\n🎉 Shughuli: ${b.event_date}\nAina: ${b.dress_type}\n\n💰 Jumla: ${(b.total_amount || 0).toLocaleString()} TZS\nAmelipa: ${(b.amount_paid || 0).toLocaleString()} TZS\nInabaki: ${((b.total_amount || 0) - (b.amount_paid || 0)).toLocaleString()} TZS\nStatus: ${b.payment_status}\n\nKaribu!`)
    window.open(`https://wa.me/${b.phone.replace(/[^0-9]/g, "")}?text=${msg}`, "_blank")
  }

  if (!loggedIn) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#fffaf5", fontFamily: "Arial", padding: 20 }}>
        <style>{`
          .btn-login { transition: all 0.3s ease; cursor: pointer; }
          .btn-login:hover { transform: translateY(-2px) scale(1.02); background: #8e3a4a !important; box-shadow: 0 10px 25px rgba(142,58,74,0.4); }
        `}</style>
        <div style={{ background: "#fff", padding: 32, borderRadius: 20, boxShadow: "0 15px 40px rgba(0,0,0,0.1)", width: 380, maxWidth: "100%", textAlign: "center" }}>
          <h1>🔐 DADA FUNDI ADMIN</h1>
          <p style={{ color: "#666" }}>Kwa Dada Fundi pekee</p>
          <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Weka Password" style={{ width: "100%", padding: 14, borderRadius: 12, border: "1px solid #e8b4b8", boxSizing: "border-box", marginBottom: 14 }} />
          <button className="btn-login" onClick={() => { if (password === "dada1234") setLoggedIn(true); else alert("Password si sahihi!") }} style={{ width: "100%", background: "#1a0a0f", color: "#fff", border: "none", padding: 14, borderRadius: 12, fontWeight: "bold" }}>Ingia</button>
          <p style={{ fontSize: 12, color: "#999", marginTop: 12 }}>Password: dada1234</p>
          <a href="/" style={{ fontSize: 13, color: "#8e3a4a" }}>← Rudi kwenye Shop</a>
        </div>
      </div>
    )
  }

  const totalRevenue = bookings.reduce((s, b) => s + (b.amount_paid || 0), 0)
  const totalOwed = bookings.reduce((s, b) => s + ((b.total_amount || 0) - (b.amount_paid || 0)), 0)

  return (
    <div style={{ fontFamily: "Arial", background: "#fffaf5", minHeight: "100vh", padding: 20 }}>
      <style>{`
        .btn-admin { transition: all 0.3s ease; cursor: pointer; }
        .btn-admin:hover { transform: translateY(-2px) scale(1.03); box-shadow: 0 8px 20px rgba(0,0,0,0.2); }
        .btn-save { transition: all 0.3s ease; cursor: pointer; }
        .btn-save:hover { transform: scale(1.05); background: #8e3a4a !important; box-shadow: 0 8px 20px rgba(142,58,74,0.35); }
        .btn-remind { transition: all 0.3s ease; cursor: pointer; }
        .btn-remind:hover { transform: scale(1.05); background: #1eb856 !important; box-shadow: 0 8px 20px rgba(37,211,102,0.4); }
        .btn-filter { transition: all 0.25s ease; cursor: pointer; }
        .btn-filter:hover { transform: translateY(-2px); box-shadow: 0 6px 15px rgba(0,0,0,0.1); }
        .btn-filter-active:hover { background: #8e3a4a !important; }
        .btn-danger { transition: all 0.2s ease; cursor: pointer; }
        .btn-danger:hover { transform: scale(1.05); background: #ff3b30 !important; color: #fff !important; }
        .booking-card { transition: all 0.3s ease; }
        .booking-card:hover { transform: translateY(-3px); box-shadow: 0 12px 30px rgba(0,0,0,0.12) !important; }
        .stat-card { transition: all 0.3s ease; }
        .stat-card:hover { transform: translateY(-4px) scale(1.02); box-shadow: 0 12px 25px rgba(0,0,0,0.15); }
      `}</style>

      <div style={{ maxWidth: 1100, margin: "0 auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
          <h1>👗 Dada Fundi - Admin Yangu</h1>
          <div style={{ display: "flex", gap: 10 }}>
            <a href="/" className="btn-admin" style={{ background: "#fff", padding: "10px 16px", borderRadius: 20, textDecoration: "none", color: "#111", fontWeight: "bold", border: "1px solid #ddd" }}>🛍️ Ona Shop</a>
            <button className="btn-danger" onClick={() => setLoggedIn(false)} style={{ background: "#ff3b30", color: "#fff", border: "none", padding: "10px 16px", borderRadius: 20, fontWeight: "bold" }}>Toka</button>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: 16, margin: "20px 0" }}>
          <div className="stat-card" style={{ background: "#1a0a0f", color: "#fff", padding: 20, borderRadius: 16 }}><div>📅 Bookings Zote</div><h2 style={{ margin: 0 }}>{bookings.length}</h2></div>
          <div className="stat-card" style={{ background: "#25D366", color: "#fff", padding: 20, borderRadius: 16 }}><div>💰 Pesa Umepokea</div><h2 style={{ margin: 0 }}>{totalRevenue.toLocaleString()} TZS</h2></div>
          <div className="stat-card" style={{ background: "#ff3b30", color: "#fff", padding: 20, borderRadius: 16 }}><div>⏳ Wateja Wanadaiwa</div><h2 style={{ margin: 0 }}>{totalOwed.toLocaleString()} TZS</h2></div>
          <div className="stat-card" style={{ background: "#e8b4b8", padding: 20, borderRadius: 16 }}><div>👗 Bidhaa Shop</div><h2 style={{ margin: 0 }}>{products.length}</h2></div>
        </div>

        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 16 }}>
          {["All", "Today", "Unpaid", "Paid"].map(f => (
            <button key={f} className={filter === f ? "btn-filter btn-filter-active" : "btn-filter"} onClick={() => setFilter(f)} style={{ padding: "10px 20px", borderRadius: 20, border: "1px solid #ddd", background: filter === f ? "#1a0a0f" : "#fff", color: filter === f ? "#fff" : "#111", fontWeight: "bold" }}>{f === "All" ? "Zote" : f === "Today" ? "Leo" : f === "Unpaid" ? "Hajalipa Kamili" : "Amelipa Kamili"}</button>
          ))}
        </div>

        {filteredBookings.length === 0 && <p style={{ background: "#fff", padding: 20, borderRadius: 16 }}>Hakuna booking hapa.</p>}

        {filteredBookings.map(b => {
          const remaining = (b.total_amount || 0) - (b.amount_paid || 0)
          const isToday = b.fitting_date === todayStr
          return (
            <div key={b.id} className="booking-card" style={{ background: "#fff", borderRadius: 16, padding: 18, marginBottom: 14, border: isToday ? "2px solid #ff3b30" : "1px solid #eee" }}>
              {isToday && <div style={{ color: "#ff3b30", fontWeight: "bold" }}>🔔 FITTING LEO!</div>}
              <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 10 }}>
                <div><b style={{ fontSize: 18 }}>{b.name}</b> • {b.phone}<br /><span style={{ color: "#666" }}>{b.dress_type} • 📏 Fitting: {b.fitting_date} {b.fitting_time} • 🎉 Event: {b.event_date}</span><br />{b.notes}</div>
                <div style={{ textAlign: "right" }}><div style={{ fontWeight: "bold", color: remaining <= 0 && b.total_amount > 0 ? "green" : "red" }}>{b.payment_status} • Inabaki: {remaining.toLocaleString()} TZS</div><div style={{ fontSize: 13 }}>Jumla: {(b.total_amount || 0).toLocaleString()} • Amelipa: {(b.amount_paid || 0).toLocaleString()}</div></div>
              </div>
              <div style={{ display: "flex", gap: 8, marginTop: 12, flexWrap: "wrap", alignItems: "center" }}>
                <span>Jumla:</span><input type="number" defaultValue={b.total_amount || 0} id={`t-${b.id}`} style={{ width: 110, padding: 8, borderRadius: 8, border: "1px solid #ddd" }} />
                <span>Amelipa:</span><input type="number" defaultValue={b.amount_paid || 0} id={`p-${b.id}`} style={{ width: 110, padding: 8, borderRadius: 8, border: "1px solid #ddd" }} />
                <button className="btn-save" onClick={() => updatePayment(b.id, Number(document.getElementById(`p-${b.id}`).value), Number(document.getElementById(`t-${b.id}`).value))} style={{ background: "#1a0a0f", color: "#fff", border: "none", padding: "9px 16px", borderRadius: 20 }}>Save Malipo 💰</button>
                <button className="btn-remind" onClick={() => sendReminder(b)} style={{ background: "#25D366", color: "#fff", border: "none", padding: "9px 16px", borderRadius: 20 }}>🔔 Tuma Kumbusho</button>
                <button className="btn-danger" onClick={() => { if (confirm("Futa booking ya " + b.name + "?")) supabase.from("bookings").delete().eq("id", b.id).then(load) }} style={{ border: "none", background: "none", cursor: "pointer", fontSize: 18 }}>🗑️</button>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}