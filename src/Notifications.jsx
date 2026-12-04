import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Bell, CheckCheck, CreditCard, ShoppingBag, Wallet, X } from 'lucide-react'
import { supabase } from './lib/supabase'

const WHATSAPP_URL = 'https://wa.me/8801876598566'

const text = {
  en: {
    title: 'Notifications', markRead: 'Mark all as read', close: 'Close',
    empty: 'No notifications yet.', emptyHint: 'Order, deposit and balance updates will appear here.',
    signIn: 'Sign in to see your notifications.', loading: 'Loading...',
    orderNew: 'New order', orderStatus: 'Order status updated',
    depositNew: 'New deposit request', depositStatus: 'Deposit update', balance: 'Balance update',
    amount: 'Amount', status: 'Status', service: 'Service', method: 'Method', customer: 'Customer'
  },
  bn: {
    title: 'নোটিফিকেশন', markRead: 'সব পড়া হয়েছে', close: 'বন্ধ করুন',
    empty: 'এখনো কোনো নোটিফিকেশন নেই।', emptyHint: 'অর্ডার, ডিপোজিট ও ব্যালেন্সের আপডেট এখানে দেখা যাবে।',
    signIn: 'নোটিফিকেশন দেখতে সাইন ইন করুন।', loading: 'লোড হচ্ছে...',
    orderNew: 'নতুন অর্ডার', orderStatus: 'অর্ডারের স্ট্যাটাস আপডেট',
    depositNew: 'নতুন ডিপোজিট অনুরোধ', depositStatus: 'ডিপোজিট আপডেট', balance: 'ব্যালেন্স আপডেট',
    amount: 'পরিমাণ', status: 'স্ট্যাটাস', service: 'সার্ভিস', method: 'মাধ্যম', customer: 'কাস্টমার'
  }
}
const statusLabel = {
  en: {Pending:'Pending',Processing:'Processing',Completed:'Completed',Cancelled:'Cancelled',Refunded:'Refunded',Approved:'Approved',Rejected:'Rejected'},
  bn: {Pending:'পেন্ডিং',Processing:'প্রসেসিং',Completed:'সম্পন্ন',Cancelled:'বাতিল',Refunded:'রিফান্ড হয়েছে',Approved:'অনুমোদিত',Rejected:'প্রত্যাখ্যাত'}
}
const bdt = n => new Intl.NumberFormat('en-BD',{style:'currency',currency:'BDT',maximumFractionDigits:2}).format(Number(n||0))
const ms = v => { const x = v ? new Date(v).getTime() : 0; return Number.isFinite(x) ? x : 0 }

export function WhatsAppButton({lang}){
  const label = lang==='bn' ? 'WhatsApp-এ মেসেজ করুন' : 'Chat on WhatsApp'
  return <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" aria-label={label} title={label} className="bb-whatsapp">
    <svg viewBox="0 0 32 32" width="30" height="30" fill="currentColor" aria-hidden="true"><path d="M16.02 3C8.84 3 3 8.83 3 16c0 2.29.6 4.52 1.74 6.49L3 29l6.71-1.72A13 13 0 0 0 16.02 29C23.2 29 29 23.17 29 16S23.2 3 16.02 3Zm0 23.8c-1.95 0-3.86-.53-5.53-1.52l-.4-.24-3.98 1.02 1.06-3.88-.26-.4A10.76 10.76 0 0 1 5.22 16c0-5.95 4.85-10.8 10.8-10.8S26.8 10.05 26.8 16s-4.83 10.8-10.78 10.8Zm5.92-8.08c-.32-.16-1.92-.95-2.22-1.06-.3-.11-.51-.16-.73.16-.22.32-.84 1.06-1.03 1.28-.19.21-.38.24-.7.08-.32-.16-1.36-.5-2.59-1.6-.96-.85-1.6-1.9-1.79-2.22-.19-.32-.02-.5.14-.66.15-.14.32-.38.49-.57.16-.19.21-.32.32-.54.11-.21.05-.4-.03-.56-.08-.16-.73-1.76-1-2.4-.26-.63-.53-.54-.73-.55h-.62c-.21 0-.56.08-.85.4-.3.32-1.12 1.1-1.12 2.68s1.15 3.11 1.31 3.32c.16.21 2.26 3.45 5.47 4.84.76.33 1.36.53 1.82.68.77.24 1.46.21 2.01.13.61-.09 1.92-.78 2.19-1.54.27-.75.27-1.4.19-1.54-.08-.13-.3-.21-.62-.37Z"/></svg>
  </a>
}

