import { Link } from "react-router-dom";

function PassportCard() { return <div className="absolute right-2 top-5 hidden w-72 rounded-2xl bg-white p-5 text-slate-800 shadow-2xl lg:block xl:right-8">
  <div className="flex items-center gap-3"><div className="grid h-11 w-11 place-items-center rounded-full bg-[#e8edf3] font-bold text-[#17345d]">RS</div><div><div className="font-bold">Ramesh Shrestha</div><div className="text-xs text-slate-500">Hospitality Professional</div></div><span className="ml-auto rounded-full bg-emerald-50 px-2 py-1 text-[10px] text-emerald-700">Passport</span></div>
  <div className="mt-4 grid grid-cols-2 gap-2">{[["Experience","5+ years"],["Specialty","Food & Beverage"],["Location","Kathmandu, Nepal"],["Status","In progress"]].map(([a,b])=><div key={a} className="rounded-lg bg-slate-50 p-2"><div className="text-[10px] text-slate-400">{a}</div><div className="mt-1 text-xs font-semibold">{b}</div></div>)}</div>
 </div> }

export default function Hero() { return <section id="top" className="relative overflow-hidden bg-[#102746] text-white">
  <div className="mx-auto min-h-[400px] max-w-6xl px-5 py-20 sm:py-24 lg:flex lg:items-center">
    <div className="relative z-10 max-w-xl"><p className="mb-5 inline-flex rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold tracking-wide text-[#f2c577]">HOSPITALITY EXPERIENCE PASSPORT</p><h1 className="text-4xl font-bold leading-[1.12] tracking-tight sm:text-5xl">Your hospitality career, <span className="text-[#e0a64e]">verified and portable.</span></h1><p className="mt-5 max-w-lg text-base leading-7 text-slate-300">A clearer way to bring your hospitality experience together and share your professional story with confidence.</p><div className="mt-8 flex flex-wrap gap-3"><Link to="/register" className="rounded-md bg-[#d69a43] px-5 py-3 text-sm font-bold text-white">Build Your Experience Passport</Link><a href="#why" className="rounded-md border border-white/30 px-5 py-3 text-sm font-semibold text-white">Explore the platform</a></div>
      <div className="mt-10 grid max-w-lg grid-cols-3 gap-3">{[["One profile","Your experience"],["Clear story","Your skills"],["Ready to share","Your passport"]].map(([a,b])=><div key={a} className="rounded-lg border border-white/10 bg-white/10 p-3"><div className="text-xs font-semibold">{a}</div><div className="mt-1 text-[11px] text-slate-300">{b}</div></div>)}</div>
    </div><PassportCard />
  </div>
 </section> }
