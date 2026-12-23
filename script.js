"use strict";
const root=document.documentElement,theme=document.getElementById("theme");
function applyTheme(value){root.dataset.theme=value;theme.firstElementChild.textContent=value==="light"?"☾":"☼";theme.setAttribute("aria-label",value==="light"?"Switch to dark theme":"Switch to light theme");}
try{applyTheme(localStorage.getItem("akash-theme")==="light"?"light":"dark")}catch{applyTheme("dark")}
theme.addEventListener("click",()=>{const value=root.dataset.theme==="light"?"dark":"light";applyTheme(value);try{localStorage.setItem("akash-theme",value)}catch{}});
const nav=document.getElementById("nav"),menu=document.getElementById("menu");
function setMenu(open){nav.classList.toggle("open",open);menu.setAttribute("aria-expanded",String(open));menu.setAttribute("aria-label",open?"Close menu":"Open menu");menu.textContent=open?"×":"☰";}
menu.addEventListener("click",()=>setMenu(!nav.classList.contains("open")));
nav.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>setMenu(false)));
document.addEventListener("keydown",e=>{if(e.key==="Escape")setMenu(false)});
const sections=[...document.querySelectorAll("main>section[id]")],links=[...nav.querySelectorAll("a")];
function updateNav(){let current="home";for(const s of sections){if(s.getBoundingClientRect().top<=150)current=s.id;}links.forEach(a=>{const match=a.hash==="#"+current;a.classList.toggle("active",match);if(match)a.setAttribute("aria-current","location");else a.removeAttribute("aria-current");});}
window.addEventListener("scroll",updateNav,{passive:true});updateNav();
document.getElementById("copy").addEventListener("click",async()=>{const status=document.getElementById("copy-status");try{await navigator.clipboard.writeText("2202akash.007@gmail.com");status.textContent="Email address copied.";}catch{status.textContent="Copy this address: 2202akash.007@gmail.com";}});
