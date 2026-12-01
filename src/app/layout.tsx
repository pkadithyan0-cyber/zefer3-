import type {Metadata} from 'next';import './globals.css';import {Header,Footer,BackToTop} from '@/components/chrome';
export const metadata:Metadata={title:{default:'FindMyTrip — Journeys, considered.',template:'%s | FindMyTrip'},description:'Discover considered journeys across India, curated for the way you want to travel.'};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body><Header/>{children}<Footer/><BackToTop/></body></html>}
