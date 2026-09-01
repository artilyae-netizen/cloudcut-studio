import { NextResponse } from 'next/server'
export const runtime='nodejs'
async function accessToken(req:Request){
 const cookie=req.headers.get('cookie')||''; const m=cookie.match(/(?:^|; )yt_access_token=([^;]+)/); if(m)return decodeURIComponent(m[1])
 const r=cookie.match(/(?:^|; )yt_refresh_token=([^;]+)/); if(!r)return null
 const clientId=process.env.YOUTUBE_CLIENT_ID,clientSecret=process.env.YOUTUBE_CLIENT_SECRET;if(!clientId||!clientSecret)return null
 const body=new URLSearchParams({client_id:clientId,client_secret:clientSecret,refresh_token:decodeURIComponent(r[1]),grant_type:'refresh_token'})
 const tr=await fetch('https://oauth2.googleapis.com/token',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body});const j=await tr.json();return tr.ok?j.access_token:null
}
export async function POST(req:Request){
 const token=await accessToken(req);if(!token)return NextResponse.json({error:'Connect YouTube first.'},{status:401})
 const fd=await req.formData();const file=fd.get('file');if(!(file instanceof File))return NextResponse.json({error:'Video file is required.'},{status:400})
 const title=String(fd.get('title')||'CloudCut Export').slice(0,100),description=String(fd.get('description')||'').slice(0,5000),privacyStatus=String(fd.get('privacyStatus')||'private')
 if(!['private','unlisted','public'].includes(privacyStatus))return NextResponse.json({error:'Invalid privacy status.'},{status:400})
 const init=await fetch('https://www.googleapis.com/upload/youtube/v3/videos?part=snippet,status',{method:'POST',headers:{Authorization:`Bearer ${token}`,'Content-Type':'application/json','X-Upload-Content-Type':file.type||'video/mp4','X-Upload-Content-Length':String(file.size)},body:JSON.stringify({snippet:{title,description},status:{privacyStatus}})})
 if(!init.ok)return NextResponse.json({error:(await init.text()).slice(0,1000)},{status:init.status})
 const location=init.headers.get('location');if(!location)return NextResponse.json({error:'YouTube did not return an upload URL.'},{status:502})
 const upload=await fetch(location,{method:'PUT',headers:{Authorization:`Bearer ${token}`,'Content-Type':file.type||'video/mp4','Content-Length':String(file.size)},body:Buffer.from(await file.arrayBuffer())})
 const result=await upload.json().catch(()=>({}));if(!upload.ok)return NextResponse.json({error:result?.error?.message||'YouTube upload failed.'},{status:upload.status})
 return NextResponse.json({videoId:result.id||null})
}
