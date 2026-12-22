(function(){
'use strict';
var KEY='sasa_workbench_v1';
var OLDKEYS=['sasa_topic_workbench_v3','sasa_topic_workbench_v2','sasa_mobile_workbench_v1'];
var FEED='feed.json'; // 云端/同源选题数据源，自动化写入，工作台读取
var PAL=['#FBEAF0','#E6F1FB','#E1F5EE','#FAEEDA','#EEEDFE','#FCEBEB','#EAF3DE','#FAECE7','#E6F1FB','#FBEAF0','#EEEDFE','#E1F5EE','#FAEEDA','#F1EFE8'];
var FIT={fit:'适合当前阶段',check:'需核实',unfit:'不符合当前阶段'};
var QUES=['核心问题以前写过吗？','读者能得到新东西吗？','把标题里的数字换掉还雷同吗？'];
var STATUS=['待写','有框架','有初稿','已发']; // 旧字段，保留兼容
var BOARD=['待筛选','下周确定','选题储备','已发布','已放弃'];
var BCLS={'待筛选':'s-pending','下周确定':'s-next','选题储备':'s-reserve','已发布':'s-published','已放弃':'s-dropped'};
var BCOLOR={'待筛选':'#E8C97A','下周确定':'#7CC49B','选题储备':'#8AB8E0','已发布':'#A9A9C9','已放弃':'#D4A9A9'};
var SLOTS=['周二','周三','周四'];
var DROPREASONS=['不感兴趣','缺乏真实经历','已经写过类似内容','不符合账号定位','创作成本过高','其他原因'];
var COLS=[
  {key:'周二·育儿难题指南',day:'周二',desc:'解决具体育儿难题'},
  {key:'周三·轻松有趣育儿观察',day:'周三',desc:'轻松、有共鸣的观察'},
  {key:'周四·英语启蒙·妈妈成长',day:'周四',desc:'英语启蒙/阅读/AI/妈妈成长'}
];
var COLMAP={'育儿组':'周二·育儿难题指南','英语启蒙组':'周四·英语启蒙·妈妈成长','跨领域组':'周四·英语启蒙·妈妈成长'};
var HISTORY_THEMES=[
  {tag:'妈妈反思/育儿即育己',keys:['我妈','变成了我妈','没出息','好妈妈','坏妈妈','吼','自责','后悔','接纳自己','我小时候','懂事']},
  {tag:'孩子自主性/我自己来',keys:['我自己来','权利','放权','自主','穿反','主见','听我的','代劳','帮一半']},
  {tag:'家长应该放手/不必事事管',keys:['放手','不必事事','不管','袖手','别急着','忍住','不纠正']},
  {tag:'看见情绪/别急着哄',keys:['哭闹','别急着哄','情绪','共情','三句话','看见','感受']},
  {tag:'物权/秩序/分享',keys:['我的','分享','物权','位置','秩序','抢玩具','打人','座位']},
  {tag:'磨耳朵/沉默期/点读笔',keys:['磨耳朵','沉默期','背景音','点读笔','音效','启蒙','自然拼读','黄金期']},
  {tag:'绘本共读',keys:['绘本','读三遍','节拍','我爸爸','共读','撕书','重复']}
];
function weekStr(d){var x=new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()));var day=x.getUTCDay()||7;x.setUTCDate(x.getUTCDate()+4-day);var ys=new Date(Date.UTC(x.getUTCFullYear(),0,1));var wk=Math.ceil((((x-ys)/86400000)+1)/7);return x.getUTCFullYear()+'-W'+(wk<10?'0'+wk:wk);}
var CW=weekStr(new Date());
// 下一周周次（用于"下周确定"）
var NW=weekStr(new Date(Date.now()+7*86400000));

var seed=[
{g:'育儿组',t:'吼完孩子之后，我做的一件事比道歉更重要',s:'有初稿',f:1,v:'已核实',fit:'fit',src:'用户真实经历·初稿',a:'【保留·已有初稿约900字】文眼：我明明去阻碍了孩子尝试的兴趣，现在又回过头责怪他。钩子：孩子说妈妈我不会的时候，我生气了。后来才知道，那三个字是我教的。待通读反馈后改顺口。'},
{g:'育儿组',t:'"为你好"翻译机：你说的是爱，孩子听到的是……',s:'有框架',f:1,v:'已核实',fit:'fit',src:'用户真实经历·交接框架',a:'【保留·已有框架】用真实素材：爬桌子被抱下后黏人、摘菜被拒后不伸手、"我不会"三个字是你教的。待补框架正文后扩写。'},
{g:'育儿组',t:'"别拿孩子当话茬"刷屏，可我妈当年就是这么讲我的',s:'待写',f:0,v:'未核实',fit:'fit',src:'抖音#别拿孩子当话茬 47亿·坦孚心理',a:'抖音47亿话题、小红书反焦虑养育8.2亿。角度：把孩子糗事当谈资，孩子听到的是"我的痛苦成了笑话"。需补：你小时候被这样讲的真实经历。'},
{g:'育儿组',t:'两岁"我自己来"：他穿反了鞋，我忍住没上手',s:'待写',f:0,v:'未核实',fit:'fit',src:'曙光儿童发展中心 Trouble 2',a:'2岁自我意识觉醒、语言表达有限，能力跟不上欲望才爆发情绪。角度：不是叛逆，是他在适应正在长大的自己。需补：孩子自己做事的具体瞬间。'},
{g:'育儿组',t:'我把《我的情绪小怪兽》读成了"上课"，他就不肯再翻了',s:'待写',f:0,v:'未核实',fit:'fit',src:'什么值得买·小红书/知乎/微博',a:'口碑两极：单条推荐帖2万赞，也有265赞避雷帖。错配在期待/年龄/版本——它是给情绪起名字的门，不是读完不发脾气。需补：你读绘本时有没有顺手上课。'},
{g:'育儿组',t:'我吼完他，后悔的不是那句话，是发现我变成了我妈',s:'待写',f:0,v:'未核实',fit:'fit',src:'网易深妈夜话·壹点灵',a:'读者原话：我发誓不学的，怎么还是变成了她。角度：吼的火往往不在孩子，是当天积压。需补：你8岁被骂没出息的记忆、吼叫觉察日记。'},
{g:'英语启蒙组',t:'磨耳朵两年不开口——我差点把"在放"当成了"在学"',s:'待写',f:0,v:'未核实',fit:'fit',src:'小红书萌宝麻麻1255赞·什么值得买',a:'翻车集中在启动后1-2年；盲听≈背景噪音、挤占大脑后台消化。角度：你孩子2岁8个月还没正式磨耳朵，写"我差点踩的坑"。需补：你买过熏听机/儿歌合集吗。'},
{g:'英语启蒙组',t:'自然拼读不是从零学发音——耳朵里没有，嘴上认不出',s:'待写',f:0,v:'未核实',fit:'check',src:'知乎周大侠·什么值得买·小红书',a:'phonics解决"听到音→认出词"，需先有听力词汇储备。字母音背得溜≠会读。阶段：孩子还没学拼读，这条是提前搞懂别走弯路。需你判断能否第一人称写。'},
{g:'英语启蒙组',t:'"3岁学英语黄金期"——我听见的是商机，不是孩子',s:'待写',f:0,v:'未核实',fit:'fit',src:'今日头条·教育焦虑',a:'语言敏感期真实存在，但被早教机构曲解成"3岁必须学英语"。敏感≠可高强度教学。角度：孩子快3岁正被这话术包围。需补：有没有人劝过你再不开始就晚了。'},
{g:'英语启蒙组',t:'英语启蒙也有"沉默期"：前两年别逼他开口',s:'待写',f:0,v:'未核实',fit:'fit',src:'小宇宙Vol.07·二语习得沉默期假说',a:'三张底牌：可理解性输入i+1、沉默期假说、情感过滤假说。前两年别逼开口。与你原选题合并。需补：孩子有没有只听不说的阶段。'},
{g:'跨领域组',t:'我用熬中药的思路做英语启蒙：火候过了，全盘皆输',s:'有框架',f:1,v:'未核实',fit:'fit',src:'用户真实经历·交接框架',a:'【保留·已有框架】比喻类，火候与顺序不绑具体年龄。价值：用熬中药讲清英语启蒙"过了就毁"的分寸感。待补框架正文后扩写。'},
{g:'跨领域组',t:'我用做项目的方法，给2岁孩子的英语排了个期',s:'待写',f:0,v:'未核实',fit:'fit',src:'小宇宙Vol.07·前HR妈妈',a:'她用项目管理思维做零成本双语实验；四阶SOP：0-2白噪音、2-2.5单核输入、2.5-3认知升级、3岁+沉浸。角度：把职场方法论迁移到启蒙。需补：你给孩子做过什么计划表。'},
{g:'跨领域组',t:'妈妈一焦虑，孩子就"过滤"掉了英语',s:'待写',f:0,v:'未核实',fit:'fit',src:'小宇宙Vol.07·情感过滤假说',a:'情感过滤假说：焦虑紧张会形成过滤墙。父母定位反转——别当严厉英语老师，当环境管理员。需补：你有没有越教孩子越不配合的时刻。'},
{g:'跨领域组',t:'最好的教育免费——3000万词汇差距里，藏着我的日常唠叨',s:'待写',f:0,v:'未核实',fit:'fit',src:'小宇宙EP36《父母的语言》',a:'追踪42个家庭、1318小时对话：专业人士家庭孩子4年听到约4500万词，福利家庭约1300万。3T原则。需补：你和孩子的真实对话片段。'}
];

