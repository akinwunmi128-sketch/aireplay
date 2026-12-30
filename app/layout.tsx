import "@fontsource-variable/plus-jakarta-sans";
import "@fontsource-variable/caveat";
import "./globals.css";
import {SpeedInsights} from "@vercel/speed-insights/next";
export const metadata={title:"AI Replay",description:"Your year. Your AI conversations. Your story."};
export default function Layout({children}:{children:React.ReactNode}){
return <html lang="en"><body><main className="mx-auto max-w-6xl p-4">{children}</main><SpeedInsights/></body></html>}
