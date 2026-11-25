import "server-only";
import { Resend } from "resend";
import type { Contact, Quote } from "./inquiry-validation";
type Inquiry=Contact|Quote;
const htmlEntities:Record<string,string>={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"};
const escape=(s:string)=>s.replace(/[&<>"']/g,char=>htmlEntities[char]??char);
function safeSubject(s:string){return s.replace(/[\r\n\t]/g," ").slice(0,120)}
export async function sendInquiryEmails(inquiry:Inquiry, reference:string, attachments:string[]){
 const apiKey=process.env.RESEND_API_KEY, from=process.env.RESEND_FROM, to=process.env.RESEND_NOTIFY_TO;
 if(!apiKey||!from||!to)throw new Error("Resend configuration missing");
 const resend=new Resend(apiKey);
 const fields:[string,string][]=[
  ["Reference",reference],["Type",inquiry.kind],["Name",inquiry.fullName],
  ["Email",inquiry.email],["Phone",inquiry.phone||"Not supplied"]
 ];
 if(inquiry.kind==="contact"){
  fields.push(["Topic",inquiry.topic||"General"],["Message",inquiry.message]);
 }else{
  fields.push(["Project",inquiry.projectName],["Scope",inquiry.scope],["Trades",inquiry.trades||"Not specified"],["Document link",inquiry.planLink||"Not supplied"],["Notes",inquiry.notes||"Not supplied"],
    ["Private attachments",attachments.length?attachments.join(", "):"No uploads"]);
 }
 const html=`<div style="font-family:Arial,sans-serif;color:#183650;max-width:640px;margin:0 auto"><h1>New US Estimating ${inquiry.kind==="quote"?"project request":"enquiry"}</h1><table cellpadding="9" cellspacing="0" style="border-collapse:collapse;width:100%">${fields.map(([k,v])=>`<tr><th align="left" style="border-bottom:1px solid #e0e8ef;vertical-align:top">${escape(k)}</th><td style="border-bottom:1px solid #e0e8ef;white-space:pre-wrap">${escape(v)}</td></tr>`).join("")}</table><p>Attachments are private Supabase Storage objects. Review them from a privileged server/admin account; never publish the bucket.</p></div>`;
 const text=fields.map(([k,v])=>`${k}: ${v}`).join("\n\n");
 const internal=await resend.emails.send({from,to:[to],replyTo:inquiry.email,subject:safeSubject(`[${reference}] ${inquiry.kind==="quote"?"Quote request":"Contact enquiry"} — ${inquiry.fullName}`),html,text});
 if(internal.error)throw new Error("Internal email send failed: "+internal.error.name);
 let acknowledgement="sent";
 try{
  const receipt=await resend.emails.send({from,to:[inquiry.email],subject:`US Estimating — enquiry received (${reference})`,
   html:`<div style="font-family:Arial,sans-serif;color:#183650;max-width:640px;margin:0 auto"><h2>We've received your ${inquiry.kind==="quote"?"project request":"message"}.</h2><p>Thank you for contacting US Estimating. Our team will review the information and follow up.</p><p><strong>Reference:</strong> ${escape(reference)}</p><p>Submitting this form does not authorize estimating work or confirm a price or delivery date.</p><p>If you need to add details, reply to this email or contact ${escape(to)}.</p></div>`,
   text:`Thank you for contacting US Estimating. We received your ${inquiry.kind==="quote"?"project request":"message"}. Reference: ${reference}. We will review and follow up. Submitting the form does not start paid work.`, replyTo:to});
  if(receipt.error)acknowledgement="failed";
 }catch {acknowledgement="failed"}
 return {internal:"sent",acknowledgement};
}
