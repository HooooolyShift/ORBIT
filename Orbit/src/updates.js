const version='0.3.0',repo='HooooolyShift/ORBIT'
const releases='https://github.com/'+repo+'/releases'
const endpoint='https://api.github.com/repos/'+repo+'/releases/latest'
function newer(tag){
 if(!/^v\d{1,6}\.\d{1,6}\.\d{1,6}$/.test(tag))return false
 const current=version.split('.').map(Number),next=tag.slice(1).split('.').map(Number)
 const j=current.findIndex((n,i)=>n!==next[i])
 return j>=0&&next[j]>current[j]
}
function show(panel){
 const native=!!window.OrbitUpdates,pwa=location.protocol!=='file:'&&!native
 const file=native?'ORBIT.apk':pwa?'ORBIT-PWA.zip':'ORBIT.html'
 panel.hidden=false
 panel.innerHTML='<article class="updater"><header><strong>版本更新　/　ORBIT</strong><button data-action="close">关闭 ×</button></header><h3>当前版本　v'+version+'</h3><p>仅检查 GitHub 正式发布版。手牌与对局日志保留在本机。</p><p class="state" role="status">正在检查…</p><div class="choices"></div><button data-action="updates">重新检查</button>'+(native?'':'<a href="'+releases+'/latest" target="_blank" rel="noreferrer">查看 GitHub Release ↗</a>')+'</article>'
 const root=panel.firstChild,msg=root.querySelector('.state'),actions=root.querySelector('.choices')
 require('./motion').enter(root)
 function status(t){msg.textContent=t}
 function offer(tag,digest){
  if(!newer(tag)){status('当前已是最新正式版。');return}
  status('发现新版本 '+tag+'　/　'+file)
  const link=document.createElement(native?'button':'a')
  if(native){
   link.textContent='下载并验证安装包'
   link.onclick=()=>{link.disabled=true;status('正在下载并验证…');window.OrbitUpdates.install()}
  }else{
   link.textContent='下载 '+tag+' ↗'
   link.href=releases+'/download/'+tag+'/'+file;link.rel='noreferrer'
  }
  actions.appendChild(link)
  const note=document.createElement('p')
  note.textContent=native?'验证包名、版本、SHA-256 和应用签名后，由系统确认安装。':pwa?'托管端更新后重新打开应用。也可下载新版 PWA 包自行部署。':'下载后关闭旧页面，用同名文件替换原路径的 ORBIT.html。'
  actions.appendChild(note)
  if(digest){let code=document.createElement('small');code.textContent=digest;actions.appendChild(code)}
 }
 if(native){
  window.orbitUpdateStatus=(type,value)=>{
   if(type==='release')offer(value)
   else{status(value);actions.replaceChildren()}
  }
  window.OrbitUpdates.check();return
 }
 const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),12000)
 fetch(endpoint,{credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',signal:ctl.signal})
 .then(async r=>{
  if(!r.ok)throw Error()
  const info=await r.json(),asset=info.assets?.find(a=>a.name===file)
  if(info.draft||info.prerelease||!/^v\d{1,6}\.\d{1,6}\.\d{1,6}$/.test(info.tag_name)||!asset)throw Error()
  offer(info.tag_name,asset.digest)
  if(pwa&&'serviceWorker' in navigator)navigator.serviceWorker.getRegistration().then(reg=>reg?.update()).catch(()=>{})
 }).catch(()=>status('未能读取正式版，请检查网络或稍后重试。仍可离线使用。')).finally(()=>clearTimeout(timer))
}
module.exports={version,newer,show}
