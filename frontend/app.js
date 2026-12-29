const $=s=>document.querySelector(s)
function node(tag,text,cls){
 const el=document.createElement(tag)
 el.textContent=text
 if(cls)el.className=cls
 return el
}
function menu(open){
 $('#links').classList.toggle('show',open)
 $('#menu').setAttribute('aria-expanded',open)
 $('#menu').setAttribute('aria-label',open?'메뉴 닫기':'메뉴 열기')
 $('#menu').textContent=open?'×':'☰'
}
$('#menu').onclick=()=>menu(!$('#links').classList.contains('show'))
$('#links').onclick=()=>menu(false)
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)})
const track=$('#banners'),slides=[...track.children]
const calm=matchMedia('(prefers-reduced-motion: reduce)')
let current=1
function centerOf(i){return slides[i].offsetLeft-(track.clientWidth-slides[i].offsetWidth)/2}
function show(i,smooth=true){
 current=(i+slides.length)%slides.length
 track.scrollTo({left:centerOf(current),behavior:smooth&&!calm.matches?'smooth':'auto'})
}
function nearest(){
 const pos=track.scrollLeft
 return slides.reduce((best,_,i)=>Math.abs(centerOf(i)-pos)<Math.abs(centerOf(best)-pos)?i:best,0)
}
track.addEventListener('scroll',()=>{
 current=nearest()
 const label=(current+1)+' / '+slides.length
 if($('.count').textContent!==label)$('.count').textContent=label
},{passive:true})
$('.prev').onclick=()=>show(current-1)
$('.next').onclick=()=>show(current+1)
addEventListener('resize',()=>show(current,false))
show(1,false)
function chips(list){
 const box=$('#people .chips'),cards=[...list.children]
 const names=[...new Set(cards.map(card=>card.querySelector('small').textContent).filter(Boolean))]
 box.replaceChildren()
 box.hidden=names.length<2
 ;['전체',...names].forEach((name,index)=>{
  const btn=node('button',name)
  btn.type='button'
  btn.setAttribute('aria-pressed',index===0)
  btn.onclick=()=>{
   box.querySelectorAll('button').forEach(other=>other.setAttribute('aria-pressed',other===btn))
   cards.forEach(card=>{card.hidden=index>0&&card.querySelector('small').textContent!==name})
   list.scrollLeft=0
  }
  box.append(btn)
 })
}
const api='/api/cms/v1/'
const first=JSON.parse($('#first-load')?.textContent||'{}')
async function read(path){
 if(Object.hasOwn(first,path))return first[path]
 const res=await fetch(api+path)
 if(!res.ok)throw Error(path)
 return (await res.json()).data
}
const load=key=>read(key==='consultation'?'forms/consultation':'boards/'+key+'/posts?pageSize=24')
function unavailable(target){$(target).textContent='지금은 정보를 불러올 수 없습니다. 잠시 후 다시 확인해 주세요.'}
for(const list of document.querySelectorAll('[data-board]')){
 const key=list.dataset.board
 load(key).then(items=>{
  const photos=[...list.querySelectorAll('img')]
  list.replaceChildren()
  list.parentElement.hidden=!items.length
  items.forEach((item,index)=>{
   const box=node('article','')
   if(item.imageKey){
    const image=node('img','')
    image.src='/media/'+item.imageKey.split('/').map(encodeURIComponent).join('/')
    image.alt=item.imageAlt||item.title
    box.append(image)
   }else if(photos[index])box.append(photos[index])
   box.append(node('small',item.category))
   const fold=['cases','news'].includes(key)
   const contents=fold?node('details',''):box
   contents.append(node(fold?'summary':'h3',item.title),node('p',item.excerpt))
   if(fold)box.append(contents)
   list.append(box)
  })
  if(key==='people')chips(list)
 }).catch(()=>{list.parentElement.hidden=true})
}

load('consultation').then(data=>{
 if(data.state!=='open')throw Error()
 const form=$('form')
 $('#notice').textContent=data.description
 for(const field of data.fields){
  const label=node('label',field.label)
  const el=node(field.type==='select'?'select':field.type==='textarea'?'textarea':'input','')
  if(field.type==='select'){
   el.add(new Option('선택해 주세요',''))
   field.options.forEach(value=>el.add(new Option(value,value)))
  }else if(el.tagName==='INPUT')el.type=field.type
  el.name=field.key
  el.required=field.required
  label.append(el)
  $('#fields').append(label)
 }
 $('#consent+span').textContent=data.consentText
 form.hidden=false
 let key=crypto.randomUUID()
 form.oninput=()=>{key=crypto.randomUUID();$('#result').textContent=''}
 form.onsubmit=async e=>{
  e.preventDefault()
  const btn=$('form button')
  btn.disabled=true
  $('#result').textContent='접수 중입니다.'
  try{
   const res=await fetch(api+'forms/consultation/submissions',{method:'POST',headers:{'Content-Type':'application/json','Idempotency-Key':key},body:JSON.stringify({version:data.version,consent:$('#consent').checked,values:Object.fromEntries(new FormData(form))})})
   if(!res.ok||!(await res.json()).ok)throw Error()
   form.reset()
   key=crypto.randomUUID()
   $('#result').textContent='상담 신청이 접수되었습니다.'
  }catch{$('#result').textContent='접수 여부를 확인하지 못했습니다. 입력 내용을 확인하고 다시 시도해 주세요.'}
  finally{btn.disabled=false}
 }
}).catch(()=>$('#notice').textContent='현재 온라인 신청을 받지 않습니다.')
