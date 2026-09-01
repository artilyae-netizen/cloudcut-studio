import { NextResponse } from 'next/server'

export const runtime = 'nodejs'

export async function POST(request: Request) {
  try {
    const body = await request.json() as { signedUrl?: string; language?: string }
    if (!body.signedUrl) return NextResponse.json({ error: 'signedUrl is required' }, { status: 400 })
    const apiKey = process.env.OPENAI_API_KEY
    if (!apiKey) return NextResponse.json({ error: 'OPENAI_API_KEY is not configured on the server.' }, { status: 503 })

    const source = await fetch(body.signedUrl)
    if (!source.ok || !source.body) return NextResponse.json({ error: 'Could not fetch the cloud media.' }, { status: 400 })

    const contentType = source.headers.get('content-type') || 'video/mp4'
    const buffer = Buffer.from(await source.arrayBuffer())
    const form = new FormData()
    form.append('file', new Blob([buffer], { type: contentType }), 'media.mp4')
    form.append('model', 'whisper-1')
    form.append('response_format', 'verbose_json')
    form.append('timestamp_granularities[]', 'segment')
    if (body.language) form.append('language', body.language)

    const response = await fetch('https://api.openai.com/v1/audio/transcriptions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}` },
      body: form,
    })

    const data = await response.json()
    if (!response.ok) return NextResponse.json({ error: data?.error?.message || 'Transcription failed.' }, { status: response.status })

    const segments = Array.isArray(data.segments)
      ? data.segments.map((s: any, index: number) => ({ id: index + 1, start: Number(s.start || 0), end: Number(s.end || 0), text: String(s.text || '').trim() })).filter((s: any) => s.text)
      : []

    return NextResponse.json({ text: data.text || '', segments })
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Unexpected transcription error.' }, { status: 500 })
  }
}
