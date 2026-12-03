const $=id=>document.getElementById(id);let countries=[],publicDNS=[],lang="fa";
const copyText=async t=>{try{await navigator.clipboard.writeText(t)}catch(e){prompt("Copy:",t)}};
async function load(){try{countries=await (await fetch("data/countries.json")).json();publicDNS=await (await fetch("data/public-dns.json")).json();}catch(e){console.error(e)}
$("countryTotal").textContent=countries.length;$("publicTotal").textContent=String(publicDNS.length).padStart(2,"0");
countries.forEach(c=>{let o=document.createElement("option");o.value=c.code;o.textContent=(lang==="fa"?new Intl.DisplayNames(["fa"],{type:"region"}).of(c.code):c.name_en)+" · "+c.code;$("country").append(o)});
renderDNS();setLanguage();}
function renderDNS(){$("dnsCards").innerHTML="";publicDNS.forEach(r=>{let el=document.createElement("article");el.className="dns-card";el.innerHTML=`<h3>${r.name}</h3><p>ASN: ${r.asn??"Not listed"} · GLOBAL · PUBLIC RESOLVER</p><p>IPv4</p><div class="dns-address">${r.ipv4.join("　/　")}</div><p>IPv6</p><div class="dns-address">${r.ipv6.join("　/　")}</div><p>DoH: ${r.doh}</p><p>DoT: ${r.dot}</p><a href="${r.source}" target="_blank" rel="noopener">OFFICIAL SOURCE ↗</a> <button class="outline copy">COPY IPv4</button>`;el.querySelector("button").onclick=()=>copyText(r.ipv4.join("\n"));$("dnsCards").append(el)});}
async function searchNetworks(){const code=$("country").value,q=$("query").value.trim();if(!code){$("networks").innerHTML='<div class="empty">Select a country first.</div>';return}
$("networks").innerHTML='<div class="empty">QUERYING PEERINGDB PUBLIC DIRECTORY…</div>';
try{const url=`https://www.peeringdb.com/api/net?country=${encodeURIComponent(code)}&depth=0&limit=1000`;const res=await fetch(url);if(!res.ok)throw Error("PeeringDB HTTP "+res.status);const data=await res.json();let rows=(data.data||[]).filter(n=>{const s=(n.name+" "+n.asn+" "+(n.info_type||"")+" "+(n.info_types||[]).join(" ")).toLowerCase();return !q||s.includes(q.toLowerCase())});if($("category").value==="isp")rows=rows.filter(n=>[n.info_type,...(n.info_types||[])].some(x=>/isp|nsp/i.test(x||"")));rows=rows.slice(0,100);$("networks").innerHTML="";if(!rows.length){$("networks").innerHTML='<div class="empty">No matching networks returned. Try another country or query.</div>';return}
rows.forEach(n=>{const card=document.createElement("article");card.className="network-card";const types=[n.info_type,...(n.info_types||[])].filter(Boolean).join(", ")||"Type not specified";card.innerHTML=`<h3></h3><p></p><div class="network-meta"><span class="chip"></span><span class="chip">PEERINGDB</span></div><p class="dns-warning">DNS resolver: not published in this network record.</p><a target="_blank" rel="noopener">OPEN NETWORK RECORD ↗</a>`;card.querySelector("h3").textContent=n.name||"Unnamed network";card.querySelector("p").textContent="Country: "+(n.country||code)+" · "+types;card.querySelector(".chip").textContent="AS"+n.asn;card.querySelector("a").href="https://www.peeringdb.com/net/"+n.id;$("networks").append(card)}); }catch(e){$("networks").innerHTML='<div class="empty">Could not load PeeringDB data. Network access, CORS or API availability may block the request. Error: '+String(e.message||e)+'</div>'}}
async function testDNS(){const domain=$("domain").value.trim().replace(/^https?:\/\//,"").split("/")[0];if(!/^(?=.{1,253}$)([a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)(\.[a-zA-Z0-9-]+)+$/.test(domain)){$("result").textContent="INVALID DOMAIN";return}
const p=$("resolver").value,url=p==="cloudflare"?"https://cloudflare-dns.com/dns-query?name="+encodeURIComponent(domain)+"&type=A":"https://dns.google/resolve?name="+encodeURIComponent(domain)+"&type=A";$("result").textContent="RUNNING HTTPS / DNS-OVER-HTTPS QUERY…";let t=performance.now();try{const r=await fetch(url,{headers:p==="cloudflare"?{Accept:"application/dns-json"}:{}});if(!r.ok)throw Error("HTTP "+r.status);const d=await r.json(),ms=Math.round(performance.now()-t),ans=(d.Answer||[]).filter(a=>a.type===1||a.type===5).map(a=>a.data);$("result").textContent="✓ RESPONSE RECEIVED · "+ms+" ms browser round-trip\\n"+(ans.join("\n")||"No A answer returned")+"\\nNOTE: Browser timing is not a controlled ISP latency benchmark."}catch(e){$("result").textContent="TEST FAILED · "+e.message+"\\nPossible CORS, network filtering or endpoint issue."}}
$("searchBtn").onclick=searchNetworks;$("test").onclick=testDNS;
function setLanguage(){const fa=lang==="fa";document.documentElement.lang=lang;document.documentElement.dir=fa?"rtl":"ltr";$("lang").textContent=fa?"EN / FA":"FA / EN";const c=$("country").value;[...$("country").options].forEach(o=>{if(o.value){const x=countries.find(v=>v.code===o.value);o.textContent=(fa?new Intl.DisplayNames(["fa"],{type:"region"}).of(o.value):x.name_en)+" · "+o.value}});$("country").value=c;
document.querySelector(".kicker").textContent=fa?"WORLDWIDE RESOLVER DATABASE · V. FULL":"WORLDWIDE RESOLVER DATABASE · V. FULL";
document.querySelector(".hero h1").innerHTML=fa?'شبکه‌ی جهانی <em>DNS</em>':'GLOBAL <em>DNS</em> NETWORK';
document.querySelector(".hero-copy>p").textContent=fa?"مرکز جست‌وجو، شناسایی ASN و بررسی DNS اپراتورهای اینترنت در سراسر جهان.":"Global hub to discover networks, identify ASNs and inspect ISP DNS resolvers.";
document.querySelector(".hero-actions .redbtn").innerHTML=fa?'ورود به پایگاه داده <span>↙</span>':'OPEN DATABASE <span>↙</span>';
document.querySelector(".hero-actions .darkbtn").textContent=fa?"تست زنده DNS":"LIVE DNS TEST";
document.querySelectorAll(".hero-meta span").forEach((el,i)=>el.textContent=["IPv4 / IPv6","ASN / ISP ID","DoH / DoT","GLOBAL INDEX"][i]);
document.querySelectorAll(".section-head h2")[0].innerHTML=fa?'کاوشگر جهانی <b>ISP</b>':'GLOBAL <b>ISP</b> EXPLORER';
document.querySelectorAll(".section-head p")[0].textContent=fa?"کشور را انتخاب کن؛ شبکه‌ها و شناسه‌های ASN را از فهرست عمومی شبکه‌ها جست‌وجو کن.":"Choose a country to search network records and ASN identifiers from a public network directory.";
document.querySelectorAll(".control-grid label")[0].firstChild.textContent=fa?"کشور":"Country";
document.querySelectorAll(".control-grid label")[1].firstChild.textContent=fa?"جست‌وجوی نام یا ASN":"Search name or ASN";
document.querySelectorAll(".control-grid label")[2].firstChild.textContent=fa?"نوع داده":"Data type";
$("searchBtn").textContent=fa?"جست‌وجوی شبکه‌ها":"SEARCH NETWORKS";
document.querySelectorAll(".section-head h2")[1].innerHTML=fa?'خزانه‌ی <b>DNS</b>':'<b>DNS</b> RESOLVER VAULT';
document.querySelectorAll(".section-head p")[1].textContent=fa?"سرویس‌های عمومی با لینک منبع رسمی. رکوردهای ISP فقط پس از اعتبارسنجی اضافه می‌شوند.":"Public resolvers with official source links. ISP resolver records are added only after validation.";
document.querySelectorAll(".section-head h2")[2].innerHTML=fa?'آزمایش زنده‌ی <b>DNS</b>':'LIVE <b>DNS</b> DIAGNOSTICS';
document.querySelectorAll(".section-head p")[2].textContent=fa?"درخواست DoH از مرورگر؛ برای سنجش پاسخ endpoint، نه بنچمارک قطعی کیفیت ISP.":"Browser DoH request to check endpoint response, not a definitive ISP quality benchmark.";
$("test").textContent=fa?"اجرای آزمایش":"RUN DIAGNOSTIC";
document.querySelectorAll(".section-head h2")[3].innerHTML=fa?'استاندارد <b>اعتبارسنجی</b>':'DATA <b>INTEGRITY</b>';
}
$("lang").onclick=()=>{lang=lang==="fa"?"en":"fa";setLanguage()};
load();
let publicFeedCache=null;
async function loadResolverFeed(){
 const code=$("country").value, q=$("query").value.trim().toLowerCase();
 if(!code){$("resolverStatus").textContent="SELECT COUNTRY FIRST";return}
 $("resolverStatus").textContent="FETCHING PUBLIC-DNS.INFO LIVE JSON FEED…";
 $("resolverResults").innerHTML='<div class="empty">Loading resolver feed…</div>';
 try{
  if(!publicFeedCache){
   const response=await fetch("https://public-dns.info/nameservers.json",{cache:"no-store"});
   if(!response.ok)throw Error("HTTP "+response.status);
   publicFeedCache=await response.json();
  }
  let rows=publicFeedCache.filter(r=>(r.country_id||"").toUpperCase()===code);
  if(q)rows=rows.filter(r=>[r.ip,r.name,r.as_org,String(r.as_number)].join(" ").toLowerCase().includes(q));
  rows.sort((a,b)=>(Number(b.reliability)||0)-(Number(a.reliability)||0));
  $("resolverStatus").textContent=`FEED RECORDS: ${rows.length} · COUNTRY: ${code} · SOURCE: public-dns.info · Last checked values are shown per record`;
  $("resolverResults").innerHTML="";
  if(!rows.length){$("resolverResults").innerHTML='<div class="empty">No records for this country/filter in the current feed.</div>';return}
  rows.slice(0,250).forEach(r=>{
   const card=document.createElement("article");card.className="resolver-card";
   const h=document.createElement("h4");h.textContent=r.as_org||"Unknown network / operator";
   const ip=document.createElement("div");ip.className="ip";ip.textContent=r.ip||"No IP";
   const info=document.createElement("small");info.textContent=`AS${r.as_number||"?"} · ${r.country_id||"?"}${r.city?" / "+r.city:""}`;
   const rel=document.createElement("p");const percent=Math.round((Number(r.reliability)||0)*100);rel.className=percent>=90?"status-good":"status-warn";rel.textContent=`Reported reliability: ${percent}% · DNSSEC: ${r.dnssec?"yes":"not reported/false"}`;
   const checked=document.createElement("small");checked.textContent="Last checked: "+(r.checked_at||"not supplied");
   const tag=document.createElement("p");tag.className="muted";tag.textContent="Publicly reachable resolver record — ISP ownership not independently confirmed.";
   const copy=document.createElement("button");copy.className="outline";copy.textContent="COPY IP";copy.onclick=()=>copyText(r.ip||"");
   card.append(h,ip,info,rel,checked,tag,copy);$("resolverResults").append(card);
  });
  if(rows.length>250){const more=document.createElement("div");more.className="empty";more.textContent=`Showing first 250 of ${rows.length} matching records. Narrow the search to find a specific operator.`;$("resolverResults").append(more)}
 }catch(e){
  $("resolverStatus").textContent="FEED UNAVAILABLE: "+e.message+" · Browser CORS/network restrictions may prevent direct loading.";
  $("resolverResults").innerHTML='<div class="empty">Could not load the feed in this browser. You can inspect the source directly at https://public-dns.info/nameservers.json</div>';
 }
}
$("resolverSearch").onclick=loadResolverFeed;
