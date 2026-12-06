"use strict";
// Transparent browser-only sales decision lab. No AI, network, storage or real customer data.
const CATALOGUE=Object.freeze([
 {id:'dell',brand:'Dell',model:'Latitude 5420',price:930,ram:8,storage:'256GB SSD',condition:'Refurbished',stock:4},
 {id:'hp',brand:'HP',model:'EliteBook 840',price:1000,ram:8,storage:'256GB SSD',condition:'Refurbished',stock:5},
 {id:'lenovo',brand:'Lenovo',model:'ThinkPad T14',price:1350,ram:16,storage:'512GB SSD',condition:'Refurbished',stock:3},
 {id:'acer',brand:'Acer',model:'Aspire 5',price:1700,ram:8,storage:'512GB SSD',condition:'New',stock:2},
 {id:'probook',brand:'HP',model:'ProBook 440',price:1490,ram:16,storage:'512GB SSD',condition:'Refurbished',stock:0}
]);
const $=id=>document.getElementById(id);
const money=n=>'RM'+n.toLocaleString('en-MY');
const BRAND_RE='dell|hp|lenovo|acer';
function fresh(){return {budget:null,excluded:new Set(),preferred:null,newOnly:false,handler:'advisor',journey:null,turn:0,interest:'Finding a laptop',selected:null,lastIntent:'',lastEnquiry:''};}
let state=fresh();
function eligible(item,s=state){const reasons=[];if(item.stock<=0)reasons.push('out of stock');if(s.budget!==null&&item.price>s.budget)reasons.push('above budget');if(s.excluded.has(item.brand.toLowerCase()))reasons.push('excluded brand');if(s.preferred&&item.brand.toLowerCase()!==s.preferred)reasons.push('not preferred brand');if(s.newOnly&&item.condition!=='New')reasons.push('not verified new');return reasons;}
function matches(){return CATALOGUE.filter(x=>eligible(x).length===0).sort((a,b)=>a.price-b.price);}
function parse(text){const low=text.toLowerCase().replace(/[’]/g,"'");let understood=false;let intent='';let changed=false;const brandNames=['dell','hp','lenovo','acer'];
 let budgetMatch=low.match(/(?:under|below|less than|up to|max(?:imum)?|budget(?:\s+is|\s+of|\s*:)?|bawah|kurang(?:\s+daripada)?)\s*(?:rm\s*)?([\d,]{2,6})\b|\brm\s*([\d,]{2,6})\b/);
 if(budgetMatch){const n=Number((budgetMatch[1]||budgetMatch[2]).replace(/,/g,''));if(n>=100&&n<=50000){state.budget=n;understood=true;changed=true;intent='budget';}}
 if(/(?:no budget|any budget|budget doesn't matter|regardless of budget)/.test(low)){state.budget=null;understood=true;changed=true;intent='budget';}
 const excluded=/(?:besides|except|other than|not|no|avoid|without|selain|bukan|tak nak|jangan)\s+(?:(?:a|an|the|any|brand|brands|model|models|laptops?|computers?)\s+)?(dell|hp|lenovo|acer)\b/g;
 let match;while((match=excluded.exec(low))!==null){state.excluded.add(match[1]);if(state.preferred===match[1])state.preferred=null;understood=true;changed=true;intent='exclusion';}
 for(const brand of brandNames){const accept=new RegExp('\\b'+brand+'\\s+(?:is\\s+)?(?:fine|ok|okay|acceptable|works|is good)|(?:actually|now)\\s+(?:i\\s+)?(?:want|prefer|like)\\s+'+brand,'i');if(accept.test(low)){state.excluded.delete(brand);state.preferred=brand;understood=true;changed=true;intent='reversal';}}
 const prefer=low.match(/\b(?:show me|looking for|want|prefer|need|do you have|any|have any)\s+(?:(?:a|some|the|other|different)\s+)?(dell|hp|lenovo|acer)\b/);
 if(prefer&&!state.excluded.has(prefer[1])){state.preferred=prefer[1];understood=true;changed=true;intent='preference';}
 if(/(?:don't|do not|dont|no|not|avoid|without|tak nak|bukan)\s+(?:(?:any|a)\s+)?(?:refurbished|used|second[- ]?hand)/.test(low)||/\b(?:brand new|new only|only new|new units?|new laptops?)\b/.test(low)){state.newOnly=true;understood=true;changed=true;intent='condition';}
 if(/(?:refurbished|used|second[- ]?hand)\s+(?:is\s+)?(?:fine|okay|ok|acceptable)/.test(low)){state.newOnly=false;understood=true;changed=true;intent='condition';}
 if(/\b(compare|comparison|difference|versus|vs\.?|better option|which is better)\b/.test(low)){understood=true;intent='compare';}
 if(/\b(stock|available|availability|in stock|left|units?)\b/.test(low)){understood=true;intent='stock';}
 if(/\b(why|reason|how come|doesn't match|not available)\b/.test(low)){understood=true;intent='why';}
 if(/\b(price|cost|how much|cheaper|expensive)\b/.test(low)){understood=true;intent='price';}
 if(/\b(hi|hello|hey|good morning|hai|salam)\b/.test(low)&&!understood){understood=true;intent='greeting';}
 if(/\b(laptop|notebook|computer|komputer)\b/.test(low)&&!understood){understood=true;intent='discover';}
 // A named but unknown brand should not be hallucinated into an alternative.
 if(/\b(asus|apple|macbook|msi|samsung|huawei)\b/.test(low)&&!understood){understood=true;intent='unknownBrand';}
 if(!intent&&changed)intent='discover';
 return {understood,intent,changed};
}
function describe(p){return `${p.brand} ${p.model} — ${money(p.price)}\n${p.ram}GB RAM · ${p.storage} · ${p.condition} · ${p.stock} fictional units listed`}
function explainNoMatch(){const r=[];if(state.budget!==null)r.push(`up to ${money(state.budget)}`);if(state.excluded.size)r.push('excluding '+[...state.excluded].map(b=>b.toUpperCase()).join(', '));if(state.preferred)r.push('preferring '+state.preferred.toUpperCase());if(state.newOnly)r.push('verified new units only');let txt=`There are no verified fictional in-stock laptops matching ${r.length?r.join('; '):'those requirements'}.`;
 if(state.newOnly)txt+=' The only new model here is the Acer Aspire 5 at RM1,700; it may exceed your budget.';
 else if(state.budget!==null&&state.budget<930)txt+=' The lowest-price listed in-stock laptop is RM930.';
 else txt+=' You can adjust a restriction, or request staff assistance.';
 return txt;
}
function response(intent){const items=matches();if(state.handler==='staff')return {text:'Staff has taken over this demonstration. No automatic answer is generated. Return control to the simulated Advisor to continue.',status:'Staff ownership'};
 if(intent==='greeting')return {text:'Welcome! Tell me your budget, preferred brand, or whether you need a new laptop. I will check those requirements against the fictional catalogue.',status:'Need customer requirements'};
 if(intent==='unknownBrand')return {text:'That brand is not in this fictional catalogue. I cannot verify its price or availability here. You can compare the listed Dell, HP, Lenovo and Acer models instead.',status:'Unavailable catalogue brand'};
 if(intent==='compare'){
 if(items.length<2)return {text:items.length===1?`Only ${items[0].brand} ${items[0].model} currently matches your restrictions, so there is no second eligible product to compare. You could change the budget or exclusions.`:explainNoMatch(),status:'Insufficient eligible options'};
 const [a,b]=items;return {text:`Let's compare the two lowest-priced eligible laptops:\n\n${a.brand} ${a.model}: ${money(a.price)}, ${a.ram}GB RAM, ${a.storage}.\n${b.brand} ${b.model}: ${money(b.price)}, ${b.ram}GB RAM, ${b.storage}.\n\nThe ${b.brand} option costs ${money(b.price-a.price)} more${b.ram>a.ram?` and adds ${b.ram-a.ram}GB RAM`:''}. Both are listed as ${a.condition===b.condition?a.condition.toLowerCase():'having different conditions'}. Which matters more—price or memory?`,status:'Verified comparison'};
 }
 if(intent==='why'){
 const rejected=CATALOGUE.map(p=>({p,reasons:eligible(p)})).filter(x=>x.reasons.length>0).slice(0,3);
 return {text:rejected.length?'Here is why some models do not qualify:\n\n'+rejected.map(x=>`${x.p.brand} ${x.p.model}: ${x.reasons.join(', ')}.`).join('\n')+'\n\nThese checks use the fictional catalogue, not an AI guess.':'All five fictional records currently meet the active filters (where in stock).',status:'Eligibility explained'};
 }
 if(intent==='stock'&&items.length)return {text:'Stock is checked from the fictional catalogue:\n\n'+items.slice(0,3).map(p=>`${p.brand} ${p.model}: ${p.stock} units listed · ${money(p.price)}`).join('\n')+'\n\nFor a real sale, staff would reconfirm availability.',status:'Fictional stock checked'};
 if(!items.length)return {text:explainNoMatch(),status:'No eligible inventory'};
 const list=items.slice(0,2);let intro='';if(intent==='exclusion')intro='Understood. I have removed the excluded brand from the eligible options. ';
 else if(intent==='reversal')intro='Got it—I have updated your brand preference. ';
 else if(intent==='condition')intro='I have applied your condition requirement. ';
 else if(intent==='budget')intro='Your updated budget is now applied. ';
 else if(intent==='price')intro='Here are the current fictional prices for eligible stock. ';
 else if(intent==='preference')intro='I checked the brand you requested. ';
 else intro='I checked the available fictional inventory. ';
 const text=intro+(list.length===1?'One model qualifies:':'The closest matching options are:')+'\n\n'+list.map((p,i)=>`${i+1}. ${describe(p)}`).join('\n\n')+'\n\nWould you like to compare them, check stock or change a requirement?';return {text,status:'Inventory-filtered recommendation'};
}
function suggestions(){if(state.handler==='staff')return ['Return to AI'];if(state.turn===0)return ['I need a laptop under RM1,000','Show me HP laptops under RM1,500','I only want new laptops'];const all=[];const items=matches();if(!state.excluded.has('dell'))all.push('Anything besides Dell?');if(state.excluded.has('dell'))all.push('Dell is fine now');if(!state.newOnly)all.push('No refurbished laptops');else all.push('Refurbished is okay');if(state.budget!==1000)all.push('My budget is RM1,000');else all.push('Increase budget to RM1,800');if(items.length>=2)all.push('Compare these options');all.push('Why were other models excluded?');return all.slice(0,5);}
function append(role,msg,meta=''){const line=document.createElement('div');line.className='message '+role;const label=document.createElement('div');label.className='message-label';label.textContent=role==='customer'?'Customer':role==='staff'?'Staff control':'Sales Advisor · deterministic demo';const bubble=document.createElement('div');bubble.className='bubble '+(role==='system'?'':role);bubble.textContent=msg;line.append(label,bubble);if(meta){const sub=document.createElement('div');sub.className='meta-note';sub.textContent=meta;line.appendChild(sub);} $('chat-log').appendChild(line);$('chat-log').scrollTop=$('chat-log').scrollHeight;}
function send(raw){const text=String(raw||'').trim().slice(0,250);if(!text)return;append('customer',text);state.turn++;state.lastEnquiry=text;
 if(state.handler==='staff'){append('staff','Staff takeover active. In the installed application, staff would reply manually from the authenticated dashboard. This public demo does not send any message.');update();return;}
 const result=parse(text);if(!result.understood){append('ai','I cannot reliably interpret that question in this browser demo. Try a budget, brand, condition, stock, or comparison request—or request a live demo to see Qwen handle free-form language.','Not understood · no invented answer');state.lastIntent='unsupported';state.interest='Needs clarification';update();return;}
 state.lastIntent=result.intent;state.interest=result.intent==='compare'?'Comparing eligible products':result.intent==='condition'?'Checking laptop condition':result.intent==='unknownBrand'?'Asking about unlisted brand':'Finding a laptop';const answer=response(result.intent);append('ai',answer.text,answer.status);update();}
function update(){const m=matches();$('sum-budget').textContent=state.budget===null?'Not stated':`Up to ${money(state.budget)}`;$('sum-preferred').textContent=state.preferred?state.preferred.toUpperCase():'No preference';$('sum-exclusions').textContent=state.excluded.size?[...state.excluded].map(x=>x.toUpperCase()).join(', '):'None';$('sum-condition').textContent=state.newOnly?'New only':'Any / unconfirmed';$('sum-interest').textContent=state.interest;$('sum-action').textContent=state.handler==='staff'?'Staff member handles the next response.':state.lastIntent==='unsupported'?'Clarify the request. Do not fabricate an offer.':!state.turn?'Begin a guided journey.':m.length?'Confirm the customer’s priority and recheck live stock before making an offer.':'Explain that no verified match exists; ask which constraint could change.';$('match-count').textContent=`${m.length} of ${CATALOGUE.length} eligible`;const list=$('decision-list');list.replaceChildren();for(const p of CATALOGUE){const reasons=eligible(p);const d=document.createElement('div');d.className='decision-item'+(reasons.length?'':' good');const name=document.createElement('strong');name.textContent=`${p.brand} ${p.model} · ${money(p.price)}`;const why=document.createElement('small');why.textContent=reasons.length?'Excluded: '+reasons.join(' · '):'✓ Eligible · '+p.stock+' fictional units';d.append(name,why);list.append(d);}const suggestionsList=$('suggestion-list');suggestionsList.replaceChildren();for(const s of suggestions()){const b=document.createElement('button');b.type='button';b.textContent=s;b.addEventListener('click',()=>s==='Return to AI'?toggleTakeover():send(s));suggestionsList.append(b);} $('handler-status').textContent=state.handler==='staff'?'Human takeover · simulated':'Advisor demonstration active';$('takeover').textContent=state.handler==='staff'?'Return to AI':'Take over';}
function reset(){state=fresh();$('chat-log').replaceChildren();document.querySelectorAll('[data-journey]').forEach(b=>b.classList.remove('active'));append('ai','Welcome. Choose a customer journey above, or ask about a laptop, price, stock or brand. You will see the eligibility checks update as requirements change.','Guided browser simulation · no live AI');$('customer-input').value='';update();}
function startJourney(name){reset();state.journey=name;const button=document.querySelector(`[data-journey="${name}"]`);if(button)button.classList.add('active');const openings={budget:'I need a laptop under RM1,000',condition:'I only want new laptops under RM1,500',stock:'Show me HP laptops under RM1,500'};send(openings[name]);$('chat-log').scrollTop=$('chat-log').scrollHeight;}
function toggleTakeover(){state.handler=state.handler==='staff'?'advisor':'staff';append('staff',state.handler==='staff'?'Human takeover demonstrated. Automatic Advisor suggestions are paused.':'Return to AI demonstrated. Future enquiries are again handled by the simulator.');update();}
function renderInventory(){const host=$('inventory-list');host.replaceChildren();for(const p of CATALOGUE){const div=document.createElement('div');div.className='product';const title=document.createElement('b');title.textContent=`${p.brand} ${p.model}`;const txt=document.createElement('span');txt.textContent=`${money(p.price)} · ${p.ram}GB RAM · ${p.condition} · ${p.stock} fictional units`;div.append(title,txt);host.append(div);}}
if(typeof document!=='undefined')document.addEventListener('DOMContentLoaded',()=>{renderInventory();reset();$('reset-chat').addEventListener('click',reset);document.querySelectorAll('[data-journey]').forEach(b=>b.addEventListener('click',()=>startJourney(b.dataset.journey)));$('takeover').addEventListener('click',toggleTakeover);$('chat-form').addEventListener('submit',e=>{e.preventDefault();send($('customer-input').value);$('customer-input').value='';$('customer-input').focus();});});
// Exposed for offline QA tests only when executed in a Node VM context.
if(typeof module!=='undefined'&&module.exports)module.exports={CATALOGUE,fresh,eligible,matches,parse,response,resetForTests:()=>{state=fresh()},getState:()=>state};
