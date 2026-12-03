import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

const mapStatus=(s:string)=>{
  const v=String(s||"").toLowerCase();
  if(v==="completed") return "Completed";
  if(v==="canceled"||v==="cancelled"||v==="failed") return "Cancelled";
  if(v==="partial") return "Partial";
  if(v==="in progress"||v==="processing") return "Processing";
  return "Pending";
};
Deno.serve(async(req)=>{
  if(req.method==="OPTIONS") return new Response("ok",{headers:corsHeaders});
  if(req.method!=="POST") return json({success:false,error:"Method not allowed"},405);
  const cronSecret=Deno.env.get("SMMSUN_CRON_SECRET");
  if(!cronSecret||req.headers.get("x-smmsun-cron-secret")!==cronSecret)
    return json({success:false,error:"Cron authentication failed"},401);
  const apiUrl=Deno.env.get("SMMSUN_API_URL"),apiKey=Deno.env.get("SMMSUN_API_KEY");
  if(!apiUrl||!apiKey) return json({success:false,error:"SMMSUN secrets are not configured"},500);
  const db=createClient(Deno.env.get("SUPABASE_URL")!,Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const {data:orders,error}=await db.from("orders")
    .select("id,user_id,quantity,charge,provider_order_id,provider_status,provider_cost,provider_refund_amount,services!inner(provider_id,providers!inner(name))")
    .eq("mode","api").not("provider_order_id","is",null)
    .in("status",["Pending","Processing","Partial"])
    .order("provider_last_checked_at",{ascending:true,nullsFirst:true}).limit(100);
  if(error) return json({success:false,error:error.message},500);
  let checked=0,failed=0,refunded=0;
  for(const o of orders||[]){
    if(String(o.services?.providers?.name||"").toLowerCase()!=="smmsun") continue;
    try{
      const response=await fetch(apiUrl,{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},
        body:new URLSearchParams({key:apiKey,action:"status",order:String(o.provider_order_id)})});
      const result=await response.json();
      if(!response.ok||result?.error) throw new Error(String(result?.error||"Provider status failed"));
      const providerStatus=String(result.status||"Pending"),localStatus=mapStatus(providerStatus);
      const patch:any={provider_status:providerStatus,provider_last_checked_at:new Date().toISOString(),provider_response:result,status:localStatus};
      if(result.start_count!==undefined)patch.provider_start_count=String(result.start_count);
      if(result.charge!==undefined)patch.provider_charge=Number(result.charge);
      if(result.remains!==undefined)patch.provider_remains=Number(result.remains);
      if(localStatus==="Cancelled")patch.dispatch_state="cancelled";
      const {error:updateError}=await db.from("orders").update(patch).eq("id",o.id);
      if(updateError)throw updateError;
      if(localStatus==="Cancelled"){
        const {data:r}=await db.rpc("settle_smmsun_order_refund",{p_order_id:o.id,p_refund_amount:Number(o.charge),p_reason:"SMMSUN confirmed cancellation"});
        refunded+=Number(r||0);
      } else if(localStatus==="Partial"){
        const target=Number(o.charge)*Math.min(1,Math.max(0,Number(result.remains||0))/Math.max(1,Number(o.quantity||1)));
        const {data:r}=await db.rpc("settle_smmsun_order_refund",{p_order_id:o.id,p_refund_amount:target,p_reason:"SMMSUN partial order refund"});
        refunded+=Number(r||0);
      }
      checked++;
    }catch(_e){failed++;}
  }
  return json({success:true,checked,failed,refunded_bdt:Number(refunded.toFixed(2))});
});
