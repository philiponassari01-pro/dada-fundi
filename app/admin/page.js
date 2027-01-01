"use client"
import { useEffect, useState, useRef, useMemo } from "react"
import { supabase } from "../../supabase"

const ADMIN_EMAIL = "philiponassari01@gmail.com"
const CATEGORIES = ["Harusi", "Send Off", "Kitchen Party", "Mitoko"]
const IMG_FIELDS = ["img", "img2", "img3", "img4", "img5", "img6", "img7"]
const MAX_LOGIN_ATTEMPTS = 5
const LOCKOUT_MS = 60_000
const SESSION_CHECK_TIMEOUT = 3000
const CONTENT_KEYS = [
  "hero1", "hero2", "hero3", "heroSub", "storyTitle", "story1", "story2",
  "how_title", "how_sub", "faqTitle", "priceNote", "shipsNote",
]

const T = {
  sw: {
    shop: "Ona Shop", logout: "Toka", bookings: "Miadi Yote", received: "Pesa Umepokea",
    owed: "Wateja Wanadaiwa", products: "Bidhaa Shop", docs: "Documents za Siri",
    addDress: "Ongeza Gauni Jipya", editDress: "Badilisha Gauni", existing: "Mavazi Yaliyopo",
    scan: "Scan Document", savedDocs: "Documents Zilizosave-iwa", myBookings: "Miadi Yangu",
    searchBooking: "Tafuta jina, simu au email...", searchProduct: "Tafuta gauni...",
    all: "Zote", today: "Leo", tomorrow: "Kesho", week: "Wiki Hii", past: "Zilizopita",
    unpaid: "Hajalipa Kamili", paid: "Amelipa Kamili", noBooking: "Hakuna miadi hapa.",
    todayBadge: "MIADI LEO", appointment: "Miadi", event: "Shughuli", remaining: "Inabaki",
    total: "Jumla", paidLabel: "Amelipa", savePay: "Save Malipo", reminder: "Tuma Kumbusho",
    emailBtn: "Tuma Email", hero: "Picha za Mwanzoni", siteContent: "Site Content",
    settings: "Mipangilio", status: "Hali", pending: "Inasubiri", confirmed: "Imethibitishwa",
    completed: "Imekamilika", cancelled: "Imefutwa", exportCSV: "CSV", backup: "Backup JSON",
    contentHint: "Badilisha maneno yanayoonekana kwenye site. Bonyeza nje ya box kusave.",
    statusLabel: "Hali ya Miadi", saving: "Inasave...", saved: "Imesave-iwa",
    country: "Nchi", currency: "Currency", priceUsd: "Price USD (admin only)",
    priceTzs: "Price From (TZS)", exchangeRate: "Exchange Rate (TZS → USD)",
  },
  en: {
    shop: "View Shop", logout: "Logout", bookings: "All Appointments", received: "Money Received",
    owed: "Customers Owe", products: "Shop Products", docs: "Private Documents",
    addDress: "Add New Dress", editDress: "Edit Dress", existing: "Existing Dresses",
    scan: "Scan Document", savedDocs: "Saved Documents", myBookings: "My Appointments",
    searchBooking: "Search name, phone or email...", searchProduct: "Search dress...",
    all: "All", today: "Today", tomorrow: "Tomorrow", week: "This Week", past: "Past",
    unpaid: "Not Fully Paid", paid: "Fully Paid", noBooking: "No appointments here.",
    todayBadge: "APPOINTMENT TODAY", appointment: "Appointment", event: "Event",
    remaining: "Remaining", total: "Total", paidLabel: "Paid", savePay: "Save Payment",
    reminder: "Send Reminder", emailBtn: "Send Email", hero: "Opening Pictures",
    siteContent: "Site Content", settings: "Settings", status: "Status",
    pending: "Pending", confirmed: "Confirmed", completed: "Completed", cancelled: "Cancelled",
    exportCSV: "CSV", backup: "Backup JSON",
    contentHint: "Edit the words shown on the site. Click outside the box to save.",
    statusLabel: "Appointment Status", saving: "Saving...", saved: "Saved",
    country: "Country", currency: "Currency", priceUsd: "Price USD (admin only)",
    priceTzs: "Price From (TZS)", exchangeRate: "Exchange Rate (TZS → USD)",
  },
}

function Arrow({ open }) {
  return <span className={`arrow ${open ? "open" : ""}`}>⌃</span>
}

const pad = n => String(n).padStart(2, "0")
const localDate = offset => {
  const d = new Date(); d.setDate(d.getDate() + offset)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}
const normPhone = s => (s || "").replace(/[^0-9]/g, "").slice(-9)
const emailOf = b => (b.notes || "").match(/Email:\s*([^\s|]+)/i)?.[1] || ""
const countryOf = b => (b.notes || "").match(/Country:\s*([A-Z]{2,5})/i)?.[1] || ""
const currencyOf = b => (b.notes || "").match(/Currency:\s*([A-Z]{3})/i)?.[1] || "TZS"
const notesOf = b => (b.notes || "").replace(/Email:\s*[^\s|]+\s*\|?\s*/i, "").replace(/Country:\s*[A-Z]{2,5}\s*\|?\s*/i, "").replace(/Currency:\s*[A-Z]{3}\s*\|?\s*/i, "").trim()
const storagePathFromUrl = (u, bucket) => {
  if (!u) return null
  const m = u.match(new RegExp(`/${bucket}/(.+)$`))
  return m ? decodeURIComponent(m[1].split("?")[0]) : null
}

