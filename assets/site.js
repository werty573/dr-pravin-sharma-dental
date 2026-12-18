/* Concept by Portside Digital. Demo only: no form on this site sends data anywhere. */
(function(){
  "use strict";
  var WA = "18686656679"; // WhatsApp number to confirm with the practice
  var BR = {
    chaguanas:{key:"chaguanas",name:"Chaguanas",full:"Chaguanas",phone:"868-665-6679",tel:"+18686656679",page:"chaguanas.html",
      hours:[null,[8,16],[8,16],[8,16],[8,16],[8,16],[8,14]]},
    gulfview:{key:"gulfview",name:"Gulf View",full:"Gulf View, San Fernando",phone:"868-652-2117",tel:"+18686522117",page:"gulf-view.html",
      hours:[null,[8,16],[8,16],[8,16],[8,16],[8,16],[8,14]]}
  };
  var DAYS=["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
  var $=function(s,c){return (c||document).querySelector(s)}, $$=function(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))};
  function store(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}}

  /* Theme */
  var root=document.documentElement;
  function setTheme(t){root.setAttribute("data-theme",t);store("dps-theme",t);$$("[data-theme-toggle] i").forEach(function(i){i.className="ph-light "+(t==="dark"?"ph-sun":"ph-moon")});}
  setTheme(store("dps-theme")||"light");
  $$("[data-theme-toggle]").forEach(function(b){b.addEventListener("click",function(){setTheme(root.getAttribute("data-theme")==="dark"?"light":"dark")})});

  /* Trinidad time + status */
  function ttNow(){
    var p=new Intl.DateTimeFormat("en-US",{timeZone:"America/Port_of_Spain",weekday:"short",hour:"numeric",minute:"numeric",hour12:false}).formatToParts(new Date());
    var o={};p.forEach(function(x){o[x.type]=x.value});
    var wd=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].indexOf(o.weekday);
    return {day:wd,h:(parseInt(o.hour,10)%24)+parseInt(o.minute,10)/60};
  }
  function fmt(h){var hh=Math.floor(h),ap=hh>=12?"pm":"am",d=hh%12||12;return d+":00"+ap}
  function status(b){
    var n=ttNow(),t=b.hours[n.day];
    if(t&&n.h>=t[0]&&n.h<t[1])return {open:true,text:"Open now",sub:"until "+fmt(t[1])};
    if(t&&n.h<t[0])return {open:false,text:"Closed now",sub:"opens today "+fmt(t[0])};
    for(var i=1;i<=7;i++){var d=(n.day+i)%7;if(b.hours[d])return {open:false,text:"Closed now",sub:"opens "+(i===1?"tomorrow":DAYS[d])+" "+fmt(b.hours[d][0])}}
    return {open:false,text:"Closed",sub:""};
  }
  function paintStatus(){
    $$("[data-status]").forEach(function(el){
      var b=BR[el.getAttribute("data-status")==="current"?current():el.getAttribute("data-status")];
      var s=status(b);var dot=$(".live",el),tx=$("[data-st-text]",el),sb=$("[data-st-sub]",el);
      if(dot)dot.classList.toggle("on",s.open);if(tx)tx.textContent=s.text;if(sb)sb.textContent=s.sub;
    });
    $$("[data-today-row]").forEach(function(el){if(parseInt(el.getAttribute("data-today-row"),10)===ttNow().day)el.classList.add("today")});
  }

  /* Branch switch (sitewide phone/call targets) */
  function current(){var c=store("dps-branch");return BR[c]?c:"chaguanas"}
  function setBranch(k){
    store("dps-branch",k);var b=BR[k];
    $$(".seg [data-branch]").forEach(function(x){x.setAttribute("aria-pressed",x.getAttribute("data-branch")===k?"true":"false")});
    $$("[data-br-phone]").forEach(function(x){x.textContent=b.phone});
    $$("[data-br-tel]").forEach(function(x){x.setAttribute("href","tel:"+b.tel);x.setAttribute("aria-label","Call the "+b.name+" clinic, "+b.phone)});
    $$("[data-br-name]").forEach(function(x){x.textContent=b.name});
    paintStatus();
  }
  $$(".seg [data-branch]").forEach(function(x){x.addEventListener("click",function(){setBranch(x.getAttribute("data-branch"))})});
  setBranch(current());
  setInterval(paintStatus,60000);

  /* WhatsApp links */
  function wa(msg){return "https://wa.me/"+WA+"?text="+encodeURIComponent(msg)}
  $$("[data-wa]").forEach(function(a){a.href=wa(a.getAttribute("data-wa")||"Hello, I would like to book a dental visit.");a.target="_blank";a.rel="noopener"});

  /* Header + mobile menu */
  var hdr=$(".hdr");
  if(hdr&&"IntersectionObserver" in window){var sen=document.createElement("div");sen.style.cssText="position:absolute;top:120px;height:1px;width:1px";document.body.prepend(sen);
    new IntersectionObserver(function(e){hdr.classList.toggle("scrolled",!e[0].isIntersecting)}).observe(sen)}
  var mnav=$(".mnav");
  function menu(open){if(!mnav)return;mnav.classList.toggle("open",open);document.body.style.overflow=open?"hidden":"";$$("[data-menu]").forEach(function(b){b.setAttribute("aria-expanded",open)});if(open){var f=$("[data-menu-close]",mnav);f&&f.focus()}}
  $$("[data-menu]").forEach(function(b){b.addEventListener("click",function(){menu(true)})});
  $$("[data-menu-close]").forEach(function(b){b.addEventListener("click",function(){menu(false)})});
  document.addEventListener("keydown",function(e){if(e.key==="Escape")menu(false)});

  /* Reveal */
  var rv=$$(".rv");
  if("IntersectionObserver" in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}})},{rootMargin:"0px 0px -8% 0px"});rv.forEach(function(el){io.observe(el)})}else rv.forEach(function(el){el.classList.add("in")});

  /* Tooth chart */
  var arch=$("#arch");
  if(arch){
    var TYPE=["Central incisor","Lateral incisor","Canine","First premolar","Second premolar","First molar","Second molar","Wisdom tooth"];
    var W=[.78,.66,.76,.8,.8,1.12,1.06,.98];
    function place(upper){
      var cx=50,cy=upper?47:61,rx=38,ry=40,pts=[],L=0,N=300;
      for(var i=0;i<=N;i++){var th=Math.PI*(1-i/N);var x=cx+rx*Math.cos(th),y=upper?cy-ry*Math.sin(th):cy+ry*Math.sin(th);if(i){L+=Math.hypot(x-pts[i-1].x,y-pts[i-1].y)}pts.push({x:x,y:y,l:L})}
      var seq=[];for(var a=7;a>=0;a--)seq.push(a);for(var b=0;b<8;b++)seq.push(b);
      var sum=seq.reduce(function(s,k){return s+W[k]},0),sc=L*.985/sum,acc=L*.0075;
      seq.forEach(function(k,idx){
        var w=W[k]*sc,mid=acc+w/2;acc+=w;
        var j=0;while(j<N&&pts[j].l<mid)j++;var p=pts[j],q=pts[Math.max(0,j-1)];
        var ang=Math.atan2(p.y-q.y,p.x-q.x)*180/Math.PI;
        var quad=upper?(idx<8?1:2):(idx<8?4:3), num=quad*10+(k+1);
        var side=(quad===1||quad===4)?"right":"left";
        var name=(upper?"Upper ":"Lower ")+side+" "+TYPE[k].toLowerCase();
        var t=document.createElement("button");t.type="button";t.className="tooth";
        t.style.left=p.x+"%";t.style.top=(p.y/108*100)+"%";
        t.style.width=(w*.86)+"%";t.style.height=((k>4?1.05:.95)*w*.86*1.0)+"%";
        t.style.setProperty("--rot",ang+"deg");
        t.setAttribute("aria-label",name+", tooth "+num);t.setAttribute("aria-pressed","false");t.title=name;
        t.dataset.num=num;t.dataset.name=name;t.dataset.kind=k;
        arch.appendChild(t);
      });
    }
    place(true);place(false);
    // keep teeth roughly round: height relative to container height
    $$(".tooth",arch).forEach(function(t){var w=parseFloat(t.style.width);t.style.height=(w*1.08*100/108)+"%"});
    var picked=null,sym=null,out=$("#chartOut");
    var REC={
      pain:{t:"Toothache check",p:"An exam and x-ray to find the cause. Same-week visits where the schedule allows.",r:"Toothache or pain"},
      broken:{t:"Repair: filling or crown",p:"Chipped or cracked teeth are usually rebuilt with a filling, bonding or a crown.",r:"Broken or chipped tooth"},
      missing:{t:"Implant consultation",p:"A scan and a plan for an implant or bridge, with the full cost before anything starts.",r:"Implant consultation"},
      sensitive:{t:"Check-up and cleaning",p:"Sensitivity often comes from worn enamel or gum recession. We check and advise.",r:"Check-up and cleaning"},
      loose:{t:"Gum and bite assessment",p:"A loose tooth needs a prompt look at the gums and bone around it.",r:"Loose tooth"},
      look:{t:"Cosmetic consultation",p:"Whitening, veneers or bonding, matched to your smile and budget.",r:"Cosmetic consultation"}
    };
    function draw(){
      var tl=$("[data-pick-tooth]",out),rc=$("#rec",out);
      tl.textContent=picked?picked.dataset.name+" (tooth "+picked.dataset.num+")":"No tooth selected";
      if(!sym){rc.hidden=true;return}
      var r=REC[sym];rc.hidden=false;$(".t",rc).textContent=r.t;$("p",rc).textContent=r.p;
      $("a",rc).href="book.html?reason="+encodeURIComponent(r.r)+(picked?"&tooth="+picked.dataset.num:"");
    }
    arch.addEventListener("click",function(e){var t=e.target.closest(".tooth");if(!t)return;
      if(picked)picked.setAttribute("aria-pressed","false");picked=(picked===t)?null:t;if(picked)picked.setAttribute("aria-pressed","true");draw()});
    $$("[data-sym]").forEach(function(c){c.addEventListener("click",function(){$$("[data-sym]").forEach(function(x){x.setAttribute("aria-pressed","false")});c.setAttribute("aria-pressed","true");sym=c.getAttribute("data-sym");draw()})});
    draw();
  }

  /* Implant layer explorer */
  var ex=$("[data-explore]");
  if(ex){
    function pick(n){$$("[data-layer]",ex).forEach(function(x){x.setAttribute("aria-pressed",x.getAttribute("data-layer")===n?"true":"false")})}
    $$("[data-layer]",ex).forEach(function(x){x.addEventListener("click",function(){pick(x.getAttribute("data-layer"))})});
    pick("1");
  }

  /* Which clinic is closer */
  var AREA={chaguanas:["Chaguanas","Cunupia","Couva","Felicity","Longdenville","Freeport","Caroni","Charlieville","Endeavour","Point Lisas"],
            gulfview:["San Fernando","Marabella","La Romaine","Gasparillo","Princes Town","Penal","Point Fortin","Siparia","Claxton Bay","Debe"]};
  var ar=$("[data-areas]");
  if(ar){
    var all=AREA.chaguanas.concat(AREA.gulfview).sort();
    all.forEach(function(a){var c=document.createElement("button");c.type="button";c.className="chip";c.textContent=a;c.setAttribute("aria-pressed","false");ar.appendChild(c)});
    var note=$("[data-area-note]");
    ar.addEventListener("click",function(e){var c=e.target.closest(".chip");if(!c)return;
      $$(".chip",ar).forEach(function(x){x.setAttribute("aria-pressed","false")});c.setAttribute("aria-pressed","true");
      var k=AREA.chaguanas.indexOf(c.textContent)>-1?"chaguanas":"gulfview";
      $$("[data-loc]").forEach(function(l){l.classList.toggle("pick",l.getAttribute("data-loc")===k)});
      if(note)note.textContent="From "+c.textContent+", the "+BR[k].full+" clinic is usually the shorter drive.";
      setBranch(k);
    });
  }

  /* Candidacy quiz */
  var qz=$("[data-quiz]");
  if(qz){
    var res=$("[data-qres]");
    function score(){
      var a={};$$("input:checked",qz).forEach(function(i){a[i.name]=i.value});
      var n=Object.keys(a).length,s=0;
      if(a.missing==="one")s+=2;if(a.missing==="several")s+=2;if(a.missing==="all")s+=2;
      if(a.gums==="healthy")s+=2;if(a.gums==="unsure")s+=1;
      if(a.smoke==="no")s+=2;if(a.smoke==="yes")s+=1;
      if(a.health==="no")s+=2;if(a.health==="yes")s+=1;
      var m=$$(".meter span",res);m.forEach(function(x,i){x.classList.toggle("on",i<n)});
      var t=$(".t",res),p=$("p",res),cta=$("a",res);
      if(n<4){t.textContent="Answer "+(4-n)+" more";p.textContent="Four quick questions. Nothing is saved or sent.";cta.hidden=true;return}
      cta.hidden=false;
      var plan=a.missing==="all"?"an implant-supported denture":(a.missing==="several"?"an implant bridge":"a single implant");
      if(s>=7){t.textContent="Worth a consultation";p.textContent="From your answers, "+plan+" could suit you. A scan at the consultation confirms the bone and gums.";}
      else{t.textContent="Let's look together";p.textContent="Some answers need a closer look, which is common. Many patients still get implants after gum care or with a little extra planning.";}
      cta.href="book.html?reason="+encodeURIComponent("Implant consultation");
    }
    qz.addEventListener("change",score);score();
  }

  /* Booking request */
  var bk=$("#bookForm");
  if(bk){
    var qs=new URLSearchParams(location.search);
    if(qs.get("branch")&&BR[qs.get("branch")]){var r=bk.querySelector('input[name=branch][value="'+qs.get("branch")+'"]');if(r)r.checked=true}
    else{var r2=bk.querySelector('input[name=branch][value="'+current()+'"]');if(r2)r2.checked=true}
    if(qs.get("reason")){var rr=$$("input[name=reason]",bk).filter(function(i){return i.value===qs.get("reason")})[0];if(rr)rr.checked=true}
    if(qs.get("tooth")){var nt=bk.querySelector("[name=notes]");nt.value="Tooth "+qs.get("tooth")+" (picked on the tooth chart). "}
    var slip=$("#slip");
    function val(n){var c=$$('[name="'+n+'"]',bk);if(!c.length)return"";if(c[0].type==="radio"){var x=c.filter(function(i){return i.checked})[0];return x?x.value:""}
      if(c[0].type==="checkbox")return c.filter(function(i){return i.checked}).map(function(i){return i.value}).join(", ");return c[0].value.trim()}
    function sl(){
      var map={branch:val("branch")?BR[val("branch")].full:"",reason:val("reason"),patient:val("patient"),days:val("days"),time:val("time"),name:val("name"),phone:val("phone")};
      Object.keys(map).forEach(function(k){var d=$('[data-s="'+k+'"]',slip);if(!d)return;d.textContent=map[k]||"Not chosen yet";d.classList.toggle("empty",!map[k])});
    }
    bk.addEventListener("input",function(e){sl();var f=e.target.closest(".field");if(f&&f.classList.contains("bad")){f.classList.remove("bad");$(".err",f).textContent=""}});
    bk.addEventListener("change",sl);sl();
    bk.addEventListener("submit",function(e){
      e.preventDefault();var ok=true,first=null;
      function bad(n,m){var f=bk.querySelector('[name="'+n+'"]').closest(".field");f.classList.add("bad");$(".err",f).textContent=m;ok=false;first=first||bk.querySelector('[name="'+n+'"]')}
      if(val("name").length<2)bad("name","Please add your name.");
      if(val("phone").replace(/\D/g,"").length<7)bad("phone","Please add a phone number we can call.");
      var miss=[];if(!val("branch"))miss.push("a clinic");if(!val("reason"))miss.push("a reason for the visit");
      var m=$("#bookMiss");m.textContent=miss.length?"Please choose "+miss.join(" and ")+".":"";if(miss.length)ok=false;
      if(!ok){(first||m).focus&&(first||m).scrollIntoView({behavior:"smooth",block:"center"});return}
      var ref="DPS-"+Math.random().toString(36).slice(2,6).toUpperCase();var b=BR[val("branch")];
      $("#bookWrap").hidden=true;var d=$("#done");d.classList.add("show");$(".ref",d).textContent=ref;
      $("[data-done-branch]",d).textContent=b.full;
      $("[data-done-call]",d).href="tel:"+b.tel;$("[data-done-call] .lbl",d).textContent="Call "+b.phone;
      var msg="Hello, I sent an appointment request ("+ref+") for the "+b.name+" clinic. Reason: "+val("reason")+". Preferred: "+(val("days")||"any day")+", "+(val("time")||"any time")+". Name: "+val("name")+".";
      $("[data-done-wa]",d).href=wa(msg);
      d.scrollIntoView({behavior:"smooth",block:"start"});d.focus();
    });
  }

  /* Contact form (demo) */
  var cf=$("#contactForm");
  if(cf){cf.addEventListener("submit",function(e){e.preventDefault();var n=cf.querySelector("[name=cname]"),m=cf.querySelector("[name=cmsg]"),ok=true;
    [[n,"Please add your name."],[m,"Please write a short message."]].forEach(function(p){var f=p[0].closest(".field");if(p[0].value.trim().length<2){f.classList.add("bad");$(".err",f).textContent=p[1];ok=false}});
    if(!ok)return;cf.hidden=true;$("#contactDone").classList.add("show")});
    cf.addEventListener("input",function(e){var f=e.target.closest(".field");if(f){f.classList.remove("bad");$(".err",f).textContent=""}});
  }
})();
