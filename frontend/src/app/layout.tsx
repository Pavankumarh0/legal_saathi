import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { LanguageProvider } from '@/context/LanguageContext'
import LanguageSelectorModal from '@/components/LanguageSelectorModal'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Legal Saathi - AI Legal Assistant',
  description: 'AI-powered legal document analysis for rural Indian users. Understand legal documents in simple language with OCR, translation, and voice output.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <LanguageProvider>
          <LanguageSelectorModal />
          {children}
        </LanguageProvider>
      </body>
    </html>
  )
}
