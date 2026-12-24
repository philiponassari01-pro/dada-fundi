"use client"
import { useEffect, useState } from "react"
import { supabase } from "../../supabase"

const ADMIN_EMAIL = "philiponassari01@gmail.com"
const DEFAULT_CONTENT = {
  hero_image: "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=1200&q=85",
  hero1_sw:"Uzuri", hero2_sw:"Unaoshonwa", hero3_sw:"Kwa Ajili Yako.", heroSub_sw:"Mavazi ya kipekee, yaliyobuniwa kwa ustadi na kushonwa kwa upendo.",
  hero1_en:"Beauty", hero2_en:"Tailored", hero3_en:"Just For You.", heroSub_en:"Unique garments, designed with skill and sewn with love.",
  atelierTitle_sw:"Uzuri huanzia kwenye", atelierEm_sw:"maelezo.", atelierSub_sw:"Safari ya vazi lako hujengwa hatua kwa hatua, kwa umakini, mawasiliano na ufundi.",
  atelierTitle_en:"Beauty begins with", atelierEm_en:"the details.", atelierSub_en:"Your garment journey is built step by step, with care, communication and craftsmanship.",
  card1Title_sw:"Wazo na ubunifu", card1Text_sw:"Tunasikiliza unachopenda na kupanga muonekano unaoendana na tukio lako.",
  card2Title_sw:"Vitambaa na rangi", card2Text_sw:"Tunachagua muundo, rangi na kitambaa kulingana na design yako.",
  card3Title_sw:"Vipimo na miadi", card3Text_sw:"Tunazingatia vipimo na marekebisho ili vazi likae vizuri mwilini.",
  card4Title_sw:"Ushonaji", card4Text_sw:"Kila sehemu ya vazi hushughulikiwa kwa umakini wa mshono na umbo.",
  card5Title_sw:"Umaliziaji", card5Text_sw:"Tunakagua maelezo ya mwisho kabla ya vazi lako kuwa tayari.",
  card1Title_en:"Idea and design", card1Text_en:"We listen to what you like and plan a look for your event.",
  card2Title_en:"Fabric and colour", card2Text_en:"We choose style, colour and fabric for your design.",
  card3Title_en:"Measurements and appointment", card3Text_en:"We focus on measurements and adjustments for a good fit.",
  card4Title_en:"Sewing", card4Text_en:"Every part is handled with care for stitch and shape.",
  card5Title_en:"Finishing", card5Text_en:"We check final details before your garment is ready.",
  storyTitle_sw:"Kila mshono una hadithi yake.",
  story1_sw:"Dada Fundi ni atelier ya ubunifu na ushonaji inayokusaidia kuvaa kwa kujiamini kwenye siku zako za kipekee. Tunajali umbo, kitambaa, vipimo na umaliziaji ili kila vazi lihisi kuwa lako kweli.",
  story2_sw:"Kuanzia Harusi na Send Off hadi Kitchen Party na mitoko, tunaanza kwa kusikiliza unachotaka kisha tunakusaidia kukibadilisha kuwa vazi lenye upekee.",
  storyTitle_en:"Every stitch has its story.",
  story1_en:"Dada Fundi is a design and tailoring atelier that helps you dress with confidence on your special days. We care about shape, fabric, measurements and finishing so every garment truly feels yours.",
  story2_en:"From weddings and send-offs to kitchen parties and outings, we start by listening to what you want, then help turn it into a unique garment."
}
const T = {
  sw:{shop:"🛍️ Ona Shop",logout:"Toka",bookings:"📅 Miadi Yote",received:"💰 Pesa Umepokea",owed:"⏳ Wateja Wanadaiwa",products:"👗 Bidhaa Shop",docs:"🔒 Documents za Siri",addDress:"➕ Ongeza Gauni Jipya",existing:"Mavazi Yaliyopo",scan:"📸 Scan Document",savedDocs:"🔒 Documents Zilizosave-iwa",myBookings:"📅 Miadi Yangu",searchBooking:"Tafuta jina, simu au email...",searchProduct:"Tafuta gauni...",all:"Zote",today:"Leo 🔔",tomorrow:"Kesho",week:"Wiki Hii",past:"Zilizopita",unpaid:"Hajalipa Kamili",paid:"Amelipa Kamili ✅",noBooking:"Hakuna miadi hapa.",todayBadge:"🔔 MIADI LEO!",appointment:"Miadi",event:"Shughuli",remaining:"Inabaki",total:"Jumla",paidLabel:"Amelipa",savePay:"Save Malipo 💰",reminder:"🔔 Tuma Kumbusho",emailBtn:"✉️ Tuma Email",content:"✏️ Badilisha Customer Page",saveContent:"💾 Save Maneno na Picha",saving:"Inasave... ⏳",heroImg:"🖼️ Picha ya Hero (Uzuri Unaoshonwa...)"},
  en:{shop:"🛍️ View Shop",logout:"Logout",bookings:"📅 All Appointments",received:"💰 Money Received",owed:"⏳ Customers Owe",products:"👗 Shop Products",docs:"🔒 Private Documents",addDress:"➕ Add New Dress",existing:"Existing Dresses",scan:"📸 Scan Document",savedDocs:"🔒 Saved Documents",myBookings:"📅 My Appointments",searchBooking:"Search name, phone or email...",searchProduct:"Search dress...",all:"All",today:"Today 🔔",tomorrow:"Tomorrow",week:"This Week",past:"Past",unpaid:"Not Fully Paid",paid:"Fully Paid ✅",noBooking:"No appointments here.",todayBadge:"🔔 APPOINTMENT TODAY!",appointment:"Appointment",event:"Event",remaining:"Remaining",total:"Total",paidLabel:"Paid",savePay:"Save Payment 💰",reminder:"🔔 Send Reminder",emailBtn:"✉️ Send Email",content:"✏️ Edit Customer Page",saveContent:"💾 Save Words and Picture",saving:"Saving... ⏳",heroImg:"🖼️ Hero Picture (Beauty Tailored...)"}
}