export function NotificationBell({lang,user,profile}){
  const L = text[lang] || text.en
  const S = statusLabel[lang] || statusLabel.en
  const isAdmin = profile?.role === 'admin'
  const uid = user?.id
  const seenKey = uid ? `bb-notif-seen-${uid}` : ''
  const [open,setOpen] = useState(false)
  const [loading,setLoading] = useState(false)
  const [raw,setRaw] = useState({orders:[],deposits:[],wallet:[]})
  const [seenAt,setSeenAt] = useState(0)
  const box = useRef(null)

  useEffect(()=>{
    if(!seenKey){setSeenAt(0);return}
    try{setSeenAt(Number(localStorage.getItem(seenKey))||0)}catch{setSeenAt(0)}
  },[seenKey])

  const load = useCallback(async()=>{
    if(!supabase||!uid){setRaw({orders:[],deposits:[],wallet:[]});return}
    setLoading(true)
    try{
      let oq = supabase.from('orders').select('id,user_id,quantity,charge,status,created_at,updated_at,services(name)').order('created_at',{ascending:false}).limit(25)
      let dq = supabase.from('deposit_requests').select('id,user_id,amount,method,status,created_at').order('created_at',{ascending:false}).limit(25)
      if(!isAdmin){oq=oq.eq('user_id',uid);dq=dq.eq('user_id',uid)}
      const wq = supabase.from('wallet_transactions').select('id,amount,transaction_type,description,balance_after,created_at').eq('user_id',uid).order('created_at',{ascending:false}).limit(25)
      const [o,d,w] = await Promise.all([oq,dq,wq])
      setRaw({orders:o.data||[],deposits:d.data||[],wallet:w.data||[]})
    }catch{/* keep the last successful list */}
    finally{setLoading(false)}
  },[uid,isAdmin])

  useEffect(()=>{
    load()
    if(!uid)return
    const timer = setInterval(load,60000)
    return ()=>clearInterval(timer)
  },[load,uid])
  useEffect(()=>{if(open)load()},[open,load])

  useEffect(()=>{
    if(!open)return
    const onDown = e => {if(box.current && !box.current.contains(e.target))setOpen(false)}
    const onKey = e => {if(e.key==='Escape')setOpen(false)}
    document.addEventListener('mousedown',onDown);document.addEventListener('touchstart',onDown);document.addEventListener('keydown',onKey)
    return ()=>{document.removeEventListener('mousedown',onDown);document.removeEventListener('touchstart',onDown);document.removeEventListener('keydown',onKey)}
  },[open])

  const items = useMemo(()=>{
    const list = []
    for(const o of raw.orders){
      const created = ms(o.created_at), updated = ms(o.updated_at)
      const changed = updated - created > 5000 && o.status !== 'Pending'
      const name = o.services?.name || ''
      const code = String(o.id||'').slice(0,8)
      list.push({
        key:`o-${o.id}-${changed?o.status:'new'}`, ts: changed?updated:created, Icon:ShoppingBag,
        title: changed?L.orderStatus:L.orderNew,
        body: [`#${code}`, name, changed?`${L.status}: ${S[o.status]||o.status}`:`${L.amount}: ${bdt(o.charge)}`].filter(Boolean).join(' · ')
      })
    }
    for(const d of raw.deposits){
      const decided = d.status && d.status !== 'Pending'
      list.push({
        key:`d-${d.id}-${d.status}`, ts: ms(d.created_at), Icon:CreditCard,
        title: decided?L.depositStatus:L.depositNew,
        body: [`${L.method}: ${d.method}`, `${L.amount}: ${bdt(d.amount)}`, `${L.status}: ${S[d.status]||d.status}`].join(' · ')
      })
    }
    for(const w of raw.wallet){
      const credit = w.transaction_type==='credit'
      list.push({
        key:`w-${w.id}`, ts: ms(w.created_at), Icon:Wallet, tone: credit?'credit':'debit',
        title: L.balance,
        body: `${credit?'+':'−'}${bdt(w.amount)}${w.balance_after!=null?` · ${lang==='bn'?'বর্তমান ব্যালেন্স':'Balance'}: ${bdt(w.balance_after)}`:''}`
      })
    }
    return list.filter(x=>x.ts).sort((a,b)=>b.ts-a.ts).slice(0,40)
  },[raw,L,S,lang])

  const unread = items.filter(x=>x.ts>seenAt).length
  const markRead = () => {
    const stamp = Math.max(Date.now(),...items.map(x=>x.ts))
    setSeenAt(stamp)
    if(seenKey){try{localStorage.setItem(seenKey,String(stamp))}catch{/* storage unavailable */}}
  }
  const fmt = ts => new Date(ts).toLocaleString(lang==='bn'?'bn-BD':'en-GB',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'})

  return <div className="bb-notif" ref={box}>
    <button type="button" onClick={()=>setOpen(v=>!v)} aria-label={L.title} aria-expanded={open} className="relative rounded-xl border border-line p-2 text-slate-400 hover:bg-white/5">
      <Bell size={17}/>
      {unread>0&&<span className="bb-notif-badge">{unread>9?'9+':unread}</span>}
    </button>
    {open&&<div className="bb-notif-panel" role="dialog" aria-label={L.title}>
      <div className="bb-notif-head">
        <strong>{L.title}</strong>
        <div className="flex items-center gap-1">
          {unread>0&&<button type="button" onClick={markRead} className="bb-notif-link"><CheckCheck size={14}/>{L.markRead}</button>}
          <button type="button" onClick={()=>setOpen(false)} aria-label={L.close} className="bb-notif-x"><X size={16}/></button>
        </div>
      </div>
      <div className="bb-notif-list">
        {!uid?<p className="bb-notif-empty">{L.signIn}</p>
          :items.length?items.map(n=><div key={n.key} className={`bb-notif-item ${n.ts>seenAt?'is-new':''}`}>
            <span className={`bb-notif-icon ${n.tone||''}`}><n.Icon size={16}/></span>
            <div className="min-w-0 flex-1"><div className="bb-notif-title">{n.title}</div><div className="bb-notif-body">{n.body}</div><div className="bb-notif-time">{fmt(n.ts)}</div></div>
          </div>)
          :<div className="bb-notif-empty">{loading?L.loading:<><p>{L.empty}</p><p className="mt-1 text-xs opacity-70">{L.emptyHint}</p></>}</div>}
      </div>
    </div>}
  </div>
}
