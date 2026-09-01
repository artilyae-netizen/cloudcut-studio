import { NextResponse } from 'next/server'
export const runtime='nodejs'
export async function GET(req:Request){
 const clientId=process.env.YOUTUBE_CLIENT_ID, clientSecret=process.env.YOUTUBE_CLIENT_SECRET
 if(!clientId||!clientSecret)return NextResponse.json({error:'YouTube OAuth environment variables are missing.'},{status:500})
 const u=new URL(req.url), code=u.searchParams.get('code'), state=u.searchParams.get('state')
 const cookie=req.headers.get('cookie')||''; const expected=cookie.match(/(?:^|; )yt_oauth_state=([^;]+)/)?.[1]
 if(!code||!state||state!==expected)return NextResponse.json({error:'Invalid OAuth state.'},{status:400})
 const redirect=`${u.origin}/api/youtube/callback`
 const body=new URLSearchParams({code,client_id:clientId,client_secret:clientSecret,redirect_uri:redirect,grant_type:'authorization_code'})
 const tokenRes=await fetch('https://oauth2.googleapis.com/token',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body})
 const tokens=await tokenRes.json(); if(!tokenRes.ok)return NextResponse.json({error:tokens.error_description||'OAuth token exchange failed.'},{status:400})
 const res=NextResponse.redirect(new URL('/',u.origin)); res.cookies.delete('yt_oauth_state');
 res.cookies.set('yt_access_token',tokens.access_token,{httpOnly:true,secure:true,sameSite:'lax',maxAge:Math.max(300,Number(tokens.expires_in||3600)-60),path:'/'})
 if(tokens.refresh_token)res.cookies.set('yt_refresh_token',tokens.refresh_token,{httpOnly:true,secure:true,sameSite:'lax',maxAge:60*60*24*30,path:'/'})
 return res
}
