/* =====================================================================
   Topper Notes — marketplace config
   Supabase abhi bana nahi hai. Jab Karan account banayega:
     1. supabase.com par project banao (free)
     2. Project Settings -> API se URL aur anon key copy karo
     3. yahan neeche daal do
   Jab tak khaali hain, marketplace demo data se chalega (koi blank screen nahi).
   ===================================================================== */
window.MARKET_CONFIG = {
  supabaseUrl: "",      /* jaise "https://abcdxyz.supabase.co" */
  supabaseAnonKey: "",  /* anon public key — RLS se protect hoti hai */
  demo: true            /* true = demo products dikhao */
};