function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,6);}
function pad(n){return n<10?'0'+n:''+n;}
function today(){var d=new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function cleanTitle(s){return String(s||'').replace(/^〈|〉$/g,'').trim();}
function guessBS(t){
  if(t.choice==='本周想写')return '下周确定';
  if(t.choice==='放入储备')return '选题储备';
  if(t.choice==='已经写过')return '已发布';
  if(t.choice==='不感兴趣')return '已放弃';
  if(t.s==='已发')return '已发布';
  if(t.s==='有框架'||t.s==='有初稿')return '选题储备';
  return '待筛选';
}
function mkTopic(t,i){
  t.c=t.c||PAL[(i||0)%PAL.length];
  if(!Array.isArray(t.q))t.q=[false,false,false];
  if(!t.fit)t.fit='fit';
  if(!t.s)t.s='待写';
  if(!t.src)t.src='未标注';
  if(!t.col)t.col=COLMAP[t.g]||COLS[0].key;
  ['pain','myVal','readerVal','reason','format','url','have','need','cost','dup','note','dropReason','genDate','slot'].forEach(function(k){if(t[k]==null)t[k]='';});
  if(!t.choice)t.choice='';
  if(!Array.isArray(t.history))t.history=[];
  if(!t.bs)t.bs=guessBS(t);
  if(!t.week)t.week=t.w||'';
  if(!t.score)t.score=null;
  return t;
}
function normalize(o){
  if(!o||!Array.isArray(o.topics))return null;
  if(!Array.isArray(o.notes))o.notes=[];
  if(!Array.isArray(o.todos))o.todos=[];
  if(!Array.isArray(o.posts))o.posts=[];
  if(!Array.isArray(o.decisions))o.decisions=[];
  if(!o.profile)o.profile={age:'2岁8个月',niche:'育儿 + 英语启蒙',name:'是飒飒啊'};
  if(!o.profile.name)o.profile.name='是飒飒啊';
  o.topics.forEach(function(t,i){mkTopic(t,i);});
  return o;
}
var state;
function seedData(){
  return {
    topics:seed.map(function(x,i){return mkTopic({id:uid(),g:x.g,t:x.t,s:x.s,f:x.f,v:x.v,fit:x.fit,src:x.src,c:PAL[i%PAL.length],a:x.a,q:[false,false,false],w:''},i);}),
    notes:[],
    todos:[{id:uid(),text:'通读《吼完孩子》初稿，给修改意见',done:false,date:today()},{id:uid(),text:'补《为你好翻译机》的框架',done:false,date:today()},{id:uid(),text:'刷 15 分钟外部素材，记 1 条速记',done:false,date:today()}],
    profile:{age:'2岁8个月',niche:'育儿 + 英语启蒙',name:'是飒飒啊'},
    posts:[],decisions:[],undo:[]
  };
}
function load(){
  try{var raw=localStorage.getItem(KEY);if(raw){var o=normalize(JSON.parse(raw));if(o){if(!o.undo)o.undo=[];state=o;return;}}}catch(e){}
  for(var i=0;i<OLDKEYS.length;i++){
    try{var old=localStorage.getItem(OLDKEYS[i]);if(old){var p=normalize(JSON.parse(old));if(p){p.undo=p.undo||[];state=p;save();return;}}}catch(e){}
  }
  state=seedData();save();
}
function save(){try{localStorage.setItem(KEY,JSON.stringify(state));}catch(e){toast('保存失败');}}

var toastT;
function toast(m){var el=document.getElementById('toast');el.textContent=m;el.classList.add('show');clearTimeout(toastT);toastT=setTimeout(function(){el.classList.remove('show');},1800);}
function hl(s){
  var t=esc(s);
  t=t.replace(/【([^】]+)】/g,'<b class="hl-tag">【$1】</b>');
  t=t.replace(/(文眼|钩子|角度|价值|注意|保留|核心)[：:]/g,'<b class="hl-key">$1：</b>');
  t=t.replace(/(需补|需你确认|需判断)[^。；，]{0,30}/g,'<span class="hl-need">$&</span>');
  t=t.replace(/(\d+(?:\.\d+)?(?:亿|万|条|篇|岁|年|天|%))/g,'<b class="hl-num">$1</b>');
  return t;
}
function openSheet(html){document.getElementById('sheet').innerHTML=html;document.getElementById('sheetMask').classList.add('show');}
function closeSheet(){document.getElementById('sheetMask').classList.remove('show');}
document.getElementById('sheetMask').onclick=function(e){if(e.target===this)closeSheet();};
window.closeSheet=closeSheet;

/* ===== 撤销栈 ===== */
function pushUndo(t){
  if(!Array.isArray(state.undo))state.undo=[];
  state.undo.push({id:t.id,snapshot:JSON.parse(JSON.stringify(t)),at:Date.now()});
  if(state.undo.length>30)state.undo=state.undo.slice(-30);
}
window._undo=function(){doUndo();};
function doUndo(){
  if(!state.undo||!state.undo.length){toast('没有可撤销的操作');return;}
  var last=state.undo.pop();
  var idx=state.topics.findIndex(function(x){return x.id===last.id;});
  if(idx>=0)state.topics[idx]=last.snapshot;
  else state.topics.push(last.snapshot);
  save();renderAll();toast('已撤销上一步');
}

/* ===== 导航 ===== */
function go(view){
  document.querySelectorAll('.page').forEach(function(p){p.classList.remove('active');});
  var el=document.getElementById('page-'+view);if(el)el.classList.add('active');
  document.querySelectorAll('[data-go]').forEach(function(b){b.classList.toggle('active',b.getAttribute('data-go')===view);});
  document.getElementById('main').scrollTop=0;
  renderView(view);
}
document.querySelectorAll('[data-go]').forEach(function(b){b.onclick=function(){go(b.getAttribute('data-go'));};});
document.querySelectorAll('.nhead').forEach(function(h){h.onclick=function(){h.parentElement.classList.toggle('collapsed');};});
function renderView(v){
  if(v==='home')renderHome();
  else if(v==='topics')renderTopics();
  else if(v==='notes')renderNotes();
  else if(v==='schedule')renderSchedule();
  else if(v==='qcheck')renderQcheck();
  else if(v==='brief')renderBrief();
  else if(v==='handoff')renderHandoff();
  else if(v==='data')renderData();
  else if(v==='settings'||v==='me')renderProfile();
}

function detectThemes(t){
  var text=[t.t,t.pain,t.a,t.reason,t.myVal,t.readerVal].join(' ');var hits=[];
  HISTORY_THEMES.forEach(function(h){for(var i=0;i<h.keys.length;i++){if(text.indexOf(h.keys[i])>=0){hits.push(h.tag);break;}}});
  return hits;
}

/* ===== 首页概览 ===== */
function renderHome(){
  var cnt={};BOARD.forEach(function(b){cnt[b]=state.topics.filter(function(x){return x.bs===b;}).length;});
  var newWeek=state.topics.filter(function(x){return x.week===CW||x.genDate&&x.genDate.slice(0,4)&&weekStr(new Date(x.genDate))===CW;}).length;
  var arr=[{n:newWeek,l:'本周新增',v:'',c:''},{n:cnt['待筛选'],l:'待筛选',v:'待筛选',c:'w'},{n:cnt['下周确定'],l:'下周确定',v:'下周确定',c:'w'},{n:cnt['选题储备'],l:'储备',v:'选题储备',c:''},{n:cnt['已发布'],l:'已发布',v:'已发布',c:''},{n:cnt['已放弃'],l:'已放弃',v:'已放弃',c:''}];
  document.getElementById('stats').innerHTML=arr.map(function(x){return '<div class="stat'+(x.c?' w':'')+'" data-stat="'+x.v+'"><div class="n">'+x.n+'</div><div class="l">'+x.l+'</div></div>';}).join('');
  document.querySelectorAll('#stats .stat').forEach(function(el){el.onclick=function(){var v=el.getAttribute('data-stat');if(v)go('brief');};});
  document.getElementById('topSub').textContent=state.profile.age+' · '+state.profile.niche;
  // 最新待筛选
  var pending=state.topics.filter(function(x){return x.bs==='待筛选';}).sort(function(a,b){return (b.genDate||'').localeCompare(a.genDate||'');}).slice(0,4);
  document.getElementById('homePendingList').innerHTML=pending.length?pending.map(function(x){return '<div class="todo"><span class="badge">'+esc(x.col.replace(/^周[二三四]·/,''))+'</span><span class="t" style="font-size:12.5px">'+esc(x.t)+'</span></div>';}).join(''):'<div style="font-size:12px;color:var(--muted);padding:8px 0">没有待筛选选题</div>';
  document.getElementById('homePendingMore').textContent=pending.length?pending.length+' 条 · 去筛选 ›':'去看板 ›';
  document.getElementById('homePending').onclick=function(){go('brief');};
  // 下周确定
  var next=state.topics.filter(function(x){return x.bs==='下周确定';});
  var slotHtml='';
  SLOTS.forEach(function(s){var items=next.filter(function(x){return x.slot===s;});slotHtml+='<div class="todo"><span class="badge st">'+s+'</span><span class="t" style="font-size:12.5px">'+(items.length?esc(items.map(function(x){return x.t;}).join('、')):'— 待安排 —')+'</span></div>';});
  document.getElementById('homeNextList').innerHTML=slotHtml;
  document.getElementById('homeNextMore').textContent=next.length+'/3 篇 · 去看板 ›';
  document.getElementById('homeNext').onclick=function(){go('brief');};
  // 待办
  var list=state.todos.filter(function(x){return x.date===today();});
  var done=list.filter(function(x){return x.done;}).length;
  document.getElementById('todoCount').textContent=list.length?done+'/'+list.length:'';
  document.getElementById('todoList').innerHTML=list.length?list.map(function(x){
    return '<div class="todo '+(x.done?'done':'')+'"><input type="checkbox" '+(x.done?'checked':'')+' data-todo="'+x.id+'"><span class="t">'+esc(x.text)+'</span><button class="del" data-deltodo="'+x.id+'">×</button></div>';
  }).join(''):'<div class="empty" style="padding:14px">今天还没有待办，加一件小事吧</div>';
  var focus=state.topics.filter(function(x){return x.bs==='下周确定';}).slice(0,5);
  document.getElementById('weekTag').textContent=focus.length?'下周':'';
  document.getElementById('homeWeek').innerHTML=focus.length?focus.map(function(x){return '<div class="todo"><span class="badge st">'+esc(x.slot||'待定')+'</span><span class="t" style="font-size:13px">'+esc(x.t)+'</span></div>';}).join(''):'<div class="empty" style="padding:14px">下周还没定选题</div>';
  var written=state.topics.filter(function(x){return x.bs==='已发布';});
  document.getElementById('writtenList').innerHTML=written.length?written.map(function(x){return '<div class="chip"><span class="tick">✓</span><span>'+esc(x.t)+'</span></div>';}).join(''):'<div style="font-size:12px;color:var(--muted)">还没有发布的选题。完成第一篇，这里就亮起来。</div>';
}
document.getElementById('todoList').addEventListener('click',function(e){
  var id=e.target.getAttribute('data-todo')||e.target.getAttribute('data-deltodo');if(!id)return;
  var t=state.todos.find(function(x){return x.id===id;});
  if(e.target.hasAttribute('data-todo'))t.done=!t.done;
  else state.todos=state.todos.filter(function(x){return x.id!==id;});
  save();renderHome();
});
document.getElementById('btnAddTodo').onclick=function(){
  var el=document.getElementById('todoInput'),v=el.value.trim();if(!v){toast('先写点什么');return;}
  state.todos.push({id:uid(),text:v,done:false,date:today()});el.value='';save();renderHome();toast('已添加');
};
document.getElementById('todoInput').onkeydown=function(e){if(e.key==='Enter')document.getElementById('btnAddTodo').click();};

/* ===== 选题库存（旧视图保留） ===== */
function renderTopics(){
  var g=document.getElementById('fGroup').value,fit=document.getElementById('fFit').value,st=document.getElementById('fStatus').value;
  var list=state.topics.filter(function(x){return (!g||x.g===g||x.col===g)&&(!fit||x.fit===fit)&&(!st||x.s===st);});
  document.getElementById('topicList').innerHTML=list.length?list.map(function(x){
    var vbadge=x.v==='已核实'?'<span class="badge verified">素材已核实</span>':(x.v==='需确认'?'<span class="badge needcheck">素材需确认</span>':'<span class="badge">素材未核实</span>');
    return '<div class="topic" style="background:'+x.c+';border-color:'+x.c+';border-left:5px solid '+x.c+'">'+
      '<div class="hleft"><div class="tt">'+(x.f?'<span class="badge focus">重点</span> ':'')+esc(x.t)+'</div>'+
      '<div class="meta"><span class="badge '+x.fit+'">'+FIT[x.fit]+'</span><span class="badge st">'+esc(x.bs)+'</span>'+vbadge+'</div>'+
      '<div class="src">栏目｜'+esc(x.col)+'</div><div class="src">来源｜'+esc(x.src||'未标注')+'</div></div>'+
      '<div class="hmid"><div class="angle">'+hl(x.a||'（未填，点编辑补上）')+'</div>'+
      '<div class="ops"><button data-edit="'+x.id+'">✏️ 编辑</button><button data-detail="'+x.id+'">📋 全部字段</button><button class="danger" data-del="'+x.id+'">删</button></div></div></div>';
  }).join(''):'<div class="empty">没有符合条件的选题</div>';
  document.getElementById('sideCnt').textContent=state.topics.length;
}
['fGroup','fFit','fStatus'].forEach(function(id){document.getElementById(id).onchange=renderTopics;});
document.getElementById('topicList').addEventListener('click',function(e){
  var id=e.target.getAttribute('data-edit')||e.target.getAttribute('data-detail')||e.target.getAttribute('data-del');if(!id)return;
  var t=state.topics.find(function(x){return x.id===id;});
  if(e.target.hasAttribute('data-edit'))editTopic(id);
  else if(e.target.hasAttribute('data-detail'))detailModal(id);
  else if(e.target.hasAttribute('data-del'))confirmSheet('删除选题','确定删除「'+t.t+'」？不可撤销。',function(){state.topics=state.topics.filter(function(x){return x.id!==id;});save();renderAll();toast('已删除');});
});
function detailModal(id){
  var t=state.topics.find(function(x){return x.id===id;});
  var rows=[['选题名称',t.t],['所属栏目',t.col],['看板状态',t.bs],['发布日',t.slot],['原始状态',t.s],['核心角度',t.a],['推荐理由',t.reason],['个人备注',t.note],['读者困惑',t.pain],['个人价值',t.myVal],['读者价值',t.readerVal],['内容形式',t.format],['素材来源',t.src],['原始链接',t.url],['已有素材',t.have],['需补充',t.need],['创作成本',t.cost],['放弃原因',t.dropReason],['生成日期',t.genDate],['周次',t.week]];
  openSheet('<h3>选题 · 全部字段</h3>'+rows.map(function(r){return '<div class="kv"><span class="k">'+r[0]+'</span><span class="v" style="max-width:62%;text-align:right;font-weight:400;word-break:break-word">'+(esc(r[1])||'—')+'</span></div>';}).join('')+'<div class="foot"><button onclick="closeSheet()">关闭</button><button class="primary" id="dEdit">编辑</button></div>');
  document.getElementById('dEdit').onclick=function(){closeSheet();editTopic(id);};
}
function editTopic(id){
  var t=state.topics.find(function(x){return x.id===id;});
  openSheet('<h3>编辑选题</h3>'+
    '<div class="field"><label>标题</label><input class="txt" id="sTitle" value="'+esc(t.t)+'"></div>'+
    '<div class="field"><label>核心角度</label><textarea id="sAngle">'+esc(t.a||'')+'</textarea></div>'+
    '<div class="field"><label>个人备注</label><textarea id="sNote">'+esc(t.note||'')+'</textarea></div>'+
    '<div class="field"><label>推荐理由</label><textarea id="sReason">'+esc(t.reason||'')+'</textarea></div>'+
    '<div class="field"><label>创作成本</label><select class="txt" id="sCost"><option value="">未评</option>'+['低','中','高'].map(function(v){return '<option '+(t.cost===v?'selected':'')+'>'+v+'</option>';}).join('')+'</select></div>'+
    '<div class="field"><label>原始链接</label><input class="txt" id="sUrl" value="'+esc(t.url||'')+'"></div>'+
    '<div class="foot"><button onclick="closeSheet()">取消</button><button class="primary" id="sSave">保存</button></div>');
  document.getElementById('sSave').onclick=function(){
    pushUndo(t);
    t.t=document.getElementById('sTitle').value.trim()||t.t;
    t.a=document.getElementById('sAngle').value.trim();
    t.note=document.getElementById('sNote').value.trim();
    t.reason=document.getElementById('sReason').value.trim();
    t.cost=document.getElementById('sCost').value;
    t.url=document.getElementById('sUrl').value.trim();
    save();closeSheet();renderAll();toast('已保存');
  };
}

/* ===== 素材 ===== */
function renderNotes(){
  var list=state.notes.slice().sort(function(a,b){return (b.ts||'').localeCompare(a.ts||'');});
  document.getElementById('noteList').innerHTML=list.length?list.map(function(n){
    var d=new Date(n.ts),ts=d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())+' '+pad(d.getHours())+':'+pad(d.getMinutes());
    return '<div class="note"><div class="text">'+esc(n.text)+'</div>'+(n.insight?'<div class="insight">'+esc(n.insight)+'</div>':'')+'<span class="ts">'+ts+'</span><div style="margin-top:8px"><button class="danger" data-delnote="'+n.id+'" style="font-size:12px;padding:4px 10px">删除</button></div></div>';
  }).join(''):'<div class="empty">还没有素材。生活里的小细节，随手记一句。</div>';
}
document.getElementById('btnAddNote').onclick=function(){
  var t=document.getElementById('noteText').value.trim();if(!t){toast('先写点什么');return;}
  state.notes.push({id:uid(),text:t,insight:document.getElementById('noteInsight').value.trim(),ts:new Date().toISOString()});
  document.getElementById('noteText').value='';document.getElementById('noteInsight').value='';
  save();renderNotes();toast('已存进素材库');
};
document.getElementById('noteList').addEventListener('click',function(e){
  var id=e.target.getAttribute('data-delnote');if(!id)return;
  confirmSheet('删除素材','确定删除这条素材？',function(){state.notes=state.notes.filter(function(x){return x.id!==id;});save();renderNotes();toast('已删除');});
});

