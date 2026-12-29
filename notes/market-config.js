/* =====================================================================
   Topper Notes — marketplace config
   Supabase abhi bana nahi hai. Jab Karan account banayega:
     1. supabase.com par project banao (free)
     2. Project Settings -> API se URL aur anon key copy karo
     3. yahan neeche daal do
   Jab tak khaali hain, marketplace demo data se chalega (koi blank screen nahi).
   ===================================================================== */
window.MARKET_CONFIG = {
  supabaseUrl: "https://uminthlafpozwskhbhup.supabase.co",      /* jaise "https://abcdxyz.supabase.co" */
  supabaseAnonKey: "sb_publishable_sDuFoFov1w2yUHYENiy-6w_51SOlVCZ",  /* anon public key — RLS se protect hoti hai */
  demo: false            /* true = demo products dikhao */
};
