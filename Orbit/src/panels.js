const {observe,name,who}=require('./rules')
const {skin}=require('./plugins'),sync=require('./sync')
const btn=(key,t)=>'<button data-action="'+key+'">'+t+'</button>'
function modal(t,v){
 return '<article><header><strong>'+t+'</strong>'+btn('close','关闭 ×')+'</header>'+v+'</article>'
}
function screen(key,id,data,a){
 const s=data.game
 if(key==='games')return modal('切换玩法',btn('play','21 点 · 策略助手')+btn('ddz','斗地主 · 界面预览')+btn('poker','德州扑克 · 界面预览')+'<p>切换预览会保留 21 点牌局。</p>')
 if(key==='history')return modal('对局记录',btn('logs','对局日志 · 导出')+btn('settings','开新局')+btn('demo','载入示例牌局')+'<h3>本局操作</h3>'+[...s.log].reverse().map(v=>'<p>'+v+'</p>').join('')+'<h3>最近牌局</h3>'+data.past.map((v,i)=>btn('restore-'+i,(v.cfg.dealer?'庄家':skin(v).terms.mode)+' · '+v.hands.length+' 人 · '+observe(v,0).total+' 点 · 恢复')).join(''))
 const t=skin(s).terms
 const signals=(a.signals||[]).slice(0,8).map(e=>'<p>'+who(s,e.seat)+'　'+t.money+' −'+(-e.delta)+'　'+(e.candidates.length?'可能购买 '+e.candidates.map(x=>x.name).join('、'):'用途未知')+'</p>').join('')
 const branches=(a.branches||[]).map(b=>'<p>'+who(s,b.seat)+' 假如购入 '+b.item+'　'+(b.advice==='HIT'?t.draw:b.advice==='STAND'?'停牌':b.advice)+'</p>').join('')
 const evidence=signals?'<h3>资金变动与可能购买</h3>'+signals+branches+'<p>只比较已记录的同价商品。刷新、组合购买等可能产生相同支出，未确认前不计入已持有效果。</p>':''
 if(key==='details'&&s.cfg.plugin==='witch')return modal('巫数乱斗　/　分析依据','<h2>'+a.title+'</h2><p>'+a.details+'</p>'+(a.hit!=null?'<p>第一名参考评分　停牌 '+a.stop.toFixed(3)+'　抽牌 '+a.hit.toFixed(3)+'</p>':'')+evidence+'<p>按下一次开牌估算，其他席位距上限超过 4 点时假定再抽一张。个人牌库快照权重最高 20%，随抽牌递减，其余按剩余标准牌近似。并列第一计入第一名。</p><p>未联合模拟所有玩家的连锁效果、随机附术和后续购物。请核对手填硬点、实际名次与随机牌库变化。</p>'+btn('dlc','查看祝福说明'))
 if(key==='details')return modal('分析依据','<h2>'+a.title+'</h2><p>'+a.details+'</p>'+(a.hit!=null?'<p>当前目标评分　停牌 '+a.stop.toFixed(3)+'　要牌 '+a.hit.toFixed(3)+'</p>':'')+
 evidence+'<p>按点数比较，A 可计 1 或 11，花牌计 10。不另设天然 21 点奖励、分牌、双倍或保险。'+(s.cfg.dealer?'庄家平局按半分。':'相同点数并列排名。')+'</p><p>尚未停牌的对手假设不足 17 点继续要牌，暗牌按牌库分布估计。各对手独立估计。无放回模式下自己的抽牌递减，对手用当前牌库近似；未计道具和对手行为变化。评分只用于比较当前操作。</p><p>极速、标准、深度分别前瞻 1、4、至多 21 次要牌。'+(s.cfg.dealer?'庄家软 17 '+(s.cfg.soft17?'要牌':'停牌')+'。':'')+'</p>'+btn('settings','开局设置'))
 if(key==='depth')return modal('分析档位',['极速 · 一步','标准 · 四步','深度 · 至多 21 步'].map((t,i)=>btn('level-'+i,t)).join(''))
 if(key==='combos'&&s.cfg.plugin==='witch')return modal('组合策略　/　巫数乱斗',require('./combos').report(s,a))
 if(key==='seat')return modal(who(s,id)+'　/　'+(s.cfg.plugin==='witch'?'巫数乱斗':'席位记录'),sync.seat(s,id))
 if(key==='round')return modal(s.phase==='shop'?t.store:s.phase==='finished'?'结算结果':'轮次与'+t.marker,sync.round(s))
 if(key==='dlc')return modal('扩展包　/　'+skin(s).name,sync.dlc(s))
}
module.exports=screen