/* ===== 排期 ===== */
function renderSchedule(){
  var weeks={},un=[];
  state.topics.forEach(function(x){if(x.bs==='下周确定'&&x.slot){weeks[x.slot]=weeks[x.slot]||[];weeks[x.slot].push(x);}});
  var html='<div class="week-title">下周安排</div>';
  SLOTS.forEach(function(s){var items=weeks[s]||[];html+='<div class="week-title">'+s+' <span style="font-weight:400;color:var(--muted);font-size:12px">'+items.length+' 篇</span></div>';items.forEach(function(x){html+='<div class="srow"><div>'+esc(x.t)+'</div><button class="danger" data-unsched="'+x.id+'" style="font-size:11px;padding:3px 9px">取消</button></div>';});});
  document.getElementById('scheduleList').innerHTML=html;
  document.querySelectorAll('[data-unsched]').forEach(function(b){b.onclick=function(){var t=state.topics.find(function(x){return x.id===b.getAttribute('data-unsched');});pushUndo(t);t.slot='';save();renderSchedule();toast('已取消');};});
}

/* ===== 三问 ===== */
function renderQcheck(){
  document.getElementById('qcheckList').innerHTML=state.topics.filter(function(x){return x.bs==='待筛选'||x.bs==='下周确定';}).map(function(x){
    var qs=x.q.map(function(on,i){return '<div class="qrow '+(on?'on':'')+'" data-q="'+x.id+'" data-i="'+i+'"><span class="q">'+(on?'✓':'')+'</span><span>三问'+(i+1)+'：'+QUES[i]+'</span></div>';}).join('');
    return '<div class="qitem"><div class="qt">'+esc(x.t)+'</div>'+qs+'</div>';
  }).join('');
  document.getElementById('qcheckList').querySelectorAll('[data-q]').forEach(function(el){
    el.onclick=function(){var t=state.topics.find(function(x){return x.id===el.getAttribute('data-q');});var i=parseInt(el.getAttribute('data-i'),10);t.q[i]=!t.q[i];save();renderQcheck();};
  });
}

