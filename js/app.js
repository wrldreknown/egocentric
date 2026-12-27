const groups=["Physical","Shooting","Technique","Mental","Goalkeeping"];
const axes=["STR","DEX","CON","INT","WIS","CHA"];
const attrNames={STR:"Strength",DEX:"Dexterity",CON:"Constitution",INT:"Intelligence",WIS:"Wisdom",CHA:"Charisma"};
const rankBands=[["S",90],["A",80],["B",70],["C",60],["D",50],["E",40],["F",30],["G",0]];
const raw=[
["Kicking Power","STR","The power you can put behind a shot","Physical","Shoot"],
["Long Pass","DEX & STR","The speed and power required to perform a long pass","Technique","Pass"],
["Long Shot","DEX & STR","The accuracy and power required to perform a long shot","Shooting","Shoot"],
["Weak Foot","STR","The physicality to use your weak foot","Physical","Shoot"],
["Acceleration","DEX & STR","How quickly you can reach top speed","Physical","Speed"],
["Jump","STR","How high you can jump","Physical","Speed"],
["Power","STR","Overall physical power","Physical","Defense"],
["Heading","STR","The strength to perform a strong header","Physical","Shoot"],
["Tackling","STR / DEX","The strength or dexterity to take the ball from an opponent","Physical","Defense"],
["Shooting Accuracy","DEX","The accuracy of your shot","Shooting","Shoot"],
["Short Pass","DEX","The speed and accuracy of a short pass","Technique","Pass"],
["Volley","DEX","The timing and dexterity to volley","Shooting","Shoot"],
["Free Kick","INT & DEX","The accuracy and technicality behind shooting a free kick","Technique","Shoot"],
["Curve","DEX","The finesse needed to curve the ball","Technique","Shoot"],
["Penalty Kick","DEX & INT","The accuracy and technicality behind shooting a penalty","Shooting","Shoot"],
["Top Speed","DEX","How fast you can go","Physical","Speed"],
["Balance","DEX","How well you can maintain balance","Physical","Dribble"],
["Trapping","DEX","The dexterity to trap the ball","Technique","Dribble"],
["Ball Control","DEX","The dexterity to control the ball","Technique","Dribble"],
["Dribbling","DEX / INT","The dexterity or intelligence to pass an opponent while maintaining possession","Technique","Dribble"],
["Sliding Tackle","DEX","The dexterity to slide and take the ball from an opponent","Physical","Defense"],
["Feint","DEX & INT","The dexterity and intelligence to perform a fake shot","Technique","Dribble"],
["Aggression","INT / WIS / CHA","How aggressive and intimidating of a player you are","Mental","Offense"],
["Condition Stability","WIS","How well you can stay composed","Mental","Defense"],
["Attacking Awareness","INT / WIS","How well you can read the game offensively","Mental","Offense"],
["Defending Awareness","INT / WIS","How well you can read the game defensively","Mental","Defense"],
["Positioning","INT / WIS","How well you can position yourself on the pitch","Mental","Offense"],
["Composure","WIS","How well you keep a level head under pressure","Mental","Offense"],
["GK Save","DEX","Goalkeeper's ability to make a save","Goalkeeping","Defense"],
["GK Catching","DEX & STR","Goalkeeper's ability to catch and secure the ball","Goalkeeping","Defense"],
["GK Reaction Speed","DEX","Goalkeeper's reaction speed","Goalkeeping","Speed"],
["GK Blocking","DEX","Goalkeeper's ability to block shots","Goalkeeping","Defense"],
["GK Positioning","INT / WIS","Goalkeeper's ability to position themselves","Goalkeeping","Defense"]
];
let skills=raw.map((a,i)=>({id:i+1,name:a[0],scale:a[1],desc:a[2],group:a[3],axis:a[4],value:0}));
let attrs={STR:10,DEX:10,CON:10,INT:10,WIS:10,CHA:10};
let avatarData="";
let active="All",editing=null,nextId=skills.length+1,skillQuery="";
const $=id=>document.getElementById(id),esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const clamp=v=>Math.max(0,Math.min(30,Math.round(Number(v)||0)));
const profileIds=["name","position","number","team","archetype","nickname","evaluation","notes","level"];
const modifier=score=>Math.floor((clamp(score)-10)/2);
const levelValue=()=>Math.max(1,Math.min(20,Math.round(Number($("level").value)||1)));
function updateStamina(){const stamina=Math.ceil(levelValue()/2)+modifier(attrs.CON);$("staminaValue").textContent=(stamina>=0?"+":"")+stamina;}
function overall(){
 const total=Object.values(attrs).reduce((n,v)=>n+clamp(v),0),max=180,avg=total/6,pct=total/max*100;
 const band=rankBands.find(x=>avg>=({S:27,A:24,B:21,C:18,D:15,E:12,F:9,G:0}[x[0]]))||rankBands[7];
 $("totalPoints").textContent=total;$("maxPoints").textContent=max;$("grade").textContent=band[0];
 $("gradeCaption").textContent=band[0]+" RANK // ATTRIBUTE AVERAGE "+avg.toFixed(1)+" / 30";
 $("overallPercent").textContent=pct.toFixed(1)+" / 100";$("overallBar").style.width=pct+"%";
 $("avatarInitials").textContent=($("name").value.trim().split(/\s+/).slice(0,2).map(x=>x[0]).join("")||"BL").toUpperCase();
 return {total,max,pct,grade:band[0],avg};
}
function renderLegend(){
 const current=overall().grade;
 const perSkillRanges=[[27,30],[24,26],[21,23],[18,20],[15,17],[12,14],[9,11],[0,8]];
 $("rankLegend").innerHTML=rankBands.map(([g],i)=>{const [low,high]=perSkillRanges[i];return `<div class="rank-row ${current===g?"current":""}"><strong>${g}: ${low}–${high}</strong></div>`}).join("");
}
function renderAttrs(){$("attributes").innerHTML=Object.entries(attrNames).map(([k,n])=>`<div class="attribute"><b>${k}</b><span>${n}</span><input type="number" min="0" max="30" value="${attrs[k]}" data-attr="${k}"><span class="modifier">Modifier: ${modifier(attrs[k])>=0?"+":""}${modifier(attrs[k])}</span></div>`).join("");$("attributes").querySelectorAll("input").forEach(i=>i.onchange=()=>{attrs[i.dataset.attr]=clamp(i.value);i.value=attrs[i.dataset.attr];renderAttrs();renderRadar();renderSkills();overall();renderLegend();updateStamina();save()});updateStamina()}
function renderRadar(){
 const c=350,R=165,at=(r,i)=>{const a=(i*60-90)*Math.PI/180;return [c+r*Math.cos(a),c+r*Math.sin(a)]};
 const poly=(rs,cls)=>`<polygon class="${cls}" points="${rs.map((r,i)=>at(r,i).join(",")).join(" ")}"/>`;
 const line=(p,q,cls)=>`<line class="${cls}" x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}"/>`;
 const text=(x,y,cls,t)=>`<text x="${x}" y="${y}" class="${cls}">${t}</text>`;
 const jp=["筋力","敏捷性","耐久力","知力","判断力","魅力"];
 let h=`<circle class="ring" cx="${c}" cy="${c}" r="338"/><circle class="thin" cx="${c}" cy="${c}" r="312"/><circle class="thin" cx="${c}" cy="${c}" r="262"/>`;
 for(let d=0;d<360;d+=5){const a=d*Math.PI/180,p=r=>[c+r*Math.cos(a),c+r*Math.sin(a)];h+=line(p(262),p(312),"thin")}
 h+=poly(axes.map(()=>R),"band")+poly(axes.map(k=>R*clamp(attrs[k])/30),"data");
 axes.forEach((k,i)=>{h+=line([c,c],at(R,i),"thin")});
 axes.forEach((k,i)=>{const v=clamp(attrs[k]),g=v>=27?"S":v>=24?"A":v>=21?"B":v>=18?"C":v>=15?"D":v>=12?"E":v>=9?"F":"G";
  const [x,y]=at(255,i),[mx,my]=at(R-13,i),[nx,ny]=at(R*.68,i);
  h+=text(mx,my,"max","30")+text(nx,ny,"val",v)+text(x,y-34,"axis-label",attrNames[k].toUpperCase())+text(x,y-10,"axis-jp",jp[i])+text(x,y+36,"axis-grade",g)});
 $("radar").innerHTML=h;
}
function renderFilters(){$("filters").innerHTML=["All",...groups].map(g=>`<button class="filter ${active===g?"active":""}" data-filter="${g}">${g}</button>`).join("");$("filters").querySelectorAll("button").forEach(b=>b.onclick=()=>{active=b.dataset.filter;renderFilters();renderSkills()})}
function scaleKeys(scale){return [...new Set((String(scale||"").toUpperCase().match(/STR|DEX|CON|INT|WIS|CHA/g)||[]))]}
function renderSkills(){let q=skillQuery.trim().toLowerCase();let list=skills.filter(s=>{if(active!=="All"&&s.group!==active)return false;if(!q)return true;let keys=scaleKeys(s.scale);let searchable=[s.name,s.scale,s.desc,...keys,...keys.map(k=>attrNames[k])].join(" ").toLowerCase();return searchable.includes(q)});const card=s=>{let keys=scaleKeys(s.scale);let mods=keys.length?keys.map(k=>`<span class="modchip"><small>${k}</small>${modifier(attrs[k])>=0?"+":""}${modifier(attrs[k])}</span>`).join(""):`<span class="modchip"><small>No stat</small></span>`;return `<article class="skill"><div class="skillinfo"><div class="skillname">${esc(s.name)}</div><div class="skilldesc">${esc(s.desc)}</div></div><div class="skillmods">${mods}</div><div class="skillactions"><button class="tiny" data-edit="${s.id}">Edit</button><button class="tiny" data-del="${s.id}" aria-label="Remove ${esc(s.name)}">×</button></div></article>`};
const jp={Physical:"フィジカル",Shooting:"シュート",Technique:"テクニック",Mental:"メンタル",Goalkeeping:"キーパー"};
$("skillGrid").innerHTML=groups.map(g=>{const items=list.filter(s=>s.group===g);return items.length?`<section class="group"><h3 data-jp="${jp[g]}">${g}</h3><div class="rows">${items.map(card).join("")}</div></section>`:""}).join("")||"<p>No skills match this search or category.</p>";$("skillGrid").querySelectorAll("[data-edit]").forEach(b=>b.onclick=()=>openModal(+b.dataset.edit));$("skillGrid").querySelectorAll("[data-del]").forEach(b=>b.onclick=()=>{if(confirm("Remove this skill?")){skills=skills.filter(s=>s.id!=b.dataset.del);refresh()}})}
$("skillSearch").addEventListener("input",e=>{skillQuery=e.target.value;renderSkills()});
function refresh(){renderSkills();renderRadar();overall();renderLegend();save()}
function openModal(id){editing=id;let s=skills.find(x=>x.id===id);$("modalTitle").textContent=s?"Customize skill":"Add skill";$("mName").value=s?.name||"";$("mScale").value=s?.scale||"";$("mDesc").value=s?.desc||"";$("mCategory").innerHTML=groups.map(g=>`<option ${s?.group===g?"selected":""}>${g}</option>`).join("");$("modalback").classList.add("show")}
function closeModal(){$("modalback").classList.remove("show")}
$("addSkill").onclick=()=>openModal(null);$("cancel").onclick=closeModal;$("modalback").onclick=e=>{if(e.target===$("modalback"))closeModal()};
$("save").onclick=()=>{let name=$("mName").value.trim();if(!name){alert("Please enter a skill name.");return}let d={name,scale:$("mScale").value.trim().toUpperCase(),desc:$("mDesc").value.trim(),group:$("mCategory").value};if(editing){Object.assign(skills.find(s=>s.id===editing),d)}else skills.push({id:nextId++,...d});closeModal();renderFilters();refresh()};
function snapshot(){return {version:2,profile:Object.fromEntries(profileIds.map(id=>[id,$(id).value])),attrs,skills,nextId,avatarData}}
function save(){try{localStorage.setItem("bl-comprehensive-evaluation",JSON.stringify(snapshot()))}catch(e){}}
function load(d){if(!d||!Array.isArray(d.skills))throw Error("Invalid player sheet");avatarData=d.avatarData||"";applyAvatar();if(d.profile)Object.entries(d.profile).forEach(([k,v])=>{if($(k))$(k).value=v});attrs={...attrs,...(d.attrs||{})};if(d.profile?.level)$("level").value=d.profile.level;Object.keys(attrs).forEach(k=>attrs[k]=clamp(attrs[k]));if(!$("level").value)$("level").value=1;skills=d.skills.map((s,i)=>({id:Number(s.id)||i+1,name:String(s.name||"Skill"),scale:String(s.scale??s.scaling??""),desc:String(s.desc||""),group:groups.includes(s.group||s.category)?(s.group||s.category):"Technique",axis:axes.includes(s.axis)?s.axis:"Dribble",value:clamp(s.value)}));nextId=Math.max(Number(d.nextId)||1,...skills.map(s=>s.id+1));renderAttrs();renderFilters();refresh()}
function applyAvatar(){const img=$("avatarImage"),initials=$("avatarInitials"),frame=$("avatarFrame");if(avatarData){img.src=avatarData;img.hidden=false;initials.hidden=true;frame.classList.add("has-image")}else{img.removeAttribute("src");img.hidden=true;initials.hidden=false;frame.classList.remove("has-image")}}
$("avatarFile").addEventListener("change",e=>{const file=e.target.files&&e.target.files[0];if(!file)return;if(!file.type.startsWith("image/")){alert("Please choose an image file.");e.target.value="";return}const reader=new FileReader();reader.onload=()=>{avatarData=String(reader.result||"");applyAvatar();save()};reader.onerror=()=>alert("Could not read that image.");reader.readAsDataURL(file);e.target.value=""});
profileIds.forEach(id=>$(id).addEventListener("input",()=>{if(id==="level"){$("level").value=levelValue();updateStamina()}overall();renderLegend();$("avatarInitials").textContent=($("name").value.trim().split(/\s+/).slice(0,2).map(x=>x[0]).join("")||"BL").toUpperCase();save()}));
$("export").onclick=()=>{let blob=new Blob([JSON.stringify(snapshot(),null,2)],{type:"application/json"}),a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="blue-lock-player-evaluation.json";a.click();URL.revokeObjectURL(a.href)};
$("import").onclick=()=>$("file").click();$("file").onchange=async e=>{let f=e.target.files[0];if(f)try{load(JSON.parse(await f.text()))}catch(err){alert("Import failed: "+err.message)}e.target.value=""};
$("print").onclick=()=>window.print();$("reset").onclick=()=>{if(confirm("Reset the player evaluation?")){localStorage.removeItem("bl-comprehensive-evaluation");location.reload()}};
try{let d=JSON.parse(localStorage.getItem("bl-comprehensive-evaluation")||"null");if(d)load(d);else{renderAttrs();renderFilters();refresh()}}catch(e){renderAttrs();renderFilters();refresh()}
