"use client";
import { useState } from "react";
export type SubmissionResult={status:"success"|"failure"|"idle"; message:string; reference?:string};
export function useInquiry(){
 const [pending,setPending]=useState(false);
 const [result,setResult]=useState<SubmissionResult>({status:"idle",message:""});
 async function submit(form:HTMLFormElement){
  if(!form.reportValidity())return false;
  setPending(true);setResult({status:"idle",message:""});
  try{
   const response=await fetch("/api/inquiries",{method:"POST",body:new FormData(form),cache:"no-store"});
   const data=await response.json() as {ok:boolean;message?:string;reference?:string};
   if(!response.ok||!data.ok){setResult({status:"failure",message:data.message||"We could not send this request. Please try again."});return false}
   setResult({status:"success",message:data.message||"Thank you. Your enquiry has been received.",reference:data.reference});
   form.reset();return true;
  }catch{
   setResult({status:"failure",message:"A connection problem prevented submission. Please try again or contact us by email."});return false;
  }finally{setPending(false)}
 }
 return {pending,result,submit,setResult};
}