/* ===== 定位/备份 ===== */
function renderProfile(){
  var p=state.profile;
  ['meAge','setAge'].forEach(function(id){var e=document.getElementById(id);if(e)e.textContent=p.age||'-';});
  ['meNiche','setNiche'].forEach(function(id){var e=document.getElementById(id);if(e)e.textContent=p.niche||'-';});
  var pm=document.getElementById('pmini');
  if(pm)pm.innerHTML='<div class="row">🌱 孩子 <b>'+esc(p.age)+'</b></div><div class="row">📝 定位 <b>'+esc(p.niche)+'</b></div><button id="pmEdit">编辑定位</button>';
  var pme=document.getElementById('pmEdit');if(pme)pme.onclick=profileModal;
}
document.getElementById('btnEditProfile').onclick=profileModal;
function profileModal(){
  var p=state.profile;
  openSheet('<h3>编辑定位与年龄</h3>'+
    '<div class="field"><label>公众号名称</label><input class="txt" id="pName" value="'+esc(p.name||'是飒飒啊')+'"></div>'+
    '<div class="field"><label>孩子真实年龄</label><input class="txt" id="pAge" value="'+esc(p.age)+'"></div>'+
    '<div class="field"><label>公众号定位</label><input class="txt" id="pNiche" value="'+esc(p.niche)+'"></div>'+
    '<div class="foot"><button onclick="closeSheet()">取消</button><button class="primary" id="pSave">保存</button></div>');
  document.getElementById('pSave').onclick=function(){state.profile={name:document.getElementById('pName').value.trim(),age:document.getElementById('pAge').value.trim(),niche:document.getElementById('pNiche').value.trim()};save();closeSheet();renderProfile();document.getElementById('topSub').textContent=state.profile.age+' · '+state.profile.niche;toast('已更新');};
}
function confirmSheet(title,msg,onYes){
  openSheet('<h3>'+esc(title)+'</h3><p class="tip">'+esc(msg)+'</p><div class="foot"><button onclick="closeSheet()">取消</button><button class="primary" id="cfYes">确定</button></div>');
  document.getElementById('cfYes').onclick=function(){closeSheet();onYes();};
}
document.getElementById('btnExport').onclick=function(){
  var blob=new Blob([JSON.stringify(state,null,2)],{type:'application/json'}),a=document.createElement('a');
  a.href=URL.createObjectURL(blob);a.download='Sasa选题工作台备份_'+today()+'.json';a.click();URL.revokeObjectURL(a.href);toast('备份已下载');
};
document.getElementById('btnImport').onclick=function(){document.getElementById('fileInput').click();};
document.getElementById('fileInput').onchange=function(e){
  var f=e.target.files[0];if(!f)return;var r=new FileReader();
  r.onload=function(){try{var o=normalize(JSON.parse(r.result));if(!o)throw 0;confirmSheet('导入备份','导入会覆盖当前所有数据，确定？',function(){state=o;state.undo=state.undo||[];save();renderAll();toast('导入成功');});}catch(err){toast('文件格式不对');}};
  r.readAsText(f);e.target.value='';
};
document.getElementById('btnReset').onclick=function(){confirmSheet('恢复初始','恢复初始会清空你现有的全部改动，不可撤销。确定？',function(){state=seedData();save();renderAll();toast('已恢复初始');});};

