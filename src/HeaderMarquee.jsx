import React from 'react'

// Continuous right-to-left gold marquee shown inside the header (between the logo and the balance button).
// Two identical groups sit side by side and the track slides left by exactly one group width,
// so the loop restarts on an identical frame: no gap, no pause, no jump.
const MARQUEE_TEXT = 'প্রতিটি বড় সাফল্যের শুরু হয় একটি ছোট পদক্ষেপ থেকে, আর আপনার সেই প্রথম পদক্ষেপ হতে পারে আজই। আপনি হয়তো নিজের ব্যবসাকে আরও বড় করতে চান, নিজের ব্র্যান্ডকে হাজারো মানুষের কাছে পরিচিত করতে চান কিংবা ডিজিটাল জগতে নিজের জন্য একটি শক্ত অবস্থান তৈরি করতে চান। স্বপ্ন যত বড়ই হোক, সঠিক পরিকল্পনা, ধৈর্য এবং নির্ভরযোগ্য সহযোগিতা থাকলে সামনে এগিয়ে যাওয়া অনেক সহজ হয়। সময়ের সঙ্গে তাল মিলিয়ে আপনার অনলাইন উপস্থিতিকে আরও শক্তিশালী করুন, নতুন সম্ভাবনার দরজা খুলুন এবং আপনার পরিশ্রমকে পৌঁছে দিন সাফল্যের নতুন উচ্চতায়। অন্যের সাফল্য দেখে থেমে থাকবেন না, আজ থেকেই নিজের সাফল্যের গল্প তৈরি করুন। আপনার লক্ষ্যই হোক আপনার অনুপ্রেরণা, আর আপনার প্রতিটি পদক্ষেপ হোক উন্নতির পথে এক নতুন অগ্রযাত্রা। BD BOOST আপনার ডিজিটাল স্বপ্নের পথে এগিয়ে চলার বিশ্বস্ত সঙ্গী।'

const items = () => Array.from({length:1},(_,i)=>
  <span className="bb-marquee-item" key={i}>
    <span className="bb-marquee-text">{MARQUEE_TEXT}</span><span className="bb-marquee-sep">✦</span>
  </span>)

export default function HeaderMarquee(){
  return <div className="bb-marquee" role="marquee" aria-label={MARQUEE_TEXT}>
    <div className="bb-marquee-viewport">
      <div className="bb-marquee-track" aria-hidden="true">
        <div className="bb-marquee-group">{items()}</div>
        <div className="bb-marquee-group">{items()}</div>
      </div>
    </div>
  </div>
}
