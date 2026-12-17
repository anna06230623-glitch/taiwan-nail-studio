(() => {
  const DATA = window.NAIL_DATA;
  const CONFIG = window.SITE_CONFIG || {};
  const STORE_KEY = "nail-garden-state-v1";
  const ADMIN_EMAIL = "f231427315anna06230623@gmail.com";
  const $ = (s, r=document) => r.querySelector(s);
  const $$ = (s, r=document) => [...r.querySelectorAll(s)];
  const money = n => `NT$${Math.round(Number(n)||0).toLocaleString("zh-TW")}`;
  const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const uid = p => `${p}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2,7)}`;
  const today = () => new Date().toISOString().slice(0,10);
  const designerById = id => DATA.designers.find(d=>d.id===id) || DATA.designers[0];
  const designById = id => state.designs.find(d=>d.id===id) || DATA.designs.find(d=>d.id===id);
  const packageById = id => DATA.packages.find(p=>p.id===id);

  function seedState() {
    const users = [
      {id:"u-admin",name:"店長",email:ADMIN_EMAIL,password:"admin1234",role:"admin",status:"active",joined:"2025-01-05",favoriteStyle:"法式優雅",favoriteColor:"裸粉",visits:48,spend:68400},
      {id:"u-demo",name:"示範顧客",email:"demo@nailgarden.tw",password:"demo1234",role:"customer",status:"active",joined:"2025-03-12",favoriteStyle:"甜美少女",favoriteColor:"粉色",visits:8,spend:10640},
      {id:"u-mei",name:"小美",email:"mei@example.com",password:"demo1234",role:"customer",status:"active",joined:"2025-06-20",favoriteStyle:"新娘婚禮",favoriteColor:"白色",visits:5,spend:12800},
      {id:"u-ling",name:"小玲",email:"ling@example.com",password:"demo1234",role:"customer",status:"active",joined:"2025-09-02",favoriteStyle:"簡約日常",favoriteColor:"裸粉",visits:12,spend:13920},
      {id:"u-anna",name:"安娜",email:"anna@example.com",password:"demo1234",role:"customer",status:"active",joined:"2025-11-18",favoriteStyle:"個性藝術",favoriteColor:"紫色",visits:4,spend:7240},
      {id:"u-jo",name:"Jo",email:"jo@example.com",password:"demo1234",role:"customer",status:"disabled",joined:"2024-12-01",favoriteStyle:"華麗派對",favoriteColor:"紅色",visits:2,spend:2960}
    ];
    const bookings = [
      {id:"BK-1001",name:"小美",email:"mei@example.com",phone:"0912-000-001",designId:"bridal-pearl",designerId:"mia",date:"2026-12-20",time:"13:00",people:1,addons:["care"],total:2480,deposit:744,duration:150,status:"已確認",note:"婚禮前試做",createdAt:"2026-12-15"},
      {id:"BK-1002",name:"小玲",email:"ling@example.com",phone:"0912-000-002",designId:"office-nude",designerId:"lin",date:"2026-12-21",time:"10:00",people:1,addons:[],total:880,deposit:264,duration:65,status:"待確認",note:"上班低調款",createdAt:"2026-12-16"},
      {id:"BK-1003",name:"安娜",email:"anna@example.com",phone:"0912-000-003",designId:"cat-eye",designerId:"yuki",date:"2026-12-22",time:"16:00",people:2,addons:["crystal"],total:3860,deposit:1158,duration:115,status:"已確認",note:"和朋友一起",createdAt:"2026-12-16"},
      {id:"BK-1004",name:"示範顧客",email:"demo@nailgarden.tw",phone:"0912-000-004",designId:"rose-gel",designerId:"yuki",date:"2026-12-10",time:"14:30",people:1,addons:["remove"],total:1280,deposit:384,duration:95,status:"已完成",note:"",createdAt:"2026-12-05"}
    ];
    const orders = [
      {id:"ORD-2001",name:"小美",email:"mei@example.com",phone:"0912-000-001",items:[{id:"bridal-package",qty:1,price:3680}],total:3680,status:"已確認",delivery:"到店使用",payment:"銀行轉帳",createdAt:"2026-12-15"},
      {id:"ORD-2002",name:"示範顧客",email:"demo@nailgarden.tw",phone:"0912-000-004",items:[{id:"first-visit",qty:1,price:1680}],total:1512,status:"待確認",delivery:"電子禮券",payment:"到店付款",createdAt:"2026-12-16"}
    ];
    return {designs:DATA.designs.map(d=>({...d,active:true})),users,bookings,orders,cart:[],savedBookings:[],session:null,promo:"",audit:[{id:uid("log"),at:new Date().toISOString(),actor:"系統",action:"初始化示範資料"}]};
  }
  function loadState(){try{const raw=localStorage.getItem(STORE_KEY);if(raw){const s=JSON.parse(raw);if(s.designs&&s.users){let admin=s.users.find(u=>u.email?.toLowerCase()===ADMIN_EMAIL);if(!admin){admin=s.users.find(u=>u.id==="u-admin")||s.users.find(u=>u.role==="admin");if(admin)admin.email=ADMIN_EMAIL;}if(admin){admin.role="admin";admin.status="active";if(!s.adminGmailMigrated){admin.password="admin1234";s.adminGmailMigrated=true;}}else{s.users.unshift({id:"u-admin",name:"店長",email:ADMIN_EMAIL,password:"admin1234",role:"admin",status:"active",joined:today(),favoriteStyle:"法式優雅",favoriteColor:"裸粉",visits:0,spend:0});s.adminGmailMigrated=true;}return s;}}}catch(e){}return seedState();}
  let state = loadState();
  const save = () => localStorage.setItem(STORE_KEY, JSON.stringify(state));
  const currentUser = () => state.users.find(u=>u.id===state.session) || null;
  const isAdmin = () => currentUser()?.role === "admin";
  function audit(action){state.audit.unshift({id:uid("log"),at:new Date().toISOString(),actor:currentUser()?.email||"訪客",action});state.audit=state.audit.slice(0,100);save();}
  function toast(msg){const t=$("#toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2600);}
  function showView(name){$$(".view").forEach(v=>v.classList.toggle("active",v.id===`view-${name}`));$$(".main-nav button").forEach(b=>b.classList.toggle("active",b.dataset.view===name));window.scrollTo({top:0,behavior:"smooth"});if(name==="admin")renderAdmin();if(name==="cart")renderCart();}
  function fillSelect(sel, values, allLabel){sel.innerHTML=`<option value="all">${allLabel}</option>`+values.map(v=>`<option value="${esc(v)}">${esc(v)}</option>`).join("");}
  function stars(r){return "★".repeat(Math.round(r))+"☆".repeat(5-Math.round(r));}

  function designCard(d){
    const designer=designerById(d.designer);
    return `<article class="product-card">
      <button class="product-image" data-design="${d.id}"><img src="${esc(d.image)}" alt="${esc(d.name)}真實照片" loading="lazy"><span class="product-tag">${esc(d.style)}</span></button>
      <div class="product-body"><div class="product-meta"><span>${esc(d.color)}・${esc(d.season)}</span><span>${d.duration} 分鐘</span></div>
      <h3>${esc(d.name)}</h3><p>${esc(d.description)}</p>
      <div class="rating">${stars(d.rating)} ${d.rating.toFixed(1)}・${d.bookings.toLocaleString()} 次預約</div>
      <div class="product-meta"><span>${esc(designer.name)}</span><span>${esc(d.shape)}</span></div>
      <div class="price-row"><strong>${money(d.price)}</strong><del>${money(d.compareAt)}</del></div>
      <div class="card-actions"><button class="btn btn-outline" data-design="${d.id}">看詳情</button><button class="btn btn-primary" data-book="${d.id}">預約此款</button></div></div></article>`;
  }
  function renderHome(){
    const occImages={"日常上班":"office-nude","約會":"rose-gel","婚禮":"bridal-pearl","派對":"cat-eye","旅行":"nature-floral","節慶":"classic-red","面試":"nude-french","拍照":"complex-art"};
    $("#occasionGrid").innerHTML=DATA.occasions.map(o=>{const d=designById(occImages[o]);return `<button class="occasion-card" data-occasion="${o}"><img src="${esc(d.image)}" alt="${o}美甲"><span>${o}</span><small>${state.designs.filter(x=>x.active&&x.occasions.includes(o)).length} 款可選</small></button>`;}).join("");
    $("#packageGrid").innerHTML=DATA.packages.map(p=>`<article class="bundle-card"><img src="${esc(p.image)}" alt="${esc(p.name)}"><div><span class="pill">${esc(p.badge)}</span><h3>${esc(p.name)}</h3><p>${esc(p.subtitle)}</p><div class="price-row"><strong>${money(p.price)}</strong><del>${money(p.original)}</del></div><button class="btn btn-primary full" data-package="${p.id}">加入購物車</button></div></article>`).join("");
    $("#featuredGrid").innerHTML=[...state.designs].filter(d=>d.active).sort((a,b)=>b.bookings-a.bookings).slice(0,4).map(designCard).join("");
  }

  function filteredDesigns(){
    const q=$("#filterSearch").value.trim().toLowerCase(), style=$("#filterStyle").value, color=$("#filterColor").value, occ=$("#filterOccasion").value, season=$("#filterSeason").value, price=$("#filterPrice").value, duration=$("#filterDuration").value, sort=$("#filterSort").value;
    let list=state.designs.filter(d=>d.active);
    if(q)list=list.filter(d=>`${d.name} ${d.style} ${d.color} ${d.tags.join(" ")} ${d.description}`.toLowerCase().includes(q));
    if(style!=="all")list=list.filter(d=>d.style===style);
    if(color!=="all")list=list.filter(d=>d.color===color);
    if(occ!=="all")list=list.filter(d=>d.occasions.includes(occ));
    if(season!=="all")list=list.filter(d=>d.season===season||d.season==="四季");
    if(price!=="all"){const [a,b]=price.split("-").map(Number);list=list.filter(d=>d.price>=a&&d.price<=b);}
    if(duration!=="all"){const v=Number(duration);list=list.filter(d=>v===121?d.duration>120:d.duration<=v);}
    const sorters={bookings:(a,b)=>b.bookings-a.bookings,rating:(a,b)=>b.rating-a.rating,priceAsc:(a,b)=>a.price-b.price,priceDesc:(a,b)=>b.price-a.price,duration:(a,b)=>a.duration-b.duration};
    return list.sort(sorters[sort]||sorters.bookings);
  }
  function barChart(el, entries){
    const max=Math.max(1,...entries.map(e=>e[1]));
    el.innerHTML=entries.length?entries.map(([k,v])=>`<div class="bar-row"><span>${esc(k)}</span><div class="bar-track"><i style="width:${Math.max(4,v/max*100)}%"></i></div><strong>${v}</strong></div>`).join(""):'<p class="muted">目前沒有資料</p>';
  }
  function donut(el, entries){
    const total=entries.reduce((s,e)=>s+e[1],0)||1;let acc=0;const colors=["#8a2f5b","#d94f7a","#d9a441","#7b5ea7","#3f7f8c","#6a9a5b","#c65f3d","#555","#e7a6c2","#999"];
    const parts=entries.map((e,i)=>{const start=acc/total*360;acc+=e[1];const end=acc/total*360;return `${colors[i%colors.length]} ${start}deg ${end}deg`;});
    el.innerHTML=`<div class="donut" style="background:conic-gradient(${parts.join(",")||"#eee 0deg 360deg"})"><span>${total}<small>款</small></span></div><div class="legend">${entries.map((e,i)=>`<span><i style="background:${colors[i%colors.length]}"></i>${esc(e[0])} ${e[1]}</span>`).join("")}</div>`;
  }
  function heatmap(el, rows, cols, list, rowFn, colFn){
    const counts={};let max=1;list.forEach(d=>{colFn(d).forEach(c=>{const k=`${rowFn(d)}|${c}`;counts[k]=(counts[k]||0)+1;max=Math.max(max,counts[k]);});});
    el.innerHTML=`<table class="heatmap"><thead><tr><th></th>${cols.map(c=>`<th>${esc(c)}</th>`).join("")}</tr></thead><tbody>${rows.map(r=>`<tr><th>${esc(r)}</th>${cols.map(c=>{const v=counts[`${r}|${c}`]||0;return `<td style="background:rgba(138,47,91,${v?0.12+v/max*0.75:0.03})" class="${v/max>0.55?"light":""}">${v||"–"}</td>`;}).join("")}</tr>`).join("")}</tbody></table>`;
  }
  function scatter(el,list){
    if(!list.length){el.innerHTML='<p class="muted">目前沒有資料</p>';return;}
    const w=760,h=300,pad=48,maxP=Math.max(...list.map(d=>d.price))*1.08,minP=Math.min(...list.map(d=>d.price))*0.85,maxB=Math.max(...list.map(d=>d.bookings));
    const x=p=>pad+(p-minP)/(maxP-minP)*(w-pad*2), y=r=>h-pad-(r-4.4)/(5.05-4.4)*(h-pad*2);
    el.innerHTML=`<svg class="scatter" viewBox="0 0 ${w} ${h}" role="img" aria-label="價格與評分散佈圖">
      ${[4.5,4.7,4.9].map(r=>`<line x1="${pad}" y1="${y(r)}" x2="${w-pad}" y2="${y(r)}" class="gridline"/><text x="8" y="${y(r)+4}">${r}</text>`).join("")}
      ${list.map(d=>`<circle cx="${x(d.price)}" cy="${y(d.rating)}" r="${7+d.bookings/maxB*12}" class="scatter-dot"><title>${esc(d.name)} ${money(d.price)} 評分 ${d.rating}</title></circle>`).join("")}
      <text x="${pad}" y="${h-10}">${money(minP)}</text><text x="${w-pad-70}" y="${h-10}">${money(maxP)}</text></svg>`;
  }
  function renderDesigns(){
    const list=filteredDesigns();
    const avg=list.length?list.reduce((s,d)=>s+d.price,0)/list.length:0, rating=list.length?list.reduce((s,d)=>s+d.rating,0)/list.length:0, bookings=list.reduce((s,d)=>s+d.bookings,0), mins=list.length?Math.min(...list.map(d=>d.duration)):0;
    $("#designKpis").innerHTML=[[list.length,"符合款式"],[money(avg),"平均價格"],[rating.toFixed(2),"平均評分"],[bookings.toLocaleString(),"累計預約"],[mins?`${mins} 分鐘`:"–","最快施作"]].map(x=>`<div class="kpi"><strong>${x[0]}</strong><span>${x[1]}</span></div>`).join("");
    const countBy=fn=>{const m={};list.forEach(d=>{const k=fn(d);m[k]=(m[k]||0)+1;});return Object.entries(m).sort((a,b)=>b[1]-a[1]);};
    barChart($("#styleChart"),countBy(d=>d.style));donut($("#colorChart"),countBy(d=>d.color));
    heatmap($("#occasionHeatmap"),DATA.styles,DATA.occasions,list,d=>d.style,d=>d.occasions);scatter($("#priceScatter"),list);
    $("#resultTitle").textContent=list.length?"篩選結果":"沒有符合的款式";$("#resultCount").textContent=`共 ${list.length} 款`;
    $("#designGrid").innerHTML=list.length?list.map(designCard).join(""):'<div class="empty-state">請放寬篩選條件，或清除全部篩選。</div>';
    $("#designTable").innerHTML=list.map(d=>`<tr><td><button class="text-button" data-design="${d.id}">${esc(d.name)}</button></td><td>${esc(d.style)}</td><td>${esc(d.color)}</td><td>${esc(d.season)}</td><td>${money(d.price)}</td><td>${d.duration} 分鐘</td><td>${d.rating.toFixed(1)}</td><td>${d.bookings.toLocaleString()}</td><td>${esc(designerById(d.designer).name)}</td></tr>`).join("");
  }
  function openDesign(id){
    const d=designById(id);if(!d)return;const designer=designerById(d.designer);
    $("#designModalContent").innerHTML=`<div class="detail-layout"><img src="${esc(d.image)}" alt="${esc(d.name)}真實照片"><div>
      <p class="eyebrow">${esc(d.style)}・${esc(d.color)}</p><h2>${esc(d.name)}</h2><div class="rating">${stars(d.rating)} ${d.rating.toFixed(1)}・${d.bookings.toLocaleString()} 次預約</div>
      <p>${esc(d.description)}</p><dl class="detail-list"><div><dt>價格</dt><dd>${money(d.price)} <del>${money(d.compareAt)}</del></dd></div><div><dt>施作時間</dt><dd>${d.duration} 分鐘</dd></div><div><dt>甲型</dt><dd>${esc(d.shape)}</dd></div><div><dt>適合場合</dt><dd>${d.occasions.map(esc).join("、")}</dd></div><div><dt>設計師</dt><dd>${esc(designer.name)}（${esc(designer.specialty)}）</dd></div><div><dt>保養提醒</dt><dd>${esc(d.care)}</dd></div></dl>
      <div class="tag-row">${d.tags.map(t=>`<span>${esc(t)}</span>`).join("")}</div>
      <button class="btn btn-primary btn-large full" data-book="${d.id}">預約此款式</button>
      <p class="muted small">照片為真實照片，實際顏色會依螢幕、膚色與現場色卡略有差異。來源：<a href="${esc(d.source)}" target="_blank" rel="noopener">查看照片來源</a></p>
    </div></div>`;
    $("#designModal").hidden=false;
  }

  function encodeShare(obj){return btoa(unescape(encodeURIComponent(JSON.stringify(obj)))).replaceAll("+","-").replaceAll("/","_").replaceAll("=","");}
  function decodeShare(s){s=s.replaceAll("-","+").replaceAll("_","/");while(s.length%4)s+="=";return JSON.parse(decodeURIComponent(escape(atob(s))));}
  function bookingFromForm(){
    const f=new FormData($("#bookingForm"));const design=designById(f.get("designId"));const addons=$$('#addonList input:checked').map(i=>i.value);
    const addonItems=DATA.addons.filter(a=>addons.includes(a.id));const people=Number(f.get("people")||1);
    const unit=design.price+addonItems.reduce((s,a)=>s+a.price,0);const total=unit*people;const duration=design.duration+addonItems.reduce((s,a)=>s+a.duration,0);
    return {id:uid("BK").toUpperCase(),name:f.get("name"),phone:f.get("phone"),email:f.get("email"),designId:design.id,designerId:f.get("designerId"),date:f.get("date"),time:f.get("time"),people,addons,note:f.get("note"),total,deposit:Math.round(total*(CONFIG.depositRate||0.3)),duration,status:"待確認",createdAt:today()};
  }
  function renderBooking(booking, shared=false){
    const d=designById(booking.designId);if(!d)return;const designer=designerById(booking.designerId);const addonItems=DATA.addons.filter(a=>booking.addons?.includes(a.id));
    const shareUrl=`${location.origin}${location.pathname}#booking=${encodeShare(booking)}`;
    $("#bookingResult").innerHTML=`<article class="gift-card"><img src="${esc(d.image)}" alt="${esc(d.name)}"><div class="gift-card-body">
      <p class="eyebrow">${shared?"SHARED BOOKING":"YOUR BOOKING PLAN"}</p><h2>${esc(d.name)}</h2>
      <div class="gift-summary"><span>預約人<strong>${esc(booking.name)}</strong></span><span>設計師<strong>${esc(designer.name)}</strong></span><span>日期時間<strong>${esc(booking.date)} ${esc(booking.time)}</strong></span><span>人數<strong>${booking.people} 人</strong></span><span>施作時間<strong>${booking.duration} 分鐘</strong></span><span>狀態<strong>${esc(booking.status)}</strong></span></div>
      <h3>預約明細</h3><ul class="check-list"><li>${esc(d.name)}：${money(d.price)}／人</li>${addonItems.map(a=>`<li>${esc(a.name)}：${money(a.price)}／人</li>`).join("")||"<li>無加購服務</li>"}${booking.note?`<li>備註：${esc(booking.note)}</li>`:""}</ul>
      <div class="price-row big"><span>總金額</span><strong>${money(booking.total)}</strong></div><div class="price-row"><span>建議訂金</span><strong>${money(booking.deposit)}</strong></div>
      <label class="share-label">線上分享連結<input readonly value="${esc(shareUrl)}" onclick="this.select()"></label>
      <div class="card-actions"><button class="btn btn-outline" data-copy="${esc(shareUrl)}">複製分享連結</button>${shared?"":`<button class="btn btn-primary" id="saveBookingBtn">儲存並送出預約</button>`}</div>
      <p class="muted small">開啟分享連結後，預約內容會直接顯示在網頁上，不需要下載檔案。正式營運需串接行事曆確認時段。</p>
    </div></article>`;
    const saveBtn=$("#saveBookingBtn");if(saveBtn)saveBtn.onclick=()=>{
      const conflict=state.bookings.some(b=>b.designerId===booking.designerId&&b.date===booking.date&&b.time===booking.time&&b.status!=="已取消");
      if(conflict){toast("此設計師該時段已有預約，請改選其他時間或設計師");return;}
      state.bookings.unshift(booking);state.savedBookings.unshift(booking);audit(`新增預約 ${booking.id}`);save();renderSavedBookings();toast("預約已儲存，可在後台查看");
    };
  }
  function renderSavedBookings(){
    $("#savedBookings").innerHTML=state.savedBookings.length?state.savedBookings.map(b=>{const d=designById(b.designId);return `<article class="saved-card"><img src="${esc(d?.image||"")}" alt=""><div><h3>${esc(d?.name||"美甲預約")}</h3><p>${esc(b.date)} ${esc(b.time)}・${esc(designerById(b.designerId).name)}</p><strong>${money(b.total)}</strong><div class="card-actions"><button class="btn btn-outline" data-open-booking="${b.id}">線上查看</button><button class="btn btn-ghost" data-delete-booking="${b.id}">刪除</button></div></div></article>`;}).join(""):'<div class="empty-state">尚未儲存預約。完成左側規劃後，按「儲存並送出預約」。</div>';
  }

  function addPackage(id){const item=state.cart.find(i=>i.id===id);if(item)item.qty++;else state.cart.push({id,qty:1});save();renderCart();toast("已加入購物車");}
  function cartTotals(){
    const subtotal=state.cart.reduce((s,i)=>s+(packageById(i.id)?.price||0)*i.qty,0);let discount=0;const code=(state.promo||"").toUpperCase();
    if(code==="NAIL10")discount=subtotal*0.10;if(code==="FIRST200")discount=Math.min(200,subtotal);
    return {subtotal,discount,total:Math.max(0,subtotal-discount)};
  }
  function renderCart(){
    const count=state.cart.reduce((s,i)=>s+i.qty,0);$("#cartBadge").textContent=count;
    $("#cartItems").innerHTML=state.cart.length?state.cart.map(i=>{const p=packageById(i.id);return `<div class="cart-item"><img src="${esc(p.image)}" alt=""><div><h3>${esc(p.name)}</h3><p>${esc(p.subtitle)}</p><strong>${money(p.price)}</strong></div><div class="qty"><button data-qty="${i.id}|-1">−</button><span>${i.qty}</span><button data-qty="${i.id}|1">＋</button></div><button class="text-button" data-remove-cart="${i.id}">移除</button></div>`;}).join(""):'<div class="empty-state">購物車是空的。回到首頁挑選人氣套組。</div>';
    const t=cartTotals();$("#cartSummary").innerHTML=`<div><span>小計</span><strong>${money(t.subtotal)}</strong></div><div><span>優惠</span><strong>-${money(t.discount)}</strong></div><div class="total"><span>總計</span><strong>${money(t.total)}</strong></div>${state.promo?`<p class="muted">已套用優惠碼 ${esc(state.promo)}</p>`:""}`;
  }

  function renderAuth(){
    const u=currentUser();$("#sessionLabel").textContent=u?`${u.name}（${u.role==="admin"?"管理員":"顧客"}）`:"訪客";$("#authButton").textContent=u?"登出":"登入";
  }
  function openAuth(mode="login"){
    $("#authContent").innerHTML=mode==="login"?`<h2>會員登入</h2><form id="authForm" class="stack-form"><label>Email<input name="email" type="email" required placeholder="輸入 Email"></label><label>密碼<input name="password" type="password" required placeholder="輸入密碼"></label><button class="btn btn-primary btn-large full">登入</button></form><p class="muted">管理員：使用店長 Gmail 登入<br>顧客：demo@nailgarden.tw／demo1234</p><button class="text-button" id="switchRegister">還沒有帳號？註冊</button>`
    :`<h2>註冊會員</h2><form id="authForm" class="stack-form"><label>姓名<input name="name" required></label><label>Email<input name="email" type="email" required></label><label>密碼<input name="password" type="password" required minlength="6"></label><label>喜歡風格<select name="favoriteStyle">${DATA.styles.map(s=>`<option>${s}</option>`).join("")}</select></label><button class="btn btn-primary btn-large full">註冊並登入</button></form><button class="text-button" id="switchLogin">已有帳號？登入</button>`;
    $("#authModal").hidden=false;
    const swR=$("#switchRegister"),swL=$("#switchLogin");if(swR)swR.onclick=()=>openAuth("register");if(swL)swL.onclick=()=>openAuth("login");
    $("#authForm").onsubmit=e=>{e.preventDefault();const f=new FormData(e.target);
      if(mode==="login"){const u=state.users.find(x=>x.email.toLowerCase()===String(f.get("email")).toLowerCase()&&x.password===f.get("password"));if(!u)return toast("Email 或密碼錯誤");if(u.status!=="active")return toast("此帳號已停用");state.session=u.id;audit(`登入 ${u.email}`);}
      else{if(state.users.some(x=>x.email.toLowerCase()===String(f.get("email")).toLowerCase()))return toast("此 Email 已註冊");const u={id:uid("u"),name:f.get("name"),email:f.get("email"),password:f.get("password"),role:"customer",status:"active",joined:today(),favoriteStyle:f.get("favoriteStyle"),favoriteColor:"裸粉",visits:0,spend:0};state.users.push(u);state.session=u.id;audit(`註冊 ${u.email}`);}
      save();renderAuth();$("#authModal").hidden=true;toast("登入成功");if(isAdmin())showView("admin");
    };
  }

  let adminTab="overview";
  function adminFiltered(){
    const q=($("#adminSearch")?.value||"").trim().toLowerCase(), role=$("#adminRole")?.value||"all", us=$("#adminUserStatus")?.value||"all", bs=$("#adminBookingStatus")?.value||"all", style=$("#adminStyle")?.value||"all", color=$("#adminColor")?.value||"all";
    const users=state.users.filter(u=>(role==="all"||u.role===role)&&(us==="all"||u.status===us)&&(!q||`${u.name} ${u.email} ${u.favoriteStyle}`.toLowerCase().includes(q)));
    const designs=state.designs.filter(d=>(style==="all"||d.style===style)&&(color==="all"||d.color===color)&&(!q||`${d.name} ${d.style} ${d.color}`.toLowerCase().includes(q)));
    const bookings=state.bookings.filter(b=>(bs==="all"||b.status===bs)&&(!q||`${b.id} ${b.name} ${b.email} ${designById(b.designId)?.name||""}`.toLowerCase().includes(q)));
    const orders=state.orders.filter(o=>!q||`${o.id} ${o.name} ${o.email}`.toLowerCase().includes(q));
    return {users,designs,bookings,orders};
  }
  function renderAdmin(){
    const gate=$("#adminGate"),content=$("#adminContent");
    if(!isAdmin()){content.hidden=true;gate.hidden=false;gate.innerHTML=`<h2>請以管理員身分登入</h2><p>後台可管理用戶、款式、預約、訂單與操作紀錄。</p><button class="btn btn-primary" id="adminLoginBtn">管理員登入</button><p class="muted">請使用店長 Gmail 登入後台</p>`;$("#adminLoginBtn").onclick=()=>openAuth("login");return;}
    gate.hidden=true;content.hidden=false;
    const f=adminFiltered();const revenue=f.bookings.filter(b=>b.status!=="已取消").reduce((s,b)=>s+b.total,0)+f.orders.reduce((s,o)=>s+o.total,0);
    $("#adminKpis").innerHTML=[[f.users.length,"用戶"],[f.designs.filter(d=>d.active).length,"上架款式"],[f.bookings.length,"預約"],[f.orders.length,"套組訂單"],[money(revenue),"預估營收"]].map(x=>`<div class="kpi"><strong>${x[0]}</strong><span>${x[1]}</span></div>`).join("");
    $$("[data-admin-tab]").forEach(b=>b.classList.toggle("active",b.dataset.adminTab===adminTab));
    const panel=$("#adminPanel");
    if(adminTab==="overview"){
      const styleCounts={};f.bookings.forEach(b=>{const d=designById(b.designId);if(d)styleCounts[d.style]=(styleCounts[d.style]||0)+b.total;});
      const designerCounts={};f.bookings.forEach(b=>{const n=designerById(b.designerId).name;designerCounts[n]=(designerCounts[n]||0)+1;});
      const statusCounts={};f.bookings.forEach(b=>statusCounts[b.status]=(statusCounts[b.status]||0)+1);
      panel.innerHTML=`<div class="chart-grid"><article class="chart-card"><h3>各風格預約營收</h3><div id="adminStyleChart"></div></article><article class="chart-card"><h3>設計師預約量</h3><div id="adminDesignerChart"></div></article><article class="chart-card"><h3>預約狀態</h3><div id="adminStatusChart"></div></article><article class="chart-card wide"><h3>風格 × 顏色款式熱力表</h3><div id="adminHeatmap" class="heatmap-wrap"></div></article></div>`;
      barChart($("#adminStyleChart"),Object.entries(styleCounts).sort((a,b)=>b[1]-a[1]));barChart($("#adminDesignerChart"),Object.entries(designerCounts));donut($("#adminStatusChart"),Object.entries(statusCounts));heatmap($("#adminHeatmap"),DATA.styles,DATA.colors,f.designs,d=>d.style,d=> [d.color]);
    }
    if(adminTab==="users"){
      panel.innerHTML=`<div class="form-card"><h3>新增用戶</h3><form id="addUserForm" class="form-grid"><label>姓名<input name="name" required></label><label>Email<input name="email" type="email" required></label><label>密碼<input name="password" required value="demo1234"></label><label>角色<select name="role"><option value="customer">顧客</option><option value="admin">管理員</option></select></label><label>喜歡風格<select name="favoriteStyle">${DATA.styles.map(s=>`<option>${s}</option>`).join("")}</select></label><button class="btn btn-primary">新增用戶</button></form></div>
      <div class="table-card"><div class="table-scroll"><table><thead><tr><th>姓名</th><th>Email</th><th>角色</th><th>狀態</th><th>喜歡風格</th><th>到店次數</th><th>累計消費</th><th>操作</th></tr></thead><tbody>${f.users.map(u=>`<tr><td>${esc(u.name)}</td><td>${esc(u.email)}</td><td>${u.role==="admin"?"管理員":"顧客"}</td><td>${u.status==="active"?"啟用":"停用"}</td><td>${esc(u.favoriteStyle)}</td><td>${u.visits}</td><td>${money(u.spend)}</td><td><button class="text-button" data-toggle-user="${u.id}">${u.status==="active"?"停用":"啟用"}</button> <button class="text-button" data-reset-user="${u.id}">重設密碼</button> <button class="text-button danger" data-delete-user="${u.id}">刪除</button></td></tr>`).join("")}</tbody></table></div></div>`;
      $("#addUserForm").onsubmit=e=>{e.preventDefault();const fd=new FormData(e.target);if(state.users.some(u=>u.email===fd.get("email")))return toast("Email 已存在");state.users.push({id:uid("u"),name:fd.get("name"),email:fd.get("email"),password:fd.get("password"),role:fd.get("role"),status:"active",joined:today(),favoriteStyle:fd.get("favoriteStyle"),favoriteColor:"裸粉",visits:0,spend:0});audit(`新增用戶 ${fd.get("email")}`);save();renderAdmin();};
    }
    if(adminTab==="designs"){
      panel.innerHTML=`<div class="table-card"><div class="table-scroll"><table><thead><tr><th>款式</th><th>風格／顏色</th><th>價格</th><th>時間</th><th>評分</th><th>預約量</th><th>狀態</th><th>操作</th></tr></thead><tbody>${f.designs.map(d=>`<tr><td>${esc(d.name)}</td><td>${esc(d.style)}／${esc(d.color)}</td><td><input class="mini-input" type="number" value="${d.price}" data-price-design="${d.id}"></td><td>${d.duration} 分鐘</td><td>${d.rating.toFixed(1)}</td><td>${d.bookings.toLocaleString()}</td><td>${d.active?"上架":"下架"}</td><td><button class="text-button" data-save-design="${d.id}">儲存價格</button> <button class="text-button" data-toggle-design="${d.id}">${d.active?"下架":"上架"}</button></td></tr>`).join("")}</tbody></table></div></div>`;
    }
    if(adminTab==="bookings"){
      panel.innerHTML=`<div class="table-card"><div class="table-scroll"><table><thead><tr><th>編號</th><th>顧客</th><th>款式</th><th>設計師</th><th>日期時間</th><th>金額</th><th>狀態</th><th>操作</th></tr></thead><tbody>${f.bookings.map(b=>`<tr><td>${esc(b.id)}</td><td>${esc(b.name)}<br><small>${esc(b.email)}</small></td><td>${esc(designById(b.designId)?.name||"")}</td><td>${esc(designerById(b.designerId).name)}</td><td>${esc(b.date)} ${esc(b.time)}</td><td>${money(b.total)}</td><td><select data-booking-status="${b.id}">${["待確認","已確認","已完成","已取消"].map(s=>`<option ${s===b.status?"selected":""}>${s}</option>`).join("")}</select></td><td><button class="text-button danger" data-delete-admin-booking="${b.id}">刪除</button></td></tr>`).join("")}</tbody></table></div></div>`;
    }
    if(adminTab==="orders"){
      panel.innerHTML=`<div class="table-card"><div class="table-scroll"><table><thead><tr><th>編號</th><th>顧客</th><th>套組</th><th>金額</th><th>使用方式</th><th>狀態</th><th>操作</th></tr></thead><tbody>${f.orders.map(o=>`<tr><td>${esc(o.id)}</td><td>${esc(o.name)}<br><small>${esc(o.email)}</small></td><td>${o.items.map(i=>`${esc(packageById(i.id)?.name||i.id)} × ${i.qty}`).join("、")}</td><td>${money(o.total)}</td><td>${esc(o.delivery)}</td><td><select data-order-status="${o.id}">${["待確認","已確認","已完成","已取消"].map(s=>`<option ${s===o.status?"selected":""}>${s}</option>`).join("")}</select></td><td><button class="text-button danger" data-delete-order="${o.id}">刪除</button></td></tr>`).join("")}</tbody></table></div></div>`;
    }
    if(adminTab==="audit"){
      panel.innerHTML=`<div class="table-card"><div class="table-scroll"><table><thead><tr><th>時間</th><th>操作者</th><th>動作</th></tr></thead><tbody>${state.audit.map(a=>`<tr><td>${new Date(a.at).toLocaleString("zh-TW")}</td><td>${esc(a.actor)}</td><td>${esc(a.action)}</td></tr>`).join("")}</tbody></table></div></div>`;
    }
  }
  function exportCsv(){
    const f=adminFiltered();let rows=[];
    if(adminTab==="users")rows=[["姓名","Email","角色","狀態","喜歡風格","到店次數","累計消費"],...f.users.map(u=>[u.name,u.email,u.role,u.status,u.favoriteStyle,u.visits,u.spend])];
    else if(adminTab==="designs")rows=[["款式","風格","顏色","價格","時間","評分","預約量","狀態"],...f.designs.map(d=>[d.name,d.style,d.color,d.price,d.duration,d.rating,d.bookings,d.active?"上架":"下架"])];
    else if(adminTab==="bookings")rows=[["編號","顧客","Email","款式","設計師","日期","時間","金額","狀態"],...f.bookings.map(b=>[b.id,b.name,b.email,designById(b.designId)?.name,designerById(b.designerId).name,b.date,b.time,b.total,b.status])];
    else if(adminTab==="orders")rows=[["編號","顧客","Email","金額","狀態"],...f.orders.map(o=>[o.id,o.name,o.email,o.total,o.status])];
    else rows=[["時間","操作者","動作"],...state.audit.map(a=>[a.at,a.actor,a.action])];
    const csv="\ufeff"+rows.map(r=>r.map(v=>`"${String(v??"").replaceAll('"','""')}"`).join(",")).join("\n");
    const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));a.download=`nail-garden-${adminTab}.csv`;a.click();URL.revokeObjectURL(a.href);
  }

  function init(){
    fillSelect($("#filterStyle"),DATA.styles,"全部風格");fillSelect($("#filterColor"),DATA.colors,"全部顏色");fillSelect($("#filterOccasion"),DATA.occasions,"全部場合");fillSelect($("#filterSeason"),DATA.seasons,"全部季節");
    fillSelect($("#adminStyle"),DATA.styles,"全部風格");fillSelect($("#adminColor"),DATA.colors,"全部顏色");
    $("#bookingDesign").innerHTML=state.designs.filter(d=>d.active).map(d=>`<option value="${d.id}">${esc(d.name)}｜${money(d.price)}｜${d.duration}分鐘</option>`).join("");
    $("#bookingDesigner").innerHTML=DATA.designers.map(d=>`<option value="${d.id}">${esc(d.name)}｜${esc(d.specialty)}</option>`).join("");
    $("#addonList").innerHTML=DATA.addons.map(a=>`<label><input type="checkbox" value="${a.id}"> ${esc(a.name)}（${money(a.price)}・${a.duration}分鐘）</label>`).join("");
    const dateInput=$('#bookingForm input[name="date"]');dateInput.min=today();dateInput.value=today();
    const user=currentUser();if(user){const form=$("#bookingForm");form.name.value=user.name;form.email.value=user.email;}
    save();renderHome();renderDesigns();renderSavedBookings();renderCart();renderAuth();
    const defaultBooking={id:"BK-DEMO",name:user?.name||"王小美",email:user?.email||"demo@nailgarden.tw",phone:"0912-345-678",designId:"nude-french",designerId:"mia",date:today(),time:"13:00",people:1,addons:["care"],note:"想要氣質裸粉色",total:1880,deposit:564,duration:120,status:"待確認",createdAt:today()};
    if(location.hash.startsWith("#booking=")){try{renderBooking(decodeShare(location.hash.slice(9)),true);showView("booking");}catch(e){renderBooking(defaultBooking);}}
    else renderBooking(defaultBooking);
  }

  document.addEventListener("click",e=>{
    const view=e.target.closest("[data-view]");if(view)showView(view.dataset.view);
    const design=e.target.closest("[data-design]");if(design)openDesign(design.dataset.design);
    const book=e.target.closest("[data-book]");if(book){$("#designModal").hidden=true;$("#bookingDesign").value=book.dataset.book;const d=designById(book.dataset.book);if(d)$("#bookingDesigner").value=d.designer;showView("booking");renderBooking(bookingFromForm());}
    const pkg=e.target.closest("[data-package]");if(pkg)addPackage(pkg.dataset.package);
    const occ=e.target.closest("[data-occasion]");if(occ){$("#filterOccasion").value=occ.dataset.occasion;renderDesigns();showView("designs");}
    const style=e.target.closest("[data-style]");if(style){$("#filterStyle").value=style.dataset.style;renderDesigns();showView("designs");}
    if(e.target.closest("[data-close-modal]"))$("#designModal").hidden=true;
    if(e.target.closest("[data-close-auth]"))$("#authModal").hidden=true;
    const copy=e.target.closest("[data-copy]");if(copy){navigator.clipboard?.writeText(copy.dataset.copy);toast("分享連結已複製");}
    const qty=e.target.closest("[data-qty]");if(qty){const [id,delta]=qty.dataset.qty.split("|");const item=state.cart.find(i=>i.id===id);if(item){item.qty+=Number(delta);if(item.qty<=0)state.cart=state.cart.filter(i=>i.id!==id);save();renderCart();}}
    const remove=e.target.closest("[data-remove-cart]");if(remove){state.cart=state.cart.filter(i=>i.id!==remove.dataset.removeCart);save();renderCart();}
    const openB=e.target.closest("[data-open-booking]");if(openB){const b=state.savedBookings.find(x=>x.id===openB.dataset.openBooking);if(b){renderBooking(b,true);window.scrollTo({top:0,behavior:"smooth"});}}
    const delB=e.target.closest("[data-delete-booking]");if(delB){state.savedBookings=state.savedBookings.filter(x=>x.id!==delB.dataset.deleteBooking);save();renderSavedBookings();}
    const tab=e.target.closest("[data-admin-tab]");if(tab){adminTab=tab.dataset.adminTab;renderAdmin();}
    const toggleUser=e.target.closest("[data-toggle-user]");if(toggleUser){const u=state.users.find(x=>x.id===toggleUser.dataset.toggleUser);if(u&&u.id!==state.session){u.status=u.status==="active"?"disabled":"active";audit(`${u.status==="active"?"啟用":"停用"}用戶 ${u.email}`);save();renderAdmin();}}
    const resetUser=e.target.closest("[data-reset-user]");if(resetUser){const u=state.users.find(x=>x.id===resetUser.dataset.resetUser);if(u){u.password="demo1234";audit(`重設密碼 ${u.email}`);save();toast("密碼已重設為 demo1234");}}
    const deleteUser=e.target.closest("[data-delete-user]");if(deleteUser){const u=state.users.find(x=>x.id===deleteUser.dataset.deleteUser);if(u&&u.id!==state.session&&confirm(`確定刪除用戶 ${u.email}？`)){state.users=state.users.filter(x=>x.id!==u.id);audit(`刪除用戶 ${u.email}`);save();renderAdmin();}}
    const saveDesign=e.target.closest("[data-save-design]");if(saveDesign){const d=designById(saveDesign.dataset.saveDesign);const input=$(`[data-price-design="${d.id}"]`);d.price=Math.max(0,Number(input.value)||d.price);audit(`更新款式價格 ${d.name}`);save();renderHome();renderDesigns();renderAdmin();toast("價格已更新");}
    const toggleDesign=e.target.closest("[data-toggle-design]");if(toggleDesign){const d=designById(toggleDesign.dataset.toggleDesign);d.active=!d.active;audit(`${d.active?"上架":"下架"}款式 ${d.name}`);save();renderHome();renderDesigns();renderAdmin();}
    const delAdminBooking=e.target.closest("[data-delete-admin-booking]");if(delAdminBooking&&confirm("確定刪除此預約？")){state.bookings=state.bookings.filter(b=>b.id!==delAdminBooking.dataset.deleteAdminBooking);audit("刪除預約");save();renderAdmin();}
    const delOrder=e.target.closest("[data-delete-order]");if(delOrder&&confirm("確定刪除此訂單？")){state.orders=state.orders.filter(o=>o.id!==delOrder.dataset.deleteOrder);audit("刪除訂單");save();renderAdmin();}
  });
  document.addEventListener("change",e=>{
    if(e.target.closest(".filter-panel"))renderDesigns();
    if(e.target.closest(".admin-filters"))renderAdmin();
    const bs=e.target.closest("[data-booking-status]");if(bs){const b=state.bookings.find(x=>x.id===bs.dataset.bookingStatus);if(b){b.status=bs.value;audit(`預約 ${b.id} 狀態改為 ${b.status}`);save();renderAdmin();}}
    const os=e.target.closest("[data-order-status]");if(os){const o=state.orders.find(x=>x.id===os.dataset.orderStatus);if(o){o.status=os.value;audit(`訂單 ${o.id} 狀態改為 ${o.status}`);save();renderAdmin();}}
  });
  $("#filterSearch").addEventListener("input",renderDesigns);
  $("#resetFilters").onclick=()=>{["filterSearch"].forEach(id=>$("#"+id).value="");["filterStyle","filterColor","filterOccasion","filterSeason","filterPrice","filterDuration"].forEach(id=>$("#"+id).value="all");$("#filterSort").value="bookings";renderDesigns();};
  $("#bookingForm").addEventListener("submit",e=>{e.preventDefault();renderBooking(bookingFromForm());toast("預約規劃已產生，可複製分享連結");});
  $("#bookingForm").addEventListener("change",()=>{try{renderBooking(bookingFromForm());}catch(e){}});
  $("#applyPromo").onclick=()=>{const code=$("#promoInput").value.trim().toUpperCase();if(CONFIG.promoCodes?.[code]){state.promo=code;toast("優惠碼已套用");}else{state.promo="";toast("優惠碼不正確");}save();renderCart();};
  $("#checkoutForm").addEventListener("submit",e=>{e.preventDefault();if(!state.cart.length)return toast("購物車是空的");const f=new FormData(e.target);const t=cartTotals();const order={id:uid("ORD").toUpperCase(),name:f.get("name"),email:f.get("email"),phone:f.get("phone"),items:state.cart.map(i=>({...i,price:packageById(i.id).price})),total:t.total,status:"待確認",delivery:f.get("delivery"),payment:f.get("payment"),note:f.get("note"),createdAt:today()};state.orders.unshift(order);state.cart=[];state.promo="";audit(`新增套組訂單 ${order.id}`);save();renderCart();$("#orderConfirmation").innerHTML=`<div class="success-card"><h2>訂購洽詢已送出</h2><p>訂單編號 ${esc(order.id)}，總金額 ${money(order.total)}。店家確認後會與你聯絡。</p></div>`;toast("訂單已建立");});
  $("#authButton").onclick=()=>{if(currentUser()){audit(`登出 ${currentUser().email}`);state.session=null;save();renderAuth();renderAdmin();toast("已登出");}else openAuth("login");};
  $("#newsletterForm").addEventListener("submit",e=>{e.preventDefault();toast("訂閱成功，歡迎加入指尖花園");e.target.reset();});
  $("#exportCsv").onclick=exportCsv;
  init();
})();