/* ===== 数据导入（保留旧入口 + 新看板入口） ===== */
function parsePush(text){
  var out=[];String(text||'').split(/---+/).forEach(function(b){
    var o={};b.split(/\n/).forEach(function(line){var i=line.indexOf('：');if(i<0)i=line.indexOf(':');if(i<0)return;var k=line.slice(0,i).trim(),v=line.slice(i+1).trim();if(k&&v)o[k]=v;});
    if(o['标题']||o['题目']||o['title'])out.push(o);
  });return out;
}
function applyFields(t,o){
  t.t=cleanTitle(o['标题']||o['题目']||t.t);
  t.g=o['分组']||o['组别']||t.g;
  t.col=o['栏目']||COLMAP[t.g]||t.col;
  t.pain=o['困惑']||o['读者困惑']||o['读者的具体困惑']||t.pain;
  t.myVal=o['对我个人的价值']||o['个人价值']||t.myVal;
  t.readerVal=o['对读者的价值']||o['读者价值']||t.readerVal;
  t.reason=o['推荐理由']||o['理由']||t.reason;
  t.format=o['内容形式']||o['形式']||t.format;
  t.url=o['原始链接']||o['链接']||t.url;
  t.src=o['来源']||o['出处']||t.src;
  t.have=o['已有素材']||t.have;
  t.need=o['需补充']||o['需要补充']||t.need;
  t.cost=o['创作成本']||o['成本']||t.cost;
  t.dup=o['重复程度']||o['与历史文章重复程度']||t.dup;
  t.a=o['角度']||o['核心切入角度']||o['写作价值']||t.a;
  t.fit=o['阶段']==='unfit'?'unfit':(o['阶段']==='check'?'check':(o['阶段']?'fit':t.fit));
  if(o['核实'])t.v=o['核实'];
  if(o['状态'])t.s=o['状态'];
  t.genDate=o['生成日期']||t.genDate||today();
  t.week=o['所属周次']||t.week||CW;
  var sc=o['评分']||o['五维评分'];
  if(sc){var first=(sc.match(/\d+/g)||[])[0];var total=parseInt(o['总分'],10)||parseInt(first,10)||0;t.score={total:total,why:o['评分理由']||'',tbc:((o['待确认']||'')+sc).indexOf('待确认')>=0};}
  return t;
}
// 导入核心：只对全新标题写入，绝不覆盖已存在的任何内容/状态
function importItems(items,defaultBS){
  var added=0,skipped=0,updated=0;
  items.forEach(function(o){
    var title=cleanTitle(o['标题']||o['题目']||o['title']);if(!title)return;
    var exist=state.topics.find(function(t){return t.t===title;});
    if(exist){skipped++;return;}
    var t=mkTopic({id:uid(),c:PAL[state.topics.length%PAL.length],q:[false,false,false],w:'',bs:defaultBS||'待筛选'},state.topics.length);
    applyFields(t,o);state.topics.push(t);added++;
  });
  save();return {added:added,skipped:skipped};
}
function importPush(){
  var el=document.getElementById('pushInput'),txt=el.value.trim(),msg=document.getElementById('pushMsg');
  if(!txt){msg.textContent='先粘贴选题包内容';return;}
  var items=parsePush(txt);if(!items.length){msg.textContent='没解析出选题，检查格式（标题： / --- 分隔）';return;}
  var r=importItems(items,'待筛选');renderAll();
  msg.textContent='导入完成：新增 '+r.added+' 条'+(r.skipped?'，跳过重复 '+r.skipped+' 条':'')+'。去「选题看板」处理。';el.value='';
}
document.getElementById('btnPushImport').onclick=importPush;
document.getElementById('btnPushClear').onclick=function(){document.getElementById('pushInput').value='';document.getElementById('pushMsg').textContent='';};
document.getElementById('btnBriefImport').onclick=function(){var b=document.getElementById('briefImportBox');b.style.display=b.style.display==='none'?'block':'none';};
document.getElementById('btnBriefCancel').onclick=function(){document.getElementById('briefImportBox').style.display='none';};
document.getElementById('btnBriefDoImport').onclick=function(){
  var el=document.getElementById('briefInput'),txt=el.value.trim(),msg=document.getElementById('briefMsg');
  if(!txt){msg.textContent='先粘贴选题包';return;}
  var items=parsePush(txt);if(!items.length){msg.textContent='没解析出选题，检查格式';return;}
  var r=importItems(items,'待筛选');renderAll();
  msg.textContent='导入 '+r.added+' 条'+(r.skipped?'，跳过重复 '+r.skipped+' 条（已有内容未改动）':'')+'。';
  el.value='';document.getElementById('briefImportBox').style.display='none';toast('已导入待筛选');
};

