import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if(req.method==="OPTIONS") return new Response("ok",{headers:corsHeaders});
  if(req.method!=="POST") return json({success:false,error:"Method not allowed"},405);
  const auth=req.headers.get("Authorization");
  if(!auth) return json({success:false,error:"Authentication required"},401);
  const {order_id}=await req.json().catch(()=>({}));
  if(!order_id) return json({success:false,error:"order_id is required"},400);
  const url=Deno.env.get("SUPABASE_URL")!, anon=Deno.env.get("SUPABASE_ANON_KEY")!, serviceKey=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const userClient=createClient(url,anon,{global:{headers:{Authorization:auth}}});
  const {data:{user},error:userError}=await userClient.auth.getUser();
  if(userError||!user) return json({success:false,error:"Invalid session"},401);
  const db=createClient(url,serviceKey);
  const [{data:order},{data:profile}]=await Promise.all([
    db.from("orders").select("id,user_id,provider_order_id,mode").eq("id",order_id).maybeSingle(),
    db.from("profiles").select("role").eq("id",user.id).maybeSingle()
  ]);
  if(!order) return json({success:false,error:"Order not found"},404);
  if(order.user_id!==user.id&&profile?.role!=="admin") return json({success:false,error:"Not allowed"},403);
  if(order.provider_order_id) return json({success:true,already_submitted:true,provider_order_id:order.provider_order_id});
  let claimed:any;
  const {data:claim,error:claimError}=await db.rpc("claim_smmsun_dispatch",{p_order_id:order_id});
  if(claimError) return json({success:false,error:claimError.message},409);
  claimed=claim;
  if(claimed?.already_submitted) return json({success:true,already_submitted:true,provider_order_id:claimed.provider_order_id});
  const o=claimed?.order, s=claimed?.service;
  if(!o||!s) return json({success:false,error:"Dispatch data unavailable"},500);
  const [{data:provider},{data:profileData}]=await Promise.all([
    db.from("providers").select("name,is_active").eq("id",s.provider_id).maybeSingle(),
    db.from("profiles").select("role").eq("id",user.id).maybeSingle()
  ]);
  if(provider?.name?.toLowerCase()!=="smmsun"){
    await db.from("orders").update({dispatch_state:"failed",dispatch_error:"Unsupported provider mapping"}).eq("id",order_id);
    return json({success:false,error:"This service is not connected to SMMSUN"},400);
  }
  if(!provider.is_active){
    await db.from("orders").update({dispatch_state:"failed",dispatch_error:"SMMSUN provider is disabled"}).eq("id",order_id);
    return json({success:false,error:"SMMSUN Provider is currently disabled"},200);
  }
  const apiUrl=Deno.env.get("SMMSUN_API_URL"),apiKey=Deno.env.get("SMMSUN_API_KEY");
  if(!apiUrl||!apiKey){
    await db.from("orders").update({dispatch_state:"failed",dispatch_error:"SMMSUN secrets missing"}).eq("id",order_id);
    return json({success:false,error:"SMMSUN secrets are not configured"},500);
  }
  try{
    const form=new URLSearchParams({key:apiKey,action:"add",service:String(s.provider_service_id),link:String(o.target_url),quantity:String(o.quantity)});
    const response=await fetch(apiUrl,{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:form});
    const result=await response.json();
    const providerOrderId=result?.order;
    if(!response.ok||!providerOrderId||result?.error){
      const reason=String(result?.error||`Provider rejected request (${response.status})`);
      await db.from("orders").update({dispatch_state:"failed",dispatch_error:reason,provider_response:result}).eq("id",order_id);
      // A structured provider rejection is definitive, so return the customer charge once.
      await db.rpc("settle_smmsun_order_refund",{p_order_id:order_id,p_refund_amount:Number(o.charge),p_reason:"SMMSUN rejected order: "+reason});
      return json({success:false,error:reason,refunded:true,provider_response:result},200);
    }
    const {error:updateError}=await db.from("orders").update({
      provider_order_id:String(providerOrderId),provider_submitted_at:new Date().toISOString(),
      dispatch_state:"submitted",dispatch_error:null,provider_response:result,status:"Processing"
    }).eq("id",order_id);
    if(updateError) return json({success:false,error:"Provider accepted order but saving provider ID failed; contact admin immediately",provider_order_id:String(providerOrderId)},500);
    return json({success:true,provider_order_id:String(providerOrderId),provider_status:"Pending"});
  }catch(e){
    const reason=e instanceof Error?e.message:"Unknown network error";
    await db.from("orders").update({dispatch_state:"unknown",dispatch_error:reason}).eq("id",order_id);
    return json({success:false,error:"Provider response was not confirmed. Do not submit the order again.",detail:reason},200);
  }
});
