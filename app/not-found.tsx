import Link from 'next/link'
import { notFound } from '@/content/site'
export default function NotFound() {
  return (
    <main data-ground="field" className="wrap flex min-h-svh flex-col justify-center gap-4">
      <h1 className="section-title">{notFound.line}</h1>
      <p><Link href="/">{notFound.link}</Link></p>
    </main>
  )
}
