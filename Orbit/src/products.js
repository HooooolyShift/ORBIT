const {ranks}=require('./rules')
const products={
 小牌牌包:{ranks:ranks.slice(1,6),desc:'点数 2–6'},
 大牌牌包:{ranks:ranks.slice(6,10),desc:'点数 7–10'},
 肖像牌包:{ranks:ranks.slice(10),desc:'J、Q、K'},
 附术牌包:{magic:true,desc:'带有附术'},
 黑桃牌包:{suit:0,desc:'黑桃'},红桃牌包:{suit:1,desc:'红桃'},
 梅花牌包:{suit:2,desc:'梅花'},方片牌包:{suit:3,desc:'方片'},
 花色变化:{change:'suit',cost:null,desc:'选择任意花色'},
 附术变化:{change:'magic',cost:null,desc:'选择任意附术'},
 随机变化:{change:'random',cost:2,desc:'从实战出现的 4 项效果中选择 1 项'}
}
for(const spec of Object.values(products)){
 if(!spec.change)spec.cost=1
 spec.limit=spec.change?7:3
 spec.desc=spec.change?'查看 7 张，选 1 张。'+spec.desc+'。':'查看 3 张'+spec.desc+'的牌，选择 1 张加入牌库。'
}
const names=Object.keys(products)
function validate(spec,card){
 if(spec.ranks&&!spec.ranks.includes(card[0]))throw Error('点数不符合该牌包')
 if(spec.suit!=null&&spec.suit!==card[1])throw Error('花色不符合该牌包')
 if(spec.magic&&!card[2])throw Error('请选择附术')
}
module.exports={products,names,validate}
