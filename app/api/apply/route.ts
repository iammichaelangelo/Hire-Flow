import {NextResponse} from "next/server";

export const runtime="nodejs";

export async function POST(request:Request){
 try{
  const webhook=process.env.N8N_RESUME_WEBHOOK_URL;
  if(!webhook) return NextResponse.json({error:"The n8n webhook is not configured yet."},{status:500});

  const form=await request.formData();
  const name=String(form.get("name")||"").trim();
  const email=String(form.get("email")||"").trim();
  const position=String(form.get("position")||"").trim();
  const resume=form.get("resume");

  if(!name||!email||!position||!(resume instanceof File))
   return NextResponse.json({error:"Please complete all fields and attach your resume."},{status:400});
  if(resume.type!=="application/pdf")
   return NextResponse.json({error:"Only PDF resumes are accepted."},{status:400});
  if(resume.size>5*1024*1024)
   return NextResponse.json({error:"The PDF must be 5 MB or smaller."},{status:400});

  const payload=new FormData();
  payload.append("name",name);
  payload.append("email",email);
  payload.append("position",position);
  payload.append("submittedAt",new Date().toISOString());
  payload.append("resume",resume,resume.name);

  const response=await fetch(webhook,{method:"POST",body:payload});
  if(!response.ok) throw new Error(`n8n returned ${response.status}`);
  return NextResponse.json({success:true});
 }catch(error){
  console.error(error);
  return NextResponse.json({error:"We could not submit the application. Please try again."},{status:500});
 }
}