/* ===== 五状态看板 ===== */
var boardTab='全部';
function setBoardStatus(id,bs,slot){
  var t=state.topics.find(function(x){return x.id===id;});if(!t)return;
  pushUndo(t);
  t.bs=bs;
  if(bs==='下周确定'){t.slot=slot||t.slot||SLOTS[0];t.week=NW;}
  else if(bs!=='下周确定'){t.slot='';}
  t.history=t.history||[];t.history.push({date:today(),from:'',to:bs});
  state.decisions.push({date:today(),title:t.t,choice:bs});
  if(state.decisions.length>200)state.decisions=state.decisions.slice(-200);
  save();renderAll();toast('已移到「'+bs+'」');
}
function renderBrief(){
  document.getElementById('briefWeekTag').textContent=CW;
  // tabs
  document.getElementById('boardTabs').innerHTML=['全部'].concat(BOARD).map(function(b){
    var n=b==='全部'?state.topics.length:state.topics.filter(function(x){return x.bs===b;}).length;
    return '<button data-bt="'+b+'" class="'+(boardTab===b?'active':'')+'">'+b+' '+n+'</button>';
  }).join('');
  document.querySelectorAll('#boardTabs [data-bt]').forEach(function(b){b.onclick=function(){boardTab=b.getAttribute('data-bt');renderBrief();};});
  // 周次下拉
  var weeks={};state.topics.forEach(function(x){if(x.week)weeks[x.week]=1;});
  var sel=document.getElementById('bWeek'),cur=sel.value;
  sel.innerHTML='<option value="">全部周次</option>'+Object.keys(weeks).sort().reverse().map(function(w){return '<option '+(''+cur===w?'selected':'')+'>'+w+'</option>';}).join('');
  // 过滤
  var fg=document.getElementById('bGroup').value,fw=sel.value,q=document.getElementById('bSearch').value.trim().toLowerCase();
  var list=state.topics.filter(function(x){
    if(fg&&x.col!==fg)return false;
    if(fw&&x.week!==fw)return false;
    if(q&&(x.t+x.a+x.reason+x.note).toLowerCase().indexOf(q)<0)return false;
    if(boardTab!=='全部'&&x.bs!==boardTab)return false;
    return true;
  });
  var showList=function(b){return list.filter(function(x){return x.bs===b;});};
  var board=document.getElementById('board');
  board.innerHTML=BOARD.map(function(b){
    var items=showList(b);var active=(boardTab==='全部'||boardTab===b)?' active':'';
    return '<div class="board-col'+active+'" data-col="'+b+'"><h4><span class="bullet" style="background:'+BCOLOR[b]+'"></span>'+b+'<span class="num">'+items.length+'</span></h4>'+
      (items.length?items.map(function(x){return kcard(x);}).join(''):'<div style="font-size:11.5px;color:var(--muted);padding:8px 2px">（空）</div>')+'</div>';
  }).join('');
  bindBoard();
  // 历史
  var logs=state.decisions.slice().reverse().slice(0,30);
  document.getElementById('decisionLog').innerHTML=logs.length?logs.map(function(d){return '<div class="srow"><div><span class="g">'+esc(d.date)+'</span>'+esc(d.title)+'</div><span class="badge st">'+esc(d.choice)+'</span></div>';}).join(''):'<div class="empty" style="padding:14px">还没有操作记录</div>';
  // undo bar
  var ub=document.getElementById('undoBar');if(ub)ub.classList.toggle('show',!!(state.undo&&state.undo.length));
}
function kcard(x){
  var themes=detectThemes(x);
  var dup=themes.length?'<div class="dup-warn">⚠ '+esc(themes.join('、'))+'</div>':'';
  var brief=(x.reason||x.a||'').replace(/\s+/g,' ').slice(0,90);
  var meta='<span class="badge">'+esc(x.col.replace(/^周[二三四]·/,''))+'</span>'+(x.cost?'<span class="badge">成本'+esc(x.cost)+'</span>':'')+(x.week?'<span class="badge">'+esc(x.week)+'</span>':'')+(x.note?'<span class="badge st">有备注</span>':'');
  var ops='';
  if(x.bs!=='下周确定')ops+='<button data-op="next" data-id="'+x.id+'">确定下周写</button>';
  else ops+='<button data-op="slot" data-id="'+x.id+'">'+esc(x.slot||'周二')+'▾</button>';
  if(x.bs!=='选题储备')ops+='<button data-op="reserve" data-id="'+x.id+'">加入储备</button>';
  if(x.bs!=='已发布')ops+='<button data-op="publish" data-id="'+x.id+'">标记发布</button>';
  if(x.bs!=='已放弃')ops+='<button data-op="drop" data-id="'+x.id+'">放弃</button>';
  ops+='<button data-op="detail" data-id="'+x.id+'">详情</button>';
  return '<div class="kcard" draggable="true" data-id="'+x.id+'" style="border-left-color:'+BCOLOR[x.bs]+'">'+
    '<div class="kt">'+esc(x.t)+'</div><div class="kmeta">'+meta+'</div>'+
    '<div class="kbrief">'+esc(brief)+'</div>'+dup+
    '<div class="kops">'+ops+'</div></div>';
}
function bindBoard(){
  document.querySelectorAll('#board .kcard').forEach(function(c){
    c.onclick=function(e){if(e.target.tagName==='BUTTON')return;openDetail(c.getAttribute('data-id'));};
    c.addEventListener('dragstart',function(e){e.dataTransfer.setData('text/plain',c.getAttribute('data-id'));c.classList.add('dragging');});
    c.addEventListener('dragend',function(){c.classList.remove('dragging');});
  });
  document.querySelectorAll('#board .board-col').forEach(function(col){
    col.addEventListener('dragover',function(e){e.preventDefault();col.classList.add('dragover');});
    col.addEventListener('dragleave',function(){col.classList.remove('dragover');});
    col.addEventListener('drop',function(e){
      e.preventDefault();col.classList.remove('dragover');
      var id=e.dataTransfer.getData('text/plain');if(id)setBoardStatus(id,col.getAttribute('data-col'));
    });
  });
  document.querySelectorAll('#board .kops button').forEach(function(b){
    b.onclick=function(e){
      e.stopPropagation();var id=b.getAttribute('data-id'),op=b.getAttribute('data-op');
      var t=state.topics.find(function(x){return x.id===id;});if(!t)return;
      if(op==='next')setBoardStatus(id,'下周确定',t.slot||SLOTS[0]);
      else if(op==='reserve')setBoardStatus(id,'选题储备');
      else if(op==='publish')setBoardStatus(id,'已发布');
      else if(op==='drop')dropModal(id);
      else if(op==='slot')slotModal(id);
      else if(op==='detail')openDetail(id);
    };
  });
}
function slotModal(id){
  var t=state.topics.find(function(x){return x.id===id;});
  openSheet('<h3>安排发布日</h3><p class="tip" style="margin-bottom:10px">'+esc(t.t)+'</p>'+
    '<div class="field"><label>下周发布日</label><select class="txt" id="slVal">'+SLOTS.map(function(s){return '<option '+(t.slot===s?'selected':'')+'>'+s+'</option>';}).join('')+'</select></div>'+
    '<div class="foot"><button onclick="closeSheet()">取消</button><button class="primary" id="slSave">保存</button></div>');
  document.getElementById('slSave').onclick=function(){pushUndo(t);t.slot=document.getElementById('slVal').value;t.week=NW;save();closeSheet();renderAll();toast('已安排 '+t.slot);};
}
function dropModal(id){
  var t=state.topics.find(function(x){return x.id===id;});
  openSheet('<h3>放弃选题</h3><p class="tip" style="margin-bottom:10px">'+esc(t.t)+'</p>'+
    '<div class="field"><label>放弃原因（选填）</label><select class="txt" id="drVal"><option value="">不填</option>'+DROPREASONS.map(function(s){return '<option '+(t.dropReason===s?'selected':'')+'>'+s+'</option>';}).join('')+'</select></div>'+
    '<p class="tip">放弃原因会用于后续优化推荐，减少同类选题。非必填。</p>'+
    '<div class="foot"><button onclick="closeSheet()">取消</button><button class="primary" id="drSave">确认放弃</button></div>');
  document.getElementById('drSave').onclick=function(){pushUndo(t);t.dropReason=document.getElementById('drVal').value;closeSheet();setBoardStatus(id,'已放弃');};
}
function openDetail(id){
  var t=state.topics.find(function(x){return x.id===id;});if(!t)return;
  var rows=[['标题',t.t],['栏目',t.col],['状态',t.bs],['发布日',t.slot||'—'],['核心角度',t.a],['推荐理由',t.reason],['读者困惑',t.pain],['个人价值',t.myVal],['读者价值',t.readerVal],['已有素材',t.have],['需补充',t.need],['素材来源',t.src],['创作成本',t.cost],['原始链接',t.url],['个人备注',t.note],['生成日期',t.genDate],['周次',t.week]];
  var urlHtml=t.url?'<div class="callout"><a href="'+esc(t.url)+'" target="_blank" rel="noopener" style="color:var(--green-dark)">🔗 打开原始参考链接 ›</a></div>':'';
  openSheet('<h3>选题详情</h3>'+urlHtml+'<div class="full-detail">'+rows.map(function(r){return '<div class="kv"><span class="k">'+r[0]+'</span><span class="v">'+esc(r[1])+'</span></div>';}).join('')+'</div>'+
    '<div class="field" style="margin-top:12px"><label>个人备注（自动保存）</label><textarea id="dtNote" placeholder="记一句你的想法…">'+esc(t.note||'')+'</textarea></div>'+
    '<div class="foot"><button onclick="closeSheet()">关闭</button><button class="primary" id="dtSave">保存备注</button><button id="dtEdit">编辑标题/角度</button></div>');
  document.getElementById('dtSave').onclick=function(){pushUndo(t);t.note=document.getElementById('dtNote').value.trim();save();closeSheet();renderAll();toast('备注已保存');};
  document.getElementById('dtEdit').onclick=function(){closeSheet();editTopic(id);};
}
document.getElementById('bGroup').onchange=renderBrief;
document.getElementById('bWeek').onchange=renderBrief;
document.getElementById('bSearch').oninput=renderBrief;