export default function Admin() {
  const [lang, setLang] = useState("sw"); const t = T[lang]
  const [email, setEmail] = useState(ADMIN_EMAIL); const [password, setPassword] = useState("")
  const [loggedIn, setLoggedIn] = useState(false); const [checking, setChecking] = useState(true)
  const [loggingIn, setLoggingIn] = useState(false); const [loginMsg, setLoginMsg] = useState("")
  const [loginAttempts, setLoginAttempts] = useState(0)
  const [lockoutUntil, setLockoutUntil] = useState(0)
  const [bookings, setBookings] = useState([]); const [products, setProducts] = useState([])
  const [documents, setDocuments] = useState([]); const [heroSlides, setHeroSlides] = useState([])
  const [siteContent, setSiteContent] = useState({})
  const [contentSaving, setContentSaving] = useState(false)
  const [heroUploading, setHeroUploading] = useState(false); const [heroError, setHeroError] = useState("")
  const [filter, setFilter] = useState("All"); const [shake, setShake] = useState(false)
  const [searchBooking, setSearchBooking] = useState(""); const [searchProduct, setSearchProduct] = useState("")
  const [prodName, setProdName] = useState(""); const [prodCat, setProdCat] = useState("Harusi")
  const [prodRating, setProdRating] = useState(5); const [prodDesc, setProdDesc] = useState("")
  const [prodPriceFrom, setProdPriceFrom] = useState("")
  const [prodPriceUsd, setProdPriceUsd] = useState("")
  const [editingId, setEditingId] = useState(null); const [media, setMedia] = useState([])
  const [uploading, setUploading] = useState(false); const [prodError, setProdError] = useState("")
  const [scanFile, setScanFile] = useState(null); const [scanText, setScanText] = useState("")
  const [scanning, setScanning] = useState(false); const [scanType, setScanType] = useState("Vipimo")
  const [scanUrl, setScanUrl] = useState("")
  const [open, setOpen] = useState({ addDress: true })
  const [payEdits, setPayEdits] = useState({})
  const [liveConnected, setLiveConnected] = useState(false)
  const channelRef = useRef(null)
  const lockoutTimer = useRef(null)

  const toggle = key => setOpen(o => ({ ...o, [key]: !o[key] }))

  /* ---------- load ---------- */
  const load = async () => {
    const [{ data: b }, { data: p }, { data: h }, { data: sc }, { data: d }] = await Promise.all([
      supabase.from("bookings").select("*").order("fitting_date", { ascending: true }),
      supabase.from("products").select("*").order("id", { ascending: true }),
      supabase.from("hero_slides").select("*").order("sort_order", { ascending: true }).order("id", { ascending: true }),
      supabase.from("site_content").select("content").eq("id", 1).single(),
      supabase.storage.from("documents").list("", { limit: 100, sortBy: { column: "created_at", order: "desc" } }),
    ])
    setBookings(b || [])
    setProducts(p || [])
    setHeroSlides(h || [])
    setSiteContent(sc?.content || {})
    setDocuments((d || []).filter(f => f.name !== ".emptyFolderPlaceholder"))
  }

  /* ---------- auth check with timeout ---------- */
  useEffect(() => {
    try { setLang(localStorage.getItem("dada-admin-lang") || "sw") } catch {}
    let done = false
    const finish = session => {
      if (done) return; done = true
      if (session?.user?.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase()) setLoggedIn(true)
      setChecking(false)
    }
    supabase.auth.getSession()
      .then(({ data }) => finish(data.session))
      .catch(() => finish(null))
    const timer = setTimeout(() => finish(null), SESSION_CHECK_TIMEOUT)
    return () => clearTimeout(timer)
  }, [])

  useEffect(() => { if (loggedIn) load() }, [loggedIn])

  /* ---------- realtime bookings ---------- */
  useEffect(() => {
    if (!loggedIn) return
    try {
      const ch = supabase.channel("bookings-live")
        .on("postgres_changes", { event: "*", schema: "public", table: "bookings" }, () => load())
        .subscribe(status => setLiveConnected(status === "SUBSCRIBED"))
      channelRef.current = ch
      return () => {
        setLiveConnected(false)
        if (channelRef.current) supabase.removeChannel(channelRef.current)
      }
    } catch { /* realtime disabled in project */ }
  }, [loggedIn])

  /* ---------- auth state listener ---------- */
  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) { setLoggedIn(false); setBookings([]); setDocuments([]); setProducts([]); setHeroSlides([]) }
      else if (session.user?.email?.toLowerCase() !== ADMIN_EMAIL.toLowerCase()) {
        supabase.auth.signOut()
      }
    })
    return () => sub.subscription.unsubscribe()
  }, [])

  const changeLang = () => {
    const next = lang === "sw" ? "en" : "sw"
    setLang(next)
    try { localStorage.setItem("dada-admin-lang", next) } catch {}
  }
  const goTo = (id, f) => {
    if (f) setFilter(f)
    if (id === "products") setOpen(o => ({ ...o, addDress: true }))
    if (id === "documents") setOpen(o => ({ ...o, documents: true }))
    if (id === "hero") setOpen(o => ({ ...o, hero: true }))
    if (id === "content") setOpen(o => ({ ...o, content: true }))
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" })
  }

  const todayStr = localDate(0), tomorrowStr = localDate(1), weekEndStr = localDate(7)

  const filteredBookings = useMemo(() => {
    const q = searchBooking.trim().toLowerCase()
    const qPhone = normPhone(searchBooking)
    return bookings.filter(b => {
      const matchSearch = !q ||
        [b.name, emailOf(b), b.dress_type].some(v => (v || "").toLowerCase().includes(q)) ||
        (qPhone && normPhone(b.phone).includes(qPhone))
      if (!matchSearch) return false
      if (filter === "Today") return b.fitting_date === todayStr && b.status !== "cancelled"
      if (filter === "Tomorrow") return b.fitting_date === tomorrowStr && b.status !== "cancelled"
      if (filter === "Week") return b.fitting_date >= todayStr && b.fitting_date <= weekEndStr && b.status !== "cancelled"
      if (filter === "Past") return b.fitting_date < todayStr
      if (filter === "Unpaid") return (b.total_amount || 0) - (b.amount_paid || 0) > 0 && b.status !== "cancelled"
      if (filter === "Paid") return (b.total_amount || 0) > 0 && (b.total_amount || 0) - (b.amount_paid || 0) <= 0
      return true
    })
  }, [bookings, searchBooking, filter, todayStr, tomorrowStr, weekEndStr])

  /* ---------- login with rate limit ---------- */
  const login = async () => {
    const now = Date.now()
    if (lockoutUntil > now) {
      const sec = Math.ceil((lockoutUntil - now) / 1000)
      setLoginMsg(`Subiri ${sec}s kujaribu tena`)
      return
    }
    if (!email.trim() || !password) { setLoginMsg("Weka email na password"); return }
    setLoggingIn(true); setLoginMsg("Inajaribu kuingia Supabase...")
    try {
      const result = await Promise.race([
        supabase.auth.signInWithPassword({ email: email.trim().toLowerCase(), password }),
        new Promise((_, reject) => setTimeout(() => reject(new Error("Timeout 8s, angalia internet")), 8000)),
      ])
      const { data, error } = result
      if (error) {
        const attempts = loginAttempts + 1
        setLoginAttempts(attempts)
        setShake(true); setTimeout(() => setShake(false), 500)
        if (attempts >= MAX_LOGIN_ATTEMPTS) {
          const until = Date.now() + LOCKOUT_MS
          setLockoutUntil(until)
          setLoginMsg(`Umefanya jaribio ${attempts} mara. Subiri ${LOCKOUT_MS / 1000}s`)
          clearTimeout(lockoutTimer.current)
          lockoutTimer.current = setTimeout(() => setLockoutUntil(0), LOCKOUT_MS)
        } else {
          setLoginMsg(`${error.message} (jaribio ${attempts}/${MAX_LOGIN_ATTEMPTS})`)
        }
        setLoggingIn(false); return
      }
      if (data.user?.email?.toLowerCase() !== ADMIN_EMAIL.toLowerCase()) {
        await supabase.auth.signOut()
        setLoginMsg("Email si admin")
        setLoggingIn(false); return
      }
      setLoginMsg("Umeingia")
      setPassword(""); setLoginAttempts(0); setLoggingIn(false); setLoggedIn(true)
    } catch (e) {
      setLoginMsg(e.message); setLoggingIn(false)
    }
  }
  const logout = async () => {
    await supabase.auth.signOut()
    setLoggedIn(false); setBookings([]); setDocuments([]); setProducts([]); setHeroSlides([])
  }

  /* ---------- storage helpers ---------- */
  const uploadFile = async (file, field) => {
    const ext = (file.name.split(".").pop() || "jpg").toLowerCase()
    const path = `${Date.now()}-${field}-${Math.random().toString(36).slice(2, 8)}.${ext}`
    const { error } = await supabase.storage.from("products").upload(path, file)
    if (error) throw error
    return supabase.storage.from("products").getPublicUrl(path).data.publicUrl
  }
  const deleteStorageFiles = async (bucket, urls) => {
    const paths = urls.map(u => storagePathFromUrl(u, bucket)).filter(Boolean)
    if (paths.length) await supabase.storage.from(bucket).remove(paths)
  }

  /* ---------- hero slides ---------- */
  const addHeroMedia = async e => {
    const files = Array.from(e.target.files || [])
    e.target.value = ""
    if (!files.length) return
    setHeroError(""); setHeroUploading(true)
    try {
      let order = heroSlides.length
      for (const file of files) {
        const isVideo = file.type.startsWith("video/")
        const isImage = file.type.startsWith("image/")
        if (!isVideo && !isImage) throw new Error("Chagua picha au video tu")
        if (isImage && file.size > 5 * 1024 * 1024) throw new Error("Picha moja imezidi 5MB")
        if (isVideo && file.size > 50 * 1024 * 1024) throw new Error("Video max 50MB. Tumia video fupi.")
        const url = await uploadFile(file, "hero")
        const { error } = await supabase.from("hero_slides").insert([{
          media_url: url, media_type: isVideo ? "video" : "img", sort_order: order++,
        }])
        if (error) throw error
      }
      load()
    } catch (err) {
      setHeroError(err.message + " (Umerun SQL ya hero_slides?)")
    }
    setHeroUploading(false)
  }
  const deleteHeroSlide = async s => {
    if (!confirm("Futa picha hii ya mwanzoni?")) return
    const { error } = await supabase.from("hero_slides").delete().eq("id", s.id)
    if (error) { alert(error.message); return }
    await deleteStorageFiles("products", [s.media_url])
    load()
  }
  const moveHeroSlide = async (index, direction) => {
    const other = index + direction
    if (other < 0 || other >= heroSlides.length) return
    const a = heroSlides[index], b = heroSlides[other]
    await Promise.all([
      supabase.from("hero_slides").update({ sort_order: other }).eq("id", a.id),
      supabase.from("hero_slides").update({ sort_order: index }).eq("id", b.id),
    ])
    load()
  }

  /* ---------- products ---------- */
  const addMedia = e => {
    const files = Array.from(e.target.files || [])
    e.target.value = ""
    if (!files.length) return
    setProdError("")
    setMedia(current => {
      const next = [...current]
      for (const file of files) {
        const isVideo = file.type.startsWith("video/")
        const isImage = file.type.startsWith("image/")
        if (!isVideo && !isImage) { setProdError("Chagua picha au video tu"); continue }
        if (isVideo && next.some(m => m.type === "video")) { setProdError("Video ni moja tu."); continue }
        if (isImage && next.filter(m => m.type === "img").length >= 7) { setProdError("Picha ni 7 tu"); continue }
        if (isImage && file.size > 5 * 1024 * 1024) { setProdError("Picha moja imezidi 5MB"); continue }
        if (isVideo && file.size > 50 * 1024 * 1024) { setProdError("Video max 50MB"); continue }
        next.push({ type: isVideo ? "video" : "img", file, src: URL.createObjectURL(file) })
      }
      return next
    })
  }
  const removeMedia = index => setMedia(m => m.filter((_, i) => i !== index))

  const resetProductForm = () => {
    setEditingId(null); setProdName(""); setProdCat("Harusi"); setProdRating(5)
    setProdDesc(""); setProdPriceFrom(""); setProdPriceUsd(""); setProdError(""); setMedia([])
  }
  const saveProduct = async e => {
    e.preventDefault(); setProdError("")
    const cleanName = prodName.trim().replace(/\s+/g, " ")
    if (cleanName.length < 3 || cleanName.length > 60) { setProdError("Jina: herufi 3 hadi 60"); return }
    if (!media.length) { setProdError("Ongeza angalau picha moja au video"); return }
    setUploading(true)
    try {
      const payload = {
        name: cleanName, cat: prodCat, event: prodCat,
        rating: Number(prodRating), video_url: null,
      }
      if (prodDesc.trim()) payload.description = prodDesc.trim().slice(0, 500)
      if (prodPriceFrom) payload.price_from = Math.max(0, Number(prodPriceFrom) || 0)
      if (prodPriceUsd) payload.price_usd = Math.max(0, Number(prodPriceUsd) || 0)
      IMG_FIELDS.forEach(f => payload[f] = null)
      let imgIndex = 0
      for (const item of media) {
        if (item.type === "video") {
          payload.video_url = item.file ? await uploadFile(item.file, "video_url") : item.src
        } else if (imgIndex < 7) {
          const field = IMG_FIELDS[imgIndex++]
          payload[field] = item.file ? await uploadFile(item.file, field) : item.src
        }
      }
      const { error } = editingId
        ? await supabase.from("products").update(payload).eq("id", editingId)
        : await supabase.from("products").insert([payload])
      if (error) throw error
      alert(editingId ? `${cleanName} imebadilishwa` : `${cleanName} imeongezwa kwenye ${prodCat}`)
      resetProductForm()
      setOpen(o => ({ ...o, [`cat-${prodCat}`]: true }))
      load()
    } catch (err) {
      setProdError(err.message + " (Umerun SQL ya description/price_from/price_usd?)")
    }
    setUploading(false)
  }
  const editProduct = p => {
    setEditingId(p.id); setProdName(p.name || ""); setProdCat(p.event || p.cat || "Harusi")
    setProdRating(p.rating || 5); setProdDesc(p.description || ""); setProdPriceFrom(p.price_from || ""); setProdPriceUsd(p.price_usd || "")
    const items = []
    if (p.video_url) items.push({ type: "video", src: p.video_url })
    IMG_FIELDS.forEach(f => { if (p[f]) items.push({ type: "img", src: p[f] }) })
    if (!items.length && p.image_url) items.push({ type: "img", src: p.image_url })
    setMedia(items)
    setOpen(o => ({ ...o, addDress: true }))
    goTo("products")
  }
  const deleteProduct = async p => {
    if (!confirm(`Futa ${p.name}?`)) return
    const urls = IMG_FIELDS.map(f => p[f]).concat([p.video_url]).filter(Boolean)
    const { error } = await supabase.from("products").delete().eq("id", p.id)
    if (error) { alert(error.message); return }
    await deleteStorageFiles("products", urls)
    load()
  }
  const changeCategory = async (p, newCat) => {
    const { error } = await supabase.from("products").update({ cat: newCat, event: newCat }).eq("id", p.id)
    if (error) alert(error.message); else load()
  }

  /* ---------- site content ---------- */
  const updateContent = async patch => {
    const merged = { ...siteContent, ...patch }
    setSiteContent(merged); setContentSaving(true)
    const { error } = await supabase.from("site_content").update({ content: merged }).eq("id", 1)
    setContentSaving(false)
    if (error) alert(error.message)
  }

  /* ---------- documents ---------- */
  const runOCR = async () => {
    if (!scanFile) { alert("Chagua document kwanza"); return }
    setScanning(true); setScanText("Inasoma...")
    try {
      if (!window.Tesseract) await new Promise((resolve, reject) => {
        const s = document.createElement("script")
        s.src = "https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js"
        s.onload = resolve; s.onerror = reject; document.body.appendChild(s)
      })
      const { data } = await window.Tesseract.recognize(scanFile, "eng")
      setScanText(data.text.trim() || "Hakuna maandishi yaliyosomeka.")
    } catch { setScanText("OCR imeshindikana.") }
    setScanning(false)
  }
  const saveScan = async () => {
    if (!scanFile || !scanFile.type.startsWith("image/") || scanFile.size > 10 * 1024 * 1024) {
      alert("Document: picha, max 10MB"); return
    }
    setScanning(true)
    const path = `${scanType}-${Date.now()}.${(scanFile.name.split(".").pop() || "jpg").toLowerCase()}`
    const { error } = await supabase.storage.from("documents").upload(path, scanFile)
    if (error) { setScanning(false); alert(error.message); return }
    const { data, error: signErr } = await supabase.storage.from("documents").createSignedUrl(path, 3600)
    setScanning(false)
    if (signErr) { alert(signErr.message); return }
    setScanUrl(data.signedUrl); load(); alert("Imesave-iwa kwa siri")
  }
  const openDocument = async name => {
    const { data, error } = await supabase.storage.from("documents").createSignedUrl(name, 3600)
    if (error) alert(error.message); else window.open(data.signedUrl, "_blank")
  }
  const deleteDocument = async name => {
    if (!confirm(`Futa ${name}?`)) return
    const { error } = await supabase.storage.from("documents").remove([name])
    if (error) alert(error.message); else load()
  }

  /* ---------- payments ---------- */
  const updatePayment = async (id, amount_paid, total_amount, status) => {
    amount_paid = Math.max(0, Number(amount_paid) || 0)
    total_amount = Math.max(0, Number(total_amount) || 0)
    const remaining = total_amount - amount_paid
    const payment_status = remaining <= 0 && total_amount > 0 ? "Amelipa Kamili"
      : amount_paid > 0 ? "Amelipa Nusu" : "Hajailipa"
    const patch = { amount_paid, total_amount, payment_status }
    if (status) patch.status = status
    const { error } = await supabase.from("bookings").update(patch).eq("id", id)
    if (error) alert(error.message)
    setPayEdits(e => { const n = { ...e }; delete n[id]; return n })
    load()
  }
  const deleteBooking = async b => {
    if (!confirm("Futa miadi ya " + b.name + "?")) return
    const { error } = await supabase.from("bookings").delete().eq("id", b.id)
    if (error) alert(error.message); else load()
  }

  /* ---------- reminders ---------- */
  const reminderText = b => {
    const country = countryOf(b)
    const currency = currencyOf(b)
    const isIntl = country && country !== "TZ"
    const greeting = isIntl ? `Hello ${b.name}` : `Habari ${b.name}`
    const closing = isIntl ? "We will contact you on WhatsApp." : "Karibu!"
    const countryLine = country ? `Country: ${country}\n` : ""
    const totalLine = `Jumla: ${(b.total_amount || 0).toLocaleString()} ${currency}`
    const paidLine = `Amelipa: ${(b.amount_paid || 0).toLocaleString()} ${currency}`
    const remainLine = `Inabaki: ${Math.max(0, (b.total_amount || 0) - (b.amount_paid || 0)).toLocaleString()} ${currency}`
    return `${greeting}\nKumbusho kutoka Dada Fundi\n\nMiadi yako: ${b.fitting_date} Saa ${b.fitting_time || "10:00"}\nShughuli: ${b.event_date}\nAina: ${b.dress_type}\n${countryLine}\n${totalLine}\n${paidLine}\n${remainLine}\n\n${closing}`
  }
  const sendReminder = b => window.open(`https://wa.me/${(b.phone || "").replace(/[^0-9]/g, "")}?text=${encodeURIComponent(reminderText(b))}`, "_blank")
  const sendEmail = b => window.open(`mailto:${emailOf(b)}?subject=${encodeURIComponent("Miadi - Dada Fundi")}&body=${encodeURIComponent(reminderText(b))}`, "_blank")

  /* ---------- export / backup ---------- */
  const exportCSV = () => {
    const rows = [["name", "phone", "email", "country", "currency", "dress_type", "fitting_date", "fitting_time", "event_date", "total", "paid", "remaining", "payment_status", "status"]]
    filteredBookings.forEach(b => rows.push([
      b.name, b.phone, emailOf(b), countryOf(b), currencyOf(b), b.dress_type,
      b.fitting_date, b.fitting_time, b.event_date,
      b.total_amount || 0, b.amount_paid || 0,
      Math.max(0, (b.total_amount || 0) - (b.amount_paid || 0)),
      b.payment_status, b.status || "pending",
    ]))
    const csv = rows.map(r => r.map(v => `"${(v ?? "").toString().replace(/"/g, '""')}"`).join(",")).join("\n")
    const a = document.createElement("a")
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }))
    a.download = `bookings-${todayStr}.csv`; a.click(); URL.revokeObjectURL(a.href)
  }
  const backupJSON = () => {
    const data = { exported_at: new Date().toISOString(), products, bookings, hero_slides: heroSlides, site_content: siteContent }
    const a = document.createElement("a")
    a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }))
    a.download = `dada-fundi-backup-${todayStr}.json`; a.click(); URL.revokeObjectURL(a.href)
  }

  /* ---------- styles ---------- */
  const styles = `
    @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,600;0,700;1,500&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
    :root{--wine:#5A1324;--wine2:#7A1F36;--ink:#240B14;--gold:#D4AF37;--gold-soft:#F3D58D;--cream:#FAF6F2;--muted:#7d6a70;--line:rgba(90,19,36,.1);--shadow:0 1px 2px rgba(36,11,20,.05),0 12px 32px -12px rgba(36,11,20,.14);--shadow-lg:0 2px 4px rgba(36,11,20,.06),0 24px 48px -16px rgba(36,11,20,.28);--ease:cubic-bezier(.2,.8,.2,1)}
    *{box-sizing:border-box} html{scroll-behavior:smooth} body{margin:0;font-family:'Plus Jakarta Sans',Arial,sans-serif;color:var(--ink);overflow-x:hidden}
    @keyframes fadeUp{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:none}}
    @keyframes floaty{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
    @keyframes shake{0%,100%{transform:translateX(0)}20%{transform:translateX(-10px)}40%{transform:translateX(10px)}60%{transform:translateX(-6px)}80%{transform:translateX(6px)}}
    @keyframes popIn{from{opacity:0;transform:scale(.94)}to{opacity:1;transform:scale(1)}}
    @keyframes pulseRed{0%,100%{box-shadow:0 0 0 0 rgba(217,45,32,.3)}50%{box-shadow:0 0 0 8px rgba(217,45,32,0)}}
    .anim-fade{animation:fadeUp .6s var(--ease) backwards}.anim-pop{animation:popIn .45s var(--ease) backwards}
    .anim-float{display:inline-block;animation:floaty 3.5s ease-in-out infinite}
    .shake{animation:shake .5s ease}.section-title{font-family:'Cormorant Garamond',Georgia,serif;line-height:1.15}
    .eyebrow{font-size:10px;letter-spacing:.22em;text-transform:uppercase;color:#9B8055;font-weight:800}
    .page{min-height:100vh;padding:0 16px 56px;background:radial-gradient(900px 420px at 100% 0,rgba(212,175,55,.14),transparent 70%),var(--cream);overflow-x:clip}
    .wrap{max-width:1100px;margin:0 auto} section[id],div[id]{scroll-margin-top:92px}
    .dark-screen{min-height:100dvh;display:flex;align-items:center;justify-content:center;padding:20px;background:linear-gradient(160deg,#6E1D31,#240B14 75%)}
    .topbar{position:sticky;top:0;z-index:20;margin:0 -16px;padding:12px 16px;background:rgba(250,246,242,.88);backdrop-filter:blur(16px);border-bottom:1px solid var(--line)}
    .topbar .wrap{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px}.topbar h1{margin:0;font-size:clamp(22px,4vw,32px)}
    .live-dot{display:inline-block;width:8px;height:8px;border-radius:50%;background:#22c55e;margin-right:6px;animation:pulseRed 1.6s infinite}
    .login-card{width:390px;max-width:100%;text-align:center;padding:36px 28px;border-radius:28px;background:#fff;border:1px solid rgba(212,175,55,.55);box-shadow:0 40px 80px -20px rgba(0,0,0,.55)}
    .avatar{width:84px;height:84px;margin:0 auto 12px;display:grid;place-items:center;font-family:'Cormorant Garamond',serif;font-size:34px;font-weight:700;color:var(--wine);border-radius:50%;background:linear-gradient(145deg,#fff8e6,#f6e2e7)}
    .label{display:block;margin-bottom:7px;font-size:13px;font-weight:700;color:var(--wine)}
    .field{width:100%;min-height:46px;padding:11px 14px;font-family:inherit;font-size:16px;background:#fff;border:1px solid rgba(90,19,36,.18);border-radius:14px}
    input,select,textarea{font-family:inherit} input:focus,select:focus,textarea:focus{outline:none;border-color:var(--wine)!important;box-shadow:0 0 0 4px rgba(212,175,55,.3)}
    .btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:44px;padding:10px 20px;font-family:inherit;font-size:14px;font-weight:700;text-decoration:none;border:1px solid transparent;border-radius:999px;cursor:pointer;transition:.2s}
    .btn:active{transform:scale(.96)}.btn:disabled{opacity:.6;cursor:not-allowed}
    .btn-primary{background:linear-gradient(180deg,var(--wine2),#3d0d1b);color:var(--gold-soft)}
    .btn-green{background:linear-gradient(180deg,#22c55e,#15994a);color:#fff}
    .btn-light{background:#fff;color:var(--ink);border-color:var(--line)}.btn-light.active{background:var(--ink);color:var(--gold-soft)}
    .btn-danger{background:#fff1f0;color:#c4261a;border-color:#ffd4d0}.btn-block{width:100%;min-height:52px;border-radius:16px}.btn-small{min-height:36px;padding:6px 14px;font-size:13px}
    .stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:14px;margin:22px 0 26px}
    .stat-card{position:relative;overflow:hidden;padding:20px;border:0;text-align:left;font-family:inherit;border-radius:22px;box-shadow:var(--shadow);cursor:pointer;transition:.3s}
    .stat-label{font-size:13px;font-weight:600}.stat-value{margin:8px 0 0;font-size:24px;font-weight:800;overflow-wrap:anywhere}
    .panel{background:#fff;border:1px solid rgba(212,175,55,.3);border-radius:26px;padding:clamp(18px,3vw,28px);margin-bottom:26px;box-shadow:var(--shadow)}
    .panel h2{margin:0;font-size:28px}.panel h3{margin:30px 0 14px;font-size:23px;padding-top:22px;border-top:1px solid var(--line)}
    .collapse-head{width:100%;display:flex;align-items:center;justify-content:space-between;gap:14px;border:0;background:transparent;padding:4px 0;cursor:pointer;font-family:inherit;text-align:left;color:inherit}
    .arrow{flex-shrink:0;width:38px;height:38px;border-radius:50%;display:grid;place-items:center;background:linear-gradient(145deg,#fff8e6,#f6e2e7);color:var(--wine);font-size:20px;font-weight:800;transform:rotate(180deg);transition:transform .35s var(--ease)}
    .arrow.open{transform:rotate(0deg)}
    .collapse-body{animation:fadeUp .45s var(--ease) both}
    .form-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px}
    .media-box{border:1.5px dashed rgba(90,19,36,.3);border-radius:20px;padding:18px;background:var(--cream);text-align:center}
    .media-thumbs{display:flex;gap:10px;flex-wrap:wrap;margin-top:14px}
    .media-thumb{position:relative;width:84px;height:104px;border-radius:14px;overflow:hidden;background:#eee}
    .media-thumb img,.media-thumb video{width:100%;height:100%;object-fit:cover;display:block}
    .media-thumb button{position:absolute;top:5px;right:5px;width:26px;height:26px;border:0;border-radius:50%;background:rgba(36,11,20,.75);color:#fff;cursor:pointer;font-size:15px;line-height:1}
    .media-thumb span{position:absolute;left:5px;bottom:5px;background:rgba(36,11,20,.7);color:#F3D58D;font-size:9px;font-weight:800;letter-spacing:.08em;padding:3px 7px;border-radius:999px}
    .hero-row{display:flex;gap:14px;overflow-x:auto;padding:4px 2px 16px;scroll-snap-type:x mandatory;scrollbar-width:none}
    .hero-row::-webkit-scrollbar{display:none}
    .hero-card{flex:0 0 170px;scroll-snap-align:start}
    .hero-media{position:relative;aspect-ratio:4/5;border-radius:18px;overflow:hidden;background:#f4ecee}
    .hero-media img,.hero-media video{width:100%;height:100%;object-fit:cover;display:block}
    .hero-actions{display:flex;gap:6px;margin-top:8px}
    .hero-actions button{flex:1;min-height:36px;border:1px solid var(--line);background:#fff;border-radius:999px;cursor:pointer;font-family:inherit;font-weight:700}
    .hero-actions button.danger{color:#c4261a;background:#fff1f0;border-color:#ffd4d0}
    .category-block{border-top:1px solid var(--line);padding:8px 0}
    .category-head{width:100%;display:flex;align-items:center;justify-content:space-between;gap:14px;border:0;background:transparent;padding:14px 2px;cursor:pointer;font-family:inherit;text-align:left}
    .category-head h3{font-family:'Cormorant Garamond',serif;font-size:2rem;margin:0;padding:0;border:0}
    .category-head small{color:var(--muted);font-size:12px;text-transform:uppercase;letter-spacing:.08em}
    .category-row{display:flex;gap:14px;overflow-x:auto;padding:2px 2px 18px;scroll-snap-type:x mandatory;scrollbar-width:none}
    .category-row::-webkit-scrollbar{display:none}
    .product-card{flex:0 0 190px;scroll-snap-align:start;overflow:hidden;text-align:center;background:#fff;border:1px solid var(--line);border-radius:20px;box-shadow:var(--shadow)}
    .product-media{position:relative;aspect-ratio:3/4;background:#f4ecee}
    .product-media img,.product-media video{width:100%;height:100%;object-fit:cover;display:block}
    .video-badge{position:absolute;top:9px;left:9px;background:rgba(36,11,20,.72);color:#F3D58D;font-size:9px;font-weight:800;letter-spacing:.1em;padding:4px 8px;border-radius:999px}
    .product-body{display:flex;flex-direction:column;gap:8px;padding:12px;font-size:13px}
    .product-body select{min-height:36px;padding:6px 10px;border-radius:999px;border:1px solid var(--line);background:var(--cream)}
    .preview{margin-top:16px;border-radius:18px;box-shadow:var(--shadow-lg);object-fit:cover}
    .doc-row{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;padding:12px 16px;margin-bottom:8px;background:var(--cream);border:1px solid var(--line);border-radius:16px}
    .muted{color:var(--muted)}.empty{padding:28px;text-align:center;color:var(--muted);background:#fff;border:1px dashed rgba(90,19,36,.22);border-radius:20px}
    .filters{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:16px}
    .booking-card{background:#fff;border:1px solid var(--line);border-radius:22px;margin-bottom:12px;box-shadow:var(--shadow);overflow:hidden}
    .booking-head{width:100%;display:flex;align-items:center;justify-content:space-between;gap:14px;border:0;background:transparent;padding:16px 18px;cursor:pointer;font-family:inherit;text-align:left}
    .booking-head b{font-size:17px}
    .booking-head small{display:block;color:var(--muted);margin-top:2px}
    .booking-body{padding:0 18px 18px;animation:fadeUp .45s var(--ease) both}
    .today-card{border:2px solid #d92d20;animation:pulseRed 2s infinite}
    .badge{display:inline-block;padding:6px 12px;border-radius:999px;font-size:13px;font-weight:700}.badge-ok{background:#e7f8ee;color:#0f7a3a}.badge-due{background:#fff0ee;color:#b42318}.badge-cancel{background:#f2f2f2;color:#555}
    .pay-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:16px;padding-top:14px;border-top:1px solid var(--line);font-size:13px;font-weight:600}
    .pay-row input,.pay-row select{width:120px;min-height:44px;padding:8px 12px;font-size:16px;border-radius:12px;border:1px solid rgba(90,19,36,.18);background:#fff}
    .pay-row select{width:140px}
    .content-grid{display:grid;gap:14px}
    .content-row{display:grid;grid-template-columns:140px 1fr;gap:10px;align-items:center}
    .content-row label{font-size:12px;font-weight:700;color:var(--wine);word-break:break-word}
    .save-state{font-size:12px;color:var(--muted);font-weight:600}
    .country-badge{display:inline-block;padding:3px 8px;border-radius:999px;background:#f3e7d3;color:#8c6d3f;font-size:11px;font-weight:800;margin-left:6px}
    @media(max-width:600px){
      .stats{grid-template-columns:1fr 1fr;gap:10px}.stat-value{font-size:19px}
      .pay-row input,.pay-row select{width:100%}
      .product-card{flex-basis:52vw}.hero-card{flex-basis:44vw}
      .content-row{grid-template-columns:1fr}
      .topbar .wrap{flex-direction:column;align-items:flex-start}
    }
    @media(hover:hover){.btn:hover:not(:disabled),.stat-card:hover{transform:translateY(-3px);filter:brightness(1.06)}}
    @media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
  `

  if (checking) return (
    <div className="dark-screen">
      <style dangerouslySetInnerHTML={{ __html: styles }} />
      <div style={{ color: "#F3D58D", fontFamily: "'Cormorant Garamond',serif", fontSize: 36 }}>Dada Fundi</div>
    </div>
  )

  if (!loggedIn) return (
    <div className="dark-screen">
      <style dangerouslySetInnerHTML={{ __html: styles }} />
      <div className={`login-card anim-pop ${shake ? "shake" : ""}`}>
        <div className="avatar"><span className="anim-float">DF</span></div>
        <p className="eyebrow">JUJU STITCHES & DESIGNS</p>
        <h1 className="section-title">DADA <span style={{ color: "#B8912A" }}>FUNDI</span> ADMIN</h1>
        <p className="muted">Kwa Dada Fundi pekee</p>
        <input className="field" type="email" autoComplete="email" value={email} maxLength={80} onChange={e => setEmail(e.target.value)} style={{ marginBottom: 10 }} />
        <input className="field" type="password" autoComplete="current-password" value={password} maxLength={72} onChange={e => setPassword(e.target.value)} onKeyDown={e => e.key === "Enter" && login()} placeholder="Password" style={{ marginBottom: 16 }} />
        <button className="btn btn-primary btn-block" disabled={loggingIn || lockoutUntil > Date.now()} onClick={login}>
          {loggingIn ? "Inaingia..." : lockoutUntil > Date.now() ? `Subiri ${Math.ceil((lockoutUntil - Date.now()) / 1000)}s` : "Ingia"}
        </button>
        {loginMsg && <p style={{ fontSize: 13, fontWeight: 700, marginTop: 14 }}>{loginMsg}</p>}
        <a href="/" style={{ fontSize: 13, color: "#5A1324", fontWeight: 600 }}>Rudi Shop</a>
      </div>
    </div>
  )

  const totalRevenue = bookings.reduce((s, b) => s + (b.amount_paid || 0), 0)
  const totalOwed = bookings.reduce((s, b) => s + Math.max(0, (b.total_amount || 0) - (b.amount_paid || 0)), 0)
  const delay = i => `${Math.min(i, 8) * 0.06}s`
  const picCount = media.filter(m => m.type === "img").length
  const hasVideo = media.some(m => m.type === "video")

  return (
    <div className="page">
      <style dangerouslySetInnerHTML={{ __html: styles }} />
      <header className="topbar">
        <div className="wrap">
          <h1 className="section-title">
            Dada Fundi Admin {liveConnected && <span style={{ fontSize: 12, color: "#0f7a3a", fontWeight: 600 }}><span className="live-dot" />LIVE</span>}
          </h1>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button className="btn btn-light" onClick={changeLang}>{lang === "sw" ? "EN" : "SW"}</button>
            <button className="btn btn-light" onClick={backupJSON}>{t.backup}</button>
            <a href="/" className="btn btn-light">{t.shop}</a>
            <button className="btn btn-danger" onClick={logout}>{t.logout}</button>
          </div>
        </div>
      </header>

      <main className="wrap">
        <div className="stats">
          {[
            [t.bookings, bookings.length, "linear-gradient(145deg,#4a1a29,#240B14)", "#F3D58D", () => goTo("bookings", "All")],
            [t.received, totalRevenue.toLocaleString() + " TZS", "linear-gradient(145deg,#1fb457,#0f7a3a)", "#fff", () => goTo("bookings", "Paid")],
            [t.owed, totalOwed.toLocaleString() + " TZS", "linear-gradient(145deg,#f0524a,#b42318)", "#fff", () => goTo("bookings", "Unpaid")],
            [t.products, products.length, "linear-gradient(145deg,#fbe8ec,#efcbd4)", "#240B14", () => goTo("products")],
            [t.hero, heroSlides.length, "linear-gradient(145deg,#8a6d2f,#4a3608)", "#fff8e6", () => goTo("hero")],
            [t.docs, documents.length, "linear-gradient(145deg,#7A1F36,#4a0f1e)", "#F3D58D", () => goTo("documents")],
          ].map(([label, value, bg, color, action], i) => (
            <button key={label} className="stat-card anim-fade" onClick={action} style={{ background: bg, color, animationDelay: delay(i) }}>
              <div className="stat-label">{label}</div>
              <div className="stat-value">{value}</div>
            </button>
          ))}
        </div>

        {/* ---------- HERO SLIDES ---------- */}
        <section id="hero" className="panel anim-fade">
          <button type="button" className="collapse-head" onClick={() => toggle("hero")}>
            <h2 className="section-title">{t.hero} ({heroSlides.length})</h2>
            <Arrow open={open.hero} />
          </button>
          {open.hero && (
            <div className="collapse-body" style={{ marginTop: 18 }}>
              <p className="muted" style={{ marginTop: 0, lineHeight: 1.7 }}>
                Hizi ndizo picha na video zinazoonekana kwenye animation ya mwanzoni. Ukiacha tupu, site itatumia picha za gallery.
              </p>
              <div className="media-box">
                <label className="btn btn-primary" style={{ cursor: heroUploading ? "wait" : "pointer" }}>
                  {heroUploading ? "Inapakia..." : heroSlides.length === 0 ? "Ongeza Picha au Video za Mwanzoni" : "Ongeza Nyingine"}
                  <input type="file" accept="image/*,video/mp4,video/webm,video/quicktime" multiple hidden disabled={heroUploading} onChange={addHeroMedia} />
                </label>
                <p className="muted" style={{ fontSize: 13, margin: "10px 0 0" }}>
                  Unaweza kuchagua nyingi kwa pamoja. Zinabadilika zenyewe kila sekunde 6 kwenye site.
                </p>
              </div>
              {heroError && <p><small className="badge badge-due">{heroError}</small></p>}
              {heroSlides.length === 0
                ? <p className="empty" style={{ marginTop: 16 }}>Bado hujaweka picha za mwanzoni.</p>
                : (
                  <div className="hero-row" style={{ marginTop: 16 }}>
                    {heroSlides.map((s, i) => (
                      <div key={s.id} className="hero-card">
                        <div className="hero-media">
                          {s.media_type === "video"
                            ? <video src={s.media_url} muted loop playsInline preload="metadata" onMouseOver={e => e.currentTarget.play()} onMouseOut={e => e.currentTarget.pause()} />
                            : <img src={s.media_url} alt="" loading="lazy" />}
                          {s.media_type === "video" && <span className="video-badge">VIDEO</span>}
                        </div>
                        <div className="hero-actions">
                          <button type="button" onClick={() => moveHeroSlide(i, -1)} disabled={i === 0}>‹</button>
                          <button type="button" onClick={() => moveHeroSlide(i, 1)} disabled={i === heroSlides.length - 1}>›</button>
                          <button type="button" className="danger" onClick={() => deleteHeroSlide(s)}>Futa</button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
            </div>
          )}
        </section>

        {/* ---------- SITE CONTENT ---------- */}
        <section id="content" className="panel anim-fade">
          <button type="button" className="collapse-head" onClick={() => toggle("content")}>
            <h2 className="section-title">{t.siteContent} ({lang.toUpperCase()}) {contentSaving && <span className="save-state">· {t.saving}</span>}</h2>
            <Arrow open={open.content} />
          </button>
          {open.content && (
            <div className="collapse-body" style={{ marginTop: 18 }}>
              <p className="muted" style={{ marginTop: 0, lineHeight: 1.7 }}>{t.contentHint}</p>
              <div className="content-grid">
                {CONTENT_KEYS.map(key => {
                  const field = `${key}_${lang}`
                  return (
                    <div key={field} className="content-row">
                      <label>{field}</label>
                      <input
                        className="field"
                        value={siteContent[field] || ""}
                        onChange={e => setSiteContent(sc => ({ ...sc, [field]: e.target.value }))}
                        onBlur={e => updateContent({ [field]: e.target.value })}
                      />
                    </div>
                  )
                })}
                <div className="content-row">
                  <label>hero_image</label>
                  <input className="field" value={siteContent.hero_image || ""} onChange={e => setSiteContent(sc => ({ ...sc, hero_image: e.target.value }))} onBlur={e => updateContent({ hero_image: e.target.value })} placeholder="https://..." />
                </div>
                <div className="content-row">
                  <label>hero_video_url</label>
                  <input className="field" value={siteContent.hero_video_url || ""} onChange={e => setSiteContent(sc => ({ ...sc, hero_video_url: e.target.value }))} onBlur={e => updateContent({ hero_video_url: e.target.value })} placeholder="https://..." />
                </div>
                <div className="content-row">
                  <label>{t.exchangeRate}</label>
                  <input
                    className="field"
                    type="number"
                    min="1"
                    value={siteContent.exchange_rate || 2600}
                    onChange={e => setSiteContent(sc => ({ ...sc, exchange_rate: Number(e.target.value) }))}
                    onBlur={e => updateContent({ exchange_rate: Number(e.target.value) || 2600 })}
                  />
                </div>
              </div>
              <p className="muted" style={{ fontSize: 12, marginTop: 14 }}>
                how_sw, how_en, faq_sw, faq_en ni JSON arrays — edit via Supabase Table Editor.
              </p>
            </div>
          )}
        </section>

        {/* ---------- PRODUCTS ---------- */}
        <section id="products" className="panel anim-fade">
          <button type="button" className="collapse-head" onClick={() => toggle("addDress")}>
            <h2 className="section-title">{editingId ? t.editDress : t.addDress}</h2>
            <Arrow open={open.addDress} />
          </button>
          {open.addDress && (
            <form className="collapse-body" onSubmit={saveProduct} style={{ display: "grid", gap: 14, marginTop: 18 }}>
              <div className="form-grid">
                <div><label className="label">Jina *</label><input className="field" value={prodName} maxLength={60} onChange={e => setProdName(e.target.value)} placeholder="Mfano: Gauni la Harusi la Dhahabu" /></div>
                <div><label className="label">Category *</label><select className="field" value={prodCat} onChange={e => setProdCat(e.target.value)}>{CATEGORIES.map(c => <option key={c}>{c}</option>)}</select></div>
                <div><label className="label">Rating</label><select className="field" value={prodRating} onChange={e => setProdRating(e.target.value)}><option value="5">★★★★★ 5</option><option value="4">★★★★☆ 4</option><option value="3">★★★☆☆ 3</option></select></div>
                <div><label className="label">{t.priceTzs}</label><input className="field" type="number" min="0" value={prodPriceFrom} onChange={e => setProdPriceFrom(e.target.value)} placeholder="150000" /></div>
                <div><label className="label">{t.priceUsd}</label><input className="field" type="number" min="0" value={prodPriceUsd} onChange={e => setProdPriceUsd(e.target.value)} placeholder="58" /></div>
              </div>
              <div>
                <label className="label">Description (optional)</label>
                <textarea className="field" maxLength={500} value={prodDesc} onChange={e => setProdDesc(e.target.value)} placeholder="Maelezo mafupi ya gauni..." style={{ minHeight: 80 }} />
              </div>
              <div className="media-box">
                <label className="btn btn-primary" style={{ cursor: "pointer" }}>
                  {media.length === 0 ? "Ongeza Picha au Video" : "Ongeza Nyingine"}
                  <input type="file" accept="image/*,video/mp4,video/webm,video/quicktime" multiple hidden onChange={addMedia} />
                </label>
                <p className="muted" style={{ fontSize: 13, margin: "10px 0 0" }}>
                  {media.length === 0
                    ? "Unaweza kuchagua picha nyingi kwa pamoja. Max picha 7 na video 1."
                    : `Umeweka picha ${picCount}/7${hasVideo ? " na video 1" : ""}.`}
                </p>
                {media.length > 0 && (
                  <div className="media-thumbs">
                    {media.map((m, i) => (
                      <div className="media-thumb" key={i}>
                        {m.type === "video" ? <video src={m.src} muted loop playsInline preload="metadata" /> : <img src={m.src} alt="" />}
                        <span>{m.type === "video" ? "VIDEO" : `PICHA ${media.slice(0, i + 1).filter(x => x.type === "img").length}`}</span>
                        <button type="button" aria-label="Ondoa" onClick={() => removeMedia(i)}>×</button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              {prodError && <small className="badge badge-due">{prodError}</small>}
              <button className="btn btn-primary btn-block" disabled={uploading}>
                {uploading ? "Inapakia..." : editingId ? "Save Mabadiliko" : `Ongeza Kwenye ${prodCat}`}
              </button>
              {editingId && <button type="button" className="btn btn-light btn-block" onClick={resetProductForm}>Ghairi</button>}
            </form>
          )}

          <h3 className="section-title">{t.existing} ({products.length})</h3>
          <input className="field" value={searchProduct} onChange={e => setSearchProduct(e.target.value)} placeholder={t.searchProduct} style={{ marginBottom: 8 }} />
          {CATEGORIES.map(category => {
            const items = products.filter(p =>
              (p.cat === category || p.event === category) &&
              (!searchProduct || (p.name || "").toLowerCase().includes(searchProduct.toLowerCase()))
            )
            if (!items.length) return null
            const key = `cat-${category}`
            const isOpen = searchProduct ? true : !!open[key]
            return (
              <div key={category} className="category-block">
                <button type="button" className="category-head" onClick={() => toggle(key)}>
                  <span><h3>{category}</h3><small>{items.length} design</small></span>
                  <Arrow open={isOpen} />
                </button>
                {isOpen && (
                  <div className="category-row collapse-body">
                    {items.map(p => (
                      <article key={p.id} className="product-card">
                        <div className="product-media">
                          {p.video_url
                            ? <video src={p.video_url} poster={p.img || undefined} muted loop playsInline preload="metadata" onMouseOver={e => e.currentTarget.play()} onMouseOut={e => e.currentTarget.pause()} />
                            : <img src={p.img || p.image_url} alt={p.name} loading="lazy" />}
                          {p.video_url && <span className="video-badge">VIDEO</span>}
                        </div>
                        <div className="product-body">
                          <b>{p.name}</b>
                          <span className="muted">{p.event || p.cat} · {"★".repeat(Number(p.rating) || 5)}</span>
                          {p.price_from ? <span className="muted">From {(p.price_from || 0).toLocaleString()} TZS</span> : null}
                          {p.price_usd ? <span className="muted">≈ ${(p.price_usd || 0).toLocaleString()} USD</span> : null}
                          <select value={p.event || p.cat || "Mitoko"} onChange={e => changeCategory(p, e.target.value)}>{CATEGORIES.map(c => <option key={c}>{c}</option>)}</select>
                          <button className="btn btn-primary btn-small" onClick={() => editProduct(p)}>Badilisha</button>
                          <button className="btn btn-danger btn-small" onClick={() => deleteProduct(p)}>Futa</button>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
          {products.length === 0 && <p className="empty">Hakuna gauni.</p>}
        </section>

        {/* ---------- DOCUMENTS ---------- */}
        <section id="documents" className="panel anim-fade">
          <button type="button" className="collapse-head" onClick={() => toggle("documents")}>
            <h2 className="section-title">{t.scan}</h2>
            <Arrow open={open.documents} />
          </button>
          {open.documents && (
            <div className="collapse-body" style={{ marginTop: 18 }}>
              <div className="form-grid">
                <div><label className="label">Aina</label><select className="field" value={scanType} onChange={e => setScanType(e.target.value)}><option>Vipimo</option><option>Risiti</option><option>Mkataba</option><option>Kitambulisho</option><option>Nyingine</option></select></div>
                <div><label className="label">Picha</label><input className="field" type="file" accept="image/*" capture="environment" onChange={e => { setScanFile(e.target.files[0] || null); setScanText(""); setScanUrl("") }} /></div>
              </div>
              {scanFile && <img className="preview" src={URL.createObjectURL(scanFile)} style={{ width: "100%", maxWidth: 420 }} alt="" />}
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 16 }}>
                <button className="btn btn-primary" disabled={scanning} onClick={runOCR}>OCR</button>
                <button className="btn btn-green" disabled={scanning} onClick={saveScan}>Save</button>
                {scanText && <button className="btn btn-light" onClick={() => navigator.clipboard.writeText(scanText)}>Copy</button>}
              </div>
              {scanText && <textarea className="field" readOnly value={scanText} style={{ height: 160, marginTop: 14 }} />}
              {scanUrl && <p><a href={scanUrl} target="_blank" rel="noreferrer">Fungua document</a></p>}
              <button type="button" className="collapse-head" onClick={() => toggle("savedDocs")} style={{ marginTop: 24 }}>
                <h3 className="section-title" style={{ margin: 0, padding: 0, border: 0 }}>{t.savedDocs} ({documents.length})</h3>
                <Arrow open={open.savedDocs} />
              </button>
              {open.savedDocs && (
                <div className="collapse-body" style={{ marginTop: 14 }}>
                  {documents.length === 0 && <p className="empty">Bado hakuna document.</p>}
                  {documents.map(d => (
                    <div key={d.id || d.name} className="doc-row">
                      <span style={{ fontSize: 13, fontWeight: 600, overflowWrap: "anywhere" }}>{d.name}</span>
                      <span style={{ display: "flex", gap: 8 }}>
                        <button className="btn btn-primary btn-small" onClick={() => openDocument(d.name)}>Fungua</button>
                        <button className="btn btn-danger btn-small" onClick={() => deleteDocument(d.name)}>Futa</button>
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>

        {/* ---------- BOOKINGS ---------- */}
        <div id="bookings">
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 10, marginBottom: 12 }}>
            <h2 className="section-title" style={{ fontSize: 30, margin: 0 }}>{t.myBookings}</h2>
            <button className="btn btn-light" onClick={exportCSV}>{t.exportCSV}</button>
          </div>
          <input className="field" value={searchBooking} onChange={e => setSearchBooking(e.target.value)} placeholder={t.searchBooking} style={{ marginBottom: 14, background: "#fff" }} />
          <div className="filters">
            {[["All", t.all], ["Today", t.today], ["Tomorrow", t.tomorrow], ["Week", t.week], ["Past", t.past], ["Unpaid", t.unpaid], ["Paid", t.paid]].map(([value, label]) => (
              <button key={value} className={`btn btn-light ${filter === value ? "active" : ""}`} onClick={() => setFilter(value)}>{label}</button>
            ))}
          </div>
          {filteredBookings.length === 0 && <p className="empty">{t.noBooking}</p>}
          {filteredBookings.map((b, i) => {
            const remaining = (b.total_amount || 0) - (b.amount_paid || 0)
            const isToday = b.fitting_date === todayStr && b.status !== "cancelled"
            const key = `booking-${b.id}`
            const isOpen = searchBooking ? true : !!open[key]
            const edit = payEdits[b.id] || { total: b.total_amount || 0, paid: b.amount_paid || 0, status: b.status || "pending" }
            const setEdit = patch => setPayEdits(e => ({ ...e, [b.id]: { ...edit, ...patch } }))
            const statusClass = b.status === "cancelled" ? "badge-cancel" : (remaining <= 0 && b.total_amount > 0 ? "badge-ok" : "badge-due")
            const country = countryOf(b)
            const currency = currencyOf(b)
            return (
              <div key={b.id} className={`booking-card anim-fade ${isToday ? "today-card" : ""}`} style={{ animationDelay: delay(i) }}>
                <button type="button" className="booking-head" onClick={() => toggle(key)}>
                  <span>
                    <b>
                      {b.name}
                      {country && <span className="country-badge">{country}</span>}
                      {b.status === "cancelled" && <small style={{ color: "#b42318" }}> · {t.cancelled}</small>}
                    </b>
                    <small>{isToday ? t.todayBadge + " · " : ""}{b.fitting_date} {b.fitting_time || ""} · {b.dress_type}</small>
                  </span>
                  <Arrow open={isOpen} />
                </button>
                {isOpen && (
                  <div className="booking-body">
                    <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 12, lineHeight: 1.7 }}>
                      <div>
                        {b.phone ? <>{b.phone}<br /></> : null}
                        {emailOf(b) ? <>{emailOf(b)}<br /></> : null}
                        {country && <><span className="muted">{t.country}: {country} · {t.currency}: {currency}</span><br /></>}
                        <span className="muted">{t.appointment}: {b.fitting_date} {b.fitting_time} · {t.event}: {b.event_date}</span>
                        {notesOf(b) && <><br />{notesOf(b)}</>}
                      </div>
                      <div style={{ textAlign: "right", marginLeft: "auto" }}>
                        <div className={`badge ${statusClass}`}>
                          {b.payment_status} · {t.remaining}: {Math.max(0, remaining).toLocaleString()} {currency}
                        </div>
                        <div className="muted" style={{ fontSize: 13 }}>
                          {t.total}: {(b.total_amount || 0).toLocaleString()} · {t.paidLabel}: {(b.amount_paid || 0).toLocaleString()}
                        </div>
                      </div>
                    </div>
                    <div className="pay-row">
                      <span>{t.total}:</span>
                      <input type="number" min="0" value={edit.total} onChange={e => setEdit({ total: e.target.value })} />
                      <span>{t.paidLabel}:</span>
                      <input type="number" min="0" value={edit.paid} onChange={e => setEdit({ paid: e.target.value })} />
                      <span>{t.status}:</span>
                      <select value={edit.status} onChange={e => setEdit({ status: e.target.value })}>
                        <option value="pending">{t.pending}</option>
                        <option value="confirmed">{t.confirmed}</option>
                        <option value="completed">{t.completed}</option>
                        <option value="cancelled">{t.cancelled}</option>
                      </select>
                      <button className="btn btn-primary" onClick={() => updatePayment(b.id, edit.paid, edit.total, edit.status)}>{t.savePay}</button>
                      {b.phone && <button className="btn btn-green" onClick={() => sendReminder(b)}>{t.reminder}</button>}
                      {emailOf(b) && <button className="btn btn-light" onClick={() => sendEmail(b)}>{t.emailBtn}</button>}
                      <button className="btn btn-danger" onClick={() => deleteBooking(b)}>Futa</button>
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </main>
    </div>
  )
}