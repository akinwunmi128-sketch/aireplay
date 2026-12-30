"use client";
export default function Error({reset}:{reset:()=>void}){return <div className="space-y-4"><p>This page failed to load.</p><button className="btn" onClick={reset}>Try again</button></div>}