/* ===== 一键导出（仅"下周确定"） ===== */
function buildHandoff(){
  var chosen=state.topics.filter(function(x){return x.bs==='下周确定';});
  var lines=['# '+state.profile.name+' 下周选题协作包｜'+today(),'','定位：'+state.profile.niche+'｜孩子：'+state.profile.age,'','> 仅导出「下周确定」的选题。AI 不编造真实经历、情绪、数据。',''];
  if(!chosen.length){lines.push('（下周还没确定选题，先去看板把选题移到「下周确定」）');return lines.join('\n');}
  SLOTS.forEach(function(s){
    var items=chosen.filter(function(x){return x.slot===s;});
    if(!items.length)return;
    lines.push('## '+s,'');
    items.forEach(function(x){
      lines.push('### '+x.t,'');
      lines.push('- 栏目：'+x.col);
      lines.push('- 核心切入角度：'+(x.a||'待补'));
      lines.push('- 读者困惑：'+(x.pain||'待补'));
      lines.push('- 推荐理由：'+(x.reason||'待补'));
      lines.push('- 已有素材：'+(x.have||'待补'));
      lines.push('- 尚缺信息：'+(x.need||'待补'));
      lines.push('- 素材来源：'+(x.src||'待核实')+(x.url?'（'+x.url+'）':''));
      lines.push('- 创作成本：'+(x.cost||'待评'));
      lines.push('- 我的备注：'+(x.note||'无'));
      var th=detectThemes(x);lines.push('- 重复提示：'+(th.length?'疑似同观点「'+th.join('、')+'」':'未检出'));
      lines.push('');
    });
  });
  return lines.join('\n');
}
function renderHandoff(){document.getElementById('handoffMsg').textContent='已确定下周 '+state.topics.filter(function(x){return x.bs==='下周确定';}).length+' 条';}
document.getElementById('btnGenHandoff').onclick=function(){
  var md=buildHandoff(),blob=new Blob([md],{type:'text/markdown;charset=utf-8'}),a=document.createElement('a');
  a.href=URL.createObjectURL(blob);a.download=state.profile.name+'下周选题_'+today()+'.md';a.click();URL.revokeObjectURL(a.href);toast('协作 MD 已下载');
};
document.getElementById('btnPreviewHandoff').onclick=function(){
  document.getElementById('handoffPreview').innerHTML='<div class="card"><h3>预览</h3><pre style="white-space:pre-wrap;word-break:break-word;font-size:12px;line-height:1.7;font-family:inherit">'+esc(buildHandoff())+'</pre></div>';
};

