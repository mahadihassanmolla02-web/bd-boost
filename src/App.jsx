import React, { useEffect, useMemo, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { NavLink, Route, Routes, useNavigate } from 'react-router-dom'
import {
  Activity, ArrowDownToLine, ArrowUpRight, Bell, Boxes, ChartNoAxesCombined,
  CheckCircle2, ChevronDown, CircleHelp, CreditCard, Globe2, LayoutDashboard,
  LogOut, Menu, Moon, Package, Plus, Search, Settings, ShieldCheck, ShoppingBag, Pencil,
  Sparkles, Users, Wallet, X, Zap, Chrome
} from 'lucide-react'
import { supabase, isConfigured } from './lib/supabase'
import { NotificationBell, WhatsAppButton } from './Notifications'
import HeaderMarquee from './HeaderMarquee'

const copy = {
  en: {
    overview:'Overview', newOrder:'New order', orders:'Orders', services:'Services', addFunds:'Add funds',
    transactions:'Transactions', support:'Support', settings:'Settings', admin:'Admin panel',
    welcome:'Welcome back', subtitle:'Here is what is happening with your account today.',
    balance:'Available balance', totalOrders:'Total orders', inProgress:'In progress', completed:'Completed',
    quick:'Quick actions', place:'Place an order', deposit:'Add balance', recent:'Recent orders',
    viewAll:'View all', orderId:'Order ID', service:'Service', amount:'Amount', status:'Status',
    dashboard:'Dashboard', search:'Search anything...', language:'Language', signOut:'Sign out',
    signIn:'Sign in', create:'Create account', email:'Email address', password:'Password',
    loginHint:'Sign in to manage your orders and balance.', demo:'Preview mode',
    demoHint:'Connect Supabase to enable live accounts, payments and orders.',
    catalog:'Service catalog', catalogHint:'Choose an approved marketing service to get started.',
    category:'Category', quantity:'Quantity', link:'Target URL', submit:'Submit order',
    manual:'Manual review', api:'API-enabled', pending:'Pending', processing:'Processing',
    done:'Completed', cancelled:'Cancelled', payment:'Payment method', trx:'Transaction ID',
    amountLabel:'Amount (BDT)', submitDeposit:'Submit deposit request', adminTitle:'Admin overview',
    users:'Users', revenue:'Revenue', manage:'Manage orders', noData:'No live data yet',
    supportHint:'Send a message to the BD BOOST support team.', message:'Your message',
    send:'Send message', save:'Save settings', profile:'Profile', name:'Full name',
    choose:'Select a service', selectCategory:'Select category', min:'Minimum', max:'Maximum',
    price:'Price per unit', note:'Only legitimate advertising, promotion and audience-development services are supported.'
  },
  bn: {
    overview:'ওভারভিউ', newOrder:'নতুন অর্ডার', orders:'অর্ডারসমূহ', services:'সার্ভিস', addFunds:'ব্যালেন্স যোগ',
    transactions:'লেনদেন', support:'সাপোর্ট', settings:'সেটিংস', admin:'অ্যাডমিন প্যানেল',
    welcome:'স্বাগতম', subtitle:'আজ আপনার অ্যাকাউন্টের সংক্ষিপ্ত বিবরণ।',
    balance:'বর্তমান ব্যালেন্স', totalOrders:'মোট অর্ডার', inProgress:'চলমান', completed:'সম্পন্ন',
    quick:'দ্রুত কাজ', place:'অর্ডার করুন', deposit:'ব্যালেন্স যোগ করুন', recent:'সাম্প্রতিক অর্ডার',
    viewAll:'সব দেখুন', orderId:'অর্ডার আইডি', service:'সার্ভিস', amount:'পরিমাণ', status:'অবস্থা',
    dashboard:'ড্যাশবোর্ড', search:'খুঁজুন...', language:'ভাষা', signOut:'লগআউট',
    signIn:'লগইন', create:'অ্যাকাউন্ট খুলুন', email:'ইমেইল ঠিকানা', password:'পাসওয়ার্ড',
    loginHint:'অর্ডার ও ব্যালেন্স পরিচালনা করতে লগইন করুন।', demo:'প্রিভিউ মোড',
    demoHint:'লাইভ অ্যাকাউন্ট, পেমেন্ট ও অর্ডার চালু করতে Supabase সংযুক্ত করুন।',
    catalog:'সার্ভিস ক্যাটালগ', catalogHint:'শুরু করতে অনুমোদিত মার্কেটিং সার্ভিস বেছে নিন।',
    category:'ক্যাটাগরি', quantity:'পরিমাণ', link:'টার্গেট URL', submit:'অর্ডার জমা দিন',
    manual:'ম্যানুয়াল যাচাই', api:'API-সক্ষম', pending:'অপেক্ষমাণ', processing:'চলমান',
    done:'সম্পন্ন', cancelled:'বাতিল', payment:'পেমেন্ট পদ্ধতি', trx:'ট্রানজেকশন আইডি',
    amountLabel:'টাকার পরিমাণ (BDT)', submitDeposit:'ডিপোজিট অনুরোধ জমা দিন', adminTitle:'অ্যাডমিন ওভারভিউ',
    users:'ব্যবহারকারী', revenue:'আয়', manage:'অর্ডার পরিচালনা', noData:'এখনো লাইভ ডেটা নেই',
    supportHint:'BD BOOST সাপোর্ট টিমকে মেসেজ পাঠান।', message:'আপনার মেসেজ',
    send:'মেসেজ পাঠান', save:'সেটিংস সংরক্ষণ', profile:'প্রোফাইল', name:'পূর্ণ নাম',
    choose:'সার্ভিস নির্বাচন করুন', selectCategory:'ক্যাটাগরি নির্বাচন', min:'সর্বনিম্ন', max:'সর্বোচ্চ',
    price:'প্রতি ১টি ইউনিটের মূল্য', note:'শুধু বৈধ বিজ্ঞাপন, প্রমোশন ও অডিয়েন্স ডেভেলপমেন্ট সার্ভিস সমর্থিত।'
  }
}

const sampleServices = [
  {id:'s1',name:'Facebook Page Promotion Campaign',platform:'Facebook',category:'Promotion',price:180,min:1,max:10,mode:'manual'},
  {id:'s2',name:'YouTube Video Advertising Campaign',platform:'YouTube',category:'Advertising',price:250,min:1,max:10,mode:'manual'},
  {id:'s3',name:'Instagram Content Promotion',platform:'Instagram',category:'Promotion',price:160,min:1,max:10,mode:'manual'},
  {id:'s4',name:'TikTok Content Promotion Campaign',platform:'TikTok',category:'Promotion',price:190,min:1,max:10,mode:'manual'}
]
const sampleOrders = [
  {id:'BB-1042',service:'Facebook Page Promotion Campaign',quantity:1,charge:180,status:'Processing',created_at:'2026-11-27'},
  {id:'BB-1041',service:'YouTube Video Advertising Campaign',quantity:1,charge:250,status:'Completed',created_at:'2026-11-26'},
  {id:'BB-1039',service:'Instagram Content Promotion',quantity:1,charge:160,status:'Pending',created_at:'2026-11-25'}
]
const A2Z_PROVIDER_ID = '78c5ec56-e74d-4cae-89ea-4990379b164b'
const SMMSUN_PROVIDER_ID = 'b5f30276-7d97-449e-b785-161666c0a9b1'
const normalizeService = row => ({...row,min:row.min_quantity??row.min??1,max:row.max_quantity??row.max??100000})
const money = n => new Intl.NumberFormat('en-BD',{style:'currency',currency:'BDT',maximumFractionDigits:2}).format(Number(n||0))
const statusClass = s => s==='Completed'?'text-mint bg-mint/10':s==='Processing'?'text-blue-300 bg-blue-400/10':s==='Cancelled'?'text-red-300 bg-red-400/10':'text-amber-200 bg-amber-400/10'
const sortPlatformServices = rows => [...(rows||[])].sort((a,b)=>{
  const key = s => `${s.platform||''} ${s.category||''} ${s.name||''}`.toLowerCase()
  const rank = s => { const v=key(s); return v.includes('facebook')?0:v.includes('youtube')?1:2 }
  return rank(a)-rank(b)
})

// Supabase REST commonly caps each response at 1,000 rows. Fetch every page.
const fetchAllServiceRows = async (makeQuery, pageSize=1000) => {
  const rows=[]
  for(let from=0;;from+=pageSize){
    const {data,error}=await makeQuery().range(from,from+pageSize-1)
    if(error)return {data:null,error}
    const page=data||[]; rows.push(...page)
    if(page.length<pageSize)break
  }
  return {data:rows,error:null}
}

function App(){
  const [lang,setLang] = useState(localStorage.getItem('bb-lang') || 'en')
  const [user,setUser] = useState(null)
  const [profile,setProfile] = useState(null)
  const [pageLoading,setPageLoading] = useState(true)
  const [menu,setMenu] = useState(false)
  const [toast,setToast] = useState('')
  const t = copy[lang]
  const [balance,setBalance] = useState(supabase ? null : 1250)
  const [orders,setOrders] = useState(supabase ? [] : sampleOrders)
  const [services,setServices] = useState(sampleServices)
  const [deposits,setDeposits] = useState([])
  const [paymentSettings,setPaymentSettings] = useState([
    {method:'bKash',account_number:'',instructions:'প্রথমে নির্ধারিত নম্বরে Send Money করুন। এরপর Transaction ID দিয়ে অনুরোধ জমা দিন।'},
    {method:'Nagad',account_number:'',instructions:'প্রথমে নির্ধারিত নম্বরে Send Money করুন। এরপর Transaction ID দিয়ে অনুরোধ জমা দিন।'},
    {method:'Rocket',account_number:'',instructions:'প্রথমে নির্ধারিত নম্বরে Send Money করুন। এরপর Transaction ID দিয়ে অনুরোধ জমা দিন।'}
  ])

  useEffect(()=>{
    localStorage.setItem('bb-lang',lang)
  },[lang])
  useEffect(()=>{
    let alive = true
    if(!supabase){setPageLoading(false);return}
    supabase.auth.getSession().then(async ({data})=>{
      if(!alive)return
      setUser(data.session?.user || null)
      if(data.session?.user){
        const {data:p} = await supabase.from('profiles').select('*').eq('id',data.session.user.id).maybeSingle()
        if(alive)setProfile(p)
      }
      setPageLoading(false)
    })
    const {data:{subscription}} = supabase.auth.onAuthStateChange((_event,session)=>{
      setUser(session?.user || null)
      if(!session?.user)setProfile(null)
    })
    return ()=>{alive=false;subscription.unsubscribe()}
  },[])
  useEffect(()=>{
    if(!user || !supabase)return
    let alive=true
    ;(async()=>{
      const [{data:p,error:profileError},{data:s,error:serviceError},{data:payments,error:paymentError}] = await Promise.all([
        supabase.from('profiles').select('*').eq('id',user.id).maybeSingle(),
        fetchAllServiceRows(()=>supabase.from('services').select('*').eq('is_active',true).order('sort_order')),
        supabase.from('payment_settings').select('*').order('method')
      ])
      if(!alive)return
      if(profileError)notify('Profile load: '+profileError.message)
      if(p){setProfile(p);setBalance(Number(p.balance||0))}
      else setBalance(b=>b==null?0:b)
      if(serviceError)notify('Service load: '+serviceError.message)
      else if(s?.length)setServices(s.map(normalizeService))
      if(!paymentError && payments?.length)setPaymentSettings(prev=>prev.map(item=>payments.find(row=>row.method===item.method)||item))

      // Admin can load the full queue; a customer requests only their own rows.
      let orderQuery=supabase.from('orders').select('*, services(name)').order('created_at',{ascending:false}).limit(100)
      if(p?.role!=='admin')orderQuery=orderQuery.eq('user_id',user.id)
      const {data:o,error:orderError}=await orderQuery
      if(!alive)return
      if(orderError){notify('Order history: '+orderError.message);setOrders([])}
      else setOrders((o||[]).map(x=>({...x,service:x.services?.name||'Service'})))
    })()
    return ()=>{alive=false}
  },[user?.id])
  const notify = msg => {setToast(msg);setTimeout(()=>setToast(''),3200)}
  const signOut = async()=>{if(supabase)await supabase.auth.signOut();setUser(null)}
  const displayName = profile?.full_name || user?.email?.split('@')[0] || 'BD BOOST Member'

  if(pageLoading)return <div className="min-h-screen grid place-items-center text-slate-300">BD BOOST · Loading...</div>
  return <div className="bb-app-shell bb-ui-refresh min-h-screen bg-ink text-slate-100">
    <style>{`
      .bb-ui-refresh .input {
        min-height: 2.9rem;
        border-radius: .9rem;
        transition: border-color .18s ease, box-shadow .18s ease, background-color .18s ease;
      }
      .bb-ui-refresh .input:focus {
        outline: none;
        border-color: rgba(232,184,74,.72);
        box-shadow: 0 0 0 3px rgba(232,184,74,.12);
      }
      .bb-ui-refresh .btn-primary,
      .bb-ui-refresh .btn-secondary {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: .55rem;
        min-height: 2.65rem;
        border-radius: .9rem;
        font-weight: 650;
        transition: transform .18s ease, box-shadow .18s ease, border-color .18s ease, background-color .18s ease;
      }
      .bb-ui-refresh .btn-primary:hover,
      .bb-ui-refresh .btn-secondary:hover {
        transform: translateY(-1px);
      }
      .bb-ui-refresh .bb-sidebar nav a {
        min-height: 2.8rem;
        border-radius: .9rem;
        transition: background-color .18s ease, color .18s ease, transform .18s ease;
      }
      .bb-ui-refresh .bb-sidebar nav a:hover {
        transform: translateX(2px);
      }
      .bb-ui-refresh .bb-mobile-nav a {
        min-height: 3.2rem;
        gap: .35rem;
      }
      .bb-ui-refresh .bb-wallet-pill {
        border-radius: 999px;
        padding: .6rem .9rem;
      }
      .bb-ui-refresh .bb-main-content {
        padding-bottom: max(2rem, env(safe-area-inset-bottom));
      }
      @media (max-width: 640px) {
        .bb-ui-refresh .bb-main-content {
          padding-left: .9rem;
          padding-right: .9rem;
          padding-bottom: calc(6rem + env(safe-area-inset-bottom));
        }
        .bb-ui-refresh .btn-primary,
        .bb-ui-refresh .btn-secondary {
          min-height: 2.8rem;
        }
      }
      @media (prefers-reduced-motion: reduce) {
        .bb-ui-refresh .btn-primary,
        .bb-ui-refresh .btn-secondary,
        .bb-ui-refresh .bb-sidebar nav a {
          transition: none;
        }
      }
    `}</style>
    {user && <Sidebar t={t} menu={menu} setMenu={setMenu} isAdmin={profile?.role === "admin"} user={user} signOut={signOut}/> }
    <div className="bb-content-shell">
      <header className="bb-topbar sticky top-0 z-30 border-b border-line/80 bg-ink/85 backdrop-blur-xl">
        <div className="bb-topbar-inner flex h-[76px] items-center justify-between px-4 sm:px-7">
          <div className="bb-topbar-brand flex items-center gap-3">
            {user&&<button onClick={()=>setMenu(!menu)} className="rounded-xl border border-line p-2 lg:hidden"><Menu size={19}/></button>}
            <span className="bb-logo-frame"><img src="/bdboost-logo.jpg" alt="BD BOOST"/></span>
            <span><span className="bb-brand-name block">BD BOOST</span><span className="bb-brand-caption block">PREMIUM SMM PANEL</span></span>
          </div>
          <HeaderMarquee/>
          <div className="flex items-center gap-2 sm:gap-4">
            {user&&<div className="bb-wallet-pill"><Wallet size={16}/><span>{(balance==null?'…':money(balance))}</span></div>}
            <button onClick={()=>setLang(lang==='en'?'bn':'en')} className="flex items-center gap-2 rounded-xl border border-line px-3 py-2 text-sm hover:bg-white/5"><Globe2 size={16}/><span>{lang==='en'?'EN':'বাংলা'}</span></button>
            <NotificationBell lang={lang} user={user} profile={profile}/>
            <div className="hidden h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-brand to-amber-700 text-sm font-bold sm:grid">{displayName.slice(0,1).toUpperCase()}</div>
          </div>
        </div>
      </header>
      <main className={`bb-main-content mx-auto max-w-[1500px] p-4 sm:p-7 ${user?'':'bb-main-auth'}`}>
        {!user ? <Auth t={t} notify={notify}/> :
          <Routes>
            <Route path="/" element={<Overview t={t} displayName={displayName} balance={balance} orders={orders} notify={notify}/>}/>
            <Route path="/new-order" element={<NewOrder t={t} services={services} balance={balance} setBalance={setBalance} setOrders={setOrders} user={user} notify={notify}/>}/>
            <Route path="/orders" element={<Orders t={t} orders={orders}/>}/>
            <Route path="/services" element={<Services t={t} services={services}/>}/>
            <Route path="/add-funds" element={<AddFunds t={t} deposits={deposits} setDeposits={setDeposits} paymentSettings={paymentSettings} user={user} notify={notify}/>}/>
            <Route path="/transactions" element={<Transactions t={t} user={user} isAdmin={profile?.role === "admin"} notify={notify}/>}/>
            <Route path="/support" element={<Support t={t} user={user} notify={notify}/>}/>
            <Route path="/settings" element={<SettingsPage t={t} profile={profile} user={user} notify={notify}/>}/>
            <Route path="/admin" element={<Admin t={t} orders={orders} setOrders={setOrders} services={services} setServices={setServices} paymentSettings={paymentSettings} setPaymentSettings={setPaymentSettings} isAdmin={profile?.role === "admin"} notify={notify}/>}/>
            <Route path="*" element={<Overview t={t} displayName={displayName} balance={balance} orders={orders} notify={notify}/>}/>
          </Routes>}
        <footer className="mt-12 flex flex-col justify-between gap-2 border-t border-line/70 pt-5 text-xs text-slate-600 sm:flex-row"><span>© {new Date().getFullYear()} BD BOOST. All rights reserved.</span><span>Built for legitimate marketing & promotion services.</span></footer>
      </main>
    </div>
    <WhatsAppButton lang={lang}/>
    {toast&&<div className="fixed bottom-24 right-5 z-[70] max-w-sm rounded-xl border border-brand/40 bg-panel px-4 py-3 text-sm shadow-glow">{toast}</div>}
  </div>
}

function Sidebar({t,menu,setMenu,isAdmin,user,signOut}){
  const items = [
    ["/",LayoutDashboard,t.overview],["/new-order",Plus,t.newOrder],["/orders",ShoppingBag,t.orders],
    ["/services",Boxes,t.services],["/add-funds",Wallet,t.addFunds],["/transactions",CreditCard,t.transactions],
    ["/support",CircleHelp,t.support],["/settings",Settings,t.settings],
    ...(isAdmin ? [["/admin",ShieldCheck,t.admin]] : [])
  ]
  return <>
    {menu&&<div onClick={()=>setMenu(false)} className="fixed inset-0 z-40 bg-black/60 lg:hidden"/>}
    <aside className={`bb-sidebar fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-line bg-[#0d1321] px-4 py-5 transition-transform lg:translate-x-0 ${menu?'translate-x-0':'-translate-x-full'}`}>
      <div className="bb-sidebar-brand mb-9 flex items-center justify-between px-2"><div className="flex items-center gap-3"><div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-brand to-amber-700 shadow-glow"><Zap size={21} fill="white"/></div><div><div className="text-lg font-black tracking-wider">BD <span className="text-brand">BOOST</span></div><div className="text-[10px] uppercase tracking-[.22em] text-slate-500">Marketing panel</div></div></div><button onClick={()=>setMenu(false)} className="lg:hidden"><X/></button></div>
      <div className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[.2em] text-slate-600">Workspace</div>
      <nav className="space-y-1">{items.map(([to,Icon,label])=><NavLink onClick={()=>setMenu(false)} key={to} to={to} end={to==='/'} className={({isActive})=>`flex items-center gap-3 rounded-xl px-3 py-3 text-sm transition ${isActive?'bg-brand/15 font-semibold text-white ring-1 ring-brand/25':'text-slate-400 hover:bg-white/5 hover:text-white'}`}><Icon size={18}/>{label}</NavLink>)}</nav>
      <div className="mt-8 rounded-2xl border border-brand/20 bg-gradient-to-br from-brand/15 to-transparent p-4"><div className="mb-2 flex items-center gap-2 text-sm font-semibold"><Sparkles size={16} className="text-brand"/> BD BOOST Pro</div><p className="text-xs leading-5 text-slate-400">Manage legitimate promotion campaigns in one place.</p></div>
      <div className="mt-auto space-y-2 border-t border-line pt-4">
        {user&&<button onClick={signOut} className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-slate-400 hover:bg-white/5"><LogOut size={18}/>{t.signOut}</button>}
      </div>
    </aside>
    <nav className={`bb-mobile-nav ${user?'':'bb-mobile-nav-auth'}`} aria-label="Mobile navigation">
      {items.slice(0,5).map(([to,Icon,label])=><NavLink key={`mobile-${to}`} to={to} end={to==='/'}><Icon size={18}/><span>{label}</span></NavLink>)}
    </nav>
  </>
}

const TRUST_TOTAL=1500
const TRUST_FIRST=['Rahim','Karim','Sajid','Tanvir','Nusrat','Farhana','Shakil','Rubel','Sabbir','Mehedi','Tasnim','Jannat','Arif','Habib','Rakib','Sadia','Mahfuz','Shuvo','Nabila','Rifat','Tamim','Sharmin','Ayesha','Zahid','Faisal','Rumana','Masud','Kamrul','Shirin','Anika','Nayeem','Sohel','Parvez','Mou','Tushar','Riya','Alamin','Sumaiya','Foysal','Lamia','Hasan','Mitu','Jubayer','Orpa','Nahid','Sifat','Rashed','Tithi','Imtiaz','Moushumi']
const TRUST_LAST=['Hossain','Rahman','Islam','Ahmed','Khan','Chowdhury','Uddin','Sarker','Akter','Mia','Das','Roy','Sheikh','Talukder','Mondal','Biswas','Hasan','Karim','Siddique','Alam','Begum','Mahmud','Sultana','Bhuiyan','Pramanik','Majumder','Paul','Ghosh','Howlader','Molla','Khatun','Jahan','Miah','Haque','Ali','Babu','Dewan','Sikder','Mridha','Pathan']
const TRUST_PLACES=['Dhaka','Chattogram','Rajshahi','Khulna','Sylhet','Barishal','Rangpur','Mymensingh','Bogura','Cumilla','Noakhali','Tangail','Gazipur','Narayanganj','Jashore','Cox\u2019s Bazar','Pabna','Dinajpur','Faridpur','Kushtia']
const TRUST_SERVICES=['Page growth','TikTok','Facebook','YouTube','Telegram','Instagram','Web traffic','Spotify','X (Twitter)','LinkedIn']
// Deterministic list of TRUST_TOTAL clients (the real sample ones stay first), so the feed never changes between renders
function buildTrustClients(base){
  let seed=20261204
  const rnd=()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
  const out=base.slice(),used=new Set(base.map(c=>c[0])),F=TRUST_FIRST.length,L=TRUST_LAST.length
  for(let i=0;out.length<TRUST_TOTAL&&i<F*L*2;i++){
    const c=(i*7919)%(F*L),name=TRUST_FIRST[c%F]+' '+TRUST_LAST[Math.floor(c/F)]
    if(used.has(name)) continue
    used.add(name)
    const amount=Math.round((3000+rnd()*52000)/100)*100
    out.push([name,TRUST_PLACES[Math.floor(rnd()*TRUST_PLACES.length)]+' \u00b7 '+TRUST_SERVICES[Math.floor(rnd()*TRUST_SERVICES.length)],'\u09f3'+amount.toLocaleString('en-US'),1+Math.floor(rnd()*3)])
  }
  return out
}
// Client Activity Feed: all clients keep scrolling upward (bottom -> top) in an endless loop; only a small window of rows is in the DOM
function TrustFeed({base}){
  const clients=useMemo(()=>buildTrustClients(base),[base])
  const [start,setStart]=useState(0)
  const trackRef=useRef(null),pausedRef=useRef(false)
  useEffect(()=>{
    const track=trackRef.current
    if(!track||(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)) return
    const SPEED=30 // px per second
    let raf=0,last=0,pos=0,idx=0
    const tick=ts=>{
      const dt=last?Math.min(ts-last,64)/1000:0
      last=ts
      if(!pausedRef.current&&!document.hidden){
        pos+=SPEED*dt
        const first=track.firstElementChild,stepPx=first?first.offsetHeight+8:68
        if(pos>=stepPx){
          const n=Math.floor(pos/stepPx)
          pos-=n*stepPx
          idx=(idx+n)%clients.length
          flushSync(()=>setStart(idx))
        }
        track.style.transform='translate3d(0,'+(-pos)+'px,0)'
      }
      raf=requestAnimationFrame(tick)
    }
    raf=requestAnimationFrame(tick)
    return ()=>cancelAnimationFrame(raf)
  },[clients])
  const rows=[]
  for(let i=0;i<16;i++){
    const k=(start+i)%clients.length,[n,m,a,c]=clients[k]
    rows.push(<div key={k} className="bb-trust-row"><div className="bb-trust-avatar">{n[0]}</div><div className="bb-trust-info"><b>{n}</b><small>{m}</small></div><div className="bb-trust-meta"><b>{a}</b><small><i/> {c} Active Service{c>1?'s':''}</small></div></div>)
  }
  return <div className="bb-trust-feed" onMouseEnter={()=>{pausedRef.current=true}} onMouseLeave={()=>{pausedRef.current=false}}><div ref={trackRef} className="bb-trust-track">{rows}</div></div>
}

function Auth({t,notify}){
  const [mode,setMode]=useState('login'),[email,setEmail]=useState(''),[password,setPassword]=useState(''),[name,setName]=useState(''),[busy,setBusy]=useState(false)
  const googleSignIn=async()=>{
    if(!supabase){notify('লাইভ Supabase সংযোগ প্রয়োজন।');return}
    setBusy(true)
    try{const {error}=await supabase.auth.signInWithOAuth({provider:'google',options:{redirectTo:window.location.origin}});if(error)throw error}
    catch(err){notify(err.message)}finally{setBusy(false)}
  }
  const submit=async e=>{
    e.preventDefault()
    if(!supabase){notify('Demo preview only. Add Supabase keys in .env to enable authentication.');return}
    setBusy(true)
    try{
      if(mode==='login'){
        const {error}=await supabase.auth.signInWithPassword({email,password});if(error)throw error
      }else{
        const {data,error}=await supabase.auth.signUp({email,password,options:{data:{full_name:name}}});if(error)throw error
        if(data.user) await supabase.from('profiles').upsert({id:data.user.id,full_name:name,email})
        notify('Account created. Check your email if confirmation is enabled.')
      }
    }catch(err){notify(err.message)}finally{setBusy(false)}
  }
  const clients=[['Minhaz Uddin','Bogura · Page growth','৳7,200',2],['Imran Khan','Dhaka · TikTok','৳51,500',2],['Mim Das','Noakhali · Facebook','৳8,000',2],['Sumon Ahmed','Chattogram · YouTube','৳45,800',3],['Fatema Begum','Tangail · Telegram','৳18,000',1],['Emon Pramanik','Rajshahi · Instagram','৳13,300',1]]
  const stats=[[Users,'1,200','Trusted Clients'],[Wallet,'৳6.3 Cr','Total Investment'],[Zap,'2,788','Active Services']]
  return <div className="bb-auth-grid">
    <section className="bb-auth-hero">
      <div className="bb-auth-badge"><Sparkles size={14}/> Your marketing workspace</div>
      <h1 className="bb-auth-title">Grow your<br/>business.<br/><span className="gradient-text">Boost your<br/>reach.</span></h1>
      <p className="bb-auth-lead">A clear, simple workspace for legitimate advertising, content promotion and campaign management.</p>
      <ul className="bb-auth-points">{[['01','Transparent','Clear pricing, no hidden fees'],['02','Trackable','Follow every order in real time'],['03','Reliable','Consistent delivery you can trust']].map(x=><li key={x[0]}><span className="bb-auth-num">{x[0]}</span><span><b>{x[1]}</b><small>{x[2]}</small></span></li>)}</ul>
    </section>
    <div className="bb-auth-card bb-auth-signin"><div className="mb-7"><div className="mb-2 text-2xl font-bold">{mode==='login'?t.signIn:t.create}</div><p className="text-sm text-slate-400">{t.loginHint}</p></div>
      <div className="mb-6 grid grid-cols-2 rounded-xl bg-ink p-1"><button onClick={()=>setMode('login')} className={`rounded-lg py-2 text-sm ${mode==='login'?'bg-brand text-white':'text-slate-400'}`}>{t.signIn}</button><button onClick={()=>setMode('register')} className={`rounded-lg py-2 text-sm ${mode==='register'?'bg-brand text-white':'text-slate-400'}`}>{t.create}</button></div>
      <form onSubmit={submit} className="space-y-4">{mode==='register'&&<Field label={t.name} value={name} onChange={setName} placeholder="Your name"/>}<Field label={t.email} value={email} onChange={setEmail} type="email" placeholder="you@example.com"/><Field label={t.password} value={password} onChange={setPassword} type="password" placeholder="••••••••"/><button disabled={busy} className="btn-primary w-full">{busy?'Please wait...':mode==='login'?t.signIn:t.create}<ArrowUpRight size={16}/></button></form>
      <div className="my-5 flex items-center gap-3 text-xs text-slate-500"><span className="h-px flex-1 bg-line"/><span>OR</span><span className="h-px flex-1 bg-line"/></div>
      <button type="button" onClick={googleSignIn} disabled={busy} className="flex w-full items-center justify-center gap-3 rounded-xl border border-line bg-white/[.04] px-4 py-3 text-sm font-semibold text-slate-100 transition hover:border-brand/60 hover:bg-white/[.07]"><Chrome size={18}/> Continue with Google</button>
      {!isConfigured && (
        <div className="mt-5 rounded-xl border border-amber-400/20 bg-amber-400/5 p-3 text-xs leading-5 text-amber-100/80">
          <b>{t.demo}:</b> {t.demoHint}
        </div>
      )}
    </div>

    <aside className="bb-auth-card bb-auth-trust">
      <div className="bb-trust-head"><div><div className="bb-trust-eyebrow"><ShieldCheck size={14}/> Verified activity</div><h2>Trusted Client<br/>Dashboard</h2></div><span className="bb-trust-tag">Sample data</span></div>
      <p className="bb-trust-sub">Businesses and creators growing with BD BOOST</p>
      <div className="bb-trust-stats">{stats.map(([I,v,l])=><div key={l}><I size={16}/><b>{v}</b><small>{l}</small></div>)}</div>
      <div className="bb-trust-feed-head"><span><Activity size={15}/> Client Activity Feed</span><em><i/> LIVE</em></div>
      <TrustFeed base={clients}/>
    </aside>
  </div>
}

function Field({label,value,onChange,placeholder,type='text'}){return <label className="block"><span className="mb-2 block text-xs font-medium text-slate-400">{label}</span><input required value={value} onChange={e=>onChange(e.target.value)} type={type} placeholder={placeholder} className="input"/></label>}
function Heading({eyebrow,title,description,action}){return <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><div className="mb-2 text-xs font-bold uppercase tracking-[.2em] text-brand">{eyebrow}</div><h1 className="text-2xl font-bold sm:text-3xl">{title}</h1>{description&&<p className="mt-2 text-sm text-slate-400">{description}</p>}</div>{action}</div>}
function Stat({label,value,change,Icon}){return <div className="rounded-2xl border border-line bg-panel/80 p-5"><div className="flex items-start justify-between"><span className="text-sm text-slate-400">{label}</span><span className="rounded-xl bg-brand/10 p-2.5 text-brand"><Icon size={19}/></span></div><div className="mt-4 text-2xl font-bold">{value}</div><div className="mt-1 text-xs text-slate-500">{change}</div></div>}
function Overview({t,displayName,balance,orders,notify}){
  const total=orders.length,done=orders.filter(o=>o.status==='Completed').length,active=orders.filter(o=>['Pending','Processing'].includes(o.status)).length
  return <><Heading eyebrow="Workspace / Overview" title={`${t.welcome}, ${displayName}`} description={t.subtitle}/>
    <div className="mb-7 overflow-hidden rounded-3xl border border-brand/25 bg-[radial-gradient(ellipse_at_top_right,rgba(232,184,74,.18),transparent_55%),linear-gradient(110deg,#151d32,#101626)] p-6 sm:p-8"><div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center"><div><div className="text-sm text-slate-400">{t.balance}</div><div className="mt-2 text-4xl font-black">{(balance==null?'…':money(balance))}</div><div className="mt-3 flex items-center gap-2 text-xs text-mint"><CheckCircle2 size={14}/> Account wallet</div></div><div className="flex gap-3"><a className="btn-primary" href="/add-funds"><Plus size={17}/>{t.deposit}</a><a className="btn-secondary" href="/new-order"><ShoppingBag size={17}/>{t.place}</a></div></div></div>
    <div className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><Stat label={t.totalOrders} value={total} change="All time" Icon={Package}/><Stat label={t.inProgress} value={active} change="Pending + processing" Icon={Activity}/><Stat label={t.completed} value={done} change="Successfully completed" Icon={CheckCircle2}/><Stat label={t.revenue} value={money(0)} change="Your spending summary" Icon={ChartNoAxesCombined}/></div>
    <div className="mb-4 flex items-center justify-between"><h2 className="text-lg font-semibold">{t.recent}</h2><a href="/orders" className="text-sm text-brand">{t.viewAll} <ArrowUpRight size={14} className="inline"/></a></div><OrderTable t={t} orders={orders.slice(0,5)}/>
    <div className="mt-7 grid gap-4 md:grid-cols-2"><a href="/new-order" className="group rounded-2xl border border-line bg-panel p-5 hover:border-brand/50"><div className="mb-4 grid h-10 w-10 place-items-center rounded-xl bg-brand/15 text-brand"><Plus/></div><div className="font-semibold">{t.place}</div><p className="mt-1 text-sm text-slate-500">Browse approved services and start a campaign.</p></a><a href="/add-funds" className="group rounded-2xl border border-line bg-panel p-5 hover:border-brand/50"><div className="mb-4 grid h-10 w-10 place-items-center rounded-xl bg-mint/10 text-mint"><Wallet/></div><div className="font-semibold">{t.deposit}</div><p className="mt-1 text-sm text-slate-500">Submit a deposit request for admin review.</p></a></div>
  </>
}
function OrderTable({t,orders}){return <div className="overflow-hidden rounded-2xl border border-line bg-panel"><div className="overflow-x-auto"><table className="w-full min-w-[850px] text-left text-sm"><thead className="bg-white/[.03] text-xs text-slate-500"><tr>{[t.orderId,t.service,t.quantity,'Target URL',t.amount,t.status,'Date'].map(x=><th key={x} className="px-5 py-4 font-medium">{x}</th>)}</tr></thead><tbody className="divide-y divide-line/70">{orders.map((o,i)=><tr key={o.id||i} className="hover:bg-white/[.02]"><td className="px-5 py-4 font-mono text-xs text-brand">{o.id?.slice(0,12)||'—'}</td><td className="px-5 py-4">{o.service||o.services?.name||'Service'}</td><td className="px-5 py-4 tabular-nums">{o.quantity??'—'}</td><td className="max-w-[220px] px-5 py-4">{o.target_url?<a href={o.target_url} target="_blank" rel="noreferrer" className="block truncate text-brand hover:underline">{o.target_url}</a>:'—'}</td><td className="px-5 py-4">{money(o.charge)}</td><td className="px-5 py-4"><span className={`rounded-full px-2.5 py-1 text-xs ${statusClass(o.status)}`}>{o.status||'Pending'}</span></td><td className="px-5 py-4 text-slate-500">{o.created_at?.slice(0,10)||'—'}</td></tr>)}{!orders.length&&<tr><td colSpan="7" className="px-5 py-8 text-center text-slate-500">{t.noData}</td></tr>}</tbody></table></div></div>}
const SERVICE_PLATFORMS = [
  {name:'Facebook', icon:'f'}, {name:'YouTube', icon:'▶'}, {name:'Instagram', icon:'◎'},
  {name:'TikTok', icon:'♪'}, {name:'Telegram', icon:'➤'}, {name:'X (Twitter)', icon:'𝕏'},
  {name:'LinkedIn', icon:'in'}, {name:'Discord', icon:'◈'}, {name:'Spotify', icon:'♫'},
  {name:'Twitch', icon:'▣'}, {name:'SoundCloud', icon:'☁'}, {name:'Web Traffic', icon:'↗'}
]
const PLATFORM_ALIASES = [
  ['Facebook',['facebook']],['YouTube',['youtube']],['Instagram',['instagram']],
  ['TikTok',['tiktok','tik tok']],['Telegram',['telegram']],['X (Twitter)',['twitter','x.com','tweet']],
  ['LinkedIn',['linkedin']],['Discord',['discord']],['Spotify',['spotify']],['Twitch',['twitch']],
  ['SoundCloud',['soundcloud']],['Web Traffic',['web traffic','website traffic','web traffic']]
]
const detectServicePlatform = service => {
  const explicit=String(service?.platform||'').trim()
  if(explicit && explicit!=='Other') return explicit
  const raw=` ${service?.category||''} ${service?.name||''} `.toLowerCase()
  for(const [platform,aliases] of PLATFORM_ALIASES){
    if(aliases.some(alias=>raw.includes(alias))) return platform
  }
  const category=String(service?.category||'').trim()
  if(category && !/^(other|promotion|social media|general|uncategorized)$/i.test(category)){
    return category.split(/\s*(?:[-|:>»/])\s*/)[0].trim() || 'Other'
  }
  return 'Other'
}

// Display-only English labels. Original service/category values remain unchanged in Supabase.
const CATALOG_TRANSLATIONS = [
  ['ফেসবুক','Facebook'],['ইউটিউব','YouTube'],['ইনস্টাগ্রাম','Instagram'],['টিকটক','TikTok'],['টিক টক','TikTok'],
  ['টেলিগ্রাম','Telegram'],['হোয়াটসঅ্যাপ','WhatsApp'],['হোয়াটসঅ্যাপ','WhatsApp'],['লিংকডইন','LinkedIn'],
  ['ফলোয়ার','Followers'],['ফলোয়ার','Followers'],['সাবস্ক্রাইবার','Subscribers'],['সাবস্ক্রাইব','Subscribe'],
  ['লাইক','Likes'],['ভিউ','Views'],['কমেন্ট','Comments'],['শেয়ার','Shares'],['শেয়ার','Shares'],
  ['ওয়াচ টাইম','Watch Time'],['ওয়াচ টাইম','Watch Time'],['ঘণ্টা','Hours'],['ঘন্টা','Hours'],['মিনিট','Minutes'],
  ['পোস্ট','Posts'],['পেজ','Page'],['গ্রুপ','Group'],['চ্যানেল','Channel'],['অ্যাকাউন্ট','Account'],
  ['প্রমোশন','Promotion'],['প্রচার','Promotion'],['বিজ্ঞাপন','Advertising'],['ট্রাফিক','Traffic'],
  ['ওয়েবসাইট','Website'],['ওয়েবসাইট','Website'],['বাংলাদেশ','Bangladesh'],['বিশ্বব্যাপী','Worldwide'],
  ['দ্রুত','Fast'],['গ্যারান্টি','Guaranteed'],['রিফিল','Refill'],['নন ড্রপ','Non-Drop'],
  ['ড্রপ','Drop'],['কাস্টম','Custom'],['সার্ভিস','Service'],['সেবা','Service'],
  ['সকল','All'],['সব','All'],['অন্যান্য','Other'],['নতুন','New'],['পুরাতন','Old'],
  ['উচ্চ মানের','High Quality'],['কম দামে','Low Price'],['প্রতি','Per'],['হাজার','Thousand'],
  ['অর্ডার','Order'],['অর্ডারসমূহ','Orders'],['সক্রিয়','Active'],['নিষ্ক্রিয়','Inactive']
]
const displayCatalogText = value => {
  let text=String(value??'').trim()
  if(!text) return ''
  for(const [bn,en] of CATALOG_TRANSLATIONS) text=text.replaceAll(bn,en)
  return text.replace(/\s+/g,' ').replace(/\s+([,.:|/])/g,'$1').trim()
}
const PLATFORM_BRAND = {
  Facebook:{mark:'f',bg:'#1877F2'},YouTube:{mark:'▶',bg:'#FF0033'},Instagram:{mark:'◎',bg:'#C13584'},
  TikTok:{mark:'♪',bg:'#111827'},Telegram:{mark:'➤',bg:'#229ED9'},'X (Twitter)':{mark:'𝕏',bg:'#111827'},
  LinkedIn:{mark:'in',bg:'#0A66C2'},Discord:{mark:'◈',bg:'#5865F2'},Spotify:{mark:'≋',bg:'#1DB954'},
  Twitch:{mark:'▣',bg:'#9146FF'},SoundCloud:{mark:'☁',bg:'#FF5500'},'Web Traffic':{mark:'↗',bg:'#0F766E'}
}
function PlatformLogo({platform,size='md'}){
  const brand=PLATFORM_BRAND[platform]||{mark:String(platform||'S').slice(0,1).toUpperCase(),bg:'#64748b'}
  const dimensions=size==='sm'?'h-8 w-8 text-sm':'h-11 w-11 text-lg'
  return <span aria-label={`${platform} logo`} title={platform} className={`inline-flex shrink-0 items-center justify-center rounded-xl font-black text-white shadow-sm ${dimensions}`} style={{background:brand.bg}}>{brand.mark}</span>
}
function PlatformPicker({services,selected,onSelect}){
  const counts=services.reduce((acc,s)=>{const p=detectServicePlatform(s);acc[p]=(acc[p]||0)+1;return acc},{})
  return <div className="bb-platform-grid">{SERVICE_PLATFORMS.map(p=><button type="button" key={p.name} onClick={()=>onSelect(selected===p.name?'All':p.name)} className={`bb-platform-chip ${selected===p.name?'is-active':''}`}><span className="bb-platform-icon">{p.icon}</span><span>{p.name}</span><small>{counts[p.name]||0}</small></button>)}</div>
}
function NewOrder({t,services,balance,setBalance,setOrders,user,notify}){
  const [sid,setSid]=useState(''),[quantity,setQuantity]=useState(1),[link,setLink]=useState(''),[busy,setBusy]=useState(false)
  const [platform,setPlatform]=useState('All'),[search,setSearch]=useState(''),[category,setCategory]=useState('All')
  const service=services.find(s=>String(s.id)===String(sid))
  const isPerThousand=service?.provider_id===SMMSUN_PROVIDER_ID
  const charge=service?(isPerThousand ? Number(service.price||0)*Number(quantity||0)/1000 : Number(service.price||0)*Number(quantity||0)):0
  const platformRows=services.filter(s=>platform==='All'||detectServicePlatform(s)===platform)
  const categories=[...new Set([...platformRows].sort((a,b)=>Number(a.sort_order??Number.MAX_SAFE_INTEGER)-Number(b.sort_order??Number.MAX_SAFE_INTEGER)).map(s=>s.category).filter(Boolean))]
  const visibleServices=platformRows.filter(s=>(category==='All'||s.category===category)&&`${s.name||''} ${s.category||''} ${s.provider_service_id||''} ${displayCatalogText(s.name)} ${displayCatalogText(s.category)}`.toLowerCase().includes(search.toLowerCase()))
  const submit=async e=>{
    e.preventDefault()
    if(!service){notify('Select a service first.');return}
    if(!/^https?:\/\//i.test(link)){notify('Please enter a valid https:// target URL.');return}
    if(Number(quantity)<Number(service.min||1)||Number(quantity)>Number(service.max||1000000)){notify(`Quantity must be between ${service.min} and ${service.max}.`);return}
    if(balance==null||charge>balance){notify('Insufficient balance. Add funds first.');return}
    setBusy(true)
    try{
      if(!supabase){notify('Demo mode: connect Supabase to save real orders.');return}
      const {data,error}=await supabase.rpc('create_order',{p_service_id:sid,p_quantity:Number(quantity),p_target_url:link})
      if(error)throw error
      const createdOrder=Array.isArray(data)?data[0]:data?.order||data
      if(createdOrder?.id)setOrders(prev=>[createdOrder,...prev.filter(row=>row.id!==createdOrder.id)])
      let dispatchMessage = 'অর্ডার জমা হয়েছে। Admin এটি ম্যানুয়ালি পরিচালনা করবেন।'
      if(service.mode === 'api' && service.provider_id){
        const isSMMSUN=service.provider_id===SMMSUN_PROVIDER_ID
        if(isSMMSUN){
          const {data:dispatchData,error:dispatchError}=await supabase.functions.invoke('smmsun-order-dispatch',{body:{order_id:createdOrder?.id}})
          if(dispatchError || !dispatchData?.success){
            if(dispatchData?.refunded && createdOrder?.id)setOrders(prev=>prev.map(row=>row.id===createdOrder.id?{...row,status:'Refunded',provider_refund_amount:row.charge}:row))
            dispatchMessage = `SMMSUN অর্ডার গ্রহণ করেনি: ${dispatchData?.error||dispatchError?.message||'অজানা সমস্যা'}। ${dispatchData?.refunded?'অর্ডারের টাকা স্বয়ংক্রিয়ভাবে ফেরত দেওয়া হয়েছে।':'Provider নিশ্চিত করেনি; Admin যাচাই করবেন।'} অর্ডার আবার জমা দেবেন না।`
          } else {
            if(createdOrder?.id)setOrders(prev=>prev.map(row=>row.id===createdOrder.id?{...row,provider_order_id:dispatchData.provider_order_id,status:'Processing',dispatch_state:'submitted',provider_submitted_at:new Date().toISOString()}:row))
            dispatchMessage = `SMMSUN-এ অর্ডার পাঠানো হয়েছে। Provider Order ID: ${dispatchData.provider_order_id}`
          }
        } else if(service.provider_id === A2Z_PROVIDER_ID){
          const {data:dispatchData,error:dispatchError}=await supabase.functions.invoke('a2z-order-dispatch',{body:{order_id:createdOrder?.id}})
          dispatchMessage = dispatchError || !dispatchData?.success
            ? 'অর্ডার জমা হয়েছে, কিন্তু A2Z নিশ্চিতকরণ পাওয়া যায়নি। Admin যাচাই করবেন।'
            : `A2Z-এ অর্ডার পাঠানো হয়েছে। Provider Order ID: ${dispatchData.provider_order_id}`
        }
      }
      const {data:latestProfile,error:balanceError}=await supabase.from('profiles').select('balance').eq('id',user.id).single()
      if(!balanceError && latestProfile)setBalance(Number(latestProfile.balance||0))
      notify(dispatchMessage)
      setLink('');setQuantity(service.min||1)
    }catch(err){notify(err.message)}finally{setBusy(false)}
  }
  return <><Heading eyebrow="Orders / Create" title={t.newOrder} description={t.note}/>
    <div className="mb-5 rounded-2xl border border-line bg-panel p-4 sm:p-5"><div className="mb-3 flex items-center justify-between gap-3"><h2 className="font-semibold">Browse by Platform</h2><button type="button" onClick={()=>{setPlatform('All');setCategory('All');setSearch('')}} className="text-xs text-brand">সব সার্ভিস</button></div><PlatformPicker services={services} selected={platform} onSelect={v=>{setPlatform(v);setCategory('All');setSid('')}}/></div>
    <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.08fr)_minmax(340px,.92fr)]">
      <form onSubmit={submit} className="rounded-2xl border border-line bg-panel overflow-hidden"><div className="bb-order-panel-heading"><div className="flex flex-wrap gap-2"><span className="rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-[#9b651b]">▣ New Order</span><a href="/add-funds" className="rounded-xl bg-[#647b16] px-4 py-2.5 text-sm font-semibold text-white">💰 Add Funds</a></div></div><div className="space-y-4 p-5 sm:p-7">
        <label className="block"><span className="label mb-2 block">Search Services</span><div className="relative flex items-center"><Search size={18} strokeWidth={2.2} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-brand"/><input aria-label="Search services" className="input !h-12 !pl-12 !pr-4" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search by service name or ID..."/></div></label>
        <label className="block"><span className="label mb-2 block">Category</span><select className="input !h-12" value={category} onChange={e=>{setCategory(e.target.value);setSid('')}}><option value="All">All Categories</option>{categories.map(c=><option key={c} value={c}>{displayCatalogText(c)}</option>)}</select></label>
        <div className="block"><div className="mb-2 flex items-center justify-between gap-3"><span className="label">Choose a Service</span><span className="text-xs text-slate-500">{visibleServices.length} available</span></div><div className="max-h-72 space-y-2 overflow-y-auto rounded-xl border border-line bg-black/10 p-2">{visibleServices.map(s=>{const servicePlatform=detectServicePlatform(s);const selected=String(sid)===String(s.id);return <button type="button" key={s.id} onClick={()=>{setSid(String(s.id));setQuantity(s.min||s.min_quantity||1)}} className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left transition ${selected?'border-brand/60 bg-brand/10 shadow-sm':'border-transparent bg-white/[.025] hover:border-line hover:bg-white/[.05]'}`}><PlatformLogo platform={servicePlatform} size="sm"/><span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold text-slate-100">{s.provider_service_id?`${s.provider_service_id} · `:''}{displayCatalogText(s.name)}</span><span className="mt-1 block truncate text-xs text-slate-500">{displayCatalogText(s.category||servicePlatform)}</span></span><span className={`shrink-0 rounded-lg px-2.5 py-1 text-xs font-semibold ${selected?'bg-brand text-white':'bg-white/5 text-slate-400'}`}>{selected?'Selected':'Select'}</span></button>})}{!visibleServices.length&&<p className="px-3 py-8 text-center text-sm text-amber-200">No services found. Try another search or category.</p>}</div></div>
        {service&&<div className="rounded-2xl border border-brand/25 bg-gradient-to-br from-brand/10 to-transparent p-4 sm:p-5"><div className="mb-3 flex items-center justify-between gap-2"><div className="font-semibold">Service Details</div><span className="rounded-full bg-brand/10 px-3 py-1 text-[11px] font-semibold text-brand">{service.mode==='api'?t.api:t.manual}</span></div><div className="flex items-center gap-3"><PlatformLogo platform={detectServicePlatform(service)}/><div className="min-w-0"><div className="font-semibold leading-5">{displayCatalogText(service.name)}</div><div className="mt-1 text-xs text-slate-400">{detectServicePlatform(service)} · {displayCatalogText(service.category||'—')}</div></div></div>{service.description&&<p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-300">{displayCatalogText(service.description)}</p>}<div className="mt-4 grid grid-cols-2 gap-2 text-xs sm:grid-cols-3"><div className="rounded-xl bg-black/15 p-3"><span className="text-slate-500">Minimum</span><div className="mt-1 font-semibold">{service.min??service.min_quantity??1}</div></div><div className="rounded-xl bg-black/15 p-3"><span className="text-slate-500">Maximum</span><div className="mt-1 font-semibold">{service.max??service.max_quantity??'—'}</div></div><div className="col-span-2 rounded-xl bg-black/15 p-3 sm:col-span-1"><span className="text-slate-500">Price</span><div className="mt-1 font-semibold">{money(service.price)} {isPerThousand?' / 1,000':' / unit'}</div></div></div></div>}
        <label className="block"><span className="label">Link</span><input className="input" value={link} onChange={e=>setLink(e.target.value)} placeholder="https://..." required/></label>
        <label className="block"><span className="label">Quantity</span><input className="input" type="number" min={service?.min||1} max={service?.max||1000000} step="1" value={quantity} onChange={e=>setQuantity(e.target.value)} required/>{service&&<p className="mt-2 text-xs text-brand">Min: {service.min??service.min_quantity??1} - Max: {service.max??service.max_quantity??'—'}</p>}</label>
        <div><span className="label">Charge</span><div className="input flex items-center font-semibold text-brand">{money(charge)}</div><p className="mt-1 text-[11px] text-slate-500">{isPerThousand?'প্রতি ১,০০০ ইউনিট হিসেবে হিসাব':'প্রতি ইউনিট হিসেবে হিসাব'}</p></div>
        <button disabled={busy||!service||!link||Number(quantity)<Number(service?.min||1)||Number(quantity)>Number(service?.max||1000000)} className="btn-primary mt-2 w-full">{busy?'Submitting...':'Submit'}<ArrowUpRight size={16}/></button>
      </div></form>
      <div className="space-y-5"><div className="rounded-2xl border border-line bg-panel p-5"><div className="text-sm text-slate-400">{t.balance}</div><div className="mt-2 text-2xl font-bold">{(balance==null?'…':money(balance))}</div><a href="/add-funds" className="mt-3 inline-flex items-center gap-2 text-sm text-brand">{t.deposit}<ArrowUpRight size={14}/></a><div className="mt-4 flex justify-between border-t border-line pt-4 text-sm"><span className="text-slate-400">Order Charge</span><strong className="text-brand">{money(charge)}</strong></div></div></div>
    </div></>
}
function Orders({t,orders}){return <><Heading eyebrow="Orders / History" title={t.orders} description="Track every order and its latest status."/><OrderTable t={t} orders={orders}/></>}
function Services({t,services}){
  const [platform,setPlatform]=useState('All'),[search,setSearch]=useState(''),[category,setCategory]=useState('All')
  const rows=services.filter(s=>(platform==='All'||detectServicePlatform(s)===platform)&&`${s.name||''} ${s.category||''} ${s.provider_service_id||''} ${displayCatalogText(s.name)} ${displayCatalogText(s.category)}`.toLowerCase().includes(search.toLowerCase()))
  const categories=[...new Set([...rows].sort((a,b)=>Number(a.sort_order??Number.MAX_SAFE_INTEGER)-Number(b.sort_order??Number.MAX_SAFE_INTEGER)).map(s=>s.category).filter(Boolean))]
  const filtered=rows.filter(s=>category==='All'||s.category===category)
  return <><Heading eyebrow="Catalog" title={t.catalog} description={t.catalogHint}/><div className="mb-5 rounded-2xl border border-line bg-panel p-4 sm:p-5"><PlatformPicker services={services} selected={platform} onSelect={v=>{setPlatform(v);setCategory('All')}}/><div className="mt-4 grid gap-3 md:grid-cols-[minmax(0,1fr)_260px]"><div className="relative flex items-center"><Search size={18} strokeWidth={2.2} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-brand"/><input aria-label="Search services" className="input !h-12 !pl-12" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search services by name or ID..."/></div><select aria-label="Filter by category" className="input !h-12" value={category} onChange={e=>setCategory(e.target.value)}><option value="All">All Categories</option>{categories.map(c=><option key={c} value={c}>{displayCatalogText(c)}</option>)}</select></div></div><div className="mb-4 flex items-center justify-between gap-3"><span className="text-sm text-slate-400">{filtered.length} services found</span><span className="text-xs text-slate-500">Browse the catalog</span></div><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{filtered.map(s=><div key={s.id} className="group rounded-2xl border border-line bg-panel p-4 transition duration-200 hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-lg hover:shadow-black/20 sm:p-5"><div className="mb-4 flex items-start justify-between gap-3"><div className="flex min-w-0 items-center gap-3"><PlatformLogo platform={detectServicePlatform(s)}/><div className="min-w-0"><span className="block truncate text-xs font-semibold text-brand">{detectServicePlatform(s)}</span><span className="mt-1 block truncate text-[11px] text-slate-500">{displayCatalogText(s.category||'General')}</span></div></div><span className="shrink-0 rounded-full bg-white/[.05] px-2.5 py-1 text-[10px] text-slate-400">{s.mode==='api'?t.api:t.manual}</span></div><h3 className="min-h-10 text-sm font-semibold leading-5 text-slate-100">{displayCatalogText(s.name)}</h3><div className="mt-4 flex items-end justify-between gap-3 border-t border-line/80 pt-4"><div className="min-w-0"><div className="text-[11px] text-slate-500">{s.provider_id===SMMSUN_PROVIDER_ID?'Price per 1,000':t.price}</div><div className="mt-1 text-lg font-bold text-brand">{money(s.price)}</div></div><a href="/new-order" className="btn-secondary shrink-0 !px-3 !py-2 text-xs">{t.place}<ArrowUpRight size={14}/></a></div></div>)}</div>{!filtered.length&&<div className="rounded-2xl border border-line bg-panel p-8 text-center text-slate-400">No services found. Try another search or category.</div>}</>
}
function AddFunds({t,deposits,setDeposits,paymentSettings,user,notify}){
  const [method,setMethod]=useState('bKash'),[amount,setAmount]=useState('500'),[trx,setTrx]=useState(''),[sender,setSender]=useState('')
  const selectedPayment=paymentSettings.find(item=>item.method===method)
  const submit=async e=>{e.preventDefault();if(!selectedPayment?.account_number?.trim()){notify('এই পেমেন্ট পদ্ধতির নম্বর এখনো Admin যোগ করেননি।');return}if(Number(amount)<100){notify('Minimum deposit is BDT 100.');return}if(!trx.trim()){notify('Enter the transaction ID.');return}
    try{if(supabase){const {error}=await supabase.from('deposit_requests').insert({user_id:user.id,method,amount:Number(amount),transaction_id:trx,sender_number:sender,status:'Pending'});if(error)throw error}
      setDeposits(p=>[{method,amount,transaction_id:trx,status:'Pending',created_at:new Date().toISOString()},...p]);setTrx('');notify('Deposit request sent for admin review.')
    }catch(err){notify(err.message)}
  }
  return <><Heading eyebrow="Wallet / Deposit" title={t.addFunds} description="Admin-এর দেওয়া নম্বরে পেমেন্ট করে যাচাইয়ের জন্য অনুরোধ জমা দিন।"/><div className="grid gap-6 lg:grid-cols-[1fr_340px]"><form onSubmit={submit} className="rounded-2xl border border-line bg-panel p-6"><label className="mb-5 block"><span className="label">{t.payment}</span><select className="input" value={method} onChange={e=>setMethod(e.target.value)}>{['bKash','Nagad','Rocket'].map(x=><option key={x}>{x}</option>)}</select></label><div className="mb-5 rounded-xl border border-brand/20 bg-brand/5 p-4"><div className="text-xs text-slate-400">{method} পেমেন্ট নম্বর</div><div className="mt-1 text-lg font-bold">{selectedPayment?.account_number||'এখনো সেট করা হয়নি'}</div><p className="mt-2 text-xs leading-5 text-slate-400">{selectedPayment?.instructions||'Admin-এর নির্দেশনা এখনো যোগ করা হয়নি।'}</p></div><Field label={t.amountLabel} value={amount} onChange={setAmount} type="number" placeholder="500"/><div className="mt-5"><Field label="Sender mobile number" value={sender} onChange={setSender} placeholder="01XXXXXXXXX"/></div><div className="mt-5"><Field label={t.trx} value={trx} onChange={setTrx} placeholder="Enter transaction ID"/></div><button disabled={!selectedPayment?.account_number?.trim()} className="btn-primary mt-6 w-full disabled:cursor-not-allowed disabled:opacity-40">{t.submitDeposit}<ArrowUpRight size={16}/></button></form><div className="rounded-2xl border border-line bg-panel p-5"><div className="mb-2 font-semibold">Payment instructions</div><p className="text-sm leading-6 text-slate-400">পেমেন্ট করার আগে নম্বরটি ভালোভাবে মিলিয়ে নিন। টাকা পাঠানোর পর Transaction ID সংরক্ষণ করে ডিপোজিট অনুরোধ জমা দিন। Admin যাচাই করার পরই ব্যালেন্স যোগ হবে।</p><div className="mt-5 rounded-xl border border-amber-400/20 bg-amber-400/5 p-3 text-xs text-amber-100/80">কোনো নম্বর না দেখালে টাকা পাঠাবেন না।</div></div></div></>
}
function Transactions({t,user,isAdmin,notify}){
  const [rows,setRows]=useState([])
  const [depositRows,setDepositRows]=useState([])
  const [loading,setLoading]=useState(true)
  useEffect(()=>{
    let alive=true
    if(!supabase||!user){setRows([]);setDepositRows([]);setLoading(false);return}
    ;(async()=>{
      setLoading(true)
      const [walletResult,depositResult]=await Promise.all([
        supabase.from('wallet_transactions').select('*').order('created_at',{ascending:false}).limit(200),
        supabase.from('deposit_requests').select('id,user_id,amount,method,transaction_id,status,created_at').eq('user_id',user.id).order('created_at',{ascending:false}).limit(100)
      ])
      if(!alive)return
      if(walletResult.error){notify('Transaction history: '+walletResult.error.message);setRows([])}
      else setRows(walletResult.data||[])
      if(depositResult.error){
        setDepositRows([])
        notify('Deposit history load: '+depositResult.error.message)
      }else setDepositRows(depositResult.data||[])
      setLoading(false)
    })()
    return ()=>{alive=false}
  },[user?.id])
  const depositStatusClass=status=>status==='Approved'?'bg-mint/10 text-mint':status==='Rejected'?'bg-red-400/10 text-red-300':'bg-amber-400/10 text-amber-200'
  return <><Heading eyebrow="Wallet / Activity" title={t.transactions} description={isAdmin?'আপনার অ্যাকাউন্টের ব্যালেন্স লেনদেন ও ডিপোজিটের অবস্থা।':'আপনার ব্যালেন্স লেনদেন এবং সব ডিপোজিট অনুরোধের অবস্থা।'}/><div className="space-y-6">
    <div className="rounded-2xl border border-line bg-panel p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2"><h2 className="font-semibold">Deposit request history · ডিপোজিটের ইতিহাস</h2><span className="text-xs text-slate-500">{depositRows.length} requests</span></div>
      {loading?<p className="py-6 text-center text-sm text-slate-500">ডিপোজিটের হিসাব লোড হচ্ছে...</p>:<div className="space-y-3">{depositRows.map(row=><div key={`deposit-${row.id}`} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line p-4 text-sm"><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${depositStatusClass(row.status)}`}>{row.status==='Approved'?'Approved · অনুমোদিত':row.status==='Rejected'?'Rejected · বাতিল':'Pending · অপেক্ষমাণ'}</span><span className="font-medium">{row.method||'Deposit'} · ডিপোজিট</span></div><div className="mt-2 text-xs text-slate-500">Transaction ID: {row.transaction_id||'—'}</div><div className="mt-1 text-xs text-slate-500">{row.created_at?new Date(row.created_at).toLocaleString():'—'}</div></div><div className="text-right font-bold">{money(row.amount)}</div></div>)}{!depositRows.length&&<p className="py-6 text-center text-sm text-slate-500">এখনো কোনো ডিপোজিট অনুরোধ নেই।</p>}</div>}
    </div>
    <div className="rounded-2xl border border-line bg-panel p-5"><div className="mb-4 flex flex-wrap items-center justify-between gap-2"><h2 className="font-semibold">Wallet transaction history · ব্যালেন্স লেনদেন</h2><span className="text-xs text-slate-500">{rows.length} records</span></div>{loading?<p className="py-8 text-center text-sm text-slate-500">লেনদেনের হিসাব লোড হচ্ছে...</p>:<div className="space-y-3">{rows.map(row=><div key={row.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line p-4 text-sm"><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${row.transaction_type==='credit'?'bg-mint/10 text-mint':'bg-red-400/10 text-red-300'}`}>{row.transaction_type==='credit'?'টাকা যোগ':'টাকা খরচ / বিয়োগ'}</span><span className="font-medium">{row.description||'Wallet balance update'}</span></div><div className="mt-2 text-xs text-slate-500">{row.created_at?new Date(row.created_at).toLocaleString():'—'}</div>{isAdmin&&<div className="mt-1 break-all text-[10px] text-slate-600">Customer ID: {row.user_id}</div>}<div className="mt-1 text-xs text-slate-500">আগের ব্যালেন্স: {money(row.balance_before)} → পরের ব্যালেন্স: {money(row.balance_after)}</div></div><div className={`text-right font-bold ${row.transaction_type==='credit'?'text-mint':'text-red-300'}`}>{row.transaction_type==='credit'?'+':'−'}{money(row.amount)}</div></div>)}{!rows.length&&<p className="py-8 text-center text-sm text-slate-500">এখনো কোনো ব্যালেন্স লেনদেনের রেকর্ড নেই। নতুন টাকা যোগ, বিয়োগ, ডিপোজিট অনুমোদন বা অর্ডার করলে এখানে দেখা যাবে।</p>}</div>}</div>
  </div></>
}
function Support({t,user,notify}){
  const [subject,setSubject]=useState(''),[message,setMessage]=useState('')
  const [tickets,setTickets]=useState([]),[loading,setLoading]=useState(false),[sending,setSending]=useState(false)
  const loadTickets=async()=>{
    if(!supabase||!user?.id)return
    setLoading(true)
    try{
      const {data,error}=await supabase.from('support_tickets').select('*').eq('user_id',user.id).order('created_at',{ascending:false}).limit(100)
      if(error)throw error
      setTickets(data||[])
    }catch(err){notify('Support history load: '+(err.message||'অজানা সমস্যা'))}
    finally{setLoading(false)}
  }
  useEffect(()=>{loadTickets()},[user?.id])
  const submit=async e=>{
    e.preventDefault()
    if(!subject.trim()||!message.trim()){notify('Subject এবং message লিখুন।');return}
    setSending(true)
    try{
      if(!supabase)throw new Error('লাইভ Supabase সংযোগ প্রয়োজন।')
      const {error}=await supabase.from('support_tickets').insert({user_id:user.id,subject:subject.trim(),message:message.trim()})
      if(error)throw error
      setSubject('');setMessage('')
      await loadTickets()
      notify('Support ticket submitted.')
    }catch(err){notify(err.message||'Support ticket জমা হয়নি।')}
    finally{setSending(false)}
  }
  return <>
    <Heading eyebrow="Help center" title={t.support} description={t.supportHint}/>
    <form onSubmit={submit} className="max-w-2xl rounded-2xl border border-line bg-panel p-6">
      <Field label="Subject" value={subject} onChange={setSubject} placeholder="How can we help?"/>
      <label className="mt-5 block"><span className="label">{t.message}</span><textarea className="input min-h-36" required value={message} onChange={e=>setMessage(e.target.value)} placeholder="Write your message..."/></label>
      <button disabled={sending} className="btn-primary mt-5 disabled:opacity-50">{sending?'পাঠানো হচ্ছে...':t.send}<ArrowUpRight size={16}/></button>
    </form>
    <div className="mt-6 max-w-2xl rounded-2xl border border-line bg-panel p-5">
      <div className="mb-4 flex items-center justify-between gap-3"><h2 className="font-semibold">আমার Support Tickets</h2><button type="button" onClick={loadTickets} disabled={loading} className="btn-secondary !px-3 !py-2 text-xs">{loading?'লোড হচ্ছে...':'রিফ্রেশ'}</button></div>
      {loading?<p className="py-6 text-center text-sm text-slate-500">Ticket লোড হচ্ছে...</p>:<div className="space-y-3">{tickets.map(ticket=><div key={ticket.id} className="rounded-xl border border-line p-4"><div className="flex flex-wrap items-start justify-between gap-2"><div className="font-semibold">{ticket.subject}</div><span className={`rounded-full px-2.5 py-1 text-xs ${ticket.status==='Answered'?'bg-mint/10 text-mint':ticket.status==='Closed'?'bg-white/10 text-slate-300':'bg-amber-400/10 text-amber-200'}`}>{ticket.status||'Open'}</span></div><div className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-300">{ticket.message}</div><div className="mt-2 text-xs text-slate-500">{ticket.created_at?new Date(ticket.created_at).toLocaleString():'—'}</div>{ticket.admin_reply&&<div className="mt-3 rounded-xl border border-mint/20 bg-mint/5 p-3"><div className="mb-1 text-xs font-semibold text-mint">BD BOOST Support-এর উত্তর {ticket.replied_at?`· ${new Date(ticket.replied_at).toLocaleString()}`:''}</div><div className="whitespace-pre-wrap text-sm leading-6 text-slate-200">{ticket.admin_reply}</div></div>}</div>)}{!tickets.length&&<p className="py-6 text-center text-sm text-slate-500">এখনো কোনো Support Ticket নেই।</p>}</div>}
    </div>
  </>
}
function SettingsPage({t,profile,user,notify}){
  const [name,setName]=useState(profile?.full_name||'')
  const [newPassword,setNewPassword]=useState('')
  const [confirmPassword,setConfirmPassword]=useState('')
  const [passwordBusy,setPasswordBusy]=useState(false)
  const [profileBusy,setProfileBusy]=useState(false)

  const save=async e=>{
    e.preventDefault()
    setProfileBusy(true)
    try{
      if(!supabase) throw new Error('Supabase সংযোগ পাওয়া যায়নি। আগে .env সেটিংস পরীক্ষা করুন।')
      const {error}=await supabase.from('profiles').update({full_name:name}).eq('id',user.id)
      if(error)throw error
      notify('Profile updated.')
    }catch(err){notify(err.message)}
    finally{setProfileBusy(false)}
  }

  const changePassword=async e=>{
    e.preventDefault()
    if(!supabase){notify('Supabase সংযোগ পাওয়া যায়নি।');return}
    if(newPassword.length<8){notify('নতুন পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে।');return}
    if(newPassword!==confirmPassword){notify('নতুন পাসওয়ার্ড দুটি মিলছে না।');return}
    setPasswordBusy(true)
    try{
      const {error}=await supabase.auth.updateUser({password:newPassword})
      if(error)throw error
      setNewPassword('')
      setConfirmPassword('')
      notify('পাসওয়ার্ড সফলভাবে পরিবর্তন হয়েছে।')
    }catch(err){notify(err.message)}
    finally{setPasswordBusy(false)}
  }

  return <><Heading eyebrow="Account" title={t.settings}/>
    <div className="max-w-xl space-y-5">
      <form onSubmit={save} className="rounded-2xl border border-line bg-panel p-6">
        <h2 className="mb-4 font-semibold">Profile · প্রোফাইল</h2>
        <Field label={t.name} value={name} onChange={setName} placeholder="Your full name"/>
        <div className="mt-5"><Field label={t.email} value={user.email} onChange={()=>{}} type="email"/></div>
        <button disabled={profileBusy} className="btn-primary mt-6 disabled:opacity-50">{profileBusy?'Saving...':t.save}</button>
      </form>

      <form onSubmit={changePassword} className="rounded-2xl border border-line bg-panel p-6">
        <h2 className="font-semibold">Change Password · পাসওয়ার্ড পরিবর্তন</h2>
        <p className="mt-1 mb-5 text-sm text-slate-400">নতুন পাসওয়ার্ড দিন এবং নিশ্চিত করতে আবার লিখুন। কমপক্ষে ৮ অক্ষর হতে হবে।</p>
        <label className="block text-sm text-slate-300">New Password · নতুন পাসওয়ার্ড
          <input className="input mt-2" type="password" autoComplete="new-password" minLength={8} required value={newPassword} onChange={e=>setNewPassword(e.target.value)} placeholder="কমপক্ষে ৮ অক্ষর"/>
        </label>
        <label className="mt-4 block text-sm text-slate-300">Confirm New Password · নতুন পাসওয়ার্ড নিশ্চিত করুন
          <input className="input mt-2" type="password" autoComplete="new-password" minLength={8} required value={confirmPassword} onChange={e=>setConfirmPassword(e.target.value)} placeholder="আবার নতুন পাসওয়ার্ড লিখুন"/>
        </label>
        <button disabled={passwordBusy} className="btn-primary mt-6 disabled:opacity-50">{passwordBusy?'Updating...':'Update Password · পাসওয়ার্ড পরিবর্তন করুন'}</button>
      </form>
    </div>
  </>
}
function Admin({t,orders,setOrders,services,setServices,paymentSettings,setPaymentSettings,isAdmin,notify}){
  const [newName,setNewName]=useState(''),[platform,setPlatform]=useState('Facebook'),[price,setPrice]=useState('150')
  const [customers,setCustomers]=useState([]),[customerSearch,setCustomerSearch]=useState(''),[customerLoading,setCustomerLoading]=useState(false)
  const [balanceAmounts,setBalanceAmounts]=useState({}),[balanceBusy,setBalanceBusy]=useState('')
  const [paymentDraft,setPaymentDraft]=useState(paymentSettings)
  const [deposits,setDeposits]=useState([])
  const [depositBusy,setDepositBusy]=useState('')
  const [supportTickets,setSupportTickets]=useState([])
  const [supportLoading,setSupportLoading]=useState(false)
  const [supportBusy,setSupportBusy]=useState('')
  const [supportReplies,setSupportReplies]=useState({})
  const [providerStatusBusy,setProviderStatusBusy]=useState('')
  const [refundBusy,setRefundBusy]=useState('')
  const [providerLoading,setProviderLoading]=useState(false)
  const [providerServices,setProviderServices]=useState([])
  const [selectedProviderIds,setSelectedProviderIds]=useState([])
  const [providerRetailPrice,setProviderRetailPrice]=useState('150')
  const [providerImporting,setProviderImporting]=useState(false)
  const [usdBdtRate,setUsdBdtRate]=useState('125.416')
  const [smmsunImportBusy,setSmmsunImportBusy]=useState(false)
  const [smmsunSyncBusy,setSmmsunSyncBusy]=useState(false)
  const [providerBalance,setProviderBalance]=useState(null)
  const [providerRateFetchedAt,setProviderRateFetchedAt]=useState(null)
  const [providerActive,setProviderActive]=useState(false)
  const [providerToggleBusy,setProviderToggleBusy]=useState(false)
  const [providerSyncing,setProviderSyncing]=useState(false)
  const [managedServices,setManagedServices]=useState([])
  const [serviceSearch,setServiceSearch]=useState('')
  const [editingServiceId,setEditingServiceId]=useState('')
  const [serviceDraft,setServiceDraft]=useState({name:'',price:'',min_quantity:'1',max_quantity:'100000',is_active:false,pricing_mode:'manual'})
  const [serviceSaving,setServiceSaving]=useState(false)
  const [reportOrders,setReportOrders]=useState([])
  const [reportLoading,setReportLoading]=useState(false)
  const loadSMMSUNRateSyncState=async()=>{
    if(!supabase)return
    const {data,error}=await supabase.rpc('admin_get_smmsun_rate_sync_state')
    if(error){console.warn('SMMSUN sync state:',error.message);return}
    if(data?.last_synced_at)setProviderRateFetchedAt(data.last_synced_at)
  }
  const testSMMSUNProvider=async()=>{
    if(!supabase){notify('লাইভ Supabase সংযোগ প্রয়োজন।');return}
    setProviderLoading(true)
    try{
      const {data,error}=await supabase.functions.invoke('smmsun-provider',{body:{}})
      if(error)throw error
      if(!data?.success)throw new Error(data?.error||'SMMSUN provider request failed.')
      setProviderServices(Array.isArray(data.services)?data.services:[])
      setProviderBalance(data.balance||null)
      setProviderRateFetchedAt(new Date().toISOString())
      notify(`SMMSUN থেকে ${Array.isArray(data.services)?data.services.length:0}টি সার্ভিস পাওয়া গেছে।`)
    }catch(err){notify(err.message||'SMMSUN provider request failed.')}
    finally{setProviderLoading(false)}
  }
  useEffect(()=>{
    if(!isAdmin||!supabase)return
    supabase.rpc('admin_get_usd_bdt_rate').then(({data,error})=>{
      if(!error&&data)setUsdBdtRate(String(data))
    })
    supabase.rpc('admin_get_smmsun_provider_state').then(({data,error})=>{
      if(!error)setProviderActive(Boolean(data))
    })
    loadSMMSUNRateSyncState()
  },[isAdmin])
  const toggleSMMSUNProvider=async()=>{
    if(!window.confirm(providerActive?'SMMSUN Provider বন্ধ করলে নতুন অর্ডার পাঠানো বন্ধ হবে। বন্ধ করবেন?':'SMMSUN Provider চালু করলে Active SMMSUN সার্ভিসের অর্ডার Provider-এ যাবে। নিশ্চিত?'))return
    setProviderToggleBusy(true)
    try{
      const {data,error}=await supabase.rpc('admin_set_smmsun_provider_active',{p_active:!providerActive})
      if(error)throw error
      setProviderActive(Boolean(data))
      notify(Boolean(data)?'SMMSUN Provider চালু হয়েছে।':'SMMSUN Provider বন্ধ হয়েছে।')
    }catch(err){notify('Provider Status পরিবর্তন হয়নি: '+err.message)}
    finally{setProviderToggleBusy(false)}
  }
  const saveUsdBdtRate=async()=>{
    const value=Number(usdBdtRate)
    if(!Number.isFinite(value)||value<=0){notify('সঠিক USD/BDT রেট লিখুন।');return}
    const {data,error}=await supabase.rpc('admin_save_usd_bdt_rate',{p_rate:value})
    if(error){notify('রেট সংরক্ষণ হয়নি: '+error.message);return}
    setUsdBdtRate(String(data||value));notify('USD/BDT রেট সংরক্ষণ হয়েছে।')
  }
  const deactivateDemoServices=async()=>{
    if(!window.confirm('নাম/ক্যাটাগরিতে Demo লেখা থাকা চালু সার্ভিসগুলো কাস্টমারদের তালিকা থেকে বন্ধ হবে। অর্ডার/ইতিহাস মুছে যাবে না। এগোবেন?'))return
    try{
      const {data,error}=await supabase.rpc('admin_deactivate_demo_services')
      if(error)throw error
      const [{data:allRows,error:allError},{data:activeRows,error:activeError}]=await Promise.all([
        fetchAllServiceRows(()=>supabase.from('services').select('*').order('name')),
        fetchAllServiceRows(()=>supabase.from('services').select('*').eq('is_active',true).order('sort_order'))
      ])
      if(allError)throw allError
      if(activeError)throw activeError
      setManagedServices(allRows||[])
      setServices((activeRows||[]).map(normalizeService))
      notify(`${Number(data)||0}টি Demo সার্ভিস বন্ধ করা হয়েছে। পুরোনো অর্ডার অক্ষত আছে।`)
    }catch(err){notify('Demo সার্ভিস বন্ধ হয়নি: '+err.message)}
  }
  const importSMMSUNServices=async()=>{
    if(!supabase){notify('লাইভ Supabase সংযোগ প্রয়োজন।');return}
    const fx=Number(usdBdtRate)
    if(!Number.isFinite(fx)||fx<=0){notify('সঠিক USD থেকে BDT রেট লিখুন।');return}
    const chosen=selectedProviderIds.length?providerServices.filter(x=>selectedProviderIds.includes(String(x.service))):providerServices
    const valid=[...new Map(chosen.filter(x=>x.service!==undefined&&String(x.service).trim()!==''&&Number.isFinite(Number(x.rate))&&Number(x.rate)>=0).map(x=>[String(x.service),x])).values()]
    if(!valid.length){notify('ইমপোর্ট করার মতো সার্ভিস পাওয়া যায়নি।');return}
    if(!window.confirm(`${valid.length}টি SMMSUN সার্ভিস ডেটাবেজে যুক্ত/আপডেট হবে এবং সব SMMSUN সার্ভিস Customer Catalog-এ চালু হবে। এগোবেন?`))return
    setSmmsunImportBusy(true)
    try{
      const payload=valid.map(x=>({
        service:String(x.service),name:String(x.name||`SMMSUN Service ${x.service}`),
        platform:String(x.platform||'Other'),category:String(x.category||'Uncategorized').trim()||'Uncategorized',
        description:String(x.description||''),rate:Number(x.rate),sort_order:providerServices.findIndex(row=>String(row.service)===String(x.service))+1,
        min:Number(x.min)||1,max:Number(x.max)||100000
      }))
      // Send manageable batches so a large provider catalog is not lost to one oversized RPC request.
      let importedCount=0
      const batchSize=150
      for(let offset=0;offset<payload.length;offset+=batchSize){
        const batch=payload.slice(offset,offset+batchSize)
        const {data,error}=await supabase.rpc('admin_import_smmsun_services',{p_services:batch,p_usd_bdt:fx})
        if(error)throw new Error(`Batch ${Math.floor(offset/batchSize)+1} failed: ${error.message}`)
        importedCount+=Number(data)||0
      }
      const [{data:allRows,error:allError},{data:activeRows,error:activeError}]=await Promise.all([
        fetchAllServiceRows(()=>supabase.from('services').select('*').order('name')),
        fetchAllServiceRows(()=>supabase.from('services').select('*').eq('is_active',true).order('sort_order'))
      ])
      if(allError)throw allError
      if(activeError)throw activeError
      setManagedServices(allRows||[])
      setServices((activeRows||[]).map(normalizeService))
      setSelectedProviderIds([])
      notify(`${importedCount}টি SMMSUN সার্ভিস ক্যাটালগে যুক্ত/আপডেট হয়েছে। সব SMMSUN সার্ভিস চালু করা হয়েছে।`)
    }catch(err){notify('SMMSUN সার্ভিস ইমপোর্ট হয়নি: '+(err.message||'অজানা সমস্যা'))}
    finally{setSmmsunImportBusy(false)}
  }
  const syncSMMSUNPrices=async()=>{
    if(!supabase){notify('লাইভ Supabase সংযোগ প্রয়োজন।');return}
    const fx=Number(usdBdtRate)
    if(!Number.isFinite(fx)||fx<=0){notify('সঠিক USD থেকে BDT রেট লিখুন।');return}
    if(!window.confirm('SMMSUN থেকে সার্ভারের মাধ্যমে সর্বশেষ সব Rate আনা হবে। Auto Pricing আপডেট হবে; Manual Price, অন্য Provider এবং সার্ভিসের Active/Inactive অবস্থা অপরিবর্তিত থাকবে। এগোবেন?'))return
    setSmmsunSyncBusy(true)
    try{
      const {error:rateSaveError}=await supabase.rpc('admin_save_usd_bdt_rate',{p_rate:fx})
      if(rateSaveError)throw rateSaveError
      const {data,error}=await supabase.functions.invoke('smmsun-price-sync-worker',{body:{}})
      if(error)throw error
      if(!data?.success)throw new Error(data?.error||'Rate Sync ব্যর্থ হয়েছে')
      const [{data:allRows,error:allError},{data:activeRows,error:activeError}]=await Promise.all([
        fetchAllServiceRows(()=>supabase.from('services').select('*').order('name')),
        fetchAllServiceRows(()=>supabase.from('services').select('*').eq('is_active',true).order('sort_order'))
      ])
      if(allError)throw allError
      if(activeError)throw activeError
      setManagedServices(allRows||[])
      setServices((activeRows||[]).map(normalizeService))
      setProviderRateFetchedAt(data.synced_at||new Date().toISOString())
      notify(`${Number(data.services_updated)||0}টি SMMSUN সার্ভিসের Rate আপডেট হয়েছে। Provider-এ পাওয়া গেছে ${Number(data.services_received)||0}টি। Manual price অপরিবর্তিত।`)
    }catch(err){notify('Rate Sync হয়নি: '+(err.message||'অজানা সমস্যা'))}
    finally{setSmmsunSyncBusy(false)}
  }
  const syncA2ZPrices=async()=>{
    if(!supabase){notify('লাইভ Supabase সংযোগ প্রয়োজন।');return}
    if(!providerServices.length){notify('আগে A2Z সার্ভিস পরীক্ষা করে তালিকা আনুন।');return}
    const fx=Number(usdBdtRate)
    if(!Number.isFinite(fx)||fx<=0){notify('সঠিক USD থেকে BDT রেট লিখুন।');return}
    const valid=providerServices.filter(x=>x.service!==undefined&&x.rate!==undefined&&Number.isFinite(Number(x.rate))&&Number(x.rate)>=0)
    if(!valid.length){notify('A2Z তালিকায় rate পাওয়া যায়নি।');return}
    if(!window.confirm(`${valid.length}টি A2Z সার্ভিসের ক্রয়মূল্য ও বিক্রয়মূল্য হিসাব করে আপডেট হবে। সব সার্ভিসের বর্তমান চালু/বন্ধ অবস্থা অপরিবর্তিত থাকবে। এগোবেন?`))return
    setProviderSyncing(true)
    try{
      const payload=valid.map(x=>({
        service:String(x.service),
        rate:Number(x.rate),
        min_value:Number.isFinite(Number(x.min))?Number(x.min):1,
        max_value:Number.isFinite(Number(x.max))?Number(x.max):100000
      }))
      const {data,error}=await supabase.rpc('admin_sync_a2z_service_prices',{p_services:payload,p_usd_bdt:fx})
      if(error)throw error
      const {data:allRows,error:readError}=await fetchAllServiceRows(()=>supabase.from('services').select('*').order('name'))
      if(readError)throw readError
      setManagedServices(allRows||[])
      const activeRows=(allRows||[]).filter(x=>x.is_active)
      setServices(activeRows.map(normalizeService))
      notify(`${Number(data)||0}টি সার্ভিসের দাম আপডেট হয়েছে। সার্ভিস চালু/বন্ধের অবস্থা বদলায়নি।`)
    }catch(err){notify('দাম আপডেট হয়নি: '+(err.message||'অজানা সমস্যা'))}
    finally{setProviderSyncing(false)}
  }
  const importA2ZServices=async(importAll=false)=>{
    if(!supabase){notify('লাইভ Supabase সংযোগ প্রয়োজন।');return}
    const pricePerUnit=Number(providerRetailPrice)
    if(!Number.isFinite(pricePerUnit)||pricePerUnit<=0){notify('প্রতি ইউনিটের বিক্রয়মূল্য (BDT) লিখুন।');return}
    const chosen=importAll?providerServices:providerServices.filter(x=>selectedProviderIds.includes(String(x.service)))
    if(!chosen.length){notify('আগে অন্তত একটি সার্ভিস নির্বাচন করুন।');return}
    setProviderImporting(true)
    try{
      const {data:existing,error:existingError}=await fetchAllServiceRows(()=>supabase.from('services').select('provider_service_id').not('provider_service_id','is',null))
      if(existingError)throw existingError
      const already=new Set((existing||[]).map(x=>String(x.provider_service_id)))
      const fresh=chosen.filter(x=>!already.has(String(x.service)))
      if(!fresh.length){notify('নির্বাচিত সার্ভিসগুলো আগে থেকেই যুক্ত আছে।');return}
      const rows=fresh.map(x=>{
        const raw=String(x.category||x.name||'Other')
        const platform=['Facebook','Instagram','YouTube','TikTok','Telegram','Twitter','Threads'].find(k=>raw.toLowerCase().includes(k.toLowerCase()))||'Other'
        return {
          name:String(x.name||`A2Z Service ${x.service}`),
          platform,
          category:raw,
          price:pricePerUnit,
          min_quantity:Math.max(1,Number(x.min)||1),
          max_quantity:Math.max(Math.max(1,Number(x.min)||1),Number(x.max)||100000),
          mode:'api',
          provider_id:A2Z_PROVIDER_ID,
          is_active:false,
          provider_service_id:String(x.service)
        }
      })
      for(let i=0;i<rows.length;i+=100){
        const {error}=await supabase.from('services').insert(rows.slice(i,i+100))
        if(error)throw error
      }
      const {data:updated,error:readError}=await fetchAllServiceRows(()=>supabase.from('services').select('*').eq('is_active',true).order('sort_order'))
      if(readError)throw readError
      if(updated)setServices(updated.map(normalizeService))
      setSelectedProviderIds([])
      notify(`${fresh.length}টি নতুন সার্ভিস যুক্ত হয়েছে। আগে থেকে থাকা ${chosen.length-fresh.length}টি বাদ।`)
    }catch(err){notify(err.message||'সার্ভিস ইমপোর্ট করা যায়নি।')}
    finally{setProviderImporting(false)}
  }
  const repairExistingA2ZServices=async()=>{
    if(!supabase){notify('লাইভ Supabase সংযোগ প্রয়োজন।');return}
    if(!window.confirm('Provider Service ID থাকা সার্ভিসগুলোকে A2Z API Mode ও সঠিক Provider ID-তে আপডেট করা হবে। কোনো সার্ভিস চালু/বন্ধ হবে না এবং পুরোনো নিজস্ব সার্ভিস বদলাবে না। এগোবেন?'))return
    setProviderImporting(true)
    try{
      const {data,error}=await supabase.from('services')
        .update({mode:'api',provider_id:A2Z_PROVIDER_ID})
        .eq('provider_id',A2Z_PROVIDER_ID)
        .not('provider_service_id','is',null)
        .select('id')
      if(error)throw error
      const [{data:allRows,error:allError},{data:activeRows,error:activeError}]=await Promise.all([
        fetchAllServiceRows(()=>supabase.from('services').select('*').order('name')),
        fetchAllServiceRows(()=>supabase.from('services').select('*').eq('is_active',true).order('sort_order'))
      ])
      if(allError)throw allError
      if(activeError)throw activeError
      setManagedServices(allRows||[])
      setServices((activeRows||[]).map(normalizeService))
      notify(`${data?.length||0}টি A2Z সার্ভিস API Mode-এ ঠিক হয়েছে। চালু/বন্ধ অবস্থা অপরিবর্তিত।`)
    }catch(err){notify('A2Z সার্ভিস ঠিক করা যায়নি: '+(err.message||'অজানা সমস্যা'))}
    finally{setProviderImporting(false)}
  }
  useEffect(()=>{
    if(!isAdmin||!supabase)return
    let alive=true
    setReportLoading(true)
    ;(async()=>{
      const {data,error}=await supabase.from('orders')
        .select('id,charge,provider_cost,provider_refund_amount,provider_remains,provider_order_id,dispatch_state,quantity,status,created_at,service_id,services(name,provider_cost_bdt,mode)')
        .order('created_at',{ascending:false}).order('id',{ascending:false}).range(0,999)
      if(error){
        if(alive)notify('Profit report load: '+error.message)
      }else{
        const allRows=[...(data||[])]
        let from=1000
        while((data||[]).length===1000){
          const page=await supabase.from('orders')
            .select('id,charge,provider_cost,provider_refund_amount,provider_remains,provider_order_id,dispatch_state,quantity,status,created_at,service_id,services(name,provider_cost_bdt,mode)')
            .order('created_at',{ascending:false}).order('id',{ascending:false}).range(from,from+999)
          if(page.error){notify('Profit report page load: '+page.error.message);break}
          allRows.push(...(page.data||[]))
          if((page.data||[]).length<1000)break
          from+=1000
        }
        if(alive)setReportOrders(allRows)
      }
      setReportLoading(false)
    })()
    return ()=>{alive=false}
  },[isAdmin])
  const reportRows=reportOrders.map(o=>{
    const service=o.services||{}
    const fallbackCost=service.mode==='api' && Number(service.provider_cost_bdt)>0 ? Number(service.provider_cost_bdt)*Number(o.quantity||0)/1000 : 0
    let cost=Number(o.provider_cost??fallbackCost)
    if((o.dispatch_state==='failed'&&!o.provider_order_id)||o.status==='Cancelled')cost=0
    else if(o.status==='Partial'&&Number(o.quantity)>0)cost=cost*Math.max(0,Number(o.quantity)-Number(o.provider_remains||0))/Number(o.quantity)
    const revenue=Number(o.charge||0)-Number(o.provider_refund_amount||0)
    return {...o,reportRevenue:revenue,reportCost:cost,reportProfit:revenue-cost,reportService:service.name||'Service'}
  })
  const sumReport=rows=>rows.reduce((a,o)=>({revenue:a.revenue+o.reportRevenue,cost:a.cost+o.reportCost,profit:a.profit+o.reportProfit}),{revenue:0,cost:0,profit:0})
  const reportTotals=sumReport(reportRows)
  const nowForReport=new Date()
  const todayStart=new Date(nowForReport);todayStart.setHours(0,0,0,0)
  const weekStart=new Date(nowForReport);weekStart.setDate(weekStart.getDate()-6);weekStart.setHours(0,0,0,0)
  const monthStart=new Date(nowForReport.getFullYear(),nowForReport.getMonth(),1)
  const periodTotals={
    today:sumReport(reportRows.filter(o=>new Date(o.created_at)>=todayStart)),
    week:sumReport(reportRows.filter(o=>new Date(o.created_at)>=weekStart)),
    month:sumReport(reportRows.filter(o=>new Date(o.created_at)>=monthStart))
  }
  const serviceProfitRanking=Object.values(reportRows.reduce((acc,o)=>{
    const key=o.reportService
    if(!acc[key])acc[key]={name:key,revenue:0,cost:0,profit:0,count:0}
    acc[key].revenue+=o.reportRevenue;acc[key].cost+=o.reportCost;acc[key].profit+=o.reportProfit;acc[key].count+=1
    return acc
  },{})).sort((a,b)=>b.profit-a.profit).slice(0,5)
  const exportProfitCsv=()=>{
    const rows=[['Order ID','Service','Date','Customer Paid BDT','Customer Refund BDT','Net Revenue BDT','Provider Cost BDT (estimated)','Profit/Loss BDT','Status'],...reportRows.map(o=>[o.id,o.reportService,o.created_at,Number(o.charge||0).toFixed(2),Number(o.provider_refund_amount||0).toFixed(2),o.reportRevenue.toFixed(2),o.reportCost.toFixed(4),o.reportProfit.toFixed(2),o.status])]
    const csv=rows.map(row=>row.map(v=>`"${String(v??'').replace(/"/g,'""')}"`).join(',')).join('\n')
    const blob=new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8;'})
    const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='bd-boost-profit-report.csv';a.click();URL.revokeObjectURL(url)
  }
  const exportProfitExcel=()=>{
    const headers=['Order ID','Service','Date','Customer Paid (BDT)','Customer Refund (BDT)','Net Revenue (BDT)','SMMSUN Cost (estimated BDT)','Profit/Loss (BDT)','Status']
    const esc=value=>String(value??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')
    const body=reportRows.map(o=>`<tr><td>${esc(o.id)}</td><td>${esc(o.reportService)}</td><td>${esc(o.created_at)}</td><td>${Number(o.charge||0).toFixed(2)}</td><td>${Number(o.provider_refund_amount||0).toFixed(2)}</td><td>${o.reportRevenue.toFixed(2)}</td><td>${o.reportCost.toFixed(4)}</td><td>${o.reportProfit.toFixed(2)}</td><td>${esc(o.status)}</td></tr>`).join('')
    const html=`<html><head><meta charset="utf-8"></head><body><table><thead><tr>${headers.map(h=>`<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${body}</tbody></table></body></html>`
    const blob=new Blob(['\ufeff',html],{type:'application/vnd.ms-excel;charset=utf-8;'})
    const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='bd-boost-profit-report.xls';a.click();URL.revokeObjectURL(url)
  }
  useEffect(()=>setPaymentDraft(paymentSettings),[paymentSettings])
  useEffect(()=>{
    if(!isAdmin || !supabase)return
    let alive=true
    ;(async()=>{
      const {data,error}=await fetchAllServiceRows(()=>supabase.from('services').select('*').order('name'))
      if(!alive)return
      if(error)notify('সার্ভিস তালিকা লোড: '+error.message)
      else setManagedServices(data||[])
    })()
    return ()=>{alive=false}
  },[isAdmin])
  const startServiceEdit=(service)=>{
    setEditingServiceId(service.id)
    setServiceDraft({
      name:String(service.name||''),
      price:String(service.price??0),
      min_quantity:String(service.min_quantity??service.min??1),
      max_quantity:String(service.max_quantity??service.max??100000),
      is_active:Boolean(service.is_active),
      pricing_mode:String(service.pricing_mode||'manual')
    })
  }
  const saveServiceEdit=async e=>{
    e.preventDefault()
    const priceValue=Number(serviceDraft.price)
    const minValue=Number(serviceDraft.min_quantity)
    const maxValue=Number(serviceDraft.max_quantity)
    if(!serviceDraft.name.trim()){notify('সার্ভিসের নাম লিখুন।');return}
    if(!Number.isFinite(priceValue)||priceValue<=0){notify('সঠিক বিক্রয়মূল্য লিখুন।');return}
    if(!Number.isInteger(minValue)||!Number.isInteger(maxValue)||minValue<1||maxValue<minValue){notify('সর্বনিম্ন ও সর্বোচ্চ পরিমাণ সঠিকভাবে লিখুন।');return}
    setServiceSaving(true)
    try{
      const currentService=managedServices.find(item=>item.id===editingServiceId)
      let finalPrice=priceValue
      let finalProfit=Number(currentService?.profit||0)
      if(serviceDraft.pricing_mode==='auto' && Number(currentService?.provider_cost_bdt)>0){
        const cost=Number(currentService.provider_cost_bdt)
        finalProfit=cost<=200?50:cost<=1000?100:500
        finalPrice=cost+finalProfit
      }
      const changes={name:serviceDraft.name.trim(),price:finalPrice,min_quantity:minValue,max_quantity:maxValue,is_active:serviceDraft.is_active,pricing_mode:serviceDraft.pricing_mode,...(serviceDraft.pricing_mode==='auto'?{profit:finalProfit}:{})}
      const {data,error}=await supabase.from('services').update(changes).eq('id',editingServiceId).select().single()
      if(error)throw error
      setManagedServices(prev=>prev.map(item=>item.id===editingServiceId?data:item))
      const {data:activeRows,error:activeError}=await fetchAllServiceRows(()=>supabase.from('services').select('*').eq('is_active',true).order('sort_order'))
      if(activeError)throw activeError
      setServices(activeRows||[])
      setEditingServiceId('')
      notify('সার্ভিসের তথ্য ও দাম সংরক্ষণ হয়েছে।')
    }catch(err){notify('সংরক্ষণ হয়নি: '+(err.message||'অজানা সমস্যা'))}
    finally{setServiceSaving(false)}
  }
  useEffect(()=>{
    if(!isAdmin || !supabase)return
    let alive=true
    ;(async()=>{
      const {data,error}=await supabase.from('deposit_requests').select('*').order('created_at',{ascending:false}).limit(100)
      if(!alive)return
      if(error)notify(error.message)
      else setDeposits(data||[])
    })()
    return ()=>{alive=false}
  },[isAdmin])
  const loadSupportTickets=async()=>{
    if(!isAdmin || !supabase)return
    setSupportLoading(true)
    try{
      const {data,error}=await supabase.from('support_tickets').select('*').order('created_at',{ascending:false}).limit(200)
      if(error)throw error
      setSupportTickets(data||[])
    }catch(err){notify('Support tickets load: '+(err.message||'অজানা সমস্যা'))}
    finally{setSupportLoading(false)}
  }
  useEffect(()=>{
    if(!isAdmin || !supabase)return
    loadSupportTickets()
  },[isAdmin])
  const saveSupportReply=async(ticket)=>{
    const reply=String(supportReplies[ticket.id]??ticket.admin_reply??'').trim()
    if(!reply){notify('কাস্টমারকে দেওয়ার উত্তর লিখুন।');return}
    if(!supabase){notify('লাইভ Supabase সংযোগ প্রয়োজন।');return}
    setSupportBusy(ticket.id)
    try{
      const {data,error}=await supabase.from('support_tickets')
        .update({admin_reply:reply,status:'Answered',replied_at:new Date().toISOString()})
        .eq('id',ticket.id).select().single()
      if(error)throw error
      setSupportTickets(prev=>prev.map(item=>item.id===ticket.id?data:item))
      setSupportReplies(prev=>({...prev,[ticket.id]:reply}))
      notify('কাস্টমারকে উত্তর সংরক্ষণ হয়েছে।')
    }catch(err){notify('উত্তর সংরক্ষণ হয়নি: '+(err.message||'অজানা সমস্যা'))}
    finally{setSupportBusy('')}
  }
  const updateSupportStatus=async(ticket,status)=>{
    if(!supabase){notify('লাইভ Supabase সংযোগ প্রয়োজন।');return}
    setSupportBusy(ticket.id)
    try{
      const {data,error}=await supabase.from('support_tickets').update({status}).eq('id',ticket.id).select().single()
      if(error)throw error
      setSupportTickets(prev=>prev.map(item=>item.id===ticket.id?data:item))
      notify('Support Ticket-এর Status আপডেট হয়েছে।')
    }catch(err){notify('Status আপডেট হয়নি: '+(err.message||'অজানা সমস্যা'))}
    finally{setSupportBusy('')}
  }
  useEffect(()=>{
    if(!isAdmin || !supabase)return
    let alive=true
    setCustomerLoading(true)
    ;(async()=>{
      const {data,error}=await supabase.from('profiles').select('id,full_name,email,balance,role').limit(200)
      if(!alive)return
      if(error)notify('Customer list: '+error.message)
      else setCustomers((data||[]).filter(row=>row.role!=='admin'))
      setCustomerLoading(false)
    })()
    return ()=>{alive=false}
  },[isAdmin])
  const savePayment=async e=>{e.preventDefault();try{if(supabase){for(const item of paymentDraft){const {error}=await supabase.from('payment_settings').upsert({method:item.method,account_number:item.account_number.trim(),instructions:item.instructions||''},{onConflict:'method'});if(error)throw error}}setPaymentSettings(paymentDraft);notify('পেমেন্ট সেটিংস সংরক্ষণ হয়েছে।')}catch(err){notify(err.message)}}
  const adjustCustomerBalance=async(customer,direction)=>{
    const amount=Number(balanceAmounts[customer.id]||0)
    if(!Number.isFinite(amount)||amount<=0||amount>1000000){notify('১ থেকে ১০,০০,০০০ টাকার মধ্যে সঠিক পরিমাণ লিখুন।');return}
    const signedAmount=direction==='add'?amount:-amount
    const action=direction==='add'?'যোগ':'বিয়োগ'
    if(!window.confirm(`${customer.full_name||customer.email||'এই কাস্টমার'}-এর ব্যালেন্স থেকে BDT ${amount} ${action} করবেন?`))return
    setBalanceBusy(customer.id)
    try{
      if(!supabase)throw new Error('লাইভ Supabase সংযোগ প্রয়োজন।')
      const {error}=await supabase.rpc('admin_adjust_customer_balance',{p_user_id:customer.id,p_amount:signedAmount,p_note:`Admin ${action} balance`})
      if(error)throw error
      const {data,error:readError}=await supabase.from('profiles').select('id,full_name,email,balance,role').limit(200)
      if(readError)throw readError
      setCustomers((data||[]).filter(row=>row.role!=='admin'))
      setBalanceAmounts(prev=>({...prev,[customer.id]:''}))
      notify(`কাস্টমারের ব্যালেন্স সফলভাবে ${action} হয়েছে।`)
    }catch(err){notify(err.message)}finally{setBalanceBusy('')}
  }
  const add=async e=>{e.preventDefault();try{if(supabase){const {data,error}=await supabase.from('services').insert({name:newName,platform,category:'Promotion',price:Number(price),min_quantity:1,max_quantity:10,mode:'manual',is_active:true}).select().single();if(error)throw error;setServices(p=>[...p,data])}else setServices(p=>[...p,{id:'local-'+Date.now(),name:newName,platform,price:Number(price),min:1,max:10,mode:'manual',category:'Promotion'}]);setNewName('');notify('Service added.')}catch(err){notify(err.message)}}
  const checkA2ZOrderStatus=async(order)=>{
    if(!supabase){notify('লাইভ Supabase সংযোগ প্রয়োজন।');return}
    if(!order?.provider_order_id){notify('এই অর্ডারের Provider Order ID পাওয়া যায়নি।');return}
    if(!window.confirm(`Provider Order ID ${order.provider_order_id}-এর বর্তমান Status পরীক্ষা করবেন?`))return
    setProviderStatusBusy(order.id)
    try{
      const {data:providerRow}=order.service_id?await supabase.from('services').select('provider_id,provider_rate').eq('id',order.service_id).maybeSingle():{data:null}
      const isSMMSUN=providerRow?.provider_id===SMMSUN_PROVIDER_ID
      const {data,error}=await supabase.functions.invoke(isSMMSUN?'smmsun-order-status':'a2z-order-status',{body:{order_id:order.id}})
      if(error)throw error
      if(!data?.success)throw new Error(data?.error||'Provider Status পরীক্ষা করা যায়নি।')
      setOrders(prev=>prev.map(item=>item.id===order.id?{
        ...item,
        status:data.local_status||item.status,
        provider_status:data.provider_status??item.provider_status,
        provider_charge:data.provider_charge??item.provider_charge,
        provider_refund_amount:Number(item.provider_refund_amount||0)+Number(data.refunded||0),
        provider_start_count:data.provider_start_count??item.provider_start_count,
        provider_last_checked_at:new Date().toISOString()
      }:item))
      if(Number(data.refunded||0)>0&&order.user_id){
        const {data:refreshedProfile}=await supabase.from('profiles').select('id,full_name,email,balance,role').eq('id',order.user_id).maybeSingle()
        if(refreshedProfile)setCustomers(prev=>prev.map(item=>item.id===refreshedProfile.id?refreshedProfile:item))
      }
      notify(`Provider Status: ${data.provider_status} · ওয়েবসাইট Status: ${data.local_status||order.status}${Number(data.refunded||0)>0?` · Refund: ${money(data.refunded)}`:''}`)
    }catch(err){notify(err.message||'Provider Status পরীক্ষা করা যায়নি।')}
    finally{setProviderStatusBusy('')}
  }
  const refundOrder=async(order)=>{
    if(!supabase){notify('লাইভ Supabase সংযোগ প্রয়োজন।');return}
    if(!order?.id||!order?.user_id){notify('অর্ডারের প্রয়োজনীয় তথ্য পাওয়া যায়নি।');return}
    if(order.status==='Refunded'){notify('এই অর্ডারের টাকা আগেই ফেরত দেওয়া হয়েছে।');return}
    const providerStatus=String(order.provider_status||'').trim().toLowerCase()
    const providerCancelled=['cancelled','canceled','failed'].includes(providerStatus)
    const apiNotSubmitted=order.mode!=='api'||(!order.provider_submitted_at&&!order.provider_order_id&&!['unknown','sending'].includes(String(order.dispatch_state||'')))
    if(order.mode==='api'&&!apiNotSubmitted&&!providerCancelled){
      notify('Provider-এর Cancel নিশ্চিত না হওয়া পর্যন্ত Refund করা যাবে না।')
      return
    }
    if(!window.confirm(`অর্ডার ${order.id} এর সম্পূর্ণ BDT ${money(order.charge)} গ্রাহকের Wallet-এ ফেরত দেবেন? এই কাজ দ্বিতীয়বার করা যাবে না।`))return
    setRefundBusy(order.id)
    try{
      const {data,error}=await supabase.rpc('admin_refund_order',{p_order_id:order.id})
      if(error)throw error
      const refundedOrder=Array.isArray(data)?data[0]:data
      setOrders(prev=>prev.map(item=>item.id===order.id?{...item,...(refundedOrder||{}),status:'Refunded'}:item))
      try{
        const {data:profile,error:profileError}=await supabase.from('profiles').select('id,full_name,email,balance,role').eq('id',order.user_id).single()
        if(!profileError&&profile)setCustomers(prev=>prev.map(item=>item.id===profile.id?profile:item))
      }catch(_refreshError){}
      notify('Refund সফল হয়েছে। Wallet, Ledger ও Transaction History আপডেট হয়েছে।')
    }catch(err){notify('Refund করা যায়নি: '+(err.message||'অজানা সমস্যা'))}
    finally{setRefundBusy('')}
  }
  const update=async(id,status)=>{
    try{
      if(supabase){
        const uuidPattern=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
        if(!uuidPattern.test(String(id||'')))throw new Error('এই অর্ডারটি নমুনা/প্রিভিউ অর্ডার। ডাটাবেজে সংরক্ষিত আসল অর্ডার ছাড়া Status পরিবর্তন করা যাবে না।')
        const {error}=await supabase.from('orders').update({status}).eq('id',id)
        if(error)throw error
      }
      setOrders(p=>p.map(o=>o.id===id?{...o,status}:o))
      notify('Order status updated.')
    }catch(err){notify(err.message)}
  }
  const reviewDeposit=async(id,decision)=>{
    if(!supabase){notify('লাইভ Supabase সংযোগ ছাড়া Deposit যাচাই করা যাবে না।');return}
    if(!window.confirm(decision==='Approved'?'পেমেন্ট সত্যি যাচাই করেছেন? যাচাই করা থাকলেই Approve করুন।':'এই Deposit Request Reject করবেন?'))return
    setDepositBusy(id)
    try{
      const {data,error}=await supabase.rpc('admin_review_deposit',{p_deposit_id:id,p_decision:decision})
      if(error)throw error
      const {data:rows,error:readError}=await supabase.from('deposit_requests').select('*').order('created_at',{ascending:false}).limit(100)
      if(readError)throw readError
      setDeposits(rows||[])
      notify(decision==='Approved'?'Deposit অনুমোদিত হয়েছে এবং Customer-এর balance যোগ হয়েছে।':'Deposit request Reject করা হয়েছে।')
    }catch(err){notify(err.message)}finally{setDepositBusy('')}
  }
  if(!isAdmin)return <div className="rounded-2xl border border-red-400/20 bg-red-400/5 p-6"><h2 className="text-lg font-semibold">Admin access required</h2><p className="mt-2 text-sm text-slate-400">এই পেজটি দেখতে Admin অনুমতি প্রয়োজন।</p></div>
  return <><Heading eyebrow="Control center" title={t.adminTitle} description="Manage services and review customer activity."/><div className="mb-6 rounded-2xl border border-line bg-panel p-5"><div className="mb-4 flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-semibold">আয় · Provider খরচ · লাভের রিপোর্ট</h2><p className="mt-1 text-xs text-slate-500">Provider Cost হলো সার্ভিস Rate অনুযায়ী হিসাব করা আনুমানিক খরচ; Provider Balance-এর প্রকৃত deduction নয়। {reportLoading?'রিপোর্ট লোড হচ্ছে...':`${reportRows.length}টি অর্ডার`}</p></div><div className="flex gap-2"><button type="button" onClick={exportProfitCsv} disabled={!reportRows.length} className="btn-secondary disabled:opacity-50">CSV Export</button><button type="button" onClick={exportProfitExcel} disabled={!reportRows.length} className="btn-secondary disabled:opacity-50">Excel Export</button></div></div><div className="grid gap-3 sm:grid-cols-3"><div className="rounded-xl border border-line p-4"><div className="text-xs text-slate-500">Customer Revenue (net)</div><div className="mt-2 text-xl font-bold">{money(reportTotals.revenue)}</div></div><div className="rounded-xl border border-line p-4"><div className="text-xs text-slate-500">Provider Cost (estimated)</div><div className="mt-2 text-xl font-bold">{money(reportTotals.cost)}</div></div><div className="rounded-xl border border-line p-4"><div className="text-xs text-slate-500">Gross Profit / Loss</div><div className={`mt-2 text-xl font-bold ${reportTotals.profit>=0?'text-mint':'text-red-300'}`}>{money(reportTotals.profit)}</div></div></div><div className="mt-4 grid gap-3 md:grid-cols-3">{[['আজ',periodTotals.today],['গত ৭ দিন',periodTotals.week],['এই মাস',periodTotals.month]].map(([label,v])=><div key={label} className="rounded-xl border border-line p-3"><div className="mb-2 text-sm font-semibold">{label}</div><div className="text-xs text-slate-500">Revenue: {money(v.revenue)}</div><div className="text-xs text-slate-500">Provider Cost: {money(v.cost)}</div><div className={`mt-1 text-sm font-semibold ${v.profit>=0?'text-mint':'text-red-300'}`}>Profit: {money(v.profit)}</div></div>)}</div><div className="mt-4 rounded-xl border border-line p-3"><div className="mb-2 text-sm font-semibold">সার্ভিস অনুযায়ী লাভের তালিকা (Top 5)</div><div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-5">{serviceProfitRanking.map(s=><div key={s.name} className="rounded-lg bg-black/10 p-2"><div className="truncate text-xs text-slate-400">{s.name}</div><div className={`mt-1 text-sm font-semibold ${s.profit>=0?'text-mint':'text-red-300'}`}>{money(s.profit)}</div><div className="text-[10px] text-slate-500">{s.count} orders</div></div>)}</div></div><div className="mt-4 max-h-80 overflow-auto"><table className="w-full min-w-[720px] text-left text-xs"><thead className="text-slate-500"><tr><th className="p-2">Order</th><th className="p-2">Service</th><th className="p-2">Customer Paid</th><th className="p-2">Refund</th><th className="p-2">SMMSUN Cost (est.)</th><th className="p-2">Profit / Loss</th><th className="p-2">Status</th></tr></thead><tbody>{reportRows.slice(0,100).map(o=><tr key={o.id} className="border-t border-line"><td className="p-2 font-mono">{String(o.id).slice(0,10)}</td><td className="p-2">{o.reportService}</td><td className="p-2">{money(o.charge)}</td><td className="p-2">{money(o.provider_refund_amount)}</td><td className="p-2">{money(o.reportCost)}</td><td className={`p-2 ${o.reportProfit>=0?'text-mint':'text-red-300'}`}>{money(o.reportProfit)}</td><td className="p-2">{o.status}</td></tr>)}</tbody></table></div></div><div className="mb-6 rounded-2xl border border-line bg-panel p-5">
  <div className="flex flex-wrap items-center justify-between gap-3">
    <div>
      <h2 className="font-semibold">SMMSUN Provider · API পরীক্ষা</h2>
      <p className="mt-1 text-sm text-slate-400">লগইন করা Admin হিসেবে SMMSUN-এর সার্ভিস তালিকা পরীক্ষা করুন।</p>
    </div>
    <div className="flex flex-wrap gap-2"><span className={`rounded-lg px-3 py-2 text-xs ${providerActive?'bg-mint/10 text-mint':'bg-amber-400/10 text-amber-200'}`}>Provider: {providerActive?'চালু':'বন্ধ'}</span><button type="button" onClick={toggleSMMSUNProvider} disabled={providerToggleBusy} className="btn-secondary disabled:opacity-50">{providerToggleBusy?'অপেক্ষা করুন...':providerActive?'Provider বন্ধ করুন':'Provider চালু করুন'}</button><button type="button" onClick={testSMMSUNProvider} disabled={providerLoading} className="btn-primary disabled:opacity-50">
      {providerLoading?'পরীক্ষা হচ্ছে...':'SMMSUN সার্ভিস পরীক্ষা'}<ArrowUpRight size={16}/>
    </button></div>
  </div>
  {providerServices.length>0&&<div className="mt-4 border-t border-line pt-4">
    <div className="mb-3 text-sm font-semibold">SMMSUN থেকে পাওয়া সার্ভিস: {providerServices.length}টি</div>
    <div className="max-h-96 space-y-2 overflow-auto">
      {providerServices.map((item,index)=><div key={`${item.service}-${index}`} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-line p-3 text-sm">
        <label className="flex min-w-0 items-start gap-2"><input type="checkbox" checked={selectedProviderIds.includes(String(item.service))} onChange={e=>setSelectedProviderIds(prev=>e.target.checked?[...prev,String(item.service)]:prev.filter(id=>id!==String(item.service)))}/><span>{item.name||'Unnamed service'} <span className="text-xs text-slate-500">(ID: {item.service})</span></span></label>
        <div className="text-right text-xs text-slate-400"><div>{item.category||'—'}</div><div className="mt-1 font-semibold text-amber-200">Provider Rate: ${Number(item.rate||0).toFixed(4)} / 1,000</div><div className="mt-1">আনুমানিক ক্রয়মূল্য: {money(Number(item.rate||0)*Number(usdBdtRate||0))} / 1,000</div><div className="mt-1">Min: {item.min??'—'} · Max: {item.max??'—'}</div></div>
      </div>)}
    </div>
    <div className="mt-4 grid gap-3 rounded-xl border border-line bg-black/10 p-4 md:grid-cols-[1fr_auto_auto_auto]"><label className="text-xs text-slate-400">USD থেকে BDT এক্সচেঞ্জ রেট<input className="input mt-1" type="number" min="1" step="0.001" value={usdBdtRate} onChange={e=>setUsdBdtRate(e.target.value)}/><span className="mt-1 block">১ USD = {Number(usdBdtRate||0).toFixed(3)} BDT</span></label><button type="button" onClick={saveUsdBdtRate} className="btn-secondary">ডলার রেট সংরক্ষণ</button><button type="button" onClick={importSMMSUNServices} disabled={smmsunImportBusy||!providerServices.length} className="btn-primary disabled:opacity-50">{smmsunImportBusy?'ইমপোর্ট হচ্ছে...':selectedProviderIds.length?`নির্বাচিত ${selectedProviderIds.length}টি Import`:'সব সার্ভিস Import'}</button><button type="button" onClick={syncSMMSUNPrices} disabled={smmsunSyncBusy} className="btn-secondary disabled:opacity-50">{smmsunSyncBusy?'Rate Sync হচ্ছে...':'সব সার্ভিসের Rate Update'}</button><button type="button" onClick={deactivateDemoServices} className="btn-secondary">Demo সার্ভিস বন্ধ</button></div><div className="mt-4 grid gap-3 sm:grid-cols-3"><div className="rounded-xl border border-line p-3"><div className="text-xs text-slate-500">Provider Rate</div><div className="mt-1 text-sm font-semibold">প্রতি সার্ভিসে USD / 1,000</div><div className="mt-1 text-xs text-slate-500">উপরের তালিকায় প্রতিটি সার্ভিসের আলাদা রেট দেখা যাবে।</div></div><div className="rounded-xl border border-line p-3"><div className="text-xs text-slate-500">Automatic Profit</div><div className="mt-1 text-sm font-semibold">ক্রয়মূল্য + নির্ধারিত লাভ</div><div className="mt-1 text-xs text-slate-500">Auto pricing সার্ভিসে Rate Update-এর পর বিক্রয়মূল্য পুনর্গণনা হবে; Manual মূল্য অপরিবর্তিত থাকবে।</div></div><div className="rounded-xl border border-line p-3"><div className="text-xs text-slate-500">সর্বশেষ Database Rate Sync</div><div className="mt-1 text-sm font-semibold">{providerRateFetchedAt?new Date(providerRateFetchedAt).toLocaleString():'এখনো পরীক্ষা হয়নি'}</div><div className="mt-1 text-xs text-slate-500">Rate Sync সম্পন্ন হলে সময় Database-এ স্থায়ীভাবে সংরক্ষিত হবে।</div></div></div>{providerBalance&&<p className="mt-3 text-xs text-mint">SMMSUN Balance: {providerBalance.value} {providerBalance.currency}</p>}<p className="mt-3 text-xs text-amber-200">Rate Update করলে Provider-এর সর্বশেষ USD Rate ডেটাবেজে সিঙ্ক হবে। Auto pricing সার্ভিসের ক্রয়মূল্য ও বিক্রয়মূল্য আপডেট হবে; Manual pricing এবং সার্ভিসের চালু/বন্ধ অবস্থা অপরিবর্তিত থাকবে।</p>
  </div>}
</div><div className="mb-6 grid gap-4 sm:grid-cols-3"><Stat label={t.totalOrders} value={orders.length} change="Loaded orders" Icon={Package}/><Stat label={t.services} value={services.length} change="Active catalog items" Icon={Boxes}/><Stat label={t.users} value={customers.length} change="Customer accounts loaded" Icon={Users}/></div><div className="mb-6 rounded-2xl border border-line bg-panel p-5"><div className="mb-4 flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-semibold">Support Management · কাস্টমার সাপোর্ট</h2><p className="mt-1 text-xs text-slate-500">কাস্টমারের মেসেজ দেখুন, উত্তর দিন এবং Ticket-এর অবস্থা পরিবর্তন করুন।</p></div><div className="flex items-center gap-2"><span className="text-xs text-slate-500">{supportTickets.filter(ticket=>ticket.status==='Open').length}টি Open</span><button type="button" onClick={loadSupportTickets} disabled={supportLoading} className="btn-secondary !px-3 !py-2 text-xs disabled:opacity-50">{supportLoading?'লোড হচ্ছে...':'রিফ্রেশ'}</button></div></div>{supportLoading?<p className="py-8 text-center text-sm text-slate-500">Support Ticket লোড হচ্ছে...</p>:<div className="space-y-3">{supportTickets.map(ticket=>{const customer=customers.find(item=>item.id===ticket.user_id);return <div key={ticket.id} className="rounded-xl border border-line p-4"><div className="flex flex-wrap items-start justify-between gap-3"><div className="min-w-0"><div className="font-semibold">{ticket.subject}</div><div className="mt-1 text-xs text-slate-400">{customer?.full_name||customer?.email||'Customer'} · {ticket.created_at?new Date(ticket.created_at).toLocaleString():'—'}</div><div className="mt-1 break-all text-[10px] text-slate-600">Customer ID: {ticket.user_id}</div></div><div className="flex items-center gap-2"><span className={`rounded-full px-2.5 py-1 text-xs ${ticket.status==='Answered'?'bg-mint/10 text-mint':ticket.status==='Closed'?'bg-white/10 text-slate-300':'bg-amber-400/10 text-amber-200'}`}>{ticket.status||'Open'}</span><select aria-label="Ticket status" className="input !w-auto !py-2 text-xs" value={ticket.status||'Open'} disabled={supportBusy===ticket.id} onChange={e=>updateSupportStatus(ticket,e.target.value)}><option value="Open">Open</option><option value="Answered">Answered</option><option value="Closed">Closed</option></select></div></div><div className="mt-3 whitespace-pre-wrap rounded-xl bg-white/[.03] p-3 text-sm leading-6 text-slate-300">{ticket.message}</div>{ticket.admin_reply&&<div className="mt-3 rounded-xl border border-mint/20 bg-mint/5 p-3"><div className="mb-1 text-xs font-semibold text-mint">Admin-এর উত্তর {ticket.replied_at?`· ${new Date(ticket.replied_at).toLocaleString()}`:''}</div><div className="whitespace-pre-wrap text-sm leading-6 text-slate-300">{ticket.admin_reply}</div></div>}<label className="mt-4 block text-xs text-slate-400">কাস্টমারকে উত্তর লিখুন<textarea className="input mt-2 min-h-24" value={supportReplies[ticket.id]??ticket.admin_reply??''} onChange={e=>setSupportReplies(prev=>({...prev,[ticket.id]:e.target.value}))} placeholder="আপনার উত্তর লিখুন..."/></label><div className="mt-3 flex flex-wrap gap-2"><button type="button" disabled={supportBusy===ticket.id} onClick={()=>saveSupportReply(ticket)} className="btn-primary !px-4 !py-2 text-sm disabled:opacity-50">{supportBusy===ticket.id?'সংরক্ষণ হচ্ছে...':'উত্তর সংরক্ষণ করুন'}</button></div></div>})}{!supportTickets.length&&<p className="py-8 text-center text-sm text-slate-500">এখনো কোনো Support Ticket পাওয়া যায়নি।</p>}</div>}</div><div className="grid gap-6 xl:grid-cols-2"><div className="rounded-2xl border border-line bg-panel p-5"><h2 className="mb-4 font-semibold">Add a service</h2><form onSubmit={add} className="space-y-3"><Field label="Service name" value={newName} onChange={setNewName} placeholder="Campaign name"/><select className="input" value={platform} onChange={e=>setPlatform(e.target.value)}>{['Facebook','YouTube','Instagram','TikTok','Other'].map(x=><option key={x}>{x}</option>)}</select><Field label="Price (BDT)" value={price} onChange={setPrice} type="number"/><button className="btn-primary">Add service <Plus size={15}/></button></form></div><div className="rounded-2xl border border-line bg-panel p-5"><div className="mb-4 flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-semibold">সার্ভিস খুঁজুন ও এডিট করুন</h2><p className="mt-1 text-xs text-slate-500">নাম, ক্যাটাগরি বা Provider ID দিয়ে সার্চ করে দাম ও অবস্থা পরিবর্তন করুন</p></div><span className="text-xs text-slate-500">মোট {managedServices.length}টি</span></div><input className="input mb-4" value={serviceSearch} onChange={e=>setServiceSearch(e.target.value)} placeholder="সার্ভিসের নাম / ক্যাটাগরি / Provider ID লিখে সার্চ করুন"/><div className="max-h-[680px] space-y-3 overflow-y-auto">{managedServices.filter(s=>`${s.name||''} ${s.platform||''} ${s.category||''} ${s.provider_service_id||''}`.toLowerCase().includes(serviceSearch.toLowerCase())).map(s=><div key={s.id} className="rounded-xl border border-line p-3"><div className="flex flex-wrap items-center justify-between gap-3"><div className="min-w-0"><div className="text-sm font-medium">{s.name}</div><div className="mt-1 text-xs text-slate-500">{s.platform||'—'} · {s.category||'—'} · Provider ID: {s.provider_service_id||'নিজস্ব'}</div><div className="mt-1 text-sm font-semibold text-brand">{money(s.price)} <span className="text-xs font-normal text-slate-500">{s.provider_rate!==null&&s.provider_rate!==undefined?'প্রতি ১,০০০ ইউনিট':'প্রতি ইউনিট'}</span>{s.provider_rate!==null&&s.provider_rate!==undefined&&<div className="mt-1 text-[11px] text-slate-500">Provider Cost: {money(s.provider_cost_bdt)} · Profit: {money(s.profit)} · Pricing: {s.pricing_mode==='auto'?'Auto':'Manual'}</div>}</div></div><div className="flex items-center gap-2"><span className={`rounded-full px-2 py-1 text-xs ${s.is_active?'bg-mint/10 text-mint':'bg-amber-400/10 text-amber-200'}`}>{s.is_active?'চালু':'বন্ধ'}</span><button type="button" onClick={()=>startServiceEdit(s)} className="btn-secondary !px-3 !py-2 text-xs"><Pencil size={14}/> এডিট</button></div></div>{editingServiceId===s.id&&<form onSubmit={saveServiceEdit} className="mt-4 grid gap-3 border-t border-line pt-4"><label className="text-xs text-slate-400">সার্ভিসের নাম<input className="input mt-1" value={serviceDraft.name} onChange={e=>setServiceDraft(p=>({...p,name:e.target.value}))}/></label><label className="text-xs text-slate-400">বিক্রয়মূল্য (BDT) — SMMSUN হলে প্রতি ১,০০০ ইউনিট<input className="input mt-1" type="number" min="0.01" step="0.01" value={serviceDraft.price} onChange={e=>setServiceDraft(p=>({...p,price:e.target.value}))}/></label><div className="grid grid-cols-2 gap-3"><label className="text-xs text-slate-400">সর্বনিম্ন অর্ডার<input className="input mt-1" type="number" min="1" step="1" value={serviceDraft.min_quantity} onChange={e=>setServiceDraft(p=>({...p,min_quantity:e.target.value}))}/></label><label className="text-xs text-slate-400">সর্বোচ্চ অর্ডার<input className="input mt-1" type="number" min="1" step="1" value={serviceDraft.max_quantity} onChange={e=>setServiceDraft(p=>({...p,max_quantity:e.target.value}))}/></label></div><label className="block text-xs text-slate-400">Pricing Mode<select className="input mt-1" value={serviceDraft.pricing_mode} onChange={e=>setServiceDraft(p=>({...p,pricing_mode:e.target.value}))}><option value="auto">Auto — Provider Rate + Profit</option><option value="manual">Manual — নিজের বিক্রয়মূল্য</option></select></label><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={serviceDraft.is_active} onChange={e=>setServiceDraft(p=>({...p,is_active:e.target.checked}))}/> কাস্টমারদের জন্য সার্ভিস চালু রাখুন</label><div className="flex flex-wrap gap-2"><button disabled={serviceSaving} className="btn-primary disabled:opacity-50">{serviceSaving?'সংরক্ষণ হচ্ছে...':'পরিবর্তন সংরক্ষণ করুন'}</button><button type="button" onClick={()=>setEditingServiceId('')} className="btn-secondary">বাতিল</button></div></form>}</div>)}{!managedServices.length&&<p className="py-6 text-center text-sm text-slate-500">সার্ভিস লোড হচ্ছে অথবা কোনো সার্ভিস নেই।</p>}{managedServices.length>0&&!managedServices.some(s=>`${s.name||''} ${s.platform||''} ${s.category||''} ${s.provider_service_id||''}`.toLowerCase().includes(serviceSearch.toLowerCase()))&&<p className="py-6 text-center text-sm text-slate-500">এই নামে কোনো সার্ভিস পাওয়া যায়নি।</p>}</div></div></div><div className="mt-6 rounded-2xl border border-line bg-panel p-5"><h2 className="mb-4 font-semibold">Payment Settings · পেমেন্ট নম্বর</h2><p className="mb-4 text-sm text-slate-400">এখানে নিজের যাচাইকৃত bKash, Nagad ও Rocket নম্বর যোগ করুন। নম্বর সংরক্ষণের পর Customer-এর Add Funds পেজে দেখা যাবে।</p><form onSubmit={savePayment} className="grid gap-4 md:grid-cols-3">{paymentDraft.map((item,index)=><div key={item.method} className="rounded-xl border border-line p-4"><div className="mb-3 font-semibold">{item.method}</div><label className="block text-xs text-slate-400">Payment number<input className="input mt-2" value={item.account_number} onChange={e=>setPaymentDraft(prev=>prev.map((x,i)=>i===index?{...x,account_number:e.target.value}:x))} placeholder="01XXXXXXXXX" /></label><label className="mt-3 block text-xs text-slate-400">Instructions<textarea className="input mt-2 min-h-20" value={item.instructions||''} onChange={e=>setPaymentDraft(prev=>prev.map((x,i)=>i===index?{...x,instructions:e.target.value}:x))}/></label></div>)}<div className="md:col-span-3"><button className="btn-primary">Save payment settings</button></div></form></div><div className="mt-6 rounded-2xl border border-line bg-panel p-5"><div className="mb-4 flex flex-wrap items-center justify-between gap-2"><h2 className="font-semibold">Manage Deposits · ডিপোজিট অনুরোধ</h2><span className="text-xs text-slate-500">{deposits.filter(d=>d.status==='Pending').length} Pending</span></div><div className="space-y-3">{deposits.map(d=><div key={d.id} className="rounded-xl border border-line p-4"><div className="flex flex-wrap items-start justify-between gap-3"><div><div className="font-semibold">{d.method} · {money(d.amount)}</div><div className="mt-1 text-xs text-slate-400">Transaction ID: {d.transaction_id}</div><div className="mt-1 text-xs text-slate-500">Sender: {d.sender_number||'—'} · User ID: {d.user_id||'—'}</div><div className="mt-1 text-xs text-slate-500">{d.created_at?.slice(0,19).replace('T',' ')||''}</div></div><span className={`rounded-full px-2.5 py-1 text-xs ${d.status==='Approved'?'text-mint bg-mint/10':d.status==='Rejected'?'text-red-300 bg-red-400/10':'text-amber-200 bg-amber-400/10'}`}>{d.status}</span></div>{d.status==='Pending'&&<div className="mt-4 flex flex-wrap gap-2"><button disabled={depositBusy===d.id} onClick={()=>reviewDeposit(d.id,'Approved')} className="rounded-xl bg-mint/15 px-4 py-2 text-sm font-semibold text-mint disabled:opacity-50">{depositBusy===d.id?'Please wait...':'Approve'}</button><button disabled={depositBusy===d.id} onClick={()=>reviewDeposit(d.id,'Rejected')} className="rounded-xl bg-red-400/10 px-4 py-2 text-sm font-semibold text-red-300 disabled:opacity-50">Reject</button></div>}</div>)}{!deposits.length&&<p className="py-8 text-center text-sm text-slate-500">কোনো Deposit Request পাওয়া যায়নি।</p>}</div></div><div className="mt-6 rounded-2xl border border-line bg-panel p-5"><div className="mb-4 flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-semibold">Customer Management · কাস্টমার তালিকা</h2><p className="mt-1 text-xs text-slate-500">Customer account, current balance এবং সাম্প্রতিক অর্ডার দেখুন</p></div><input className="input !w-full sm:!w-72" value={customerSearch} onChange={e=>setCustomerSearch(e.target.value)} placeholder="নাম বা ইমেইল দিয়ে খুঁজুন"/></div>{customerLoading?<p className="py-6 text-center text-sm text-slate-500">কাস্টমার তালিকা লোড হচ্ছে...</p>:<div className="space-y-3">{customers.filter(c=>`${c.full_name||''} ${c.email||''}`.toLowerCase().includes(customerSearch.toLowerCase())).map(c=>{const customerOrders=orders.filter(o=>o.user_id===c.id);return <div key={c.id} className="rounded-xl border border-line p-4"><div className="flex flex-wrap items-start justify-between gap-3"><div><div className="font-semibold">{c.full_name||'নাম দেওয়া হয়নি'}</div><div className="mt-1 text-xs text-slate-400">{c.email||'ইমেইল পাওয়া যায়নি'}</div><div className="mt-1 break-all text-[10px] text-slate-600">ID: {c.id}</div></div><div className="text-right"><div className="text-xs text-slate-500">বর্তমান ব্যালেন্স</div><div className="font-bold text-mint">{money(c.balance)}</div><div className="mt-1 text-xs text-slate-500">Loaded orders: {customerOrders.length}</div></div></div><div className="mt-4 grid gap-2 sm:grid-cols-[1fr_auto_auto]"><input className="input" type="number" min="1" max="1000000" step="0.01" placeholder="টাকার পরিমাণ (BDT)" value={balanceAmounts[c.id]||''} onChange={e=>setBalanceAmounts(prev=>({...prev,[c.id]:e.target.value}))}/><button type="button" disabled={balanceBusy===c.id} onClick={()=>adjustCustomerBalance(c,'add')} className="rounded-xl bg-mint/15 px-4 py-2 text-sm font-semibold text-mint disabled:opacity-50">{balanceBusy===c.id?'অপেক্ষা করুন...':'টাকা যোগ'}</button><button type="button" disabled={balanceBusy===c.id} onClick={()=>adjustCustomerBalance(c,'deduct')} className="rounded-xl bg-red-400/10 px-4 py-2 text-sm font-semibold text-red-300 disabled:opacity-50">টাকা বিয়োগ</button></div>{customerOrders.length>0&&<div className="mt-3 border-t border-line pt-3"><div className="mb-2 text-xs font-semibold text-slate-400">Recent orders</div>{customerOrders.slice(0,3).map(o=><div key={o.id} className="flex flex-wrap justify-between gap-2 py-1 text-xs"><span>{o.service||o.services?.name||'Service'} · {o.id?.slice(0,10)}</span><span>{money(o.charge)} · {o.status}</span></div>)}</div>}</div>})}{!customers.length&&<p className="py-6 text-center text-sm text-slate-500">কাস্টমার পাওয়া যায়নি। Permission error হলে জানাও।</p>}{customers.length>0&&!customers.some(c=>`${c.full_name||''} ${c.email||''}`.toLowerCase().includes(customerSearch.toLowerCase()))&&<p className="py-6 text-center text-sm text-slate-500">এই নামে কোনো কাস্টমার পাওয়া যায়নি।</p>}</div>}</div><div className="mt-6 rounded-2xl border border-line bg-panel p-5"><h2 className="mb-4 font-semibold">{t.manage}</h2><div className="space-y-3">{orders.map(o=><div key={o.id} className="border-b border-line pb-3"><div className="flex flex-wrap items-center justify-between gap-3"><div><div className="text-sm font-medium">{o.id} · {o.service||o.services?.name}</div><div className="text-xs text-slate-500">{money(o.charge)} · {o.status}</div>{o.provider_order_id&&<div className="mt-1 text-xs text-brand">Provider Order ID: {o.provider_order_id}</div>}{o.provider_status&&<div className="mt-1 text-xs text-slate-400">Provider Status: {o.provider_status}{o.provider_last_checked_at?` · সর্বশেষ পরীক্ষা: ${new Date(o.provider_last_checked_at).toLocaleString()}`:''}</div>}</div><div className="flex flex-wrap items-center gap-2"><select className="input !w-auto !py-2 text-xs" value={o.status} onChange={e=>update(o.id,e.target.value)}>{['Pending','Processing','Partial','Completed','Cancelled','Refunded'].map(s=><option key={s}>{s}</option>)}</select>{o.mode==='api'&&o.provider_order_id&&<button type="button" disabled={providerStatusBusy===o.id} onClick={()=>checkA2ZOrderStatus(o)} className="btn-secondary !px-3 !py-2 text-xs disabled:opacity-50">{providerStatusBusy===o.id?'পরীক্ষা হচ্ছে...':'Provider Status পরীক্ষা'}</button>}{o.status!=='Refunded'&&(o.mode!=='api'||(!o.provider_submitted_at&&!o.provider_order_id)||['cancelled','canceled','failed'].includes(String(o.provider_status||'').trim().toLowerCase()))&&<button type="button" disabled={refundBusy===o.id} onClick={()=>refundOrder(o)} className="rounded-xl bg-red-400/10 px-3 py-2 text-xs font-semibold text-red-300 disabled:opacity-50">{refundBusy===o.id?'Refund হচ্ছে...':'Refund টাকা ফেরত'}</button>}</div></div></div>)}</div></div></>
}
export default App
