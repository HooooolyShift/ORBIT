// Portable ZIP32, UTF-8 JSON entries. STORE works without network or compression APIs.
const crcTable=Array.from({length:256},(_,x)=>{
 for(let i=0;i<8;i++)x=x&1?0xedb88320^(x>>>1):x>>>1
 return x>>>0
})
function crc(bytes){let a=0xffffffff;for(let b of bytes)a=crcTable[(a^b)&255]^(a>>>8);return (a^0xffffffff)>>>0}
function zip(entries){
 if(entries.length>65534)throw Error('请选择较少的牌局分批导出')
 const local=[],central=[],utf=new TextEncoder()
 let pos=0,size=0
 for(let [name,record] of entries){
  let n=utf.encode(name),b=utf.encode(JSON.stringify(record)),c=crc(b)
  const make=(len)=>{let bytes=new Uint8Array(len),dv=new DataView(bytes.buffer);return [bytes,(p,x)=>dv.setUint16(p,x,true),(p,x)=>dv.setUint32(p,x,true)]}
  let [l,l2,l4]=make(30),[d,d2,d4]=make(46)
  l4(0,0x04034b50);l2(4,20);l2(6,2048);l2(12,33);l4(14,c);l4(18,b.length);l4(22,b.length);l2(26,n.length)
  d4(0,0x02014b50);d2(4,20);d.set(l.slice(4),6);d4(42,pos)
  local.push(l,n,b);central.push(d,n);pos+=30+n.length+b.length;size+=46+n.length
  if(pos+size>512*1024*1024)throw Error('日志较大，请分批导出')
 }
 let last=new Uint8Array(22),dv=new DataView(last.buffer)
 dv.setUint32(0,0x06054b50,true);dv.setUint16(8,entries.length,true);dv.setUint16(10,entries.length,true)
 dv.setUint32(12,size,true);dv.setUint32(16,pos,true)
 return new Blob([...local,...central,last],{type:'application/zip'})
}
function packageLogs(records){
 const index={schema:'orbit.log/1',created:new Date().toISOString(),count:records.length,game:'21',suits:['spades','hearts','clubs','diamonds'],unknownCard:'?',seats:'Zero-based. Self = 0.',events:'Initial state plus ordered events. before is the decision for the preceding state. after is the entire observed state. Undo references the reversed sequence number.',games:records.map(r=>({id:r.id,file:'games/'+r.id+'.json',result:r.result,source:r.source}))}
 return zip([['manifest.json',index],...records.map(r=>['games/'+r.id+'.json',r])])
}
async function download(records){
 let blob=packageLogs(records)
 const name='ORBIT-'+new Date().toISOString().slice(0,19).replace(/[-:T]/g,'')+'-'+records.length+'.zip'
 if(window.OrbitExport){
  const bytes=new Uint8Array(await blob.arrayBuffer())
  if(!OrbitExport.begin(name))throw Error('请先完成上一次保存')
  for(let i=0;i<bytes.length;i+=24576)OrbitExport.chunk(btoa(String.fromCharCode(...bytes.subarray(i,i+24576))))
  OrbitExport.finish()
  return
 }
 const link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download=name
 document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),60000)
}
module.exports={packageLogs,download}