/* ===== 数据反馈（保留） ===== */
document.getElementById('btnAddPost').onclick=function(){
  var title=document.getElementById('dTitle').value.trim();if(!title){toast('先填文章标题');return;}
  var num=function(id){var v=document.getElementById(id).value.trim();return v===''?'':Number(v);};
  state.posts.push({id:uid(),title:title,date:document.getElementById('dDate').value,type:document.getElementById('dType').value,reads:num('dReads'),shares:num('dShares'),favs:num('dFavs'),follows:num('dFollows'),finish:num('dFinish'),source:document.getElementById('dSource').value.trim(),hours:num('dHours')});
  ['dTitle','dDate','dReads','dShares','dFavs','dFollows','dFinish','dSource','dHours'].forEach(function(id){document.getElementById(id).value='';});
  document.getElementById('dType').value='';save();renderData();toast('已保存');
};
function renderData(){
  var list=state.posts.slice().sort(function(a,b){return (b.date||'').localeCompare(a.date||'');});
  var avgR=list.filter(function(p){return p.reads!=='';}).map(function(p){return p.reads;});
  var avg=avgR.length?Math.round(avgR.reduce(function(a,b){return a+b;},0)/avgR.length):'—';
  document.getElementById('postList').innerHTML=
    '<div class="kpi"><div class="k"><div class="n">'+list.length+'</div><div class="l">已记录篇数</div></div><div class="k"><div class="n">'+avg+'</div><div class="l">平均阅读</div></div><div class="k"><div class="n">'+list.filter(function(p){return p.follows!=='';}).reduce(function(s,p){return s+(Number(p.follows)||0);},0)+'</div><div class="l">累计新增关注</div></div><div class="k"><div class="n">'+state.topics.filter(function(x){return x.bs==='已发布';}).length+'</div><div class="l">已发布选题</div></div></div>'+
    (list.length?list.map(function(p){
      var m=[];[['reads','阅读'],['shares','分享'],['favs','收藏'],['follows','新增关注'],['finish','完成率%'],['hours','耗时h']].forEach(function(pair){if(p[pair[0]]!==''&&p[pair[0]]!=null)m.push('<span>'+pair[1]+' '+p[pair[0]]+'</span>');});
      return '<div class="post-item"><div class="pt">'+esc(p.title)+'</div><div style="font-size:11.5px;color:var(--muted)">'+esc(p.date||'日期未填')+' · '+esc(p.type||'类型未填')+'</div>'+(m.length?'<div class="pmetrics">'+m.join('')+'</div>':'')+'<div style="margin-top:8px"><button class="danger" data-delpost="'+p.id+'" style="font-size:11px;padding:3px 9px">删除</button></div></div>';
    }).join(''):'<div class="card"><div class="empty">还没有数据记录。取不到的指标留空即可。</div></div>');
  document.querySelectorAll('[data-delpost]').forEach(function(b){b.onclick=function(){confirmSheet('删除记录','确定删除？',function(){state.posts=state.posts.filter(function(x){return x.id!==b.getAttribute('data-delpost');});save();renderData();toast('已删除');});};});
}

/* ===== 数据源同步：读取自动化写入的 feed.json ===== */
function syncFeed(manual){
  fetch(FEED+'?t='+Date.now(),{cache:'no-store'}).then(function(r){if(!r.ok)throw 0;return r.json();}).then(function(data){
    var items=Array.isArray(data)?data:(data.topics||[]);
    if(!items.length){if(manual)toast('数据源为空');return;}
    var r=importItems(items,'待筛选');
    renderAll();
    var msg=r.added?('自动同步：新增 '+r.added+' 条选题'+(r.skipped?'，跳过重复 '+r.skipped+' 条':'')+'。'):('已是最新'+(r.skipped?'（'+r.skipped+' 条已存在，未覆盖你的修改）':'')+'。');
    if(manual)toast(msg);
    console.log('[feed sync]',msg);
  }).catch(function(){if(manual)toast('未找到数据源 feed.json（自动化尚未写入或站点未部署该文件）');});
}
document.getElementById('btnAutoCheck').onclick=function(){syncFeed(true);};

function renderAll(){renderProfile();renderHome();renderTopics();renderNotes();renderSchedule();renderQcheck();renderBrief();renderHandoff();renderData();}

/* PWA */
if('serviceWorker' in navigator){navigator.serviceWorker.register('sw.js').catch(function(){});}

load();
renderAll();
syncFeed(false); // 打开即自动检查数据源
})();
