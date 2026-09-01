import './globals.css'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'CloudCut Studio', description: 'Online video editor with transcript-based editing.' }
export default function RootLayout({ children }: Readonly<{children: React.ReactNode}>) { return <html lang="en"><body>{children}</body></html> }
