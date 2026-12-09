/**
 * NIBVOK Agent Comms — chat with the collective from Business Suite.
 */
(function(){
"use strict";
var API="/api/agents", POLL=10000, cur=null, T=null;
var R,C,M,I,S,E;

var C2={active:"#22c55e",online:"#22c55e",standby:"#f59e0b",idle:"#6b7280",offline:"#ef4444"};

async function load(){try{
var r=await fetch(API+"/roster"),d=await r.json();
R.innerHTML=d.agents.map(function(a){
var c=C2[a.status]||"#6b7280",ac=cur===a.id;
return'<button type="button" class="ac-agent flex w-full items-center gap-3 rounded-[10px] px-3 py-2.5 text-left text-sm transition hover:bg-[#F0EFFF] hover:text-[#6C63FF]"'+(ac?' bg-[#F0EFFF] text-[#6C63FF]"':'')+' data-agent-id="'+a.id+'"><span class="relative flex-shrink-0 text-lg">'+a.emoji+'<span class="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-white" style="background:'+c+'"></span></span><span class="flex flex-col min-w-0"><span class="font-semibold truncate">'+esc(a.name)+'</span><span class="text-[10px] font-medium uppercase tracking-wide" style="color:'+c+'">'+a.status+'</span></span><span class="ml-auto text-xs text-[#9aa4b2]">'+a.role+'</span></button>';
}).join("");
var el=document.getElementById("ac-count");
if(el)el.textContent=d.count+" agents";
R.querySelectorAll(".ac-agent").forEach(function(b){
b.addEventListener("click",function(){sel(b.dataset.agentId);});
});
}catch(e){R.innerHTML='<p class="p-4 text-sm text-red-500">Failed: '+e.message+"</p>";}}

async function sel(id){cur=id;
C.innerHTML='<div class="flex items-center justify-center h-full text-sm text-[#6B7280]"><i class="fas fa-spinner fa-spin mr-2"></i> Loading...</div>';
R.querySelectorAll(".ac-agent").forEach(function(b){
b.classList.toggle("bg-[#F0EFFF]",b.dataset.agentId===id);
b.classList.toggle("text-[#6C63FF]",b.dataset.agentId===id);
if(b.dataset.agentId!==id)b.classList.remove("bg-[#F0EFFF]","text-[#6C63FF]");
});
E.classList.add("hidden");M.classList.remove("hidden");
await conv(id);
if(T)clearInterval(T);
T=setInterval(function(){
if(cur===id)fetch(API+"/conversations/"+id+"?limit=50").then(function(r){return r.ok?r.json():null;}).then(function(d){if(d&&d.messages.length>0)rM(d.messages,id);}).catch(function(){});
},POLL);
}

async function conv(id){try{
var r=await fetch(API+"/conversations/"+id+"?limit=50"),d=await r.json();rM(d.messages,id);
}catch(e){C.innerHTML='<p class="p-4 text-sm text-red-500">Failed: '+e.message+"</p>";}}

function rM(ms,id){
var g=gI(id);if(!g)return;
if(ms.length===0){
C.innerHTML='<div class="flex flex-col items-center justify-center h-full text-center p-8 text-[#6B7280]"><span class="text-4xl mb-3">'+g.emoji+'</span><p class="font-semibold text-sm">'+g.name+'</p><p class="text-xs mt-1">'+g.role+'</p><p class="text-xs mt-4">No messages yet. Send one below.</p></div>';
return;
}
C.innerHTML=ms.map(function(m){
var o=m.direction==="outgoing",t=new Date(m.created_at).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"});
return'<div class="flex '+(o?"justify-end":"justify-start")+' mb-3"><div class="max-w-[75%] rounded-2xl px-4 py-2.5 text-sm '+(o?"bg-[#6C63FF] text-white rounded-br-md":"bg-[#F0EFFF] text-[#0f0e17] rounded-bl-md")+'"><p class="leading-relaxed whitespace-pre-wrap">'+esc(m.message)+'</p><p class="mt-1 text-[10px] opacity-60 '+(o?"text-right":"text-left")+'">'+t+" "+(o?(m.delivered?"\u2713\u2713":"\u2713"):"")+"</p></div></div>";
}).join("");
C.scrollTop=C.scrollHeight;
}

async function send(){
var t=I.value.trim();if(!t||!cur)return;
I.value="";I.disabled=true;S.disabled=true;
C.insertAdjacentHTML("beforeend",'<div class="flex justify-end mb-3"><div class="max-w-[75%] rounded-2xl px-4 py-2.5 text-sm bg-[#6C63FF] text-white rounded-br-md"><p class="leading-relaxed whitespace-pre-wrap">'+esc(t)+'</p><p class="mt-1 text-[10px] opacity-60 text-right">'+new Date().toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})+' \u2713</p></div></div>');
C.scrollTop=C.scrollHeight;
try{
var r=await fetch(API+"/message",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({agent_id:cur,message:t})});
if(!r.ok)throw 1;
}catch(e){var last=C.querySelector(".justify-end:last-child div p:last-child");if(last)last.textContent=new Date().toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})+" \u2717";}
finally{I.disabled=false;S.disabled=false;I.focus();}
}

