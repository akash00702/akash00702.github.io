"use strict";
(() => {
 const USER="akash00702";
 const FEATURED="bengali-handwritten-ocr-cnn";
 const FEATURED_ID="1473000036";
 // Profile README and portfolio maintenance infrastructure are not showcase projects.
 const OMIT=new Set([USER,FEATURED,"github-portfolio-manager",USER+".github.io"]);
 const CACHE_KEY="akash-public-repositories-v1";
 const TTL=5*60*1000;
 const PAGE=6;
 const grid=document.getElementById("projects"),status=document.getElementById("github-status"),results=document.getElementById("github-results"),empty=document.getElementById("repo-empty"),refresh=document.getElementById("refresh-repos"),more=document.getElementById("load-more"),search=document.getElementById("repo-search"),language=document.getElementById("repo-language"),sort=document.getElementById("repo-sort");
 if(!grid||!status)return;
 let repos=[],source="saved",lastChecked=0,lastAttempt=0,inFlight=false,limit=PAGE,hasLoaded=false,signature="";
 let savedInfo=new Map();
 const staticCards=[...grid.querySelectorAll(".project-card")];const artByRepo=new Map();
 for(const card of staticCards){
  const a=card.querySelector('a[href^="https://github.com/akash00702/"]'),art=card.querySelector(".project-art");
  if(a&&art){const key=new URL(a.href).pathname.split("/")[2]?.toLowerCase();if(key&&!artByRepo.has(key))artByRepo.set(key,art.cloneNode(true))}
 }
 const node=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;};
 const safeUrl=value=>{try{const u=new URL(value);return ["https:","http:"].includes(u.protocol)&&!u.username&&!u.password?u.href:null}catch{return null}};
 const isOwnRepo=value=>{try{const u=new URL(value);const parts=u.pathname.split("/").filter(Boolean);return u.protocol==="https:"&&u.hostname==="github.com"&&parts.length===2&&parts[0].toLowerCase()===USER&&!u.username&&!u.password}catch{return false}};
 const normalize=(raw,fromLive=false)=>{
  if(!raw||raw.private!==false||raw.visibility&&raw.visibility!=="public"||raw.owner?.login?.toLowerCase()!==USER||!isOwnRepo(raw.html_url)||typeof raw.name!=="string"||(OMIT.has(raw.name.toLowerCase())||String(raw.id)===FEATURED_ID)||raw.disabled)return null;
  const stamp=typeof raw.updated_at==="string"&&Number.isFinite(Date.parse(raw.updated_at))?raw.updated_at:null;
  const saved=savedInfo.get(raw.name.toLowerCase());
  const languageName=typeof raw.language==="string"&&raw.language.trim()?raw.language.trim():null;
  const countField=value=>typeof value==="number"&&Number.isFinite(value)&&value>=0?value:null;
  let home=safeUrl(raw.homepage);
  if(!home&&raw.has_pages===true)home=raw.name.toLowerCase()===USER+".github.io"?"https://"+USER+".github.io/":"https://"+USER+".github.io/"+encodeURIComponent(raw.name)+"/";
  if(!home&&!fromLive&&saved?.homepage)home=safeUrl(saved.homepage);
  return {id:String(raw.id??raw.name),name:raw.name,owner:{login:USER},html_url:raw.html_url,private:false,visibility:"public",description:typeof raw.description==="string"&&raw.description.trim()?raw.description.trim():saved?.description??null,language:languageName,homepage:home,stargazers_count:countField(raw.stargazers_count),forks_count:countField(raw.forks_count),updated_at:stamp,fork:raw.fork===true,archived:raw.archived===true,assisted:raw.assisted===true||saved?.assisted===true,kind:raw.kind||saved?.kind||"other"};
 };
 const clean=(items,live=false)=>{const seen=new Set();return Array.isArray(items)?items.map(x=>normalize(x,live)).filter(x=>{if(!x||seen.has(x.id))return false;seen.add(x.id);return true}):[]};
 const prettyDate=value=>value?new Intl.DateTimeFormat(undefined,{dateStyle:"medium"}).format(new Date(value)):null;
 const timeLabel=value=>new Intl.DateTimeFormat(undefined,{hour:"2-digit",minute:"2-digit"}).format(new Date(value));
 const countText=n=>new Intl.NumberFormat().format(n);
 function setStatus(state,msg){status.dataset.state=state;status.textContent=msg}
 function getCached(){
  try{const c=JSON.parse(localStorage.getItem(CACHE_KEY));if(c&&Number.isFinite(c.checkedAt)&&Array.isArray(c.repos))return{repos:clean(c.repos,true),checkedAt:c.checkedAt};}catch{}
  return null;
 }
 function writeCached(value,checkedAt){try{localStorage.setItem(CACHE_KEY,JSON.stringify({repos:value,checkedAt}))}catch{}}
 function dataKey(value){return JSON.stringify(value)}
 function makeLink(text,href){const a=node("a","text-link",text);a.href=href;a.target="_blank";a.rel="noopener noreferrer";return a}
 function languageGroup(lang){const l=(lang||"").toLowerCase();if(l==="python"||l==="jupyter notebook")return"python";if(l==="javascript")return"javascript";if(l==="typescript")return"typescript";if(["html","css","vue","svelte"].includes(l))return"web";return"other";}
 function makeArt(repo){
  const known=artByRepo.get(repo.name.toLowerCase());
  if(known)return known.cloneNode(true);
  const art=node("div","project-art repo-code-art");art.setAttribute("aria-hidden","true");art.dataset.group=languageGroup(repo.language);const symbols={python:"Py",javascript:"JS",typescript:"TS",web:"</>",other:"{ }"};
  art.append(node("div","repo-code-symbol",symbols[art.dataset.group]));
  if(repo.language)art.append(node("span","repo-language-label",repo.language));
  return art;
 }
 function createCard(repo){
  const card=node("article","project-card repo-card");card.dataset.repo=repo.name;card.dataset.kind=repo.kind;
  card.append(makeArt(repo));
  const body=node("div","project-body");
  body.append(node("p","eyebrow",[repo.language||"GitHub repository",repo.assisted?"AI-assisted":null,repo.fork?"Fork":null,repo.archived?"Archived":null].filter(Boolean).join(" · ")));
  body.append(node("h3",null,repo.name));
  body.append(node("p","repo-desc",repo.description||"Explore the repository for source code and project details."));
  const meta=node("div","repo-meta");
  if(repo.stargazers_count!==null)meta.append(node("span",null,"★ "+countText(repo.stargazers_count)+" stars"));
  if(repo.forks_count!==null)meta.append(node("span",null,countText(repo.forks_count)+" forks"));
  if(repo.language)meta.append(node("span",null,repo.language));
  if(meta.childElementCount)body.append(meta);
  const date=prettyDate(repo.updated_at);if(date)body.append(node("div","repo-date","Updated "+date));
  const links=node("div","link-row");
  links.append(makeLink("Repository",repo.html_url));if(repo.homepage&&repo.homepage!==repo.html_url)links.append(makeLink("Live site",repo.homepage));
  if(repo.name.toLowerCase()==="portfolio_v_2.o")links.append(makeLink("Maze game source",repo.html_url+"/tree/main/PACMAN"));
  body.append(links);card.append(body);
  return card;
 }
 function populateLanguages(){
  const previous=language.value,langs=[...new Set(repos.map(x=>x.language).filter(Boolean))].sort((a,b)=>a.localeCompare(b));
  const opts=[node("option",null,"All languages")];opts[0].value="";
  for(const lang of langs){const opt=node("option",null,lang);opt.value=lang;opts.push(opt)}
  language.replaceChildren(...opts);if(langs.includes(previous))language.value=previous;
 }
 function getFiltered(){
  const q=search.value.trim().toLowerCase();
  const selected=language.value;
  const list=repos.filter(x=>(!selected||x.language===selected)&&(!q||[x.name,x.description,x.language].filter(Boolean).join(" ").replace(/[-_]/g," ").toLowerCase().includes(q.replace(/[-_]/g," "))));
  return list.sort((a,b)=>{
   if(sort.value==="name")return a.name.localeCompare(b.name);
   if(sort.value==="stars")return(b.stargazers_count??-1)-(a.stargazers_count??-1)||(b.updated_at?Date.parse(b.updated_at):0)-(a.updated_at?Date.parse(a.updated_at):0)||a.name.localeCompare(b.name);
   // Saved fallback data lacks timestamps for some repositories; keep the verified snapshot order.
   return (b.updated_at?Date.parse(b.updated_at):0)-(a.updated_at?Date.parse(a.updated_at):0);
  });
 }
 function render(animate=false){
  if(!hasLoaded)return;
  const matching=getFiltered(),visible=matching.slice(0,limit),fragment=document.createDocumentFragment();
  visible.forEach((r,i)=>{const card=createCard(r);if(animate&&document.documentElement.dataset.motion!=="off"){card.classList.add("filter-in");card.style.setProperty("--filter-delay",Math.min(i,8)*30+"ms");card.addEventListener("animationend",()=>card.classList.remove("filter-in"),{once:true})}fragment.append(card)});
  grid.replaceChildren(fragment);
  results.textContent=matching.length?"Showing "+visible.length+" of "+matching.length+" repositories"+(matching.length!==repos.length?" ("+repos.length+" total)":""):"No matching repositories";
  empty.hidden=matching.length!==0;
  more.hidden=visible.length>=matching.length;
  more.textContent="Load more projects ("+Math.min(PAGE,matching.length-visible.length)+" more)";
 }
 function applyData(items,kind,checkedAt=0){
  const cleaned=clean(items,kind==="live"||kind==="cached");
  const nextKey=dataKey(cleaned),changed=nextKey!==signature;
  repos=cleaned;source=kind;lastChecked=checkedAt;hasLoaded=true;signature=nextKey;
  if(changed||!grid.querySelector(".repo-card")&&cleaned.length===0){populateLanguages();render(true)}
 }
 async function fetchPublicRepos(){
  const deadline=new AbortController(),timer=setTimeout(()=>deadline.abort(),12000),all=[];
  try{
   // Follow GitHub's public repository pagination. At most 2,000 per refresh
   // avoids an unbounded loop; the account link always exposes the full list.
   for(let page=1;page<=20;page++){
    const url="https://api.github.com/users/"+USER+"/repos?type=owner&sort=updated&direction=desc&per_page=100&page="+page;
    const response=await fetch(url,{headers:{Accept:"application/vnd.github+json"},signal:deadline.signal,credentials:"omit"});
    if(!response.ok){const e=new Error("GitHub returned "+response.status);e.status=response.status;throw e}
    const batch=await response.json();if(!Array.isArray(batch))throw new Error("Unexpected response");
    all.push(...batch);
    if(batch.length<100)return{repos:all,complete:true};
   }
   return{repos:all,complete:false};
  }finally{clearTimeout(timer)}
 }
 async function sync(force=false){
  if(inFlight)return;
  const now=Date.now();
  if(!force&&source==="live"&&now-lastChecked<TTL)return;
  if(!force&&now-lastAttempt<TTL)return;
  lastAttempt=now;inFlight=true;refresh.disabled=true;refresh.setAttribute("aria-busy","true");
  setStatus("loading",hasLoaded?"Checking for updates on GitHub…":"Loading public repositories…");
  try{
   const response=await fetchPublicRepos(),checkedAt=Date.now();
   applyData(response.repos,"live",checkedAt);
   writeCached(repos,checkedAt);
   setStatus("live",(response.complete?"Synced from GitHub":"Showing the first 2,000 GitHub repositories")+" · checked "+timeLabel(checkedAt));
  }catch(e){
   const rateLimited=e?.status===403||e?.status===429;
   const reason=rateLimited?"GitHub API access is temporarily limited":"GitHub is temporarily unavailable";
   setStatus("saved",source==="cached"||source==="live"?reason+" · showing last successful sync ("+timeLabel(lastChecked)+")":reason+" · showing saved project list");
  }finally{inFlight=false;refresh.disabled=false;refresh.setAttribute("aria-busy","false")}
 }
 async function init(){
  try{const resp=await fetch("github-snapshot.json",{credentials:"same-origin"});if(resp.ok){const snapshot=await resp.json();for(const repo of snapshot.repos||[])savedInfo.set(repo.name.toLowerCase(),repo);const saved=clean(snapshot.repos);if(saved.length)applyData(saved,"saved")}}catch{}
  const cached=getCached();
  if(cached){applyData(cached.repos,"cached",cached.checkedAt);setStatus("saved","Last synced "+timeLabel(cached.checkedAt)+" · checking for updates");}
  // Always check GitHub on a fresh visit, unless a very recent cache is available.
  if(cached&&Date.now()-cached.checkedAt<TTL){source="live";setStatus("live","Synced from GitHub · last checked "+timeLabel(cached.checkedAt));}
  else await sync();
 }
 search.addEventListener("input",()=>{limit=PAGE;render(false)});
 language.addEventListener("change",()=>{limit=PAGE;render(true)});
 sort.addEventListener("change",()=>{limit=PAGE;render(true)});
 more.addEventListener("click",()=>{limit+=PAGE;render(false)});
 refresh.addEventListener("click",()=>sync(true));
 document.addEventListener("visibilitychange",()=>{if(!document.hidden)sync()});
 setInterval(()=>{if(!document.hidden)sync()},TTL);
 if(matchMedia("(pointer:fine) and (hover:hover)").matches)grid.addEventListener("pointermove",e=>{const card=e.target.closest(".repo-card");if(!card||document.documentElement.dataset.motion==="off")return;const r=card.getBoundingClientRect();card.style.setProperty("--glow-x",(e.clientX-r.left)+"px");card.style.setProperty("--glow-y",(e.clientY-r.top)+"px")},{passive:true});
 init();
})();
