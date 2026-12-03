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
  const auth=req.headers.get("Authorization");
  if(!auth) return json({success:false,error:"Authentication required"},401);
  const {order_id}=await req.json().catch(()=>({}));
  if(!order_id) return json({success:false,error:"order_id is required"},400);
  const url=Deno.env.get("SUPABASE_URL")!,anon=Deno.env.get("SUPABASE_ANON_KEY")!,serviceKey=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const userClient=createClient(url,anon,{global:{headers:{Authorization:auth}}});
  const {data:{user}}=await userClient.auth.getUser();
  if(!user) return json({success:false,error:"Invalid session"},401);
  const db=createClient(url,serviceKey);
  const [{data:o},{data:p}]=await Promise.all([
    db.from("orders").select("id,user_id,provider_order_id,provider_cost,mode,quantity,charge").eq("id",order_id).maybeSingle(),
    db.from("profiles").select("role").eq("id",user.id).maybeSingle()
  ]);
  if(!o) return json({success:false,error:"Order not found"},404);
  if(o.user_id!==user.id&&p?.role!=="admin") return json({success:false,error:"Not allowed"},403);
  if(!o.provider_order_id) return json({success:false,error:"Provider Order ID is not available"},400);
  const apiUrl=Deno.env.get("SMMSUN_API_URL"),apiKey=Deno.env.get("SMMSUN_API_KEY");
  if(!apiUrl||!apiKey) return json({success:false,error:"SMMSUN secrets are not configured"},500);
  try{
    const form=new URLSearchParams({key:apiKey,action:"status",order:String(o.provider_order_id)});
    const response=await fetch(apiUrl,{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:form});
    const result=await response.json();
    if(!response.ok||result?.error) return json({success:false,error:String(result?.error||"Status request failed")},502);
    const providerStatus=String(result.status||"Pending");
    const localStatus=mapStatus(providerStatus);
    const patch:any={provider_status:providerStatus,provider_last_checked_at:new Date().toISOString(),provider_response:result,status:localStatus};
    if(result.start_count!==undefined) patch.provider_start_count=String(result.start_count);
    if(result.charge!==undefined) patch.provider_charge=Number(result.charge);
    if(result.remains!==undefined) patch.provider_remains=Number(result.remains);
    if(localStatus==="Cancelled") patch.dispatch_state="cancelled";
    const {error}=await db.from("orders").update(patch).eq("id",order_id);
    if(error) throw error;
    let refunded=0;
    if(localStatus==="Cancelled"){
      const {data:r}=await db.rpc("settle_smmsun_order_refund",{p_order_id:order_id,p_refund_amount:Number(o.charge),p_reason:"SMMSUN confirmed cancellation"});
      refunded=Number(r||0);
    } else if(localStatus==="Partial"){
      const remains=Math.max(0,Number(result.remains||0));
      const quantity=Math.max(1,Number(o.quantity||1));
      const refund=Number(o.charge)*Math.min(1,remains/quantity);
      const {data:r}=await db.rpc("settle_smmsun_order_refund",{p_order_id:order_id,p_refund_amount:refund,p_reason:"SMMSUN partial order refund"});
      refunded=Number(r||0);
    }
    const finalLocalStatus=localStatus==="Cancelled"&&refunded>0?"Refunded":localStatus;
    return json({success:true,provider_status:providerStatus,local_status:finalLocalStatus,provider_charge:patch.provider_charge??o.provider_cost,provider_start_count:patch.provider_start_count,refunded});
  }catch(e){return json({success:false,error:e instanceof Error?e.message:"Status request failed"},502);}
});
