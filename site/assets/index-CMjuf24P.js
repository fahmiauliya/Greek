const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/island-ByAt2hiU.js","assets/rolldown-runtime-4tVxZq34.js","assets/react-CZOvA05W.js","assets/jsx-runtime-Dw_NFuYc.js","assets/cta-balloon-wall-BAbW3cp4.js","assets/sound-ui-DxlZDUe5.js","assets/sound-BPcGxW3U.js"])))=>i.map(i=>d[i]);
import{n as e}from"./rolldown-runtime-4tVxZq34.js";import{A as t,B as n,C as r,D as i,E as a,F as o,G as s,H as c,I as l,J as u,K as d,L as f,M as p,N as m,P as h,Q as g,T as _,U as v,W as y,X as b,Y as x,Z as S,_ as C,a as w,at as T,b as E,c as D,d as ee,f as O,g as k,h as te,i as ne,it as re,j as ie,k as A,l as j,m as M,n as ae,o as oe,p as N,q as se,r as ce,s as P,t as F,u as le,v as I,w as ue,y as de}from"./cta-balloon-wall-BAbW3cp4.js";import{t as L}from"./sound-BPcGxW3U.js";var R=[232,230,231];function fe(e,t){let n=new Float32Array(e*e),r=t>>>0;for(let e=0;e<n.length;e++)r=r*1664525+1013904223>>>0,n[e]=r/4294967296;return n}function z(e,t){let n=fe(e,t);return(t,r)=>{let i=t*e,a=r*e,o=Math.floor(i),s=Math.floor(a),c=i-o,l=a-s,u=c*c*(3-2*c),d=l*l*(3-2*l),f=(t,r)=>n[(r%e+e)%e*e+(t%e+e)%e],p=f(o,s),m=f(o+1,s),h=f(o,s+1),g=f(o+1,s+1);return p+(m-p)*u+(h-p)*d+(p-m-h+g)*u*d}}function B(e=512){let t=document.createElement(`canvas`);t.width=t.height=e;let n=t.getContext(`2d`),r=n.createImageData(e,e),i=r.data,a=z(3,7),o=z(9,19),s=z(96,31),c=new Float32Array(e*e);for(let t=0;t<e;t++)for(let n=0;n<e;n++){let r=n/e,i=t/e;c[t*e+n]=1*a(r,i)+.25*o(r,i)+.05*s(r,i)}let l=[.55,-.55,.63],u=3.2;for(let t=0;t<e;t++)for(let n=0;n<e;n++){let r=t*e+n,a=t*e+(n+1)%e,o=(t+1)%e*e+n,s=-(c[a]-c[r])*u,d=-(c[o]-c[r])*u,f=Math.hypot(s,d,1),p=1+.35*((s*l[0]+d*l[1]+l[2])/f-l[2]);i[r*4]=R[0]*p,i[r*4+1]=R[1]*p,i[r*4+2]=R[2]*p,i[r*4+3]=255}return n.putImageData(r,0,0),t}var pe=e({beamProject:()=>me,beamVisuals:()=>he}),me={url:`https://beam.host/`,title:`Beam`,category:`Product Design · Web App · Website · Implementation`,details:[{label:`Year`,lines:[`2026`]},{label:`Type`,lines:[`Product + Marketing Website`]},{label:`Role`,lines:[`Product Designer + Front-end Implementation`]},{label:`Deliverables`,lines:[`Product UI · Design System · Website · Responsive Design · Implementation`]}],description:[`Beam is a shared workspace that keeps files and context available across laptops, cloud environments, CI, sandboxes, and AI agents.`,`It helps humans and agents work from the same up-to-date files without repeatedly copying, syncing, or rebuilding setup.`]},V=233642/494,he=[{id:1,width:593,height:V,dark:!0,labelTop:19.65,verticalGuides:[60.05,531],horizontalGuides:[99.14,371.53],preview:{x:47,y:79.92,width:500,height:314.685,background:`#fafafa`}},{id:2,width:593,height:V,labelTop:19.65,verticalGuides:[60.05,531],horizontalGuides:[99.14,371.53],preview:{x:47,y:86.17,width:500,height:298.472,background:`#fafafa`}},{id:3,width:802,height:479,labelTop:19.69,verticalGuides:[60,665],horizontalGuides:[79.04],preview:{x:46.5,y:70.603,width:709.17,height:408.397,background:`#fafafa`}},{id:4,width:384,height:479,labelTop:19.69,verticalGuides:[63,322],horizontalGuides:[79.04,399.04]},{id:5,width:593,height:V,labelTop:19.69,verticalGuides:[60.05,531],horizontalGuides:[98.78,371.17],preview:{x:46.2,y:80.058,width:500,height:311.766,background:`#292929`}},{id:6,width:593,height:V,dark:!0,labelTop:19.69,verticalGuides:[60.05,531],horizontalGuides:[99.14,371.53],preview:{x:47,y:82.402,width:500,height:309.722,background:`#fafafa`}},{id:7,width:593,height:V,dark:!0,labelTop:19.73,verticalGuides:[60.05,531],horizontalGuides:[99.18,371.57]},{id:8,width:593,height:V,labelTop:19.73,verticalGuides:[60.05,289,531],horizontalGuides:[98.82,371.21]},{id:9,width:384,height:479,labelTop:19.77},{id:10,width:802,height:479,labelTop:19.77},{id:11,width:593,height:V,labelTop:19.77},{id:12,width:593,height:V,dark:!0,labelTop:19.77},{id:13,width:593,height:V,labelTop:19.77},{id:14,width:593,height:V,labelTop:19.77}],ge={title:`Bifrost`,url:`https://www.getmaxim.ai/`,category:`Website Design · Framer Implementation`,details:[{label:`Year`,lines:[`2025`]},{label:`Type`,lines:[`AI Infrastructure · Marketing Website`]},{label:`Role`,lines:[`Product Designer + Framer Implementation`]},{label:`Deliverables`,lines:[`Website Design · Responsive Design · Framer Implementation`]}],description:[`Bifrost is an open-source enterprise AI gateway built to help teams run AI workloads with reliability, governance, and scale.`,`It works across different models and SDKs, with features including governance, MCP gateway, guardrails, and drop-in integration into existing AI infrastructure.`]},_e=1408,ve=698,H=556.7,U=811.93,W=(e,t,n,r)=>({width:t,height:n,title:r}),ye={"motion-01":{figmaLabel:`Motion 1`,width:ve,height:H,background:`#00251a`,label:{color:`light`,top:19.65},motion:W(`motion-01`,698,556.7,`Bifrost benchmark motion`)},"motion-02":{figmaLabel:`Motion 2`,width:ve,height:H,background:`#00281e`,label:{color:`light`,top:19.65},motion:W(`motion-02`,698,557,`Bifrost hero motion`)},"motion-03":{figmaLabel:`Motion 3`,width:_e,height:600,background:`#f9f9f9`,label:{color:`dark`,top:19.94},motion:W(`motion-03`,1408,600,`Bifrost hero background motion`)},"motion-04":{figmaLabel:`Motion 4`,width:ve,height:H,background:`#00281e`,label:{color:`light`,top:19.94},motion:W(`motion-04`,698,557,`Bifrost social post carousel motion`)},"motion-05":{figmaLabel:`Motion 5`,width:ve,height:H,background:`#00251a`,label:{color:`light`,top:19.94},motion:W(`motion-05`,698,556.7,`Bifrost features motion`)},"motion-06":{figmaLabel:`Motion 7`,width:531,height:U,background:`#1f1f1f`,label:{color:`light`,top:20.24},motion:W(`motion-06`,531,812,`Bifrost vertical banner motion`)},"motion-07":{figmaLabel:`Motion 8`,width:865,height:U,background:`#f6f6f6`,motion:W(`motion-07`,865,812,`Bifrost enterprise motion`)},"motion-08":{figmaLabel:`Motion 9`,width:ve,height:H,background:`#00251a`,label:{color:`light`,top:20.31},motion:W(`motion-08`,698,556.7,`Bifrost governance motion`)},"motion-09":{figmaLabel:`Motion 10`,width:ve,height:H,background:`#00281e`,label:{color:`dark`,top:20.31},motion:W(`motion-09`,698,557,`Bifrost feature cards carousel motion`)},"motion-10":{figmaLabel:`Motion 11 (tall)`,width:ve,height:1125.41,background:`#00251a`,label:{color:`dark`,top:20.6},motion:W(`motion-10`,698,1126,`Bifrost architecture layers motion`)},"motion-11":{figmaLabel:`Motion 11`,width:ve,height:H,background:`#00281e`,label:{color:`dark`,top:20.6},motion:W(`motion-11`,698,557,`Bifrost drop-in SDK motion`)},"motion-12":{figmaLabel:`Motion 12`,width:ve,height:H,background:`#00251a`,label:{color:`light`,top:20.6},motion:W(`motion-12`,698,557,`Bifrost binary wave motion`)},"motion-13":{figmaLabel:`Motion 13`,width:_e,height:U,background:`#00251a`,label:{color:`light`,top:20.2},motion:W(`motion-13`,1408,812,`Bifrost guardrails motion`)}},be=[[[`motion-01`],[`motion-02`]],[[`motion-03`]],[[`motion-04`],[`motion-05`]],[[`motion-06`],[`motion-07`]],[[`motion-08`],[`motion-09`]],[[`motion-10`],[`motion-11`,`motion-12`]],[[`motion-13`]]],G=[{id:`1`,node:`372:1121`,width:973,height:776,title:`The market floor: trending crypto markets`,background:`#0d0d0d`},{id:`2`,node:`373:57346`,width:919,height:733,title:`Questions about tomorrow: politics markets`,background:`#0d0d0d`},{id:`3`,node:`373:110468`,width:1320,height:530,title:`Sports, futures and finance markets`,background:`#161616`},{id:`5`,node:`372:1141`,width:656,height:524,title:`Funding in one step: transfer crypto`,background:`#0d0d0d`},{id:`6`,node:`373:63329`,width:656,height:524,title:`The weekly leaderboard`,background:`#0d0d0d`},{id:`8`,node:`373:41610`,width:814,height:540,title:`Invite and earn: the referral`,background:`#0d0d0d`},{id:`9`,node:`373:90435`,width:425,height:529.7,title:`Profit over time`,background:`#0d0d0d`},{id:`10`,node:`373:89476`,width:887.8,height:529.7,title:`One market, every outcome: the Super Bowl champion`,background:`#0d0d0d`},{id:`11`,node:`372:1160`,width:656.4,height:523.5,title:`Quiet by default: notifications`,background:`#0d0d0d`},{id:`12`,node:`372:1164`,width:656.4,height:523.5,title:`A trader's profile`,background:`#0d0d0d`},{id:`13`,node:`373:92949`,width:965,height:769.6,title:`Odds at a glance: a market's outcomes`,background:`#0d0d0d`}],K={title:`Almanac Market`,category:`Product Design`},q=[{id:`1`,node:`404:17967`,width:973,height:622,title:`Sizing the market: the pitch deck slide`,background:`#4139fa`},{id:`2`,node:`401:181102`,width:919,height:517,title:`Building with design partners: the pitch deck slide`,background:`#ffffff`},{id:`3`,node:`404:18540`,width:1320,height:530,title:`Three pages of the website`,background:`#dcdadb`},{id:`5`,node:`404:20333`,width:852,height:524,title:`One control layer, on the street: the billboard`,background:`#1d2a33`},{id:`6`,node:`404:20336`,width:456,height:524,title:`A poster in Avea blue`,background:`#4139fa`},{id:`8`,node:`404:21861`,width:814,height:540,title:`Where teams get in touch: the website footer`,background:`#dcdadb`},{id:`9`,node:`404:21263`,width:425,height:529.7,title:`A label for every robot`,background:`#f1f1f1`},{id:`10`,node:`404:21357`,width:887.8,height:529.7,title:`Teleoperation out of the box: the value section`,background:`#f1f1f1`},{id:`11`,node:`404:20367`,width:814,height:540,title:`The foundation of physical AI: the website hero`,background:`#dcdadb`}],xe={title:`Avea`,category:`Pitch Deck, Website, VR Design`},Se={beats:[{kind:`right`,tiles:[1],w:973,lw:235,line:`Made in 2026, while Beam
was turning into a real product.`},{kind:`left`,tiles:[2],w:919,lw:280,line:`It needed two things at once, the product itself and a website to explain it.`},{kind:`under`,tiles:[3],w:888,lw:310,line:`I designed the product, then built the front end myself, so the design and the code stayed one thing.`},{kind:`pair`,tiles:[5,6],w:656,lw:360,line:`By the end it was a product UI, a design system to hold it together, and a responsive website, all shipped.`}],rows:[[[8,120,814]],[[9,58,425],[10,495,888]],[[11,664,656]],[[12,120,656]],[[13,120,965]],[[14,499,821]]],captions:{1:`The workflow problem`,2:`Secrets that travel`,3:`The workspace demo`,5:`The footer key visual`,6:`Files on demand`,8:`App icons`,9:`Folders in the forge`,10:`File browser`,11:`Choosing a plan`,12:`Switching to Pro`,13:`The account menu`,14:`Upload in motion`},next:{slug:`selected-02`,title:`Bifrost`}},Ce={beats:[{kind:`right`,tiles:[`motion-02`],w:973,lw:260,line:`Made in 2025, for an open-source AI gateway that teams run in production.`},{kind:`left`,tiles:[`motion-05`],w:919,lw:290,line:`AI infrastructure is mostly invisible, so the website had to make it something you can see.`},{kind:`under`,tiles:[`motion-03`],w:1200,lw:330,line:`I designed the site, then built it in Framer myself, so the motion made it to the live site intact.`},{kind:`pair`,tiles:[`motion-09`,`motion-11`],w:656,lw:360,line:`By the end it was a full website design, responsive on every screen, and live in Framer.`}],rows:[[[`motion-01`,120,814]],[[`motion-06`,58,425],[`motion-07`,495,692]],[[`motion-08`,664,656]],[[`motion-10`,120,425],[`motion-12`,665,656]],[[`motion-04`,120,821]],[[`motion-13`,355,965]]],captions:{"motion-02":`Hero in motion`,"motion-05":`Features`,"motion-03":`The hero’s background`,"motion-09":`Feature cards`,"motion-11":`Drop-in SDK`,"motion-01":`The benchmark`,"motion-06":`A vertical banner`,"motion-07":`Built for enterprise`,"motion-08":`Governance`,"motion-10":`Architecture layers`,"motion-12":`Binary wave`,"motion-04":`Social carousel`,"motion-13":`Guardrails`},next:{slug:`selected-03`,title:`Almanac Market`}},we={beats:[{kind:`right`,tiles:[`1`],w:973,lw:235,line:`Made in 2026, as Almanac got ready for its first launch.`},{kind:`left`,tiles:[`2`],w:919,lw:280,line:`Prediction markets all look alike, so it needed its own face while still feeling familiar to traders.`},{kind:`under`,tiles:[`3`],w:1320,lw:310,line:`I designed the product, from the market floor to the leaderboard, so every screen felt like one place.`},{kind:`pair`,tiles:[`5`,`6`],w:656,lw:360,line:`By the end it was a product UI and a design system to hold it together, from markets to rewards.`}],rows:[[[`8`,120,814]],[[`9`,58,425],[`10`,495,888]],[[`11`,664,656]],[[`12`,120,656]],[[`13`,238,965]]],captions:{1:`The market floor`,2:`Questions about tomorrow`,3:`Sports, futures and finance`,5:`Funding in one step`,6:`The weekly leaderboard`,8:`Invite and earn`,9:`Profit over time`,10:`One market, every outcome`,11:`Quiet by default`,12:`A trader's profile`,13:`Odds at a glance`},next:{slug:`selected-04`,title:`Avea`}},Te={beats:[{kind:`right`,tiles:[`1`],w:973,lw:280,line:`Avea was getting ready to meet investors and its first customers.`},{kind:`left`,tiles:[`2`],w:919,lw:300,line:`Robot infrastructure is hard to picture, so every page had to make one complex idea feel simple.`},{kind:`under`,tiles:[`3`],w:1320,lw:340,line:`I designed the pitch deck, the website and the VR interface operators use to take over a robot.`},{kind:`pair`,tiles:[`5`,`6`],ws:[852,456],lw:360,line:`By the end it was a pitch deck, a website and a VR interface, all speaking one language.`}],rows:[[[`8`,120,814]],[[`9`,58,425],[`10`,495,888]],[[`11`,313,814]]],captions:{1:`Sizing the market`,2:`Building with design partners`,3:`Three pages of the website`,5:`One control layer, on the street`,6:`A poster in Avea blue`,8:`Where teams get in touch`,9:`A label for every robot`,10:`Teleoperation out of the box`,11:`The foundation of physical AI`},next:{slug:`selected-01`,title:`Beam`}},Ee={"selected-01":{id:`beam`,cover:[806,706],panel:`#fafafa`,...me,preview:{text:`Beam is a shared workspace that keeps files and context available
across laptops, cloud environments, CI, sandboxes, and AI agents.`,tags:[`Product UI`,`Design System`,`Website`,`Responsive Design`,`Implementation`]},story:Se},"selected-02":{id:`bifrost`,cover:[806,706],panel:`#00281e`,...ge,preview:{text:`Bifrost is an open-source enterprise AI gateway built to help teams run AI workloads with reliability, governance, and scale.`,tags:[`Website Design`,`Responsive Design`,`Framer Implementation`]},story:Ce},"selected-03":{id:`almanac`,cover:[836,627],panel:`#000000`,...K,description:[`Almanac is a prediction market where people trade on what happens next, in crypto, sports, finance and politics.`,`The sharpest traders climb a weekly leaderboard and earn rewards on top of their profits.`],preview:{text:`A prediction market where people trade on what happens next,
with a weekly leaderboard for the sharpest traders.`,tags:[`Product UI`,`Design System`,`Web App`]},story:we},"selected-04":{id:`avea`,cover:[836,627],panel:`#ffffff`,...xe,description:[`Avea builds the operations layer for robots out in the real world. When a robot gets stuck, a remote operator steps in and gets it moving again.`,`Every session is recorded as data, so robotics teams can train the next generation of their robots.`],preview:{text:`The operations layer for robots in the real world, told through a pitch deck, a website and the brand around them.`,tags:[`Pitch deck`,`Website`,`VR design`]},story:Te},"selected-05":{id:`talentpluto`,title:`TalentPluto`,category:`Website Design + Implementation`},"selected-06":{id:`lasting-learn`,title:`Lasting Learn`,category:`Web App Design`},"selected-07":{id:`eden-ai`,title:`Eden AI`,category:`Website Design + Implementation`},"selected-08":{id:`tika-security`,title:`Tika Security`,category:``}};function De([e,t],n,r,i){let a=Math.max(n/e,r/t);return{s:a,x:Math.round((Math.round(n*i)-e*a*i)/2),y:Math.round((Math.round(r*i)-t*a*i)/2)}}var Oe={"recent-01":{id:`compai`,title:`Compai`,category:`Product Design`},"recent-02":{id:`finova`,title:`Finova`,category:`Mobile App`},"recent-03":{id:`nutrisync`,title:`Nutrisync`,category:`Brand, Mobile App`},"recent-04":{id:`team-security`,title:`Team Security`,category:`Brand Identity`},"recent-05":{id:`agent-walkthrough`,title:`Agent Walkthrough`,category:`Product Design`},"recent-06":{id:`career-agent`,title:`Career Agent`,category:`Landing Page`},"recent-07":{id:`velocity`,title:`Velocity`,category:`Web App`}},J=Object.keys(Oe).length,ke=e=>Ee[e]||Oe[e]||null,Y=e=>!!(Ee[e]&&Ee[e].cover),Ae=Object.keys(Ee).filter(e=>Ee[e].cover),X=(e,t)=>`${e/t*100}%`;function Z(e){let t=``;for(let n=0;n<he.length/2;n++)t+=`<div class="beam-gallery-row${n===1?` beam-gallery-row--wide-left`:n===4?` beam-gallery-row--wide-right`:``}">${he.slice(n*2,n*2+2).map(t=>{let n=t.preview,r=n?`<div class="beam-visual-preview" style="left:${X(n.x,t.width)};top:${X(n.y,t.height)};width:${X(n.width,t.width)};height:${X(n.height,t.height)};background:${n.background}"></div>`:``;return`<figure class="beam-visual${t.dark?` beam-visual--dark`:``}" data-tile="${t.id}" style="--visual-ratio:${t.width} / ${t.height}">${r}${He(e,t.id)}</figure>`}).join(``)}</div>`;return`<section class="beam-gallery" aria-label="Beam project visuals">${t}</section>`}function je(e,t){let n=ye[t];return`<figure class="bifrost-motion" data-tile="${t}" style="--frame-width:${n.width};--frame-ratio:${n.width} / ${n.height};background:${n.background}">${He(e,t)}</figure>`}function Me(e){let t=t=>je(e,t);return`<section class="bifrost-gallery" aria-label="Bifrost motion gallery"><div class="bifrost-gallery-rows">${be.map(e=>`<div class="bifrost-gallery-row">${e.map(e=>`<div class="bifrost-gallery-column">${e.map(t).join(``)}</div>`).join(``)}</div>`).join(``)}</div></section>`}function Ne(e,t){return`<figure class="almanac-visual" data-tile="${t.id}" style="--r:${t.width} / ${t.height};background:${t.background}">${He(e,t.id)}</figure>`}function Pe(e,t){return`<figure class="avea-visual" data-tile="${t.id}" style="--r:${t.width} / ${t.height};background:${t.background}">${He(e,t.id)}</figure>`}function Fe(e,t){let n=t.preview,r=n?`<div class="beam-visual-preview" style="left:${X(n.x,t.width)};top:${X(n.y,t.height)};width:${X(n.width,t.width)};height:${X(n.height,t.height)};background:${n.background}"></div>`:``;return`<figure class="beam-visual${t.dark?` beam-visual--dark`:``}" data-tile="${t.id}" style="--visual-ratio:${t.width} / ${t.height}">${r}${He(e,t.id)}</figure>`}var Ie=e=>String(e).replace(/[&<>"]/g,e=>({"&":`&amp;`,"<":`&lt;`,">":`&gt;`,'"':`&quot;`})[e]);function Le(e){let t=Ee[e],n=t&&t.story;if(!n)return null;let r=n=>{if(t.id===`beam`){let t=he.find(e=>e.id===n);return t&&{r:t.width/t.height,fig:Fe(e,t)}}if(t.id===`bifrost`){let t=ye[n];return t&&{r:t.width/t.height,fig:je(e,n)}}if(t.id===`almanac`){let t=G.find(e=>e.id===n);return t&&{r:t.width/t.height,fig:Ne(e,t)}}if(t.id===`avea`){let t=q.find(e=>e.id===n);return t&&{r:t.width/t.height,fig:Pe(e,t)}}return null},i=(e,t,i)=>{let a=r(e);return a?`<div class="ps-item" style="--w:${t};--r:${a.r.toFixed(4)}${i==null?``:`;--ml:${i}`}">${a.fig}${n.captions[e]?`<p class="ps-cap">${Ie(n.captions[e])}</p>`:``}</div>`:``};return`<div class="ps-beats">${n.beats.map(e=>{let t=`<p class="ps-line" style="--lw:${e.lw}px">${Ie(e.line)}</p>`,n=e.tiles.map((t,n)=>i(t,e.ws?e.ws[n]:e.w)).join(``),r=e.kind===`right`?`${n}<div class="ps-col">${t}</div>`:e.kind===`left`?`<div class="ps-col">${t}</div>${n}`:e.kind===`under`?`${t}${n}`:`${t}<div class="ps-two">${n}</div>`;return`<div class="ps-beat ps-${e.kind}">${r}</div>`}).join(``)}</div><div class="ps-rows">${n.rows.map(e=>{let t=0;return`<div class="ps-row">${e.map(([e,n,r])=>{let a=n-t;return t=n+r,i(e,r,a)}).join(``)}</div>`}).join(``)}</div>`}function Q(e){let t=Ee[e];return t?t.id===`beam`?Z(e):t.id===`bifrost`?Me(e):null:null}var Re=null,ze=fetch(`/projects/tiles.json`).then(e=>e.ok?e.json():{}).then(e=>{Re=e||{}},()=>{Re={}}),Be=new Map;function Ve(e,t){let n=Re&&Re[e];if(!n||!n.keys.includes(String(t)))return null;let r=Math.round(window.innerWidth*.92);return`/projects/${e}/tiles-${n.widths.find(e=>e>=r)||n.widths[n.widths.length-1]}/${t}.webp`}function He(e,t){let n=Ve(e,t);return n?`<img class="pw-still" alt="" src="${n}" srcset="${n} 2x">`:``}var Ue=e=>Be.get(e)||null;function We(e,t){e&&Ee[t]&&ze.then(()=>{if(e.isConnected)for(let n of e.querySelectorAll(`figure[data-tile]`)){if(n.querySelector(`:scope > .pw-still`))continue;let e=Ve(t,n.dataset.tile);if(!e)continue;let r=document.createElement(`img`);r.className=`pw-still`,r.alt=``,r.src=e,r.srcset=`${e} 2x`;let i=n.querySelector(`:scope > .pw-host`);i?(r.style.visibility=`hidden`,n.insertBefore(r,i)):n.appendChild(r)}})}function Ge(e,{first:t=!1}={}){return Ee[e]?ze.then(()=>{let n=Re[e];if(!n)return;let r=t?n.keys.slice(0,2):n.keys;return Promise.all(r.map(t=>{let n=Ve(e,t);if(!n||Be.has(n))return null;let r=new Image;return Ke.add(r),r.src=n,r.decode().then(()=>{Be.set(n,r)},()=>{}).finally(()=>Ke.delete(r))}))}):Promise.resolve()}var Ke=new Set;window.addEventListener(`hero:handoff-leave`,()=>{for(let e of Ke)e.src=``;Ke.clear()});var qe=null,Je=()=>qe||=S(()=>import(`./island-ByAt2hiU.js`).then(e=>e.t),__vite__mapDeps([0,1,2,3,4]));function Ye(e){let t=Ee[e];return!t||!t.cover?Promise.resolve(null):(Ge(e),Je().then(e=>(e.prefetchTiles(t.id),e.loadParts(t.id).then(t=>({m:e,parts:t})))))}var Xe=`vec2 bh2(vec2 x){ x=vec2(dot(x,vec2(127.1,311.7)),dot(x,vec2(269.5,183.3))); return -1.+2.*fract(sin(x)*43758.5453123); }
float bh1(vec2 x){ return fract(sin(dot(x,vec2(12.9898,78.233)))*43758.5453); }
float bgn(vec2 x){ vec2 i=floor(x), f=fract(x); vec2 u=f*f*(3.-2.*f);
  return mix(mix(dot(bh2(i),f),dot(bh2(i+vec2(1,0)),f-vec2(1,0)),u.x), mix(dot(bh2(i+vec2(0,1)),f-vec2(0,1)),dot(bh2(i+vec2(1,1)),f-vec2(1,1)),u.x),u.y); }
float bfbm4(vec2 x){ float s=0., a=.5; for(int k=0;k<5;k++){ s+=a*bgn(x); x=x*2.03+vec2(1.7,9.2); a*=.5; } return s; }
float bridge(vec2 x){ return 1.-abs(bgn(x)*1.6); }
float bss(float a,float b,float x){ return smoothstep(a,b,x); }
`,Ze=2,Qe=1.4,$e=[236,235,233],et=`attribute vec2 a; varying vec2 vUv; void main() { vUv = a * 0.5 + 0.5; gl_Position = vec4(a, 0.0, 1.0); }`,tt=`precision highp float;
uniform sampler2D uText; uniform vec2 uSize; uniform float uP, uK; uniform vec3 uWall; varying vec2 vUv;
${Xe}
float rv01(float n) { n = clamp(0.5 + 0.8 * n, 0.0, 1.0); return 0.5 - sin(asin(1.0 - 2.0 * n) / 3.0); }
float inkUp(vec2 pt, float u, vec2 o) {
  float big = rv01(bgn(pt / 30.0 + o) + 0.3 * bgn(pt / 13.0 + o.yx));
  float rise = 0.35 + 0.2 * rv01(bgn(pt / 34.0 + o + 6.4));
  float s0 = 0.5 * big - 0.12;
  float aL = smoothstep(s0, s0 + rise, u);
  float fine = rv01(bgn(pt / 3.2 + o.yx + 2.7) + 0.4 * bgn(pt / 7.0 + o + 9.1));
  float aF = smoothstep(fine - 0.3, fine + 0.3, 1.6 * u + 0.15);
  return aL * aF * smoothstep(0.0, 0.06, u);       // (exactly nothing at u 0: the cover untouched at rest)
}
void main() {
  vec2 pt = vec2(vUv.x, 1.0 - vUv.y) * uSize;
  float uc = clamp(uP / 0.55, 0.0, 1.0), ut = clamp((uP - 0.2) / 0.8, 0.0, 1.0);
  float aw = inkUp(pt / uK, uc, vec2(11.3, 4.1));  // the wall over the cover, in blotches
  vec4 t = texture2D(uText, vUv) * inkUp(pt, ut, vec2(3.1, 7.7));
  gl_FragColor = t + vec4(uWall, 1.0) * aw * (1.0 - t.a);
}`,nt={rest:{b:[[`#fbfaf8`,0],[`#e3e1dc`,.45],[`#ada9a1`,1]],f:[[`#f5f4f1`,0],[`#ecebe8`,.55],[`#dedcd7`,1]],k:1,tc:`#34312c`,ty:.4,sh:[[0,-4,5,`rgba(0,0,0,0.05)`],[-.75,-1.5,1.6,`rgba(0,0,0,0.13)`],[.5,1,.6,`rgba(255,255,255,0.95)`]]},hover:{b:[[`#efeeeb`,0],[`#dddbd6`,.45],[`#bdbab3`,1]],f:[[`#ebeae7`,0],[`#e4e3df`,.55],[`#d8d6d1`,1]],k:.6,tc:`#2b2925`,ty:.4,sh:[[-.75,-1.25,1.4,`rgba(0,0,0,0.11)`],[.5,1,.6,`rgba(255,255,255,0.6)`]]},pressed:{b:[[`#a9a59d`,0],[`#d2d0ca`,.5],[`#f7f6f3`,1]],f:[[`#d4d2cd`,0],[`#dddbd7`,.4],[`#e5e4e0`,1]],k:.4,tc:`#837e78`,ty:1,sh:[[-.5,-1,.5,`rgba(255,255,255,0.5)`],[.75,2,2.5,`rgba(0,0,0,0.26)`]]}},rt=[[.5,1,1,.625,`255,255,255`,.2],[.2,.3667,.625,.3333,`143,138,128`,.1],[.7444,.625,.5556,.3125,`255,255,255`,.35]],it=39,at=21,ot=18,st=1.5,ct=172.45,lt=172.77,ut=null;function dt(){if(ut)return ut;let e=document.createElement(`canvas`);e.width=e.height=96;let t=e.getContext(`2d`),n=t.createImageData(96,96);for(let e=0;e<n.data.length;e+=4){let t=Math.random();n.data[e]=51,n.data[e+1]=48,n.data[e+2]=43,n.data[e+3]=Math.round(t*t*255*.5)}return t.putImageData(n,0,0),ut=e}var ft=(e,t,n,r,i,a,o)=>{let s=t*Math.PI/180,c=Math.sin(s),l=-Math.cos(s),u=Math.abs(i*c)+Math.abs(a*l),d=n+i/2,f=r+a/2,p=e.createLinearGradient(d-c*u/2,f-l*u/2,d+c*u/2,f+l*u/2);for(let[e,t]of o)p.addColorStop(t,e);return p};function $(e,t,n,r,i,a,o){let s=nt[a]||nt.rest,c=it;e.save(),e.fillStyle=ft(e,ct,t,n,r,c,s.b),e.beginPath(),e.roundRect(t,n,r,c,at),e.fill();let l=t+st,u=n+st,d=r-2*st,f=c-2*st;e.beginPath(),e.roundRect(l,u,d,f,ot),e.clip(),e.fillStyle=ft(e,lt,l,u,d,f,s.f),e.fillRect(l,u,d,f);for(let[t,n,r,i,a,o]of rt){e.save(),e.translate(l+t*d,u+n*f),e.scale(r*d,i*f);let c=e.createRadialGradient(0,0,0,0,0,1);c.addColorStop(0,`rgba(${a},${o*s.k})`),c.addColorStop(1,`rgba(${a},0)`),e.fillStyle=c,e.fillRect(-2,-2,4,4),e.restore()}e.save(),e.globalAlpha=.1,e.fillStyle=e.createPattern(dt(),`repeat`),e.fillRect(l,u,d,f),e.restore(),e.font=`400 12px "GFS Neohellenic", "Iowan Old Style", Georgia, serif`,`letterSpacing`in e&&(e.letterSpacing=`-0.24px`);let p=i.toUpperCase(),m=e.measureText(p).width,h=e.measureText(`HG`),g=h.fontBoundingBoxAscent||9.6,_=h.fontBoundingBoxDescent||2.4;e.save(),e.shadowColor=`rgba(255,255,255,0.85)`,e.shadowBlur=0,e.shadowOffsetX=.4*o,e.shadowOffsetY=s.ty*o,e.fillStyle=s.tc,e.fillText(p,t+(r-m)/2,u+6+(24-g-_)/2+g),e.restore();for(let[t,n,r,i]of s.sh)e.save(),e.shadowColor=i,e.shadowBlur=r*o,e.shadowOffsetX=t*o,e.shadowOffsetY=n*o,e.fillStyle=`#000`,e.beginPath(),e.rect(l-20,u-20,d+40,76),e.roundRect(l,u,d,f,ot),e.fill(`evenodd`),e.restore();e.restore()}var pt=(e,t)=>{e.save(),e.font=`400 12px "GFS Neohellenic", "Iowan Old Style", Georgia, serif`,`letterSpacing`in e&&(e.letterSpacing=`-0.24px`);let n=Math.round(e.measureText(t.toUpperCase()).width+28+2*st);return e.restore(),n};function mt({box:e,cover:t,paras:n,visit:r,reducedMotion:i=!1}){let a=document.createElement(`canvas`);a.className=`ps-gl`,a.setAttribute(`aria-hidden`,`true`);let o=a.getContext(`webgl`,{alpha:!0,premultipliedAlpha:!0,antialias:!1});if(!o)return{to(){},resize(){},destroy(){},p:0};e.appendChild(a);let s=(e,t)=>{let n=o.createShader(e);return o.shaderSource(n,t),o.compileShader(n),o.getShaderParameter(n,o.COMPILE_STATUS)||console.warn(o.getShaderInfoLog(n)),n},c=o.createProgram();o.attachShader(c,s(o.VERTEX_SHADER,et)),o.attachShader(c,s(o.FRAGMENT_SHADER,tt)),o.linkProgram(c),o.useProgram(c);let l=o.createBuffer();o.bindBuffer(o.ARRAY_BUFFER,l),o.bufferData(o.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),o.STATIC_DRAW);let u=o.getAttribLocation(c,`a`);o.enableVertexAttribArray(u),o.vertexAttribPointer(u,2,o.FLOAT,!1,0,0);let d=e=>o.getUniformLocation(c,e),f=d(`uP`),p=d(`uSize`),m=d(`uK`);o.uniform3f(d(`uWall`),$e[0]/255,$e[1]/255,$e[2]/255),o.uniform1i(d(`uText`),0),o.uniform1f(m,2.5);let h=o.createTexture();o.bindTexture(o.TEXTURE_2D,h);for(let[e,t]of[[o.TEXTURE_MIN_FILTER,o.LINEAR],[o.TEXTURE_MAG_FILTER,o.LINEAR],[o.TEXTURE_WRAP_S,o.CLAMP_TO_EDGE],[o.TEXTURE_WRAP_T,o.CLAMP_TO_EDGE]])o.texParameteri(o.TEXTURE_2D,e,t);o.pixelStorei(o.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!0),o.pixelStorei(o.UNPACK_FLIP_Y_WEBGL,!0);let g=0,_=0,v=0,y=0,b=0,x=0,S=0,C=!1,w=`rest`,T=!1,E=e=>{C||e===w||(w=e,D(),O())};if(r){r.addEventListener(`pointerenter`,e=>{T=e.pointerType===`mouse`,E(T?`hover`:`rest`)}),r.addEventListener(`pointerleave`,()=>{T=!1,E(`rest`)}),r.addEventListener(`pointerdown`,()=>E(`pressed`));for(let e of[`pointerup`,`pointercancel`])r.addEventListener(e,()=>E(T?`hover`:`rest`))}function D(){let e=Math.min(window.devicePixelRatio||1,2),t=document.createElement(`canvas`);t.width=a.width,t.height=a.height;let i=t.getContext(`2d`);i.setTransform(e,0,0,e,0,0);let s=g<600,c=s?13:20,l=s?17:24,u=s?10:16,d=s?20:60,f=Math.min(480,g-48);i.font=`400 ${c}px "GFS Neohellenic", "Iowan Old Style", Georgia, serif`,`letterSpacing`in i&&(i.letterSpacing=(s?.6:1.3)+`px`);let p=n.map(e=>{let t=[],n=``;for(let r of e.toUpperCase().split(/\s+/)){let e=n?n+` `+r:r;n&&i.measureText(e).width>f?(t.push(n),n=r):n=e}return n&&t.push(n),t}),m=i.measureText(`HG`),v=m.fontBoundingBoxAscent||c*.8,y=m.fontBoundingBoxDescent||c*.2,b=p.reduce((e,t)=>e+t.length*l,0)+u*Math.max(0,p.length-1),x=it,S=Math.round((_-b-(r?d+x:0))/2);if(i.fillStyle=`rgb(29, 27, 24)`,p.forEach((e,t)=>{for(let t of e){let e=i.measureText(t).width;i.fillText(t,(g-e)/2,S+(l-v-y)/2+v),S+=l}t<p.length-1&&(S+=u)}),r){S+=d;let t=pt(i,`Visit site`),n=Math.round((g-t)/2);$(i,n,S,t,`Visit site`,w,e),Object.assign(r.style,{left:n+`px`,top:S+`px`,width:t+`px`,height:`39px`})}o.bindTexture(o.TEXTURE_2D,h),o.texImage2D(o.TEXTURE_2D,0,o.RGBA,o.RGBA,o.UNSIGNED_BYTE,t)}function ee(){C||(o.viewport(0,0,a.width,a.height),o.useProgram(c),o.uniform1f(f,v),o.uniform2f(p,g,_),o.activeTexture(o.TEXTURE0),o.bindTexture(o.TEXTURE_2D,h),o.clearColor(0,0,0,0),o.clear(o.COLOR_BUFFER_BIT),o.drawArrays(o.TRIANGLE_STRIP,0,4))}function O(){a.style.visibility=v>0?``:`hidden`,t&&(t.style.visibility=v>=1?`hidden`:``),r&&r.classList.toggle(`on`,v>.6),v>0&&ee()}function k(){if(C)return;let t=Math.min(window.devicePixelRatio||1,2);g=e.clientWidth,_=e.clientHeight,a.width=Math.max(1,Math.round(g*t)),a.height=Math.max(1,Math.round(_*t)),D(),O()}function te(e){if(b=0,C)return;let t=x?Math.min(1/30,(e-x)/1e3):1/60;x=e,v=y>v?Math.min(y,v+t*(S||1/Ze)):Math.max(y,v-t*(S||1/Qe)),O(),v===y?x=0:b=requestAnimationFrame(te)}function ne(e){C||(e=Math.min(1,Math.max(0,e)),b&&(cancelAnimationFrame(b),b=0,x=0),y=e,e!==v&&(v=e,O()))}function re(e,t=0){C||(S=t>0?1/t:0,e!==y&&(y=e,i?(v=e,O()):b||=(x=0,requestAnimationFrame(te))))}return k(),document.fonts&&document.fonts.load&&Promise.all([document.fonts.load(`400 20px "GFS Neohellenic"`),document.fonts.load(`400 14px "Geist"`)]).then(()=>{C||(D(),O())},()=>{}),{set:ne,to:re,resize:k,destroy(){C=!0,b&&cancelAnimationFrame(b),b=0,t&&(t.style.visibility=``);let e=o.getExtension(`WEBGL_lose_context`);e&&e.loseContext(),a.remove()},get p(){return v}}}var ht=k,gt={sigma:.9*ht,gain:.15,fullAt:150*ht,splatK:1,vorticity:0,tauV:.16,floorV:30,pressureIters:4,pressureKeep:.8,tauD:.13,floorD:6,maxD:.45*ht,blur:.007,maxBlur:1*ht,smearTail:2,smearFast:.12,smearTau:.75,smearFloor:.45,smearAdvect:0,inkLoss:.12,margin:4*ht,cell:3.5,velTau:.03,stopAfter:.06,maxPts:16,dEps:.02,vEps:.05,checkAfter:.6,offAfter:0},_t=`
  uniform vec4 box;                      // the field on the wall: x, y (CSS px from the top left), w, h
  varying vec2 vUv;
  vec2 posOf(vec2 uv) { return box.xy + vec2(uv.x, 1.0 - uv.y) * box.zw; }     // CSS px, y down
  vec2 uvOf(vec2 q) { vec2 f = (q - box.xy) / box.zw; return vec2(f.x, 1.0 - f.y); }
`,vt=_t+`           // advect the water, dissipate, stir
  uniform sampler2D vel;
  uniform vec2 pts[MAXP];
  uniform int count;
  uniform vec2 target;
  uniform float dt, decay, floorStep, sigma, splatOn, splatK;
  void main() {
    vec2 q = posOf(vUv);
    vec2 v = texture2D(vel, vUv).xy;
    vec2 a = texture2D(vel, uvOf(q - v * dt)).xy * decay;
    float l = length(a);
    a *= max(l - floorStep, 0.0) / max(l, 1e-6);
    if (splatOn > 0.0) {
      float dist = 1e9;
      if (count == 1) dist = length(q - pts[0]);
      for (int i = 0; i != MAXP - 1; i++) {
        if (i + 1 >= count) break;
        vec2 p = pts[i], ab = pts[i + 1] - p;
        float h = clamp(dot(q - p, ab) / max(dot(ab, ab), 1e-6), 0.0, 1.0);
        dist = min(dist, length(q - p - ab * h));
      }
      a = mix(a, target, splatK * exp(-0.5 * dist * dist / (sigma * sigma)));
    }
    gl_FragColor = vec4(a, 0.0, 1.0);
  }
`,yt=_t+`
  uniform sampler2D vel;
  uniform float h;
  vec2 V(vec2 q) { return texture2D(vel, uvOf(q)).xy; }
  void main() {
    vec2 q = posOf(vUv);
    float w = (V(q + vec2(h, 0.0)).y - V(q - vec2(h, 0.0)).y - V(q + vec2(0.0, h)).x + V(q - vec2(0.0, h)).x) / (2.0 * h);
    gl_FragColor = vec4(w, 0.0, 0.0, 1.0);
  }
`,bt=_t+`
  uniform sampler2D vel, curl;
  uniform float h, dt, strength;
  float W(vec2 q) { return texture2D(curl, uvOf(q)).x; }
  void main() {
    vec2 q = posOf(vUv);
    vec2 g = vec2(abs(W(q + vec2(h, 0.0))) - abs(W(q - vec2(h, 0.0))), abs(W(q + vec2(0.0, h))) - abs(W(q - vec2(0.0, h)))) / (2.0 * h);
    vec2 n = g / (length(g) + 1e-5);
    float w = W(q);
    vec2 v = texture2D(vel, vUv).xy + strength * h * vec2(n.y * w, -n.x * w) * dt;
    gl_FragColor = vec4(v, 0.0, 1.0);
  }
`,xt=_t+`
  uniform sampler2D vel;
  uniform float h;
  vec2 V(vec2 q) { return texture2D(vel, uvOf(q)).xy; }
  void main() {
    vec2 q = posOf(vUv);
    float d = (V(q + vec2(h, 0.0)).x - V(q - vec2(h, 0.0)).x + V(q + vec2(0.0, h)).y - V(q - vec2(0.0, h)).y) / (2.0 * h);
    gl_FragColor = vec4(d, 0.0, 0.0, 1.0);
  }
`,St=`                       // the last pressure as the first guess
  uniform sampler2D src;
  uniform float k;
  varying vec2 vUv;
  void main() { gl_FragColor = vec4(texture2D(src, vUv).x * k, 0.0, 0.0, 1.0); }
`,Ct=_t+`
  uniform sampler2D pres, divg;
  uniform float h;
  float P(vec2 q) { return texture2D(pres, uvOf(q)).x; }
  void main() {
    vec2 q = posOf(vUv);
    float p = (P(q + vec2(h, 0.0)) + P(q - vec2(h, 0.0)) + P(q + vec2(0.0, h)) + P(q - vec2(0.0, h)) - texture2D(divg, vUv).x * h * h) * 0.25;
    gl_FragColor = vec4(p, 0.0, 0.0, 1.0);
  }
`,wt=_t+`
  uniform sampler2D vel, pres;
  uniform float h;
  float P(vec2 q) { return texture2D(pres, uvOf(q)).x; }
  void main() {
    vec2 q = posOf(vUv);
    vec2 g = vec2(P(q + vec2(h, 0.0)) - P(q - vec2(h, 0.0)), P(q + vec2(0.0, h)) - P(q - vec2(0.0, h))) / (2.0 * h);
    gl_FragColor = vec4(texture2D(vel, vUv).xy - g, 0.0, 1.0);
  }
`,Tt=_t+`           // carry the warp with the water, add v dt, relax it; pack the blur vector
  uniform sampler2D disp, vel;
  uniform float dt, relax, floorStep, maxD, blurK, maxBlur, decayS, decayF, tailS, floorS, advS;
  void main() {
    vec2 q = posOf(vUv);
    vec2 v = texture2D(vel, vUv).xy;
    vec2 d = texture2D(disp, uvOf(q - v * dt)).xy * relax + v * dt;
    float l = length(d);
    d *= min(max(l - floorStep, 0.0), maxD) / max(l, 1e-6);
    vec2 b = v * blurK;
    float lb = length(b);
    if (lb > maxBlur) b *= maxBlur / lb;
    vec2 s = texture2D(disp, uvOf(q - v * dt * advS)).zw;             // the smear memory: fades on its own,
    float ls = length(s);                                              // fast above the tail, slowly below it
    float ln = ls > tailS ? tailS + (ls - tailS) * decayF : ls * decayS;
    s *= max(ln - floorS, 0.0) / max(ls, 1e-6);
    if (length(b) > length(s)) s = b;                                  // and the stirring water lays down more
    gl_FragColor = vec4(d, s);
  }
`,Et=`                       // the largest warp, blur and water speed in each block (for switching off)
  uniform sampler2D disp, vel;
  uniform vec2 size, blocks;
  varying vec2 vUv;
  void main() {
    vec2 cell = floor(vUv * blocks), n = ceil(size / blocks);
    float md = 0.0, mv = 0.0;
    for (int j = 0; j < 40; j++) { if (float(j) >= n.y) break;
      for (int i = 0; i < 40; i++) { if (float(i) >= n.x) break;
        vec2 px = cell * n + vec2(float(i), float(j)) + 0.5;
        if (px.x > size.x || px.y > size.y) continue;
        vec4 m = texture2D(disp, px / size);
        md = max(md, max(length(m.xy), length(m.zw)));
        mv = max(mv, length(texture2D(vel, px / size).xy));
      } }
    gl_FragColor = vec4(md, mv, 0.0, 1.0);
  }
`;function Dt({renderer:e,VERT:r,clock:i,enabled:a=!0,tune:c=null}){let l=c?{...gt,...c}:gt,u={curTex:{value:null},curBox:{value:new x(0,0,1,1)},curOn:{value:0},curInk:{value:l.inkLoss/l.maxBlur}},d={uniforms:u,alive:!1,dirty:!1,stats:{splats:0,steps:0,checks:0},peak:0,tune:l};if(!a)return d.update=()=>{d.dirty=!1},d.field=()=>null,d;let p=(e,r,i=!0)=>new b(e,r,{type:A,format:n,minFilter:i?t:h,magFilter:i?t:h,wrapS:_,wrapT:_,depthBuffer:!1,generateMipmaps:!1}),g={velA:p(4,4),velB:p(4,4),curl:p(4,4),div:p(4,4),pA:p(4,4),pB:p(4,4),dA:p(4,4),dB:p(4,4)},v=p(16,16,!1),S=new Uint16Array(1024),C=new x(0,0,1,1),w=Array.from({length:l.maxPts},()=>new se),T=(e,t,n)=>new s({vertexShader:r,fragmentShader:e,uniforms:{box:{value:C},...t},defines:n}),E={vel:T(vt,{vel:{value:null},pts:{value:w},count:{value:0},target:{value:new se},dt:{value:0},decay:{value:1},floorStep:{value:0},sigma:{value:l.sigma},splatOn:{value:0},splatK:{value:l.splatK}},{MAXP:l.maxPts}),curl:T(yt,{vel:{value:null},h:{value:l.cell}}),vort:T(bt,{vel:{value:null},curl:{value:null},h:{value:l.cell},dt:{value:0},strength:{value:l.vorticity}}),div:T(xt,{vel:{value:null},h:{value:l.cell}}),scale:T(St,{src:{value:null},k:{value:l.pressureKeep}}),jacobi:T(Ct,{pres:{value:null},divg:{value:null},h:{value:l.cell}}),grad:T(wt,{vel:{value:null},pres:{value:null},h:{value:l.cell}}),disp:T(Tt,{disp:{value:null},vel:{value:null},dt:{value:0},relax:{value:1},floorStep:{value:0},maxD:{value:l.maxD},blurK:{value:0},maxBlur:{value:l.maxBlur},decayS:{value:1},decayF:{value:1},tailS:{value:3},floorS:{value:0},advS:{value:0}}),reduce:T(Et,{disp:{value:null},vel:{value:null},size:{value:new se},blocks:{value:new se(16,16)}})},D=new o(-1,1,1,-1,0,1),ee=new m(new f(2,2)),O=new y;O.add(ee);function k(t,n){ee.material=t,e.setRenderTarget(n),e.render(O,D)}let te=(e,t)=>{let n=g[e];g[e]=g[t],g[t]=n},ne=[],re=!0;function ie(e){if(e.pointerType&&e.pointerType!==`mouse`)return;let t=e.getCoalescedEvents?e.getCoalescedEvents():null;if(re)ne.length=0,ne.push({x:e.clientX,y:e.clientY,start:!0}),re=!1;else{if(t&&t.length)for(let e of t)ne.push({x:e.clientX,y:e.clientY});else ne.push({x:e.clientX,y:e.clientY});ne.length>256&&ne.splice(0,ne.length-256)}}window.addEventListener(`pointermove`,ie,{passive:!0}),window.addEventListener(`pointerout`,e=>{e.relatedTarget||(re=!0)},{passive:!0}),window.addEventListener(`blur`,()=>{re=!0});let j=null,M=0,ae=-1e9,oe=0,N={x:0,y:0},ce=``,P=4,F=4;function le(){for(let t of[`velA`,`velB`,`pA`,`pB`,`dA`,`dB`])e.setRenderTarget(g[t]),e.setClearColor(0,0),e.clear(!0,!1,!1)}return d.update=function(t,{allowed:n,textBox:r,pr:a=1,k:o=1,vw:s,vh:c}){d.dirty=!1;let f=i(),p=e=>({x:s/2+(e.x-s/2)/o,y:c/2+(e.y-c/2)/o}),m=Math.round(l.margin*a)/a,h=r.w+2*m,_=r.h+2*m,y=[r.x,r.y,h,_,a].join(`,`);if(y!==ce){ce=y,C.set(r.x-m,r.y-m,h,_),P=Math.ceil(h/l.cell),F=Math.ceil(_/l.cell);for(let e of[`velA`,`velB`,`curl`,`div`,`pA`,`pB`,`dA`,`dB`])g[e].setSize(P,F);E.reduce.uniforms.size.value.set(P,F),u.curBox.value.copy(C),d.alive&&(d.alive=!1,u.curOn.value=0,d.dirty=!0)}let b=ne.splice(0,ne.length),x=null;if(b.length){if(b[0].start||!j){let e=p(b.shift());j={x:e.x,y:e.y},M=f,N.x=N.y=0}if(b.length){x=[j,...b.map(p)];let e=x[x.length-1],t=Math.max(f-M,.001),n=1-Math.exp(-Math.min(t,.1)/l.velTau),r=t>.25?0:(e.x-j.x)/t,i=t>.25?0:(e.y-j.y)/t;N.x+=(r-N.x)*n,N.y+=(i-N.y)*n,j={x:e.x,y:e.y},M=f}}else if(f-M>l.stopAfter){let e=1-Math.exp(-t/l.velTau);N.x-=N.x*e,N.y-=N.y*e}let T=Math.min(Math.hypot(N.x,N.y)/l.fullAt,1),D=N.x*l.gain*T,ee=N.y*l.gain*T,O=Math.hypot(D,ee),re=3*l.sigma,ie=x&&x.some(e=>e.x>C.x-re&&e.y>C.y-re&&e.x<C.x+C.z+re&&e.y<C.y+C.w+re),A=!!(n&&ie&&O>l.vEps);if(!d.alive&&!A)return;let se=e.getRenderTarget();if(d.alive||(le(),d.alive=!0,oe=0),A){ae=f;let e=x.length>l.maxPts?x.filter((e,t)=>t%Math.ceil(x.length/l.maxPts)===0||t===x.length-1).slice(-l.maxPts):x;e.forEach((e,t)=>w[t].set(e.x,e.y)),E.vel.uniforms.count.value=e.length,E.vel.uniforms.target.value.set(D,ee),d.stats.splats++}let I=Math.max(C.z/P,C.w/F),ue=E.vel.uniforms;ue.vel.value=g.velA.texture,ue.dt.value=t,ue.decay.value=Math.exp(-t/l.tauV),ue.floorStep.value=l.floorV*t,ue.sigma.value=l.sigma,ue.splatK.value=l.splatK,ue.splatOn.value=+!!A,k(E.vel,g.velB),te(`velA`,`velB`),E.curl.uniforms.vel.value=g.velA.texture,E.curl.uniforms.h.value=I,k(E.curl,g.curl);let de=E.vort.uniforms;de.vel.value=g.velA.texture,de.curl.value=g.curl.texture,de.h.value=I,de.dt.value=t,de.strength.value=l.vorticity,k(E.vort,g.velB),te(`velA`,`velB`),E.div.uniforms.vel.value=g.velA.texture,E.div.uniforms.h.value=I,k(E.div,g.div),E.scale.uniforms.src.value=g.pA.texture,E.scale.uniforms.k.value=l.pressureKeep,k(E.scale,g.pB),te(`pA`,`pB`),E.jacobi.uniforms.divg.value=g.div.texture,E.jacobi.uniforms.h.value=I;for(let e=0;e<l.pressureIters;e++)E.jacobi.uniforms.pres.value=g.pA.texture,k(E.jacobi,g.pB),te(`pA`,`pB`);E.grad.uniforms.vel.value=g.velA.texture,E.grad.uniforms.pres.value=g.pA.texture,E.grad.uniforms.h.value=I,k(E.grad,g.velB),te(`velA`,`velB`);let L=E.disp.uniforms;L.disp.value=g.dA.texture,L.vel.value=g.velA.texture,L.dt.value=t,L.relax.value=Math.exp(-t/l.tauD),L.floorStep.value=l.floorD*t,L.maxD.value=l.maxD,L.blurK.value=l.blur/l.gain,L.maxBlur.value=l.maxBlur,L.decayS.value=Math.exp(-t/l.smearTau),L.decayF.value=Math.exp(-t/l.smearFast),L.tailS.value=l.smearTail,L.floorS.value=l.smearFloor*t,L.advS.value=l.smearAdvect,u.curInk.value=l.inkLoss/l.maxBlur,k(E.disp,g.dB),te(`dA`,`dB`),d.stats.steps++;let R=!1;if(l.offAfter)R=!A&&f-ae>l.offAfter;else if(!A&&f-ae>l.checkAfter&&++oe>=6){oe=0;let t=E.reduce.uniforms;t.disp.value=g.dA.texture,t.vel.value=g.velA.texture,k(E.reduce,v),e.readRenderTargetPixels(v,0,0,16,16,S);let n=0,r=0;for(let e=0;e<256;e++)n=Math.max(n,Ot(S[e*4])),r=Math.max(r,Ot(S[e*4+1]));d.peak=n,d.stats.checks++,R=n<l.dEps&&r<l.vEps}e.setRenderTarget(se),R?(d.alive=!1,u.curOn.value=0,d.dirty=!0):(u.curTex.value=g.dA.texture,u.curOn.value=1,d.dirty=!0)},d.field=()=>g.velA,d.disp=()=>g.dA,d}function Ot(e){let t=e&32768?-1:1,n=e>>10&31,r=e&1023;return t*(n===0?r/1024*2**-14:n===31?1/0:(1+r/1024)*2**(n-15))}var kt={scale:3,push:3},At=({scale:e,push:t})=>({sigma:gt.sigma*e,maxD:gt.maxD*e,maxBlur:gt.maxBlur*e,margin:gt.margin*e,gain:gt.gain*t}),jt=1.6,Mt=.28,Nt=jt,Pt=1.2,Ft=32*Math.PI/180,It=44*Math.PI/180,Lt=.3,Rt=3.5,zt=3,Bt=new URLSearchParams(location.search).has(`trace`)?window.__openTrace=[]:null,Vt=`
uniform vec4 uRect;                // the card's box: left, top, width, height (CSS px, from the window's top left)
uniform float uVW, uVH, uY0, uR, uG, uBendK;
uniform float uZoom, uBow, uRr;     // (fahmi's reel: the whole reel drawn smaller while it scrolls; the ends' cards wider about their own middle, by the curve at rest: uRr)
uniform sampler2D curTex;          // the cursor's water (as in FRAG): here the card itself moves with it (fahmi: the card is the water)
uniform vec4 curBox;
uniform float curOn, curShift, uCur, uWob;   // uWob: px of the card's own move per px of the water's, capped at uWobMax
uniform float uWobMax;
uniform vec2 uJelly;               // the open's image only: its edges bowed out (+) or in (-), px: sides, top and bottom
uniform float uPad;                // the room's cards: the quad reaches this far (CSS px) past the card, for its smoke
varying vec2 vUv;
varying vec2 vWin;                 // the window position where this point is drawn (CSS px, from the top left): the water's
vec3 bend(vec2 p) {                // flat in the middle (V.y0 each side); beyond it, onto a cylinder seen from inside (coming toward)
  float yc = p.y - 0.5 * uVH, ay = abs(yc), Y = yc, Z = 0.0;
  if (ay > uY0) {
    float L = ay - uY0, th = L / uR, T = 1.75;
    if (th <= T) { Y = sign(yc) * (uY0 + uR * sin(th)); Z = uR * (1.0 - cos(th)); }
    else {                         // (past a quarter turn, off the window's edge: on along its tangent, not round again)
      float l = min(L - T * uR, 0.5 * uVH);
      Y = sign(yc) * (uY0 + uR * sin(T) + l * cos(T)); Z = uR * (1.0 - cos(T)) + l * sin(T);
    }
  }
  float zr = 0.0;                  // (the bow: by where the point sits on the curve at rest, not with the scroll's pulse)
  if (ay > uY0) zr = 1.0 - cos(min((ay - uY0) / max(uRr, 1.0), 1.75));
  float sx = 1.0 - 0.02 * uG, cx = (uRect.x + 0.5 * uRect.z - 0.5 * uVW) * sx;
  vec3 b = vec3(cx + ((p.x - 0.5 * uVW) * sx - cx) * (1.0 + uBow * zr), -Y * (1.0 + 0.06 * uG), Z);   // gooey: stretched along, squashed across; the ends' cards wider about their own middle
  vec3 o = mix(vec3(p.x - 0.5 * uVW, -yc, 0.0), b, uBendK);
  o.xy *= uZoom;                   // (about the window's middle)
  return o;
}
void main() {
  vUv = uv;
  // jelly: each edge pushed along its normal by a parabola across it (none at the corners, so they lag), the picture
  // following the mesh
  vec2 u = uv * 2.0 - 1.0;
  vec2 j = vec2(uJelly.x * (1.0 - u.y * u.y) * u.x, -uJelly.y * (1.0 - u.x * u.x) * u.y);
  vec4 rc = uRect + vec4(-uPad, -uPad, 2.0 * uPad, 2.0 * uPad);
  if (uPad > 0.0) vUv = (uv * rc.zw - uPad) / uRect.zw;            // (the card's own uv: outside 0-1 in the margin)
  vec2 P = vec2(rc.x + uv.x * rc.z, rc.y + (1.0 - uv.y) * rc.w) + j;
  if (uWob > 0.0 && curOn > 0.0 && uCur > 0.5) {   // the water moves the card's own mesh, its edges too (the picture's smear stays in FRAG)
    vec2 f = (P + vec2(0.0, curShift) - curBox.xy) / curBox.zw, fc = clamp(f, 0.0, 1.0);
    vec2 ef = 40.0 / curBox.zw;    // (fading out over the field's last 40 px only: the cards' left and right edges alike)
    vec2 e2 = smoothstep(vec2(0.0), ef, fc) * smoothstep(vec2(0.0), ef, 1.0 - fc);
    // the field low-passed (9 taps over 48 px): the outline bends in long smooth waves, no corners or notches
    vec2 rr = 48.0 / curBox.zw, q = vec2(fc.x, 1.0 - fc.y), acc = texture2D(curTex, q).xy * 2.0;
    for (int i = 0; i < 8; i++) {
      float a = 1.5707963 * float(i) + (i < 4 ? 0.0 : 0.7853982);   // (two rings of four: 48 px and 24 px, turned 45 degrees)
      acc += texture2D(curTex, clamp(q + rr * (i < 4 ? 1.0 : 0.5) * vec2(cos(a), sin(a)), 0.0, 1.0)).xy;
    }
    vec2 d = acc / 10.0 * uWob * e2.x * e2.y;
    float l = length(d);           // soft cap (fahmi: no clipped swell): cap * tanh(l / cap)
    if (l > 1e-4) { float t = exp(-2.0 * l / uWobMax); d *= uWobMax * (1.0 - t) / (1.0 + t) / l; }
    P += d;
  }
  gl_Position = projectionMatrix * viewMatrix * vec4(bend(P), 1.0);
  vec2 ndc = gl_Position.xy / gl_Position.w;
  vWin = vec2((0.5 + 0.5 * ndc.x) * uVW, (0.5 - 0.5 * ndc.y) * uVH);
}`,Ht=`
uniform sampler2D uImg;
uniform float uHas, uSink, uSeed, uSmoke, uTime, uCloud;   // uCloud: the smoke's strength (a card's title: lighter)
uniform float uFeat, uDisp;        // the smoke's lobe size and how far it carries at the end (CSS px): a card's, or a letter's
uniform vec2 uSize;                // the card's size (CSS px)
uniform vec4 uCrop;                // the part of the image shown: offset, scale (the open's image: the page's 4 : 3 cropped to its box)
uniform sampler2D curTex;          // the cursor's water (text-current.js): RG the warp, BA the smear (CSS px), over curBox
uniform vec4 curBox;               // (window CSS px)
uniform float curOn, curInk, curShift, uCur;
uniform float uTxt, uRev;          // (outline) a title or category drawn in two channels (R fill, G outline): uRev 0 none, 1 solid
uniform vec4 uTxtCol;              // its colour and strength
uniform float uTxtDir;             // 1: the reveal starts at the text's left end (it sits right of its card), -1: at its right end
uniform vec2 uTxtX;                // the text's own extent across its box (uv x): the reveal travels across it, left to right
uniform float uTxtBg;              // (a tag) its box's strength under the text (B channel), black: 0 none
uniform float uBand, uBandH, uVH;  // (a room card's cover) swallowed by the window's top and bottom: uBandH px bands where it fades to the edge; uBand its strength
uniform float uRelic;              // (locked) the cover as an excavated relic: greyscale, chipped edges, hairline cracks, dust
uniform float uFade;               // the card's strength as it comes in (1: full); premultiplied, so the room behind shows, never a grey   // curShift: the page's scroll since the field was laid; uCur 0: not this mesh
varying vec2 vUv;
varying vec2 vWin;
vec4 pic(vec2 uv) {               // (a title's: nothing outside its box, so the water never stretches its edge texels)
  if (uTxt > 0.5 && (uv.x < 0.0 || uv.y < 0.0 || uv.x > 1.0 || uv.y > 1.0)) return vec4(0.0);
  return texture2D(uImg, uCrop.xy + clamp(uv, 0.0, 1.0) * uCrop.zw); }
float hash(vec2 c) { return fract(sin(dot(c, vec2(127.1, 311.7))) * 43758.5453); }
float vnoise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
float fbm2(vec2 p) { return 0.5 * vnoise(p) + 0.25 * vnoise(p * 2.02 + 17.1) + 0.0625; }
// a title, its category or a tag coming in (fahmi, Nov 24: the hero text's own appear on every text): the blotch
// reveal (composite9.frag.glsl inkUp): a large noise gives each region of the line its own start and rise, a fine one
// breaks the strokes into fragments that close up; uRev 0: nothing, 1: exactly the solid text (the outline unused)
float txE(float n) { n = clamp(0.5 + 0.8 * n, 0.0, 1.0); return 0.5 - sin(asin(1.0 - 2.0 * n) / 3.0); }
vec4 txtOf(vec4 raw, vec2 uv) {
  vec2 pt = uv * uSize + uSeed * 37.0;                               // (CSS px on the text, its own place in the noise)
  float u = uRev;
  float big = txE(2.0 * vnoise(pt / 30.0) - 1.0 + 0.3 * (2.0 * vnoise(pt / 13.0 + 5.0) - 1.0));
  float rise = 0.35 + 0.2 * txE(2.0 * vnoise(pt / 34.0 + 6.4) - 1.0);
  float s0 = 0.5 * big - 0.12;
  float fine = txE(2.0 * vnoise(pt / 3.2 + 2.7) - 1.0 + 0.4 * (2.0 * vnoise(pt / 7.0 + 9.1) - 1.0));
  float k = smoothstep(s0, s0 + rise, u) * smoothstep(fine - 0.3, fine + 0.3, 1.6 * u + 0.15);
  float ta = raw.r * k * uTxtCol.a;
  float ba = raw.b * uTxtBg * k;                                     // (a tag's dark box: with its text)
  float a = ta + ba * (1.0 - ta);
  return vec4(uTxtCol.rgb * ta / max(a, 1e-4), a);
}
// (locked) an excavated relic: the picture kept, greyed toward old stone with a faint grain, a little dust; thin
// branching fractures across it (some of the borders of a Voronoi tiling, so they branch at junctions and never close
// into loops), each with a dark side and a light lip toward the light (upper left), dust in them; its edges straight
// stone, chipped in small angular bites, the corners broken off, with a 2 px bevel (lit above and left, shaded below
// and right). px: CSS px on the card; returns the colour and the alpha
vec2 rh2(vec2 p) { return vec2(hash(p), hash(p + 19.19)) * 0.8 + 0.1; }
vec4 vorEdge(vec2 x) {                                  // (border distance in cells, the border's pair hash, its normal)
  vec2 n = floor(x), f = fract(x), mg = vec2(0.0), mr = vec2(0.0); float md = 8.0;
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
    vec2 g = vec2(float(i), float(j)), r = g + rh2(n + g) - f; float d = dot(r, r);
    if (d < md) { md = d; mr = r; mg = g; }
  }
  md = 8.0; float ph = 0.0; vec2 nn = vec2(0.0);
  for (int j = -2; j <= 2; j++) for (int i = -2; i <= 2; i++) {
    vec2 g = mg + vec2(float(i), float(j)), r = g + rh2(n + g) - f;
    if (dot(mr - r, mr - r) > 1e-5) {
      vec2 nr = normalize(r - mr); float d = dot(0.5 * (mr + r), nr);
      if (d < md) { md = d; nn = nr; ph = hash((n + mg) * 1.7 + (n + g) * 1.7 + 0.3); }
    }
  }
  return vec4(md, ph, nn);
}
vec4 relicOf(vec3 c, vec2 px) {
  vec2 sp = px + uSeed * 97.0;                                             // (each card its own cracks and chips)
  float lum = dot(c, vec3(0.299, 0.587, 0.114));
  vec3 g = vec3(0.07 + 0.76 * lum);                                        // greyscale, a little softened (the picture clear)
  g *= 0.93 + 0.07 * (0.6 * vnoise(sp / 3.0) + 0.4 * vnoise(sp / 11.0));  // the stone's grain
  g = mix(g, vec3(0.52), 0.04 + 0.08 * smoothstep(0.35, 0.65, fbm2(sp / 90.0) + 0.1875));   // a little dust, in patches
  // the fractures: borders of a jittered Voronoi tiling (cells ~150 px), about 40% of them kept (so they branch and
  // never close), a fine jag on them; px-wide, varying along their length
  const float CELL = 150.0;
  vec2 q = sp / CELL + 0.022 * vec2(vnoise(sp / 6.0), vnoise(sp / 6.0 + 5.0)) + 0.05 * vec2(vnoise(sp / 40.0 + 2.0), vnoise(sp / 40.0 + 8.0));
  vec4 v = vorEdge(q);
  float keep = step(0.6, v.y), dpx = v.x * CELL, w = 0.35 + 0.55 * vnoise(sp / 45.0);
  float crack = keep * (1.0 - smoothstep(w, w + 0.8, dpx));
  float side = dot(-v.zw, normalize(vec2(-0.6, -0.8)));                    // (this side of it faces the light: y runs down)
  float lip = keep * smoothstep(w, w + 0.6, dpx) * (1.0 - smoothstep(w + 0.8, w + 2.0, dpx));
  g = mix(g, g * 0.38, crack);
  g += lip * (side > 0.0 ? 0.07 : -0.05);                                  // the light lip, the dark side
  g = mix(g, vec3(0.5), 0.18 * keep * (1.0 - smoothstep(w, w + 4.0, dpx)) * step(side, 0.0));   // dust caught in them
  // the edges: straight stone, small angular bites out of them here and there, the corners broken off at an angle
  vec2 e = min(px, uSize - px);
  float m = min(e.x, e.y), t = (e.x < e.y ? px.y : px.x) + (e.x < e.y ? 0.0 : 500.0) + uSeed * 31.0;
  float seg = floor(t / 64.0), fr = fract(t / 64.0), hs = hash(vec2(seg, 5.7));
  float lo = 0.15 + 0.4 * hs, hi = lo + 0.2 + 0.3 * hash(vec2(seg, 9.1));   // (a bite: steep in, a flat floor, a slanted way out)
  float notch = step(0.8, hash(vec2(seg, 3.1))) * (1.5 + 4.5 * hash(vec2(seg, 7.3))) * clamp(min((fr - lo) * 9.0, (hi - fr) * 4.0), 0.0, 1.0);
  float chip = 1.0 + notch + 0.6 * vnoise(vec2(t / 2.5, 1.0));
  vec2 cid = step(0.5 * uSize, px);                                        // (which corner)
  float ck = hash(cid + uSeed), cut = 10.0 + 28.0 * ck, ang = 0.6 + 0.8 * hash(cid + uSeed + 3.0);
  float dc = (e.x * ang + e.y * (2.0 - ang)) * 0.5 - 0.5 * cut;           // (the corner's break: a slanted cut)
  float dist = min(m - chip, dc * 1.4);
  float a = smoothstep(-0.7, 0.7, dist);
  float bev = 1.0 - smoothstep(0.0, 2.2, dist);                            // the 2 px bevel along the break
  float lit = e.x < e.y ? (px.x < 0.5 * uSize.x ? 1.0 : -1.0) : (px.y < 0.5 * uSize.y ? 1.0 : -1.0);
  if (dc * 1.4 < m - chip) lit = cid.y < 0.5 ? 0.6 : -0.6;                 // (a top corner's cut faces up, a bottom one down)
  g = lit > 0.0 ? mix(g, g + 0.14, bev * lit) : g * (1.0 + 0.32 * bev * lit);
  return vec4(clamp(g, 0.0, 1.0), a);
}
// the flow's potential: a large slow layer and a smaller faster one, each churning at its own speed
// (quintic: smooth enough that its curl has no creases along the noise's cells, which read as a ripple grid)
// (its gradient exact, in the same pass: one noise lookup per layer instead of three for a finite difference)
vec2 qgrad(vec2 p) { vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0), du = 30.0 * f * f * (f - 1.0) * (f - 1.0);
  float a = hash(i), b = hash(i + vec2(1, 0)), c = hash(i + vec2(0, 1)), d = hash(i + vec2(1, 1)), k = a - b - c + d;
  return du * vec2(b - a + k * u.y, c - a + k * u.x); }
