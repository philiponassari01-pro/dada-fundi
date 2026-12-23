"use client"
import { useEffect, useState } from "react"
import { supabase } from "../../supabase"

const ADMIN_EMAIL = "philiponassari01@gmail.com"

export default function Admin() {
  const [email, setEmail] = useState("philiponassari01@gmail.com")
  const [password, setPassword] = useState("")
  const [loggedIn, setLoggedIn] = useState(false)
  const [checking, setChecking] = useState(true)
  const [loggingIn, setLoggingIn] = useState(false)
  const [loginMsg, setLoginMsg] = useState("")
  const [bookings, setBookings] = useState([])
  const [products, setProducts] = useState([])
  const [documents, setDocuments] = useState([])
  const [filter, setFilter] = useState("All")
  const [shake, setShake] = useState(false)
  const [prodName, setProdName] = useState("")
  const [prodCat, setProdCat] = useState("Harusi")
  const [prodRating, setProdRating] = useState(5)
  const [prodFile, setProdFile] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [prodError, setProdError] = useState("")
  const [scanFile, setScanFile] = useState(null)
  const [scanText, setScanText] = useState("")
  const [scanning, setScanning] = useState(false)
  const [scanType, setScanType] = useState("Vipimo")
  const [scanUrl, setScanUrl] = useState("")

  const load = async () => {
    const { data: b } = await supabase.from("bookings").select("*").order("fitting_date", { ascending: true })
    setBookings(b || [])
    const { data: p } = await supabase.from("products").select("*").order("id", { ascending: true })
    setProducts(p || [])
    const { data: d } = await supabase.storage.from("documents").list("", { limit: 100, sortBy: { column: "created_at", order: "desc" } })
    setDocuments((d || []).filter(f => f.name !== ".emptyFolderPlaceholder"))
  }
  useEffect(() => {
    let done = false
    const finish = session => {
      if (done) return
      done = true
      if (session?.user?.email === ADMIN_EMAIL) setLoggedIn(true)
      setChecking(false)
    }
    supabase.auth.getSession().then(({ data }) => finish(data.session)).catch(() => finish(null))
    const timer = setTimeout(() => finish(null), 3000)
    return () => clearTimeout(timer)
  }, [])
  useEffect(() => { if (loggedIn) load() }, [loggedIn])

  const todayStr = new Date().toISOString().split("T")[0]
  const filteredBookings = bookings.filter(b => {
    if (filter === "Today") return b.fitting_date === todayStr
    if (filter === "Unpaid") return (b.total_amount || 0) - (b.amount_paid || 0) > 0
    if (filter === "Paid") return (b.total_amount || 0) > 0 && (b.total_amount || 0) - (b.amount_paid || 0) <= 0
    return true
  })

  const login = async () => {
    if (!email.trim() || !password) { setLoginMsg("❌ Weka email na password"); return }
    setLoggingIn(true); setLoginMsg("⏳ Inajaribu kuingia Supabase...")
    try {
      const result = await Promise.race([
        supabase.auth.signInWithPassword({ email: email.trim().toLowerCase(), password }),
        new Promise((_, reject) => setTimeout(() => reject(new Error("Timeout 8s, Supabase haijibu. Angalia internet au supabase.js URL/key")), 8000))
      ])
      const { data, error } = result
      if (error) {
        setShake(true); setTimeout(() => setShake(false), 500)
        setLoginMsg("❌ Login error: " + error.message); setLoggingIn(false); return
      }
      if (data.user?.email !== ADMIN_EMAIL) {
        await supabase.auth.signOut()
        setLoginMsg("❌ Umeingia lakini email si admin: " + data.user?.email); setLoggingIn(false); return
      }
      setLoginMsg("✅ Umeingia!"); setPassword(""); setLoggingIn(false); setLoggedIn(true)
    } catch (e) {
      setLoginMsg("❌ Login imeshindikana: " + e.message); setLoggingIn(false)
    }
  }
  const logout = async () => { await supabase.auth.signOut(); setLoggedIn(false); setBookings([]); setDocuments([]) }

  const addProduct = async e => {
    e.preventDefault(); setProdError("")
    const cleanName = prodName.trim().replace(/\s+/g, " ")
    if (cleanName.length < 3 || cleanName.length > 60) { setProdError("Jina la gauni: herufi 3 hadi 60"); return }
    if (!["Harusi","Send Off","Kitchen Party","Mitoko"].includes(prodCat)) { setProdError("Chagua aina sahihi"); return }
    if (!prodFile) { setProdError("Chagua picha ya gauni"); return }
    if (!prodFile.type.startsWith("image/")) { setProdError("File lazima iwe picha"); return }
    if (prodFile.size > 5 * 1024 * 1024) { setProdError("Picha ni kubwa, max 5MB"); return }
    setUploading(true)
    const ext = prodFile.name.split(".").pop().toLowerCase()
    const path = `${Date.now()}-${Math.random().toString(36).slice(2,8)}.${ext}`
    const { error: upErr } = await supabase.storage.from("products").upload(path, prodFile)
    if (upErr) { setUploading(false); setProdError("Upload imeshindikana: " + upErr.message); return }
    const { data: urlData } = supabase.storage.from("products").getPublicUrl(path)
    const img = urlData.publicUrl
    let { error } = await supabase.from("products").insert([{ name: cleanName, cat: prodCat, event: prodCat, img, rating: Number(prodRating) }])
    if (error && error.message.includes("img")) {
      const retry = await supabase.from("products").insert([{ name: cleanName, cat: prodCat, event: prodCat, image_url: img, rating: Number(prodRating) }])
      error = retry.error
    }
    setUploading(false)
    if (error) { setProdError("Save imeshindikana: " + error.message); return }
    setProdName(""); setProdFile(null); e.target.reset(); load()
    alert(`✅ ${cleanName} imeongezwa kwenye ${prodCat}`)
  }
  const deleteProduct = async p => {
    if (!confirm(`Futa ${p.name}?`)) return
    const { error } = await supabase.from("products").delete().eq("id", p.id)
    if (error) { alert("Futa imeshindikana: " + error.message); return }
    load()
  }
  const changeCategory = async (p, newCat) => {
    const { error } = await supabase.from("products").update({ cat: newCat, event: newCat }).eq("id", p.id)
    if (error) { alert("Badili imeshindikana: " + error.message); return }
    load()
  }
  const runOCR = async () => {
    if (!scanFile) { alert("Chagua au piga picha ya document kwanza"); return }
    setScanning(true); setScanText("Inasoma maandishi... ⏳")
    try {
      if (!window.Tesseract) {
        await new Promise((resolve, reject) => {
          const s = document.createElement("script")
          s.src = "https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js"
          s.onload = resolve; s.onerror = reject; document.body.appendChild(s)
        })
      }
      const { data } = await window.Tesseract.recognize(scanFile, "eng")
      setScanText(data.text.trim() || "Hakuna maandishi yaliyosomeka. Jaribu mwanga mzuri.")
    } catch { setScanText("OCR imeshindikana, angalia internet kisha jaribu tena.") }
    setScanning(false)
  }
  const saveScan = async () => {
    if (!scanFile) { alert("Chagua document kwanza"); return }
    if (!scanFile.type.startsWith("image/")) { alert("Document lazima iwe picha"); return }
    if (scanFile.size > 10 * 1024 * 1024) { alert("Document ni kubwa, max 10MB"); return }
    setScanning(true)
    const ext = (scanFile.name.split(".").pop() || "jpg").toLowerCase()
    const path = `${scanType}-${Date.now()}.${ext}`
    const { error } = await supabase.storage.from("documents").upload(path, scanFile)
    if (error) { setScanning(false); alert("Save scan imeshindikana: " + error.message); return }
    const { data, error: signErr } = await supabase.storage.from("documents").createSignedUrl(path, 3600)
    setScanning(false)
    if (signErr) { alert(signErr.message); return }
    setScanUrl(data.signedUrl); load()
    alert(`✅ ${scanType} imesave-iwa kwa siri, admin pekee`)
  }
  const openDocument = async name => {
    const { data, error } = await supabase.storage.from("documents").createSignedUrl(name, 3600)
    if (error) { alert(error.message); return }
    window.open(data.signedUrl, "_blank")
  }
  const deleteDocument = async name => {
    if (!confirm(`Futa document ${name}?`)) return
    const { error } = await supabase.storage.from("documents").remove([name])
    if (error) { alert(error.message); return }
    load()
  }
  const updatePayment = async (id, amount_paid, total_amount) => {
    amount_paid = Math.max(0, Number(amount_paid) || 0)
    total_amount = Math.max(0, Number(total_amount) || 0)
    const remaining = total_amount - amount_paid
    const status = remaining <= 0 && total_amount > 0 ? "Amelipa Kamili ✅" : amount_paid > 0 ? "Amelipa Nusu" : "Hajailipa"
    const { error } = await supabase.from("bookings").update({ amount_paid, total_amount, payment_status: status }).eq("id", id)
    if (error) alert(error.message)
    load()
  }
  const sendReminder = b => {
    const msg = encodeURIComponent(`Habari ${b.name} 🥰\nHii ni kumbusho kutoka Dada Fundi 👗\n\n📏 Fitting yako: ${b.fitting_date} Saa ${b.fitting_time || "10:00"}\n🎉 Shughuli: ${b.event_date}\nAina: ${b.dress_type}\n\n💰 Jumla: ${(b.total_amount || 0).toLocaleString()} TZS\nAmelipa: ${(b.amount_paid || 0).toLocaleString()} TZS\nInabaki: ${((b.total_amount || 0) - (b.amount_paid || 0)).toLocaleString()} TZS\nStatus: ${b.payment_status}\n\nKaribu!`)
    window.open(`https://wa.me/${(b.phone || "").replace(/[^0-9]/g, "")}?text=${msg}`, "_blank")
  }

  const styles = `
    @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
    :root{--wine:#5A1324;--wine2:#7A1F36;--ink:#240B14;--gold:#D4AF37;--gold-soft:#F3D58D;--cream:#FAF6F2;--muted:#7d6a70;--line:rgba(90,19,36,.1);--shadow:0 1px 2px rgba(36,11,20,.05),0 12px 32px -12px rgba(36,11,20,.14);--shadow-lg:0 2px 4px rgba(36,11,20,.06),0 24px 48px -16px rgba(36,11,20,.28);--ease:cubic-bezier(.2,.8,.2,1)}
    *{box-sizing:border-box} html{scroll-behavior:smooth}
    body{margin:0;font-family:'Plus Jakarta Sans',Arial,sans-serif;color:var(--ink);-webkit-font-smoothing:antialiased;-webkit-tap-highlight-color:transparent}
    @keyframes fadeUp{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:translateY(0)}}
    @keyframes floaty{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
    @keyframes sparkle{0%,100%{opacity:.5;transform:scale(1)}50%{opacity:1;transform:scale(1.18)}}
    @keyframes shake{0%,100%{transform:translateX(0)}20%{transform:translateX(-10px)}40%{transform:translateX(10px)}60%{transform:translateX(-6px)}80%{transform:translateX(6px)}}
    @keyframes popIn{from{opacity:0;transform:scale(.94)}to{opacity:1;transform:scale(1)}}
    @keyframes pulseRed{0%,100%{box-shadow:0 0 0 0 rgba(217,45,32,.3),var(--shadow)}50%{box-shadow:0 0 0 8px rgba(217,45,32,0),var(--shadow)}}
    .anim-fade{animation:fadeUp .6s var(--ease) backwards}.anim-pop{animation:popIn .45s var(--ease) backwards}
    .anim-float{display:inline-block;animation:floaty 3.5s ease-in-out infinite}.anim-sparkle{display:inline-block;animation:sparkle 2s ease-in-out infinite}
    .shake{animation:shake .5s ease}.section-title{font-family:'Cormorant Garamond',Georgia,serif;letter-spacing:.2px;line-height:1.15}
    .page{min-height:100vh;padding:0 16px 56px;background:radial-gradient(900px 420px at 100% 0,rgba(212,175,55,.14),transparent 70%),radial-gradient(800px 420px at 0 10%,rgba(122,31,54,.09),transparent 70%),var(--cream)}
    .wrap{max-width:1100px;margin:0 auto}
    .dark-screen{min-height:100vh;min-height:100dvh;display:flex;align-items:center;justify-content:center;padding:20px;background:radial-gradient(600px 400px at 20% 10%,rgba(212,175,55,.22),transparent 70%),linear-gradient(160deg,#6E1D31,#240B14 75%)}
    .topbar{position:sticky;top:0;z-index:20;margin:0 -16px;padding:12px 16px;background:rgba(250,246,242,.8);backdrop-filter:blur(16px) saturate(1.4);-webkit-backdrop-filter:blur(16px) saturate(1.4);border-bottom:1px solid var(--line)}
    .topbar .wrap{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px}.topbar h1{margin:0;font-size:clamp(22px,4vw,32px)}
    .login-card{width:390px;max-width:100%;text-align:center;padding:36px 28px;border-radius:28px;background:rgba(255,255,255,.97);border:1px solid rgba(212,175,55,.55);box-shadow:0 40px 80px -20px rgba(0,0,0,.55)}
    .avatar{width:84px;height:84px;margin:0 auto 12px;display:grid;place-items:center;font-size:42px;border-radius:50%;background:linear-gradient(145deg,#fff8e6,#f6e2e7);box-shadow:inset 0 0 0 1px rgba(212,175,55,.5),0 12px 24px -10px rgba(90,19,36,.35)}
    .login-card h1{margin:6px 0;font-size:28px}
    .label{display:block;margin-bottom:7px;font-size:13px;font-weight:700;color:var(--wine)}
    .field{width:100%;min-height:46px;padding:11px 14px;font-family:inherit;font-size:16px;color:var(--ink);background:#fff;border:1px solid rgba(90,19,36,.18);border-radius:14px;transition:border-color .2s,box-shadow .2s}
    input,select,textarea{font-family:inherit} input:focus,select:focus,textarea:focus{outline:none;border-color:var(--wine)!important;box-shadow:0 0 0 4px rgba(212,175,55,.3)}
    input[type=file]::file-selector-button{margin-right:10px;padding:6px 12px;border:0;border-radius:8px;background:#f6e9ec;color:var(--wine);font-family:inherit;font-weight:700;cursor:pointer}
    .btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:44px;padding:10px 20px;font-family:inherit;font-size:14px;font-weight:700;text-decoration:none;border:1px solid transparent;border-radius:999px;cursor:pointer;transition:transform .2s var(--ease),box-shadow .2s var(--ease),filter .2s,background .2s,color .2s}
    .btn:active{transform:scale(.96)}.btn:focus-visible{outline:3px solid var(--gold);outline-offset:2px}.btn:disabled{opacity:.6;cursor:wait}
    .btn-primary{background:linear-gradient(180deg,var(--wine2),#3d0d1b);color:var(--gold-soft);border-color:rgba(212,175,55,.45);box-shadow:inset 0 1px 0 rgba(255,255,255,.18),0 8px 18px -8px rgba(90,19,36,.6)}
    .btn-green{background:linear-gradient(180deg,#22c55e,#15994a);color:#fff;box-shadow:inset 0 1px 0 rgba(255,255,255,.25),0 8px 18px -8px rgba(21,153,74,.65)}
    .btn-light{background:#fff;color:var(--ink);border-color:var(--line);box-shadow:0 2px 6px rgba(36,11,20,.06)}.btn-light.active{background:var(--ink);color:var(--gold-soft);border-color:var(--ink)}
    .btn-danger{background:#fff1f0;color:#c4261a;border-color:#ffd4d0}.btn-block{width:100%;min-height:52px;font-size:15px;border-radius:16px}.btn-small{min-height:36px;padding:6px 14px;font-size:13px}
    .stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:14px;margin:22px 0 26px}
    .stat-card{position:relative;overflow:hidden;padding:20px;border-radius:22px;box-shadow:var(--shadow);transition:transform .3s var(--ease),box-shadow .3s var(--ease)}
    .stat-card::after{content:"";position:absolute;right:-30px;top:-40px;width:120px;height:120px;border-radius:50%;background:rgba(255,255,255,.14);pointer-events:none}
    .stat-label{font-size:13px;font-weight:600;opacity:.92}.stat-value{margin:8px 0 0;font-size:24px;font-weight:800;letter-spacing:-.5px;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
    .panel{background:#fff;border:1px solid rgba(212,175,55,.3);border-radius:26px;padding:clamp(18px,3vw,28px);margin-bottom:26px;box-shadow:var(--shadow)}
    .panel h2{margin:0 0 18px;font-size:28px}.panel h3{margin:30px 0 14px;font-size:23px;padding-top:22px;border-top:1px solid var(--line)}
    .form-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px}
    .products{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:14px}
    .product-card{overflow:hidden;text-align:center;background:#fff;border:1px solid var(--line);border-radius:20px;box-shadow:var(--shadow);transition:transform .35s var(--ease),box-shadow .35s var(--ease)}
    .product-img{overflow:hidden;aspect-ratio:3/4;background:#f4ecee}.product-img img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .6s var(--ease)}
    .product-body{display:flex;flex-direction:column;gap:8px;padding:12px;font-size:13px}
    .product-body select{min-height:36px;padding:6px 10px;font-size:13px;border-radius:999px;border:1px solid var(--line);background:var(--cream)}
    .preview{margin-top:16px;border-radius:18px;border:3px solid #fff;outline:1px solid var(--gold);box-shadow:var(--shadow-lg);object-fit:cover}
    .doc-row{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;padding:12px 16px;margin-bottom:8px;background:var(--cream);border:1px solid var(--line);border-radius:16px;transition:transform .25s var(--ease),box-shadow .25s var(--ease),background .25s}
    .muted{color:var(--muted)}.empty{padding:28px;text-align:center;color:var(--muted);background:#fff;border:1px dashed rgba(90,19,36,.22);border-radius:20px}
    .filters{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:16px}
    .booking-card{background:#fff;border:1px solid var(--line);border-radius:22px;padding:20px;margin-bottom:14px;box-shadow:var(--shadow);transition:transform .3s var(--ease),box-shadow .3s var(--ease)}
    .today-card{border:2px solid #d92d20;animation:pulseRed 2s infinite}
    .badge{display:inline-block;padding:6px 12px;border-radius:999px;font-size:13px;font-weight:700}.badge-ok{background:#e7f8ee;color:#0f7a3a}.badge-due{background:#fff0ee;color:#b42318}
    .pay-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:16px;padding-top:14px;border-top:1px solid var(--line);font-size:13px;font-weight:600}
    .pay-row input{width:120px;min-height:44px;padding:8px 12px;font-size:16px;border-radius:12px;border:1px solid rgba(90,19,36,.18)}
    @media (hover:hover){.btn:hover:not(:disabled){transform:translateY(-2px);filter:brightness(1.07)}.btn-danger:hover:not(:disabled){background:#d92d20;color:#fff;border-color:#d92d20}.stat-card:hover,.product-card:hover{transform:translateY(-5px);box-shadow:var(--shadow-lg)}.booking-card:hover{transform:translateY(-3px);box-shadow:var(--shadow-lg)}.doc-row:hover{background:#fff;box-shadow:var(--shadow)}.product-card:hover img{transform:scale(1.07)}}
    @media (max-width:600px){.topbar{position:static}.stats{grid-template-columns:1fr 1fr;gap:10px}.stat-card{padding:16px;border-radius:18px}.stat-value{font-size:19px}.pay-row input{width:100%}.pay-row .btn:not(.btn-danger){flex:1}}
    @media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important;scroll-behavior:auto!important}}
  `

  if (checking) return <div className="dark-screen"><style dangerouslySetInnerHTML={{ __html: styles }} /><div className="anim-float" style={{ fontSize: 48 }}>👗</div></div>

  if (!loggedIn) {
    return (
      <div className="dark-screen"><style dangerouslySetInnerHTML={{ __html: styles }} />
        <div className={`login-card anim-pop ${shake ? "shake" : ""}`}>
          <div className="avatar"><span className="anim-float">👗</span></div>
          <h1 className="section-title">🔐 DADA <span style={{ color: "#B8912A" }}>FUNDI</span> ADMIN</h1>
          <p className="muted">Kwa Dada Fundi pekee <span className="anim-sparkle">✨</span></p>
          <input className="field" type="email" autoComplete="email" value={email} maxLength={80} onChange={e => setEmail(e.target.value)} placeholder="Email ya Admin" style={{ marginBottom: 10 }} />
          <input className="field" type="password" autoComplete="current-password" value={password} maxLength={72} onChange={e => setPassword(e.target.value)} onKeyDown={e => e.key === "Enter" && login()} placeholder="Weka Password" style={{ marginBottom: 16 }} />
          <button className="btn btn-primary btn-block" disabled={loggingIn} onClick={login}>{loggingIn ? "Inaingia... ⏳" : "Ingia"}</button>
          {loginMsg && <p style={{ fontSize: 13, fontWeight: 700, marginTop: 14, padding: "10px 12px", borderRadius: 12, background: loginMsg.startsWith("✅") ? "#e7f8ee" : loginMsg.startsWith("⏳") ? "#fff8e6" : "#fff0ee", color: loginMsg.startsWith("✅") ? "#0f7a3a" : "#b42318" }}>{loginMsg}</p>}
          <p className="muted" style={{ fontSize: 12, marginTop: 16 }}>🔒 Documents na bookings ni za siri, admin pekee</p>
          <a href="/" style={{ fontSize: 13, color: "#5A1324", fontWeight: 600 }}>← Rudi kwenye Shop</a>
        </div>
      </div>
    )
  }

  const totalRevenue = bookings.reduce((s, b) => s + (b.amount_paid || 0), 0)
  const totalOwed = bookings.reduce((s, b) => s + Math.max(0, (b.total_amount || 0) - (b.amount_paid || 0)), 0)
  const delay = (i, step = 0.06) => `${Math.min(i, 8) * step}s`

  return (
    <div className="page"><style dangerouslySetInnerHTML={{ __html: styles }} />
      <header className="topbar"><div className="wrap">
        <h1 className="section-title"><span className="anim-float">👗</span> Dada Fundi - Admin Yangu <span className="anim-sparkle">✨</span></h1>
        <div style={{ display: "flex", gap: 10 }}>
          <a href="/" className="btn btn-light">🛍️ Ona Shop</a>
          <button className="btn btn-danger" onClick={logout}>Toka</button>
        </div>
      </div></header>
      <main className="wrap">
        <div className="stats">
          {[
            ["📅 Bookings Zote", bookings.length, "linear-gradient(145deg,#4a1a29,#240B14)", "#F3D58D"],
            ["💰 Pesa Umepokea", totalRevenue.toLocaleString() + " TZS", "linear-gradient(145deg,#1fb457,#0f7a3a)", "#fff"],
            ["⏳ Wateja Wanadaiwa", totalOwed.toLocaleString() + " TZS", "linear-gradient(145deg,#f0524a,#b42318)", "#fff"],
            ["👗 Bidhaa Shop", products.length, "linear-gradient(145deg,#fbe8ec,#efcbd4)", "#240B14"],
            ["🔒 Documents za Siri", documents.length, "linear-gradient(145deg,#7A1F36,#4a0f1e)", "#F3D58D"],
          ].map(([label, value, bg, color], i) => (
            <div key={label} className="stat-card anim-fade" style={{ background: bg, color, animationDelay: delay(i, 0.08) }}>
              <div className="stat-label">{label}</div><h2 className="stat-value">{value}</h2>
            </div>
          ))}
        </div>

        <section className="panel anim-fade" style={{ animationDelay: ".2s" }}>
          <h2 className="section-title">➕ Ongeza Gauni Jipya</h2>
          <form onSubmit={addProduct} style={{ display: "grid", gap: 14 }}>
            <div className="form-grid">
              <div><label className="label">Jina la Gauni *</label><input className="field" value={prodName} maxLength={60} onChange={e => setProdName(e.target.value)} placeholder="Gauni la Dhahabu" /></div>
              <div><label className="label">🎉 Aina / Category *</label>
                <select className="field" value={prodCat} onChange={e => setProdCat(e.target.value)}>
                  <option>Harusi</option><option>Send Off</option><option>Kitchen Party</option><option>Mitoko</option>
                </select></div>
              <div><label className="label">⭐ Rating</label>
                <select className="field" value={prodRating} onChange={e => setProdRating(e.target.value)}>
                  <option value="5">★★★★★ 5</option><option value="4">★★★★☆ 4</option><option value="3">★★★☆☆ 3</option>
                </select></div>
              <div><label className="label">📸 Picha * (max 5MB)</label><input className="field" type="file" accept="image/*" onChange={e => setProdFile(e.target.files[0] || null)} /></div>
            </div>
            {prodFile && <img className="preview anim-pop" src={URL.createObjectURL(prodFile)} style={{ width: 140, height: 180, marginTop: 0 }} />}
            {prodError && <small role="alert" className="badge badge-due">{prodError}</small>}
            <button className="btn btn-primary btn-block" disabled={uploading}>{uploading ? "Inapakia... ⏳" : `➕ Ongeza kwenye ${prodCat}`}</button>
          </form>
          <h3 className="section-title">Mavazi Yaliyopo ({products.length})</h3>
          <div className="products">
            {products.map((p, i) => (
              <div key={p.id} className="product-card anim-fade" style={{ animationDelay: delay(i) }}>
                <div className="product-img"><img src={p.img || p.image_url} loading="lazy" /></div>
                <div className="product-body"><b>{p.name}</b>
                  <select value={p.event || p.cat || "Mitoko"} onChange={e => changeCategory(p, e.target.value)}>
                    <option>Harusi</option><option>Send Off</option><option>Kitchen Party</option><option>Mitoko</option>
                  </select>
                  <button className="btn btn-danger btn-small" onClick={() => deleteProduct(p)}>🗑️ Futa</button>
                </div>
              </div>
            ))}
          </div>
          {products.length === 0 && <p className="empty">Bado hakuna gauni, ongeza la kwanza juu 👆</p>}
        </section>

        <section className="panel anim-fade">
          <h2 className="section-title">📸 Scan Document <span style={{ fontSize: 14, color: "#5A1324" }}>🔒 Admin pekee</span></h2>
          <div className="form-grid">
            <div><label className="label">Aina ya Document</label>
              <select className="field" value={scanType} onChange={e => setScanType(e.target.value)}>
                <option>Vipimo</option><option>Risiti</option><option>Mkataba</option><option>Kitambulisho</option><option>Nyingine</option>
              </select></div>
            <div><label className="label">📷 Piga Picha / Chagua File</label>
              <input className="field" type="file" accept="image/*" capture="environment" onChange={e => { setScanFile(e.target.files[0] || null); setScanText(""); setScanUrl("") }} /></div>
          </div>
          {scanFile && <img className="preview anim-pop" src={URL.createObjectURL(scanFile)} style={{ width: "100%", maxWidth: 420 }} />}
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 16 }}>
            <button className="btn btn-primary" disabled={scanning} onClick={runOCR}>{scanning ? "Inasoma... ⏳" : "🔍 Soma Maandishi (OCR)"}</button>
            <button className="btn btn-green" disabled={scanning} onClick={saveScan}>💾 Save Scan kwa Siri</button>
            {scanText && <button className="btn btn-light" onClick={() => { navigator.clipboard.writeText(scanText); alert("Maandishi yamekopiwa ✅") }}>📋 Copy Text</button>}
          </div>
          {scanText && <textarea className="field" readOnly value={scanText} style={{ height: 160, marginTop: 14 }} />}
          {scanUrl && <p style={{ fontSize: 13 }}>✅ Saved kwa siri. <a href={scanUrl} target="_blank">Fungua document</a> (link inaisha baada ya saa 1)</p>}
          <h3 className="section-title">🔒 Documents Zilizosave-iwa ({documents.length})</h3>
          {documents.length === 0 && <p className="empty">Bado hakuna document.</p>}
          {documents.map((d, i) => (
            <div key={d.id || d.name} className="doc-row anim-fade" style={{ animationDelay: delay(i) }}>
              <span style={{ fontSize: 13, fontWeight: 600, overflowWrap: "anywhere" }}>📄 {d.name}</span>
              <span style={{ display: "flex", gap: 8 }}>
                <button className="btn btn-primary btn-small" onClick={() => openDocument(d.name)}>👁️ Fungua</button>
                <button className="btn btn-danger btn-small" onClick={() => deleteDocument(d.name)}>🗑️ Futa</button>
              </span>
            </div>
          ))}
          <p className="muted" style={{ fontSize: 12 }}>Bucket ni private. Bila login ya admin, link ya kawaida haitafunguka. Link ya kufungua inaisha baada ya saa 1.</p>
        </section>

        <h2 className="section-title anim-fade" style={{ fontSize: 30, marginBottom: 14 }}>📅 Bookings Zangu</h2>
        <div className="filters anim-fade">
          {["All", "Today", "Unpaid", "Paid"].map(f => (
            <button key={f} className={`btn btn-light ${filter === f ? "active" : ""}`} onClick={() => setFilter(f)}>
              {f === "All" ? "Zote" : f === "Today" ? "Leo 🔔" : f === "Unpaid" ? "Hajalipa Kamili" : "Amelipa Kamili ✅"}
            </button>
          ))}
        </div>
        {filteredBookings.length === 0 && <p className="empty anim-fade">Hakuna booking hapa.</p>}
        {filteredBookings.map((b, i) => {
          const remaining = (b.total_amount || 0) - (b.amount_paid || 0)
          const isToday = b.fitting_date === todayStr
          return (
            <div key={b.id} className={`booking-card anim-fade ${isToday ? "today-card" : ""}`} style={{ animationDelay: isToday ? "0s" : delay(i) }}>
              {isToday && <div style={{ color: "#d92d20", fontWeight: 800, marginBottom: 8 }}>🔔 FITTING LEO!</div>}
              <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
                <div style={{ lineHeight: 1.7 }}><b style={{ fontSize: 18 }}>{b.name}</b> • {b.phone}<br /><span className="muted">{b.dress_type} • 📏 Fitting: {b.fitting_date} {b.fitting_time} • 🎉 Event: {b.event_date}</span><br />{b.notes}</div>
                <div style={{ textAlign: "right", marginLeft: "auto" }}>
                  <div className={`badge ${remaining <= 0 && b.total_amount > 0 ? "badge-ok" : "badge-due"}`}>{b.payment_status} • Inabaki: {remaining.toLocaleString()} TZS</div>
                  <div className="muted" style={{ fontSize: 13, marginTop: 6 }}>Jumla: {(b.total_amount || 0).toLocaleString()} • Amelipa: {(b.amount_paid || 0).toLocaleString()}</div>
                </div>
              </div>
              <div className="pay-row">
                <span>Jumla:</span><input type="number" min="0" max="10000000" defaultValue={b.total_amount || 0} id={`t-${b.id}`} />
                <span>Amelipa:</span><input type="number" min="0" max="10000000" defaultValue={b.amount_paid || 0} id={`p-${b.id}`} />
                <button className="btn btn-primary" onClick={() => updatePayment(b.id, document.getElementById(`p-${b.id}`).value, document.getElementById(`t-${b.id}`).value)}>Save Malipo 💰</button>
                <button className="btn btn-green" onClick={() => sendReminder(b)}>🔔 Tuma Kumbusho</button>
                <button className="btn btn-danger" aria-label="Futa booking" onClick={() => { if (confirm("Futa booking ya " + b.name + "?")) supabase.from("bookings").delete().eq("id", b.id).then(load) }}>🗑️</button>
              </div>
            </div>
          )
        })}
      </main>
    </div>
  )
}