function gI(id){
var cs=R.querySelectorAll(".ac-agent");
for(var i=0;i<cs.length;i++){if(cs[i].dataset.agentId===id){
var n=(cs[i].querySelector(".font-semibold")?.textContent||id);
var r=(cs[i].querySelector(".text-\\[9aa4b2\\]")?.textContent||"");
var e2=(cs[i].querySelector(".text-lg")?.textContent||"\U0001f535").trim().split(" ")[0];
return{name:n,role:r,emoji:e2};}}
return null;}

function esc(s){var d=document.createElement("div");d.textContent=s;return d.innerHTML;}

function init(){
var p=document.getElementById("panel-agent-comms");if(!p)return;
p.innerHTML='<div class="flex h-full gap-4" style="min-height:500px"><div class="w-64 shrink-0 border-r border-[#E5E7EB] pr-3 dark:border-[#2a2a40]"><div class="mb-3 flex items-center justify-between"><h2 class="text-sm font-extrabold">The Collective</h2><span class="text-[10px] font-semibold text-[#6B7280]" id="ac-count"></span></div><div id="ac-roster" class="space-y-1 overflow-y-auto" style="max-height:calc(100vh - 320px)"></div></div><div class="flex flex-1 flex-col"><div id="ac-chat-area" class="flex-1 overflow-y-auto px-2" style="max-height:calc(100vh - 400px)"></div><div id="ac-empty" class="flex flex-col items-center justify-center flex-1 text-center text-[#6B7280]"><span class="text-5xl mb-4">\U0001f4ac</span><p class="font-semibold text-sm">Select an agent</p><p class="text-xs mt-1">Message any member of the collective</p></div><div id="ac-composer" class="mt-4 hidden border-t border-[#E5E7EB] pt-3 dark:border-[#2a2a40]"><div class="flex gap-2"><input type="text" id="ac-input" placeholder="Type a message..." class="flex-1 rounded-[10px] border border-[#E5E7EB] bg-white px-4 py-2.5 text-sm outline-none focus:border-[#6C63FF] dark:border-[#2a2a40] dark:bg-[#1a1a2e]"><button id="ac-send" class="rounded-[10px] bg-[#6C63FF] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#5750d6]"><i class="fas fa-paper-plane"></i></button></div><p class="mt-1.5 text-[10px] text-[#9aa4b2]">Queued and relayed by Ryder.</p></div></div></div>';
R=document.getElementById("ac-roster");C=document.getElementById("ac-chat-area");
E=document.getElementById("ac-empty");M=document.getElementById("ac-composer");
I=document.getElementById("ac-input");S=document.getElementById("ac-send");
S.addEventListener("click",send);
I.addEventListener("keydown",function(e){if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();send();}});
load();}

if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();