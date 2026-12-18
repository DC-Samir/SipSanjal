import { useState } from "react";
import { Heading } from "./WhySipSanjaal";
const questions=[
 ["What is a Hospitality Experience Passport?","It is a structured profile for organizing your hospitality roles, skills, achievements and supporting records."],
 ["Who can use SipSanjaal?","Hospitality professionals and employers can use SipSanjaal to present experience and review professional profiles."],
 ["Does creating a passport verify my experience automatically?","No. Adding information or documents does not itself verify them. Any review status shown reflects the state recorded on the platform."],
 ["Can I use my passport when applying for jobs?","You can use your passport to present your experience. Availability of applications and opportunities depends on the platform features in use."],
 ["Is SipSanjaal free to join?","Create an account to get started and see the available platform features."],
];
export default function Faq(){const [open,setOpen]=useState(0);return <section id="faq" className="bg-white py-16 sm:py-20"><div className="mx-auto max-w-3xl px-5"><Heading eyebrow="FAQ" title="Common questions"/><div className="mt-8 divide-y divide-slate-200 border-y border-slate-200">{questions.map(([q,a],i)=><article key={q}><button type="button" aria-expanded={open===i} onClick={()=>setOpen(open===i?-1:i)} className="flex w-full items-center justify-between gap-4 py-5 text-left text-sm font-semibold text-[#172744]"><span>{q}</span><span className="text-[#d69a43]">{open===i?"−":"+"}</span></button>{open===i&&<p className="pb-5 pr-8 text-sm leading-6 text-slate-500">{a}</p>}</article>)}</div></div></section>}
