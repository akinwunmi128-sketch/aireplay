import Link from "next/link";
export default function Privacy(){return <div className="space-y-4"><Link href="/" className="inline-block py-2 underline">← Back home</Link>
<h1 className="text-3xl font-black">Privacy</h1>
<p>Your report is processed in your browser. We do not receive or store it.</p>
<p>We record anonymous events (such as “prompt copied”), your chosen platform and a random ID. Our hosts process IP addresses, which we use for rate limiting. We also collect page performance data with Vercel Speed Insights.</p>
<p>Your AI provider handles the prompt and report under its own privacy policy.</p></div>}