export default function Admin() {
  const [lang, setLang] = useState("sw"); const t = T[lang]
  const [email, setEmail] = useState(ADMIN_EMAIL); const [password, setPassword] = useState("")
  const [loggedIn, setLoggedIn] = useState(false); const [checking, setChecking] = useState(true)
  const [loggingIn, setLoggingIn] = useState(false); const [loginMsg, setLoginMsg] = useState("")
  const [bookings, setBookings] = useState([]); const [products, setProducts] = useState([]); const [documents, setDocuments] = useState([])
  const [filter, setFilter] = useState("All"); const [shake, setShake] = useState(false)
  const [searchBooking, setSearchBooking] = useState(""); const [searchProduct, setSearchProduct] = useState("")
  const [prodName, setProdName] = useState(""); const [prodCat, setProdCat] = useState("Harusi"); const [prodRating, setProdRating] = useState(5)
  const [prodFile, setProdFile] = useState(null); const [uploading, setUploading] = useState(false); const [prodError, setProdError] = useState("")
  const [scanFile, setScanFile] = useState(null); const [scanText, setScanText] = useState(""); const [scanning, setScanning] = useState(false)
  const [scanType, setScanType] = useState("Vipimo"); const [scanUrl, setScanUrl] = useState("")
  const [content, setContent] = useState(DEFAULT_CONTENT); const [heroFile, setHeroFile] = useState(null); const [savingContent, setSavingContent] = useState(false)

  const load = async () => {
    const { data: b } = await supabase.from("bookings").select("*").order("fitting_date", { ascending: true }); setBookings(b || [])
    const { data: p } = await supabase.from("products").select("*").order("id", { ascending: true }); setProducts(p || [])
    const { data: d } = await supabase.storage.from("documents").list("", { limit: 100, sortBy: { column: "created_at", order: "desc" } })
    setDocuments((d || []).filter(f => f.name !== ".emptyFolderPlaceholder"))
    const { data: c } = await supabase.from("site_content").select("content").eq("id", 1).single()
    if (c?.content) setContent({ ...DEFAULT_CONTENT, ...c.content })
  }
  useEffect(() => {
    try { setLang(localStorage.getItem("dada-admin-lang") || "sw") } catch {}
    let done = false
    const finish = session => { if (done) return; done = true; if (session?.user?.email === ADMIN_EMAIL) setLoggedIn(true); setChecking(false) }
    supabase.auth.getSession().then(({ data }) => finish(data.session)).catch(() => finish(null))
    const timer = setTimeout(() => finish(null), 3000); return () => clearTimeout(timer)
  }, [])
  useEffect(() => { if (loggedIn) load() }, [loggedIn])
  const changeLang = () => { const next = lang === "sw" ? "en" : "sw"; setLang(next); try { localStorage.setItem("dada-admin-lang", next) } catch {} }
  const goTo = (id, f) => { if (f) setFilter(f); document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" }) }

  const pad = n => String(n).padStart(2, "0")
  const localDate = offset => { const d = new Date(); d.setDate(d.getDate() + offset); return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}` }
  const todayStr = localDate(0), tomorrowStr = localDate(1), weekEndStr = localDate(7)
  const emailOf = b => (b.notes || "").match(/Email:\s*([^\s|]+)/i)?.[1] || ""
  const notesOf = b => (b.notes || "").replace(/Email:\s*[^\s|]+\s*\|?\s*/i, "").trim()
  const filteredBookings = bookings.filter(b => {
    const q = searchBooking.toLowerCase()
    const matchSearch = !q || [b.name, b.phone, emailOf(b), b.dress_type].some(v => (v || "").toLowerCase().includes(q))
    if (!matchSearch) return false
    if (filter === "Today") return b.fitting_date === todayStr
    if (filter === "Tomorrow") return b.fitting_date === tomorrowStr
    if (filter === "Week") return b.fitting_date >= todayStr && b.fitting_date <= weekEndStr
    if (filter === "Past") return b.fitting_date < todayStr
    if (filter === "Unpaid") return (b.total_amount || 0) - (b.amount_paid || 0) > 0
    if (filter === "Paid") return (b.total_amount || 0) > 0 && (b.total_amount || 0) - (b.amount_paid || 0) <= 0
    return true
  })
  const filteredProducts = products.filter(p => !searchProduct || (p.name || "").toLowerCase().includes(searchProduct.toLowerCase()))

  const login = async () => {
    if (!email.trim() || !password) { setLoginMsg("❌ Weka email na password"); return }
    setLoggingIn(true); setLoginMsg("⏳ Inajaribu kuingia Supabase...")
    try {
      const result = await Promise.race([
        supabase.auth.signInWithPassword({ email: email.trim().toLowerCase(), password }),
        new Promise((_, reject) => setTimeout(() => reject(new Error("Timeout 8s, angalia internet")), 8000))
      ])
      const { data, error } = result
      if (error) { setShake(true); setTimeout(() => setShake(false), 500); setLoginMsg("❌ " + error.message); setLoggingIn(false); return }
      if (data.user?.email !== ADMIN_EMAIL) { await supabase.auth.signOut(); setLoginMsg("❌ Email si admin"); setLoggingIn(false); return }
      setLoginMsg("✅ Umeingia!"); setPassword(""); setLoggingIn(false); setLoggedIn(true)
    } catch (e) { setLoginMsg("❌ " + e.message); setLoggingIn(false) }
  }
  const logout = async () => { await supabase.auth.signOut(); setLoggedIn(false); setBookings([]); setDocuments([]) }

  const addProduct = async e => {
    e.preventDefault(); setProdError("")
    const cleanName = prodName.trim().replace(/\s+/g, " ")
    if (cleanName.length < 3 || cleanName.length > 60) { setProdError("Jina: herufi 3 hadi 60"); return }
    if (!prodFile) { setProdError("Chagua picha"); return }
    if (!prodFile.type.startsWith("image/")) { setProdError("File lazima iwe picha"); return }
    if (prodFile.size > 5 * 1024 * 1024) { setProdError("Picha max 5MB"); return }
    setUploading(true)
    const ext = prodFile.name.split(".").pop().toLowerCase()
    const path = `${Date.now()}-${Math.random().toString(36).slice(2,8)}.${ext}`
    const { error: upErr } = await supabase.storage.from("products").upload(path, prodFile)
    if (upErr) { setUploading(false); setProdError(upErr.message); return }
    const img = supabase.storage.from("products").getPublicUrl(path).data.publicUrl
    let { error } = await supabase.from("products").insert([{ name: cleanName, cat: prodCat, event: prodCat, img, rating: Number(prodRating) }])
    if (error && error.message.includes("img")) error = (await supabase.from("products").insert([{ name: cleanName, cat: prodCat, event: prodCat, image_url: img, rating: Number(prodRating) }])).error
    setUploading(false); if (error) { setProdError(error.message); return }
    setProdName(""); setProdFile(null); e.target.reset(); load(); alert(`✅ ${cleanName} imeongezwa`)
  }
  const deleteProduct = async p => { if (!confirm(`Futa ${p.name}?`)) return; const { error } = await supabase.from("products").delete().eq("id", p.id); if (error) alert(error.message); else load() }
  const changeCategory = async (p, newCat) => { const { error } = await supabase.from("products").update({ cat: newCat, event: newCat }).eq("id", p.id); if (error) alert(error.message); else load() }

  const saveContent = async () => {
    setSavingContent(true); let next = { ...content }
    if (heroFile) {
      if (!heroFile.type.startsWith("image/") || heroFile.size > 5 * 1024 * 1024) { setSavingContent(false); alert("Picha ya hero: image, max 5MB"); return }
      const ext = heroFile.name.split(".").pop().toLowerCase()
      const path = `hero-${Date.now()}.${ext}`
      const { error } = await supabase.storage.from("products").upload(path, heroFile)
      if (error) { setSavingContent(false); alert(error.message); return }
      next.hero_image = supabase.storage.from("products").getPublicUrl(path).data.publicUrl
    }
    const { error } = await supabase.from("site_content").upsert({ id: 1, content: next, updated_at: new Date().toISOString() })
    setSavingContent(false)
    if (error) { alert("Save imeshindikana: " + error.message + "\nUmerun SQL ya site_content?"); return }
    setContent(next); setHeroFile(null); alert("✅ Customer page imebadilika")
  }
  const setC = (key, value) => setContent(c => ({ ...c, [key]: value }))

  const runOCR = async () => {
    if (!scanFile) { alert("Chagua document kwanza"); return }
    setScanning(true); setScanText("Inasoma... ⏳")
    try {
      if (!window.Tesseract) await new Promise((resolve, reject) => { const s = document.createElement("script"); s.src = "https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js"; s.onload = resolve; s.onerror = reject; document.body.appendChild(s) })
      const { data } = await window.Tesseract.recognize(scanFile, "eng")
      setScanText(data.text.trim() || "Hakuna maandishi yaliyosomeka.")
    } catch { setScanText("OCR imeshindikana.") }
    setScanning(false)
  }
  const saveScan = async () => {
    if (!scanFile || !scanFile.type.startsWith("image/") || scanFile.size > 10 * 1024 * 1024) { alert("Document: picha, max 10MB"); return }
    setScanning(true)
    const path = `${scanType}-${Date.now()}.${(scanFile.name.split(".").pop() || "jpg").toLowerCase()}`
    const { error } = await supabase.storage.from("documents").upload(path, scanFile)
    if (error) { setScanning(false); alert(error.message); return }
    const { data, error: signErr } = await supabase.storage.from("documents").createSignedUrl(path, 3600)
    setScanning(false); if (signErr) { alert(signErr.message); return }
    setScanUrl(data.signedUrl); load(); alert("✅ Imesave-iwa kwa siri")
  }
  const openDocument = async name => { const { data, error } = await supabase.storage.from("documents").createSignedUrl(name, 3600); if (error) alert(error.message); else window.open(data.signedUrl, "_blank") }
  const deleteDocument = async name => { if (!confirm(`Futa ${name}?`)) return; const { error } = await supabase.storage.from("documents").remove([name]); if (error) alert(error.message); else load() }
  const updatePayment = async (id, amount_paid, total_amount) => {
    amount_paid = Math.max(0, Number(amount_paid) || 0); total_amount = Math.max(0, Number(total_amount) || 0)
    const remaining = total_amount - amount_paid
    const status = remaining <= 0 && total_amount > 0 ? "Amelipa Kamili ✅" : amount_paid > 0 ? "Amelipa Nusu" : "Hajailipa"
    const { error } = await supabase.from("bookings").update({ amount_paid, total_amount, payment_status: status }).eq("id", id)
    if (error) alert(error.message); load()
  }
  const reminderText = b => `Habari ${b.name} 🥰\nKumbusho kutoka Dada Fundi 👗\n\n📅 Miadi yako: ${b.fitting_date} Saa ${b.fitting_time || "10:00"}\n🎉 Shughuli: ${b.event_date}\nAina: ${b.dress_type}\n\n💰 Jumla: ${(b.total_amount || 0).toLocaleString()} TZS\nAmelipa: ${(b.amount_paid || 0).toLocaleString()} TZS\nInabaki: ${Math.max(0,(b.total_amount || 0) - (b.amount_paid || 0)).toLocaleString()} TZS\n\nKaribu!`
  const sendReminder = b => window.open(`https://wa.me/${(b.phone || "").replace(/[^0-9]/g, "")}?text=${encodeURIComponent(reminderText(b))}`, "_blank")
  const sendEmail = b => window.open(`mailto:${emailOf(b)}?subject=${encodeURIComponent("Miadi - Dada Fundi")}&body=${encodeURIComponent(reminderText(b))}`, "_blank")

  const styles = `
    @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
    :root{--wine:#5A1324;--wine2:#7A1F36;--ink:#240B14;--gold:#D4AF37;--gold-soft:#F3D58D;--cream:#FAF6F2;--muted:#7d6a70;--line:rgba(90,19,36,.1);--shadow:0 1px 2px rgba(36,11,20,.05),0 12px 32px -12px rgba(36,11,20,.14);--shadow-lg:0 2px 4px rgba(36,11,20,.06),0 24px 48px -16px rgba(36,11,20,.28);--ease:cubic-bezier(.2,.8,.2,1)}
    *{box-sizing:border-box} html{scroll-behavior:smooth} body{margin:0;font-family:'Plus Jakarta Sans',Arial,sans-serif;color:var(--ink)}
    @keyframes fadeUp{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:none}}
    @keyframes floaty{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
    @keyframes sparkle{0%,100%{opacity:.5;transform:scale(1)}50%{opacity:1;transform:scale(1.18)}}
    @keyframes shake{0%,100%{transform:translateX(0)}20%{transform:translateX(-10px)}40%{transform:translateX(10px)}60%{transform:translateX(-6px)}80%{transform:translateX(6px)}}
    @keyframes popIn{from{opacity:0;transform:scale(.94)}to{opacity:1;transform:scale(1)}}
    @keyframes pulseRed{0%,100%{box-shadow:0 0 0 0 rgba(217,45,32,.3)}50%{box-shadow:0 0 0 8px rgba(217,45,32,0)}}
    .anim-fade{animation:fadeUp .6s var(--ease) backwards}.anim-pop{animation:popIn .45s var(--ease) backwards}
    .anim-float{display:inline-block;animation:floaty 3.5s ease-in-out infinite}.anim-sparkle{display:inline-block;animation:sparkle 2s ease-in-out infinite}
    .shake{animation:shake .5s ease}.section-title{font-family:'Cormorant Garamond',Georgia,serif;line-height:1.15}
    .page{min-height:100vh;padding:0 16px 56px;background:radial-gradient(900px 420px at 100% 0,rgba(212,175,55,.14),transparent 70%),var(--cream)}
    .wrap{max-width:1100px;margin:0 auto} section[id],div[id]{scroll-margin-top:92px}
    .dark-screen{min-height:100dvh;display:flex;align-items:center;justify-content:center;padding:20px;background:linear-gradient(160deg,#6E1D31,#240B14 75%)}
    .topbar{position:sticky;top:0;z-index:20;margin:0 -16px;padding:12px 16px;background:rgba(250,246,242,.85);backdrop-filter:blur(16px);border-bottom:1px solid var(--line)}
    .topbar .wrap{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px}.topbar h1{margin:0;font-size:clamp(22px,4vw,32px)}
    .login-card{width:390px;max-width:100%;text-align:center;padding:36px 28px;border-radius:28px;background:#fff;border:1px solid rgba(212,175,55,.55);box-shadow:0 40px 80px -20px rgba(0,0,0,.55)}
    .avatar{width:84px;height:84px;margin:0 auto 12px;display:grid;place-items:center;font-size:42px;border-radius:50%;background:linear-gradient(145deg,#fff8e6,#f6e2e7)}
    .label{display:block;margin-bottom:7px;font-size:13px;font-weight:700;color:var(--wine)}
    .field{width:100%;min-height:46px;padding:11px 14px;font-family:inherit;font-size:16px;background:#fff;border:1px solid rgba(90,19,36,.18);border-radius:14px}
    input,select,textarea{font-family:inherit} input:focus,select:focus,textarea:focus{outline:none;border-color:var(--wine)!important;box-shadow:0 0 0 4px rgba(212,175,55,.3)}
    .btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:44px;padding:10px 20px;font-family:inherit;font-size:14px;font-weight:700;text-decoration:none;border:1px solid transparent;border-radius:999px;cursor:pointer;transition:.2s}
    .btn:active{transform:scale(.96)}.btn:disabled{opacity:.6}
    .btn-primary{background:linear-gradient(180deg,var(--wine2),#3d0d1b);color:var(--gold-soft)}
    .btn-green{background:linear-gradient(180deg,#22c55e,#15994a);color:#fff}
    .btn-light{background:#fff;color:var(--ink);border-color:var(--line)}.btn-light.active{background:var(--ink);color:var(--gold-soft)}
    .btn-danger{background:#fff1f0;color:#c4261a;border-color:#ffd4d0}.btn-block{width:100%;min-height:52px;border-radius:16px}.btn-small{min-height:36px;padding:6px 14px;font-size:13px}
    .stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:14px;margin:22px 0 26px}
    .stat-card{position:relative;overflow:hidden;padding:20px;border:0;text-align:left;font-family:inherit;border-radius:22px;box-shadow:var(--shadow);cursor:pointer;transition:.3s}
    .stat-label{font-size:13px;font-weight:600}.stat-value{margin:8px 0 0;font-size:24px;font-weight:800;overflow-wrap:anywhere}
    .panel{background:#fff;border:1px solid rgba(212,175,55,.3);border-radius:26px;padding:clamp(18px,3vw,28px);margin-bottom:26px;box-shadow:var(--shadow)}
    .panel h2{margin:0 0 18px;font-size:28px}.panel h3{margin:30px 0 14px;font-size:23px;padding-top:22px;border-top:1px solid var(--line)}
    .form-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px}
    .products{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:14px}
    .product-card{overflow:hidden;text-align:center;background:#fff;border:1px solid var(--line);border-radius:20px;box-shadow:var(--shadow)}
    .product-img{aspect-ratio:3/4;background:#f4ecee}.product-img img{width:100%;height:100%;object-fit:cover;display:block}
    .product-body{display:flex;flex-direction:column;gap:8px;padding:12px;font-size:13px}
    .product-body select{min-height:36px;padding:6px 10px;border-radius:999px;border:1px solid var(--line);background:var(--cream)}
    .preview{margin-top:16px;border-radius:18px;box-shadow:var(--shadow-lg);object-fit:cover}
    .doc-row{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;padding:12px 16px;margin-bottom:8px;background:var(--cream);border:1px solid var(--line);border-radius:16px}
    .muted{color:var(--muted)}.empty{padding:28px;text-align:center;color:var(--muted);background:#fff;border:1px dashed rgba(90,19,36,.22);border-radius:20px}
    .filters{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:16px}
    .booking-card{background:#fff;border:1px solid var(--line);border-radius:22px;padding:20px;margin-bottom:14px;box-shadow:var(--shadow)}
    .today-card{border:2px solid #d92d20;animation:pulseRed 2s infinite}
    .badge{display:inline-block;padding:6px 12px;border-radius:999px;font-size:13px;font-weight:700}.badge-ok{background:#e7f8ee;color:#0f7a3a}.badge-due{background:#fff0ee;color:#b42318}
    .pay-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:16px;padding-top:14px;border-top:1px solid var(--line);font-size:13px;font-weight:600}
    .pay-row input{width:120px;min-height:44px;padding:8px 12px;font-size:16px;border-radius:12px;border:1px solid rgba(90,19,36,.18)}
    @media(hover:hover){.btn:hover:not(:disabled),.stat-card:hover{transform:translateY(-3px);filter:brightness(1.06)}}
    @media(max-width:600px){.stats{grid-template-columns:1fr 1fr;gap:10px}.stat-value{font-size:19px}.pay-row input{width:100%}}
    @media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
  `

  if (checking) return <div className="dark-screen"><style dangerouslySetInnerHTML={{ __html: styles }} /><div className="anim-float" style={{ fontSize: 48 }}>👗</div></div>
  if (!loggedIn) return (
    <div className="dark-screen"><style dangerouslySetInnerHTML={{ __html: styles }} />
      <div className={`login-card anim-pop ${shake ? "shake" : ""}`}>
        <div className="avatar"><span className="anim-float">👗</span></div>
        <h1 className="section-title">🔐 DADA <span style={{ color: "#B8912A" }}>FUNDI</span> ADMIN</h1>
        <p className="muted">Kwa Dada Fundi pekee ✨</p>
        <input className="field" type="email" autoComplete="email" value={email} maxLength={80} onChange={e => setEmail(e.target.value)} style={{ marginBottom: 10 }} />
        <input className="field" type="password" autoComplete="current-password" value={password} maxLength={72} onChange={e => setPassword(e.target.value)} onKeyDown={e => e.key === "Enter" && login()} placeholder="Password" style={{ marginBottom: 16 }} />
        <button className="btn btn-primary btn-block" disabled={loggingIn} onClick={login}>{loggingIn ? "Inaingia... ⏳" : "Ingia"}</button>
        {loginMsg && <p style={{ fontSize: 13, fontWeight: 700, marginTop: 14 }}>{loginMsg}</p>}
        <a href="/" style={{ fontSize: 13, color: "#5A1324", fontWeight: 600 }}>← Rudi Shop</a>
      </div>
    </div>
  )

  const totalRevenue = bookings.reduce((s, b) => s + (b.amount_paid || 0), 0)
  const totalOwed = bookings.reduce((s, b) => s + Math.max(0, (b.total_amount || 0) - (b.amount_paid || 0)), 0)
  const delay = i => `${Math.min(i, 8) * 0.06}s`
  const contentFields = [
    ["Hero SW", ["hero1_sw","hero2_sw","hero3_sw","heroSub_sw"]], ["Hero EN", ["hero1_en","hero2_en","hero3_en","heroSub_en"]],
    ["Atelier SW", ["atelierTitle_sw","atelierEm_sw","atelierSub_sw"]], ["Atelier EN", ["atelierTitle_en","atelierEm_en","atelierSub_en"]],
    ["Cards SW", [1,2,3,4,5].flatMap(i => [`card${i}Title_sw`, `card${i}Text_sw`])],
    ["Cards EN", [1,2,3,4,5].flatMap(i => [`card${i}Title_en`, `card${i}Text_en`])],
    ["Our Story SW", ["storyTitle_sw","story1_sw","story2_sw"]], ["Our Story EN", ["storyTitle_en","story1_en","story2_en"]]
  ]

  return (
    <div className="page"><style dangerouslySetInnerHTML={{ __html: styles }} />
      <header className="topbar"><div className="wrap">
        <h1 className="section-title"><span className="anim-float">👗</span> Dada Fundi Admin ✨</h1>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <button className="btn btn-light" onClick={changeLang}>{lang === "sw" ? "EN" : "SW"}</button>
          <a href="/" className="btn btn-light">{t.shop}</a>
          <button className="btn btn-danger" onClick={logout}>{t.logout}</button>
        </div>
      </div></header>
      <main className="wrap">
        <div className="stats">
          {[
            [t.bookings, bookings.length, "linear-gradient(145deg,#4a1a29,#240B14)", "#F3D58D", () => goTo("bookings", "All")],
            [t.received, totalRevenue.toLocaleString() + " TZS", "linear-gradient(145deg,#1fb457,#0f7a3a)", "#fff", () => goTo("bookings", "Paid")],
            [t.owed, totalOwed.toLocaleString() + " TZS", "linear-gradient(145deg,#f0524a,#b42318)", "#fff", () => goTo("bookings", "Unpaid")],
            [t.products, products.length, "linear-gradient(145deg,#fbe8ec,#efcbd4)", "#240B14", () => goTo("products")],
            [t.docs, documents.length, "linear-gradient(145deg,#7A1F36,#4a0f1e)", "#F3D58D", () => goTo("documents")]
          ].map(([label, value, bg, color, action], i) => (
            <button key={label} className="stat-card anim-fade" onClick={action} style={{ background: bg, color, animationDelay: delay(i) }}>
              <div className="stat-label">{label} →</div><div className="stat-value">{value}</div>
            </button>
          ))}
        </div>

        <section id="content-editor" className="panel anim-fade">
          <h2 className="section-title">{t.content}</h2>
          <label className="label">{t.heroImg}</label>
          <input className="field" type="file" accept="image/*" onChange={e => setHeroFile(e.target.files[0] || null)} />
          <img className="preview" src={heroFile ? URL.createObjectURL(heroFile) : content.hero_image} style={{ width: "100%", maxWidth: 420, height: 260 }} />
          {contentFields.map(([group, keys]) => (
            <div key={group}><h3 className="section-title">{group}</h3>
              <div className="form-grid">{keys.map(key => (
                <div key={key}><label className="label">{key}</label>
                  {key.includes("Sub") || key.includes("Text") || key.startsWith("story1") || key.startsWith("story2")
                    ? <textarea className="field" rows={3} value={content[key] || ""} onChange={e => setC(key, e.target.value)} />
                    : <input className="field" value={content[key] || ""} onChange={e => setC(key, e.target.value)} />}
                </div>))}
              </div>
            </div>
          ))}
          <button className="btn btn-primary btn-block" disabled={savingContent} onClick={saveContent} style={{ marginTop: 20 }}>{savingContent ? t.saving : t.saveContent}</button>
        </section>

        <section id="products" className="panel anim-fade">
          <h2 className="section-title">{t.addDress}</h2>
          <form onSubmit={addProduct} style={{ display: "grid", gap: 14 }}>
            <div className="form-grid">
              <div><label className="label">Jina *</label><input className="field" value={prodName} maxLength={60} onChange={e => setProdName(e.target.value)} /></div>
              <div><label className="label">🎉 Category *</label><select className="field" value={prodCat} onChange={e => setProdCat(e.target.value)}><option>Harusi</option><option>Send Off</option><option>Kitchen Party</option><option>Mitoko</option></select></div>
              <div><label className="label">⭐ Rating</label><select className="field" value={prodRating} onChange={e => setProdRating(e.target.value)}><option value="5">★★★★★ 5</option><option value="4">★★★★☆ 4</option><option value="3">★★★☆☆ 3</option></select></div>
              <div><label className="label">📸 Picha *</label><input className="field" type="file" accept="image/*" onChange={e => setProdFile(e.target.files[0] || null)} /></div>
            </div>
            {prodFile && <img className="preview" src={URL.createObjectURL(prodFile)} style={{ width: 140, height: 180 }} />}
            {prodError && <small className="badge badge-due">{prodError}</small>}
            <button className="btn btn-primary btn-block" disabled={uploading}>{uploading ? "Inapakia... ⏳" : `➕ ${prodCat}`}</button>
          </form>
          <h3 className="section-title">{t.existing} ({products.length})</h3>
          <input className="field" value={searchProduct} onChange={e => setSearchProduct(e.target.value)} placeholder={t.searchProduct} style={{ marginBottom: 14 }} />
          <div className="products">{filteredProducts.map((p, i) => (
            <div key={p.id} className="product-card anim-fade" style={{ animationDelay: delay(i) }}>
              <div className="product-img"><img src={p.img || p.image_url} loading="lazy" /></div>
              <div className="product-body"><b>{p.name}</b>
                <select value={p.event || p.cat || "Mitoko"} onChange={e => changeCategory(p, e.target.value)}><option>Harusi</option><option>Send Off</option><option>Kitchen Party</option><option>Mitoko</option></select>
                <button className="btn btn-danger btn-small" onClick={() => deleteProduct(p)}>🗑️ Futa</button>
              </div>
            </div>))}
          </div>
          {filteredProducts.length === 0 && <p className="empty">Hakuna gauni.</p>}
        </section>

        <section id="documents" className="panel anim-fade">
          <h2 className="section-title">{t.scan} 🔒</h2>
          <div className="form-grid">
            <div><label className="label">Aina</label><select className="field" value={scanType} onChange={e => setScanType(e.target.value)}><option>Vipimo</option><option>Risiti</option><option>Mkataba</option><option>Kitambulisho</option><option>Nyingine</option></select></div>
            <div><label className="label">📷 Picha</label><input className="field" type="file" accept="image/*" capture="environment" onChange={e => { setScanFile(e.target.files[0] || null); setScanText(""); setScanUrl("") }} /></div>
          </div>
          {scanFile && <img className="preview" src={URL.createObjectURL(scanFile)} style={{ width: "100%", maxWidth: 420 }} />}
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 16 }}>
            <button className="btn btn-primary" disabled={scanning} onClick={runOCR}>🔍 OCR</button>
            <button className="btn btn-green" disabled={scanning} onClick={saveScan}>💾 Save</button>
            {scanText && <button className="btn btn-light" onClick={() => navigator.clipboard.writeText(scanText)}>📋 Copy</button>}
          </div>
          {scanText && <textarea className="field" readOnly value={scanText} style={{ height: 160, marginTop: 14 }} />}
          {scanUrl && <p>✅ <a href={scanUrl} target="_blank">Fungua document</a></p>}
          <h3 className="section-title">{t.savedDocs} ({documents.length})</h3>
          {documents.length === 0 && <p className="empty">Bado hakuna document.</p>}
          {documents.map(d => (
            <div key={d.id || d.name} className="doc-row"><span style={{ fontSize: 13, fontWeight: 600, overflowWrap: "anywhere" }}>📄 {d.name}</span>
              <span style={{ display: "flex", gap: 8 }}><button className="btn btn-primary btn-small" onClick={() => openDocument(d.name)}>👁️</button><button className="btn btn-danger btn-small" onClick={() => deleteDocument(d.name)}>🗑️</button></span>
            </div>
          ))}
        </section>

        <div id="bookings">
          <h2 className="section-title" style={{ fontSize: 30 }}>{t.myBookings}</h2>
          <input className="field" value={searchBooking} onChange={e => setSearchBooking(e.target.value)} placeholder={t.searchBooking} style={{ marginBottom: 14, background: "#fff" }} />
          <div className="filters">
            {[["All",t.all],["Today",t.today],["Tomorrow",t.tomorrow],["Week",t.week],["Past",t.past],["Unpaid",t.unpaid],["Paid",t.paid]].map(([value,label]) => (
              <button key={value} className={`btn btn-light ${filter === value ? "active" : ""}`} onClick={() => setFilter(value)}>{label}</button>
            ))}
          </div>
          {filteredBookings.length === 0 && <p className="empty">{t.noBooking}</p>}
          {filteredBookings.map((b, i) => {
            const remaining = (b.total_amount || 0) - (b.amount_paid || 0)
            const isToday = b.fitting_date === todayStr
            return (
              <div key={b.id} className={`booking-card anim-fade ${isToday ? "today-card" : ""}`} style={{ animationDelay: delay(i) }}>
                {isToday && <div style={{ color: "#d92d20", fontWeight: 800 }}>{t.todayBadge}</div>}
                <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
                  <div style={{ lineHeight: 1.7 }}>
                    <b style={{ fontSize: 18 }}>{b.name}</b>{b.phone ? ` • 📞 ${b.phone}` : ""}{emailOf(b) ? <><br />✉️ {emailOf(b)}</> : ""}
                    <br /><span className="muted">{b.dress_type} • 📅 {t.appointment}: {b.fitting_date} {b.fitting_time} • 🎉 {t.event}: {b.event_date}</span>
                    {notesOf(b) && <><br />{notesOf(b)}</>}
                  </div>
                  <div style={{ textAlign: "right", marginLeft: "auto" }}>
                    <div className={`badge ${remaining <= 0 && b.total_amount > 0 ? "badge-ok" : "badge-due"}`}>{b.payment_status} • {t.remaining}: {Math.max(0,remaining).toLocaleString()} TZS</div>
                    <div className="muted" style={{ fontSize: 13 }}>{t.total}: {(b.total_amount || 0).toLocaleString()} • {t.paidLabel}: {(b.amount_paid || 0).toLocaleString()}</div>
                  </div>
                </div>
                <div className="pay-row">
                  <span>{t.total}:</span><input type="number" min="0" defaultValue={b.total_amount || 0} id={`t-${b.id}`} />
                  <span>{t.paidLabel}:</span><input type="number" min="0" defaultValue={b.amount_paid || 0} id={`p-${b.id}`} />
                  <button className="btn btn-primary" onClick={() => updatePayment(b.id, document.getElementById(`p-${b.id}`).value, document.getElementById(`t-${b.id}`).value)}>{t.savePay}</button>
                  {b.phone && <button className="btn btn-green" onClick={() => sendReminder(b)}>{t.reminder}</button>}
                  {emailOf(b) && <button className="btn btn-light" onClick={() => sendEmail(b)}>{t.emailBtn}</button>}
                  <button className="btn btn-danger" onClick={() => { if (confirm("Futa miadi ya " + b.name + "?")) supabase.from("bookings").delete().eq("id", b.id).then(load) }}>🗑️</button>
                </div>
              </div>
            )
          })}
        </div>
      </main>
    </div>
  )
}