import { NextResponse } from 'next/server'
export const runtime='nodejs'
export async function GET(req:Request){
 const clientId=process.env.YOUTUBE_CLIENT_ID
 if(!clientId)return NextResponse.json({error:'YOUTUBE_CLIENT_ID is not configured.'},{status:500})
 const url=new URL(req.url); const redirect=`${url.origin}/api/youtube/callback`
 const state=crypto.randomUUID()
 const auth=new URL('https://accounts.google.com/o/oauth2/v2/auth')
 auth.searchParams.set('client_id',clientId);auth.searchParams.set('redirect_uri',redirect);auth.searchParams.set('response_type','code');auth.searchParams.set('access_type','offline');auth.searchParams.set('prompt','consent');auth.searchParams.set('scope','https://www.googleapis.com/auth/youtube.upload');auth.searchParams.set('state',state)
 const res=NextResponse.redirect(auth)
 res.cookies.set('yt_oauth_state',state,{httpOnly:true,secure:true,sameSite:'lax',maxAge:600,path:'/'})
 return res
}
