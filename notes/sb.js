/* =====================================================================
   Topper Notes — Supabase client (chhota, bina library)
   Sirf wahi kaam jo app ko chahiye: auth, data, storage.
   Key: publishable/anon key. RLS sab kuch rokta hai — yahan koi secret
   key nahi hai aur nahi chahiye.
   ===================================================================== */
(function(){
  var CFG = window.MARKET_CONFIG || {};
  var URL_ = String(CFG.supabaseUrl || "").replace(/\/+$/, "");
  var KEY  = String(CFG.supabaseAnonKey || "");
  var SKEY = "tn_sb_session_v1";
  try {
    var _old = localStorage.getItem("topperNotes.sb.session.v1");
    if (_old && !localStorage.getItem(SKEY)){ localStorage.setItem(SKEY, _old); localStorage.removeItem("topperNotes.sb.session.v1"); }
  } catch(e){}
  var S = null;

  function ready(){ return !!(URL_ && KEY); }
  function rd(k, d){ try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch(e){ return d; } }
  function wr(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch(e){} }
  function errCode(e){
    var m = ((e && (e.message || e.error_description || e.msg || e.error)) || "") + "";
    var s = m.toLowerCase();
    if (!s) return "generic";
    if (s.indexOf("row-level security") >= 0 || s.indexOf("policy") >= 0 || s.indexOf("permission") >= 0 || s.indexOf("not authorized") >= 0) return "perm";
    if (s.indexOf("jwt") >= 0 || s.indexOf("token") >= 0 || s.indexOf("expired") >= 0 || s.indexOf("session") >= 0) return "login";
    if (s.indexOf("duplicate") >= 0 || s.indexOf("already") >= 0) return "exists";
    if (s.indexOf("too large") >= 0 || s.indexOf("exceeded") >= 0 || s.indexOf("payload") >= 0 || s.indexOf("maximum") >= 0) return "big";
    if (s.indexOf("failed to fetch") >= 0 || s.indexOf("network") >= 0) return "net";
    if (s.indexOf("not found") >= 0) return "notfound";
    return "generic";
  }

  function del(k){ try { localStorage.removeItem(k); } catch(e){} }

  function load(){
    S = rd(SKEY, null);
    if (S && S.expires_at && S.expires_at * 1000 < Date.now() - 60000) S = null;
    return S;
  }
  function save(t){
    if (!t || !t.access_token){ S = null; del(SKEY); return null; }
    S = {
      access_token: t.access_token,
      refresh_token: t.refresh_token,
      expires_at: t.expires_at || (Math.floor(Date.now() / 1000) + (t.expires_in || 3600)),
      user: t.user || (S && S.user) || null
    };
    wr(SKEY, S);
    return S;
  }
  function session(){ if (S === null) load(); return S; }
  function token(){ var s = session(); return s ? s.access_token : KEY; }
  function user(){ var s = session(); return s ? s.user : null; }
  function signedIn(){ return !!session(); }

  function headers(extra){
    var h = { apikey: KEY, Authorization: "Bearer " + token() };
    if (extra) for (var k in extra) h[k] = extra[k];
    return h;
  }

  function call(path, opt){
    opt = opt || {};
    var f = {
      method: opt.method || "GET",
      headers: headers(opt.headers || {})
    };
    if (opt.body !== undefined){
      if (opt.raw){ f.body = opt.body; }
      else { f.headers["Content-Type"] = "application/json"; f.body = JSON.stringify(opt.body); }
    }
    return fetch(URL_ + path, f).then(function(r){
      var ct = r.headers.get("content-type") || "";
      var p = ct.indexOf("json") > -1 ? r.json() : r.text();
      return p.then(function(body){
        if (!r.ok){
          var msg = (body && (body.message || body.error_description || body.msg || body.error)) || ("HTTP " + r.status);
          var err = new Error(msg);
          err.status = r.status;
          err.body = body;
          throw err;
        }
        return body;
      });
    });
  }

  /* ---------- auth ---------- */
  function signUp(email, password, meta){
    return call("/auth/v1/signup", { method: "POST", body: { email: email, password: password, data: meta || {} } })
      .then(function(t){ return save(t); });
  }
  function signIn(email, password){
    return call("/auth/v1/token?grant_type=password", { method: "POST", body: { email: email, password: password } })
      .then(function(t){ return save(t); });
  }
  function signOut(){
    var s = session();
    var p = s ? call("/auth/v1/logout", { method: "POST" }).catch(function(){}) : Promise.resolve();
    return p.then(function(){ S = null; del(SKEY); return true; });
  }
  /* recovery link se aaye tokens ko seedha session me daalo */
  function setSession(t){ return save(t); }
  /* "password bhool gaye" — Supabase mail bhejta hai (account ho ya na ho, jawab ek jaisa) */
  function recover(email, redirect){
    var body = { email: email };
    if (redirect) body.redirect_to = redirect;
    return call("/auth/v1/recover", { method: "POST", body: body });
  }
  /* recovery session ke saath naya password */
  function updatePassword(pass){
    return call("/auth/v1/user", { method: "PUT", body: { password: pass } });
  }
  function refresh(){
    var s = session();
    if (!s || !s.refresh_token) return Promise.resolve(null);
    return call("/auth/v1/token?grant_type=refresh_token", { method: "POST", body: { refresh_token: s.refresh_token } })
      .then(function(t){ return save(t); })
      .catch(function(){ S = null; del(SKEY); return null; });
  }
  function me(){
    if (!signedIn()) return Promise.resolve(null);
    return call("/auth/v1/user").then(function(u){ if (S){ S.user = u; wr(SKEY, S); } return u; });
  }
  function profile(){
    var u = user();
    if (!u) return Promise.resolve(null);
    return select("profiles", "select=*&id=eq." + encodeURIComponent(u.id)).then(function(r){ return r && r[0] ? r[0] : null; });
  }

  /* ---------- data ---------- */
  function select(table, query){
    return call("/rest/v1/" + table + (query ? "?" + query : ""));
  }
  function insert(table, row){
    return call("/rest/v1/" + table, { method: "POST", headers: { Prefer: "return=representation" }, body: row })
      .then(function(r){ return r && r[0] ? r[0] : r; });
  }
  function update(table, query, patch){
    return call("/rest/v1/" + table + (query ? "?" + query : ""), { method: "PATCH", headers: { Prefer: "return=representation" }, body: patch });
  }
  function del(table, query){
    return call("/rest/v1/" + table + (query ? "?" + query : ""), { method: "DELETE" });
  }
  function rpc(fn, args){
    return call("/rest/v1/rpc/" + fn, { method: "POST", body: args || {} });
  }

  /* ---------- storage ---------- */
  function upload(bucket, path, file){
    return call("/storage/v1/object/" + bucket + "/" + path, {
      method: "POST",
      raw: true,
      body: file,
      headers: { "Content-Type": file.type || "application/octet-stream" }
    });
  }
  function sign(bucket, path, secs){
    return call("/storage/v1/object/sign/" + bucket + "/" + path, { method: "POST", body: { expiresIn: secs || 900 } })
      .then(function(r){
        var u = r.signedURL || r.signedUrl || "";
        if (u && u.charAt(0) === "/") u = "/storage/v1" + u;
        return u ? URL_ + u : "";
      });
  }
  function remove(bucket, paths){
    var list = (paths || []).filter(Boolean);
    if (!list.length) return Promise.resolve(true);
    return call("/storage/v1/object/" + bucket, { method: "DELETE", body: { prefixes: list } });
  }
  function publicUrl(bucket, path){
    return URL_ + "/storage/v1/object/public/" + bucket + "/" + path;
  }

  load();

  window.SB = {
    ready: ready, url: URL_, key: KEY,
    signUp: signUp, signIn: signIn, signOut: signOut, refresh: refresh,
    setSession: setSession, recover: recover, updatePassword: updatePassword,
    session: session, user: user, signedIn: signedIn, me: me, profile: profile,
    select: select, insert: insert, update: update, del: del, rpc: rpc,
    upload: upload, sign: sign, remove: remove, publicUrl: publicUrl,
    errCode: errCode
  };
})();
