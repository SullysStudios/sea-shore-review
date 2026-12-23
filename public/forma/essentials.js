// FORMA Essentials, d721f3b
// accordion
(function(){
var calm=function(){return matchMedia('(prefers-reduced-motion: reduce)').matches||document.documentElement.dataset.motion==='reduce'}
document.querySelectorAll('[data-fx="accordion"] details').forEach(function(d){
 if(d.fxReady)return;d.fxReady=1
 var s=d.querySelector('summary'),body=d.querySelector('summary+*'),anim
 s.addEventListener('click',function(e){
  if(calm()||!body||!body.animate)return
  e.preventDefault();if(anim)anim.cancel()
  var opening=!d.open,dur=parseFloat(getComputedStyle(d).getPropertyValue('--fx-dur'))||320
  if(opening)d.open=true
  var h=body.scrollHeight
  anim=body.animate({height:opening?[0,h+'px']:[h+'px',0],opacity:opening?[0,1]:[1,0]},{duration:dur,easing:'cubic-bezier(.2,0,0,1)'})
  anim.onfinish=function(){anim=null;if(!opening)d.open=false}
 })
})
})();
// feature-tour
(function(){
document.querySelectorAll('[data-fx="feature-tour"]').forEach(root=>(function install(root,run){
  if(root.dataset.ready)return
  root.dataset.ready='true'
  const one=s=>root.querySelector(s),all=s=>[...root.querySelectorAll(s)]
  function say(message,target=one('output')){
   one('output').textContent=message
   target.classList.remove('fx-land')
   void target.offsetWidth
   target.classList.add('fx-land')
   root.dispatchEvent(new CustomEvent('fx-change',{bubbles:true,detail:message}))
  }
  run({root,one,all,say,b:all('button')})
 })(root,({all,say})=>{
   for(const d of all('details'))d.ontoggle=()=>say(d.querySelector('summary').textContent+(d.open?' expanded':' collapsed'),d)
  }))
})();
// journal-edition
(function(){
document.querySelectorAll('[data-fx="journal-edition"]').forEach(root=>(function install(root,run){
  if(root.dataset.ready)return
  root.dataset.ready='true'
  const one=s=>root.querySelector(s),all=s=>[...root.querySelectorAll(s)]
  function say(message,target=one('output')){
   one('output').textContent=message
   target.classList.remove('fx-land')
   void target.offsetWidth
   target.classList.add('fx-land')
   root.dispatchEvent(new CustomEvent('fx-change',{bubbles:true,detail:message}))
  }
  run({root,one,all,say,b:all('button')})
 })(root,({all,say})=>{
   all('details').forEach(row=>row.ontoggle=()=>{
    if(row.open)say(row.querySelector('summary').textContent+' expanded',row)
   })
  }))
})();
// studio-footer
(function(){
document.querySelectorAll('[data-fx="studio-footer"]').forEach(root=>(function install(root,run){
  if(root.dataset.ready)return
  root.dataset.ready='true'
  const one=s=>root.querySelector(s),all=s=>[...root.querySelectorAll(s)]
  function say(message,target=one('output')){
   one('output').textContent=message
   target.classList.remove('fx-land')
   void target.offsetWidth
   target.classList.add('fx-land')
   root.dispatchEvent(new CustomEvent('fx-change',{bubbles:true,detail:message}))
  }
  run({root,one,all,say,b:all('button')})
 })(root,({b,say})=>{
  b[0].onclick=()=>{const el=document.querySelector('h1')||document.body;el.tabIndex=-1;el.focus({preventScroll:true});window.scrollTo(0,0);say('Top of page')}
 }))
})();
// submit-states
(function(){
document.querySelectorAll('[data-fx="submit-states"]').forEach(function(b){
 if(b.fxState)return
 var live=b.parentNode.querySelector('[role=status]'),tries=0
 var words={loading:b.dataset.loading||'Sending…',done:b.dataset.done||'Sent',error:b.dataset.error||'Something went wrong. Please try again.'}
 b.fxState=function(s){
  b.dataset.state=s||'';b.setAttribute('aria-busy',s==='loading'?'true':'false');live.textContent=words[s]||''
  if(s==='done'||s==='error')setTimeout(function(){if(b.dataset.state===s)b.fxState('')},2400)
 }
 if(!b.hasAttribute('data-manual'))b.addEventListener('click',function(){
  if(b.dataset.state)return
  b.fxState('loading');tries++
  setTimeout(function(){b.fxState(tries%3===0?'error':'done')},1200)
 })
})
})();
// bar-reveal
(function(){
var calm=function(){return matchMedia('(prefers-reduced-motion: reduce)').matches||document.documentElement.dataset.motion==='reduce'}
var inView=function(el,fn){if(!('IntersectionObserver' in window))return fn();var o=new IntersectionObserver(function(es){if(es[0].isIntersecting){o.disconnect();fn()}},{threshold:.25});o.observe(el)}
document.querySelectorAll('[data-fx="bar-reveal"]').forEach(function(l){
 if(l.fxReady)return;l.fxReady=1
 Array.prototype.forEach.call(l.children,function(li,i){li.style.setProperty('--i',i)})
 if(calm())return
 l.classList.add('is-armed');inView(l,function(){l.classList.add('is-in')})
})
})();