vec2 psiGrad(vec2 g, float t) { return 0.7 * qgrad(g * 0.7 + vec2(0.0, 0.25 * t)) + 0.64 * qgrad(g * 1.6 + vec2(5.2, 1.3) - vec2(0.55 * t, -0.3 * t)); }
void main() {
  vec2 ib = step(vec2(0.0), vUv) * step(vUv, vec2(1.0));
  float inBox = ib.x * ib.y;                                         // 1 on the card, 0 in the smoke's margin
  vec4 tx = uHas > 0.5 ? texture2D(uImg, uCrop.xy + clamp(vUv, 0.0, 1.0) * uCrop.zw) : vec4(vec3(27.0 / 255.0), 1.0);
  if (uTxt > 0.5 && inBox < 0.5) tx = vec4(0.0);                     // (a title's margin: only what the water carries into it)
  vec3 c = tx.rgb; float ta = tx.a;                                  // (a title's picture has its own alpha; a cover's is 1)
  vec4 raw = tx;
  if (uSmoke <= 0.0) {
    if (inBox < 0.5 && uTxt < 0.5) discard;                         // (a title keeps its margin: its letters carried past the box by the water)
    if (curOn > 0.0 && uCur > 0.5 && uHas > 0.5) {                   // the water: the picture seen through it (the hero's way)
      vec2 f = (vWin + vec2(0.0, curShift) - curBox.xy) / curBox.zw;
      if (f.x >= 0.0 && f.y >= 0.0 && f.x <= 1.0 && f.y <= 1.0) {
        vec4 m = texture2D(curTex, vec2(f.x, 1.0 - f.y));
        vec2 dT = vec2(m.x, -m.y) / uSize, bT = vec2(m.z, -m.w) / uSize;
        float w = clamp(max(length(m.xy), length(m.zw)) / 0.75, 0.0, 1.0);   // under 0.75 px it eases into the exact texels
        if (uTxt < 0.5) { vec2 ed = min(vUv, 1.0 - vUv) * uSize; w *= smoothstep(0.0, 24.0, min(ed.x, ed.y)); }   // (a card: none at its edges, no stretched band)
        vec4 sm = vec4(0.0);
        for (int i = 0; i < CUR_TAPS; i++) sm += pic(vUv - dT - bT * ((float(i) + 0.5) / float(CUR_TAPS) - 0.5));
        vec4 wt = mix(tx, sm / float(CUR_TAPS), w);
        c = wt.rgb; ta = wt.a; raw = wt;                                // (the picture keeps its strength)
      }
    }
    if (uTxt > 0.5) { vec4 q = txtOf(raw, vUv); c = q.rgb; ta = q.a; }
    else if (uRelic > 0.5) { vec4 q = relicOf(c, vUv * uSize); c = q.rgb; ta *= q.a; }
    if (uBand > 0.0 && uTxt < 0.5) {                                 // (the part nearest the window's top or bottom goes first, per pixel)
      float e = clamp(min(vWin.y, uVH - vWin.y) / uBandH, 0.0, 1.0);
      ta *= mix(1.0, e * e * (3.0 - 2.0 * e), uBand);
    }
    if (uSink <= 0.0) { gl_FragColor = vec4(c * ta, ta) * uFade; return; }
    vec2 px = vUv * uSize;
    float inset = min(min(px.x, uSize.x - px.x), min(px.y, uSize.y - px.y)) / (0.5 * min(uSize.x, uSize.y));   // 0 at the edge, 1 mid
    float n = 0.7 * vnoise(px / 110.0 + uSeed) + 0.3 * vnoise(px / 48.0 + uSeed * 1.7);           // one soft, low-frequency front
    float keep = smoothstep(-0.14, 0.14, inset + 0.3 * (n - 0.5) - 1.3 * uSink + 0.12);
    c = mix(c, vec3(0.085), 0.8 * smoothstep(0.0, 0.8, uSink));          // darkening into the stone
    gl_FragColor = vec4(c * keep * ta, keep * ta) * uFade;               // premultiplied
    return;
  }
  // the smoke (fahmi: one effect, the picture itself turning into smoke; no cloud over it, no fade): the cover (or a
  // title's letters) is carried along a curling flow (curl noise, advected in four small steps so it curls rather than
  // shifts), in its own colours, softening and paling toward a warm grey as it thins; its rectangle breaks into soft
  // lobes and its thin parts go first, the dense ones last. Sized to the thing itself (uFeat: a card's lobes, or a
  // letter's), so letters curl apart one by one. p 0: the plain picture (the branch above); 1: gone. Each layer churns
  // at its own speed with the scroll (uTime).
  float p = uSmoke, t = uTime, F = uFeat;
  vec2 x = vUv * uSize;
  float A = uDisp * p * sqrt(p);                                     // how far it has been carried (CSS px, ~p^1.5)
  vec2 d0 = abs(x - 0.5 * uSize) - 0.5 * uSize;
  if (max(d0.x, d0.y) > A + 2.0) discard;                            // (the margin nothing has reached yet: the flow moves under 1 px per px)
  vec2 lastDir = vec2(0.0);
  for (int i = 0; i < 3; i++) {
    vec2 g = x / F + uSeed;
    vec2 gr = psiGrad(g, t);
    vec2 curl = vec2(gr.y, -gr.x);                                   // divergence-free: swirls, no sinks
    vec2 dc = x - 0.5 * uSize;
    vec2 v = curl * 0.45 + 0.35 * dc / (length(dc) + 0.5 * F);      // (leaning outward: it spills past the box)
    v /= max(1.0, length(v));                                        // (under 1 px per px: see the discard above)
    lastDir = v;
    x -= v * (A / 3.0);
  }
  // the density front at the carried point: lobed, thin parts first (p rising eats into it)
  vec2 gx = x / F + uSeed;
  float dens = fbm2(gx * 0.8 + vec2(0.2 * t, -0.15 * t)) - 0.3125 + 0.5 * (fbm2(gx * 2.3 + vec2(-0.7 * t, 0.5 * t) + 3.1) - 0.3125);
  float e = 1.0 - 1.6 * p + 1.1 * dens;               // (the last wisps linger to the end)
  float keep = smoothstep(-0.05, 0.35, e);
  // the rectangle's edge, at the carried point, broken into lobes as it goes (straight only at p 0)
  vec2 dd = abs(x - 0.5 * uSize) - 0.5 * uSize;
  float sd = length(max(dd, 0.0)) + min(max(dd.x, dd.y), 0.0);
  float edge = 1.0 - smoothstep(-0.5 - 0.15 * F * p, 0.5, sd + 0.9 * F * p * (0.3 - dens));   // (lobes eaten inward)
  // its colour: sampled where it came from, softened along the flow as it thins (four taps, dithered per pixel so they
  // blur rather than repeat); only what lies on the picture counts (nothing smeared out from its edge)
  vec2 sdir = lastDir / (length(lastDir) + 1e-3) * (0.11 * F * p);
  float jit = hash(gl_FragCoord.xy) - 0.5;
  vec3 col = vec3(0.0); float ca = 0.0;
  for (int i = 0; i < 4; i++) {
    vec2 u2 = (x + sdir * (float(i) - 1.5 + jit)) / uSize;
    vec2 b2 = smoothstep(vec2(-0.5), vec2(0.5), u2 * uSize) * smoothstep(vec2(-0.5), vec2(0.5), (1.0 - u2) * uSize);
    vec4 s2 = uHas > 0.5 ? texture2D(uImg, uCrop.xy + clamp(u2, 0.0, 1.0) * uCrop.zw) : vec4(vec3(27.0 / 255.0), 1.0);
    float k2 = s2.a * b2.x * b2.y;
    col += s2.rgb * k2; ca += k2;
  }
  col /= max(ca, 1e-4); ca /= 4.0;
  float thin = 1.0 - smoothstep(0.0, 0.6, e);
  col = mix(col, vec3(0.80, 0.78, 0.75), 0.4 * thin * p);           // paling toward a warm grey as it thins
  float al = ca * keep * edge * uCloud;
  gl_FragColor = vec4(col * al, al) * uFade;                         // premultiplied
}`,Ut=`
varying vec2 vUv;
void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,Wt=`
uniform sampler2D uPic;
uniform vec4 uBox;                 // the image's box: left, top, width, height (CSS px)
uniform float uR, uInk, uRise, uRiseY, uTime, uDpr, uDrawW, uDrawH, uVW, uVH;
uniform float uBright, uRelief, uColour, uPageOut, uFill;   // the plaster page's coming: see main()
uniform vec3 uPlaster;
float hash(vec2 c) { return fract(sin(dot(c, vec2(127.1, 311.7))) * 43758.5453); }
float vnoise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
float fbm3(vec2 p) { return 0.5 * vnoise(p) + 0.25 * vnoise(p * 2.02 + 17.1) + 0.125 * vnoise(p * 4.07 + 31.7); }
float fbm2(vec2 p) { return 0.5 * vnoise(p) + 0.25 * vnoise(p * 2.02 + 17.1) + 0.0625; }   // (cheaper: two octaves, same mean)
float sdBox(vec2 p) { vec2 c = uBox.xy + 0.5 * uBox.zw, d = abs(p - c) - 0.5 * uBox.zw; return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0); }
void main() {
  vec2 ip = vec2(gl_FragCoord.x - 0.5, uDrawH - gl_FragCoord.y - 0.5);
  vec2 p = (ip + 0.5) / uDpr;                                        // CSS px from the top left
  float sd = sdBox(p), t = uTime;
  // (about 12 noise lookups a pixel, fewer outside the clearing: it runs full screen at up to 4096 x 2112 px)
  // The smoke (fahmi's reference: a plume over plaster, churning in place). Its reach is a front grown out of the
  // image's box (uR), shaped by big billowing lobes; inside it, a density from three advected layers, each moving at its
  // own speed and warped by the others: large slow billows (a slow curl about the source), medium detail (faster), and
  // fine fibres combed along the flow (anisotropic: long along it, fine across it, the fastest, only near the edge).
  vec2 dc = p - (uBox.xy + 0.5 * uBox.zw);
  float rad = length(dc) + 1e-3;
  float ca = cos(0.05 * t), sa = sin(0.05 * t);
  vec2 q = mat2(ca, -sa, sa, ca) * dc / 300.0;                       // (the billows' slow roll about the source)
  vec2 w = vec2(fbm2(q + vec2(0.0, 0.22 * t)), fbm2(q + vec2(5.2, 1.3) - vec2(0.18 * t, 0.0)));
  float big = fbm3(q * 1.1 + 2.2 * w + vec2(0.06 * t, -0.05 * t)) - 0.4375;      // large billows
  float mid = fbm2(dc / 95.0 + 1.6 * w + vec2(-0.32 * t, 0.26 * t)) - 0.3125;    // medium detail, faster
  float amp = 70.0 + min(uR * 0.35, 260.0);                          // big lobes from the first frame
  float f = uR + amp * (2.6 * big + 0.6 * mid);
  float e = (f - sd) / (0.8 * uR + 160.0);                           // depth into the smoke: 0 at its edge (deep, black, only near its source)
  float bill = 1.0 - abs(2.0 * (big + 0.4375) - 1.0);                // rounded billows (cauliflower), from the large layer
  float fine = vnoise(dc / 34.0 + 2.0 * w + vec2(-0.55 * t, 0.42 * t)) - 0.5;   // fine fast wisps (low weight)
  // density: three translucent layers, each advected at its own speed (large slow billows, medium churn, fine wisps)
  float D = e + 0.4 * mid + 0.35 * (bill - 0.5) + 0.3 * big + 0.05 * fine;
  // coverage: a wide soft feather, streaked faintly along the flow inside the feather only, so it melts into the room
  float edge = 1.0 - smoothstep(0.0, 0.45, D);
  float streak = vnoise(vec2(rad / 90.0 - 0.9 * t, atan(dc.y, dc.x) * 160.0 + 40.0 * w.y)) - 0.5;
  float flood = smoothstep(-0.22, 0.5, D + 0.04 * streak * edge) * uInk;
  flood = mix(flood, uInk, uFill);   // (the far corners: filled in before the hand-over, so the page takes over with no jump)
  // tone (fahmi: a smooth layered gradient, dark > grey > white): the light the smoke holds builds up through its
  // depth (Beer-Lambert: 1 - exp(-k depth)), read through two gently stacked soft bands (the second shifted by the
  // medium layer, so they overlap unevenly, never as a contour): thin = a dark-grey veil over the room, thicker =
  // grey, the dense middle = the plaster's white, where it already is the page
  float sm = 1.0 - exp(-2.4 * max(D + 0.08, 0.0));
  float L = 0.5 * smoothstep(0.05, 0.6, sm) + 0.5 * smoothstep(0.5, 0.92, sm + 0.12 * mid);
  // depth: a soft self-shadow, a few percent darker where the large layer above-right of it is denser (one blurred tap)
  float bigS = fbm3((q + vec2(0.12, -0.12)) * 1.1 + 2.2 * w + vec2(0.06 * t, -0.05 * t)) - 0.4375;
  L *= 1.0 - 0.06 * smoothstep(0.0, 0.12, bigS - big) * smoothstep(0.1, 0.5, sm);
  vec3 ink = mix(vec3(0.085), uPlaster, L);
  // drawing away: from the middle outward through the lobes; the edges' wisps go last
  // the page (its picture: painted from its own layout, without its image), the part below the image rising into place
  float lift = uRise * smoothstep(uRiseY, uRiseY + 90.0, p.y);
  vec2 sp = vec2(ip.x, ip.y - lift * uDpr);
  vec3 pic = texture2D(uPic, vec2((sp.x + 0.5) / uDrawW, 1.0 - (sp.y + 0.5) / uDrawH)).rgb;
  vec3 page = pic;
  // the content condensing out of the plaster: its shape first as white embossed relief (the picture's content, all
  // that isn't plaster, as a height), its colour then coming through where the dust has settled (a dissolve through the
  // dust field, not a fade). Lit from the top right as the hero's relief; exactly the picture once relief is 0 and the
  // colour is in.
  if (uRelief > 0.0 || uColour < 1.0) {
    float m = smoothstep(0.03, 0.14, length(pic - uPlaster));       // the content: anything not plaster
    float dust = fbm2(p / 140.0 + 1.3 * w - vec2(0.0, 0.25 * t));
    float col = smoothstep(dust - 0.45, dust + 0.45, uColour * 1.9 - 0.45);   // (a soft, slow dissolve: no dark area flips at once)
    float H = m * uRelief * 6.0;
    vec3 nrm = normalize(vec3(-dFdx(H), -dFdy(H), 1.0));             // (window y is up: the light's y is up too)
    vec3 L = normalize(vec3(0.55, 0.55, 0.63));
    float sh = 1.0 + 0.7 * (dot(nrm, L) - L.z);                      // 1 on the flat
    vec3 white = mix(pic, uPlaster, m);                              // the content's shape in white plaster
    page = mix(white, pic, col) * sh;
  }
  // inside the smoke: from its white-grey shading into the page (uBright); outside it: the room (open) or the page
  // itself (the close, until its ink has the window: uPageOut)
  vec3 inside = mix(ink, page, uBright);
  float a = flood + (1.0 - flood) * uPageOut;
  gl_FragColor = vec4(inside * flood + page * (1.0 - flood) * uPageOut, a);   // premultiplied
}`,Gt={band:.18,reach:.25},Kt=.54,qt=4,Jt=.5,Yt=.85,Xt=.5,Zt={y:24},Qt=()=>window.innerWidth<700;function $t({room:e,cards:n,reducedMotion:r=!1,active:i=()=>!0,onOpenStart:a,onLanded:o}){let c={z:1,vs:0,y:0,last:0,still:0,raf:0};P&&(window.__zoom=c);let d=()=>c.z,g=()=>(A.vh/2-A.y0)/Ft,_=()=>(A.vh/2-A.y0)/(Ft+(It-Ft)*Q.g),v=1,b=document.createElement(`canvas`);b.className=`pl-canvas`,b.setAttribute(`aria-hidden`,`true`),b.style.cssText=`position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:0;pointer-events:none;display:none`,e.appendChild(b);let S=null,C,w,T,D=!1,ee=!1,O=null,k={current:null,uniforms:{curTex:{value:null},curBox:{value:new x(0,0,1,1)},curOn:{value:0},curInk:{value:0}},shift:{value:0},ref:0,raf:0,lastT:0,lastMove:0},te=new Map,ne=new Map,re=null,A={};function j(e){let t=te.get(e);return t||(t=new m(re,new s({uniforms:{uRect:{value:new x},uVW:{value:1},uVH:{value:1},uY0:{value:1},uR:{value:1},uG:{value:0},uBendK:{value:1},uZoom:{value:1},uBow:{value:Lt},uRr:{value:1},uWob:{value:0},uWobMax:{value:10},uFade:{value:1},uBand:{value:0},uBandH:{value:1},uTxtDir:{value:1},uTxt:{value:0},uRelic:{value:0},uRev:{value:1},uTxtCol:{value:new x(1,1,1,1)},uTxtX:{value:new se(0,1)},uTxtBg:{value:0},uImg:{value:T},uHas:{value:0},uSink:{value:0},uSeed:{value:Math.random()*50},uSize:{value:new se(1,1)},uCrop:{value:new x(0,0,1,1)},uJelly:{value:new se(0,0)},uPad:{value:0},uSmoke:{value:0},uTime:{value:0},uCloud:{value:1},uFeat:{value:100},uDisp:{value:0},...k.uniforms,curShift:k.shift,uCur:{value:1}},defines:{CUR_TAPS:12},vertexShader:Vt,fragmentShader:Ht,depthTest:!1,depthWrite:!1,transparent:!0,blending:5,blendSrc:201,blendDst:205})),t.frustumCulled=!1,te.set(e,t),C.add(t)),t}function M(){let e=window.innerWidth,t=window.innerHeight,n=Math.min(window.devicePixelRatio||1,2);S.setPixelRatio(n),S.setSize(e,t,!1);let r=t/2/Math.tan(15*Math.PI/180);w.aspect=e/t,w.position.set(0,0,r),w.near=r*.05,w.far=r*4,w.updateProjectionMatrix(),A={vw:e,vh:t,dpr:n,y0:t*Kt/2},ae()}function ae(){if(!K)return;K.scale.set(A.vw,A.vh,1);let e=K.material.uniforms;e.uVW.value=A.vw,e.uDpr.value=A.dpr,e.uDrawW.value=Math.round(A.vw*A.dpr),e.uDrawH.value=Math.round(A.vh*A.dpr)}let oe=new Map,N=!1;Promise.all([document.fonts.load(`44px 'GFS Neohellenic'`),document.fonts.load(`13px 'Geist'`)]).catch(()=>{}).then(()=>{N=!0,oe.forEach(e=>{e.key=``}),D&&H()});function ce(e,n,r){if(!N||!n||!r)return null;let i=`${n}x${r}@${A.dpr}`,a=oe.get(e);if(a&&a.key===i)return a.tex;let o=a&&a.cv||document.createElement(`canvas`),s=A.dpr;a&&(o.width!==Math.round(n*s)||o.height!==Math.round(r*s))&&(a.tex.dispose(),oe.delete(e),a=null),o.width=Math.round(n*s),o.height=Math.round(r*s);let c=o.getContext(`2d`);c.setTransform(s,0,0,s,0,0),c.clearRect(0,0,n,r);let l=getComputedStyle(e),u=l.textAlign===`right`||l.textAlign===`end`,d=parseFloat(l.paddingLeft)||0,f=parseFloat(l.paddingRight)||0,p=n-d-f;c.font=`${l.fontWeight} ${l.fontSize} ${l.fontFamily}`,c.fillStyle=e.classList.contains(`ct-sub`)?`rgba(232, 228, 222, 0.5)`:`rgba(232, 228, 222, 0.88)`,c.fillStyle=`#000`,c.fillRect(0,0,n,r),c.globalCompositeOperation=`lighter`,e.classList.contains(`ct-tag`)&&(c.fillStyle=`#00f`,c.fillRect(0,0,n,r)),c.fillStyle=`#f00`,c.strokeStyle=`#0f0`,c.lineWidth=Math.max(.6,.022*parseFloat(l.fontSize)),c.lineJoin=`round`,c.textBaseline=`middle`,c.textAlign=u?`right`:`left`,`letterSpacing`in c&&(c.letterSpacing=l.letterSpacing);let m=parseFloat(l.lineHeight)||parseFloat(l.fontSize)*1.2,h=u?n-f:d,g=[],_=l.textTransform===`uppercase`?e.textContent.toUpperCase():e.textContent;for(let e of/pre/.test(l.whiteSpace)?_.split(`
`):[_.replace(/\s*\n\s*/g,` `)]){let t=``;for(let n of e.trim().split(/ +/)){let e=t?t+` `+n:n;t&&c.measureText(e).width>p+.5?(g.push(t),t=n):t=e}t&&g.push(t)}g.forEach((e,t)=>{c.fillText(e,h,m/2+t*m),c.strokeText(e,h,m/2+t*m)}),c.globalCompositeOperation=`source-over`;let v=Math.min(p,Math.max(0,...g.map(e=>c.measureText(e).width))),y=u?[(n-f-v)/n,(n-f)/n]:[d/n,(d+v)/n];if(a)a.tex.needsUpdate=!0,a.key=i;else{let n=new ue(o);n.colorSpace=``,n.minFilter=t,n.generateMipmaps=!1,a={tex:n,cv:o,key:i},oe.set(e,a)}return a.key=i,a.ext=y,a.tex}function F(e,t,n,r){let i=O.cardCover(r||e,t,n,A.dpr);if(!i)return null;let a=ne.get(e.slug);if(!a||a.src!==i){a&&a.tex.dispose();let t=new ue(i);t.colorSpace=``,t.generateMipmaps=!0,t.minFilter=ie,S.initTexture(t),a={tex:t,src:i},ne.set(e.slug,a)}return a.tex}let le={el:null},I=(e,t)=>({off:(e.top-t)/A.vh,u:0}),R=new Map,fe=0,z=0;P&&(window.__smoke=R);function B(){z=0,D&&!U&&H()}let pe=new Map,me=e=>{let t=pe.get(e);return t||(t=parseFloat(getComputedStyle(e).fontSize)||16,pe.set(e,t)),t};window.addEventListener(`resize`,()=>pe.clear(),{passive:!0});function V(e){if(r)return 1;let t=Math.max(0,Math.abs((e.top+e.height/2)/A.vh-.5)*c.z-.32),n=Math.min(Math.max(1-t/Gt.reach,0),1),i=Math.min(n,v);return i*i*(3-2*i)}let he=()=>r?0:80*(1-ge());P&&(window.__arrive=()=>({fade:ge(),rise:he()}));let ge=()=>r?1:v*v*(3-2*v);function _e(e){e.uFade.value=ge(),e.uBand.value=+!r,e.uBandH.value=Gt.band*A.vh}function ve(e,t,n,i=1){let a=e.getBoundingClientRect();if(!a.width||a.bottom<-Math.max(200,.25*A.vh)||a.top>A.vh*1.25+200)return;let o=ce(e,Math.round(a.width),Math.round(a.height));if(!o)return;let s=j(e),c=s.material.uniforms,l=me(e),u=Math.round(1.6*l);s.visible=!0;let f=Qt();c.uBendK.value=+!f,c.uRect.value.set(a.left,a.top+he(),a.width,a.height),c.uVW.value=A.vw,c.uVH.value=A.vh,c.uY0.value=A.y0,c.uR.value=_(),c.uG.value=f?0:Q.g*Jt,c.uZoom.value=f?1:d(),c.uRr.value=g(),c.uWob.value=0,c.uSink.value=J&&J.sink?J.sink:0,c.uSize.value.set(a.width,a.height),c.uImg.value=o,c.uHas.value=1,c.uSmoke.value=t,c.uPad.value=t>0?u:Math.round(16*A.vw/1800),c.uTime.value=1.1*n+7,c.uCloud.value=1,c.uFeat.value=.9*l,c.uDisp.value=2.2*l,c.uFade.value=ge(),c.uBand.value=0;{let t=oe.get(e),n=e.classList.contains(`ct-sub`),o=e.classList.contains(`ct-tag`),s=o||e.classList.contains(`ct-desc`);c.uTxt.value=1,c.uRev.value=r?1:Math.min(Math.max((i-.1)/.8,0),1),c.uTxtCol.value.set(s?1:232/255,s?1:228/255,s?1:222/255,o?.64:n?.5:.88),c.uTxtBg.value=o?.4:0,t&&t.ext&&c.uTxtX.value.set(t.ext[0],t.ext[1]);let l=e.closest(`.card`).classList;c.uTxtDir.value=l.contains(`t-left`)?-1:l.contains(`t-right`)||l.contains(`t-below`)?1:a.left+a.width/2<A.vw/2?-1:1}}function H(){if(D){for(let e of te.values())e.visible=!1;if(!U){let e=_(),t=!1,i=Oe(`--htop`),a=performance.now(),o=fe&&a-fe<100?(a-fe)/1e3:1/60,s=1-Math.exp(-o/.12);fe=a;for(let{el:a,key:o,n:c}of n()){let n=a.getBoundingClientRect(),l=he(),{off:u,u:f}=I(n,i),p=R.get(a);p===void 0||r?p=f:(p+=(f-p)*s,Math.abs(f-p)<.002?p=f:t=!0),R.set(a,p);let m=a===le.el?1:V(n);for(let e of a.querySelectorAll(`.ct`))ve(e,a===le.el?0:p,u,m);if(a===le.el)continue;let h=Math.round(.2*n.width);if(n.bottom+l<-.25*A.vh-h||n.top+l>1.25*A.vh+h||!n.width)continue;let _=j(a),v=_.material.uniforms,y=F(O.project(o,c),Math.round(n.width),Math.round(n.height));_.visible=!0;let b=Qt();v.uBendK.value=1,v.uRect.value.set(n.left,n.top+l+(b?Zt.y*(1-m):0),n.width,n.height),v.uVW.value=A.vw,v.uVH.value=A.vh,v.uY0.value=A.y0,v.uR.value=e,v.uG.value=Q.g*Jt,v.uZoom.value=d(),v.uRr.value=g(),v.uWob.value=J||r?0:Rt,v.uWobMax.value=10*A.vw/1800,v.uSink.value=J&&J.sink?J.sink:0,v.uSize.value.set(n.width,n.height),v.uImg.value=y||T,v.uHas.value=+!!y,v.uSmoke.value=p,v.uPad.value=p>0?h:0,v.uTime.value=1.1*u,v.uCloud.value=1,v.uRelic.value=+!!a.classList.contains(`pl-locked`),v.uFeat.value=.35*Math.min(n.width,n.height),v.uDisp.value=.4*n.width,_e(v),b&&(v.uBendK.value=0,v.uG.value=0,v.uZoom.value=1,v.uWob.value=0,v.uBand.value=0,v.uPad.value=0,v.uSmoke.value=0,v.uFade.value=ge()*m)}t&&!z&&(z=requestAnimationFrame(B))}S.render(C,w)}}let U=!1,W=0,ye=0;function be(){ye=0,H(),performance.now()<W&&(ye=requestAnimationFrame(be))}function G(e){W=Math.max(W,performance.now()+e),ye||=requestAnimationFrame(be)}let K=null,q=null,xe=new Map;P&&(window.__pics=xe);function Se(e){let t=xe.get(e);if(t)return xe.delete(e),xe.set(e,t),t;if(xe.size>=3){let[e,t]=xe.entries().next().value;t.tex&&t.tex.dispose(),xe.delete(e)}return t={canvas:document.createElement(`canvas`),tex:null,key:``},t.canvas.width=t.canvas.height=1,xe.set(e,t),t}let Ce=e=>`${e.slug}-${A.vw}x${A.vh}`,we=e=>{let t=xe.get(e.slug);return!!t&&t.key===Ce(e)};function Te(e,{live:t=!1}={}){let n=Ce(e),r=Se(e.slug);(t||r.key!==n)&&(O.paint(e,r.canvas,{live:t,noImage:!0}),!r.tex||r.tex.image.width!==r.tex.userData.w||r.tex.image.height!==r.tex.userData.h?(r.tex&&r.tex.dispose(),r.tex=new ue(r.canvas),r.tex.colorSpace=``,r.tex.generateMipmaps=!1,r.tex.minFilter=r.tex.magFilter=h,r.tex.userData={w:r.canvas.width,h:r.canvas.height}):r.tex.needsUpdate=!0,S.initTexture(r.tex),r.key=t?``:n),K.material.uniforms.uPic.value=r.tex}let Ee=0;function De(e){O&&O.warm&&O.warm(e),!D||J||U||O.current||(clearTimeout(Ee),Ee=setTimeout(()=>{J||U||O.current||Te(e)},80))}let Oe=e=>parseFloat(getComputedStyle(document.documentElement).getPropertyValue(e))||0,J=null,ke=e=>Math.min(1,Math.max(0,e)),Y=e=>(1-Math.cos(Math.PI*ke(e)))/2,Ae=e=>1-(1-ke(e))**3;function X(e){let t=(t,n,r,i)=>Y((e-t)/n)*(1-Y((e-r)/i));if(J.dir>0)return{glide:Y(e/.28),sink:Y(e/.19),R:Y(e/.3),ink:Y(e/.06),pageOut:0,fill:Y((e-.4)/.42),bright:Y((e-.2)/.4),relief:t(.4,.16,.68,.32),colour:Y((e-.34)/.62),rise:28*(1-Ae((e-.44)/.56))};let n=e<.32;return{glide:1-Y((e-.1)/.45),sink:1-Y((e-.4)/.55),ink:Y(e/.06)*(1-Y((e-.85)/.15)),R:n?Y(e/.3):1-Ae((e-.32)/.68),pageOut:+!!n,fill:n?1:1-Y((e-.32)/.35),bright:1-Y((e-.04)/.3),relief:t(0,.1,.16,.22),colour:1-Y(e/.2),rise:28*Y(e/.3)}}function Z(e){let{c:t,spot:n}=J,i=X(e),a=1-i.glide;J.sink=i.sink;let o=new x(n.left+(t.left-n.left)*a,n.top+(t.top-n.top)*a,n.width+(t.width-n.width)*a,n.height+(t.height-n.height)*a),s=K.material.uniforms,c=1-(1-(J.z0??1))*a,l=A.vw/2,u=A.vh/2;s.uBox.value.set(l+(o.x-l)*c,u+(o.y-u)*c,o.z*c,o.w*c),s.uR.value=i.R*J.rmax,s.uInk.value=i.ink,s.uTime.value=J.el||0,s.uBright.value=i.bright,s.uRelief.value=i.relief,s.uColour.value=i.colour,s.uPageOut.value=i.pageOut,s.uFill.value=i.fill,s.uRise.value=i.rise,s.uRiseY.value=n.top+n.height,s.uVH.value=A.vh;let d=q.material.uniforms,f=o.z/o.w,p=n.width/n.height;f>=p?d.uCrop.value.set(0,(1-p/f)/2,1,p/f):d.uCrop.value.set((1-f/p)/2,0,f/p,1),d.uRect.value.copy(o),d.uBendK.value=Qt()?0:a,d.uFade.value=1,d.uBand.value=r||Qt()?0:a,d.uBandH.value=Gt.band*A.vh,d.uImg.value=J.big,d.uHas.value=1;let m=P&&window.__stripAt!=null?window.__stripAt:performance.now()/1e3,h=J.jelly||(J.jelly={x:0,vx:0,y:0,vy:0,last:m,w:o.z,h:o.w}),_=Math.min(.05,Math.max(0,Math.abs(m-h.last))),v=_?J.jk*.03*(o.z-h.w)/_:0,y=_?J.jk*.035*(o.w-h.h)/_:0;for(let e=Math.max(1,Math.ceil(_/.008)),t=_/e;e>0;e--)h.vx+=(196*(v-h.x)-18.2*h.vx)*t,h.x+=h.vx*t,h.vy+=(196*(y-h.y)-18.2*h.vy)*t,h.y+=h.vy*t;h.last=m,h.w=o.z,h.h=o.w;let b=e>=.999||e<=.001;d.uJelly.value.set(b?0:Math.max(-60*Xt,Math.min(60*Xt,h.x)),b?0:Math.max(-80*Xt,Math.min(80*Xt,h.y))),Bt&&Bt.push({t:Math.round(performance.now()-J.t0),dir:J.dir,s:+e.toFixed(4),x:+o.x.toFixed(2),y:+o.y.toFixed(2),w:+o.z.toFixed(2),h:+o.w.toFixed(2),bend:+d.uJelly.value.y.toFixed(3),bendX:+d.uJelly.value.x.toFixed(3),ink:+(i.R*i.ink).toFixed(4),bright:+i.bright.toFixed(4),relief:+i.relief.toFixed(4),colour:+i.colour.toFixed(4),pageOut:i.pageOut,fill:+i.fill.toFixed(4),rise:+i.rise.toFixed(3),sink:+i.sink.toFixed(4)});for(let e of[d])e.uVW.value=A.vw,e.uVH.value=A.vh,e.uY0.value=A.y0,e.uR.value=J.R0,e.uG.value=J.g0*a,e.uZoom.value=1-(1-J.z0)*a,e.uRr.value=g(),e.uWob.value=0;H()}function je(){if(!J)return;let e=P&&window.__stripAt!=null?window.__stripAt:(performance.now()-J.t0)/1e3,t=Math.min(1,e/(J.dir>0?Nt:Pt));J.el=e,Z(t),t<1?requestAnimationFrame(je):P&&window.__stripHold===`landing`&&J.dir>0||Me()}function Me(){let e=J;J=null,K.visible=q.visible=!1,le.el=null,b.style.zIndex=`0`,e.dir>0?(U=!0,o(e.p)):(U=!1,Ue()),H()}let Ne=e=>e&&e.width&&e.bottom>0&&e.top<window.innerHeight;function Pe(e,t,n,r){let i=O.coverBox?O.coverBox(e):{w:Math.round(Oe(`--bw`)),h:Math.round(Oe(`--bh`)),top:Oe(`--btop`)},a=i.w,o=i.h,s={left:(A.vw-a)/2,top:i.top,width:a,height:o},c=F({...e,slug:e.slug+`@page`},a,o,e),l=[[0,0],[A.vw,0],[0,A.vh],[A.vw,A.vh]],u=e=>Math.max(...l.map(([t,n])=>Math.hypot(Math.max(e.left-t,0,t-e.left-e.width),Math.max(e.top-n,0,n-e.top-e.height))));J={p:e,el:t,c:n,spot:s,big:c,small:F(e,Math.round(n.width),Math.round(n.height)),dir:r,t0:performance.now(),rmax:Math.max(u(n),u(s))+.015*A.vw+420,jk:O.isStory&&O.isStory(e)?0:Xt,R0:_(),g0:Q.g*Jt,z0:d()},le.el=t,K.visible=q.visible=!0,b.style.zIndex=`3`}function Fe(e,t){if(J)return;a(e);let n=t&&t.getBoundingClientRect();if(!D||r||!Ne(n)){U=!0,H(),o(e);return}let i=!we(e);Te(e);let s=()=>{J=null,Pe(e,t,n,1),Z(0),requestAnimationFrame(je)};i?(J={pending:!0},requestAnimationFrame(()=>requestAnimationFrame(s))):s()}function Ie(e,t,n){let i=t&&t.getBoundingClientRect();if(!D||r||J||!Ne(i)){U=!1,n(),H();return}let a=O.el,o=()=>{Te(e,{live:!we(e)}),U=!1,Pe(e,t,i,-1),Z(0),n(),requestAnimationFrame(je)};if(a.scrollTop>1){a.scrollTo({top:0,behavior:`smooth`});let e=performance.now(),t=()=>{a.scrollTop<=1||performance.now()-e>900?(a.scrollTop=0,o()):requestAnimationFrame(t)};requestAnimationFrame(t)}else o()}function Le(e){if(D||ee)return!1;O=e;try{S=new E({canvas:b,alpha:!0,premultipliedAlpha:!0,antialias:!0,preserveDrawingBuffer:P})}catch{return ee=!0,!1}S.setClearColor(0,0),S.outputColorSpace=p,C=new y,w=new l(30,1,10,1e5),re=new f(1,1,64,96);let t=document.createElement(`canvas`);t.width=t.height=1,T=new ue(t);let i=!!(window.matchMedia&&window.matchMedia(`(hover: hover) and (pointer: fine)`).matches);k.current=Dt({renderer:S,VERT:de,clock:()=>performance.now()/1e3,enabled:!r&&i,tune:{...At(kt),offAfter:qt}}),k.uniforms=k.current.uniforms,k.uniforms.curTex.value=k.uniforms.curTex.value||T,M();for(let{el:e}of n())j(e);return K=new m(new f(1,1),new s({uniforms:{uPic:{value:T},uBox:{value:new x},uR:{value:0},uTime:{value:0},uVW:{value:1},uVH:{value:1},uDpr:{value:1},uDrawW:{value:1},uDrawH:{value:1},uInk:{value:0},uRise:{value:0},uRiseY:{value:0},uBright:{value:0},uRelief:{value:0},uColour:{value:1},uPageOut:{value:0},uFill:{value:0},uPlaster:{value:new u(232/255,230/255,231/255)}},vertexShader:Ut,fragmentShader:Wt,transparent:!0,depthTest:!1,depthWrite:!1,blending:5,blendSrc:201,blendDst:205})),K.frustumCulled=!1,K.renderOrder=10,K.visible=!1,C.add(K),P&&(window.__reveal=K),q=j(document.createElement(`i`)),q.renderOrder=11,q.visible=!1,q.material.uniforms.uCur.value=0,q.material.transparent=!0,C.remove(q),C.add(q),te.delete([...te.keys()].pop()),ae(),K.visible=q.visible=!0,K.material.uniforms.uR.value=0,q.material.uniforms.uHas.value=0,S.compile(C,w),S.render(C,w),K.visible=q.visible=!1,D=!0,Ue(),b.style.display=`block`,H(),!0}let Q={g:0,gv:0,vs:0,y:0,t:0,raf:0,last:0};P&&(window.__goo=Q);function Re(e){Q.raf=0;let t=Math.min(.05,Math.max(.001,(e-(Q.last||e))/1e3));Q.last=e,e-Q.t>60&&(Q.vs*=Math.exp(-t/.05));let n=Math.min(1,Math.abs(Q.vs)/zt),r=Yt;Q.gv+=(196*(n-Q.g)-2*r*14*Q.gv)*t,Q.g+=Q.gv*t;let i=Math.abs(Q.g)>.001||Math.abs(Q.gv)>.001||Math.abs(Q.vs)>.01;i||(Q.g=Q.gv=Q.vs=0,Q.last=0),!J&&!U&&H(),i&&(Q.raf=requestAnimationFrame(Re))}let ze=0,Be=0,Ve=window.requestIdleCallback||(e=>setTimeout(e,200)),He=window.cancelIdleCallback||clearTimeout;function Ue(){clearTimeout(ze),He(Be),ze=setTimeout(()=>{Be=Ve(()=>{if(!D||J||U||O.current)return;let e=null,t=1/0,r=[];for(let i of n()){let n=i.el.getBoundingClientRect();if(!n.width||n.bottom<0||n.top>A.vh)continue;let a=O.project(i.key,i.n);O.firstStills&&O.firstStills(a);let o=Math.abs(n.top+n.height/2-A.vh/2);O.isReal&&O.isReal(a)&&r.push([o,a]),o<t&&(t=o,e=a)}let i=r.sort((e,t)=>e[0]-t[0]).map(([,e])=>e);e&&!i.some(t=>t.slug===e.slug)&&i.unshift(e),i.length=Math.min(i.length,3);let a=()=>{let e=i.shift();e&&(O.firstStills?O.firstStills(e):Promise.resolve()).then(()=>Ve(()=>{!D||J||U||O.current||we(e)||Te(e),a()},{timeout:1500}))};a()},{timeout:1500})},250)}window.addEventListener(`scroll`,()=>{if(D&&!J&&!U&&Ue(),!D||J||U)return;let e=performance.now(),t=window.scrollY;!r&&i()?(Q.t&&e-Q.t<120&&Q.y,Q.t&&e-Q.t<100&&(Q.vs=Q.vs*.6+.4*(t-Q.y)/Math.max(1,e-Q.t)),Q.y=t,Q.t=e,Q.raf||=requestAnimationFrame(Re)):(Q.t=0,Q.vs=0),H()},{passive:!0}),window.addEventListener(`resize`,()=>{D&&(M(),H())},{passive:!0});function We(e){k.raf=0;let t=k.current;if(!t||!D)return;let n=Math.min(Math.max((e-(k.lastT||e))/1e3,0),.05);k.lastT=e,t.alive||(k.ref=window.scrollY),k.shift.value=window.scrollY-k.ref;let r=!U&&!J&&i()&&Math.abs(k.shift.value)<.5;t.update(n,{allowed:r,textBox:{x:0,y:0,w:A.vw,h:A.vh},pr:A.dpr,k:1,vw:A.vw,vh:A.vh}),t.dirty&&!U&&!J&&H(),t.alive||e-k.lastMove<120?k.raf=requestAnimationFrame(We):k.lastT=0}let Ge=null;window.addEventListener(`pointermove`,e=>{if(!k.current||!D||e.pointerType&&e.pointerType!==`mouse`)return;let t=e.target&&e.target.closest?e.target.closest(`#room .card`):null;t!==Ge&&(Ge=t,t&&!U&&L.hover()),k.lastMove=performance.now(),k.raf||=requestAnimationFrame(We)},{passive:!0});function Ke(e){let t=Math.min(Math.max(e,0),1);t!==v&&(v=t,D&&!J&&!U&&H())}function qe(e,t,n,r){if(!D||J||U)return;let i=Math.round(n||Oe(`--cw`)),a=Math.round(r||Oe(`--ch`));i&&a&&F(O.project(e,t),i,a)}return{load:Le,draw:H,animate:G,prepare:De,open:Fe,close:Ie,setBurn:Ke,warm:qe,get ready(){return D},get busy(){return!!J},release(){J&&Me()}}}var en=3.5,tn=1,nn=`
uniform vec4 uRect;
uniform float uVW, uVH, uWob, uWobMax, curOn, curShift;
uniform sampler2D curTex;
uniform vec4 curBox;
varying vec2 vUv, vWin;
void main() {
  vUv = uv;
  vec2 P = vec2(uRect.x + uv.x * uRect.z, uRect.y + (1.0 - uv.y) * uRect.w);
  if (uWob > 0.0 && curOn > 0.0) {                 // (project-list.js VERT: the card's own mesh in the water)
    vec2 f = (P + vec2(0.0, curShift) - curBox.xy) / curBox.zw, fc = clamp(f, 0.0, 1.0);
    vec2 ef = 40.0 / curBox.zw;
    vec2 e2 = smoothstep(vec2(0.0), ef, fc) * smoothstep(vec2(0.0), ef, 1.0 - fc);
    vec2 rr = 48.0 / curBox.zw, q = vec2(fc.x, 1.0 - fc.y), acc = texture2D(curTex, q).xy * 2.0;
    for (int i = 0; i < 8; i++) {
      float a = 1.5707963 * float(i) + (i < 4 ? 0.0 : 0.7853982);
      acc += texture2D(curTex, clamp(q + rr * (i < 4 ? 1.0 : 0.5) * vec2(cos(a), sin(a)), 0.0, 1.0)).xy;
    }
    vec2 d = acc / 10.0 * uWob * e2.x * e2.y;
    float l = length(d);
    if (l > 1e-4) { float t = exp(-2.0 * l / uWobMax); d *= uWobMax * (1.0 - t) / (1.0 + t) / l; }
    P += d;
  }
  vWin = P;
  gl_Position = vec4(P.x / uVW * 2.0 - 1.0, 1.0 - P.y / uVH * 2.0, 0.0, 1.0);
}`,rn=`
uniform sampler2D uImg, curTex;
uniform vec4 curBox;
uniform vec2 uSize;
uniform float curOn, curShift;
varying vec2 vUv, vWin;
vec4 pic(vec2 uv) { return texture2D(uImg, clamp(uv, 0.0, 1.0)); }
void main() {
  vec4 tx = pic(vUv), c = tx;
  if (curOn > 0.0) {                               // (project-list.js FRAG: the picture seen through the water)
    vec2 f = (vWin + vec2(0.0, curShift) - curBox.xy) / curBox.zw;
    if (f.x >= 0.0 && f.y >= 0.0 && f.x <= 1.0 && f.y <= 1.0) {
      vec4 m = texture2D(curTex, vec2(f.x, 1.0 - f.y));
      vec2 dT = vec2(m.x, -m.y) / uSize, bT = vec2(m.z, -m.w) / uSize;
      float w = clamp(max(length(m.xy), length(m.zw)) / 0.75, 0.0, 1.0);
      vec2 ed = min(vUv, 1.0 - vUv) * uSize; w *= smoothstep(0.0, 24.0, min(ed.x, ed.y));
      vec4 sm = vec4(0.0);
      for (int i = 0; i < CUR_TAPS; i++) sm += pic(vUv - dT - bT * ((float(i) + 0.5) / float(CUR_TAPS) - 0.5));
      c = mix(tx, sm / float(CUR_TAPS), w);
    }
  }
  gl_FragColor = vec4(c.rgb * c.a, c.a);
}`;function an({targets:e,allowed:n,zIndex:i=42}){let o=window.matchMedia&&window.matchMedia(`(prefers-reduced-motion: reduce)`).matches,c=!!(window.matchMedia&&window.matchMedia(`(hover: hover) and (pointer: fine)`).matches);if(o||!c)return{stop(){},hide(){}};let l=null,u,h,g,_,v=0,b=0,S=0,C=null,w=null,T=!1,D=null,ee=new Map,O=document.createElement(`canvas`);O.style.cssText=`position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:${i};pointer-events:none;display:none`;function k(){if(l)return!0;try{l=new E({canvas:O,alpha:!0,premultipliedAlpha:!0,antialias:!0})}catch{return T=!0,!1}l.setClearColor(0,0),l.outputColorSpace=p,document.body.appendChild(O),u=new y,h=new r;let e={sigma:gt.sigma*kt.scale,maxD:gt.maxD*kt.scale,maxBlur:gt.maxBlur*kt.scale,margin:gt.margin*kt.scale,gain:gt.gain*kt.push,offAfter:tn};_=Dt({renderer:l,VERT:de,clock:()=>performance.now()/1e3,tune:e});let t=new a(new Uint8Array([0,0,0,0]),1,1);return t.needsUpdate=!0,_.uniforms.curTex.value=_.uniforms.curTex.value||t,g=new m(new f(1,1,64,96),new s({uniforms:{uRect:{value:new x},uVW:{value:1},uVH:{value:1},uWob:{value:en},uWobMax:{value:10},uImg:{value:t},uSize:{value:new se(1,1)},curShift:{value:0},..._.uniforms},defines:{CUR_TAPS:12},vertexShader:nn,fragmentShader:rn,depthTest:!1,depthWrite:!1,transparent:!0,blending:5,blendSrc:201,blendDst:205})),g.frustumCulled=!1,u.add(g),!0}function te(e){let n=e.src();if(!n)return null;let r=n.naturalWidth||n.width,i=n.naturalHeight||n.height;if(!r||!i||n.complete===!1)return null;let a=ee.get(n);if(!a){let e=new d(n);if(e.colorSpace=``,e.generateMipmaps=!1,e.minFilter=e.magFilter=t,e.premultiplyAlpha=!1,e.needsUpdate=!0,a={tex:e},ee.set(n,a),ee.size>6){let[e,t]=ee.entries().next().value;t.tex.dispose(),ee.delete(e)}}return a.tex}function ne(t,n){for(let r of e()){let e=r.el.getBoundingClientRect();if(t>=e.left&&t<=e.right&&n>=e.top&&n<=e.bottom&&e.width&&e.height)return r}return null}function re(e){w&&w!==e&&(w.el.style.visibility=``,w=null),e||(O.style.display=`none`)}function ie(e){if(v=0,T)return;let t=Math.min(Math.max((e-(b||e))/1e3,0),.05);b=e;let r=window.innerWidth,i=window.innerHeight,a=Math.min(window.devicePixelRatio||1,2),o=n();if(_.update(t,{allowed:o&&!!C,textBox:{x:0,y:0,w:r,h:i},pr:a,k:1,vw:r,vh:i}),!o)A();else{if(_.alive&&C){let e=te(C);if(e){l.getPixelRatio()!==a&&l.setPixelRatio(a);let t=l.getSize(new se);(t.x!==r||t.y!==i)&&l.setSize(r,i,!1);let n=C.el.getBoundingClientRect(),o=g.material.uniforms;o.uRect.value.set(n.left,n.top,n.width,n.height),o.uVW.value=r,o.uVH.value=i,o.uImg.value=e,o.uSize.value.set(n.width,n.height),o.uWobMax.value=10*r/1800,l.render(u,h),w!==C&&(re(C),w=C,C.el.style.visibility=`hidden`),O.style.display=`block`}}_.alive||e-S<120?v=requestAnimationFrame(ie):A()}}function A(){re(null),w&&=(w.el.style.visibility=``,null),b=0}let j=e=>{if(T||e.pointerType&&e.pointerType!==`mouse`)return;let t=ne(e.clientX,e.clientY),n=t&&t.el;n!==D&&(D=n,n&&L.hover()),(!t||_||k())&&_&&(t&&t!==C&&(w&&=(w.el.style.visibility=``,null),C=t),S=performance.now(),!v&&(t||_.alive)&&(v=requestAnimationFrame(ie)))};return window.addEventListener(`pointermove`,j,{passive:!0}),{hide(){A()},stop(){window.removeEventListener(`pointermove`,j),v&&cancelAnimationFrame(v),v=0,A(),C=null}}}var on=null,sn=new Promise(e=>{on=e});function cn(){if(!on)return;let e=on;on=null,document.documentElement.classList.add(`hero-in`),e()}var ln=()=>{window.scrollY>=window.innerHeight&&(window.removeEventListener(`scroll`,ln),cn())};window.addEventListener(`scroll`,ln,{passive:!0}),ln(),/^#project\//.test(location.hash)&&cn();var un=`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='96' height='96'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .2 0 0 0 0 .19 0 0 0 0 .17 1.4 0 0 0 -.45'/%3E%3C/filter%3E%3Crect width='96' height='96' filter='url(%23n)' opacity='.1'/%3E%3C/svg%3E")`,dn=[`even`,`wide-left`,`even`,`even`,`wide-right`,`even`,`even`],fn=/^#project\/([a-z]+)-(\d{2})$/;function pn({sets:e,count:t,wall:n,reducedMotion:r=!1,onOpen:i,onClose:a}){let o=document.createElement(`style`);o.textContent=`
  #pd { --pdbar: 58px; position: fixed; inset: var(--pdbar) 0 0 0; z-index: 40; overflow-y: auto; overscroll-behavior: contain;
    background: rgb(${R.join(`, `)}) var(--pd-plaster, none) repeat fixed 0 0 / 256px 256px;   /* the hero's light plaster (src/projects/plaster.js), fixed to the window as the room's stone was */
    color: rgba(29, 27, 24, 0.62); font: 400 12px/16.8px 'Geist', system-ui, sans-serif; letter-spacing: -0.24px; }
  #pd[hidden] { display: none; }
  /* (fahmi, Nov 29) the wall goes on up behind the bar: when the bar lifts on the close the page's wall is there, not
     the room. Only while the page is shown (hidden with it, and with .pd-closing once the close's picture has it) */
  #pd::before { content: ''; position: fixed; top: 0; left: 0; right: 0; height: var(--pdbar); background: inherit; pointer-events: none; }
  #pd.pd-closing, #pd.pd-closing * { visibility: hidden !important; pointer-events: none !important; }   /* closed, its pieces still being taken down */
  #pd { scrollbar-width: thin; scrollbar-color: #c4c1bd transparent; }   /* a thin light-grey scrollbar, on the plaster */
  #pd::-webkit-scrollbar { width: 6px; } #pd::-webkit-scrollbar-track { background: transparent; } #pd::-webkit-scrollbar-thumb { background: #c4c1bd; border-radius: 3px; }
  html.pd-open { overflow: hidden; }
  /* (Nov 29) the room's tab goes at the click (a short fade); the bar comes later, after the cover has grown */
  .gn-wrap { transition: opacity .2s ease; }
  html.pd-nav-off .gn-wrap { opacity: 0; }
  html.pd-nav-off .gn-wrap, html.pd-nav-off .gn-box { visibility: hidden !important; transition: opacity .2s ease, visibility 0s linear .2s; }
  #pd-bar[hidden] { display: none; }
  #pd-bar { position: fixed; top: 10px; left: 50%; transform: translateX(-50%); z-index: 41; width: min(407px, calc(100vw - 32px)); aspect-ratio: 740 / 110; }
  #pd-bar .gn-art { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
  #pd-bar button { position: absolute; top: 24.79%; height: 52.07%; width: 10.1%; display: grid; place-items: center; border: 0; margin: 0; padding: 0;
    background: none; color: #c9cbce; cursor: pointer; -webkit-tap-highlight-color: transparent; }
  #pd-bar .pd-back { left: 2.4%; }
  #pd-bar .pd-x { right: 2.4%; }
  #pd-bar button svg { filter: drop-shadow(0 .75px .5px rgba(0, 0, 0, .9)); }
  #pd-bar button { transition: color .2s ease; }
  #pd-bar button svg { transition: transform .14s ease; }
  #pd-bar button:hover { color: #fff; }
  #pd-bar button:hover svg { transform: translateY(-0.5px); }
  #pd-bar button:active svg { transform: translateY(1px) scale(0.94); transition-duration: .06s; }
  #pd-bar button:focus-visible { outline: none; }
  #pd-bar button:focus-visible svg { filter: drop-shadow(0 0 2.5px rgba(236, 238, 241, .95)); }
  #pd-bar h1 { position: absolute; left: 13%; right: 13%; top: 24.79%; height: 52.07%; margin: 0; display: flex; align-items: center; justify-content: center; }
  #pd-bar h1 span { font: 400 12px/1 'GFS Neohellenic', 'Iowan Old Style', Georgia, serif; letter-spacing: .6px; text-transform: uppercase; white-space: nowrap;
    color: transparent; -webkit-background-clip: text; background-clip: text; background-image: linear-gradient(#ffffff, #f1f1f1 55%, #c8c9cb);
    -webkit-text-stroke: .3px #141415; filter: drop-shadow(0 .75px .5px rgba(0, 0, 0, .9)); }
  #pd .pd-hero { position: relative; padding-top: var(--btop, 22.8vh); display: flex; justify-content: center; }   /* the image, 15% bigger than the card */
  #pd:not(.pd-story) .pd-hero { min-height: 100vh; box-sizing: border-box; }   /* (a page of a name and a cover: its first screen to itself, the footer and the next project below) */
  /* the overview beside the image (fahmi): the name, tags and facts on its left, the description and Visit site on its
     right, each centred on the image's height, 48 px from it (as the room's titles), up to 285 px wide */
  #pd .pd-side { position: absolute; top: var(--btop, 22.8vh); height: var(--bh, 48vh); box-sizing: border-box;
    width: min(285px, calc((100% - var(--bw, 51.5vw)) / 2 - 48px - 4vw)); display: flex; flex-direction: column; justify-content: center; }
  #pd .pd-l { right: calc(50% + var(--bw, 51.5vw) / 2 + 48px); }
  #pd .pd-r { left: calc(50% + var(--bw, 51.5vw) / 2 + 48px); align-items: flex-start; }
  #pd .pd-img { flex: none; width: var(--bw, 51.5vw); height: var(--bh, 48vh); transform-origin: 0 0; will-change: transform; }
  #pd .pd-img > * { display: block; width: 100%; height: 100%; }
  #pd .pd-img > .pd-small { position: absolute; inset: 0; }   /* during a move: the card's own picture (exact at the card's size) */
  #pd .pd-img { position: relative; }
  #pd .pd-img:not(.moving) > .pd-small, #pd .pd-img.moving > .pd-big { visibility: hidden; }
  #pd .pd-top { margin-top: var(--hgap, 8.2vh); padding: 0 4vw; }   /* the gallery: from 79.1% of the height, 4% sides, 2% gaps */
  #pd .pd-in { max-width: 1480px; margin: 0 auto; padding: 0 16px 16px; }
  #pd .pd-name { margin: 0; font: inherit; letter-spacing: 0.24px; color: rgba(29, 27, 24, 0.92); }
  #pd .ps-vh { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }   /* (read out: the name is the bar's, big at the top) */
  #pd .pd-tags { margin: 2px 0 28px; }
  #pd dl { margin: 0; }
  #pd dl div { display: grid; grid-template-columns: 80px 1fr; gap: 20px; padding: 20px 0; border-top: 1px solid rgba(29, 27, 24, 0.12); }
  #pd dl div:first-child { border-top: 0; padding-top: 0; }
  #pd dt, #pd dd { margin: 0; }
  #pd .pd-txt p { margin: 0 0 16px; }
  #pd .pd-pill { display: inline-block; padding: 4px 12px; border-radius: 14px; border: 1px solid rgba(29, 27, 24, 0.25); color: rgba(29, 27, 24, 0.78); text-decoration: none; }
  #pd .pd-pill { transition: border-color .25s ease, color .25s ease, background-color .25s ease, box-shadow .25s ease, transform .14s ease; }
  #pd .pd-pill:hover, #pd .pd-pill:focus-visible { border-color: rgba(29, 27, 24, 0.6); color: #1d1b18; transform: translateY(-1px); outline: none; }   /* (no white, no shadow) */
  #pd .pd-pill:active { transform: scale(0.96); border-color: rgba(29, 27, 24, 0.7); }
  #pd .pd-txt .pd-pill { margin-top: 40px; }
  #pd .pd-gal { display: grid; gap: 2vw; }
  #pd .pd-row { display: grid; grid-template-columns: 1fr 1fr; gap: 2vw; }
  #pd .pd-row.wide-left, #pd .pd-row.wide-right { aspect-ratio: 1480 / 592; }
  #pd .pd-row.wide-left { grid-template-columns: 993fr 475fr; }
  #pd .pd-row.wide-right { grid-template-columns: 475fr 993fr; }
  #pd .pd-tile { position: relative; box-sizing: border-box; border: 1.5px solid rgba(29, 27, 24, 0.14); }
  #pd .pd-row.even .pd-tile { aspect-ratio: 734 / 585; }
  #pd .pd-tile span { position: absolute; left: 14px; bottom: 12px; font-size: 12px; line-height: 1; color: rgba(29, 27, 24, 0.3); }
  /* the footer (fahmi's Figma 501:71): a full-width band, the line and the stone Let's Talk 16 px apart (the links row,
     .pd-links, is left out of the page for now: its rules stay for when it comes back) */
  #pd .pd-in.pd-foot { max-width: none; padding: 0; }
  #pd .pd-end { box-sizing: border-box; display: flex; justify-content: center; padding: 120px 24px 88px; background: #ecebe9; }
  #pd .pd-talk { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 12px 16px; text-align: center; }
  #pd .pd-talk > span { font: 400 12px/24px 'GFS Neohellenic', 'Iowan Old Style', Georgia, serif; letter-spacing: -0.24px; text-transform: uppercase; color: #1d1b18; }
  #pd .pd-links { display: flex; gap: 20px; }
  #pd .pd-links a { color: rgba(29, 27, 24, 0.5); text-decoration: none; }
  #pd .pd-links a:hover, #pd .pd-links a:focus-visible { color: rgba(29, 27, 24, 0.9); outline: none; }
  @media (max-width: 1199px) {                      /* no room beside the image: under it, side by side */
    #pd .pd-hero { display: grid; grid-template-columns: 1fr 1fr; justify-items: center; gap: 40px 48px; padding-left: 4vw; padding-right: 4vw; }
    #pd .pd-img { grid-column: 1 / -1; grid-row: 1; }
    #pd .pd-side { position: static; height: auto; width: min(285px, 100%); justify-content: flex-start; grid-row: 2; }
    #pd .pd-l { justify-self: end; } #pd .pd-r { justify-self: start; }
  }
  /* The story pages (fahmi's Figma: Beam 322:5, Bifrost 338:5): the About page's wall colour; the cover alone on the first screen, held
     while the scroll switches it for the intro in the home hero text's blotches, step for step (story-reveal.js; the
     first 0.8 screen of scroll; up rewinds it); then one fact per screen beside its visual, its line fading in once that screen is 40% in view;
     the rest of the visuals scattered with a caption each; the footer; pushing on past the end fills a ring that opens
     the next story. Sizes are his at 1440 px wide, scaled with the window (--u). */
  #pd.pd-story { --u: calc(100vw / 1440); background: #ecebe9; }
  #pd.pd-story .pd-hero { display: block; height: calc(200vh - 4px); padding: 0; }   /* (fahmi's Figma 501:16: the hero zone 1796 at 900 tall) */
  #pd.pd-story .pd-stick { position: sticky; top: 0; height: calc(100vh - var(--pdbar)); box-sizing: border-box; padding-top: var(--st); }
  #pd.pd-story .ps-cover { position: relative; width: var(--sw); height: var(--sh); margin: 0 auto; }
  #pd.pd-story .pd-img { width: 100%; height: 100%; }
  #pd .ps-gl { position: absolute; inset: 0; z-index: 5; display: block; width: 100%; height: 100%; pointer-events: none; }
  #pd .ps-intro { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; color: transparent; }   /* (read out; drawn on the canvas) */
  #pd .ps-intro p { margin: 0; }
  #pd .ps-visit { position: absolute; z-index: 6; box-sizing: border-box; border-radius: 21px; cursor: pointer; -webkit-tap-highlight-color: transparent; color: transparent; font-size: 0; text-decoration: none; visibility: hidden; pointer-events: none; }   /* (over the drawn pill) */
  #pd .ps-visit.on { visibility: visible; pointer-events: auto; }
  #pd .ps-visit:focus { outline: none; } #pd .ps-visit:focus-visible { outline: 2px solid rgba(29, 27, 24, 0.35); outline-offset: 2px; }   /* (its look: the drawn stone pill, story-reveal.js) */
  #pd.pd-story .pd-top { margin-top: 0; padding: 0; }
  /* (fahmi, Nov 25: "the breath space of the image, not per image per screen") the beats and rows in the page's flow,
     160 px clear from one visual's caption to the next visual (98 + 98 between beats, less the caption's 36 under its
     visual; the rows 196 apart), the line beside a visual centred on it; at the window's edges they slide in and out (scrubbed, below) */
  #pd .ps-beat { box-sizing: border-box; display: flex; align-items: center; justify-content: center; gap: calc(12 * var(--u)); padding: 98px calc(58 * var(--u)); }
  #pd .ps-beat, #pd .ps-row { will-change: transform, opacity; }
  #pd .ps-under, #pd .ps-pair { flex-direction: column; }
  #pd .ps-under { gap: 48px; }   /* (its line opens it, above the image) */
  #pd .ps-pair { gap: 56px; }
  #pd .ps-col { flex: 1 1 0; min-width: 0; display: flex; justify-content: center; }
  #pd .ps-two { display: flex; gap: calc(12 * var(--u)); }
  #pd .ps-item { position: relative; flex: none; width: min(calc(var(--w) * var(--u)), var(--wmax, 100vw)); }
  #pd .ps-right .ps-item, #pd .ps-left .ps-item { --wmax: calc((100vh - 124px) * var(--r)); }
  #pd .ps-under .ps-item { --wmax: calc((100vh - 300px) * var(--r)); }
  #pd .ps-pair .ps-item { --wmax: calc((100vh - 300px) * var(--r)); }
  #pd .ps-item > figure { width: 100%; }
  #pd.pd-story .pw-gal { --color-project: #f5f4f2; }   /* (a touch lighter than the wall, so each visual reads as one box: fahmi, Nov 24) */
  #pd.pd-story .pw-gal figure > .pw-still { display: none; }   /* (its stills were made for the grid's sizes: the panel until its live tile) */
  #pd .ps-cap { position: absolute; left: 0; top: calc(100% + 12px); margin: 0; white-space: nowrap; font: 400 12px/24px 'GFS Neohellenic', 'Iowan Old Style', Georgia, serif;
    letter-spacing: -0.02em; text-transform: uppercase; color: rgba(29, 27, 24, 0.5); }
  #pd .ps-line { margin: 0; width: max(var(--lw), 440px); max-width: 100%; font: 400 16px/24px 'GFS Neohellenic', 'Iowan Old Style', Georgia, serif; letter-spacing: 0;
    text-align: center; white-space: pre-line; color: rgb(29, 27, 24); }   /* (fahmi, Nov 24: it comes in in the hero text's blotches, core/blotch-reveal.js, not a fade) */
  #pd .ps-rows { display: flex; flex-direction: column; gap: 196px; padding: 98px 0 40px; }
  #pd .ps-row { display: flex; align-items: flex-start; }
  #pd .ps-row .ps-item { margin-left: calc(var(--ml) * var(--u)); }
  /* the next and previous projects (fahmi, Nov 25), the two ends alike: pushing on past the end drags the page up (and
     pulling on at the very top drags it down) against a resistance, at most PULL_TOP; the ring and the project's name
     slide in from the edge into the gap the page leaves, the ring filling; full, that project slides in. Nothing shows
     at rest. --pull: the page's move (px, + down); --ring-y, --ring-o: each ring's own */
  #pd > section, #pd > .pd-in { translate: 0 var(--pull, 0px); }
  #pd .ps-pull { position: fixed; left: 0; right: 0; margin: 0 auto; width: max-content; max-width: calc(100vw - 32px); z-index: 6; display: flex; flex-direction: row; align-items: center; gap: 10px; pointer-events: none;
    transform: translateY(var(--ring-y, 0px)); opacity: var(--ring-o, 0); }   /* (centred by its margins, the whole window wide to lay out in: one line on a phone too) */
  #pd .ps-prev { top: var(--pdbar); padding-top: 19.5px; --ring-y: -100%; }   /* (under the bar) */
  #pd .ps-next { bottom: 0; padding-bottom: 19.5px; --ring-y: 100%; }
  #pd .ps-pull-l { margin: 0; padding: 4px 0; border: 0; background: none; display: flex; align-items: baseline; gap: 8px; min-width: 0; white-space: nowrap; font: inherit; color: inherit; cursor: default; }   /* (one line, the ring at its left: (o) NEXT PROJECT · BEAM) */
  #pd .ps-pull-l b { min-width: 0; overflow: hidden; text-overflow: ellipsis; }   /* (a long name on a phone: cut short, never wrapped) */
  #pd .ps-pull-l span::after { content: '·'; margin-left: 8px; color: rgba(29, 27, 24, 0.35); }
  #pd .ps-pull-l span { font: 400 12px/16px 'GFS Neohellenic', 'Iowan Old Style', Georgia, serif; letter-spacing: 0.04em; text-transform: uppercase; color: rgba(29, 27, 24, 0.5); }
  #pd .ps-pull-l b { font: 400 12px/16px 'GFS Neohellenic', 'Iowan Old Style', Georgia, serif; letter-spacing: 0.04em; text-transform: uppercase; color: rgba(29, 27, 24, 0.88);
    transition: transform .2s ease; }
  /* the ring (fahmi's pick, Nov 29: Figma "Project pull · G × button" 594:216): a flat round button made like the bar's x
     (29 px, #ebe9e5, the same hairline shadow) with an arrow in it, down for the next, up for the previous; the dark
     ring fills around its edge from the top; full, the button is pressed (#e3e1dc) as that project opens */
  #pd .ps-pull-b { position: relative; flex: none; width: 29px; height: 29px; border-radius: 50%; display: grid; place-items: center;
    background: #ebe9e5; box-shadow: 0 0 0.5px rgba(0, 0, 0, 0.3), 0 1px 1.5px rgba(0, 0, 0, 0.05); color: #837e78; }
  #pd .ps-pull.full .ps-pull-b { background: #e3e1dc; color: #34312c; }
  #pd .ps-pull-r { position: absolute; inset: 0; display: block; transform: rotate(-90deg); }
  #pd .ps-pull-a { position: relative; display: block; }
  #pd .ps-pull circle { fill: none; stroke-width: 1.5; }
  #pd .ps-pull-t { stroke: rgba(29, 27, 24, 0.08); }
  #pd .ps-pull-f { stroke: #34312c; stroke-dasharray: 86.39; stroke-dashoffset: 86.39; }
  /* its bar (fahmi's Figma 501:16, Frame 1 508:1927): a 56 px band at the top, two panels on a darker base,
     2 px apart and 2 px clear of the page under them (the page starts at 58). Left: the project's number (a 20 px box)
     and name, cut short before the right panel; right: Visit site (once past the intro) and x, 24 px in, 12 apart.
     It fades in with the open and out with the close; its label and pills come in in the text's blotches */
  #pd-bar.pd-story { top: 0; left: 0; right: 0; transform: none; width: auto; aspect-ratio: auto; height: 58px; box-sizing: border-box; padding-bottom: 2px;
    display: flex; align-items: stretch; gap: 2px; background: #e0dfdd; transform: translateY(-100%); }
  /* (fahmi, Nov 29) it slides down from the top once the cover has grown (0.4 s, no overshoot), opaque the whole
     time; closing, it slides up first (0.25 s, ease in), the cover's close after it */
  #pd-bar.pd-story.pd-in { transform: none; transition: transform .4s cubic-bezier(.2, .7, .2, 1); }
  #pd-bar.pd-story.pd-out { transform: translateY(-100%); transition: transform .25s cubic-bezier(.4, 0, 1, 1); }
  #pd-bar.pd-story.pd-now { transition: none; }
  @media (prefers-reduced-motion: reduce) { #pd-bar.pd-story.pd-in, #pd-bar.pd-story.pd-out { transition: none; } }
  #pd-bar.pd-story h1 { position: static; left: auto; right: auto; top: auto; flex: 1 1 0; min-width: 0; height: auto; margin: 0; box-sizing: border-box; padding: 8px 60px 8px 24px;
    display: flex; align-items: center; justify-content: flex-start; gap: 4px; background: #ecebe9; border-radius: 0 0 4px 4px; }
  #pd-bar.pd-story h1 span { font: 400 16px/24px 'GFS Neohellenic', 'Iowan Old Style', Georgia, serif; letter-spacing: -0.32px; text-transform: uppercase; white-space: nowrap;
    color: #1d1b18; background: none; -webkit-text-stroke: 0; filter: none; }
  #pd-bar.pd-story h1 .pd-bar-n { flex: none; width: 20px; text-align: center; }
  #pd-bar.pd-story h1 .pd-bar-name { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
  #pd-bar.pd-story .pd-bar-r { position: static; flex: none; box-sizing: border-box; padding: 12px 24px; display: flex; align-items: center; gap: 0; background: #ecebe9; border-radius: 0 0 0 4px; }
  /* (fahmi, Nov 29) while Visit site is hidden the panel hugs the x alone (77 px, 61 on phones); when it turns on the
     panel widens to Visit + 12 + x in 0.3 s, ease-out, and back the same way. The pill sits in a one-track grid that
     grows 0fr -> 1fr, kept against the x (its 12 px as a margin) and clipped at the grid's left edge, so the x never moves */
  #pd-bar.pd-story .pd-bar-vw { display: grid; grid-template-columns: 0fr; justify-content: end; align-self: stretch; overflow: hidden; transition: grid-template-columns .3s cubic-bezier(0, 0, .2, 1); }
  #pd-bar.pd-story .pd-bar-vw.on { grid-template-columns: 1fr; }
  #pd-bar.pd-story .pd-bar-vi { min-width: 0; display: flex; align-items: center; justify-content: flex-end; }
  #pd-bar.pd-story .pd-bar-vi .pd-bar-visit { margin-right: 12px; }
  @media (prefers-reduced-motion: reduce) { #pd-bar.pd-story .pd-bar-vw { transition: none; } }
  #pd-bar.pd-story .pd-bar-visit { opacity: 0; visibility: hidden; pointer-events: none; transition: opacity 0.3s ease, visibility 0s linear 0.3s; }
  #pd-bar.pd-story .pd-bar-visit.on { opacity: 1; visibility: visible; pointer-events: auto; transition: opacity .3s ease, visibility 0s; }
  /* the close (Figma Bar pill 541:173, Close): flat, round, 29 px, two soft shadows, the 10 px x; pressed a shade darker */
  #pd-bar.pd-story .pd-x { position: relative; top: auto; right: auto; flex: none; width: 29px; height: 29px; padding: 0; border: 0; border-radius: 16px; display: grid; place-items: center;
    background: #ebe9e5; box-shadow: 0 0 0.5px rgba(0, 0, 0, 0.3), 0 1px 1.5px rgba(0, 0, 0, 0.05); color: #1d1b18; transition: none; }
  #pd-bar.pd-story .pd-x:hover { color: #1d1b18; }
  #pd-bar.pd-story .pd-x:active { background: #e3e1dc; }
  #pd-bar.pd-story .pd-x svg { filter: none; transform: none; transition: none; }
  /* (fahmi, Nov 29, his reference) hovered, a thin ring draws itself round the button clockwise from 12 (0.2 s); away,
     its end runs back to 12 (0.25 s), from wherever it is. The keyboard's focus shows it too. It never takes the pointer */
  #pd-bar.pd-story .pd-x-r { position: absolute; inset: 0; pointer-events: none; overflow: visible; }
  #pd-bar.pd-story .pd-x-r circle { fill: none; stroke: rgba(52, 49, 44, 0.45); stroke-width: 1; stroke-dasharray: 100 100; stroke-dashoffset: 100;
    stroke-opacity: 0; transition: stroke-dashoffset .25s cubic-bezier(.4, 0, .2, 1), stroke-opacity 0s linear .25s; }   /* (off once back at 12: no sliver at rest) */
  @media (hover: hover) { #pd-bar.pd-story .pd-x:hover .pd-x-r circle { stroke-dashoffset: 0; stroke-opacity: 1; transition: stroke-dashoffset .2s cubic-bezier(0, 0, .2, 1), stroke-opacity 0s; } }
  #pd-bar.pd-story .pd-x:focus-visible .pd-x-r circle { stroke-dashoffset: 0; stroke-opacity: 1; transition: stroke-dashoffset .2s cubic-bezier(0, 0, .2, 1), stroke-opacity 0s; }
  @media (prefers-reduced-motion: reduce) { #pd-bar.pd-story .pd-x-r circle { transition: none !important; } }
  #pd-bar.pd-story .pd-x-i .pd-x-s { visibility: hidden; }   /* (the two strokes: only while it turns in or out; at rest the one path, as drawn before) */
  #pd-bar.pd-story .pd-bar-visit:focus-visible, #pd-bar.pd-story .pd-x:focus-visible { outline: 2px solid rgba(29, 27, 24, 0.35); outline-offset: 2px; }
  #pd-bar.pd-story .pd-bar-visit:focus:not(:focus-visible), #pd-bar.pd-story .pd-x:focus:not(:focus-visible) { outline: none; }
  /* the stone pills (Figma Bar pill 541:173 Visit site, Let's Talk 541:183): a 1.5 px bevel (its gradient) round a face
     (its gradient, three soft lights, a faint grain, the label with a light under it, the inset shadows over it);
     Rest / Hover / Pressed, nothing moves on a press (fahmi). The intro's is drawn the same way (story-reveal.js) */
  .stone { --fh: 29px; --r: 16px; --ab: 173.79deg; --af: 174.16deg;
    --b0: #fbfaf8; --b1: #e3e1dc; --b1s: 45%; --b2: #ada9a1; --f0: #f5f4f1; --f1: #ecebe8; --f1s: 55%; --f2: #dedcd7;
    --g1: rgba(255, 255, 255, 0.2); --g2: rgba(143, 138, 128, 0.1); --g3: rgba(255, 255, 255, 0.35);
    --tc: #34312c; --ts: 0.4px 0.4px 0 rgba(255, 255, 255, 0.85);
    --sh: inset 0 -4px 5px rgba(0, 0, 0, 0.05), inset -0.75px -1.5px 1.6px rgba(0, 0, 0, 0.13), inset 0.5px 1px 0.6px rgba(255, 255, 255, 0.95);
    position: static; flex: none; box-sizing: border-box; display: inline-flex; align-items: flex-start; padding: 1.5px; border: 0; border-radius: var(--r);
    background: linear-gradient(var(--ab), var(--b0) 0%, var(--b1) var(--b1s), var(--b2) 100%); text-decoration: none; cursor: pointer; -webkit-tap-highlight-color: transparent; }
  .stone > span { position: relative; display: flex; align-items: center; justify-content: center; box-sizing: border-box; height: var(--fh); padding: 0 14px; border-radius: calc(var(--fh) / 2);
    background: ${un}, radial-gradient(100% 62.5% at 50% 100%, var(--g1), rgba(255, 255, 255, 0)), radial-gradient(62.5% 33.33% at 20% 36.67%, var(--g2), rgba(143, 138, 128, 0)),
      radial-gradient(55.56% 31.25% at 74.44% 62.5%, var(--g3), rgba(255, 255, 255, 0)), linear-gradient(var(--af), var(--f0) 0%, var(--f1) var(--f1s), var(--f2) 100%);
    font: 400 12px/24px 'GFS Neohellenic', 'Iowan Old Style', Georgia, serif; letter-spacing: -0.24px; text-transform: uppercase; white-space: nowrap; color: var(--tc); text-shadow: var(--ts); }
  .stone > span::after { content: ''; position: absolute; inset: 0; border-radius: inherit; box-shadow: var(--sh); pointer-events: none; }
  @media (hover: hover) { .stone:hover { --b0: #efeeeb; --b1: #dddbd6; --b2: #bdbab3; --f0: #ebeae7; --f1: #e4e3df; --f2: #d8d6d1;
    --g1: rgba(255, 255, 255, 0.12); --g2: rgba(143, 138, 128, 0.06); --g3: rgba(255, 255, 255, 0.21); --tc: #2b2925;
    --sh: inset -0.75px -1.25px 1.4px rgba(0, 0, 0, 0.11), inset 0.5px 1px 0.6px rgba(255, 255, 255, 0.6); } }
  .stone:active { --b0: #a9a59d; --b1: #d2d0ca; --b1s: 50%; --b2: #f7f6f3; --f0: #d4d2cd; --f1: #dddbd7; --f1s: 40%; --f2: #e5e4e0;
    --g1: rgba(255, 255, 255, 0.08); --g2: rgba(143, 138, 128, 0.04); --g3: rgba(255, 255, 255, 0.14); --tc: #837e78; --ts: 0.4px 1px 0 rgba(255, 255, 255, 0.85);
    --sh: inset -0.5px -1px 0.5px rgba(255, 255, 255, 0.5), inset 0.75px 2px 2.5px rgba(0, 0, 0, 0.26); }
  .stone:focus { outline: none; } .stone:focus-visible { outline: 2px solid rgba(29, 27, 24, 0.35); outline-offset: 2px; }
  .stone-talk { --fh: 31px; --r: 17px; --ab: 174.05deg; --af: 174.39deg; }
  /* (fahmi, Nov 25) the story's sections on a thin line at the left: one short mark a section, the one in view longer and
     dark, the count over them; a click scrolls there. Not over the cover's intro, not on phones */
  #ps-nav { position: fixed; left: 8px; top: calc(50% + 29px); z-index: 42; transform: translateY(-50%); display: flex; flex-direction: column; align-items: flex-start;
    opacity: 0; visibility: hidden; transition: opacity .35s ease, visibility 0s linear .35s; }
  #ps-nav.on { opacity: 1; visibility: visible; transition: opacity .35s ease, visibility 0s; }
  #ps-nav .ps-nav-n { margin: 0 0 8px; display: grid; font: 400 12px/14px 'GFS Neohellenic', 'Iowan Old Style', Georgia, serif; letter-spacing: 0; color: rgba(29, 27, 24, 0.4);
    font-variant-numeric: tabular-nums; }
  #ps-nav .ps-nav-n b { font-weight: 400; color: rgba(29, 27, 24, 0.85); }
  #ps-nav button { display: flex; align-items: center; width: 16px; height: 5px; margin: 0; padding: 0; border: 0; background: none; cursor: pointer; -webkit-tap-highlight-color: transparent; }
  #ps-nav button i { display: block; width: 8px; height: 1px; background: rgba(29, 27, 24, 0.25); transition: width .3s cubic-bezier(.2,.7,.2,1), background-color .3s ease; }
  #ps-nav button:hover i { width: 12px; background: rgba(29, 27, 24, 0.55); }
  #ps-nav button.cur i { width: 16px; background: rgba(29, 27, 24, 0.85); }
  #ps-nav button:focus-visible { outline: none; } #ps-nav button:focus-visible i { box-shadow: 0 0 0 1.5px rgba(29, 27, 24, 0.3); }
  @media (max-width: 759px) { #ps-nav { display: none; } }
  @media (max-width: 759px) {
    /* (phones: the same 56 px bar and 2 px strip, 16 px in) */
    #pd-bar.pd-story h1 { padding: 8px 16px; }
    #pd-bar.pd-story .pd-bar-r { padding: 12px 16px; }
    #pd .ps-beat { min-height: 0; padding: 50px 16px 14px; flex-direction: column; gap: 40px; }
    #pd .ps-left { flex-direction: column-reverse; }
    #pd .ps-two { flex-direction: column; gap: 56px; width: 100%; }
    #pd .ps-item, #pd .ps-row .ps-item { width: 100%; margin-left: 0; }
    #pd .ps-col { flex: none; }
    #pd .ps-rows { padding: 16px 16px 0; }
    #pd .ps-rows { gap: 100px; }
    #pd .ps-row { flex-direction: column; gap: 100px; }
  }
  @media (max-width: 759px) {
    #pd-bar { top: 2px; }
    #pd .pd-hero { grid-template-columns: minmax(0, 1fr); padding-left: 16px; padding-right: 16px; gap: 32px; }
    #pd .pd-side, #pd .pd-l, #pd .pd-r { justify-self: stretch; width: auto; grid-row: auto; }
    #pd .pd-txt .pd-pill { margin-top: 12px; }
    #pd .pd-row, #pd .pd-row.wide-left, #pd .pd-row.wide-right { grid-template-columns: minmax(0, 1fr); aspect-ratio: auto; }
    #pd .pd-row .pd-tile { aspect-ratio: 734 / 585; }
  }
`,o.textContent=o.textContent.replace(/#pd(?![-\w])/g,`:is(#pd, .pd-ghost)`),document.head.appendChild(o);let s=document.createElement(`div`);s.id=`pd`,s.hidden=!0,s.setAttribute(`role`,`dialog`),s.setAttribute(`aria-labelledby`,`pd-title`),document.body.appendChild(s);let c=null;(window.requestIdleCallback||setTimeout)(()=>{c=B(),c.toBlob(e=>{e&&s.style.setProperty(`--pd-plaster`,`url(${URL.createObjectURL(e)})`)})},{timeout:2e3});let l=document.createElement(`nav`);l.id=`pd-bar`,l.hidden=!0,l.setAttribute(`aria-label`,`Project`),document.body.appendChild(l);let u=e=>{l.hidden=!e,document.documentElement.classList.toggle(`pd-bar-on`,e),e||(l.classList.remove(`pd-in`,`pd-out`,`pd-now`),u.offAt=performance.now())},d=e=>document.documentElement.classList.toggle(`pd-nav-off`,e),f={at:jt*Mt+.1,slide:.4,up:.25},p={enter:0,carve:0},m=()=>{clearTimeout(p.enter),clearTimeout(p.carve),p.enter=p.carve=0},h=()=>l.querySelectorAll(`.pd-bar-visit, .pd-x, .pd-bar-l > span`);function g(e){if(m(),!e){l.classList.add(`pd-now`),l.classList.remove(`pd-out`),l.classList.add(`pd-in`);for(let e of h())re(e);l.offsetWidth,l.classList.remove(`pd-now`)}else l.classList.remove(`pd-out`),l.classList.add(`pd-in`)}let _=(e,t,n,r)=>i=>{if(i<=0)return 0;if(i>=1)return 1;let a=i;for(let t=0;t<8;t++){let t=3*e*a*(1-a)**2+3*n*a*a*(1-a)+a**3-i,r=3*e*(1-a)**2+6*(n-e)*a*(1-a)+3*(1-n)*a*a;if(Math.abs(t)<1e-5||!r)break;a=Math.min(1,Math.max(0,a-t/r))}return 3*t*a*(1-a)**2+3*r*a*a*(1-a)+a**3},v={at:f.at+.25,dur:.3,lag:.04,ease:_(.2,.7,.2,1)},y={dur:.2,ease:_(.4,0,1,1)};function b(e,t,n,r){let i=e&&e.querySelector(`.pd-x-i`);if(!i)return;let a=i.querySelector(`g`),o=i.querySelector(`.pd-x-all`),s=i.querySelectorAll(`.pd-x-s`);o.style.visibility=`hidden`,a.setAttribute(`transform`,`rotate(${t.toFixed(2)} 5 5)`),[n,r].forEach((e,t)=>{let n=s[t];n.style.visibility=e>.002?`visible`:`hidden`,n.style.strokeDasharray=`${(2*e).toFixed(4)} 2`,n.style.strokeDashoffset=(-(1-e)).toFixed(4)})}function x(e,t){let n=e&&e.querySelector(`.pd-x-i`);if(n){e.__xr&&=(cancelAnimationFrame(e.__xr),0),n.querySelector(`g`).removeAttribute(`transform`),n.querySelector(`.pd-x-all`).style.visibility=t?``:`hidden`;for(let e of n.querySelectorAll(`.pd-x-s`))e.style.visibility=``}}function S(e,t){if(!e)return;if(e.__xr&&cancelAnimationFrame(e.__xr),r){x(e,t===`in`);return}let n=0,i=r=>{n||=r;let a=(r-n)/1e3;if(t===`in`){let t=Math.min(1,a/v.dur),n=v.ease(Math.min(1,a/(v.dur-v.lag))),r=v.ease(Math.max(0,Math.min(1,(a-v.lag)/(v.dur-v.lag))));if(t>=1){e.__xr=0,x(e,!0);return}b(e,-90*(1-v.ease(t)),n,r)}else{let t=Math.min(1,a/y.dur),n=y.ease(t);if(t>=1){e.__xr=0,x(e,!1);return}b(e,90*n,1-n,1-n)}e.__xr=requestAnimationFrame(i)};e.__xr=requestAnimationFrame(i)}let C=()=>58,w=n=>{let r=fn.exec(n||``);if(!r)return null;let i=e.find(([e])=>e===r[1]),a=+r[2];return i&&a>=1&&a<=(typeof t==`function`?t(i[0]):t)?{key:i[0],label:i[1],tab:i[2],n:a,slug:`${i[0]}-${r[2]}`}:null},E=e=>String(e).padStart(2,`0`),D=e=>String(e).replace(/[&<>"]/g,e=>({"&":`&amp;`,"<":`&lt;`,">":`&gt;`,'"':`&quot;`})[e]),ee=e=>{let t=ke(e.slug);return t?t.title:`${e.label} ${E(e.n)}`},O=e=>{let t=e&&ke(e.slug);return t&&t.story?t:null};function k(e){let t=window.innerWidth,n=window.innerHeight;if(O(e)){let e=t<760,r=e?t-32:Math.round(Math.max(240,Math.min(t*836/1440,(n-195-54)*4/3)));(t-r)%2&&--r;let i=Math.round(r*3/4),a=Math.round(C()+(n-C()-i)/2);return{w:r,h:i,top:e||(n-C()-i)/2>=54?a:195}}return{w:Math.round(he(`--bw`)||t*.515),h:Math.round(he(`--bh`)||n*.48),top:he(`--btop`)+C()}}let te=e=>{let t=k(e);s.style.setProperty(`--sw`,t.w+`px`),s.style.setProperty(`--sh`,t.h+`px`),s.style.setProperty(`--st`,t.top-C()+`px`)};function ne(e){let t=D(ee(e)),n=ke(e.slug),r=n&&n.url;l.classList.add(`pd-story`),l.classList.remove(`ps-on`,`inv`),l.innerHTML=`<h1 id="pd-title" class="pd-bar-l"><span class="pd-bar-n">${E(e.n)}</span><span class="pd-bar-name">${t}</span></h1>
        <div class="pd-bar-r">${r?`<span class="pd-bar-vw"><span class="pd-bar-vi"><a class="pd-bar-visit stone" href="${D(r)}" target="_blank" rel="noopener noreferrer" aria-label="Visit the ${t} site (opens in a new tab)"><span>Visit site</span></a></span></span>`:``}<button type="button" class="pd-x" aria-label="Close project (Esc)"><svg class="pd-x-r" width="29" height="29" viewBox="0 0 29 29" aria-hidden="true"><circle cx="14.5" cy="14.5" r="13.75" pathLength="100" transform="rotate(-90 14.5 14.5)"/></svg><svg class="pd-x-i" width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden="true"><g><path class="pd-x-all" d="M1.66667 1.66667L8.33333 8.33333M8.33333 1.66667L1.66667 8.33333" stroke-width="1.1667" stroke-linecap="round" stroke="currentColor"/><path class="pd-x-s" d="M1.66667 1.66667L8.33333 8.33333" pathLength="2" stroke-width="1.1667" stroke-linecap="round" stroke="currentColor"/><path class="pd-x-s" d="M8.33333 1.66667L1.66667 8.33333" pathLength="2" stroke-width="1.1667" stroke-linecap="round" stroke="currentColor"/></g></svg></button></div>`,l.querySelector(`.pd-x`).onclick=()=>xt()}let ie=(e,n)=>{let r=typeof t==`function`?t(e.key):t,i=t=>`${e.key}-${E(t)}`,a=[];for(let e=1;e<=r;e++)a.push(e);if(Y(i(e.n))&&(a=a.filter(e=>Y(i(e)))),a.length<2)return null;let o=a.indexOf(e.n);return w(`#project/`+i(a[((o+n)%a.length+a.length)%a.length]))},A=e=>`<span class="ps-pull-b"><svg class="ps-pull-r" viewBox="0 0 29 29" width="29" height="29" aria-hidden="true"><circle class="ps-pull-t" cx="14.5" cy="14.5" r="13.75"/><circle class="ps-pull-f" cx="14.5" cy="14.5" r="13.75"/></svg><svg class="ps-pull-a" width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden="true"><path d="${e}" stroke="currentColor" stroke-width="1.1667" stroke-linecap="round" stroke-linejoin="round"/></svg></span>`;function j(e){let t=ie(e,1),n=ie(e,-1);return(t?`<div class="ps-pull ps-next" aria-hidden="true">${A(`M5 1.8V8.2M2 5.2L5 8.2L8 5.2`)}<p class="ps-pull-l"><span>Next project</span><b>${D(ee(t))}</b></p></div>`:``)+(n?`<div class="ps-pull ps-prev" aria-hidden="true">${A(`M5 8.2V1.8M2 4.8L5 1.8L8 4.8`)}<p class="ps-pull-l"><span>Previous project</span><b>${D(ee(n))}</b></p></div>`:``)}function M(e){xe(),Qe();let t=0,n=()=>`<div class="pd-tile"><span>Image ${E(++t)}</span></div>`,r=ke(e.slug),i=D(ee(e));if(s.classList.toggle(`pd-story`,!!(r&&r.story)),r&&r.story){ae(e,r,i);return}let a=r&&Q(e.slug),o=r?a?`<section class="pd-top pw-gal" aria-label="Gallery">${a}</section>`:``:`<section class="pd-gal pd-top" aria-label="Gallery">${dn.map(e=>`<div class="pd-row ${e}">${n()}${n()}</div>`).join(``)}</section>`,c=r?(r.details||[]).map(({label:e,lines:t})=>`<div><dt>${D(e)}</dt><dd>${t.map(D).join(`<br>`)}</dd></div>`).join(``):`<div><dt>Year</dt><dd>2026</dd></div>
              <div><dt>Type</dt><dd>Project type</dd></div>
              <div><dt>Role</dt><dd>Role + Role</dd></div>
              <div><dt>Deliverables</dt><dd>Deliverable · Deliverable · Deliverable · Deliverable</dd></div>`,l=r?`${(r.description||[]).map(e=>`<p>${D(e)}</p>`).join(``)}
            ${r.url?`<a class="pd-pill" href="${D(r.url)}" target="_blank" rel="noopener noreferrer" aria-label="Visit the ${i} site (opens in a new tab)">Visit site ↗</a>`:``}`:`<p>A short description of the project: what it is, and who it is for.</p>
            <p>A second line on what it helps people do, and what the work covered.</p>
            <a class="pd-pill" href="#">Visit site ↗</a>`;s.innerHTML=`
      <section class="pd-hero" aria-label="Overview">
        <div class="pd-side pd-l">
          <p class="pd-name">${i}</p>
          <p class="pd-tags">${r?D(r.category||``):`Tag · Tag · Tag · Tag`}</p>
          <dl>
            ${c}
          </dl>
        </div>
        <div class="pd-img" role="img" aria-label="${i}"></div>
        <div class="pd-side pd-r pd-txt">
          ${l}
        </div>
      </section>
      ${o}
      <div class="pd-in pd-foot">
        <footer class="pd-end">
          <div class="pd-talk"><span>Have something you want to discuss?</span><a class="pd-talk-btn stone stone-talk" href="https://t.me/fahmiauliya" target="_blank" rel="noopener"><span>Let’s Talk</span></a></div>
        </footer>
      </div>
      ${j(e)}`,s.querySelector(`.pd-img`).appendChild(ve(e)),r&&We(s.querySelector(`section.pw-gal`),e.slug);for(let e of s.querySelectorAll(`a[href="#"]`))e.onclick=e=>e.preventDefault()}function ae(e,t,n){te(e),t.story;let r=t.url?`<a class="ps-visit" href="${D(t.url)}" target="_blank" rel="noopener noreferrer" aria-label="Visit the ${n} site (opens in a new tab)">Visit site ↗</a>`:``;s.innerHTML=`
      <section class="pd-hero" aria-label="Overview">
        <div class="pd-stick"><div class="ps-cover">
          <div class="pd-img" role="img" aria-label="${n}"></div>
          <div class="ps-intro">${(t.description||[]).map(e=>`<p>${D(e)}</p>`).join(``)}</div>${r}
        </div></div>
      </section>
      <section class="pd-top pw-gal ps-gal" aria-label="The story">${Le(e.slug)||``}</section>
      <div class="pd-in pd-foot">
        <footer class="pd-end">
          <div class="pd-talk"><span>Have something you want to discuss?</span><a class="pd-talk-btn stone stone-talk" href="https://t.me/fahmiauliya" target="_blank" rel="noopener"><span>Let’s Talk</span></a></div>
        </footer>
      </div>
      ${j(e)}`,s.querySelector(`.pd-img`).appendChild(ve(e)),We(s.querySelector(`section.pw-gal`),e.slug);for(let e of s.querySelectorAll(`a[href="#"]`))e.onclick=e=>e.preventDefault()}let oe={},N=new Map,se=(e,t)=>{let n=k(t?{slug:t}:null),r=n.w||window.innerWidth*.92,i=n.h||r/2.08,[a,o]=t&&ke(t)&&ke(t).cover||[806,706],s=Math.round(a*Math.max(r/a,i/o)*Math.min(window.devicePixelRatio||1,2));return e.find(e=>e>=s)||e[e.length-1]},ce=e=>{let t=oe[e];return Array.isArray(t)?`/projects/${e}/cover-${se(t,e)}.webp`:`/projects/${e}/cover.webp`},P=e=>{let t=ce(e),n=N.get(e);if(n&&n.dataset.src===t)return Promise.resolve();let r=new Image;return r.dataset.src=t,r.src=t,r.decode().then(()=>{N.set(e,r);for(let t of[...I.keys()])t.startsWith(e+`-`)&&I.delete(t)},()=>{n||delete oe[e]})},F=sn.then(()=>fetch(`/projects/covers.json`)).then(e=>e.ok?e.json():{}).then(e=>(oe=e||{},Promise.all(Object.keys(oe).map(P))),()=>{});F.then(()=>(window.requestIdleCallback||setTimeout)(()=>{for(let e of Ae)Ge(e,{first:!0})},{timeout:3e3}));let le=0;window.addEventListener(`resize`,()=>{clearTimeout(le),le=setTimeout(()=>{for(let e of Object.keys(oe))Array.isArray(oe[e])&&P(e)},400)},{passive:!0});let I=new Map;function ue(e,t,n,r){let i=N.get(e.slug);if(!i)return null;let a=`${e.slug}-${t}x${n}@${r}`;if(I.has(a))return I.get(a);let o=document.createElement(`canvas`);o.width=Math.round(t*r),o.height=Math.round(n*r);let s=o.getContext(`2d`);s.imageSmoothingQuality=`high`;let c=ke(e.slug);if(c&&c.cover){let e=De(c.cover,t,n,r),a=c.cover[0]*e.s*r/i.naturalWidth;s.fillStyle=c.panel||`#fafafa`,s.fillRect(0,0,o.width,o.height),s.drawImage(i,e.x,e.y,i.naturalWidth*a,i.naturalHeight*a)}else{let e=Math.max(o.width/i.naturalWidth,o.height/i.naturalHeight),t=i.naturalWidth*e,n=i.naturalHeight*e;s.drawImage(i,(o.width-t)/2,(o.height-n)/2,t,n)}return I.size>12&&I.clear(),I.set(a,o),o}function de(e){return()=>(e=e*1664525+1013904223>>>0,e/4294967296)}function fe(t,n,r){let i=de(e.findIndex(([e])=>e===t.key)*97+t.n*7919+13);return i(),i(),{cx:n*(.28+.44*i()),cy:r*(.25+.4*i()),rad:Math.max(n,r)*(.32+.22*i()),ang:(i()-.5)*1.6,sq:.55+.35*i()}}let z=null;function pe(e,t){if(!H.naturalWidth)return null;let n=Math.round(H.naturalWidth*e/H.naturalHeight*t),r=Math.round(e*t);if(z&&z.width===n&&z.height===r)return z;let i=document.createElement(`canvas`);i.width=n,i.height=r;let a=i.getContext(`2d`);return a.imageSmoothingQuality=`high`,a.drawImage(H,0,0,n,r),z=i}let me=new Map;function V(e,t,n,r){let i=`${e.slug}-${t}x${n}@${r}`;if(me.has(i))return me.get(i);let a=document.createElement(`canvas`);a.width=Math.round(t*r),a.height=Math.round(n*r);let o=a.getContext(`2d`);o.fillStyle=`#1b1b1b`,o.fillRect(0,0,a.width,a.height);let s=pe(n,r);if(s){let e=(a.width-s.width)/2;for(e-=Math.ceil(e/s.width)*s.width,e=Math.round(e);e<a.width;e+=s.width)o.drawImage(s,e,0)}o.setTransform(r,0,0,r,0,0);let c=fe(e,t,n);o.save(),o.translate(c.cx,c.cy),o.rotate(c.ang),o.scale(1,c.sq);let l=o.createRadialGradient(0,0,0,0,0,c.rad);l.addColorStop(0,`rgba(255, 255, 255, 0.125)`),l.addColorStop(.35,`rgba(255, 255, 255, 0.075)`),l.addColorStop(.7,`rgba(255, 255, 255, 0.022)`),l.addColorStop(1,`rgba(255, 255, 255, 0)`),o.globalCompositeOperation=`lighter`,o.fillStyle=l,o.fillRect(-c.rad,-c.rad/c.sq,2*c.rad,2*c.rad/c.sq),o.restore(),o.globalCompositeOperation=`source-over`;let u=o.createRadialGradient(t/2,n/2,Math.min(t,n)*.35,t/2,n/2,Math.hypot(t,n)*.6);return u.addColorStop(0,`rgba(0, 0, 0, 0)`),u.addColorStop(1,`rgba(0, 0, 0, 0.32)`),o.fillStyle=u,o.fillRect(0,0,t,n),me.size>40&&me.clear(),me.set(i,a),a}let he=e=>parseFloat(getComputedStyle(document.documentElement).getPropertyValue(e))||0;function ge(e,t,n,r){return ue(e,t,n,r)||V(e,t,n,r)}function _e(e,t){let n=document.createElement(`canvas`);return n.width=e.width,n.height=e.height,n.getContext(`2d`).drawImage(e,0,0),n.className=t,n}function ve(e){let t=Math.min(window.devicePixelRatio||1,2),n=document.createDocumentFragment(),r=k(e);return n.appendChild(_e(ge(e,r.w,r.h,t),`pd-big`)),n.appendChild(_e(ge(e,Math.round(he(`--cw`)||window.innerWidth*.448),Math.round(he(`--ch`)||window.innerHeight*.418),t),`pd-small`)),n}let H=new Image,U=Promise.resolve();n&&(U=sn.then(()=>(H.src=n,H.decode())).catch(()=>{}));let W=e=>{let t=/rgba?\(([^)]+)\)/.exec(e||``);if(!t)return null;let n=t[1].split(/[ ,/]+/).filter(Boolean).map(Number);return n.length<4?[...n,1]:n},ye=()=>{let e=[],t=document.createTreeWalker(s,NodeFilter.SHOW_ELEMENT,{acceptNode(e){if(e.classList.contains(`pd-live`)||e.classList.contains(`ps-gl`)||e.classList.contains(`ps-pull`))return NodeFilter.FILTER_REJECT;let t=e.parentElement&&e.parentElement.closest(`section.pw-gal figure`);return t&&(e.parentElement!==t||!e.classList.contains(`beam-visual-preview`)&&!e.classList.contains(`pw-still`))?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT}});for(;t.nextNode();)e.push(t.currentNode);return e};function be(e,t,{live:n=!1,scale:r=0,noImage:i=!1}={}){let a=window.innerWidth,o=window.innerHeight,l=r||Math.min(window.devicePixelRatio||1,2);n||(M(e),s.style.visibility=`hidden`,s.hidden=!1,s.scrollTop=0),(t.width!==Math.round(a*l)||t.height!==Math.round(o*l))&&(t.width=Math.round(a*l),t.height=Math.round(o*l));let u=t.getContext(`2d`);u.setTransform(l,0,0,l,0,0),u.fillStyle=`rgb(${R.join(`,`)})`,u.fillRect(0,0,a,o);let d=!!O(e);if(d&&(u.fillStyle=`#ecebe9`,u.fillRect(0,0,a,o)),c&&!d)for(let e=0;e<o;e+=256)for(let t=0;t<a;t+=256)u.drawImage(c,t,e,256,256);let f=(e,t,n)=>{let r=t.borderTopLeftRadius.endsWith(`%`)?e.width*parseFloat(t.borderTopLeftRadius)/100:parseFloat(t.borderTopLeftRadius)||0;u.beginPath(),u.roundRect(e.left+n/2,e.top+n/2,e.width-n,e.height-n,Math.max(0,Math.min(r-n/2,(e.height-n)/2)))};for(let t of ye()){if(i&&t.closest(`.pd-img`))continue;let n=t.getBoundingClientRect();if(!n.width||n.bottom<-2||n.top>o+2)continue;let r=getComputedStyle(t),s=W(r.backgroundColor);s&&s[3]>0&&(u.fillStyle=r.backgroundColor,f(n,r,0),u.fill());let c=[r.borderTopWidth,r.borderRightWidth,r.borderBottomWidth,r.borderLeftWidth].map(parseFloat);if(c.every(e=>e>0)&&c.every(e=>e===c[0])?(u.strokeStyle=r.borderTopColor,u.lineWidth=c[0],f(n,r,c[0]),u.stroke()):c[0]>0&&(u.fillStyle=r.borderTopColor,u.fillRect(n.left,n.top,n.width,c[0])),t.tagName===`CANVAS`||t.tagName===`IMG`){let r=t.tagName===`CANVAS`?t.dataset.slug?ue(e,a,o,Math.min(window.devicePixelRatio||1,2))||V(e,a,o,Math.min(window.devicePixelRatio||1,2)):t:t.classList.contains(`pw-still`)&&Ue(t.getAttribute(`src`))||t,i=r.naturalWidth||r.width,s=r.naturalHeight||r.height;if(i&&s){let e=Math.max(n.width/i,n.height/s),t=i*e,a=s*e;u.save(),u.beginPath(),u.rect(n.left,n.top,n.width,n.height),u.clip(),u.drawImage(r,n.left+(n.width-t)/2,n.top+(n.height-a)/2,t,a),u.restore()}}for(let e of t.childNodes){if(e.nodeType!==3||!e.textContent.trim())continue;u.font=r.font,u.fillStyle=r.color,u.textBaseline=`alphabetic`,`letterSpacing`in u&&(u.letterSpacing=r.letterSpacing===`normal`?`0px`:r.letterSpacing);let t=u.measureText(`Hg`).fontBoundingBoxAscent,n=e.textContent,i=document.createRange();for(let r of n.matchAll(/\S+/g)){i.setStart(e,r.index),i.setEnd(e,r.index+r[0].length);let n=i.getClientRects()[0];!n||n.bottom<0||n.top>o||u.fillText(r[0],n.left,n.top+t)}}}return n||(s.hidden=!0,s.style.visibility=``,s.innerHTML=``),t}let G=null,K=e=>{let t=ke(e.slug);t&&t.cover&&Ye(e.slug).catch(()=>{})};function q(e){let t=ke(e.slug);if(!t||!t.cover)return;let n=G={slug:e.slug};requestAnimationFrame(()=>Ye(e.slug).then(({m:r,parts:i})=>requestAnimationFrame(()=>{if(G!==n||!$||$.slug!==e.slug)return;n.ctl=r.createLive({parts:i,coverBox:s.querySelector(`.pd-img`),size:t.cover,place:De,panel:t.panel,gallery:s.querySelector(`section.pw-gal`),scroller:s});let a=n.ctl.box;a.style.visibility=`hidden`,Promise.all([...a.querySelectorAll(`img`)].map(e=>e.decode().catch(()=>{}))).then(()=>requestAnimationFrame(()=>{G===n&&(a.style.visibility=``,n.ctl.release())}))})).catch(e=>console.warn(`project pieces failed to load`,e)))}function xe(){if(!G)return;let e=G;G=null,e.ctl&&e.ctl.destroy(),s.classList.remove(`pd-closing`)}let Se=null,Ce=null,we=()=>{Se&&Se.set(s.scrollTop/(.8*window.innerHeight))},Te=1e3,Ee=e=>140*(1-(1-e)*(1-e)),Oe=e=>1-Math.sqrt(Math.max(0,1-e/140)),J=e=>({dir:e,v:0,ring:null,armed:!1,last:0,prev:0,edgeAt:0,input:0,hold:Te,settle:null,goal:null,t:0,raf:0}),X={next:J(1),prev:J(-1)},Z={going:!1,touch:!1,ty:0,lock:0},je=()=>s.scrollTop+s.clientHeight>=s.scrollHeight-2,Me=()=>s.scrollTop<=0;function Ne(e,t){let n=e.v;e.v=Math.max(0,Math.min(1,t)),e.v>0&&!e.snd&&n===0&&(e.snd=L.pull()),e.snd&&(e.v>0?e.snd.set(e.v):(e.snd.release(),e.snd=null));let i=e=>r?0:140*(1-(1-e.v)*(1-e.v));if(s.style.setProperty(`--pull`,(i(X.prev)-i(X.next)).toFixed(1)+`px`),!e.ring)return;let a=e.ring.offsetHeight||90,o=i(e),c=r?e.v>0?0:a:Math.max(0,a-o);e.ring.style.setProperty(`--ring-y`,(e.dir<0?-c:c).toFixed(1)+`px`),e.ring.style.setProperty(`--ring-o`,Math.min(1,e.v*2.5).toFixed(3)),e.ring.querySelector(`.ps-pull-f`).style.strokeDashoffset=(86.39*(1-e.v)).toFixed(2),e.ring.classList.toggle(`full`,e.v>=1)}function Pe(e,t){if(e.raf=0,Z.going||!e.ring)return;let n=e.t?Math.min(1/20,(t-e.t)/1e3):1/60;if(e.t=t,e.goal!==null){let t=Ee(e.v),r=Ee(e.goal),i=t+(r-t)*(1-Math.exp(-n/.06));Math.abs(r-i)<.3?(Ne(e,e.goal),e.goal=null):Ne(e,Oe(i))}else if(!Z.touch&&t-e.input>e.hold){if(!e.settle){e.snd&&=(e.snd.release(),null);let n=Ee(e.v);e.settle={off:n,t0:t,dur:250+200*n/140}}let n=Math.min(1,(t-e.settle.t0)/e.settle.dur),r=1-(1-n)**3;Ne(e,n>=1?0:Oe(e.settle.off*(1-r)))}e.v>0?e.raf=requestAnimationFrame(t=>Pe(e,t)):(e.t=0,e.armed=!1,e.settle=null,e.goal=null)}function Fe(e,t){!Z.going&&e.ring&&(e.input=performance.now(),e.hold=150,e.settle=null,e.goal=Math.max(0,(e.goal===null?e.v:e.goal)+t),e.raf||=(e.t=0,requestAnimationFrame(t=>Pe(e,t))))}function Ie(e,t,n=Te){!Z.going&&e.ring&&(e.input=performance.now(),e.hold=n,e.settle=null,e.goal=null,Ne(e,e.v+t),e.v<=0?e.armed=!1:e.v>=1?(e.snd&&=(e.snd.complete(),null),Z.going=!0,setTimeout(()=>Re(e.dir),180)):e.v>0&&!e.raf&&(e.t=0,e.raf=requestAnimationFrame(t=>Pe(e,t))))}function Re(e){let t=$&&ie($,e);if(!t||s.hidden){Z.going=!1,Ne(X.next,0),Ne(X.prev,0);return}let n=pt,i=s.clientHeight||window.innerHeight,a=null,o=null,c=0;if(!r){c=parseFloat(s.style.getPropertyValue(`--pull`))||0,document.documentElement.classList.add(`project-vt-close`),a=document.createElement(`div`),a.className=s.className.replace(`pd-closing`,``)+` pd-ghost`,a.style.cssText=s.style.cssText,a.style.setProperty(`--pull`,`0px`),a.style.overflow=`hidden`,a.style.pointerEvents=`none`,a.setAttribute(`aria-hidden`,`true`);let e=s.scrollTop;for(let e of[...s.childNodes])e.classList&&e.classList.contains(`ps-pull`)||a.appendChild(e);document.body.appendChild(a),a.scrollTop=e,a.style.transform=`translate3d(0, ${Math.round(c)}px, 0)`,o=G,G=null}xt({fromHistory:!0,animate:!1}),history.replaceState(n?{pd:t.slug}:null,``,`#project/`+t.slug),yt(t,{push:!1}),pt=n,s.style.overflowY=`hidden`,clearTimeout(Re.hold);let l=()=>{document.documentElement.classList.remove(`project-vt-close`),a&&a.remove(),o&&o.ctl&&o.ctl.destroy(),s.style.transform=``,Z.lock=performance.now()+700,Z.rested=!1,st=performance.now()+1500,Re.hold=setTimeout(()=>{s.style.overflowY=``},300)};if(!a){l();return}Z.going=!0,Re.busy=!0;let u=0,d=-e*i,f=e=>e<.5?4*e*e*e:1-(-2*e+2)**3/2,p=t=>{u||=t;let n=Math.min(1,(t-u)/800),r=Math.round(c+(d-c)*f(n));a.style.transform=`translate3d(0, ${r}px, 0)`,s.style.transform=n<1?`translate3d(0, ${r+e*(i-1)}px, 0)`:``,n<1?requestAnimationFrame(p):(Z.going=!1,Re.busy=!1,l())};s.style.transform=`translate3d(0, ${Math.round(c)+e*(i-1)}px, 0)`,requestAnimationFrame(()=>requestAnimationFrame(p))}function ze(e,t,n,r,i,a){a?(e.edgeAt||=n,e.v>0&&e.armed?Ie(e,t/520):n<Z.lock||!Z.rested?e.armed=!1:(e.armed||=r>140&&n-e.edgeAt>40||n-e.edgeAt>300&&t>i+.5,e.armed&&Ie(e,t/520))):(e.v===0&&(e.armed=!1),e.edgeAt=0)}s.addEventListener(`wheel`,e=>{if(!$||Z.going)return;let t=performance.now(),n=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?window.innerHeight:1),r=t-(X.next.last||0),i=X.next.prev;X.next.last=X.prev.last=t,X.next.prev=n,X.prev.prev=-n,r>350&&t>Z.lock&&(Z.rested=!0);let a=X.next,o=X.prev;n>0?(o.v>0?Fe(o,-n/260):o.armed=!1,ze(a,n,t,r,i,je())):n<0&&(a.v>0?Fe(a,n/260):a.armed=!1,ze(o,-n,t,r,-i,Me()))},{passive:!0}),s.addEventListener(`touchstart`,e=>{Z.touch=!0,Z.ty=e.touches[0].clientY},{passive:!0}),s.addEventListener(`touchmove`,e=>{if(!$||Z.going||performance.now()<Z.lock)return;let t=e.touches[0].clientY,n=Z.ty-t;Z.ty=t;let r=X.next,i=X.prev;je()&&(n>0||r.v>0)&&Ie(r,n/220),Me()&&(n<0||i.v>0)&&Ie(i,-n/220)},{passive:!0});let Be=()=>{Z.touch=!1;for(let e of[X.next,X.prev])e.input=performance.now(),e.hold=Te,e.settle=null,e.v>0&&!e.raf&&!Z.going&&(e.t=0,e.raf=requestAnimationFrame(t=>Pe(e,t)))};s.addEventListener(`touchend`,Be,{passive:!0}),s.addEventListener(`touchcancel`,Be,{passive:!0});let Ve={"selected-01":[`14`],"selected-02":[`motion-02`,`motion-03`,`motion-12`,`motion-04`]},He=0,Ke=null;sn.then(()=>fetch(`/projects/story-tiles.json`)).then(e=>e.ok?e.json():null).then(e=>{Ke=e},()=>{});let qe=new Map,Je=e=>{let t=qe.get(e);return t||(t=new Image,t.decoding=`async`,t.src=e,qe.set(e,t)),t.complete&&t.naturalWidth?t:null},Xe=an({targets:()=>{if(!$||s.hidden)return[];let e=[],t=Ve[$.slug]||[],n=s.querySelector(`.pd-img`),r=n&&n.querySelector(`canvas.pd-big`);if(r&&(!Se||Se.p===0)&&e.push({el:n,src:()=>r}),s.classList.contains(`pd-story`)){let n=Ke&&Ke[$.slug];if(!n)return e;for(let r of s.querySelectorAll(`.ps-gal figure[data-tile]`)){let i=r.dataset.tile;!t.includes(i)&&n.keys.includes(i)&&e.push({el:r,src:()=>Je(`/projects/${$.slug}/story-${n.width}/${i}.webp`)})}return e}for(let n of s.querySelectorAll(`figure[data-tile]`)){if(t.includes(n.dataset.tile))continue;let r=n.querySelector(`img.pw-still`);r&&e.push({el:n,src:()=>r})}return e},allowed:()=>!!$&&!s.hidden&&!s.classList.contains(`pd-closing`)&&performance.now()-He>150,zIndex:40});s.addEventListener(`scroll`,()=>{He=performance.now(),Xe.hide(),$&&(we(),ut(),Ze())},{passive:!0});function Ze(){let e=l.querySelector(`.pd-bar-visit`);if(!e)return;let t=s.querySelector(`.ps-visit`),n=!t||t.getBoundingClientRect().bottom<C();e.classList.toggle(`on`,n),e.parentElement.parentElement.classList.toggle(`on`,n)}function Qe(){ft(),Ce&&=(Ce.disconnect(),null),Se&&=(Se.destroy(),null);for(let e of[X.next,X.prev])e.raf&&cancelAnimationFrame(e.raf),e.snd&&e.snd.release(),Object.assign(e,J(e.dir),{snd:null});Object.assign(Z,{touch:!1,going:!1})}function $e(e){Qe(),X.next.ring=s.querySelector(`.ps-next`),X.prev.ring=s.querySelector(`.ps-prev`),Ne(X.next,0),Ne(X.prev,0),Z.lock=performance.now()+700,Z.rested=!1,dt();let t=O(e);if(l.classList.toggle(`ps-on`,!!t),!t)return;let n=s.querySelector(`.ps-cover`);n&&(Se=mt({box:n,cover:n.querySelector(`.pd-img`),paras:t.description||[],visit:n.querySelector(`.ps-visit`),reducedMotion:r})),we(),Ze();let i=s.querySelectorAll(`.ps-beat`);if(i.length){if(r||!(`IntersectionObserver`in window))for(let e of i)e.classList.add(`in`);else{Ce=new IntersectionObserver(e=>{for(let t of e)t.isIntersecting&&(t.target.classList.add(`in`),Ce.unobserve(t.target))},{root:s,threshold:.4});for(let e of i)Ce.observe(e)}}}window.addEventListener(`resize`,()=>{$&&(te($),Se&&(Se.resize(),we()),ct(),ut())},{passive:!0});let et=.3,tt=[],nt=[],rt=[],it=null,at=0,ot=-1,st=0;function ct(){if(!tt.length)return;for(let e of tt)e.style.transform=``,e.style.opacity=``;let e=s.getBoundingClientRect().top-s.scrollTop;nt=tt.map(t=>t.getBoundingClientRect().top-e),rt=tt.map(e=>e.offsetHeight)}function lt(){if(at=0,!tt.length)return;let e=s.clientHeight||window.innerHeight,t=s.scrollTop+e/2,n=0,i=1/0,a=s.scrollTop,o=tt.length-1;tt.forEach((s,c)=>{let l=nt[c]+rt[c]/2-t;if(Math.abs(l)<i&&(i=Math.abs(l),n=c),r||c===0||c===o||s.classList.contains(`pd-hero`))return;let u=nt[c]-a,d=u+rt[c],f=Math.min(1,Math.max(0,(e-u)/(et*e))),p=Math.min(1,Math.max(0,d/(et*e))),m=e=>e*e*(3-2*e),h=m(Math.min(f,p)),g=f<p?100*(1-m(f)):-100*(1-m(p));s.style.transform=h<1?`translate3d(0, ${g.toFixed(1)}px, 0)`:``,s.style.opacity=h<1?h.toFixed(3):``}),it&&(it.classList.toggle(`on`,tt.length>1&&!s.classList.contains(`pd-closing`)),n!==ot&&(ot>=0&&n>ot&&!Z.going&&!Re.busy&&!X.next.v&&!X.prev.v&&performance.now()>=Math.max(Z.lock,st)&&L.crinkle(),ot=n,it.querySelectorAll(`button`).forEach((e,t)=>{e.classList.toggle(`cur`,t===n),t===n?e.setAttribute(`aria-current`,`true`):e.removeAttribute(`aria-current`)})))}let ut=()=>{tt.length&&!at&&(at=requestAnimationFrame(lt))};function dt(){ft(),tt=[...s.querySelectorAll(`.pd-hero, .ps-beat, .ps-row, .pd-gal > .pd-row`)],tt.length&&(it=document.createElement(`nav`),it.id=`ps-nav`,it.setAttribute(`aria-label`,`Sections`),it.innerHTML=tt.map((e,t)=>`<button type="button" aria-label="Section ${t+1} of ${tt.length}"><i></i></button>`).join(``),it.querySelectorAll(`button`).forEach((e,t)=>e.addEventListener(`click`,()=>{let e=s.clientHeight||window.innerHeight,n=rt[t]>e?nt[t]:nt[t]+rt[t]/2-e/2;s.scrollTo({top:Math.max(0,n),behavior:r?`auto`:`smooth`})})),document.body.appendChild(it),ct(),ot=-1,lt())}function ft(){at&&cancelAnimationFrame(at),at=0;for(let e of tt)e.style.transform=``,e.style.opacity=``;tt=[],nt=[],rt=[],ot=-1,it&&=(it.remove(),null)}let $=null,pt=!1,ht=null,gt=null,_t=e=>{e.key===`Escape`&&xt()};function vt(e,{push:t=!0}={}){let n=l.hidden&&performance.now()-(u.offAt||0)>100;if(ht=e,ne(e),d(!0),K(e),n&&!r){l.classList.add(`pd-now`),l.classList.remove(`pd-in`,`pd-out`),u(!0),l.offsetWidth,l.classList.remove(`pd-now`),m(),p.t0=performance.now(),p.enter=setTimeout(()=>{p.enter=0,g(!0)},f.at*1e3);let e=l.querySelector(`.pd-x`);x(e,!1),clearTimeout(p.x),p.x=setTimeout(()=>{p.x=0,S(e,`in`)},v.at*1e3)}else u(!0),g(!1);i&&i(e),t&&(history.pushState({pd:e.slug},``,`#project/`+e.slug),pt=!0),document.addEventListener(`keydown`,_t)}function yt(e,{push:t=!0}={}){ht&&ht.slug===e.slug||vt(e,{push:t}),p.enter&&performance.now()-(p.t0||0)<f.at*1e3-50&&!l.classList.contains(`pd-in`)&&(g(!1),clearTimeout(p.x),p.x=0,S(l.querySelector(`.pd-x`),`in`)),$=e,ht=null,M(e),s.hidden=!1,s.scrollTop=0,document.documentElement.classList.add(`pd-open`),l.querySelector(`.pd-x`).focus({preventScroll:!0,focusVisible:!1}),$e(e),q(e),bt&&bt.stop(),bt=T(s.querySelectorAll(`.pd-name, .pd-tags, .ps-line, .ps-cap, .pd-talk > span, .pd-links`))}let bt=null;function xt({fromHistory:e=!1,animate:t=!r}={}){if(s.hidden||!$||s.classList.contains(`pd-closing`)||Re.busy)return;let n=$;$=null,G&&G.ctl&&G.ctl.stop(),Se&&Se.to(0,.45),Z.going=!0,document.removeEventListener(`keydown`,_t);let i=xt.gen=(xt.gen||0)+1,o=[...l.querySelectorAll(`.pd-bar-visit, .pd-x, .pd-bar-l > span`)];m(),clearTimeout(p.x),p.x=0,t&&o.length?(S(l.querySelector(`.pd-x`),`out`),l.classList.remove(`pd-in`),l.classList.add(`pd-out`),setTimeout(()=>{xt.gen===i&&!$&&!ht&&(u(!1),l.innerHTML=``)},f.up*1e3+20),setTimeout(()=>{xt.gen===i&&!$&&!ht&&d(!1)},(f.up+.47)*1e3)):(u(!1),l.innerHTML=``,d(!1)),bt&&=(bt.stop(),null),it&&=(it.remove(),null),e||(pt?history.back():history.replaceState(null,``,`#`+n.tab)),pt=!1;let c=()=>{let e=G;e&&e.ctl?(s.classList.add(`pd-closing`),setTimeout(()=>e.ctl.teardown(()=>{G===e&&(G=null,s.classList.remove(`pd-closing`),s.hidden=!0,s.innerHTML=``)}),1350)):(xe(),s.hidden=!0,s.innerHTML=``),document.documentElement.classList.remove(`pd-open`),Qe(),a&&a(n)};t&&gt&&o.length&&!r?setTimeout(()=>{xt.gen===i&&gt(n,c)},f.up*1e3):t&&gt?gt(n,c):c()}window.addEventListener(`popstate`,()=>{let e=w(location.hash);e&&(!$||$.slug!==e.slug)?($&&xt({fromHistory:!0,animate:!1}),yt(e,{push:!1}),pt=!0):!e&&$&&xt({fromHistory:!0})});let St=w(location.hash);return St&&(yt(St,{push:!1}),F.then(()=>{let e=$&&$.slug===St.slug&&N.has(St.slug)&&s.querySelector(`.pd-img`);if(e){for(let t of e.querySelectorAll(`:scope > canvas`))t.remove();e.insertBefore(ve(St),e.firstChild)}})),{project:(t,n)=>{let r=e.find(([e])=>e===t);return{key:t,label:r[1],tab:r[2],n,slug:`${t}-${E(n)}`}},begin:vt,coverBox:k,isStory:e=>!!O(e),warm:K,isReal:e=>!!ke(e.slug),firstStills:e=>Ge(e.slug,{first:!0}),show:yt,close:xt,paint:be,parse:w,coverLight:fe,wallTile:pe,realCanvas:ue,cardCover:ge,get el(){return s},get wallReady(){return Promise.all([U,F])},setHandOff(e){gt=e},get current(){return $}}}var mn=[`left`,`right`],hn=32,gn=60,_n=.5,vn=.25,yn=1.0850000000000002,bn=.42,xn=.6,Sn=.13,Cn={brushFull:.31*bn*xn,brushZero:.52*bn*xn,trailLength:.83*bn*xn,spread:.35,rise:.13,fall:.99,hold:4,step:.008,edge:.3,breakup:.3,torchHeight:.15,torchLag:16,torchFar:.62*bn,torchFade:.25,torchFadeOut:1.6,stoneGain:0,metalGain:3.3*Sn,rough:.42,glint:.16,glintGain:2.8,envDark:.08*Sn,envLight:.24*Sn,envKey:.22*Sn,pewter:.78},wn=128,Tn=3.5,En=.004;function Dn(e){let t=e,n=(e,n)=>{let r=t.split(e).length-1;if(r!==1)throw Error(`room halves: `+r+`x `+e.slice(0,60));t=t.replace(e,n)};return n(`    uniform float hoverOn;
`,`    uniform float hoverOn;
    uniform float riseT;
    uniform sampler2D flatMap;
    uniform vec4 quad, front;            // the quad (CSS px: left, top, w, h); the rise's centre (x, y), reach, px scale
    uniform vec4 front2;                 // (left half: unused) the second column's front, if any
${Xe}
    float colRise(vec2 pt, vec4 fr) {    // composite9's textRise, for a column
      vec2 d = pt - fr.xy;
      float s = fr.w;
      float r = clamp(length(d) / max(fr.z, 1.0), 0.0, 1.35);
      vec2 f = pt / s;
      vec2 w = 110.0 * vec2(bgn(f / 440.0 + vec2(12.3, 4.1)), bgn(f / 440.0 + vec2(1.7, 13.9))) * 3.2;
      float liquid = clamp(bgn((f + w) / 300.0 + vec2(5.5, 2.2)) * 3.2, -3.0, 3.0);
      float a = atan(d.y, d.x);
      float polar = (0.83 * cos(3.0 * a + 1.9) + 0.48 * cos(4.0 * a + 4.4) + 0.37 * cos(5.0 * a + 0.7)
                   + 0.40 * cos(6.0 * a + 2.8) + 0.25 * cos(7.0 * a + 5.6)) / 0.80;
      float T = max(${_n.toFixed(2)} * (r + 0.22 * liquid * clamp(r * 3.0, 0.0, 1.0) + 0.10 * polar * clamp(r * 2.0, 0.0, 1.0)), 0.0);
      float u = clamp((riseT - T) / ${vn.toFixed(2)}, 0.0, 1.0);
      return 1.0 - (1.0 - u) * (1.0 - u) * (1.0 - u);
    }
`),n(`      vec2 px = vec2(vUv.x * view.x, (1.0 - vUv.y) * view.y);`,`      vec2 tuv = vUv, muv = vUv;
      vec2 pp = quad.xy + vec2(vUv.x, 1.0 - vUv.y) * quad.zw;
      float u = colRise(pp, front);
      vec4 pl = texture2D(plaster, muv);
      vec3 flatC = texture2D(flatMap, muv).rgb;
      /*`),n(`      vec3 stone = toLinear(texture2D(plaster, muv).rgb);
`,`      */
      vec3 stone = toLinear(mix(flatC, pl.rgb, u));
`),n(`float k = texture2D(mask, muv).r;`,`float k = texture2D(mask, muv).b * step(0.999, u);`),n(`float fold = texture2D(foldMap, muv).r;`,`float fold = texture2D(foldMap, muv).g;`),n(`      gl_FragColor = vec4(c, 1.0);`,`      gl_FragColor = vec4(c * pl.a, pl.a);`),t}function On({room:e,cards:r}){let i=!w&&!!(window.matchMedia&&window.matchMedia(`(hover: hover) and (pointer: fine)`).matches),c=null,l=null,h=!1,g=!1,_=-1,v=!1,S=!0,C={frames:0,raf:0},T=()=>performance.now()/1e3,D=document.createElement(`canvas`);D.className=`rc-canvas`,D.setAttribute(`aria-hidden`,`true`),D.style.cssText=`position:fixed;left:0;top:0;width:100vw;height:100vh;pointer-events:none;z-index:0;display:none`,e.prepend(D);let ee=!1,O=!1;function k(){if(!(c||h)){try{c=new E({canvas:D,alpha:!0,premultipliedAlpha:!0,antialias:!1,preserveDrawingBuffer:P})}catch{h=!0;return}c.setClearColor(0,0),c.outputColorSpace=p,c.autoClear=!1}}function ne(){if(!c)return;let e=new a(new Uint8Array([0,0,0,255]),1,1);e.needsUpdate=!0;let t=pe(4800/3452,{plaster:e,normalMap:e,shapeNormal:e,aux:e,trail:e,flat:e},{heightMin:0,heightScale:1,frameW:1,width:1}),n=new y;n.add(new m(R.geometry,t)),c.compileAsync?c.compileAsync(n,L).catch(()=>{}):c.compile(n,L)}let re=null,ie=!1,j=!1,ae=()=>re||=Promise.all(mn.map(e=>fetch(`/room-v5/col-${e}.json`).then(e=>{if(!e.ok)throw Error(e.status);return e.json()})));function oe(e){let t=window.innerWidth,n=window.innerHeight,i=r.querySelector(`.set:not([hidden])`)||r.querySelector(`.set`);if(!i||!i.children.length)return!0;let a=i.children[0],o=i.children[i.children.length-1],s=i.offsetLeft+a.offsetLeft,c=i.offsetLeft+o.offsetLeft+o.offsetWidth;return e.some((e,r)=>{let i=n*e.width/e.height,a=e.lo,o=e.hi;if(mn[r]===`left`)return Math.min(0,s-hn-o*i)+o*i>=gn;let l=Math.max(t-i,c+hn-a*i);return t-(l+a*i)>=gn})}function N(){ee||h||(ee=!0,ae().then(e=>{if(oe(e)){ce();return}j=!0,ce();let t=()=>{oe(e)&&(removeEventListener(`resize`,t),j=!1,ie=!1,window.__colEarlyCtx!==!1&&k(),ne(),O&&(O=!1,I()))};addEventListener(`resize`,t)},()=>{h=!0}))}function ce(){j||(window.__colEarlyCtx!==!1&&k(),ne()),P&&window.__colAtReady===!0?I():(window.__heroTextRevealed===!0?F():window.addEventListener(`hero:text-revealed`,F,{once:!0}),setTimeout(I,Math.max(0,8e3-performance.now())),addEventListener(`scroll`,()=>{le()&&I()},{passive:!0}))}function F(){if(O)return;let e=performance.now(),t=e,n=0,r=()=>{t=performance.now()},i=()=>{removeEventListener(`pointermove`,r),removeEventListener(`scroll`,r),clearTimeout(n)};addEventListener(`pointermove`,r,{passive:!0}),addEventListener(`scroll`,r,{passive:!0});let a=()=>{let r=performance.now();O||r-t>=300||r-e>=3e3?(i(),I()):n=setTimeout(a,Math.min(300-(r-t),3e3-(r-e))+5)};n=setTimeout(a,305)}let le=()=>window.scrollY>.3*3*window.innerHeight;function I(){if(O||h)return;if(O=!0,j){ie=!0;return}if(P&&window.__noCols)return;let e=e=>{P&&(window.__colT=window.__colT||[]).push([e,Math.round(performance.now())])};if(e(`begin`),k(),h)return;e(`renderer`);let t=c.capabilities.getMaxAnisotropy(),n=new Worker(URL.createObjectURL(new Blob([`onmessage = async (e) => {
      try { const r = await fetch(e.data.u); if (!r.ok) throw new Error(r.status);
        const bm = await createImageBitmap(await r.blob(), { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
        postMessage({ id: e.data.id, bm }, [bm]);
      } catch (err) { postMessage({ id: e.data.id, err: String(err) }); } };`],{type:`text/javascript`}))),r=new Map,i=0;n.onmessage=e=>{let t=r.get(e.data.id);r.delete(e.data.id),e.data.err?t.no(Error(e.data.err)):t.ok(e.data.bm)};let a=e=>new Promise((t,a)=>{let o=i++;r.set(o,{ok:t,no:a}),n.postMessage({id:o,u:new URL(e,location.href).href})}).then(e=>{let n=new d(e);return n.flipY=!1,n.colorSpace=``,n.anisotropy=t,n.needsUpdate=!0,n}),o=e=>P&&window.__colStop===`json`?Promise.reject(Error(`stop`)):a(e);Promise.all(mn.map((e,t)=>Promise.all([ae().then(e=>e[t]),...[``,`-normal`,`-shape`,`-aux`,`-flat`].map(t=>o(`/room-v5/col-${e}${t}.webp`))]).then(([t,n,r,i,a,o])=>P&&window.__colStop===`decode`?Promise.reject(Error(`stop`)):B(e,t,n,r,i,a,o)))).then(t=>{e(`decoded`),ue(t,e)},()=>{h=!0})}function ue(e,t=()=>{}){let n=e.flatMap(e=>e.textures),r=()=>{l=e,S=!0,D.style.display=`block`,g?xe():ye()},i=!1,a=()=>{if(h)return;if(!i&&(i=!0,t(`warm`),R.material=e[0].mat,c.compileAsync?c.compileAsync(fe,L).catch(()=>{}):c.compile(fe,L),!(le()||g))){requestAnimationFrame(a);return}let o=le()||g?n.length:1;for(let e=0;e<o&&n.length;e++){let e=n.shift();c.initTexture(e),e.image&&e.image.close&&e.image.close()}t(`up`+n.length),n.length?requestAnimationFrame(a):(r(),t(`first draw`))};requestAnimationFrame(a)}let L=new o(-1,1,1,-1,0,1),R=new m(new f(2,2)),fe=new y;fe.add(R);let z=e=>({value:e});function B(e,r,i,a,o,c,l){i.premultiplyAlpha=!1;let u=2*r.height/r.width,d=r.maskW,f=r.maskH,p=Uint8Array.from(atob(r.mask),e=>e.charCodeAt(0)),m=new Uint8Array(d*f);for(let e=0;e<m.length;e++)m[e]=p[e>>3]>>7-(e&7)&1;let h=r.shaft,g=r.lo*d,_=r.hi*d-1,v={type:A,format:n,minFilter:t,magFilter:t,depthBuffer:!1},y=new Float32Array(512),x={side:e,meta:r,FH:u,mask:m,mw:d,mh:f,shaft:h,lo:g/d,hi:(_+1)/d,textures:[i,a,o,c,l],rtA:new b(512,1024,v),rtB:new b(512,1024,v),pts:y,path:[],touching:!1,touchT:-1e9,torch:{x:0,y:0,vx:0,vy:0,on:0},ptr:null,tail:0,box:{left:0,top:0,w:0,h:0,show:!1}};return x.trailMat=new s({vertexShader:de,fragmentShader:te,defines:{MAXP:wn,FH:u.toFixed(6)},uniforms:{prev:z(null),pts:z(y),count:z(0),rFull:z(0),rZero:z(0),riseK:z(0),fallStep:z(0)}}),x.mat=pe(u,{plaster:i,normalMap:a,shapeNormal:o,aux:c,trail:x.rtA.texture,flat:l},r),x}function pe(e,t,n){let r=Cn;return new s({vertexShader:de,fragmentShader:Dn(M),defines:{FH:e.toFixed(6)},transparent:!0,premultipliedAlpha:!0,depthTest:!1,uniforms:{plaster:z(t.plaster),normalMap:z(t.normalMap),shapeNormal:z(t.shapeNormal),heightMap:z(t.aux),foldMap:z(t.aux),mask:z(t.aux),trail:z(t.trail),view:z(new se(1,1)),fit:z(new x(0,0,1,1)),core:z(new x(0,0,1,1)),zoom:z(1),introA:z(null),introB:z(null),introMix:z(0),introOn:z(0),heightMin:z(n.heightMin*n.frameW/n.width),heightScale:z(n.heightScale*n.frameW/n.width),torch:z(new x(0,0,0,0)),torchColor:z(new u(1,1,1)),torchFar:z(0),stoneGain:z(r.stoneGain),metalGain:z(r.metalGain),rough:z(r.rough),glint:z(r.glint),glintGain:z(r.glintGain),envDark:z(r.envDark),envLight:z(r.envLight),envKey:z(r.envKey),edge:z(r.edge),breakup:z(r.breakup),pewter:z(r.pewter),metalGrain:z(0),mode:z(0),hoverOn:z(+!!i),flatMap:z(t.flat),riseT:z(-1),quad:z(new x(0,0,1,1)),front:z(new x(0,0,1,1)),front2:z(new x(0,0,1,1))}})}function me(){S=!1;let e=window.innerWidth,t=window.innerHeight,n=Math.min(window.devicePixelRatio||1,2);c.setPixelRatio(n),c.setSize(e,t,!1);let i=r.querySelector(`.set:not([hidden])`)||r.querySelector(`.set`),a=i.children[0],o=i.children[i.children.length-1],s=i.offsetLeft+a.offsetLeft,u=i.offsetLeft+o.offsetLeft+o.offsetWidth;for(let n of l){let r=t,i=r*n.meta.width/n.meta.height,a=n.box;n.side===`left`?(a.left=Math.min(0,s-hn-n.hi*i),a.show=a.left+n.hi*i>=gn):(a.left=Math.max(e-i,u+hn-n.lo*i),a.show=e-(a.left+n.lo*i)>=gn),a.top=t-r,a.w=i,a.h=r,a.visible=Math.max(0,Math.min(1,(Math.min(e,a.left+n.hi*i)-Math.max(0,a.left+n.lo*i))/((n.hi-n.lo)*i)));let o=n.mat.uniforms,c=i/n.meta.width*(n.meta.frameW/3840);o.quad.value.set(a.left,a.top,i,r),o.view.value.set(e,t);let l=a.left+n.shaft*i,d=a.top+r*.55;o.front.value.set(l,d,Math.hypot((n.hi-n.lo)*i*.6,r*.5),c);let f=e/i;n.trailMat.uniforms.rFull.value=Cn.brushFull*f,n.trailMat.uniforms.rZero.value=Cn.brushZero*f,n.kk=f,o.torchFar.value=Cn.torchFar*f}}let V=-1e9;function he(e,t){let n=e.box;return{x:(t.clientX-n.left)/n.w*2,y:(t.clientY-n.top)/n.h*e.FH}}function ge(e,t,n){let r=Math.floor(t/2*e.mw),i=Math.floor(n/e.FH*e.mh);return r>=0&&i>=0&&r<e.mw&&i<e.mh&&e.mask[i*e.mw+r]===1}let _e=!1;function ve(e){if(!l||!v||!g||_e)return;let t=T();V=t;for(let n of l){if(!n.box.show)continue;let r=he(n,e);n.ptr=r,n.torch.on<.02&&(n.torch.x=r.x-1,n.torch.y=n.FH/2-r.y,n.torch.vx=n.torch.vy=0);let i=.015*n.kk,a=ge(n,r.x,r.y);for(let e=0;e<12&&!a;e++)a=ge(n,r.x+Math.cos(e*Math.PI/6)*i,r.y+Math.sin(e*Math.PI/6)*i);a&&!n.touching&&(n.touchT=t),n.touching=a;let o=n.path[n.path.length-1];o&&Math.hypot(r.x-o.x,r.y-o.y)<Cn.step*n.kk&&n.path.length>1&&o.on===a?(o.x=r.x,o.y=r.y,o.t=t):n.path.push({x:r.x,y:r.y,t,born:t,on:a})}q()}function H(){if(l){for(let e of l)e.path.length=0,e.touching=!1,e.ptr=null;V=T(),q()}}i&&(window.addEventListener(`pointermove`,ve,{passive:!0}),window.addEventListener(`pointerdown`,ve,{passive:!0}),window.addEventListener(`pointerout`,e=>{e.relatedTarget||H()}),window.addEventListener(`blur`,H));function U(e,t,n){let r=Cn,i=r.trailLength*e.kk,a=e.path,o=0;for(let e=a.length-1;e>0;e--)if(o+=Math.hypot(a[e].x-a[e-1].x,a[e].y-a[e-1].y),o>i*1.02){a.splice(0,e);break}a.length>wn&&a.splice(0,a.length-wn);let s=new Float32Array(a.length);a.length&&(s[a.length-1]=0);for(let e=a.length-2;e>=0;e--)s[e]=s[e+1]+Math.hypot(a[e+1].x-a[e].x,a[e+1].y-a[e].y);let l=.06+.94*(1-(1-Math.min(1,Math.max(0,(t-e.touchT)/r.spread)))**3),u=0;for(let n=0;n<a.length;n++){let o=a[n],c=i*.5,d=Math.min(Math.max((s[n]-c)/(i-c),0),1),f=1-d*d*(3-2*d),p=(o.on?n===a.length-1?1:Math.exp(-(t-o.t)/r.hold):0)*f;e.pts[n*4]=o.x,e.pts[n*4+1]=o.y,e.pts[n*4+2]=p,e.pts[n*4+3]=o.born>=e.touchT?l:1,n<a.length-1&&p>u&&(u=p)}e.tail=u;let d=e.trailMat.uniforms;d.count.value=a.length,d.riseK.value=1-Math.exp(-n/r.rise),d.fallStep.value=n/r.fall,d.prev.value=e.rtA.texture,R.material=e.trailMat,c.setRenderTarget(e.rtB),c.render(fe,L),[e.rtA,e.rtB]=[e.rtB,e.rtA];let f=e.torch,p=e.ptr?e.ptr.x-1:f.x,m=e.ptr?e.FH/2-e.ptr.y:f.y,h=r.torchLag;for(let e=0,t=Math.ceil(n/.004),r=n/t;e<t;e++)f.vx+=(h*h*(p-f.x)-2*h*f.vx)*r,f.vy+=(h*h*(m-f.y)-2*h*f.vy)*r,f.x+=f.vx*r,f.y+=f.vy*r;f.on+=(+!!e.ptr-f.on)*(1-Math.exp(-n/(e.ptr?r.torchFade:r.torchFadeOut))),e.mat.uniforms.torch.value.set(f.x,f.y,r.torchHeight*e.kk,f.on),e.mat.uniforms.trail.value=e.rtA.texture}let W=e=>l&&v&&(e-V<Tn||l.some(e=>(e.ptr?1-e.torch.on>.002:e.torch.on>.002)||e.tail>En));function ye(){S&&me(),c.setRenderTarget(null),c.clear();for(let e of l){let t=e.box;t.show&&(c.setViewport(t.left,window.innerHeight-t.top-t.h,t.w,t.h),R.material=e.mat,c.render(fe,L))}C.frames++}let be=!1,G=0;function K(){if(be=!1,!l)return;C.raf++;let e=T(),t=Math.min(.05,Math.max(.001,e-G));G=e;let n=!1;if(!v){let t=e-_;for(let e of l)e.mat.uniforms.riseT.value=t;if(t>=yn){v=!0;for(let e of l)e.mat.uniforms.riseT.value=1e3}else n=!0}if(i&&!_e&&W(e)){n=!0;for(let n of l)n.box.show&&U(n,e,t)}ye(),n&&q()}function q(){!be&&l&&(be=!0,G||=T(),requestAnimationFrame(K))}function xe(){if(S=!0,w){v=!0;for(let e of l)e.mat.uniforms.riseT.value=1e3;ye()}else{v=!1,_=T(),G=_;for(let e of l)e.mat.uniforms.riseT.value=0;q()}}window.addEventListener(`resize`,()=>{l&&(S=!0,ye())});let Se={canvas:D,stats:C,tune:Cn,load:N,show(e){e!==g&&(g=e,g&&l&&_<0?xe():g&&l&&!v?(G=T(),q()):g&&l&&(S=!0,ye()))},reset(){if(!(_<0&&!g)&&(g=!1,v=!1,_=-1,be=!1,l)){for(let e of l)e.mat.uniforms.riseT.value=-1;H();for(let e of l){e.tail=0,e.torch.on=0;for(let t of[e.rtA,e.rtB])c.setRenderTarget(t),c.clear()}c.setRenderTarget(null),ye()}},pause(e){if(e!==_e&&(_e=e,e&&l)){for(let e of l){e.path.length=0,e.touching=!1,e.ptr=null,e.tail=0,e.torch.on=0;for(let t of[e.rtA,e.rtB])c.setRenderTarget(t),c.clear()}c.setRenderTarget(null),V=-1e9,v&&ye()}},get state(){return{loaded:!!l,failed:h,skipped:ie,on:g,risen:v,boxes:l?l.map(e=>({side:e.side,...e.box})):null}}};return P&&(window.__cols=Se),Se}var kn=[[`selected`,`Selected Project`,`selected-project`],[`recent`,`Recent Work`,`recent-work`]],An={selected:4,recent:J},jn=Math.max(...Object.values(An)),Mn=`#1d1b18`,Nn=`/room-v5/wall.jpg`,Pn=3452/2400,Fn=.199,In=.719,Ln=14,Rn=32;function zn(e,t){let n=65*Math.PI/180,r=(12-Math.cos(n))/Math.sin(n),i=Math.max(e,1.4*t)/2,a=(e,t,n)=>{let r=Math.min(Math.max((n-e)/(t-e),0),1);return r*r*(3-2*r)},o=[];for(let t=0;t<=10;t++){let n=t/10*(e/2)/(i*r),s=0,c=Math.acos(1/12);for(let e=0;e<24;e++){let e=(s+c)/2;Math.sin(e)/(12-Math.cos(e))<n?s=e:c=e}o.push(1-(.55+.45*a(.25,1,Math.cos(s))))}let s=(e,t)=>`rgba(0, 0, 0, ${e.toFixed(3)}) ${t.toFixed(2)}%`;return`linear-gradient(90deg, ${[...o.map((e,t)=>s(e,50-t*5)).reverse(),...o.slice(1).map((e,t)=>s(e,55+t*5))].join(`, `)})`}var Bn=250,Vn=40,Hn=[{s:`L`,x:0,t:`below`},{s:`S`,x:1,t:`left`},{s:`L`,x:1,t:`below`},{s:`S`,x:.14,t:`right`},{s:`S`,x:.6,t:`below`},{s:`L`,x:0,t:`right`},{s:`S`,x:1,t:`below`},{s:`L`,x:.35,t:`below`}],Un=[.11,.15,.09,.13,.12,.1,.14,.11],Wn=240,Gn=40,Kn=18,qn=[{w:700,h:450,t:`below`,tw:558,off:0,at:`left`},{w:600,h:400,t:`left`,tw:300,off:.11,at:`right`}],Jn=48,Yn=200,Xn=[[.46,.77],[1,.8],[1.78,.84],[1.96,.85],[2.37,.87]],Zn=[[.46,.4],[2.37,.4]],Qn=(e,t)=>{if(t<=e[0][0])return e[0][1];for(let n=1;n<e.length;n++){let[r,i]=e[n-1],[a,o]=e[n];if(t<=a)return i+(o-i)*(t-r)/(a-r)}return e[e.length-1][1]},$n=e=>Qn(Xn,e),er=e=>Qn(Zn,e);function tr(){let e=(e,t)=>Y(`${e}-${String(t).padStart(2,`0`)}`),t=document.createElement(`style`);t.textContent=`
  /* the hero's overflow-x: hidden on html and body stops position: sticky; clip cuts the same overflow without it */
  :root, html body { overflow-x: clip; }
  #room-track { position: relative; z-index: 1; visibility: hidden; }
  #room-track.rm-on { visibility: visible; }
  #room { position: sticky; top: 0; background: ${Mn} repeat-x fixed center top / auto 100vh; overflow: hidden;   /* fixed: the wall at its baked scale, still behind the cards */
    --cw: 560px; --gap: ${Ln}px; }
  #room-spacer { height: 300vh; }
  /* (fahmi, Dec 1 22:06 WIB: "I like the bg color from CTA and the texture please update the showcase project bg") the
     room's stone in the contact section's light (cta-balloon-wall.js at rest: the same stone at the same scale, x 0.5),
     darker towards the sides as the CTA's column turns away there (--rs-sides: shadeSides()) and under the CTA's
     vignette; over the stone and the columns, under the cards */
  #room .room-shade { position: fixed; inset: 0; z-index: 0; pointer-events: none;
    background: radial-gradient(ellipse 71.01% 71% at 50% 50%, rgba(8, 7, 6, 0) 0%, rgba(8, 7, 6, 0) 60%, rgba(8, 7, 6, 0.45) 100%),
      var(--rs-sides, linear-gradient(transparent, transparent)), rgba(0, 0, 0, 0.5); }
  #room-panel { display: grid; padding-top: max(24px, calc((100vh - var(--cw) * 0.75) / 2)); padding-bottom: max(24px, calc((100vh - var(--cw) * 0.75) / 2)); }
  #room .set { grid-area: 1 / 1; display: grid; grid-template-columns: 100%; justify-items: start; align-content: start; gap: 0; }
  #room .set[hidden] { display: grid; visibility: hidden; }
  #room .card { display: block; color: inherit; text-decoration: none; cursor: pointer; -webkit-tap-highlight-color: transparent; }
  #room .card { position: relative; width: var(--w, var(--cw)); margin: var(--mt, 0px) 0 var(--mb, 0px) var(--x, 0px); aspect-ratio: 4 / 3; box-sizing: border-box; border: 1.5px solid rgba(255, 255, 255, 0.14); }
  #room .card:hover, #room .card:focus-visible { border-color: rgba(255, 255, 255, 0.3); outline: none; }
  #room-panel.gl-on .card { border-color: transparent; aspect-ratio: auto; height: var(--h, var(--ch)); }   /* drawn in WebGL (project-list.js): the project's cover; the boxes stay for layout and input */
  #room-panel.gl-on { padding-top: var(--ptop, var(--htop)); }
  #room-panel.gl-on .card span { color: transparent; }
  /* the gallery wall (fahmi, ref 14.44.53): one line of text a project in one type (the site's serif), beside its
     picture toward the open space or under it (placeCards); drawn out of the card's own smoke (project-list.js),
     transparent here */
  #room .card.pl-locked { cursor: default; }
  #room-panel.gl-on { padding-bottom: 6vh; }   /* (fahmi: a little of the same dark wall before the pillar rises) */
  #room .card .cx { position: absolute; top: auto; right: auto; bottom: auto; left: auto; transform: none; width: var(--tw, ${Wn}px); display: block; pointer-events: none; text-align: left; }
  #room .card .cx .ct { position: static; display: block; transform: none; }
  #room .card .ct-title { font: 400 20px/26px 'GFS Neohellenic', 'Iowan Old Style', Georgia, serif; letter-spacing: 0.01em; color: rgba(232, 228, 222, 0.88); }
  /* (Selected: fahmi's Figma 299:859) the preview's lines, then its tags as small dark pills */
  #room .card .cx .ct-desc { font: 400 16px/1.4 'GFS Neohellenic', 'Iowan Old Style', Georgia, serif; letter-spacing: 0.02em; color: rgba(255, 255, 255, 0.88); white-space: pre-line; }
  #room .card .cx .ct-tags { position: static; display: flex; flex-wrap: wrap; gap: 12px; margin-top: 16px; }
  #room .card .cx .ct-tag { padding: 0 4px; font: 400 12px/14px 'GFS Neohellenic', 'Iowan Old Style', Georgia, serif; letter-spacing: 0.01em; text-transform: uppercase; white-space: nowrap; color: rgba(255, 255, 255, 0.64); background: rgba(0, 0, 0, 0.4); }
  #room .card.t-below .cx { left: 0; top: calc(100% + ${Kn}px); }
  #room .card.t-left .cx { right: calc(100% + var(--tg, ${Gn}px)); bottom: 0; }
  #room .card.t-right .cx { left: calc(100% + var(--tg, ${Gn}px)); top: 0; }
  #room-panel.gl-on .card .ct { color: transparent; }
  #room-panel.gl-on .card .ct-tag { background: transparent; }   /* (drawn in WebGL, the pill with its text) */
  #room .card span { position: absolute; left: 14px; bottom: 12px; font: 400 11px/1 'Geist', system-ui, sans-serif; letter-spacing: 0.06em; color: rgba(255, 255, 255, 0.28); }
  @media (max-width: 699px) {
    #room .card .cx { width: 100%; }
    #room .card .ct-title { font-size: 17px; line-height: 23px; }
    #room .card .cx .ct-desc { white-space: normal; }
    /* (fahmi, Nov 26: a screen of empty dark after the last card) the set not shown takes no height (Recent is the
       longer one), and the wall after the last card's text is the cards' own gap (placeCards: its --mb) */
    #room .set[hidden] { height: 0; }
    #room-panel.gl-on { padding-bottom: 0; }
  }
`,document.head.appendChild(t),history.scrollRestoration=`manual`;let n=document.createElement(`div`);n.id=`room-track`,n.innerHTML=`<div id="room"><div id="room-panel" role="tabpanel" aria-labelledby="tab-${kn[0][2]}">${kn.map(([t,n,r],i)=>`<div class="set set-${t}" data-key="${t}"${i?` hidden`:``}>`+Array.from({length:An[t]},(r,i)=>{let a=String(i+1).padStart(2,`0`),o=ke(`${t}-${a}`),s=o?o.title:`${n} ${a}`,c=o&&o.category||``,l=c?`${s} — ${c}`:s,u=o&&o.preview,d=u?`<span class="ct ct-desc">${u.text}</span><span class="ct-tags">${u.tags.map(e=>`<span class="ct ct-tag">${e}</span>`).join(``)}</span>`:`<span class="ct ct-title">${l}</span>`;return e(t,i+1)?`<a class="card" href="#project/${t}-${a}" data-n="${i+1}"><span>${n} · ${a}</span><span class="cx">${d}</span></a>`:`<a class="card pl-locked" data-n="${i+1}" role="group" aria-label="${s}${c?`, `+c:``} (coming soon)"><span>${n} · ${a}</span><span class="cx" aria-hidden="true">${d}</span></a>`}).join(``)+`</div>`).join(``)}</div></div><div id="room-spacer"></div>`,document.body.appendChild(n);let r=n.querySelector(`#room-panel`),i=Object.fromEntries(kn.map(([e])=>[e,n.querySelector(`.set-`+e)])),a=()=>3*window.innerHeight,o=kn[0][0],s=[],c=(e,t)=>{let n=e<700,r=t*Pn,a=Fn*r+Rn,o=e-r+In*r-Rn;o-a<360&&(a=24,o=e-24);let s=o-a,c=Math.round(Math.min(.4*e,.74*s,.95*t)),l=Math.round(Math.min(.27*e,.5*s));for(let[r]of kn){let o=0;if(r===`selected`&&!n){let n=Math.round(Yn*e/1440),a=Math.min(e/1440,t/900),o=0;[...i[r].children].forEach((r,i)=>{let s=i===0?{...qn[0],at:`centre`}:qn[i%qn.length],c=Math.round(s.w*a),l=Math.round(s.h*a),u=Math.round((i+s.off)*t),d=s.at===`right`?e-n-c:s.at===`centre`?Math.round((e-c)/2):n,f=s.t!==`below`&&d-Jn-s.tw>=16?s.t:`below`;r.classList.remove(`t-below`,`t-left`,`t-right`),r.classList.add(`t-`+f);let p=r.style;p.setProperty(`--w`,c+`px`),p.setProperty(`--h`,l+`px`),p.setProperty(`--x`,(f===`below`&&s.at!==`centre`?n:d)+`px`),p.setProperty(`--tw`,(f===`below`?Math.min(558,c):s.tw)+`px`),p.setProperty(`--tg`,`48px`),p.setProperty(`--mt`,u-o+`px`),p.setProperty(`--mb`,`0px`),o=u+l});let s=i[r].lastElementChild;s&&s.style.setProperty(`--mb`,Math.max(0,i[r].children.length*t-o)+`px`);continue}let u=[...i[r].children],d=[];u.forEach((t,r)=>{let i=Hn[r%Hn.length],o=n?e-32:i.s===`L`?c:l,u=Math.round(o/2.08*1.2),f=n||i.t!==`below`&&s-o<300?`below`:i.t,p=s-o-(f===`below`?0:280),m=n?16:Math.round(a+(f===`left`?280:0)+i.x*Math.max(0,p));t.classList.remove(`t-below`,`t-left`,`t-right`),t.classList.add(`t-`+f);let h=t.style;h.setProperty(`--w`,o+`px`),h.setProperty(`--h`,u+`px`),h.setProperty(`--x`,m+`px`);let g=t.style;g.removeProperty(`--tw`),g.removeProperty(`--tg`),d.push(f)});let f=u.map((e,t)=>{let n=e.querySelector(`.cx`);return d[t]===`below`&&n?Kn+n.offsetHeight:0});u.forEach((e,r)=>{e.style.setProperty(`--mt`,(r?f[r-1]+Math.round((n?.08:Un[(r-1)%Hn.length])*t):0)+`px`)}),u.length&&(o=f[u.length-1]+(n?Math.round(.08*t):0));let p=i[r].lastElementChild;p&&p.style.setProperty(`--mb`,o+`px`)}},l=()=>{let e=window.innerWidth,t=window.innerHeight,r=n.querySelector(`#room`),i=document.documentElement.style,a=e<700?e-32:Math.round(.448*e);(e-a)%2&&--a;let o=Math.round(a/2.08*1.2),s=Math.round(.291*t);for(let e of[r.style,i])e.setProperty(`--cw`,a+`px`),e.setProperty(`--ch`,o+`px`);let l=Math.min(e,Math.round(a*1.15));(e-l)%2&&--l;let u=Math.round(l*3/4),d=Math.round(s+o/2-u/2);i.setProperty(`--htop`,s+`px`),i.setProperty(`--bw`,l+`px`),i.setProperty(`--bh`,u+`px`),i.setProperty(`--btop`,d+`px`);let f=Math.round(a/2.08);i.setProperty(`--hgap`,Math.max(16,Math.round(.791*t-s-f/2-o/2))+`px`),c(e,t);let p=n.querySelector(`#room .set .card`),m=p&&parseFloat(p.style.getPropertyValue(`--h`))||o;i.setProperty(`--ptop`,Math.max(24,Math.round((t-m)/2))+`px`)};l(),window.addEventListener(`resize`,l);let u=n.querySelector(`#room`),d=ae({parent:u}),f=g({tabs:kn,panelId:`room-panel`,onSelect:e=>S(e)}),p=On({room:u,cards:r}),m=document.createElement(`div`);m.className=`room-shade`,m.setAttribute(`aria-hidden`,`true`),u.insertBefore(m,u.querySelector(`#room-panel`));let h=()=>m.style.setProperty(`--rs-sides`,zn(window.innerWidth,window.innerHeight));h(),window.addEventListener(`resize`,h);let _=pn({sets:kn,count:e=>An[e],wall:Nn,reducedMotion:w,onOpen:()=>p.pause&&p.pause(!0),onClose:e=>{p.pause&&p.pause(!1),window.scrollY<a()-1&&(S(e.key,{scroll:!1,animate:!1}),window.scrollTo(0,a()))}}),v=e=>i[e.key]&&i[e.key].children[e.n-1],y=$t({room:u,reducedMotion:w,active:()=>window.scrollY>=a()-1,cards:()=>kn.flatMap(([e])=>i[e].hidden?[]:[...i[e].children].map((t,n)=>({el:t,key:e,n:n+1}))),onOpenStart:e=>_.begin(e),onLanded:e=>_.show(e)});_.setHandOff((e,t)=>{let n=v(e);if(n&&window.scrollY<a()-1&&(S(e.key,{scroll:!1,animate:!1}),window.scrollTo({top:a(),behavior:`instant`})),n){let e=n.getBoundingClientRect(),t=Math.max(a(),Math.round(window.scrollY+e.top+e.height/2-window.innerHeight/2));Math.abs(t-window.scrollY)>1&&window.scrollTo({top:t,behavior:`instant`})}y.close(e,n,t)}),document.fonts&&document.fonts.load(`19px 'GFS Neohellenic'`).then(()=>{l(),p.relayout&&p.relayout(),y.ready&&y.draw()},()=>{});let b=e=>{let t=e.target.closest&&e.target.closest(`.card`);t&&!t.classList.contains(`pl-locked`)&&y.prepare(_.project(t.parentElement.dataset.key,+t.dataset.n))};r.addEventListener(`pointerover`,b),r.addEventListener(`focusin`,b),r.addEventListener(`click`,e=>{let t=e.target.closest(`.card`);!t||t.classList.contains(`pl-locked`)||e.metaKey||e.ctrlKey||e.shiftKey||e.button||(e.preventDefault(),y.open(_.project(t.parentElement.dataset.key,+t.dataset.n),t))});function x(){let e=performance.now(),t=()=>{let n=p.state;n.loaded||n.failed||n.skipped||performance.now()-e>12e3?_.wallReady.then(()=>{r.classList.add(`gl-on`),y.load(_)?p.relayout&&p.relayout():r.classList.remove(`gl-on`)}):setTimeout(t,250)};t()}{let e=window.requestIdleCallback?e=>requestIdleCallback(e,{timeout:1500}):e=>setTimeout(e,100),t=0,n=()=>{if(!y.ready||window.scrollY<a()-1)return;let t=kn.map(([e])=>e).find(e=>e!==o),n=window.innerHeight/2,r=1,s=1/0;[...i[o].children].forEach((e,t)=>{let i=e.getBoundingClientRect(),a=Math.abs(i.top+i.height/2-n);a<s&&(s=a,r=t+1)});let c=[r,r+1,r-1,r+2].filter(e=>e>=1&&e<=An[t]),l=()=>{let n=c.shift();n!==void 0&&e(()=>{let e=i[t].children[n-1];e&&y.warm(t,n,e.offsetWidth,e.offsetHeight),l()})};l()};window.addEventListener(`scroll`,()=>{clearTimeout(t),t=setTimeout(n,300)},{passive:!0})}function S(e,{scroll:t=!0,animate:n=!w}={}){if(e===o)return;let c=o,l=kn.findIndex(([t])=>t===e)>kn.findIndex(([e])=>e===c)?1:-1;o=e,f.setActive(e);let u=kn.find(([t])=>t===e)[2];r.setAttribute(`aria-labelledby`,`tab-`+u),history.replaceState(null,``,`#`+u);for(let e of s)e.finish();s=[];let d=i[c],p=i[e];if(p.hidden=!1,n){let t=window.innerWidth*1.05,n=(e,t,n,r)=>[...e.children].map((e,i)=>e.animate([{transform:`translateX(${t}px)`},{transform:`translateX(${n}px)`}],{duration:Bn,delay:i*Vn,easing:r,fill:`both`}));s=[...n(d,0,-l*t,`cubic-bezier(0.55, 0, 0.85, 0.35)`),...n(p,l*t,0,`cubic-bezier(0.15, 0.65, 0.35, 1)`)],y.animate(Bn+(jn-1)*Vn+80),Promise.all(s.map(e=>e.finished)).then(()=>{if(o===e){d.hidden=!0;for(let e of s)e.cancel();y.draw(),s=[]}},()=>{})}else d.hidden=!0;y.draw(),t&&Math.abs(window.scrollY-a())>1&&window.scrollTo({top:a(),behavior:n?`smooth`:`auto`})}{let e=location.hash.slice(1),t=kn.find(([,,t])=>t===e);t&&S(t[0],{scroll:!1,animate:!1})}let C=null,T=!1;function E(){let e=C===null?Math.min(window.scrollY/a(),1):C,t=window.innerWidth/window.innerHeight;f.show(e>=$n(t)),p.show(e>=$n(t)),e<er(t)&&(f.reset(),p.reset());let n=d.el.getBoundingClientRect().top,r=Math.min(0,Math.round(n-60));f.el.style.transform=r?`translateY(${r}px)`:``;let i=r<=-60;f.el.style.visibility=i?`hidden`:``,f.el.inert=i}window.addEventListener(`scroll`,E,{passive:!0}),window.addEventListener(`resize`,E),E();let D={el:n.querySelector(`#room`),show(e){n.classList.toggle(`rm-on`,e)},progress(e){e!==C&&(C=e,E()),y.setBurn&&y.setBurn(e)},setColour(e){if(P&&e&&(window.__wallRGB=e),T)return;T=!0,p.load(),P&&window.__noList||x();let t=new Image;t.onload=()=>{n.querySelector(`#room`).style.backgroundImage=`url(${Nn})`},t.src=Nn},nav:f,columns:p,select:S,clearP:$n,detail:_,list:y,cta:d};{let e=()=>{window.scrollY>=a()-1&&(window.removeEventListener(`scroll`,e),D.setColour())};window.addEventListener(`scroll`,e,{passive:!0})}return P&&(window.__room=D),D}var nr=`    uniform sampler2D heroTex, normalMap;
    uniform vec2 view;
    uniform vec4 fit, core;
    uniform float zoom, burnP, burnTime, reliefK;
    uniform float wallScale, feather, edgeScale;   // scroll9: the wall (stone + burn edge) shrinks around the hole's centre
    uniform sampler2D textTex;          // the intro text (src/sections/intro-text.js), premultiplied, device px
    uniform vec4 textBox;               // where it sits on the unscaled wall: x, y (CSS px from the top left), w, h
    uniform float textOn;
    uniform sampler2D textInk;          // the same text without shadows (flat on the wall)
    uniform float textReveal;           // s since the text's reveal began; < 0: done (the text as drawn)
    uniform float textLeave;            // 1: the reveal is playing backwards (the hand-off): its own seed
    uniform vec4 textFront;             // the reveal's centre (CSS px, from the top left), its reach R (CSS px), the frame's px scale
    uniform sampler2D curTex;           // the cursor current (src/core/text-current.js): RG the warp, BA the smear (CSS px)
    uniform vec4 curBox;                // where the field sits on the unscaled wall: x, y (CSS px from the top left), w, h
    uniform float curOn;                // 0: no current, the text is drawn exactly as without it
    uniform vec2 textSize;              // the text canvas's size (device px), for the current's sharp resampling
    uniform float curInk;               // the letters' strength lost per CSS px of smear
    uniform vec2 curHold;               // the Copy Email tablet and the icons' band (y0, y1: CSS px on the unscaled wall): no water there
    const float CUR_HOLD_FADE = 14.0;   // CSS px above the band over which the water fades out (fahmi, Nov 25)
    // the intro's tablet and icons turning to the hero's metal under the cursor (src/sections/intro-text.js METAL)
    uniform sampler2D tmMap;            // on the text canvas's pixels: R height (bevelled), G its blur, B 255 tablet / 128 icon
    uniform float tmOn, tmH, tmDepth, tmFH;   // on; height and cut depth (CSS px); the frame's height (frame units)
    uniform float heightMin, heightScale;   // the hero's (the wall's height: frame units)
    uniform sampler2D trail;            // the hero's own trail, torch and levels (hero-core.js, stone.frag.glsl)
    uniform vec4 torch;
    uniform vec3 torchColor;
    uniform float torchFar, stoneGain, metalGain, rough, glint, glintGain, envDark, envLight, envKey, edge, breakup, pewter, hoverOn;
    varying vec2 vUv;
// @burn7

    // the text's appear and leave (fahmi: an uneven, random rise in opacity, no outline): each pixel's ink is the
    // product of two soft ramps on the clock u (RV_T s; each ramp eased in and out): a large one (noise cells about 3 cap heights)
    // gives each region of the text its own start (over the first half of u) and its own rise (35-55% of u), so some
    // words are solid early while others stay faint; a fine one (cells about a third of a cap height) breaks the strokes
    // into fragments early on and closes them up later. Many grey levels at once, no hard edge; nothing before it (no
    // ghost, no outline); it ends on the text exactly as drawn (then textReveal < 0). The leave (the hand-off,
    // textLeave 1) plays it backwards on another seed (greek-hero.js: 1.3 s), the fragments thinning out unevenly.
    const float RV_T = 2.0;                                        // s
    float rv01(float n) { n = clamp(0.5 + 0.8 * n, 0.0, 1.0); return 0.5 - sin(asin(1.0 - 2.0 * n) / 3.0); }   // (noise to an even 0..1)
    float inkUp(vec2 pt) {                                         // 0..1: the ink at pt (CSS px)
      vec2 o = textLeave > 0.5 ? vec2(17.3, 5.9) : vec2(3.1, 7.7);
      float u = clamp(textReveal / RV_T, 0.0, 1.0);
      float big = rv01(bgn(pt / 30.0 + o) + 0.3 * bgn(pt / 13.0 + o.yx));
      float rise = 0.35 + 0.2 * rv01(bgn(pt / 34.0 + o + 6.4));
      float s0 = 0.5 * big - 0.12;                                 // this region's start (the first ones at once)
      float aL = smoothstep(s0, s0 + rise, u);
      float fine = rv01(bgn(pt / 3.2 + o.yx + 2.7) + 0.4 * bgn(pt / 7.0 + o + 9.1));
      float aF = smoothstep(fine - 0.3, fine + 0.3, 1.6 * u + 0.15);   // (fragments from the start, closed by u 0.72)
      return aL * aF;
    }
    float textRise(vec2 pt) { return inkUp(pt); }
    // the text at pt while it appears or leaves (premultiplied), from the drawn text c
    vec4 revealedText(vec2 tt, vec2 pt, vec4 c) { return c * inkUp(pt); }

    // scroll9: the cached stone is already drawn at the wall's scale (zoom); here the burn is drawn in the
    // wall's own coordinates, and outside the shrunk wall the section shows through (a soft edge of
    // \`feather\` px against the section).
    // the text is part of the wall: laid on the stone in the wall's own coordinates, before the burn, so it
    // zooms and burns with it (at wall scale 1 each pixel reads one texel)
    // the cursor current: the text seen through the water, at uv - D, averaged along the blur (outside the canvas: none)
    // Catmull-Rom in 9 bilinear fetches: a bent letter stays as crisp as it is at rest (bilinear softens 1 px strokes)
    vec4 sharp(sampler2D tex, vec2 uv) {
      vec2 p = uv * textSize - 0.5, f = fract(p), c = (floor(p) + 0.5) / textSize;
      vec2 w0 = f * (-0.5 + f * (1.0 - 0.5 * f)), w1 = 1.0 + f * f * (-2.5 + 1.5 * f);
      vec2 w2 = f * (0.5 + f * (2.0 - 1.5 * f)), w3 = f * f * (-0.5 + 0.5 * f);
      vec2 w12 = w1 + w2, o12 = w2 / w12 / textSize;
      vec2 t0 = c - 1.0 / textSize, t3 = c + 2.0 / textSize, t12 = c + o12;
      return (texture2D(tex, vec2(t0.x, t0.y)) * w0.x + texture2D(tex, vec2(t12.x, t0.y)) * w12.x + texture2D(tex, vec2(t3.x, t0.y)) * w3.x) * w0.y
           + (texture2D(tex, vec2(t0.x, t12.y)) * w0.x + texture2D(tex, vec2(t12.x, t12.y)) * w12.x + texture2D(tex, vec2(t3.x, t12.y)) * w3.x) * w12.y
           + (texture2D(tex, vec2(t0.x, t3.y)) * w0.x + texture2D(tex, vec2(t12.x, t3.y)) * w12.x + texture2D(tex, vec2(t3.x, t3.y)) * w3.x) * w3.y;
    }
    vec4 warped(sampler2D tex, vec2 tt, vec2 dT, vec2 bT) {
      vec4 s = vec4(0.0);
      for (int i = 0; i < CUR_TAPS; i++) {
        vec2 uv = tt - dT - bT * ((float(i) + 0.5) / float(CUR_TAPS) - 0.5);
        if (uv.x >= 0.0 && uv.y >= 0.0 && uv.x <= 1.0 && uv.y <= 1.0) s += sharp(tex, uv);
      }
      return clamp(s / float(CUR_TAPS), 0.0, 1.0);
    }
    // stone.frag.glsl's metal, for the intro's carved tablet and icons: the same lines, with the shape's normal from its
    // bevelled height (the label and paperclip cut into the tablet), the hero's trail and torch. o: the drawn pixel.
    vec3 tmToLinear(vec3 c) { return pow(c, vec3(2.2)); }
    vec3 tmToDisplay(vec3 c) { return pow(max(c, 0.0), vec3(1.0 / 2.2)); }
    float tmLobe(float ndh, float a) { float a2 = a * a; float d = ndh * ndh * (a2 - 1.0) + 1.0; return a2 / (d * d); }
    float tmCave(vec3 r) {
      float c = mix(envDark, envLight, smoothstep(-0.3, 0.9, r.y));
      c += envKey * pow(max(dot(r, normalize(vec3(-0.55, 0.62, 0.55))), 0.0), 4.0);
      return c;
    }
    vec3 tmTone(vec3 x) {
      vec3 y = x * (1.0 + x / 6.25) / (1.0 + x);
      float l = dot(y, vec3(0.2126, 0.7152, 0.0722));
      return mix(y, vec3(l), smoothstep(0.55, 1.0, l) * 0.6);
    }
    float tmHeight(vec2 uv) {           // 0..1 of tmH: the bevelled shape, the tablet's label cut in
      vec4 m = texture2D(tmMap, uv);
      return m.r - tmDepth / tmH * texture2D(textInk, uv).a * step(0.75, m.b);
    }
    vec3 tmMetal(vec3 o, vec2 tt, vec2 wfrag) {
      if (tmOn <= 0.0 || tt.x < 0.0 || tt.y < 0.0 || tt.x > 1.0 || tt.y > 1.0) return o;
      vec4 mp = texture2D(tmMap, tt);
      float k = step(0.25, mp.b);
      if (k <= 0.0) return o;
      vec2 pt = vec2(wfrag.x, view.y - wfrag.y), fu = (pt - fit.xy) / fit.zw, tuv = vec2(fu.x, 1.0 - fu.y);
      float t = texture2D(trail, tuv).r;
      if (t <= 0.0) return o;                                         // at rest: the pixel as drawn
      float fr = 2.0 / fit.z;                                         // frame units per CSS px
      vec2 tx = 1.0 / textSize, cssPx = textBox.zw / textSize;        // one texel; CSS px per texel
      float h = tmHeight(tt);
      float gx = (tmHeight(tt + vec2(tx.x, 0.0)) - tmHeight(tt - vec2(tx.x, 0.0))) * tmH / (2.0 * cssPx.x);
      float gy = (tmHeight(tt + vec2(0.0, tx.y)) - tmHeight(tt - vec2(0.0, tx.y))) * tmH / (2.0 * cssPx.y);
      vec3 nm = normalize(vec3(-gx, -gy, 1.0)), n = nm;
      vec3 stone = tmToLinear(o);
      float fold = 1.0;
      vec3 P = vec3(tuv.x * 2.0 - 1.0, (tuv.y - 0.5) * tmFH, heightMin + 0.5 * heightScale + h * tmH * fr);
      vec3 V = vec3(0.0, 0.0, 1.0);
      // (from here: stone.frag.glsl's lines)
      vec3 Lv = torch.xyz - P;
      float d = length(Lv.xy);
      vec3 L = normalize(Lv);
      float fall = (torch.z * torch.z) / dot(Lv, Lv) * (1.0 - smoothstep(torchFar * 0.55, torchFar, d)) * torch.w;
      float ndl = max(dot(n, L), 0.0);
      vec3 light = torchColor * fall;
      vec3 stoneLit = stone * (1.0 + stoneGain * light * (0.35 + 0.65 * ndl / max(L.z, 0.35)));
      float ndlm = max(dot(nm, L), 0.0);
      vec3 R = reflect(-V, nm);
      vec3 Hv = normalize(L + V);
      float ndh = max(dot(nm, Hv), 0.0);
      float spec = (tmLobe(ndh, rough) * 0.10 + tmLobe(ndh, glint) * 0.02 * glintGain) * ndlm;
      vec3 silver = vec3(0.90, 0.92, 0.95);
      vec3 metal = silver * (vec3(tmCave(R)) + metalGain * light * (spec + 0.05 * ndlm));
      metal *= mix(0.30, 1.0, fold);
      vec3 m = tmTone(metal);
      float hl = (mp.r - mp.g) * tmH * fr;
      float th = 0.5 - breakup * clamp(hl / 0.003, -1.0, 1.0);
      float a = smoothstep(th - edge, th + edge, t) * k * hoverOn * smoothstep(0.0, 0.05, t);   // (eased in from 0: rest stays exact)
      vec3 pew = vec3(dot(stoneLit, vec3(0.2126, 0.7152, 0.0722)) * pewter) * vec3(0.96, 0.98, 1.02);
      vec3 res = tmToDisplay(mix(mix(stoneLit, pew, smoothstep(0.0, 0.5, a)), m, smoothstep(0.35, 1.0, a)));
      // the tablet's label stays black ink over the silver (fahmi: legible while the hover plays); none at rest (a 0)
      float ink = texture2D(textInk, tt).a * step(0.75, mp.b) * smoothstep(0.0, 0.35, a);
      return mix(res, vec3(0.114, 0.106, 0.094), ink);
    }
    vec3 withText(vec3 wall, vec2 wfrag) {
      if (textOn <= 0.0) return wall;
      vec2 t = (vec2(wfrag.x, view.y - wfrag.y) - textBox.xy) / textBox.zw;
      vec4 c;
      if (curOn > 0.0) {                                             // the current: the text bent and blurred by the water
        vec2 pt = vec2(wfrag.x, view.y - wfrag.y), f = (pt - curBox.xy) / curBox.zw;
        if (f.x < 0.0 || f.y < 0.0 || f.x > 1.0 || f.y > 1.0) return wall;
        vec4 m = texture2D(curTex, vec2(f.x, 1.0 - f.y));
        if (curHold.y > curHold.x) m *= smoothstep(0.0, CUR_HOLD_FADE, max(curHold.x - pt.y, pt.y - curHold.y));   // (the band: drawn exactly)
        vec2 tt = vec2(t.x, 1.0 - t.y), dT = vec2(m.x, -m.y) / textBox.zw, bT = vec2(m.z, -m.w) / textBox.zw;
        float w = clamp(max(length(m.xy), length(m.zw)) / 0.75, 0.0, 1.0);   // under 0.75 px it eases into the exact texels
        c = mix(texture2D(textTex, tt), warped(textTex, tt, dT, bT), w);
        if (textReveal >= 0.0) {
          c *= textRise(pt);
        }
        c *= 1.0 - clamp(curInk * length(m.zw), 0.0, 1.0);              // the smeared letters (and their shading) lighter
      } else {
      if (t.x < 0.0 || t.y < 0.0 || t.x > 1.0 || t.y > 1.0) return wall;
      vec2 tt = vec2(t.x, 1.0 - t.y);
      c = texture2D(textTex, tt);
      if (textReveal >= 0.0) {                                       // revealing: the ghost, then the ink in blotches
        c = revealedText(tt, vec2(wfrag.x, view.y - wfrag.y), c) * textOn;
        return wall * (1.0 - c.a) + c.rgb;
      }
      }
      c *= textOn;
      return tmMetal(wall * (1.0 - c.a) + c.rgb, vec2(t.x, 1.0 - t.y), wfrag);
    }
    void main() {
      vec2 frag = vUv * view;
      vec2 wfrag = 0.5 * view + (frag - 0.5 * view) / wallScale;   // this pixel in the unscaled wall
      vec3 hero = withText(texture2D(heroTex, vUv).rgb, wfrag);
      if (burnP <= 0.0) { gl_FragColor = vec4(hero, 1.0); return; }
      vec2 px = vec2(vUv.x * view.x, (1.0 - vUv.y) * view.y);
      vec2 uv = (px - fit.xy) / fit.zw;
      vec2 tuv = vec2(uv.x, 1.0 - uv.y);
      tuv = 0.5 + (tuv - 0.5) / zoom;
      vec2 muv = core.xy + tuv * core.zw;
      vec3 holeLight;
      vec4 bo = burn7(hero, wfrag, view, burnP, burnTime, holeLight);
      if (holeLight.z > 0.0) {
        vec3 n = normalize(texture2D(normalMap, muv).xyz * 2.0 - 1.0);
        vec3 Lb = normalize(vec3(holeLight.xy * 0.94, 0.34));
        bo.rgb += vec3(1.) * reliefK * holeLight.z * (dot(n, Lb) - Lb.z);   // neutral: the hole lights the relief only
      }
      vec4 o = vec4(clamp(bo.rgb, 0.0, 1.0), bo.a);
      vec2 e = 0.5 * view * edgeScale - abs(frag - 0.5 * view);   // px inside the cut edge (edgeScale = wallScale: the shrunk
                                                                 // wall's own edge; 1: no cut, the zoomed stone fills the window)
      float k = clamp(min(e.x, e.y) / max(feather, 1e-3), 0.0, 1.0);
      gl_FragColor = o * k;                                       // premultiplied: outside the wall the section shows
    }
`,rr=`// ===== burn v7: nothing at rest, neutral silver edge, glare inside the shader, noise only near the edge =====
vec2 bwander(float t, float s){ return vec2(sin(t*.23*s)+.6*sin(t*.37*s+1.7), cos(t*.19*s)+.6*cos(t*.31*s+.4)); }
vec2 brot(vec2 v, float a){ float c=cos(a), s=sin(a); return vec2(c*v.x-s*v.y, s*v.x+c*v.y); }
float bholeR7(float p){
  return .27*bss(.0,.20,p) + .06*bss(.20,.40,p) + .20*bss(.40,.52,p) + .08*bss(.52,.70,p)
       + 1.25*pow(bss(.70,.90,p),1.4) + .30*bss(.90,.97,p);
}
float bwash7(float p){ return 1.-bss(.42,.62,p); }
vec4 bover(vec4 B, vec3 c, float a){ a=clamp(a,0.,1.); return vec4(c*a + B.rgb*(1.-a), a + B.a*(1.-a)); }
vec4 bcorner7(vec4 B, vec2 q, vec2 res, float t, float linger){
  float hw = .5*res.x/res.y; float ex=hw-abs(q.x), ey=.5-abs(q.y);
  float edgeD = min(ex,ey), cornerD = max(ex,ey);
  if(linger <= 0. || edgeD > .16 || cornerD > .40) return B;
  vec2 dr = .03*bwander(t,1.3);
  vec2 qw = q + .008*vec2(bgn(q*36.+dr*36.), bgn(q*36.+vec2(7.,3.)-dr*36.));
  float clusters = bss(.45,.62,.5+bfbm4(q*3.2+vec2(3.,1.)))*bss(.16,.02,edgeD)*bss(.40,.08,cornerD);
  float foilC = bgn(qw*48.+dr*40.+vec2(9.,4.)) + .5*bgn(qw*105.-dr*70.);
  float fragC = bss(.42,.62,.5+bfbm4(q*30.+dr*20.+vec2(2.,7.)));
  float twk = .62+.38*sin(t*6.+bgn(q*55.+vec2(4.,4.))*14.);
  float cSpk = (bss(.20,.40,foilC)*fragC + bss(.84,.96,bridge(qw*66.+dr*50.))*fragC*.7)*twk*clusters*linger;
  B = bover(B, vec3(.62), cSpk*1.2);
  return B;
}
vec4 burn7(vec3 wall, vec2 frag, vec2 res, float p, float t, out vec3 light){
  light = vec3(0.);
  if(p <= 0.) return vec4(wall,1.);
  if(p >= 1.) return vec4(0.);
  vec2 q=(frag-0.5*res)/res.y; float r=length(q)+1e-5; vec2 cs=q/r;
  float R = bholeR7(p);
  float aW = bwash7(p);
  float linger = bss(.86,.91,p)*(1.-bss(.95,.995,p));
  float lightAmt = (.55 + .45*bss(.0,.15,p)) * (1.-.6*bss(.45,.70,p)) * (1.-bss(.80,.92,p)) * bss(.0,.06,p);
  float lz = lightAmt*exp(-max(r-R,0.)/.11);
  if(r > 1.5*R + .10){ light = vec3(-cs, lz); return vec4(wall,1.); }
  if(r < .5*R - .10) return bcorner7(vec4(vec3(aW),aW), q, res, t, linger);
  float a1 =  .50*sin(t*.15)     + .25*sin(t*.23+1.3);
  float a2 = -.35*sin(t*.19+.7)  - .20*sin(t*.29+2.1);
  float a3 =  .25*sin(t*.27+2.4) + .12*sin(t*.43+.2);
  float a4 = -.30*sin(t*.31+1.1) - .15*sin(t*.47+3.);
  float a5 =  .22*sin(t*.25+.4)  + .12*sin(t*.39+2.6);
  float low   = bgn(brot(cs,a1)*(.9+.4*R)+vec2(3.1,7.7));
  float bump  = abs(bgn(brot(cs,a2)*(1.9+.5*R)+vec2(9.2,1.4)));
  float bump2 = abs(bgn(brot(cs,a3)*(4.2+.6*R)+vec2(4.4,2.2)));
  float bumpS = abs(bgn(brot(cs,a4)*5.0+vec2(1.3,6.1))) + .6*abs(bgn(brot(cs,-a4)*9.0+vec2(8.3,2.2)));
  float tongue = abs(bgn(brot(cs,a5)*3.6+vec2(5.,1.)));
  float lob = .55*low + .55*(bump-.25) + .18*(bump2-.25);
  float big = bss(.05,.15,R);
  float edgeR = R*(1.+.6*lob*big) + min(R,.12)*.22*(bumpS-.45) + min(R,.30)*.12*(tongue-.30)*big;
  float d0 = r - edgeR;
  if(d0 > .075){ light = vec3(-cs, lz); return vec4(wall,1.); }
  if(d0 < -.080) return bcorner7(vec4(vec3(aW),aW), q, res, t, linger);
  vec2 w1 = .008*bwander(t,1.5), w2=.004*bwander(t+7.,2.2);
  vec2 qc = q + .006*vec2(bgn(q*30.+w1*30.), bgn(q*30.+vec2(5.,2.)-w1*30.));
  float A = min(.20*R,.020) + .0025*bss(.0,.01,R);
  float crink = A*( .55*(abs(bgn(qc*24.+vec2(2.,5.)+w1*24.))-.3) + .30*(abs(bgn(qc*55.+vec2(7.,1.)+w1*55.))-.3)
                  + .20*(abs(bgn(qc*120.+vec2(1.,8.)+w2*120.))-.3) ) * 2.4
              + bss(.0,.01,R)*( .0018*(abs(bgn(qc*260.+w2*200.))-.3) + .0009*bgn(qc*600.) );
  float d = d0 + crink;
  float g = 1.-bss(.30,.62,p);
  float inHole = 1.-bss(-.0010,.0010,d);
  light = vec3(-cs, lz*(1.-inHole));
  vec3 col = wall;
  float hair = bss(.0035,.0010,d)*bss(-.0004,.0010,d);
  col = mix(col, vec3(.50), .55*hair);
  float halo = exp(-max(d,0.)/.0045)*(1.-inHole);
  col = mix(col, vec3(1.), .55*halo);
  float bloomW = g*exp(-max(d,0.)/.009)*(1.-inHole);
  col = mix(col, vec3(1.), .35*bloomW);
  vec4 B = vec4(col*(1.-inHole) + vec3(aW)*inHole, (1.-inHole) + inHole*aW);
  float sparkVis = bss(.30,.48,p)*(1.-bss(.92,.99,p));
  if(sparkVis > 0.){
    float th = atan(q.y,q.x);
    vec2 dr = .03*bwander(t,1.3);
    vec2 qw = q + .008*vec2(bgn(q*36.+dr*36.), bgn(q*36.+vec2(7.,3.)-dr*36.)) + .002*vec2(bgn(q*140.), bgn(q*140.+vec2(2.,6.)));
    float bw = .012 + .010*bss(-.3,.4,bgn(brot(cs,a2)*3.1+vec2(2.,8.)));
    float band = bss(-bw*1.3,-bw*.3,d)*bss(.012,.002,d);
    float frag_ = bss(.40,.62,.5+bfbm4(q*70.+dr*50.+vec2(6.,2.)));
    float dens = bss(.15,.45,.5+bfbm4(q*18.+dr*12.+vec2(1.,9.)));
    float foil = bgn(qw*85.+dr*80.+vec2(3.,7.)) + .5*bgn(qw*190.-dr*110.);
    float rn1 = bridge(qw*120.+dr*100.+vec2(5.3,1.1));
    float twk = .62+.38*sin(t*6.+bgn(q*55.+vec2(4.,4.))*14.);
    float spk = (bss(.18,.40,foil)*frag_ + bss(.80,.95,rn1)*(.4+.6*frag_))*dens*twk;
    float N=420.; float ai=floor((th+3.14159)/6.28318*N);
    float rnd=bh1(vec2(ai,3.)); float life=fract(t*(.5+rnd)+rnd*9.);
    float off=.004+.03*bh1(vec2(ai,7.))*(.25+.75*life);
    float aa=(ai+.5)/N*6.28318-3.14159; vec2 ep=vec2(cos(aa),sin(aa))*(edgeR+off);
    float es=(.0008+.0018*bh1(vec2(ai,5.)));
    float fly = bss(es,es*.3,length(q-ep))*step(.7,rnd)*sin(life*3.14159);
    float sIn = spk*band*sparkVis;
    B = bover(B, vec3(.58), sIn);
    B = bover(B, vec3(1.), bss(.86,.97,rn1)*band*sparkVis*twk);
    B = bover(B, vec3(.58), fly*sparkVis);
  }
  return bcorner7(B, q, res, t, linger);
}
`,ir=`// ===== the burn from several points (scroll 13): paper catching fire in a few places, the holes growing and joining =====
// Spliced into composite9.frag.glsl in burn7's place (greek-hero.js, burn 'multi'), with burn7's signature, after
// burn7-noise.glsl and burn7.glsl's helpers (bholeR7, bwander, brot, bover, bh1 ... ; its burn7() itself is renamed
// away, see greek-hero.js), so composite9 and burn7.glsl stay as they are.
// BN ignition points (bOrig: x, y in wall px with y up, the p it starts at, its radius scale), each a burn7 hole: its
// mean radius bholeR7 of its own progress, its own torn lobes (the same noise, offset per hole). The holes' signed
// distances are joined with a smooth minimum (each hole's torn edge comes from a small table, worked out once per frame:
// src/core/burn-edges.js), so where two fronts meet their edges fuse into one. On the joined edge,
// burn7's own detail: the crinkle, the grey hairline, the halo and bloom (neutral, white), the silver sparks band
// and the ember flecks (off the nearest hole's edge), plus a faint grey scorch on the stone just ahead of it. The hole
// is see-through from its first pixel (no white wash). Mid-burn the edges live on with the clock t: each torn shape turns slowly
// about its hole's centre (its size never changes at rest), the crinkle wanders, the sparks and embers flicker.
#define BN 6
uniform vec4 bOrig[BN];
uniform sampler2D bEdge;             // each hole's edge radius over its mean radius, per direction (x) and hole (y): burn-edges.js
vec4 burn7(vec3 wall, vec2 frag, vec2 res, float p, float t, out vec3 light){
  light = vec3(0.);
  if(p <= 0.) return vec4(wall,1.);
  if(p >= 1.) return vec4(0.);
  const float K = .03;                                   // the joint's width (window heights): edges fuse within it
  float acc = 0., dn = 1e3, Rn = 0., en = 0.; vec2 qn = vec2(0.);
  // each hole: its edge radius in this direction from the table (src/core/burn-edges.js: burn7's lobes per direction)
  for (int i = 0; i < BN; i++) {
    vec4 o = bOrig[i];
    float pi = clamp((p - o.z) / (1. - o.z), 0., 1.);
    if (pi <= 0.) continue;
    float R = bholeR7(pi) * o.w;
    vec2 q = (frag - o.xy) / res.y; float r = length(q) + 1e-5;
    if (r < .5*R - .10) return vec4(0.);               // (deep inside a hole: the room, nothing else to do)
    // (the torn shape turns slowly about the hole's centre, each its own way: alive at rest, never a change of size)
    float spin = (.0045 + .0018 * float(i)) * (mod(float(i), 2.) < .5 ? 1. : -1.);   // turns per second
    float edgeR = texture2D(bEdge, vec2(atan(q.y, q.x) / 6.28318 + .5 + spin * t, (float(i) + .5) / float(BN))).r * R;   // (the shape over its mean radius: x the radius now)
    float di = r - edgeR;
    if (di < dn) { dn = di; qn = q; Rn = R; en = edgeR; }
    acc += exp(-max(di, -1.2) / K);
  }
  if (acc <= 0.) return vec4(wall,1.);
  float d0 = -K * log(acc);
  if(d0 > .075) return vec4(wall,1.);
  if(d0 < -.080) return vec4(0.);
  // (from here only pixels near the joined edge: the crinkle and the sparks)
  vec2 q = (frag - 0.5*res) / res.y;                     // (the crinkle and the sparks: in the window's own frame)
  vec2 w1 = .008*bwander(t,1.5), w2=.004*bwander(t+7.,2.2);
  vec2 qc = q + .006*vec2(bgn(q*30.+w1*30.), bgn(q*30.+vec2(5.,2.)-w1*30.));
  float R = max(Rn, .02);
  float A = min(.20*R,.020) + .0025*bss(.0,.01,R);
  float crink = A*( .55*(abs(bgn(qc*24.+vec2(2.,5.)+w1*24.))-.3) + .30*(abs(bgn(qc*55.+vec2(7.,1.)+w1*55.))-.3)
                  + .20*(abs(bgn(qc*120.+vec2(1.,8.)+w2*120.))-.3) ) * 2.4
              + bss(.0,.01,R)*( .0018*(abs(bgn(qc*260.+w2*200.))-.3) + .0009*bgn(qc*600.) );
  float d = d0 + crink;
  float g = 1.-bss(.30,.62,p);
  float inHole = 1.-bss(-.0010,.0010,d);
  vec3 col = wall;
  col *= 1. - .16*exp(-max(d,0.)/.018)*(1.-inHole);          // the scorch: the stone greyed just ahead of the edge
  float hair = bss(.0035,.0010,d)*bss(-.0004,.0010,d);
  col = mix(col, vec3(.50), .55*hair);
  float halo = exp(-max(d,0.)/.0045)*(1.-inHole);
  col = mix(col, vec3(1.), .55*halo);
  float bloomW = g*exp(-max(d,0.)/.009)*(1.-inHole);
  col = mix(col, vec3(1.), .35*bloomW);
  vec4 B = vec4(col*(1.-inHole), 1.-inHole);               // (premultiplied; the hole: nothing, the room shows)
  float sparkVis = bss(.04,.20,p)*(1.-bss(.92,.99,p));
  if(sparkVis > 0. && d > -.026 && d < .014){            // (the sparks' band only: bw at most .018 x 1.3 behind the edge)
    vec2 dr = .03*bwander(t,1.3);
    float bw = .010 + .008*bss(-.3,.4,bgn(q*6.2+vec2(2.,8.)));
    float band = bss(-bw*1.3,-bw*.3,d)*bss(.012,.002,d);
    float spk = 0., rn1 = 0., twk = 1.;
    if (band > .002) {                                   // (the sparks' noise only where the band is: the edges are long here)
      vec2 qw = q + .008*vec2(bgn(q*36.+dr*36.), bgn(q*36.+vec2(7.,3.)-dr*36.)).yx * vec2(1., -1.);
      vec2 fq = q*70.+dr*50.+vec2(6.,2.), dq = q*18.+dr*12.+vec2(1.,9.);
      float frag_ = bss(.40,.62,.5+.5*bgn(fq)+.25*bgn(fq*2.03+vec2(1.7,9.2)));   // (burn7's bfbm4, its first two octaves)
      float dens = bss(.15,.45,.5+.5*bgn(dq)+.25*bgn(dq*2.03+vec2(1.7,9.2)));
      float foil = bgn(qw*85.+dr*80.+vec2(3.,7.)) + .5*bgn(qw*190.-dr*110.);
      rn1 = bridge(qw*120.+dr*100.+vec2(5.3,1.1));
      twk = .62+.38*sin(t*6.+bgn(q*55.+vec2(4.,4.))*14.);
      spk = (bss(.18,.40,foil)*frag_ + bss(.80,.95,rn1)*(.4+.6*frag_))*dens*twk;
    }
    // the ember flecks: off the nearest hole's edge, as burn7's ring
    float th = atan(qn.y,qn.x);
    float N=420.; float ai=floor((th+3.14159)/6.28318*N);
    float rnd=bh1(vec2(ai,3.)); float life=fract(t*(.5+rnd)+rnd*9.);
    float off=.004+.03*bh1(vec2(ai,7.))*(.25+.75*life);
    float aa=(ai+.5)/N*6.28318-3.14159; vec2 ep=vec2(cos(aa),sin(aa))*(en+off);
    float es=(.0008+.0018*bh1(vec2(ai,5.)));
    float fly = bss(es,es*.3,length(qn-ep))*step(.7,rnd)*sin(life*3.14159);
    B = bover(B, vec3(.58), spk*band*sparkVis);
    B = bover(B, vec3(1.), bss(.86,.97,rn1)*band*sparkVis*twk);
    B = bover(B, vec3(.58), fly*sparkVis);
  }
  return B;
}
`,ar=.002,or=e=>e-Math.floor(e),sr=(e,t)=>[-1+2*or(Math.sin(e*127.1+t*311.7)*43758.5453123),-1+2*or(Math.sin(e*269.5+t*183.3)*43758.5453123)];function cr(e,t){let n=Math.floor(e),r=Math.floor(t),i=e-n,a=t-r,o=i*i*(3-2*i),s=a*a*(3-2*a),c=sr(n,r),l=sr(n+1,r),u=sr(n,r+1),d=sr(n+1,r+1),f=c[0]*i+c[1]*a,p=l[0]*(i-1)+l[1]*a,m=u[0]*i+u[1]*(a-1),h=d[0]*(i-1)+d[1]*(a-1),g=f+(p-f)*o;return g+(m+(h-m)*o-g)*s}var lr=(e,t,n)=>{let r=Math.min(Math.max((n-e)/(t-e),0),1);return r*r*(3-2*r)},ur=e=>.27*lr(0,.2,e)+.06*lr(.2,.4,e)+.2*lr(.4,.52,e)+.08*lr(.52,.7,e)+1.25*lr(.7,.9,e)**1.4+.3*lr(.9,.97,e);function dr(e){let n=e.length,r=new Float32Array(256*n),o=new a(r,256,n,c,i);o.minFilter=o.magFilter=t,o.wrapS=v,o.wrapT=_,o.generateMipmaps=!1,o.needsUpdate=!0;let s=-1;function l(t,i=0){if(s>=0&&Math.abs(t-s)<ar)return!1;s=t;let a=.5*Math.sin(i*.15)+.25*Math.sin(i*.23+1.3),c=-.35*Math.sin(i*.19+.7)-.2*Math.sin(i*.29+2.1),l=.25*Math.sin(i*.27+2.4)+.12*Math.sin(i*.43+.2),u=-.3*Math.sin(i*.31+1.1)-.15*Math.sin(i*.47+3),d=.22*Math.sin(i*.25+.4)+.12*Math.sin(i*.39+2.6),f=(e,t,n)=>[Math.cos(n)*e-Math.sin(n)*t,Math.sin(n)*e+Math.cos(n)*t];for(let i=0;i<n;i++){let[,,n,o]=e[i],s=Math.min(Math.max((t-n)/(1-n),0),1),p=ur(Math.max(s,.002))*o,m=i*7.31,h=i*3.17,g=lr(.05,.15,p);for(let e=0;e<256;e++){let t=(e+.5)/256*2*Math.PI-Math.PI,n=Math.cos(t),o=Math.sin(t),s;s=f(n,o,a);let _=cr(s[0]*(.9+.4*p)+3.1+m,s[1]*(.9+.4*p)+7.7+h);s=f(n,o,c);let v=Math.abs(cr(s[0]*(1.9+.5*p)+9.2+m,s[1]*(1.9+.5*p)+1.4+h));s=f(n,o,l);let y=Math.abs(cr(s[0]*(4.2+.6*p)+4.4+m,s[1]*(4.2+.6*p)+2.2+h));s=f(n,o,u);let b=f(n,o,-u),x=Math.abs(cr(s[0]*5+1.3+m,s[1]*5+6.1+h))+.6*Math.abs(cr(b[0]*9+8.3+m,b[1]*9+2.2+h));s=f(n,o,d);let S=Math.abs(cr(s[0]*3.6+5+m,s[1]*3.6+1+h)),C=.55*_+.55*(v-.25)+.18*(y-.25);r[i*256+e]=(p*(1+.6*C*g)+Math.min(p,.12)*.22*(x-.45)+Math.min(p,.3)*.12*(S-.3)*g)/p}}return o.needsUpdate=!0,!0}return{tex:o,update:l}}var fr=`max(200vh, 100vw) * 0.94 * 4096 / 3840`,pr=`max(100vh, 50vw) * 0.94 * 2176 / 1920`,mr=`html, body { margin: 0; background: #ecebe9 url(${ne}) no-repeat fixed 50% 50% / calc(${fr}) calc(${pr}); }
#hero-poster { position: absolute; inset: 1px; overflow: hidden; z-index: 0; pointer-events: none; }
#hero-poster img { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); width: calc(${fr}); height: calc(${pr}); max-width: none; }`;function hr({section:e,wallEnd:n=.94,feather:r=24,intro:i=null,onIntroStart:a=null,onTextReveal:o=null,holeLight:c=0,wallEdge:l=`stone`}){let u=document.createElement(`style`);if(u.textContent=`
    html, body { overflow-x: hidden; }
    canvas { position: fixed; inset: 0; width: 100%; height: 100%; display: block; touch-action: pan-y; z-index: 2; }
    html { scrollbar-width: none; overflow-anchor: none; scroll-snap-type: none; } html::-webkit-scrollbar, body::-webkit-scrollbar { display: none; }
  `,document.head.appendChild(u),!document.getElementById(`hero-poster`)){let e=document.createElement(`div`);e.id=`hero-poster`,e.setAttribute(`aria-hidden`,`true`),e.innerHTML=`<img src="${ne}" alt="" />`,document.body.prepend(e)}let d=document.getElementById(`hero-poster`),f=d.querySelector(`img`),p=document.createElement(`style`);p.textContent=mr,document.head.prepend(p);let m=()=>{d.style.display=`none`};window.addEventListener(`scroll`,m,{once:!0,passive:!0});function h(e,t){O(e,t);let n=e.w*t/ce[2],r=e.h*t/ce[3];Object.assign(f.style,{left:e.x+e.w/2-n/2-1+`px`,top:e.y+e.h/2-r/2-1+`px`,width:n+`px`,height:r+`px`,transform:`none`})}let g=t=>e.setColour(t),_=[[.5,.5],[.5,.62],[.47,.42]],v=e=>[0,1,2].map(t=>e.map(e=>e[t]).sort((e,t)=>e-t)[1]),y=()=>Math.min(Math.max(window.scrollY/(3*window.innerHeight),0),1),b=!1;function S(){return b?0:P&&window.__burnTarget!==void 0?window.__burnTarget:y()}let T={p:0,target:0},E=[[.38,.62,0,.8],[.82,.76,.04,.75],[.17,.32,.07,.8],[.66,.2,.1,.75],[.27,.88,.12,.7],[.93,.42,.15,.7]],k=dr(E),te=n,re=l===`stone`?0:r,ie=e=>e*e*(3-2*e),A=e=>1-(1-te)*ie(Math.min(Math.max(e,0),1)),M=null,ae=-1,F=null,I=null,L=!1,R=(e,t,n)=>{let r=Math.min(Math.max((n-e)/(t-e),0),1);return r*r*(3-2*r)},fe=e=>.27*R(0,.2,e)+.06*R(.2,.4,e)+.2*R(.4,.52,e)+.08*R(.52,.7,e)+1.25*R(.7,.9,e)**1.4+.3*R(.9,.97,e),z=.5,B={reveal:!1,t0:null,rt:0,done:!1,signalled:!1,tex:null,ink:null,lastBurn:-1,out:null},pe=()=>window.innerWidth<760,me=!1;function V(){let t=y()>=.5;e.show(t),i&&i.setMode(t?`hidden`:`visible`)}function he(){if(me)return;me=!0,cn(),i&&(i.setScale(1),i.burn(0),i.layout(window.innerWidth,window.innerHeight,1)),m(),document.body.style.backgroundImage=`url(`+oe+`)`,h(le(),1),window.addEventListener(`resize`,()=>{h(le(),1),i&&i.layout(window.innerWidth,window.innerHeight,1)}),window.addEventListener(`scroll`,V,{passive:!0}),V();let e=new Image;e.onload=()=>{let t=le(),n=document.createElement(`canvas`);n.width=n.height=1;let r=n.getContext(`2d`,{willReadFrequently:!0});g(v(_.map(([n,i])=>{let a=(n*t.vw-t.x)/t.w,o=(i*t.vh-t.y)/t.h;r.drawImage(e,(ce[0]+a*ce[2])*e.width,(ce[1]+o*ce[3])*e.height,1,1,0,0,1,1);let s=r.getImageData(0,0,1,1).data;return[s[0],s[1],s[2]]})))},e.src=oe}let ge=!1;if(F=ee({maps:j,frames:N,onIntroStart:a,wallScale:()=>A(T.p),touchesMore:(e,t)=>!!(M&&M.uniforms.tmOn.value>0&&i.hitMetal(F.fit.x+e/2*F.fit.w,F.fit.y+t/1*F.fit.h)),page:{update(t,n){!n&&!ge&&(ge=!0,cn()),T.target=S(),n?T.p=0:w?T.p=+(T.target>.5):(T.p+=(T.target-T.p)*(1-Math.exp(-t/.08)),Math.abs(T.target-T.p)<1e-4&&(T.p=T.target));let r=Math.min(Math.max(T.p,0),1),a=M.uniforms;if(a.burnP.value=r,a.burnTime.value=P&&window.__burnTimeOverride!==void 0?window.__burnTimeOverride:F.clock(),r>0&&r<1&&k.update(r),a.reliefK.value=P&&window.__reliefK!==void 0?window.__reliefK:c,a.normalMap.value=F.uniforms.normalMap.value,F.uniforms.hoverOn.value=1-Math.min(Math.max(r/.02,0),1),!n){let e=A(r);F.uniforms.zoom.value=e,a.zoom.value=e,a.wallScale.value=e,a.edgeScale.value=l===`stone`?1:e}if(e.show(r>0),e.progress&&e.progress(r),F.canvas.style.pointerEvents=r>.5?`none`:`auto`,F.canvas.style.visibility=r>=.999?`hidden`:`visible`,n&&y()>=.999&&(e.show(!0),F.canvas.style.pointerEvents=`none`,F.canvas.style.visibility=`hidden`),i){let e=i.ready&&(!n||F.introProgress()>=z);e&&!B.done&&(!B.reveal||w?B.done=!0:(B.t0===null?(B.t0=F.clock(),B.rt=0,o&&o()):B.rt+=Math.min(Math.max(t,0),1/30),B.rt>=2.05&&(B.done=!0)));let s=!e||B.done?-1:B.rt;if(B.out){B.out.t+=Math.min(Math.max(t,0),1/30);let e=Math.min(B.out.t/.5,1);B.out.t>=.05&&!B.out.carving&&(B.out.carving=!0,B.out.carve()),s=2*(1-e),e>=1&&!B.out.gone&&(B.out.gone=!0,s=0),B.out.gone&&(s=0)}!B.signalled&&(B.done||r>0)&&(B.signalled=!0,window.__heroTextRevealed=!0,window.dispatchEvent(new Event(`hero:text-revealed`))),P&&window.__textReveal!==void 0&&(s=window.__textReveal),a.textReveal.value=s,a.textLeave.value=+!!B.out,a.textOn.value=e&&!(P&&window.__noText)?1:0,a.tmOn.value=L&&a.textOn.value>0&&B.done&&r===0?1:0,i.setScale(n?1:A(r)),r!==B.lastBurn&&(i.burn(0,r>0?W(r):null),i.setMode(r>=.999?`hidden`:`ghost`),B.lastBurn=r),I&&I.update(t,{allowed:e&&B.done&&!B.out&&a.textOn.value>0&&r===0,textBox:i.box,pr:F.renderer.getPixelRatio(),k:n?1:A(r),vw:F.fit.vw,vh:F.fit.vh})}else B.signalled||(B.signalled=!0,window.__heroTextRevealed=!0,window.dispatchEvent(new Event(`hero:text-revealed`)))},draw(e){let t=M.uniforms.burnP.value,n=M.uniforms,r=n.textOn.value+`:`+n.textReveal.value;(e||t!==ae||r!==B.drawnOn||t>0&&t<.995||I&&I.dirty)&&(F.render(M),ae=t,B.drawnOn=r)},busy(){let e=T.p;return e!==S()||e>0&&e<.995||!!i&&i.ready&&B.reveal&&!B.done||!!B.out&&!B.out.gone||!!I&&I.alive},firstStone(){g(v(_.map(([e,t])=>F.readStone(e,t))))},resize(e,t){M&&U(e),M&&(M.uniforms.view.value.set(e.vw,e.vh),M.uniforms.fit.value.set(e.x,e.y,e.w,e.h)),i&&F&&!me&&ve(e),h(e,me?1:t)},overlay:e=>!!i&&i.ready&&e>=z,fail:he}}),F){let t=!(window.matchMedia&&window.matchMedia(`(hover: none)`).matches);L=t,i&&(I=Dt({renderer:F.renderer,VERT:de,clock:F.clock,enabled:!w&&t})),M=new s({vertexShader:de,uniforms:{heroTex:D(F.heroTex),normalMap:D(null),view:D(new se(1,1)),fit:D(new x(0,0,1,1)),core:D(new x(...ce)),zoom:D(1),bOrig:D(E.map(()=>new x)),bEdge:D(k.tex),burnP:D(0),burnTime:D(0),reliefK:D(.6),wallScale:D(1),edgeScale:D(1),feather:D(re),textTex:D(null),textBox:D(new x(0,0,1,1)),textOn:D(0),textInk:D(null),textReveal:D(-1),textLeave:D(0),textFront:D(new x(0,0,1,1)),...I?I.uniforms:{curTex:D(null),curBox:D(new x(0,0,1,1)),curOn:D(0),curInk:D(0)},textSize:D(new se(1,1)),curHold:D(new se(0,0)),tmMap:D(null),tmOn:D(0),tmH:D(C.h),tmDepth:D(C.depth),tmFH:D(1),...Object.fromEntries([`trail`,`torch`,`torchColor`,`torchFar`,`stoneGain`,`metalGain`,`rough`,`glint`,`glintGain`,`envDark`,`envLight`,`envKey`,`edge`,`breakup`,`pewter`,`hoverOn`,`heightMin`,`heightScale`].map(e=>[e,F.uniforms[e]]))},defines:{CUR_TAPS:12},fragmentShader:nr.replace(`// @burn7
`,Xe+_e()+ir)});{let e=F.fit;M.uniforms.view.value.set(e.vw,e.vh),M.uniforms.fit.value.set(e.x,e.y,e.w,e.h)}U(F.fit),F.introRunning()||(m(),document.body.style.backgroundImage=`none`),i&&(B.reveal=F.introRunning(),i.onRedraw(()=>{me||ve(F.fit),ae=-1,F.kick()}),ve(F.fit));let n=()=>{if(ge||me){window.removeEventListener(`scroll`,n);return}let t=y()>=.999;e.show(t),F.canvas.style.pointerEvents=t?`none`:`auto`,F.canvas.style.visibility=t?`hidden`:`visible`};window.addEventListener(`scroll`,n,{passive:!0}),P&&(F.burn=T,F.introText=i,F.textCurrent=I,window.__hero=F)}function _e(){let e=rr.indexOf(`vec4 burn7(`);if(e<0)throw Error(`burn7.glsl: burn7() not found`);return rr.slice(0,e)}function ve(e){i.layout(e.vw,e.vh,F.renderer.getPixelRatio());let n=i.box,r=i.canvas;if(M.uniforms.textBox.value.set(n.x,n.y,n.w,n.h),M.uniforms.curHold.value.set(i.holdTop-6,n.y+n.h+1e4),!B.tex||r.width!==B.w||r.height!==B.h){let e=e=>Object.assign(new ue(e),{colorSpace:``,premultiplyAlpha:!0,generateMipmaps:!1,minFilter:t,magFilter:t});B.tex&&(B.tex.dispose(),B.ink.dispose()),B.tex=e(r),B.ink=e(i.inkCanvas),B.w=r.width,B.h=r.height,M.uniforms.textSize.value.set(r.width,r.height),M.uniforms.textTex.value=B.tex,M.uniforms.textInk.value=B.ink}B.tex.needsUpdate=!0,B.ink.needsUpdate=!0,B.metal&&B.metal.image===i.metalCanvas&&B.metalVer===i.metalVer||(B.metal&&B.mw===i.metalCanvas.width&&B.mh===i.metalCanvas.height||(B.metal&&B.metal.dispose(),B.metal=Object.assign(new ue(i.metalCanvas),{colorSpace:``,premultiplyAlpha:!1,generateMipmaps:!1,minFilter:t,magFilter:t}),B.mw=i.metalCanvas.width,B.mh=i.metalCanvas.height,M.uniforms.tmMap.value=B.metal),B.metal.needsUpdate=!0,B.metalVer=i.metalVer),H()}function H(){let e=i.box;M.uniforms.textFront.value.set(e.x+e.w/2,e.y+e.h/2,i.front.R,F.fit.w/3840)}if(i){document.addEventListener(`click`,t=>{let n=t.target.closest&&t.target.closest(`#intro a.i-me`);if(!n||t.defaultPrevented||t.metaKey||t.ctrlKey||t.shiftKey||t.altKey||t.button)return;if(b){t.preventDefault();return}if(w||me||!M||B.out||!B.done||T.p>0)return;t.preventDefault();let r=n.href,i=pe();b=!0,a(!0),i&&F.stopDownloads&&F.stopDownloads()&&(c=!0);let o=d(r),s=!1,l=!1,u=!1,p=!1,m=()=>{u||(u=!0,window.location.href=r)},h=()=>{if(l||u)return;l=!0,e(`go`),i&&(f(),window.dispatchEvent(new Event(`hero:handoff-leave`)));let t=document.createElement(`div`);t.id=`handoff-veil`,t.style.cssText=`position:fixed;inset:0;z-index:2147483647;pointer-events:none;background:#ecebe9;opacity:0;transition:opacity 0.12s ease`,document.body.appendChild(t),requestAnimationFrame(()=>requestAnimationFrame(()=>{t.style.opacity=`1`})),setTimeout(m,160)},g=()=>{p||(p=!0,e(`bare`),i?Promise.race([o,new Promise(e=>setTimeout(e,1e3))]).then(h,m):o.then(h,m))},_=F.exitPrepare&&F.exitPrepare(i?{cached:!0}:void 0),v=()=>{s||u||(s=!0,e(`start`),B.out={t:0,gone:!1,carving:!1,carve:()=>{_?F.exitStart(g):setTimeout(g,450)}},F.kick&&F.kick())};i&&(v(),setTimeout(g,1500)),o.then(v,()=>{s||m()}),setTimeout(m,6e4)}),document.addEventListener(`pointerdown`,e=>{let t=pe()&&e.target.closest&&e.target.closest(`#intro a.i-me`);t&&!b&&d(t.href).catch(()=>{})},{passive:!0});function e(e){try{performance.mark(`hero:handoff-`+e)}catch{}}let t=e=>{b&&e.preventDefault()},n=new Set([` `,`PageDown`,`PageUp`,`ArrowDown`,`ArrowUp`,`Home`,`End`]),r=0,i=()=>{b&&Math.abs(window.scrollY-r)>.5&&window.scrollTo(0,r)};function a(e){e&&(r=window.scrollY),document.documentElement.style.overflow=e?`hidden`:``,window[e?`addEventListener`:`removeEventListener`](`scroll`,i,{passive:!0});let n=e?`addEventListener`:`removeEventListener`;for(let e of[`wheel`,`touchmove`])window[n](e,t,{passive:!1});window[n](`keydown`,o)}function o(e){b&&n.has(e.key)&&e.preventDefault()}let s=null,c=!1,l=null,u=new Set;function d(e){if(s)return s;let t=s=p(e).catch(e=>{throw s===t&&(s=null),e});return t}function f(){l&&l.abort();for(let e of u)e.src=``;u.clear(),s=null}function p(e){let t=new URL(e,location.href),n=l=new AbortController,r=e=>fetch(e,{credentials:`same-origin`,signal:n.signal}).then(t=>{if(!t.ok)throw Error(e+` `+t.status);return t}),i=e=>{let t=new Image;return u.add(t),t.src=e,t.decode().catch(()=>{}).finally(()=>u.delete(t))},a=e=>r(e).then(e=>e.blob()).catch(()=>{});return r(t.href).then(e=>e.text()).then(e=>{let n=new DOMParser().parseFromString(e,`text/html`),r=e=>new URL(e,t).href,o=[...n.querySelectorAll(`script[src], link[rel=modulepreload][href], link[rel=stylesheet][href]`)].map(e=>r(e.getAttribute(`src`)||e.getAttribute(`href`))),s=[...n.querySelectorAll(`img[src]`)].map(e=>r(e.getAttribute(`src`)));return Promise.all([...o.map(a),...s.map(i),...m().map(e=>/\.webp$/.test(e)?i(`/about/`+e):a(`/about/`+e))])})}function m(){return pe()?[`phone/plaquep.json`,`phone/plaquep.webp`,`phone/plaquep-normal.webp`,`phone/plaquep-shape.webp`,`phone/plaquep-aux.webp`]:[`plaque.json`,`plaque.webp`,`plaque-normal.webp`,`plaque-shape.webp`,`plaque-aux.webp`,`plaque-ink.webp`,`plaquen.webp`,`plaquen-normal.webp`,`plaquen-shape.webp`]}let h=()=>{if(pe()){let e=document.querySelector(`#intro a.i-me`);e&&d(e.href).catch(()=>{});return}let e=window.requestIdleCallback||(e=>setTimeout(e,300)),t=m(),n=()=>{let r=t.shift();r&&e(()=>{fetch(`/about/`+r,{priority:`low`}).catch(()=>{}).finally(n)},{timeout:4e3})};n()};window.__heroTextRevealed?h():window.addEventListener(`hero:text-revealed`,()=>setTimeout(h,pe()?0:1500),{once:!0}),window.addEventListener(`pageshow`,e=>{if(e.persisted&&b&&(b=!1,a(!1)),e.persisted&&c&&(c=!1,F.resumeDownloads&&F.resumeDownloads()),!e.persisted||!B.out)return;let t=()=>{B.out=null,B.done=!1,B.reveal=!0,B.t0=null,B.rt=0,F.kick&&F.kick()},n=F.exitReturn&&F.exitReturn(t),r=document.getElementById(`handoff-veil`);r&&(r.style.transition=`opacity 0.25s ease`,r.style.opacity=`0`,setTimeout(()=>r.remove(),300)),n||(F.exitCancel&&F.exitCancel(),t()),F.kick&&F.kick()})}function U(e){let t=e.vw,n=e.vh;E.forEach(([e,r,i,a],o)=>M.uniforms.bOrig.value[o].set(e*t,r*n,i,a))}function W(e){let t=window.innerWidth,n=window.innerHeight;return(r,i,a,o)=>E.some(([s,c,l,u])=>{let d=Math.min(Math.max((e-l)/(1-l),0),1);if(d<=0)return!1;let f=s*t,p=(1-c)*n,m=Math.max(Math.abs(a-f),Math.abs(o-f)),h=Math.max(Math.abs(r-p),Math.abs(i-p));return Math.hypot(m,h)/n<fe(d)*u})}return F}var gr=tr();if(F({section:gr.cta.el,bg:gr.cta.bg}),new URLSearchParams(location.search).has(`cta`)){let e=()=>window.scrollTo(0,gr.cta.el.getBoundingClientRect().top+window.scrollY);addEventListener(`load`,()=>{setTimeout(e,600),setTimeout(e,2500)})}hr({section:gr,intro:I(),onIntroStart:()=>L.wake()}),(e=>`requestIdleCallback`in window?requestIdleCallback(e,{timeout:2500}):setTimeout(e,800))(()=>S(async()=>{let{mountSoundUi:e}=await import(`./sound-ui-DxlZDUe5.js`);return{mountSoundUi:e}},__vite__mapDeps([5,6,4])).then(({mountSoundUi:e})=>e({waitFor:e=>{window.__heroTextRevealed?e():window.addEventListener(`hero:text-revealed`,e,{once:!0})},dark:()=>!document.documentElement.classList.contains(`pd-open`)&&window.scrollY>window.innerHeight*1.5}))),P&&(window.__sound=L);export{pe as a,ye as i,G as n,he as o,be as r,q as t};