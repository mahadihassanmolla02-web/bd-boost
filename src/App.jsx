import React, { useEffect, useMemo, useState } from 'react'
import { NavLink, Route, Routes, useNavigate } from 'react-router-dom'
import {
  Activity, ArrowDownToLine, ArrowUpRight, Bell, Boxes, ChartNoAxesCombined,
  CheckCircle2, ChevronDown, CircleHelp, CreditCard, Globe2, LayoutDashboard,
  LogOut, Menu, Moon, Package, Plus, Search, Settings, ShieldCheck, ShoppingBag, Pencil,
  Sparkles, Users, Wallet, X, Zap
} from 'lucide-react'
import { supabase, isConfigured } from './lib/supabase'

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
const normalizeService = row => ({...row,min:row.min_quantity??row.min??1,max:row.max_quantity??row.max??100000})
const money = n => new Intl.NumberFormat('en-BD',{style:'currency',currency:'BDT',maximumFractionDigits:2}).format(Number(n||0))
const statusClass = s => s==='Completed'?'text-mint bg-mint/10':s==='Processing'?'text-blue-300 bg-blue-400/10':s==='Cancelled'?'text-red-300 bg-red-400/10':'text-amber-200 bg-amber-400/10'

function App(){
  const [lang,setLang] = useState(localStorage.getItem('bb-lang') || 'en')
  const [user,setUser] = useState(null)
  const [profile,setProfile] = useState(null)
  const [pageLoading,setPageLoading] = useState(true)
  const [menu,setMenu] = useState(false)
  const [toast,setToast] = useState('')
  const t = copy[lang]
  const [balance,setBalance] = useState(1250)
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
        supabase.from('services').select('*').eq('is_active',true).order('sort_order'),
        supabase.from('payment_settings').select('*').order('method')
      ])
      if(!alive)return
      if(profileError)notify('Profile load: '+profileError.message)
      if(p){setProfile(p);setBalance(Number(p.balance||0))}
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
  return <div className="min-h-screen bg-ink text-slate-100">
    <Sidebar t={t} menu={menu} setMenu={setMenu} isAdmin={profile?.role === "admin"} user={user} signOut={signOut}/>
    <div className="lg:pl-64">
      <header className="sticky top-0 z-30 border-b border-line/80 bg-ink/85 backdrop-blur-xl">
        <div className="flex h-[76px] items-center justify-between px-4 sm:px-7">
          <div className="flex items-center gap-3">
            <button onClick={()=>setMenu(!menu)} className="rounded-xl border border-line p-2 lg:hidden"><Menu size={19}/></button>
            <div><div className="font-semibold tracking-wide">BD BOOST</div><div className="text-xs text-slate-500">{t.dashboard}</div></div>
          </div>
          <div className="flex items-center gap-2 sm:gap-4">
            <button onClick={()=>setLang(lang==='en'?'bn':'en')} className="flex items-center gap-2 rounded-xl border border-line px-3 py-2 text-sm hover:bg-white/5"><Globe2 size={16}/><span>{lang==='en'?'EN':'বাংলা'}</span></button>
            <button className="relative rounded-xl border border-line p-2 text-slate-400"><Bell size={17}/><i className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-brand"/></button>
            <div className="hidden h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-brand to-indigo-400 text-sm font-bold sm:grid">{displayName.slice(0,1).toUpperCase()}</div>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-[1500px] p-4 sm:p-7">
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
    {toast&&<div className="fixed bottom-5 right-5 z-[70] max-w-sm rounded-xl border border-brand/40 bg-panel px-4 py-3 text-sm shadow-glow">{toast}</div>}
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
    <aside className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-line bg-[#0d1321] px-4 py-5 transition-transform lg:translate-x-0 ${menu?'translate-x-0':'-translate-x-full'}`}>
      <div className="mb-9 flex items-center justify-between px-2"><div className="flex items-center gap-3"><div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-brand to-indigo-400 shadow-glow"><Zap size={21} fill="white"/></div><div><div className="text-lg font-black tracking-wider">BD <span className="text-brand">BOOST</span></div><div className="text-[10px] uppercase tracking-[.22em] text-slate-500">Marketing panel</div></div></div><button onClick={()=>setMenu(false)} className="lg:hidden"><X/></button></div>
      <div className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[.2em] text-slate-600">Workspace</div>
      <nav className="space-y-1">{items.map(([to,Icon,label])=><NavLink onClick={()=>setMenu(false)} key={to} to={to} end={to==='/'} className={({isActive})=>`flex items-center gap-3 rounded-xl px-3 py-3 text-sm transition ${isActive?'bg-brand/15 font-semibold text-white ring-1 ring-brand/25':'text-slate-400 hover:bg-white/5 hover:text-white'}`}><Icon size={18}/>{label}</NavLink>)}</nav>
      <div className="mt-8 rounded-2xl border border-brand/20 bg-gradient-to-br from-brand/15 to-transparent p-4"><div className="mb-2 flex items-center gap-2 text-sm font-semibold"><Sparkles size={16} className="text-brand"/> BD BOOST Pro</div><p className="text-xs leading-5 text-slate-400">Manage legitimate promotion campaigns in one place.</p></div>
      <div className="mt-auto space-y-2 border-t border-line pt-4">
        {user&&<button onClick={signOut} className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-slate-400 hover:bg-white/5"><LogOut size={18}/>{t.signOut}</button>}
      </div>
    </aside>
  </>
}

function Auth({t,notify}){
  const [mode,setMode]=useState('login'),[email,setEmail]=useState(''),[password,setPassword]=useState(''),[name,setName]=useState(''),[busy,setBusy]=useState(false)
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
  return <div className="grid min-h-[70vh] items-center gap-10 lg:grid-cols-[1.1fr_.9fr]">
    <div className="hidden lg:block"><div className="mb-5 inline-flex items-center gap-2 rounded-full border border-brand/30 bg-brand/10 px-3 py-1.5 text-xs text-violet-200"><Sparkles size={14}/> Your marketing workspace</div><h1 className="max-w-xl text-5xl font-black leading-[1.12]">Grow your brand.<br/><span className="gradient-text">Boost your reach.</span></h1><p className="mt-5 max-w-lg leading-7 text-slate-400">A clear, simple workspace for legitimate advertising, content promotion and campaign management.</p><div className="mt-10 grid max-w-lg grid-cols-3 gap-3">{[['01','Transparent'],['02','Trackable'],['03','Reliable']].map(x=><div key={x[0]} className="rounded-2xl border border-line bg-panel/70 p-4"><div className="text-xs text-brand">{x[0]}</div><div className="mt-2 text-sm font-semibold">{x[1]}</div></div>)}</div></div>
    <div className="mx-auto w-full max-w-md rounded-3xl border border-line bg-panel/80 p-6 shadow-2xl sm:p-8"><div className="mb-7"><div className="mb-2 text-2xl font-bold">{mode==='login'?t.signIn:t.create}</div><p className="text-sm text-slate-400">{t.loginHint}</p></div>
      <div className="mb-6 grid grid-cols-2 rounded-xl bg-ink p-1"><button onClick={()=>setMode('login')} className={`rounded-lg py-2 text-sm ${mode==='login'?'bg-brand text-white':'text-slate-400'}`}>{t.signIn}</button><button onClick={()=>setMode('register')} className={`rounded-lg py-2 text-sm ${mode==='register'?'bg-brand text-white':'text-slate-400'}`}>{t.create}</button></div>
      <form onSubmit={submit} className="space-y-4">{mode==='register'&&<Field label={t.name} value={name} onChange={setName} placeholder="Your name"/>}<Field label={t.email} value={email} onChange={setEmail} type="email" placeholder="you@example.com"/><Field label={t.password} value={password} onChange={setPassword} type="password" placeholder="••••••••"/><button disabled={busy} className="btn-primary w-full">{busy?'Please wait...':mode==='login'?t.signIn:t.create}<ArrowUpRight size={16}/></button></form>
      <div className="mt-5 rounded-xl border border-amber-400/20 bg-amber-400/5 p-3 text-xs leading-5 text-amber-100/80"><b>{t.demo}:</b> {t.demoHint}</div>
    </div>
  </div>
}

function Field({label,value,onChange,placeholder,type='text'}){return <label className="block"><span className="mb-2 block text-xs font-medium text-slate-400">{label}</span><input required value={value} onChange={e=>onChange(e.target.value)} type={type} placeholder={placeholder} className="input"/></label>}
function Heading({eyebrow,title,description,action}){return <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><div className="mb-2 text-xs font-bold uppercase tracking-[.2em] text-brand">{eyebrow}</div><h1 className="text-2xl font-bold sm:text-3xl">{title}</h1>{description&&<p className="mt-2 text-sm text-slate-400">{description}</p>}</div>{action}</div>}
function Stat({label,value,change,Icon}){return <div className="rounded-2xl border border-line bg-panel/80 p-5"><div className="flex items-start justify-between"><span className="text-sm text-slate-400">{label}</span><span className="rounded-xl bg-brand/10 p-2.5 text-brand"><Icon size={19}/></span></div><div className="mt-4 text-2xl font-bold">{value}</div><div className="mt-1 text-xs text-slate-500">{change}</div></div>}
function Overview({t,displayName,balance,orders,notify}){
  const total=orders.length,done=orders.filter(o=>o.status==='Completed').length,active=orders.filter(o=>['Pending','Processing'].includes(o.status)).length
  return <><Heading eyebrow="Workspace / Overview" title={`${t.welcome}, ${displayName}`} description={t.subtitle}/>
    <div className="mb-7 overflow-hidden rounded-3xl border border-brand/25 bg-[radial-gradient(ellipse_at_top_right,rgba(124,92,255,.25),transparent_55%),linear-gradient(110deg,#151d32,#101626)] p-6 sm:p-8"><div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center"><div><div className="text-sm text-slate-400">{t.balance}</div><div className="mt-2 text-4xl font-black">{money(balance)}</div><div className="mt-3 flex items-center gap-2 text-xs text-mint"><CheckCircle2 size={14}/> Account wallet</div></div><div className="flex gap-3"><a className="btn-primary" href="/add-funds"><Plus size={17}/>{t.deposit}</a><a className="btn-secondary" href="/new-order"><ShoppingBag size={17}/>{t.place}</a></div></div></div>
    <div className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><Stat label={t.totalOrders} value={total} change="All time" Icon={Package}/><Stat label={t.inProgress} value={active} change="Pending + processing" Icon={Activity}/><Stat label={t.completed} value={done} change="Successfully completed" Icon={CheckCircle2}/><Stat label={t.revenue} value={money(0)} change="Your spending summary" Icon={ChartNoAxesCombined}/></div>
    <div className="mb-4 flex items-center justify-between"><h2 className="text-lg font-semibold">{t.recent}</h2><a href="/orders" className="text-sm text-brand">{t.viewAll} <ArrowUpRight size={14} className="inline"/></a></div><OrderTable t={t} orders={orders.slice(0,5)}/>
    <div className="mt-7 grid gap-4 md:grid-cols-2"><a href="/new-order" className="group rounded-2xl border border-line bg-panel p-5 hover:border-brand/50"><div className="mb-4 grid h-10 w-10 place-items-center rounded-xl bg-brand/15 text-brand"><Plus/></div><div className="font-semibold">{t.place}</div><p className="mt-1 text-sm text-slate-500">Browse approved services and start a campaign.</p></a><a href="/add-funds" className="group rounded-2xl border border-line bg-panel p-5 hover:border-brand/50"><div className="mb-4 grid h-10 w-10 place-items-center rounded-xl bg-mint/10 text-mint"><Wallet/></div><div className="font-semibold">{t.deposit}</div><p className="mt-1 text-sm text-slate-500">Submit a deposit request for admin review.</p></a></div>
  </>
}
function OrderTable({t,orders}){return <div className="overflow-hidden rounded-2xl border border-line bg-panel"><div className="overflow-x-auto"><table className="w-full min-w-[850px] text-left text-sm"><thead className="bg-white/[.03] text-xs text-slate-500"><tr>{[t.orderId,t.service,t.quantity,'Target URL',t.amount,t.status,'Date'].map(x=><th key={x} className="px-5 py-4 font-medium">{x}</th>)}</tr></thead><tbody className="divide-y divide-line/70">{orders.map((o,i)=><tr key={o.id||i} className="hover:bg-white/[.02]"><td className="px-5 py-4 font-mono text-xs text-brand">{o.id?.slice(0,12)||'—'}</td><td className="px-5 py-4">{o.service||o.services?.name||'Service'}</td><td className="px-5 py-4 tabular-nums">{o.quantity??'—'}</td><td className="max-w-[220px] px-5 py-4">{o.target_url?<a href={o.target_url} target="_blank" rel="noreferrer" className="block truncate text-brand hover:underline">{o.target_url}</a>:'—'}</td><td className="px-5 py-4">{money(o.charge)}</td><td className="px-5 py-4"><span className={`rounded-full px-2.5 py-1 text-xs ${statusClass(o.status)}`}>{o.status||'Pending'}</span></td><td className="px-5 py-4 text-slate-500">{o.created_at?.slice(0,10)||'—'}</td></tr>)}{!orders.length&&<tr><td colSpan="7" className="px-5 py-8 text-center text-slate-500">{t.noData}</td></tr>}</tbody></table></div></div>}
function NewOrder({t,services,balance,setBalance,setOrders,user,notify}){
  const [sid,setSid]=useState(''),[quantity,setQuantity]=useState(1),[link,setLink]=useState(''),[busy,setBusy]=useState(false)
  const service=services.find(s=>s.id===sid)
  const charge=service?Number(service.price||0)*Number(quantity||0):0
  const submit=async e=>{
    e.preventDefault()
    if(!service){notify('Select a service first.');return}
    if(!/^https?:\/\//i.test(link)){notify('Please enter a valid https:// target URL.');return}
    if(Number(quantity)<Number(service.min||1)||Number(quantity)>Number(service.max||100)){notify(`Quantity must be between ${service.min} and ${service.max}.`);return}
    if(charge>balance){notify('Insufficient balance. Add funds first.');return}
    setBusy(true)
    try{
      if(!supabase){notify('Demo mode: connect Supabase to save real orders.');return}
      const {data,error}=await supabase.rpc('create_order',{p_service_id:sid,p_quantity:Number(quantity),p_target_url:link})
      if(error)throw error
      const createdOrder=Array.isArray(data)?data[0]:data?.order||data
      if(createdOrder?.id)setOrders(prev=>[createdOrder,...prev.filter(row=>row.id!==createdOrder.id)])

      // Only dispatch A2Z-linked API services. Manual services remain in the admin queue.
      let dispatchMessage = 'অর্ডার জমা হয়েছে। Admin এটি ম্যানুয়ালি পরিচালনা করবেন।'
      if(service.mode === 'api' && service.provider_id === A2Z_PROVIDER_ID){
        const {data:dispatchData,error:dispatchError}=await supabase.functions.invoke('a2z-order-dispatch',{body:{order_id:createdOrder?.id}})
        if(dispatchError || !dispatchData?.success){
          dispatchMessage = 'অর্ডার ও টাকা সংরক্ষিত হয়েছে, কিন্তু Provider নিশ্চিতকরণ পাওয়া যায়নি। Admin-এর যাচাই প্রয়োজন। অর্ডার আবার জমা দেবেন না।'
        } else {
          dispatchMessage = `অর্ডার Provider-এ পাঠানো হয়েছে। Provider Order ID: ${dispatchData.provider_order_id}`
        }
      }

      const {data:latestProfile,error:balanceError}=await supabase.from('profiles').select('balance').eq('id',user.id).single()
      if(!balanceError && latestProfile)setBalance(Number(latestProfile.balance||0))
      notify(dispatchMessage)
    }catch(err){notify(err.message)}finally{setBusy(false)}
  }
  return <><Heading eyebrow="Orders / Create" title={t.newOrder} description={t.note}/><div className="grid gap-6 xl:grid-cols-[1fr_340px]"><form onSubmit={submit} className="rounded-2xl border border-line bg-panel p-5 sm:p-7"><div className="mb-6 flex items-center gap-2"><ShoppingBag className="text-brand"/><h2 className="font-semibold">{t.catalog}</h2></div><label className="mb-5 block"><span className="label">{t.choose}</span><select className="input" value={sid} onChange={e=>setSid(e.target.value)} required><option value="">{t.selectCategory}</option>{services.map(s=><option key={s.id} value={s.id}>{s.platform} · {s.name}</option>)}</select></label>{service&&<div className="mb-5 rounded-xl border border-brand/20 bg-brand/5 p-4"><div className="font-medium">{service.name}</div><div className="mt-2 flex flex-wrap gap-2 text-xs text-slate-400"><span>{service.platform}</span><span>·</span><span>{service.mode==='api'?t.api:t.manual}</span><span>·</span><span>{t.price}: {money(service.price)}</span></div></div>}<div className="mb-5"><label className="label">{t.quantity}</label><input className="input" type="number" min={service?.min||1} max={service?.max||100} value={quantity} onChange={e=>setQuantity(e.target.value)}/>{service&&<p className="mt-2 text-xs text-slate-500">{t.min}: {service.min} · {t.max}: {service.max}</p>}</div><Field label={t.link} value={link} onChange={setLink} placeholder="https://example.com/your-content"/><button disabled={busy||!service} className="btn-primary mt-6 w-full">{busy?'Submitting...':t.submit}<ArrowUpRight size={16}/></button></form><div className="space-y-4"><div className="rounded-2xl border border-line bg-panel p-5"><div className="text-sm text-slate-400">{t.balance}</div><div className="mt-2 text-2xl font-bold">{money(balance)}</div><a href="/add-funds" className="mt-4 inline-flex items-center gap-2 text-sm text-brand">{t.deposit}<ArrowUpRight size={14}/></a></div><div className="rounded-2xl border border-line bg-panel p-5"><div className="mb-4 font-semibold">Order summary</div><div className="flex justify-between py-2 text-sm text-slate-400"><span>{t.service}</span><span className="max-w-[140px] text-right text-slate-200">{service?.name||'—'}</span></div><div className="flex justify-between py-2 text-sm text-slate-400"><span>{t.quantity}</span><span className="text-slate-200">{quantity||0}</span></div><div className="mt-3 flex justify-between border-t border-line pt-4 font-semibold"><span>Total</span><span className="text-brand">{money(charge)}</span></div></div></div></div></>
}
function Orders({t,orders}){return <><Heading eyebrow="Orders / History" title={t.orders} description="Track every order and its latest status."/><OrderTable t={t} orders={orders}/></>}
function Services({t,services}){return <><Heading eyebrow="Catalog" title={t.catalog} description={t.catalogHint}/><div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{services.map(s=><div key={s.id} className="rounded-2xl border border-line bg-panel p-5"><div className="mb-4 flex items-center justify-between"><span className="rounded-lg bg-brand/10 px-3 py-1.5 text-xs text-violet-200">{s.platform}</span><span className="text-xs text-slate-500">{s.mode==='api'?t.api:t.manual}</span></div><h3 className="font-semibold">{s.name}</h3><p className="mt-2 text-sm text-slate-500">{s.category}</p><div className="mt-5 flex items-end justify-between"><div><div className="text-xs text-slate-500">{t.price}</div><div className="mt-1 text-xl font-bold">{money(s.price)}</div></div><a href="/new-order" className="btn-secondary">{t.place}<ArrowUpRight size={14}/></a></div></div>)}</div></>}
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
function SettingsPage({t,profile,user,notify}){const [name,setName]=useState(profile?.full_name||'');const save=async e=>{e.preventDefault();try{if(supabase){const {error}=await supabase.from('profiles').update({full_name:name}).eq('id',user.id);if(error)throw error}notify('Profile updated.')}catch(err){notify(err.message)}};return <><Heading eyebrow="Account" title={t.settings}/><form onSubmit={save} className="max-w-xl rounded-2xl border border-line bg-panel p-6"><Field label={t.name} value={name} onChange={setName} placeholder="Your full name"/><div className="mt-5"><Field label={t.email} value={user.email} onChange={()=>{}} type="email"/></div><button className="btn-primary mt-6">{t.save}</button></form></>}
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
  const [providerSyncing,setProviderSyncing]=useState(false)
  const [managedServices,setManagedServices]=useState([])
  const [serviceSearch,setServiceSearch]=useState('')
  const [editingServiceId,setEditingServiceId]=useState('')
  const [serviceDraft,setServiceDraft]=useState({name:'',price:'',min_quantity:'1',max_quantity:'100000',is_active:false})
  const [serviceSaving,setServiceSaving]=useState(false)
  const testA2ZProvider=async()=>{
    if(!supabase){notify('লাইভ Supabase সংযোগ প্রয়োজন।');return}
    setProviderLoading(true)
    try{
      const {data,error}=await supabase.functions.invoke('a2z-provider',{body:{}})
      if(error)throw error
      if(!data?.success)throw new Error(data?.error||'A2Z provider request failed.')
      setProviderServices(Array.isArray(data.services)?data.services:[])
      notify(`A2Z থেকে ${Array.isArray(data.services)?data.services.length:0}টি সার্ভিস পাওয়া গেছে।`)
    }catch(err){notify(err.message||'A2Z provider request failed.')}
    finally{setProviderLoading(false)}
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
      const {data:allRows,error:readError}=await supabase.from('services').select('*').order('name')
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
      const {data:existing,error:existingError}=await supabase.from('services').select('provider_service_id').not('provider_service_id','is',null)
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
      const {data:updated,error:readError}=await supabase.from('services').select('*').eq('is_active',true).order('sort_order')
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
        .not('provider_service_id','is',null)
        .select('id')
      if(error)throw error
      const [{data:allRows,error:allError},{data:activeRows,error:activeError}]=await Promise.all([
        supabase.from('services').select('*').order('name'),
        supabase.from('services').select('*').eq('is_active',true).order('sort_order')
      ])
      if(allError)throw allError
      if(activeError)throw activeError
      setManagedServices(allRows||[])
      setServices((activeRows||[]).map(normalizeService))
      notify(`${data?.length||0}টি A2Z সার্ভিস API Mode-এ ঠিক হয়েছে। চালু/বন্ধ অবস্থা অপরিবর্তিত।`)
    }catch(err){notify('A2Z সার্ভিস ঠিক করা যায়নি: '+(err.message||'অজানা সমস্যা'))}
    finally{setProviderImporting(false)}
  }
  useEffect(()=>setPaymentDraft(paymentSettings),[paymentSettings])
  useEffect(()=>{
    if(!isAdmin || !supabase)return
    let alive=true
    ;(async()=>{
      const {data,error}=await supabase.from('services').select('*').order('name')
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
      is_active:Boolean(service.is_active)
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
      const changes={name:serviceDraft.name.trim(),price:priceValue,min_quantity:minValue,max_quantity:maxValue,is_active:serviceDraft.is_active}
      const {data,error}=await supabase.from('services').update(changes).eq('id',editingServiceId).select().single()
      if(error)throw error
      setManagedServices(prev=>prev.map(item=>item.id===editingServiceId?data:item))
      const {data:activeRows,error:activeError}=await supabase.from('services').select('*').eq('is_active',true).order('sort_order')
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
      const {data,error}=await supabase.functions.invoke('a2z-order-status',{body:{order_id:order.id}})
      if(error)throw error
      if(!data?.success)throw new Error(data?.error||'Provider Status পরীক্ষা করা যায়নি।')
      setOrders(prev=>prev.map(item=>item.id===order.id?{
        ...item,
        status:data.local_status||item.status,
        provider_status:data.provider_status??item.provider_status,
        provider_charge:data.provider_charge??item.provider_charge,
        provider_start_count:data.provider_start_count??item.provider_start_count,
        provider_last_checked_at:new Date().toISOString()
      }:item))
      notify(`A2Z Status: ${data.provider_status} · ওয়েবসাইট Status: ${data.local_status||order.status}`)
    }catch(err){notify(err.message||'Provider Status পরীক্ষা করা যায়নি।')}
    finally{setProviderStatusBusy('')}
  }
  const refundOrder=async(order)=>{
    if(!supabase){notify('লাইভ Supabase সংযোগ প্রয়োজন।');return}
    if(!order?.id||!order?.user_id){notify('অর্ডারের প্রয়োজনীয় তথ্য পাওয়া যায়নি।');return}
    if(order.status==='Refunded'){notify('এই অর্ডারের টাকা আগেই ফেরত দেওয়া হয়েছে।');return}
    const providerStatus=String(order.provider_status||'').trim().toLowerCase()
    const providerCancelled=['cancelled','canceled','failed'].includes(providerStatus)
    const apiNotSubmitted=order.mode!=='api'||(!order.provider_submitted_at&&!order.provider_order_id)
    if(order.mode==='api'&&!apiNotSubmitted&&!providerCancelled){
      notify('A2Z Provider-এর Cancel নিশ্চিত না হওয়া পর্যন্ত Refund করা যাবে না।')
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
  return <><Heading eyebrow="Control center" title={t.adminTitle} description="Manage services and review customer orders."/><div className="mb-6 rounded-2xl border border-line bg-panel p-5"><div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-semibold">A2Z Provider · API পরীক্ষা</h2><p className="mt-1 text-sm text-slate-400">লগইন করা Admin হিসেবে Provider-এর সার্ভিস তালিকা পরীক্ষা করুন।</p></div><button type="button" onClick={testA2ZProvider} disabled={providerLoading} className="btn-primary disabled:opacity-50">{providerLoading?'পরীক্ষা হচ্ছে...':'A2Z সার্ভিস পরীক্ষা'}<ArrowUpRight size={16}/></button></div>{providerServices.length>0&&<div className="mt-4 border-t border-line pt-4">
  <div className="mb-4 rounded-xl border border-brand/30 bg-brand/5 p-4">
    <h3 className="font-semibold">A2Z অটোমেটিক মূল্য নির্ধারণ</h3>
    <p className="mt-1 text-xs leading-5 text-slate-400">A2Z rate (USD / ১,০০০ ইউনিট) থেকে BDT-তে হিসাব করে সব মিলে যাওয়া Provider সার্ভিসের দাম আপডেট করুন।</p>
    <label className="mt-3 block max-w-xs text-sm text-slate-300">১ USD-এর BDT মূল্য
      <input className="input mt-2" type="number" min="0.01" step="0.001" value={usdBdtRate} onChange={e=>setUsdBdtRate(e.target.value)}/>
    </label>
    <div className="mt-3 text-xs leading-5 text-slate-400">লাভের নিয়ম: ক্রয়মূল্য ২০০ টাকা পর্যন্ত +৫০; ২০০ টাকার বেশি থেকে ১,০০০ টাকা পর্যন্ত +১০০; ১,০০০ টাকার বেশি +৫০০। বিক্রয়মূল্য প্রতি ইউনিট হিসেবে সংরক্ষণ হবে।</div>
    <button type="button" onClick={syncA2ZPrices} disabled={providerSyncing||providerLoading} className="btn-primary mt-4 disabled:opacity-50">{providerSyncing?'দাম আপডেট হচ্ছে...':'সব A2Z সার্ভিসের দাম হিসাব ও আপডেট করুন'}</button>
    <p className="mt-2 text-[11px] text-amber-200">এই কাজ সার্ভিস চালু করবে না। অর্ডারও পাঠাবে না। USD/BDT রেট আপডেট করার আগে যাচাই করুন।</p>
  </div>
  <p className="mb-3 text-sm text-slate-400">নতুন সার্ভিস ইমপোর্টের প্রয়োজন হলে নিচের অপশন ব্যবহার করুন। আগে থেকে যুক্ত সার্ভিস আবার যোগ হবে না।</p>
  <div className="mb-4 rounded-xl border border-amber-400/20 bg-amber-400/5 p-3">
    <p className="mb-2 text-xs leading-5 text-amber-100/80">আগে থেকে ডেটাবেজে থাকা A2Z সার্ভিসগুলো API Mode-এ ঠিক করুন। এতে কোনো সার্ভিস চালু হবে না; পুরোনো নিজস্ব সার্ভিস অপরিবর্তিত থাকবে।</p>
    <button type="button" disabled={providerImporting} onClick={repairExistingA2ZServices} className="btn-secondary disabled:opacity-50">{providerImporting?'আপডেট হচ্ছে...':'আগে থেকে যুক্ত A2Z সার্ভিস API Mode-এ ঠিক করুন'}</button>
  </div>
  <label className="mb-3 block text-sm text-slate-300">প্রতি ইউনিটের বিক্রয়মূল্য (BDT)
    <input className="input mt-2 max-w-xs" type="number" min="0.01" step="0.01" value={providerRetailPrice} onChange={e=>setProviderRetailPrice(e.target.value)}/>
  </label>
  <div className="mb-3 flex flex-wrap gap-2">
    <button type="button" onClick={()=>setSelectedProviderIds(providerServices.map(x=>String(x.service)))} className="btn-secondary">সব নির্বাচন</button>
    <button type="button" onClick={()=>setSelectedProviderIds([])} className="btn-secondary">নির্বাচন বাতিল</button>
    <button type="button" disabled={providerImporting} onClick={()=>importA2ZServices(false)} className="btn-primary disabled:opacity-50">{providerImporting?'যুক্ত হচ্ছে...':'নির্বাচিত সার্ভিস যুক্ত করুন'}</button>
    <button type="button" disabled={providerImporting} onClick={()=>importA2ZServices(true)} className="btn-primary disabled:opacity-50">{providerImporting?'যুক্ত হচ্ছে...':'সব সার্ভিস যুক্ত করুন'}</button>
  </div>
  <div className="max-h-96 space-y-2 overflow-auto">
    {providerServices.map((item,index)=><label key={`${item.service}-${index}`} className="flex cursor-pointer flex-wrap items-center justify-between gap-2 rounded-lg border border-line p-3 text-sm">
      <span className="flex items-center gap-2"><input type="checkbox" checked={selectedProviderIds.includes(String(item.service))} onChange={e=>setSelectedProviderIds(prev=>e.target.checked?[...prev,String(item.service)]:prev.filter(id=>id!==String(item.service)))}/><span>{item.name||'Unnamed service'} <span className="text-xs text-slate-500">(ID: {item.service})</span></span></span>
      <span className="text-xs text-slate-400">{item.category||'—'} · Provider rate: {item.rate??'—'} · Min: {item.min??'—'} · Max: {item.max??'—'}</span>
    </label>)}
  </div>
</div>}</div><div className="mb-6 grid gap-4 sm:grid-cols-3"><Stat label={t.totalOrders} value={orders.length} change="Loaded orders" Icon={Package}/><Stat label={t.services} value={services.length} change="Active catalog items" Icon={Boxes}/><Stat label={t.users} value={customers.length} change="Customer accounts loaded" Icon={Users}/></div><div className="mb-6 rounded-2xl border border-line bg-panel p-5"><div className="mb-4 flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-semibold">Support Management · কাস্টমার সাপোর্ট</h2><p className="mt-1 text-xs text-slate-500">কাস্টমারের মেসেজ দেখুন, উত্তর দিন এবং Ticket-এর অবস্থা পরিবর্তন করুন।</p></div><div className="flex items-center gap-2"><span className="text-xs text-slate-500">{supportTickets.filter(ticket=>ticket.status==='Open').length}টি Open</span><button type="button" onClick={loadSupportTickets} disabled={supportLoading} className="btn-secondary !px-3 !py-2 text-xs disabled:opacity-50">{supportLoading?'লোড হচ্ছে...':'রিফ্রেশ'}</button></div></div>{supportLoading?<p className="py-8 text-center text-sm text-slate-500">Support Ticket লোড হচ্ছে...</p>:<div className="space-y-3">{supportTickets.map(ticket=>{const customer=customers.find(item=>item.id===ticket.user_id);return <div key={ticket.id} className="rounded-xl border border-line p-4"><div className="flex flex-wrap items-start justify-between gap-3"><div className="min-w-0"><div className="font-semibold">{ticket.subject}</div><div className="mt-1 text-xs text-slate-400">{customer?.full_name||customer?.email||'Customer'} · {ticket.created_at?new Date(ticket.created_at).toLocaleString():'—'}</div><div className="mt-1 break-all text-[10px] text-slate-600">Customer ID: {ticket.user_id}</div></div><div className="flex items-center gap-2"><span className={`rounded-full px-2.5 py-1 text-xs ${ticket.status==='Answered'?'bg-mint/10 text-mint':ticket.status==='Closed'?'bg-white/10 text-slate-300':'bg-amber-400/10 text-amber-200'}`}>{ticket.status||'Open'}</span><select aria-label="Ticket status" className="input !w-auto !py-2 text-xs" value={ticket.status||'Open'} disabled={supportBusy===ticket.id} onChange={e=>updateSupportStatus(ticket,e.target.value)}><option value="Open">Open</option><option value="Answered">Answered</option><option value="Closed">Closed</option></select></div></div><div className="mt-3 whitespace-pre-wrap rounded-xl bg-white/[.03] p-3 text-sm leading-6 text-slate-300">{ticket.message}</div>{ticket.admin_reply&&<div className="mt-3 rounded-xl border border-mint/20 bg-mint/5 p-3"><div className="mb-1 text-xs font-semibold text-mint">Admin-এর উত্তর {ticket.replied_at?`· ${new Date(ticket.replied_at).toLocaleString()}`:''}</div><div className="whitespace-pre-wrap text-sm leading-6 text-slate-300">{ticket.admin_reply}</div></div>}<label className="mt-4 block text-xs text-slate-400">কাস্টমারকে উত্তর লিখুন<textarea className="input mt-2 min-h-24" value={supportReplies[ticket.id]??ticket.admin_reply??''} onChange={e=>setSupportReplies(prev=>({...prev,[ticket.id]:e.target.value}))} placeholder="আপনার উত্তর লিখুন..."/></label><div className="mt-3 flex flex-wrap gap-2"><button type="button" disabled={supportBusy===ticket.id} onClick={()=>saveSupportReply(ticket)} className="btn-primary !px-4 !py-2 text-sm disabled:opacity-50">{supportBusy===ticket.id?'সংরক্ষণ হচ্ছে...':'উত্তর সংরক্ষণ করুন'}</button></div></div>})}{!supportTickets.length&&<p className="py-8 text-center text-sm text-slate-500">এখনো কোনো Support Ticket পাওয়া যায়নি।</p>}</div>}</div><div className="grid gap-6 xl:grid-cols-2"><div className="rounded-2xl border border-line bg-panel p-5"><h2 className="mb-4 font-semibold">Add a service</h2><form onSubmit={add} className="space-y-3"><Field label="Service name" value={newName} onChange={setNewName} placeholder="Campaign name"/><select className="input" value={platform} onChange={e=>setPlatform(e.target.value)}>{['Facebook','YouTube','Instagram','TikTok','Other'].map(x=><option key={x}>{x}</option>)}</select><Field label="Price (BDT)" value={price} onChange={setPrice} type="number"/><button className="btn-primary">Add service <Plus size={15}/></button></form></div><div className="rounded-2xl border border-line bg-panel p-5"><div className="mb-4 flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-semibold">সার্ভিস খুঁজুন ও এডিট করুন</h2><p className="mt-1 text-xs text-slate-500">নাম, ক্যাটাগরি বা Provider ID দিয়ে সার্চ করে দাম ও অবস্থা পরিবর্তন করুন</p></div><span className="text-xs text-slate-500">মোট {managedServices.length}টি</span></div><input className="input mb-4" value={serviceSearch} onChange={e=>setServiceSearch(e.target.value)} placeholder="সার্ভিসের নাম / ক্যাটাগরি / Provider ID লিখে সার্চ করুন"/><div className="max-h-[680px] space-y-3 overflow-y-auto">{managedServices.filter(s=>`${s.name||''} ${s.platform||''} ${s.category||''} ${s.provider_service_id||''}`.toLowerCase().includes(serviceSearch.toLowerCase())).map(s=><div key={s.id} className="rounded-xl border border-line p-3"><div className="flex flex-wrap items-center justify-between gap-3"><div className="min-w-0"><div className="text-sm font-medium">{s.name}</div><div className="mt-1 text-xs text-slate-500">{s.platform||'—'} · {s.category||'—'} · Provider ID: {s.provider_service_id||'নিজস্ব'}</div><div className="mt-1 text-sm font-semibold text-brand">{money(s.price)} <span className="text-xs font-normal text-slate-500">প্রতি ইউনিট</span></div></div><div className="flex items-center gap-2"><span className={`rounded-full px-2 py-1 text-xs ${s.is_active?'bg-mint/10 text-mint':'bg-amber-400/10 text-amber-200'}`}>{s.is_active?'চালু':'বন্ধ'}</span><button type="button" onClick={()=>startServiceEdit(s)} className="btn-secondary !px-3 !py-2 text-xs"><Pencil size={14}/> এডিট</button></div></div>{editingServiceId===s.id&&<form onSubmit={saveServiceEdit} className="mt-4 grid gap-3 border-t border-line pt-4"><label className="text-xs text-slate-400">সার্ভিসের নাম<input className="input mt-1" value={serviceDraft.name} onChange={e=>setServiceDraft(p=>({...p,name:e.target.value}))}/></label><label className="text-xs text-slate-400">বিক্রয়মূল্য (BDT) — প্রতি ১টি ইউনিট<input className="input mt-1" type="number" min="0.01" step="0.01" value={serviceDraft.price} onChange={e=>setServiceDraft(p=>({...p,price:e.target.value}))}/></label><div className="grid grid-cols-2 gap-3"><label className="text-xs text-slate-400">সর্বনিম্ন অর্ডার<input className="input mt-1" type="number" min="1" step="1" value={serviceDraft.min_quantity} onChange={e=>setServiceDraft(p=>({...p,min_quantity:e.target.value}))}/></label><label className="text-xs text-slate-400">সর্বোচ্চ অর্ডার<input className="input mt-1" type="number" min="1" step="1" value={serviceDraft.max_quantity} onChange={e=>setServiceDraft(p=>({...p,max_quantity:e.target.value}))}/></label></div><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={serviceDraft.is_active} onChange={e=>setServiceDraft(p=>({...p,is_active:e.target.checked}))}/> কাস্টমারদের জন্য সার্ভিস চালু রাখুন</label><div className="flex flex-wrap gap-2"><button disabled={serviceSaving} className="btn-primary disabled:opacity-50">{serviceSaving?'সংরক্ষণ হচ্ছে...':'পরিবর্তন সংরক্ষণ করুন'}</button><button type="button" onClick={()=>setEditingServiceId('')} className="btn-secondary">বাতিল</button></div></form>}</div>)}{!managedServices.length&&<p className="py-6 text-center text-sm text-slate-500">সার্ভিস লোড হচ্ছে অথবা কোনো সার্ভিস নেই।</p>}{managedServices.length>0&&!managedServices.some(s=>`${s.name||''} ${s.platform||''} ${s.category||''} ${s.provider_service_id||''}`.toLowerCase().includes(serviceSearch.toLowerCase()))&&<p className="py-6 text-center text-sm text-slate-500">এই নামে কোনো সার্ভিস পাওয়া যায়নি।</p>}</div></div></div><div className="mt-6 rounded-2xl border border-line bg-panel p-5"><h2 className="mb-4 font-semibold">Payment Settings · পেমেন্ট নম্বর</h2><p className="mb-4 text-sm text-slate-400">এখানে নিজের যাচাইকৃত bKash, Nagad ও Rocket নম্বর যোগ করুন। নম্বর সংরক্ষণের পর Customer-এর Add Funds পেজে দেখা যাবে।</p><form onSubmit={savePayment} className="grid gap-4 md:grid-cols-3">{paymentDraft.map((item,index)=><div key={item.method} className="rounded-xl border border-line p-4"><div className="mb-3 font-semibold">{item.method}</div><label className="block text-xs text-slate-400">Payment number<input className="input mt-2" value={item.account_number} onChange={e=>setPaymentDraft(prev=>prev.map((x,i)=>i===index?{...x,account_number:e.target.value}:x))} placeholder="01XXXXXXXXX" /></label><label className="mt-3 block text-xs text-slate-400">Instructions<textarea className="input mt-2 min-h-20" value={item.instructions||''} onChange={e=>setPaymentDraft(prev=>prev.map((x,i)=>i===index?{...x,instructions:e.target.value}:x))}/></label></div>)}<div className="md:col-span-3"><button className="btn-primary">Save payment settings</button></div></form></div><div className="mt-6 rounded-2xl border border-line bg-panel p-5"><div className="mb-4 flex flex-wrap items-center justify-between gap-2"><h2 className="font-semibold">Manage Deposits · ডিপোজিট অনুরোধ</h2><span className="text-xs text-slate-500">{deposits.filter(d=>d.status==='Pending').length} Pending</span></div><div className="space-y-3">{deposits.map(d=><div key={d.id} className="rounded-xl border border-line p-4"><div className="flex flex-wrap items-start justify-between gap-3"><div><div className="font-semibold">{d.method} · {money(d.amount)}</div><div className="mt-1 text-xs text-slate-400">Transaction ID: {d.transaction_id}</div><div className="mt-1 text-xs text-slate-500">Sender: {d.sender_number||'—'} · User ID: {d.user_id||'—'}</div><div className="mt-1 text-xs text-slate-500">{d.created_at?.slice(0,19).replace('T',' ')||''}</div></div><span className={`rounded-full px-2.5 py-1 text-xs ${d.status==='Approved'?'text-mint bg-mint/10':d.status==='Rejected'?'text-red-300 bg-red-400/10':'text-amber-200 bg-amber-400/10'}`}>{d.status}</span></div>{d.status==='Pending'&&<div className="mt-4 flex flex-wrap gap-2"><button disabled={depositBusy===d.id} onClick={()=>reviewDeposit(d.id,'Approved')} className="rounded-xl bg-mint/15 px-4 py-2 text-sm font-semibold text-mint disabled:opacity-50">{depositBusy===d.id?'Please wait...':'Approve'}</button><button disabled={depositBusy===d.id} onClick={()=>reviewDeposit(d.id,'Rejected')} className="rounded-xl bg-red-400/10 px-4 py-2 text-sm font-semibold text-red-300 disabled:opacity-50">Reject</button></div>}</div>)}{!deposits.length&&<p className="py-8 text-center text-sm text-slate-500">কোনো Deposit Request পাওয়া যায়নি।</p>}</div></div><div className="mt-6 rounded-2xl border border-line bg-panel p-5"><div className="mb-4 flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-semibold">Customer Management · কাস্টমার তালিকা</h2><p className="mt-1 text-xs text-slate-500">Customer account, current balance এবং সাম্প্রতিক অর্ডার দেখুন</p></div><input className="input !w-full sm:!w-72" value={customerSearch} onChange={e=>setCustomerSearch(e.target.value)} placeholder="নাম বা ইমেইল দিয়ে খুঁজুন"/></div>{customerLoading?<p className="py-6 text-center text-sm text-slate-500">কাস্টমার তালিকা লোড হচ্ছে...</p>:<div className="space-y-3">{customers.filter(c=>`${c.full_name||''} ${c.email||''}`.toLowerCase().includes(customerSearch.toLowerCase())).map(c=>{const customerOrders=orders.filter(o=>o.user_id===c.id);return <div key={c.id} className="rounded-xl border border-line p-4"><div className="flex flex-wrap items-start justify-between gap-3"><div><div className="font-semibold">{c.full_name||'নাম দেওয়া হয়নি'}</div><div className="mt-1 text-xs text-slate-400">{c.email||'ইমেইল পাওয়া যায়নি'}</div><div className="mt-1 break-all text-[10px] text-slate-600">ID: {c.id}</div></div><div className="text-right"><div className="text-xs text-slate-500">বর্তমান ব্যালেন্স</div><div className="font-bold text-mint">{money(c.balance)}</div><div className="mt-1 text-xs text-slate-500">Loaded orders: {customerOrders.length}</div></div></div><div className="mt-4 grid gap-2 sm:grid-cols-[1fr_auto_auto]"><input className="input" type="number" min="1" max="1000000" step="0.01" placeholder="টাকার পরিমাণ (BDT)" value={balanceAmounts[c.id]||''} onChange={e=>setBalanceAmounts(prev=>({...prev,[c.id]:e.target.value}))}/><button type="button" disabled={balanceBusy===c.id} onClick={()=>adjustCustomerBalance(c,'add')} className="rounded-xl bg-mint/15 px-4 py-2 text-sm font-semibold text-mint disabled:opacity-50">{balanceBusy===c.id?'অপেক্ষা করুন...':'টাকা যোগ'}</button><button type="button" disabled={balanceBusy===c.id} onClick={()=>adjustCustomerBalance(c,'deduct')} className="rounded-xl bg-red-400/10 px-4 py-2 text-sm font-semibold text-red-300 disabled:opacity-50">টাকা বিয়োগ</button></div>{customerOrders.length>0&&<div className="mt-3 border-t border-line pt-3"><div className="mb-2 text-xs font-semibold text-slate-400">Recent orders</div>{customerOrders.slice(0,3).map(o=><div key={o.id} className="flex flex-wrap justify-between gap-2 py-1 text-xs"><span>{o.service||o.services?.name||'Service'} · {o.id?.slice(0,10)}</span><span>{money(o.charge)} · {o.status}</span></div>)}</div>}</div>})}{!customers.length&&<p className="py-6 text-center text-sm text-slate-500">কাস্টমার পাওয়া যায়নি। Permission error হলে জানাও।</p>}{customers.length>0&&!customers.some(c=>`${c.full_name||''} ${c.email||''}`.toLowerCase().includes(customerSearch.toLowerCase()))&&<p className="py-6 text-center text-sm text-slate-500">এই নামে কোনো কাস্টমার পাওয়া যায়নি।</p>}</div>}</div><div className="mt-6 rounded-2xl border border-line bg-panel p-5"><h2 className="mb-4 font-semibold">{t.manage}</h2><div className="space-y-3">{orders.map(o=><div key={o.id} className="border-b border-line pb-3"><div className="flex flex-wrap items-center justify-between gap-3"><div><div className="text-sm font-medium">{o.id} · {o.service||o.services?.name}</div><div className="text-xs text-slate-500">{money(o.charge)} · {o.status}</div>{o.provider_order_id&&<div className="mt-1 text-xs text-brand">A2Z Provider Order ID: {o.provider_order_id}</div>}{o.provider_status&&<div className="mt-1 text-xs text-slate-400">Provider Status: {o.provider_status}{o.provider_last_checked_at?` · সর্বশেষ পরীক্ষা: ${new Date(o.provider_last_checked_at).toLocaleString()}`:''}</div>}</div><div className="flex flex-wrap items-center gap-2"><select className="input !w-auto !py-2 text-xs" value={o.status} onChange={e=>update(o.id,e.target.value)}>{['Pending','Processing','Completed','Cancelled'].map(s=><option key={s}>{s}</option>)}</select>{o.mode==='api'&&o.provider_order_id&&<button type="button" disabled={providerStatusBusy===o.id} onClick={()=>checkA2ZOrderStatus(o)} className="btn-secondary !px-3 !py-2 text-xs disabled:opacity-50">{providerStatusBusy===o.id?'পরীক্ষা হচ্ছে...':'A2Z Status পরীক্ষা'}</button>}{o.status!=='Refunded'&&(o.mode!=='api'||(!o.provider_submitted_at&&!o.provider_order_id)||['cancelled','canceled','failed'].includes(String(o.provider_status||'').trim().toLowerCase()))&&<button type="button" disabled={refundBusy===o.id} onClick={()=>refundOrder(o)} className="rounded-xl bg-red-400/10 px-3 py-2 text-xs font-semibold text-red-300 disabled:opacity-50">{refundBusy===o.id?'Refund হচ্ছে...':'Refund টাকা ফেরত'}</button>}</div></div></div>)}</div></div></>
}
export default App
