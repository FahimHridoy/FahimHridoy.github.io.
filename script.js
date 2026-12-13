(function(){
var root=document.documentElement,
reduce=matchMedia('(prefers-reduced-motion:reduce)').matches,
fine=matchMedia('(hover:hover) and (pointer:fine)').matches,
$=function(id){return document.getElementById(id)};

/* theme switch */
$('theme').onclick=function(){
  var next=root.getAttribute('data-theme')==='light'?'dark':'light';
  root.setAttribute('data-theme',next);
  try{localStorage.setItem('theme',next)}catch(e){}
};

/* mobile menu */
var menu=$('menu'),burger=$('burger');
function setMenu(open){menu.classList.toggle('open',open);burger.setAttribute('aria-expanded',open?'true':'false')}
burger.onclick=function(){setMenu(!menu.classList.contains('open'))};
menu.addEventListener('click',function(e){if(e.target.tagName==='A')setMenu(false)});
document.addEventListener('keydown',function(e){if(e.key==='Escape')setMenu(false)});

/* typing effect */
var words=['a CSE Student at DIU','a Cybersecurity Enthusiast','a Problem Solver','a Rover Scout','a Photography Lover'],
wi=0,pos=0,erase=false,out=$('ty');
function type(){
  var w=words[wi],wait=erase?35:80;
  pos+=erase?-1:1;
  out.textContent=w.slice(0,pos);
  if(!erase&&pos===w.length){erase=true;wait=1500}
  else if(erase&&pos===0){erase=false;wi=(wi+1)%words.length;wait=350}
  setTimeout(type,wait);
}
if(reduce)out.textContent=words[0];else type();

/* scroll reveal + count-up */
function count(el){
  var end=parseFloat(el.dataset.count),dec=parseInt(el.dataset.dec||'0',10);
  if(reduce){el.textContent=end.toFixed(dec);return}
  var t0=null;
  function step(t){if(!t0)t0=t;var p=Math.min((t-t0)/1300,1),e=1-Math.pow(1-p,3);el.textContent=(end*e).toFixed(dec);if(p<1)requestAnimationFrame(step)}
  requestAnimationFrame(step);
}
var seen=new IntersectionObserver(function(list){
  list.forEach(function(en){
    if(!en.isIntersecting)return;
    en.target.classList.add('in');seen.unobserve(en.target);
    en.target.querySelectorAll('[data-count]').forEach(count);
  });
},{threshold:.12});
document.querySelectorAll('.rv').forEach(function(el){seen.observe(el)});

/* active nav link */
var links=document.querySelectorAll('#menu a');
var spy=new IntersectionObserver(function(list){
  list.forEach(function(en){
    if(!en.isIntersecting)return;
    links.forEach(function(a){a.classList.toggle('on',a.getAttribute('href')==='#'+en.target.id)});
  });
},{rootMargin:'-45% 0px -50% 0px'});
document.querySelectorAll('main section[id]').forEach(function(s){spy.observe(s)});

/* progress bar + back to top */
var bar=$('bar'),topBtn=$('top'),prg=$('prg'),ticking=false;
function onScroll(){
  var max=document.documentElement.scrollHeight-innerHeight,y=scrollY;
  var pr=max>0?y/max:0;bar.style.transform='scaleX('+pr+')';prg.style.strokeDashoffset=131.95*(1-pr);
  topBtn.classList.toggle('show',y>600);var tpEl=document.getElementById('tpill');if(tpEl)tpEl.classList.toggle('show',y>500);
  ticking=false;
}
addEventListener('scroll',function(){if(!ticking){ticking=true;requestAnimationFrame(onScroll)}},{passive:true});
topBtn.onclick=function(){scrollTo({top:0,behavior:reduce?'auto':'smooth'})};
onScroll();

/* card spotlight (mouse devices only) */
if(fine&&!reduce){
  document.querySelectorAll('.card').forEach(function(c){
    c.addEventListener('pointermove',function(e){
      var r=c.getBoundingClientRect();
      c.style.setProperty('--mx',(e.clientX-r.left)+'px');
      c.style.setProperty('--my',(e.clientY-r.top)+'px');
    },{passive:true});
  });
}

/* photo gallery + lightbox */
var gal=[].slice.call(document.querySelectorAll('#gal button')),lb=$('lb'),lbi=$('lbi'),lbc=$('lbc'),cur=0,opener=null,tx=0;
function showPhoto(i){cur=(i+gal.length)%gal.length;var im=gal[cur].querySelector('img');lbi.src=im.src;lbi.alt=im.alt;lbc.textContent=im.alt+'  ('+(cur+1)+'/'+gal.length+')'}
function openLb(i){opener=document.activeElement;showPhoto(i);lb.hidden=false;document.body.style.overflow='hidden';lb.querySelector('.lb-x').focus()}
function closeLb(){lb.hidden=true;document.body.style.overflow='';if(opener&&opener.focus)opener.focus()}
gal.forEach(function(b,i){b.onclick=function(){openLb(i)}});
lb.querySelector('.lb-x').onclick=closeLb;
lb.querySelector('.lb-p').onclick=function(){showPhoto(cur-1)};
lb.querySelector('.lb-n').onclick=function(){showPhoto(cur+1)};
lb.addEventListener('click',function(e){if(e.target===lb)closeLb()});
lb.addEventListener('touchstart',function(e){tx=e.changedTouches[0].clientX},{passive:true});
lb.addEventListener('touchend',function(e){var d=e.changedTouches[0].clientX-tx;if(Math.abs(d)>50)showPhoto(cur+(d<0?1:-1))},{passive:true});
document.addEventListener('keydown',function(e){
  if(lb.hidden)return;
  if(e.key==='Escape')closeLb();else if(e.key==='ArrowLeft')showPhoto(cur-1);else if(e.key==='ArrowRight')showPhoto(cur+1);
});

/* GitHub card: live stats, repos and events (static fallback when offline) */
var GH_USER='FahimHridoy',ghStats=$('ghstats'),panelRepos=$('panelRepos'),panelEvents=$('panelEvents'),tabRepos=$('tabRepos'),tabEvents=$('tabEvents');
var KNOWN=[['Blood Bank Management System','Java','Blood-Bank-Management-System-Java'],['Inventory Management System','PHP','Inventory-Management-System'],['LudoPlay','JavaScript','LudoPlay'],['Tic-Tac-Toe','HTML','Tic-Tac-Toe'],['Equal Interval Interpolation Solver','HTML','Equal-Interval-Interpolation-Solver']];
function ghGet(path){
  var key='gh:'+path;
  try{var c=JSON.parse(sessionStorage.getItem(key)||'null');if(c&&Date.now()-c.t<600000)return Promise.resolve(c.d)}catch(e){}
  return fetch('https://api.github.com/'+path).then(function(r){if(!r.ok)throw new Error('gh '+r.status);return r.json()}).then(function(d){try{sessionStorage.setItem(key,JSON.stringify({t:Date.now(),d:d}))}catch(e){}return d});
}
function addLi(parent,build){var item=document.createElement('li');build(item);parent.appendChild(item);return item}
function ago(iso){var s=(Date.now()-new Date(iso).getTime())/1000;if(s<3600)return Math.max(1,Math.round(s/60))+' min ago';if(s<86400)return Math.round(s/3600)+' h ago';if(s<2592000)return Math.round(s/86400)+' days ago';return new Date(iso).toLocaleDateString('en-GB',{month:'short',year:'numeric'})}
function repoRow(parent,name,url,lang,stars,when){
  addLi(parent,function(item){
    var a=document.createElement('a');a.href=url;a.target='_blank';a.rel='noopener';a.textContent=name;item.appendChild(a);
    if(lang){var b=document.createElement('b');b.textContent=lang;item.appendChild(b)}
    if(stars){var s=document.createElement('span');s.className='star';s.textContent='\u2605 '+stars;item.appendChild(s)}
    if(when){var em=document.createElement('em');em.textContent=when;item.appendChild(em)}
  });
}
function staticRepos(){panelRepos.textContent='';KNOWN.forEach(function(k){repoRow(panelRepos,k[0],'https://github.com/'+GH_USER+'/'+k[2],k[1],0,'')})}
function note(list,text){list.textContent='';addLi(list,function(i){i.className='empty';i.textContent=text})}
function eventText(ev){
  var repo=ev.repo&&ev.repo.name?ev.repo.name.split('/').pop():'',p=ev.payload||{};
  switch(ev.type){
    case 'PushEvent':var n=p.size||(p.commits&&p.commits.length)||1;return 'Pushed '+n+' commit'+(n>1?'s':'')+' to '+repo;
    case 'CreateEvent':return 'Created '+(p.ref_type||'repository')+(p.ref?' '+p.ref:'')+' in '+repo;
    case 'WatchEvent':return 'Starred '+repo;
    case 'ForkEvent':return 'Forked '+repo;
    case 'IssuesEvent':return (p.action||'Updated')+' an issue in '+repo;
    case 'PullRequestEvent':return (p.action||'Updated')+' a pull request in '+repo;
    default:return ev.type.replace('Event','')+' in '+repo;
  }
}
function selectTab(which){
  var repos=which==='repos';
  tabRepos.setAttribute('aria-selected',repos);tabEvents.setAttribute('aria-selected',!repos);
  panelRepos.hidden=!repos;panelEvents.hidden=repos;
}
tabRepos.onclick=function(){selectTab('repos')};
tabEvents.onclick=function(){selectTab('events')};
[tabRepos,tabEvents].forEach(function(t){t.addEventListener('keydown',function(e){if(e.key==='ArrowRight'||e.key==='ArrowLeft'){var r=t===tabRepos;selectTab(r?'events':'repos');(r?tabEvents:tabRepos).focus()}})});
staticRepos();note(panelEvents,'Recent activity loads here on the live site.');
if(window.fetch){
  Promise.all([ghGet('users/'+GH_USER),ghGet('users/'+GH_USER+'/repos?per_page=100&sort=pushed')]).then(function(res){
    var user=res[0],rows=res[1].filter(function(r){return !r.fork&&r.name!==GH_USER}),stars=0,forks=0;
    rows.forEach(function(r){stars+=r.stargazers_count;forks+=r.forks_count});
    var vals=[user.public_repos,stars,forks,user.followers];
    ghStats.querySelectorAll('b').forEach(function(b,i){b.dataset.count=vals[i];b.dataset.dec='0';count(b)});
    panelRepos.textContent='';
    rows.forEach(function(r){repoRow(panelRepos,r.name.replace(/[-_]/g,' '),r.html_url,r.language,r.stargazers_count,'Updated '+ago(r.pushed_at))});
  }).catch(function(){ghStats.hidden=true});
  ghGet('users/'+GH_USER+'/events/public?per_page=30').then(function(evs){
    if(!evs.length){note(panelEvents,'No public activity in the last 90 days.');return}
    panelEvents.textContent='';
    evs.slice(0,10).forEach(function(ev){addLi(panelEvents,function(item){var t=document.createElement('span');t.textContent=eventText(ev);item.appendChild(t);var em=document.createElement('em');em.textContent=ago(ev.created_at);item.appendChild(em)})});
  }).catch(function(){});
}else{ghStats.hidden=true}

/* terminal pill: jump to the terminal while it is out of view */
var pill=$('tpill'),termSec=$('terminal');
pill.onclick=function(){termSec.scrollIntoView({behavior:reduce?'auto':'smooth',block:'center'});setTimeout(function(){tin.focus({preventScroll:true})},500)};
new IntersectionObserver(function(l){pill.hidden=l[0].isIntersecting},{threshold:.25}).observe(termSec);

/* terminal */
var CMD={
help:'Commands: about, skills, projects, certs, scouting, education, hobbies, contact, github, linkedin, cv, whoami, clear',
about:'Md. Fahim Mushtarik Hridoy\nBSc in CSE, Daffodil International University (Batch 67)\nFocus: Cybersecurity and AI Automation\nOrganised, hard-working and eager to put new ideas into practice.',
whoami:'fahim: CSE student, Rover Scout, photography lover',
skills:'Programming : C, Java, Python, PHP, JavaScript, SQL, HTML\nDB and tools : MySQL, phpMyAdmin, Git & GitHub, Linux (Kali), Make.com\nSoftware     : Word, PowerPoint, Excel, Photoshop, Proshow Producer\nPersonal     : Time Management, Debating, Leadership, Photography,\n               Creative Writing, Good Communication, Problem Solving',
projects:'1. Stadium Ticketing System\n2. Blood Bank Management System (Java)\n3. Inventory Management System (PHP)\n4. LudoPlay (JavaScript)\n5. Tic-Tac-Toe (HTML)\n6. Equal Interval Interpolation Solver (HTML)\n7. This portfolio website\nSource code: github.com/FahimHridoy',
certs:'1. Introduction to Cybersecurity Awareness (HP LIFE, 2024)\n2. Digital Literacy Course for Youth (Digital Literacy Center, 2022)\n3. Rover Scout Basic Course\n4. Rover Scout Mate Course\n5. JOTA-JOTI 2026\n6. Safe from Harm\n7. DIU Job Utshob Volunteer (2024)\n8. AI+ Prompt Engineer Level 1',
scouting:'Rover Scout: Basic Course and Mate Course completed\nSafe from Harm, JOTA-JOTI 2026, camping experience\nEarlier: Senior Patrol Leader (2017-18), Parade Commander (2019-20)',
education:'BSc in CSE, Daffodil International University (Batch 67, present)\nHSC (Science): Gabtali Govt College, Bogura, GPA 4.58\nSSC (Science): Bogra YMCA Public School and College, GPA 5.00',
hobbies:'Playing Cricket, Photography, Watching Movies, Travelling',
contact:'Email   : hridoy242-15-989@diu.edu.bd\nGitHub  : github.com/FahimHridoy\nLinkedIn: linkedin.com/in/fahimhridoy\nLocation: Bogura Sadar, Bogura, Bangladesh',
linkedin:'https://www.linkedin.com/in/fahimhridoy',
github:'https://github.com/FahimHridoy',
cv:'Download my CV: assets/Md_Fahim_Mushtarik_Hridoy_CV.pdf'
},tout=$('tout'),tin=$('ti'),hist=[],hp=0;
function tprint(t,cls){var d=document.createElement('div');if(cls)d.className=cls;d.textContent=t;tout.appendChild(d);tout.scrollTop=tout.scrollHeight}
function trun(raw){
  var c=raw.trim().toLowerCase();if(!c)return;
  tprint('$ '+raw.trim(),'cmd');hist.push(raw.trim());hp=hist.length;
  if(c==='clear'){tout.textContent='';return}
  tprint(CMD.hasOwnProperty(c)?CMD[c]:'command not found: '+c+'. Type help to see commands.');
}
tprint('Welcome! Type help to see what you can ask me.');
$('tf').onsubmit=function(e){e.preventDefault();trun(tin.value);tin.value=''};
tin.addEventListener('keydown',function(e){
  if(e.key==='ArrowUp'&&hist.length){e.preventDefault();hp=Math.max(0,hp-1);tin.value=hist[hp]}
  else if(e.key==='ArrowDown'&&hist.length){e.preventDefault();hp=Math.min(hist.length,hp+1);tin.value=hist[hp]||''}
});
['help','skills','projects','certs','scouting','contact'].forEach(function(n){
  var b=document.createElement('button');b.type='button';b.textContent=n;b.onclick=function(){trun(n)};$('tch').appendChild(b);
});

/* 3D depth: hero tilt + glare, card tilt (mouse), cube parallax (scroll) */
var tiltBox=$('tilt'),phFrame=document.querySelector('.ph'),cubeLayer=document.querySelector('.cubes');
if(fine&&!reduce){
  var mvFrame=0,mvX=0,mvY=0;
  document.addEventListener('pointermove',function(e){
    mvX=e.clientX;mvY=e.clientY;
    if(mvFrame)return;
    mvFrame=requestAnimationFrame(function(){
      mvFrame=0;
      var nx=mvX/innerWidth-.5,ny=mvY/innerHeight-.5;
      tiltBox.style.transform='rotateY('+(nx*22)+'deg) rotateX('+(-ny*18)+'deg)';
      phFrame.style.setProperty('--gx',(50+nx*90)+'%');
      phFrame.style.setProperty('--gy',(35+ny*90)+'%');
    });
  },{passive:true});
  document.querySelectorAll('.card,.stat,.gal button').forEach(function(el){
    var pending=0;
    el.addEventListener('pointermove',function(e){
      if(pending)return;
      pending=requestAnimationFrame(function(){
        pending=0;
        var r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
        el.style.transform='perspective(900px) rotateY('+(x*10)+'deg) rotateX('+(-y*10)+'deg) translateZ(6px)';
      });
    },{passive:true});
    el.addEventListener('pointerleave',function(){el.style.transform=''});
  });
}
if(cubeLayer&&!reduce){
  var scFrame=0;
  addEventListener('scroll',function(){
    if(scFrame)return;
    scFrame=requestAnimationFrame(function(){scFrame=0;cubeLayer.style.transform='translate3d(0,'+(-scrollY*.14)+'px,0)'});
  },{passive:true});
}

/* floating dust particles */
var dustBox=$('dust');
if(dustBox&&!reduce){
  var dustCount=innerWidth<700?14:28,dustCols=['var(--a)','var(--b)','var(--c)'];
  for(var di=0;di<dustCount;di++){
    var dotEl=document.createElement('span');
    dotEl.style.cssText='left:'+(Math.random()*100)+'%;--d:'+(14+Math.random()*18)+'s;--z:'+(1.5+Math.random()*2.5)+'px;--k:'+dustCols[di%3]+';animation-delay:-'+(Math.random()*30)+'s';
    dustBox.appendChild(dotEl);
  }
}

/* contact: copy email + mailto form */
var MAIL='hridoy242-15-989@diu.edu.bd',copyBtn=$('copy');
copyBtn.onclick=function(){
  function done(){copyBtn.textContent='Copied!';setTimeout(function(){copyBtn.textContent='Copy email'},1800)}
  if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(MAIL).then(done,function(){location.href='mailto:'+MAIL})}
  else{location.href='mailto:'+MAIL}
};
$('cf').onsubmit=function(e){
  e.preventDefault();
  location.href='mailto:'+MAIL+'?subject='+encodeURIComponent($('sb').value||'Portfolio message')+'&body='+encodeURIComponent('From: '+$('nm').value+'\n\n'+$('tx').value);
};
})();
