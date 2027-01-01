const warning='<aside class="note"><strong>感兴趣的方向，能不能报考？</strong><br>这里按学科内容和工作任务推荐。部分专业限制本科专业、学位或工作年限。申请博士还需核对前置学历、研究经历和导师要求。请逐校核对当年招生简章、专业目录备注和学院细则。即使不能直接报考，也可以从公共卫生等专业寻找相同主题的研究团队。就业还要单独核对岗位专业要求和执业资格。</aside>';
function route(g,topics=true,stage=false){
 const [search,jobs,task,tip]=g.route;
 return '<div class="path">'+(stage?'':'<strong>硕士阶段可查</strong><p>'+degreeNames(g,false)+'</p><strong>博士阶段可查</strong><p>'+degreeNames(g,true)+'</p>')+'<strong>日常任务</strong><p>'+task+'。</p><strong>研究主题与检索词</strong><p>'+search+'</p><strong>可能的岗位或工作内容</strong><p>'+jobs+'</p>'+jobRefs(g)+'<strong>本科阶段可以先试试</strong><p>用公开文献或模拟资料拟一页研究方案，题目可以是“'+DIRECTIONS.find(t=>t.group===g.id).example+'”。</p><small>'+(tip||'')+' 报考须看学校当年对本科专业等条件的要求，岗位另查招聘与资格规定。</small>'+
 (topics?'<h4>具体方向</h4>'+DIRECTIONS.filter(d=>d.group===g.id).map(d=>'<details><summary>'+d.name+'<small>'+d.en+'</small></summary><p>'+d.items.join('，')+'。</p><p>常用方法包括'+d.methods+'。</p><p>选题示例 · '+d.example+'</p></details>').join(''):'')+'</div>'
}
function catalog(){return '<section id="catalog"><h2>全部升学与职业方向</h2><p>可以直接查专业、研究主题或岗位，也可以展开卡片看日常工作。检索词包括学科、专业学位和研究方向，并非每所学校都以这些名称招生。</p><input type="search" id="findPath" placeholder="试试养老、医保、社工、动物或统计" aria-label="搜索方向与工作"><div class="tabs" id="scope"></div><p id="found" aria-live="polite"></p><div class="groups" id="listPaths" style="align-items:start"></div></section>'}
function initGuide(){let scope=0;const show=()=>{
let term=byId('findPath').value.trim().toLowerCase();const list=GROUPS.filter((g,i)=>(!scope||(scope===1?i<26:i>=26))&&[g.name,g.code,degreeNames(g,false),degreeNames(g,true),...g.route,...DIRECTIONS.filter(d=>d.group===g.id).flatMap(d=>[d.name,d.en,d.venues,d.methods,...d.items])].join(' ').toLowerCase().includes(term));
byId('found').textContent=list.length?(svcCats.includes(jobFilter)?jobFilter+' · ':'')+'找到 '+list.length+' 个领域':'没有匹配项，请缩短关键词或切换到全部。';
byId('listPaths').innerHTML=list.map(g=>'<details class="group"><summary><b>'+g.name+'</b><small>'+g.code+'</small><p>'+g.route[2]+'</p></summary>'+route(g).replace('<strong>日常任务</strong><p>'+g.route[2]+'。</p>','')+'</details>').join('');
byId('scope').innerHTML=['全部','公共卫生及交叉领域','相邻学科与职业路径'].map((t,i)=>'<button data-scope="'+i+'" class="'+(scope===i?'active':'')+'">'+t+'</button>').join('');
document.querySelectorAll('[data-scope]').forEach(b=>b.onclick=()=>{scope=+b.dataset.scope;show()})};
byId('findPath').oninput=show;show();byId('browse').onclick=()=>byId('catalog').scrollIntoView()}
function introResult(){
 const ordered=scopeFor().groups.map(g=>({...g,v:answers['intro'+g.id]})).sort((a,b)=>b.v-a.v);
 let v=ordered[0].v,top=ordered.filter(g=>g.v===v),flat=top.length===ordered.length;
 el.innerHTML='<div class="report-head">'+art(3)+'<span class="tag">本科入门 · '+scopeFor().title+'</span><h1>'+(flat?'暂时没有区分出偏好':v<3?'可以先从真实工作入手':'你最想尝试的工作')+'</h1><p>'+(flat?'你对所有任务选择了相同的选项。':v<3?'这次没有选择比较符合或非常符合的任务。':'你对 '+top.length+' 项工作给出了相同的最高评价。')+' 每个领域只问了一项任务，以下按回答分组，同组不分先后。展开可看升学与职业路径。</p></div>'+warning+
 [4,3,2,1,0].map(i=>{let a=ordered.filter(g=>g.v===i);return a.length?'<section class="panel"><h2>'+opts[i]+' · '+a.length+'</h2>'+a.map(g=>'<details class="detail"><summary>'+g.name+'</summary>'+route(g)+'</details>').join('')+'</section>':''}).join('')+'<div class="toolrow"><button class="btn" id="returnHome">返回首页</button><button class="btn secondary" id="printIntro">打印已展开的内容</button></div>';
 byId('returnHome').onclick=()=>{home();scrollTop()};byId('printIntro').onclick=()=>window.print();scrollTop()
}
const el=document.getElementById('app'),key='ph-compass-guide3',groupMap=Object.fromEntries(GROUPS.map(g=>[g.id,g])),styleMap=Object.fromEntries(STYLES.map(s=>[s[0],s[1]]));
let saved=null;try{saved=JSON.parse(localStorage.getItem(key))}catch(e){}
let mode='intro',questions=[],answers={},idx=0,view='home',filter='all';
const opts=['非常不符合','不太符合','一般／不确定','比较符合','非常符合'];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const byId=id=>document.getElementById(id);
const scrollTop=()=>window.scrollTo({top:0,behavior:'auto'});
function persist(){try{localStorage.setItem(key,JSON.stringify(snapshot()))}catch(e){}}
function scopeFor(m=major,all=allFields){
 const broad=all||m<0||m===majors.length-1;
 const groups=broad?GROUPS:GROUPS.filter(g=>selectedFieldsFor(m).includes(g.id));
 const ids=new Set(groups.map(g=>g.id));
 const topics=DIRECTIONS.filter(d=>ids.has(d.group));
 const keys=new Set(topics.flatMap(d=>d.styles));
 const styles=STYLES.filter(([id])=>keys.has(id));
 return {groups,topics,styles,broad,title:broad?'全部领域':majors[m][0]+'相关领域'}
}
function selectedFieldsFor(m){return majors[m][1].split(' ').map(n=>'f'+n)}
// Older saves used the position of each major before Applied Statistics was added.
function restoreMajor(record){
 if(!record)return;
 if(record.majorName){const n=majors.findIndex(m=>m[0]===record.majorName);if(n>=0)record.major=n}
 else if(Number.isInteger(record.major)&&record.major>=13&&record.major<=19)record.major=record.major===19?majors.length-1:record.major+1;
}
function snapshot(){return {mode,answers,idx,major,majorName:majors[major]?.[0],allFields:scopeFor().broad}}
function metrics(pool){
 const option=(all,label)=>'<button type="button" data-pool="'+Number(all)+'" aria-pressed="'+(pool.broad===all)+'" class="'+(pool.broad===all?'active':'')+'">'+label+'</button>';
 const tabs=major===majors.length-1?'':'<div class="tabs" role="group" aria-label="测评范围">'+option(false,'本专业相关领域')+option(true,'全部领域')+'</div>';
 return tabs+'<p class="caption">测评范围 · '+pool.title+'。'+(pool.broad?'可跨专业探索。':'按上方升学方向选题，可切换到全部领域。')+'</p><div class="metric-row" aria-live="polite">'+[[pool.groups.length,'测评领域'],[pool.topics.length,'国际研究方向'],[pool.styles.length,'研究工作偏好']].map(([n,label])=>'<div class="metric"><strong>'+n+'</strong><span>'+label+'</span></div>').join('')+'</div><p class="caption">入门版只测领域兴趣。初探和深入版还会考察以下工作偏好。<br>'+pool.styles.map(s=>s[1]).join('、')+'。</p>'
}
function buildQuestions(m){const pool=scopeFor();if(m==='intro')return pool.groups.map(g=>({id:'intro'+g.id,target:g.id,kind:'topic',text:'我愿意'+g.route[2]+'。'}));let rows=[];let buckets=pool.groups.map(g=>pool.topics.filter(d=>d.group===g.id));for(let pass=0;pass<(m==='full'?2:1);pass++){for(let k=0;k<Math.max(...buckets.map(b=>b.length));k++){for(let j=0;j<buckets.length;j++){let b=buckets[(j+pass*3)%buckets.length],d=b[k];if(d)rows.push({id:d.id+'_'+pass,kind:'topic',target:d.id,text:'我对'+d.items[pass]+'感兴趣。'});}}}for(let p=0;p<(m==='full'?2:1);p++){for(let s of pool.styles)rows.push({id:'s_'+s[0]+'_'+p,kind:'style',target:s[0],text:s[2+p]});}return rows}
const duo='<img class="duo" src="duo.webp" alt="" width="1402" height="1122" fetchpriority="high">';
const art=n=>'<div class="scene s'+(n%4)+' page'+Math.floor(n/4)+'" aria-hidden="true"></div>';
const sceneIndex=[1,0,7,2,2,9,8,4,4,13,5,0,9,10,1,13,15,14,14,12,0,6,10,7,2,13,6,11,15,7,14,12,6,7,15,5,0,8,2,14];
const majorScenes=[1,0,4,5,14,7,9,12,7,14,14,2,2,2,2,4,6,10,15,11,15,13,5,13];
function fieldScene(q){
 if(q.kind==='style')return art(({data:2,method:14,field:8,wet:0,people:15,policy:12,rapid:10,long:6})[q.target]);
 const d=DIRECTIONS.find(d=>d.id===q.target);
 const specific={6:8,7:9,8:9,9:8,10:8,15:4,17:5,20:5,27:10,29:12,34:13,39:12,44:1,53:4,58:1,59:13,60:15,65:11,66:12,69:6,71:6,77:14,81:11,82:11,86:9,88:14,93:7,97:5,114:9,116:8,117:8,118:4,121:15,122:10,124:13,129:10,130:6};
 const n=d?specific[+d.id.slice(1)]??sceneIndex[+d.group.slice(1)-1]:sceneIndex[+q.target.slice(1)-1];
 return art(n??1)
}
const fieldCards=[
 [4,8,'午餐怎么搭配？','What makes a balanced lunch?','給食の栄養バランスは？'],
 [8,7,'这条河的水质如何？','How clean is the river?','川の水はきれい？'],
 [6,22,'怎样陪老人健康变老？','What helps us age well?','健やかに年を重ねるには？'],
 [9,6,'车间有多吵？','How loud is the factory?','工場の騒音はどれくらい？'],
 [5,11,'宝宝长得怎么样？','How is the baby growing?','赤ちゃんの成長は？'],
 [11,28,'动物健康与我何干？','How do animals affect our health?','動物と人の健康のつながりは？'],
 [10,14,'灾后先把物资送到哪？','Where should aid go first?','支援物資はどこへ届ける？'],
 [7,24,'怎样让运动成为习惯？','What keeps us moving?','運動を習慣にするには？'],
 [15,17,'心事可以跟谁说？','Who can we talk to?','悩みを誰に話せる？'],
 [12,20,'健康问题会跨越国界吗？','Does health cross borders?','健康課題に国境はある？'],
 [13,16,'怎样把健康知识讲明白？','What makes health advice clear?','健康情報をどう伝える？'],
 [14,19,'有限的经费怎么用？','How should we spend a limited budget?','限られた予算をどう使う？'],
 [0,21,'样品里藏着什么？','What is in the sample?','検体から何がわかる？'],
 [1,1,'为什么这条街病例多？','Why are cases clustered here?','この通りに患者が多いのはなぜ？'],
 [2,4,'数据背后有什么规律？','What can the data tell us?','データから何が見える？']
];
function fieldDiary(l=0){
 return '<section class="diary"><div class="diarytop"><h2>'+['公卫现场','Field notes','公衆衛生の現場'][l]+'</h2><div><button id="diaryPrev" aria-label="'+['上一组','Previous','前へ'][l]+'">←</button><span id="diaryNum" aria-live="polite"></span><button id="diaryNext" aria-label="'+['下一组','Next','次へ'][l]+'">→</button></div></div><div id="diaryList"></div><dialog id="diaryDialog" aria-labelledby="diaryTitle"></dialog></section>'
}
let diaryOrigin=null;
function diaryTopic(d,g,l,name,topicName,styleName){
 const t=(zh,en,ja)=>[zh,en,ja][l];
 const exact=byCareer.filter(j=>j.topics.includes(d));
 const jobs=(exact.length?exact:byCareer.filter(j=>j.topics.some(x=>x.group===d.group))).slice(0,6);
 const parts=[['研究内容',d.items.join('；')],['常用方法',d.methods],['能力准备',d.skills],['工作场景',d.venues],['选题示例',d.example],['硕士阶段可查',degreeNames(g,false)],['博士阶段可查',degreeNames(g,true)]];
 const info='<dl lang="zh-CN">'+parts.map(([k,v])=>'<dt>'+k+'</dt><dd>'+esc(v)+'</dd>').join('')+'</dl><p class="caption" lang="zh-CN">升学路径按所属领域列举。报考和执业条件请核对学校及招聘单位当年公告。</p>';
 return '<button type="button" class="diaryBack">← '+t('返回方向列表','Back to topics','テーマ一覧に戻る')+'</button>'+
 '<h2 tabindex="-1" id="diaryTopicTitle">'+esc(topicName(d))+'</h2><p class="caption">'+esc(l===1?d.name:d.en)+'</p><p>'+esc(name(g))+' · '+esc(d.styles.map(styleName).join(' / '))+'</p>'+
 (l?'<details lang="zh-CN" open><summary>'+t('','Research and degree details in Chinese','研究・進学の詳細（中国語）')+'</summary>'+info+'</details>':info)+
 (jobs.length?'<h3>'+ (exact.length?t('相关职业','Related careers','関連する仕事'):t('同一领域的职业','Careers in this field','同じ分野の仕事'))+'</h3>'+jobs.map(j=>'<button class="diaryRow" type="button" data-jump="'+j.id+'"><span>'+esc(l?cqLabels[j.id]:j.name)+'</span><span aria-hidden="true">→</span></button>').join(''):'')
}
function bindDiary(l=0,name=g=>g.name,topicName=d=>d.name,styleName=k=>styleMap[k]){
 let page=0;
 const dialog=byId('diaryDialog');
 function draw(){
 byId('diaryNum').textContent=(page+1)+' / 5';
 byId('diaryList').innerHTML=fieldCards.slice(page*3,page*3+3).map(([n,g,...q],i)=>'<button class="postcard" data-diary="'+(3*page+i)+'">'+art(n)+'<span><small>'+name(groupMap['f'+g])+'</small><b>'+q[l]+' ↗</b></span></button>').join('')
 }
 byId('diaryPrev').onclick=()=>{page=(page+4)%5;draw()};
 byId('diaryNext').onclick=()=>{page=(page+1)%5;draw()};
 function openScene(index){
 const [n,id,...q]=fieldCards[index],g=groupMap['f'+id];
 const topics=DIRECTIONS.filter(d=>d.group===g.id);
 dialog.setAttribute('aria-labelledby','diaryTitle');
 dialog.innerHTML='<form method="dialog"><button aria-label="'+['关闭','Close','閉じる'][l]+'">×</button></form><div class="diaryMenu">'+art(n)+'<h2 id="diaryTitle">'+q[l]+'</h2><b>'+esc(name(g))+'</b><p>'+['点击查看研究方向','Choose a research topic','研究テーマを選ぶ'][l]+'</p>'+topics.map(d=>'<button type="button" class="diaryRow" data-topic="'+d.id+'"><span>'+esc(topicName(d))+'</span><span aria-hidden="true">→</span></button>').join('')+'</div><div class="diaryTopic" hidden></div>';
 const menu=dialog.querySelector('.diaryMenu'),detail=dialog.querySelector('.diaryTopic');
 let offset=0,selected;
 dialog.onclick=e=>{
  const btn=e.target.closest('[data-topic]');
  if(btn){
   const d=topics.find(x=>x.id===btn.dataset.topic);if(!d)return;
   selected=btn;offset=dialog.scrollTop;
   detail.innerHTML=diaryTopic(d,g,l,name,topicName,styleName);
   menu.hidden=true;detail.hidden=false;dialog.setAttribute('aria-labelledby','diaryTopicTitle');
   dialog.scrollTop=0;detail.querySelector('h2').focus({preventScroll:true});
  }else if(e.target.closest('.diaryBack')){
   detail.hidden=true;menu.hidden=false;dialog.setAttribute('aria-labelledby','diaryTitle');
   dialog.scrollTop=offset;selected.focus({preventScroll:true});
  }else if(e.target.closest('[data-jump]')){
   diaryOrigin={index,topic:selected.dataset.topic,top:dialog.scrollTop,offset};
   dialog.close()
  }
 };
 dialog.showModal();dialog.scrollTop=0
 }
 byId('diaryList').onclick=e=>{const b=e.target.closest('[data-diary]');if(b)openScene(+b.dataset.diary)};
 const origin=diaryOrigin;diaryOrigin=null;
 if(origin)page=Math.floor(origin.index/3);
 draw();
 if(origin){
  const card=document.querySelector('[data-diary="'+origin.index+'"]');
  card.scrollIntoView({block:'center'});card.focus({preventScroll:true});openScene(origin.index);
  dialog.scrollTop=origin.offset;dialog.querySelector('[data-topic="'+origin.topic+'"]').click();dialog.scrollTop=origin.top
 }
}
// A separate, task-based career explorer. No research quiz answers are reused.
const cqKey='ph-job-tasks-1';
const cqItems=[
 [1,[0,80,8],'疾病监测与公共卫生','调查一个区最近增加的病例，把发现写成给基层医生的行动建议。','Disease surveillance','Investigate a local rise in cases and brief community doctors on what to do next.','疾病サーベイランス','地域で患者が増えた理由を調べ、現場の医師に対応策を伝える。'],
 [2,[2,31,32],'数据与统计分析','整理一份随访数据，找出缺失记录，比较不同年龄组的健康变化。','Data and statistics','Clean follow-up data and compare health changes across age groups.','データ分析・統計','追跡調査の欠測を確認し、年齢層ごとに健康状態の変化を比べる。'],
 [0,[10,11,13],'实验室与质量管理','核对一批水质检测报告，查明两次结果为什么不一致。','Laboratory quality','Review water test reports to find out why two results differ.','検査・品質管理','水質検査の記録を確認し、二つの結果が異なる理由を調べる。'],
 [4,[19,98,18],'营养与食品质量','走访学校食堂，结合学生反馈和食材记录改进一周的午餐。','Nutrition and food quality','Use student feedback and food records to improve school lunches.','栄養・食品管理','学校給食の食材記録と児童の声をもとに献立を改善する。'],
 [5,[46,191,192],'儿童发展与家庭支持','观察幼儿在游戏中的互动，和教师、家长一起设计支持活动。','Children and families','Observe children at play and plan activities with families and teachers.','子どもと家庭','遊びの中の子どもの関わりを観察し、保護者や教員と活動を考える。'],
 [15,[190,47,195],'心理健康与支持服务','设计一次压力管理活动，让需要帮助的人知道可以去哪里求助。','Mental health support','Plan a stress management workshop and show participants where to find help.','心の健康支援','ストレス対策の講座を企画し、相談先を案内する。'],
 [6,[52,53,118],'老年卫生与社区照护','访谈照护者，找出社区里最缺的支持服务并协调资源。','Ageing and community care','Interview caregivers, identify gaps and coordinate local support.','高齢者保健・地域ケア','介護者の話を聞き、地域で不足する支援を調整する。'],
 [14,[22,24,57],'医院管理与医保','分析门诊等待时间和医保结算记录，提出改善就医流程的方案。','Hospital and insurance management','Review waiting times and insurance claims to improve patient services.','病院運営と医療保険','待ち時間や保険請求の記録を分析し、受診の流れを改善する。'],
 [9,[14,15,16],'职业与环境卫生','走访工作场所，记录噪声和粉尘问题，提出防护建议。','Occupational and environmental health','Visit workplaces and recommend ways to reduce noise and dust exposure.','産業・環境保健','職場を訪れ、騒音や粉じんへの対策を提案する。'],
 [3,[26,27,29],'临床研究与医药','协调研究随访，检查访视记录，跟进数据不一致的问题。','Clinical research','Coordinate follow-up visits and resolve discrepancies in study records.','臨床研究','追跡調査の日程を調整し、研究記録の不一致を確認する。'],
 [12,[65,111,110],'全球卫生与公益项目','和不同地区的团队合作，评估公益项目有没有覆盖最需要的人。','Global health and NGOs','Work across regions to check whether a programme reaches people most in need.','国際保健・非営利活動','各地のチームと協力し、支援が必要な人に届いているか評価する。'],
 [13,[42,194,41],'数字健康与产品设计','观察老人怎么用手机挂号，和开发人员一起改进难用的步骤。','Digital health and design','Watch older adults book medical visits online and work with developers to simplify the process.','デジタルヘルス','高齢者の受診予約の様子を観察し、開発者と操作を改善する。']
];
let cqIndex=0,cqAnswers=[],cqFinished=false,cqLabels=null,cqHome=()=>{major=-1;home();scrollTop()},cqBrowse=()=>{jobId=-1;jobReturn='';unit=certFilter=jobFilter=jobText='';related=false;careerHome();scrollTop()};
try{
 const x=JSON.parse(sessionStorage.getItem(cqKey));
 if(Array.isArray(x?.a)&&x.a.length<=cqItems.length&&x.a.every(v=>Number.isInteger(v)&&v>=0&&v<=4)){
  cqAnswers=x.a;cqIndex=Math.min(cqItems.length-1,cqAnswers.length,Math.max(0,Number.isInteger(x.i)?x.i:0));cqFinished=!!x.done&&cqAnswers.length===cqItems.length
 }
}catch{}
function cqSave(){try{sessionStorage.setItem(cqKey,JSON.stringify({a:cqAnswers,i:cqIndex,done:cqFinished}))}catch{}}
function cqReset(){cqIndex=0;cqAnswers=[];cqFinished=false;try{sessionStorage.removeItem(cqKey)}catch{}}
function cqButton(coverMode=false){
 const t=sheetText;
 return '<button type="button" class="btn'+(coverMode?'':' cqLaunch')+'" data-cq="open"><span>'+(cqFinished?t('职业测评 · 查看结果','Career quiz · Results','職業診断 · 結果'):cqAnswers.length?t('继续职业测评','Resume career quiz','職業診断を続ける'):t('职业测评','Career quiz','職業診断'))+'</span><span aria-hidden="true">→</span></button>'
}
function cqText(row,n){return sheetText(row[n],row[n+2],row[n+4])}
function cqRender(){
 const t=sheetText, row=cqItems[cqIndex],value=cqAnswers[cqIndex],last=cqIndex===cqItems.length-1;
 view=cqFinished?'careerReport':'careerTest';
 const labels=t(['完全不想','不太想','还不确定','比较想','非常想'],['Not at all','Not really','Unsure','Interested','Very interested'],['全くしたくない','あまりしたくない','わからない','やってみたい','ぜひやりたい']);
 const button=(action,title,disabled=false)=>'<button class="btn '+(action==='next'?'':'secondary')+'" data-cq="'+action+'" '+(disabled?'disabled':'')+'>'+title+'</button>';
 if(!cqFinished){
 el.innerHTML='<section class="quiz cqTest"><div class="topbar"><b>'+t('职业测评','Career quiz','職業診断')+' · '+(cqIndex+1)+' / '+cqItems.length+'</b><button class="headerlink" data-cq="exit">'+t('稍后再答','Pause','中断する')+'</button></div><div class="bar"><div class="fill" style="width:'+100*cqAnswers.length/cqItems.length+'%"></div></div><div class="panel task">'+art(row[0])+'<div class="question-type">'+t('有人带你做这项工作，你想试试吗？','With guidance, would you like to try this task?','教えてもらえるなら、この仕事をやってみたいですか？')+'</div><h1 class="question">'+cqText(row,3)+'</h1><div class="answers">'+labels.map((s,i)=>'<button class="answer '+(value===i?'selected':'')+'" data-cq="rate" data-score="'+i+'" aria-pressed="'+(value===i)+'"><span class="circle">'+(i+1)+'</span>'+s+'</button>').join('')+'</div><div class="nav">'+button('prev',t('上一题','Back','前へ'),!cqIndex)+button('next',last?t('查看职业结果','See careers','結果を見る'):t('下一题','Next','次へ'),value===undefined)+'</div></div><p class="caption">'+t('本次职业测评在当前标签页暂存，不影响研究方向测评。','Saved in this tab, separately from your research quiz.','このタブに一時保存されます。研究分野の回答には影響しません。')+'</p></section>'
 }else{
 const high=Math.max(...cqAnswers),flat=cqAnswers.every(v=>v===high);
 const title=flat?t('这次没有明显偏好','No clear preference yet','今回は差がありません'):high<3?t('先了解这些工作','Explore these roles','仕事を見てみましょう'):t('你最想尝试的工作','Work you’d most like to try','興味のある仕事');
 const groups=cqItems.map((r,i)=>({r,v:cqAnswers[i]})).sort((a,b)=>b.v-a.v);
 el.innerHTML='<section id="careerReport"><h1>'+title+'</h1><p>'+t('每种工作只问一个场景，按你的兴趣排序，同分并列。点岗位看日常工作和升学路径。结果不判断能力或报考资格。','One scenario per area, ordered by interest with ties. Open a role for details. This does not assess ability or eligibility.','各分野1問で、興味の順に表示します。同点は同順位です。能力や応募資格の判定ではありません。')+'</p>'+groups.map(({r,v},i)=>'<details class="group" '+((flat?i===0:v===high)?'open':'')+'><summary>'+cqText(r,2)+' · '+labels[v]+'</summary><p>'+cqText(r,3)+'</p><div class="tabs joblinks">'+r[1].map(id=>'<button data-jump="'+id+'">'+esc(cqLabels?cqLabels[id]:byCareer[id].name)+' ↗</button>').join('')+'</div></details>').join('')+'<div class="toolrow">'+button('browse',t('浏览全部职业','All careers','職業一覧'))+button('review',t('修改回答','Review answers','回答を見直す'))+button('reset',t('重新测评','Retake','やり直す'))+button('exit',t('返回首页','Home','ホーム'))+'</div></section>'
 }
 scrollTop()
}
function cqReturn(id){
 cqRender();const b=el.querySelector('#careerReport [data-jump="'+id+'"]');
 if(b){b.closest('details').open=true;b.focus({preventScroll:true});b.scrollIntoView({block:'center'})}
}
function cqAction(b){
 switch(b.dataset.cq){
 case 'rate':{
 const n=Number(b.dataset.score);cqAnswers[cqIndex]=n;cqSave();
 el.querySelectorAll('[data-score]').forEach(x=>{const on=+x.dataset.score===n;x.classList.toggle('selected',on);x.setAttribute('aria-pressed',String(on))});
 el.querySelector('[data-cq="next"]').disabled=false;
 el.querySelector('.fill').style.width=100*cqAnswers.length/cqItems.length+'%';return
 }
 case 'prev':if(!cqIndex)return;cqIndex--;break;
 case 'next':if(cqAnswers[cqIndex]===undefined)return;if(cqIndex===cqItems.length-1)cqFinished=true;else cqIndex++;break;
 case 'exit':cqSave();cqHome();return;
 case 'browse':cqBrowse();return;
 case 'reset':cqReset();break;
 case 'review':cqFinished=false;cqIndex=0;break;
 }
 cqSave();cqRender()
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-cq]');if(b)cqAction(b)});

let interestNames=null;
function quizLinks(a,b){
 const t=sheetText;
 const entry=(attr,name)=>'<button type="button" class="btn" '+attr+'><span>'+esc(name)+'</span><span aria-hidden="true">→</span></button>';
 return '<div class="'+(a?'homeActions':'quizLinks')+'">'+entry('data-interest',t('兴趣测评','Interest quiz','興味診断'))+cqButton(!!a)+(a?entry('id="viaMajor"',a)+entry('id="viaJob"',b):'')+'</div>'
}
function interestMenu(){
 view='interest';
 const t=sheetText,names=interestNames||majors.map(m=>m[0]),pool=scopeFor(),n=pool.topics.length+pool.styles.length;
 const sizes=[pool.groups.length,n,n*2];
 const namesOfModes=t(['本科入门','研究方向初探','深入探索'],['First steps','Explore research','Deep dive'],['入門','研究テーマ探索','じっくり探索']);
 const desc=t(['按工作场景了解感兴趣的学科领域','探索具体研究主题和工作偏好','每个主题和工作偏好各答两题'],['Try one task per field','Explore topics and work preferences','Two questions per topic and preference'],['各分野の仕事を体験','研究テーマと働き方を探す','各テーマと働き方について2問ずつ']);
 const limit=majors.length-1;
 el.innerHTML='<section class="interestMenu"><button id="iqHome" class="headerlink">← '+t('返回首页','Home','ホーム')+'</button><h1>'+t('兴趣测评','Interest quiz','興味診断')+'</h1><p>'+t('想研究什么？直接选一个版本开始，也可以先选本科专业来缩小范围。','Choose a quiz to start. Optionally narrow the topics by major.','そのまま診断を選ぶか、専攻で範囲を絞れます。')+'</p><label for="iqMajor">'+t('本科专业（可选）','Major (optional)','専攻（任意）')+'</label><select id="iqMajor"><option value="'+limit+'" '+(major<0||major===limit||allFields?'selected':'')+'>'+t('不限专业 · 全部领域','All fields','全分野')+'</option>'+names.slice(0,limit).map((m,i)=>'<option value="'+i+'" '+(!allFields&&major===i?'selected':'')+'>'+esc(m)+'</option>').join('')+'</select><div class="iqOptions">'+namesOfModes.map((m,i)=>'<button class="choice" data-iq="'+i+'"><strong>'+m+' · '+sizes[i]+t(' 题',' questions',' 問')+' →</strong><small>'+desc[i]+'</small></button>').join('')+'</div>'+(saved&&Object.keys(saved.answers||{}).length?'<button class="btn secondary" id="iqResume">'+t('继续上次兴趣测评','Resume interest quiz','前回の診断を続ける')+'</button>':'')+'</section>';
 byId('iqHome').onclick=cqHome;
 byId('iqMajor').onchange=e=>{major=+e.target.value;allFields=false;interestMenu();byId('iqMajor').focus({preventScroll:true})};
 el.querySelectorAll('[data-iq]').forEach(b=>b.onclick=()=>{
 if(saved&&Object.keys(saved.answers||{}).length&&!confirm(t('新测评将覆盖上次兴趣测评记录，确定继续吗？','Replace your previous interest quiz?','前回の回答を上書きしますか？')))return;
 if(major<0)major=limit;mode=['intro','quick','full'][+b.dataset.iq];saved=null;start(false)
 });
 if(byId('iqResume'))byId('iqResume').onclick=()=>start(true);
 scrollTop()
}
document.addEventListener('click',e=>{if(e.target.closest('[data-interest]'))interestMenu()});

function cover(kicker,line,question,desc,a,b,extra=''){
 return '<section class="cover"><div class="titleblock"><div class="kicker">'+kicker+'</div><h1>'+line+'<br><em>'+question+'</em></h1></div>'+duo+'<div class="openbook"><p>'+desc+'</p>'+quizLinks(a,b)+extra+'</div></section>'
}
let expanded=false;
function cnCover(){
 return cover('公卫探索手册　/　VOL. 01','进入公共卫生学院之后','你想去哪里？','想去社区做调查，进实验室找线索，还是用数据解开健康难题？想找研究方向，选兴趣测评。想看适合哪些工作，选职业测评。','从本科专业出发','从目标职业倒推','<div id="pickBox" '+(expanded?'':'hidden')+'>'+picker()+'</div>')
}
const majors=[
['预防医学','1 2 3 4 6 7 12 22','用社区随访资料比较不同年龄组的慢病发生率','研究生活环境与行为变化如何共同影响健康老龄化'],
['卫生检验与检疫','21 9 12 2 7 28','比较不同检测方法对水质评价结果的影响','研究检测误差如何影响环境暴露与疾病风险的估计'],
['食品卫生与营养学','8 9 3 10 12 25','调查学生膳食结构与营养状况','评估学校供餐政策对营养状况和健康差距的长期影响'],
['妇幼保健医学','11 10 36 17 27 32','分析孕产期保健服务的地区差异','追踪孕期环境、家庭养育与儿童发展的长期关联'],
['公共事业管理（卫生事业管理方向）','18 19 40 31 15 25','分析基层转诊流程和患者就医体验','评价医保支付改革对医院行为与服务公平性的影响'],
['健康服务与管理（健康管理）','30 16 22 3 27 33','评估社区健康管理项目的随访完成率','比较不同社区长期健康管理模式的效果与成本'],
['卫生监督','26 9 6 7 14 18','整理公共场所卫生监督记录并分析常见问题','评估不同监管策略对健康风险和合规行为的影响'],
['全球健康学','20 15 2 14 32 18','比较不同国家基本卫生服务的覆盖差距','研究卫生筹资制度如何影响流动人口的服务利用'],
['运动与公共健康','24 23 3 34 22 16','分析久坐时间与睡眠质量的关系','研究不同生命阶段运动行为变化与功能衰退的关联'],
['医疗保险','40 19 18 31 25 33','比较不同保障方案下家庭医疗支出','评估长期护理保险对家庭照护负担的影响'],
['劳动与社会保障','31 40 6 33 19 29','调查灵活就业人员的参保与就医情况','研究退休制度变化与健康不平等'],
['大数据管理与应用','5 4 18 19 30 25','识别健康档案中的重复与缺失记录','研究跨机构健康数据的质量与模型公平性'],
['生物统计学','4 1 5 25 19 32','比较不同失访处理方法对结果的影响','开发适用于多次随访和竞争风险的统计方法'],
['应用统计学','4 32 5 19 40 1 15','用抽样权重估计不同地区居民的体检参与率，比较加权前后的差异','研究如何结合抽样调查与医保数据，估计小地区慢病患病率并量化估计的不确定性'],
['医学信息工程','5 39 4 30 34 25','评估可穿戴设备记录活动量的可靠性','研究跨设备人群监测模型能否适用于不同社区'],
['食品质量与安全','9 21 8 12 7 26','比较不同食品类别的抽检结果','研究多种膳食暴露的联合风险评估方法'],
['护理学','27 22 11 34 16 33','评估出院后家庭照护支持需求','研究医院与社区协作对长期照护质量的影响'],
['临床医学','1 3 25 22 17 37','比较患者随访中的不同结局指标','研究临床证据如何在基层卫生服务中推广'],
['社会工作','29 33 15 27 35 36','访谈照护者了解家庭支持需求','研究社会支持网络对老年人长期健康的影响'],
['动物医学','28 20 2 9 21 7','比较人群和动物健康监测报告的指标口径','评估跨部门协作对人兽共患病防控的作用'],
['心理学','35 17 36 10 24 33 1','检验学校联结量表在不同年级学生中的测量等值性','用多轮随访区分青少年睡眠与情绪之间的个体差异和个体内变化'],
['应用心理学','35 17 16 10 29 30 25','评估校园同伴支持活动能否提高学生主动求助的意愿','比较不同学校实施心理健康促进项目的覆盖率、持续性与干预效果'],
['学前教育','36 10 11 35 16 8','观察幼儿园自由游戏中教师的回应方式与同伴互动','追踪家庭养育与幼儿园环境如何共同影响儿童社会性发展和入学适应'],
['其他专业或尚未分专业','1 8 11 21 18 22 5 29','从一个社区健康问题出发，设计一次调查','围绕感兴趣的人群比较不同干预策略的长期效果']
];
restoreMajor(saved);
const degrees=[
['公共卫生与预防医学','公共卫生','1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18 19 20 21 22 23 24 25 26 30 32 33'],
['统计学','应用统计','1 4 5 19 25 32'],
['生物医学工程','电子信息','5 39'],
['环境科学与工程','资源与环境','6 7 21'],
['食品科学与工程','食品与营养','8 9'],
['教育学','教育','10 36'],
['公共管理学','公共管理','14 15 18 19 25 26 30 31 40'],
['心理学','应用心理','17 35 36'],
['新闻传播学','新闻与传播','16'],
['体育学','体育','24'],
['法学','法律','26'],
['护理学','护理','27'],
['兽医学','兽医','20 28'],
['社会学','社会工作','15 22 29 32 33'],
['应用经济学','保险','19 31 40'],
['临床医学','','11 17 22 34'],['生物学','生物与医药','21 28'],['生物医学工程','医学技术','34'],['','医学技术','21'],
['药学','药学','12 37'],
['城乡规划学','城乡规划','38']
];
let major=-1,level=0,allFields=false;
const selectedFields=()=>major<0?[]:selectedFieldsFor(major);
function degreeNames(g,doctoral){
 const rows=degrees.filter(d=>d[2].split(' ').includes(g.id.slice(1)));
 const professional=doctoral?[...(+g.id.slice(1)<=26?['公共卫生']:[]),...(['f17','f35','f36'].includes(g.id)?['应用心理']:[]),...(['f10','f36'].includes(g.id)?['教育']:[])]:[];
 return rows.map(d=>d[0]).filter(Boolean).join('、')+'（学术学位）'+(doctoral?(professional.length?'；'+professional.join('、')+'（专业博士，另核对院校和工作经历要求）':''):'；'+rows.map(d=>d[1]).filter(Boolean).join('、')+'（专业学位）')
}
const proofLinks=["https://www.nhc.gov.cn/wjw/c100221/202201/bf63069268f74e2ba0d34c77fe23bc08/files/a88a0623d1e5483d988c2332f46fc1a6.pdf#page=1","https://www.nhc.gov.cn/bgt/2014dsq/201409/5947b3ce440141e483c5312a58b2fd24/files/1745204461046_79960.pdf#page=46","https://xzfg.moj.gov.cn/front/law/detail?LawID=209","https://ypjg.ln.gov.cn/ypjg/zwgk/flfg/zcjd/15164D06F4734A26A5004BF35F712406/index.shtml","https://rst.hunan.gov.cn/rst/hnrsksw/c103116/202601/t20260115_33893972.html","https://xmsyj.moa.gov.cn/gzdt/202104/t20210429_6366950.htm","https://www.moe.gov.cn/jyb_sjzl/sjzl_zcfg/zcfg_jyxzfg/202204/t20220422_620496.html","https://wsjk.ln.gov.cn/wsjk/index/gsgg/2026112511555285849/2026112511545245710.pdf#page=7","https://yjj.sh.gov.cn/qtgzwj/20260608/89cbf084b5cb4eab8fd0fb56d8538a1d.html","https://www.mohrss.gov.cn/SYrlzyhshbzb/zcfg/SYzhengqiuyijian/202106/W020210617509883512289.pdf#page=1","https://wsjkw.cq.gov.cn/igixmj/xjgk/202405/tGovMsgBox_977671.html","https://www.mohrss.gov.cn/xxgk2020/fdzdgknr/jcgk/zqyj/202207/W020220721603447106467.pdf#page=1","https://www.fxtp.gov.cn/content/2026/1114507.html","https://rsj.nantong.gov.cn/ntsrsj/upload/a67aeee8-d496-42d4-886a-e1131814fe52.pdf#page=9","https://app.www.gov.cn/govdata/gov/202205/24/485293/article.html"];
proofLinks.push(...["https://www.nhc.gov.cn/wjw/c100221/202401/bc7bac54cd444a0f9154b0e4f53917d0/files/%E8%81%8C%E4%B8%9A%E5%8D%AB%E7%94%9F%E6%8A%80%E6%9C%AF%E6%9C%8D%E5%8A%A1%E6%9C%BA%E6%9E%84%E7%AE%A1%E7%90%86%E5%8A%9E%E6%B3%95%EF%BC%882023%E5%B9%B411%E6%9C%883%E6%97%A5%E4%BF%AE%E6%94%B9%EF%BC%89.pdf#page=11","https://www.samr.gov.cn/zw/zfxxgk/fdzdgknr/fgs/art/2025/art_6892dba109e54ea894aec4340e8f7427.html","https://gdkfq.ezhou.gov.cn/gk/xxgkml/zcfg_1828/gjzcfg/202011/t20201113_368318.html","https://www.stats.gov.cn/fw/tjzyjszgks/ksxx/zcfg/202504/t20250411_1959278.html","https://chinajob.mohrss.gov.cn/c/2023-07-20/382768.shtml"]);
const proofNames=['医师执业注册管理办法','医师资格考试报名资格规定','护士条例','执业药师职业资格制度规定','社会工作者考试说明','执业兽医备案通知','教师资格条例','卫生专业技术资格考试目录','药物临床试验质量管理规范','公共营养师技能标准','医师执业范围答复','职业技能等级认定资料','中华人民共和国医师法','招聘条件示例','职业资格分类说明','职业卫生技术服务机构管理办法','食品安全主体责任规定','精神卫生法','统计专业技术资格规定','精算师职业资格规定'];
const rules={
医:['执业准入','以公共卫生医师身份执业须取得相应医师资格并注册，领取医师执业证书。五年制预防医学、妇幼保健医学是常见学历路径。还要核对实践经历、考试类别和单位要求的取证期限。不能仅凭 MPH 判断能否考医师。',12,1,0],
临:['执业准入','诊疗岗需对应类别医师资格及执业注册，并按注册范围工作。另核对规培、职称及专业要求。公共卫生医师资格或营养技能证不能替代临床执业条件。',12,1],
护:['执业准入','核对护理或助产教育、临床实习及护士执业资格考试要求，执业前须注册并取得护士执业证书。读社区护理相关研究方向不能直接取得护士执业资格。',2],
师:['执业准入','核对报考专业、学历和药学岗位工作年限，取得执业药师职业资格并注册后执业。医院药学职称另查。',3],
诊:['执业准入','从事动物诊疗等经营活动需取得相应执业兽医资格并按规定备案。核对当年考试专业目录。',5],
教:['任教资格','高校承担教育教学工作要核对高等学校教师资格认定要求。先看学校是否允许入职后办理，以及对博士学位、论文和教学经历的要求。科研专岗另查。',6],
研:['项目培训','参与药物临床试验时按职责核对现行 GCP、机构和项目培训记录要求。培训证明不能代替医师或护士执业资格。统计编程类可另备可复核的代码样例。',8],
普:['按招聘要求','先看岗位表中的专业代码、学历、实习与作品要求。没有列明证书时，先准备一份与下方研究方向相关的作品，再向单位确认是否需要持证。',14],
数:['可选职称','可按工作需要了解统计专业技术资格考试。先核对岗位是否要求职称，以及是否考查 R、SQL 或统计建模。',18],
项:['按职责核对','项目协调、数据汇总与医疗执业的条件不同。查岗位类别和卫生专业技术资格要求。承担医师或护士职责时须另核对相应执业资格。',12,2,7],
公:['招录条件','查当年职位表的专业代码、学历层次、资格取得时间和其他限制。行政执法、医师执业等具体职责另核对单位要求，不能用培训证代替招录条件。',14],
检:['专业技术资格','按岗位查卫生专业技术资格考试目录和当地报考条件。临床医学检验技术、微生物检验技术、理化检验技术须分别核对，注意本科专业、工作年限和聘任等级。',7],
职:['专业能力要求','职业卫生技术服务岗核对专业、技术能力考核与机构授权。企业 EHS 另看具体安全管理职责和行业要求，不能把机构资质当作个人证书。',15],
食:['岗位考核','如兼任食品安全员或食品安全总监，核对相应培训和考核要求。质量体系内审培训是否需要看用人单位。',16],
营:['技能评价','可了解公共营养师职业技能等级认定，核对评价机构和申报条件。涉及临床诊疗要另查执业资格。',9,12],
健:['技能评价','可按岗位了解健康管理师职业技能等级认定，先查评价机构备案与单位认可情况。涉及诊疗需另查执业资格。',11,14],
心:['服务边界','项目评价岗看调查与心理测量能力。心理咨询培训证明不能授权从事精神障碍诊断、治疗。',17],
码:['岗位培训','查招聘单位对病案信息技术职称、疾病分类编码培训与实操考核的要求，先确认认可的培训与证书名称。',7],
药:['按职责核对','看药学或医学学历、法规和英文文献能力。若涉及药物试验，另核对项目培训。不要将药店的执业药师注册要求套用到所有药企岗位。',3,8],
保:['岗位要求','核对当地经办机构或保险公司的招聘要求。失能评估、审核与经办岗位分开看，注意评估人员专业背景、工作年限与岗前培训。',14],
算:['职业资格路径','可了解准精算师、正精算师考试及相关条件。初级分析岗位核对公司要求的已通过科目和实习经历。',19],
兽:['按职责核对','研究与监测岗位先看研究方法与专业背景。涉及动物诊疗等经营活动时，另查执业兽医资格及备案。',5],
社:['职业水平评价','可查助理社会工作师、社会工作师等考试。按学历、专业、社会工作年限核对报考条件，并看招聘公告是否要求持证。',4],
航:['岗位分流','这里指员工健康管理。若职位是航空医师、体检鉴定或临床诊疗，需另查民航主管部门和招聘单位的专门资质及医师执业要求。',12]};
proofLinks.push(...["https://www.ndcpa.gov.cn/jbkzzx/c100012/common/content/content_1716315712592932864.html","https://www.nhc.gov.cn/wjw/c100221/202201/793c3dae63ca49b08dda27b03f9e8fd6/files/%E5%8C%BB%E9%99%A2%E6%84%9F%E6%9F%93%E7%AE%A1%E7%90%86%E5%8A%9E%E6%B3%95.pdf#page=1","https://app.www.gov.cn/govdata/gov/202409/21/519727/article.html","https://www.gl.gov.cn/xjwz/zwgkml/rsxx/zkzp/zlks_wjj/202110/t20211025_4213974.htm","https://www.nhsa.gov.cn/art/2026/5/15/art_53_20514.html","https://mpa.shaanxi.gov.cn/zfxxgk/fdzdgknr/zcfg/jsypf/202611/t20261111_3723899.html","https://gxt.hunan.gov.cn/gxt/rkb/jsjbkxz/202309/t20230905_34048250.html","https://www.moj.gov.cn/pub/sfbgw/zwxxgk/fdzdgknr/fdzdgknrtzwj/202606/t20260605_536058.html","https://www.moj.gov.cn/pub/sfbgw/zwxxgk/fdzdgknr/fdzdgknrjdhy/202606/t20260605_536067.html","https://xzfy.moj.gov.cn/c/2021-01-06/487877.shtml"]);
proofNames.push('医疗机构传染病防控责任清单','医院感染管理办法','推进临床营养工作通知','儿保岗位历史招聘示例','医药代表管理办法（2026）','药监部门政策解读','计算机软考报考须知','司法部法考公告（2026）','法考政策问答（2026）','中华人民共和国律师法');
const hospCat='医院公卫医师',switchCat='转行与跨行业';
const hReq='以公共卫生医师身份执业须取得相应医师资格并注册。先核对公告是否接收公共卫生类别，以及专业、规培和取证期限。';
Object.assign(rules,{
院公:['公共卫生医师准入',hReq+'公卫科也有统计、行政等岗位，注意招聘岗位性质。',12,1,20],
院感:['公共卫生医师准入',hReq+'感控专职人员也有护理、检验等背景，院感培训不能替代医师资格。',12,1,21],
院营:['限接收公卫类别的医师岗',hReq+'临床营养科还可能招聘临床类别医师或营养技师。营养专业学位、公共营养师证均不能代替医师资格，诊疗和处方权限须另核实。',12,1,22],
院儿:['限接收公卫类别的医师岗',hReq+'注意区分儿童保健群体工作与儿科临床诊疗。招聘接受预防医学学历，仍须确认执业类别与岗位授权。',12,1,23],
代表:['资质与备案','按现行医药代表管理办法，新备案人员应具有医学、药学或相关专业大专及以上学历，掌握相关药物临床理论知识。核实专业认定、持有人聘用或授权、培训及备案情况。学术推广岗与药品销售岗位分开了解。',24,25],
编程:['项目能力与可选考试','先看目标公司的专业、学历和技术面试要求。计算机技术与软件专业技术资格（水平）考试可按岗位需要选考。准备能运行的作品，说明自己负责的部分、测试方法和改进过程。',26],
律师:['律师执业准入','先核对法考资格。2018 年 4 月 28 日前已取得相应学籍、考籍或学历的本科毕业生，查过渡规定。适用新办法的全日制普通高校非法学类本科及以上学历者，可核对取得法律硕士、法学硕士及以上学位的路径，或取得相应学位并从事规定的法律工作满三年的路径。一般医院或疾控工作经历不能直接算作法律工作。另查放宽政策。通常还须通过法考取得法律职业资格、在律所实习满一年、考核合格并依法申请取得律师执业证。',27,28,29],
合规:['企业岗位要求','查招聘方是否要求法律职业资格或合规经验。企业合规岗位不能据此以律师身份执业。考虑律师路径时，须另核对法考条件及执业许可。',27,29]});
const extraPath=new Map();
function addRole(name,rule,task,ids,ug,grad,pro,focus,skills,exercise,words){
 const cat=rule.startsWith('院')?hospCat:switchCat;
 extraPath.set(careers.length,{focus,skills,exercise,words,cat});
 careers.push([name,ug,ids,rule,task,cat,grad,pro])
}
const phUg='预防医学、妇幼保健医学等符合公卫医师报考条件的专业';
function hospital(name,rule,task,ids,focus,skills,exercise,words){
 addRole('医院'+name+'公卫医师',rule,task,ids,phUg,'公共卫生与预防医学','公共卫生',focus,skills,exercise,'医院公卫医师 公共卫生医师 公共卫生执业医师 '+words)
}
hospital('公卫科','院公','审核传染病报告、跟踪漏报与迟报，协调临床科室和疾控机构',[107,44,57],'流行病与卫生统计学、医院公共卫生、医防协同','病例报告质量评价、跨科室沟通、监测数据分析','用模拟记录计算各科室报告及时率，写一份改进建议。','公共卫生科 预防保健科 防保科 疾病预防控制科');
hospital('院感科','院感','分析医院感染监测指标，向临床科室反馈改进建议并评价实施效果',[46,108,37],'医院感染流行病学、感染预防与控制、医疗质量','指标定义、趋势分析、质量改进与培训','用模拟住院日数据比较科室感染发生密度，说明直接排名可能出现的偏差。','感控科 医院感染管理科 院感防控 感染管理办公室');
hospital('临床营养科','院营','在岗位授权范围内参与营养风险筛查、膳食调查、营养宣教及随访评价',[13,118,11],'营养与食品卫生学、临床营养研究、老年营养','膳食评估、营养筛查项目管理、结局分析','用模拟随访资料评估老年住院患者的营养筛查覆盖率和出院后随访率。','营养科公卫医师 临床营养 营养与食品卫生学');
hospital('儿保科','院儿','参与儿童生长发育监测、家庭养育指导、保健项目与转介随访评价',[17,55,56],'儿少卫生与妇幼保健学、儿童早期发展、妇幼卫生服务','生长发育数据分析、家长沟通、儿童保健服务评价','用模拟数据比较不同月龄儿童的保健随访完成率，寻找服务缺口。','儿童保健科 儿童保健科公卫医师 儿童保健 儿保门诊 妇幼保健院');
addRole('医药代表（药品学术推广）','代表','向医务人员说明药品信息、交流研究证据并反馈用药相关信息',[34,75,99],'医学、药学及符合条件的相关专业','药学、公共卫生与预防医学','药学、公共卫生','药品信息沟通、循证医学、药物安全性','阅读临床文献、准确讲解获益与风险、推广合规','选择一份公开药品说明书和对应研究，制作三分钟合规讲解并标出证据局限。','医药销售 药代 药品推广 医药公司 药企 MR');
function coding(name,task,ids,focus,skills,exercise,words){
 addRole(name+'（转码）','编程',task,ids,'计算机、软件工程、统计学等；公卫背景可按招聘要求跨专业准备','计算机科学与技术、软件工程、统计学','电子信息、应用统计',focus,skills,exercise,'转码 程序员 IT 软件开发 '+words)
}
coding('前端开发工程师','开发可视化页面、表单和交互组件，检查不同设备的可用性',[52,103],'人机交互、信息可视化、前端工程','HTML、CSS、JavaScript、TypeScript、React 或 Vue、可访问性测试','做一个可按地区和年份筛选的健康指标看板，附移动端截图和测试说明。','前端 网页开发 web');
coding('后端开发工程师','设计数据接口、数据库和业务逻辑，维护服务运行质量',[51,113],'软件工程、数据库系统、分布式服务','Java 或 Python、SQL、接口设计、自动化测试、版本控制','用模拟数据做一个随访预约服务，演示重复预约处理和测试用例。','后端 Java Python 服务端');
coding('互联网与商业数据分析师','用业务数据定位用户流失，分析产品改动效果',[2,5,111],'应用统计、产品分析、实验设计','SQL、Python、指标设计、A/B 测试、数据可视化','用模拟健康应用数据计算次日留存，写一页分析报告并说明混杂因素。','转行 互联网 数据分析 商业分析 BI SQL');
coding('数据工程师','将不同来源的数据整理为可重复更新的数据表并监测质量',[110,51,113],'数据仓库、数据治理、数据工程','SQL、Python、数据建模、ETL、任务调度','把公开统计年鉴整理成可自动更新的数据集，加入字段检查和异常报告。','大数据 数据开发 数仓 ETL');
addRole('律师（医疗纠纷与卫生法方向）','律师','梳理案件材料、检索法律依据，在取得执业许可后依法提供法律服务',[77,133],'法学或符合当年法考条件的非法学背景','法学','法律（非法学等，按本科专业核对）','医事法、侵权责任、卫生行政法、个人信息保护','法律检索、证据分析、法律文书与沟通','用公开匿名案例制作事实时间线，区分医学事实、证据与法律争点。','医疗律师 法考 法律职业资格 律所 医疗损害 医疗纠纷');
addRole('医药企业法务与合规专员','合规','审阅业务流程和合同，识别医药推广、研究合作中的合规问题',[77,138,133],'法学、药学、公共卫生等，按岗位核对','法学、公共管理学','法律、公共管理','医药合规、卫生法、研究伦理','法规检索、合同阅读、风险沟通','根据公开规范为一场模拟医药学术会议制作合规检查表。','企业法务 医疗合规 药企法务');

proofLinks.push(...["https://www.cnsoc.org/acadconfg/7017212050.html","https://www.jxyyxh.cn/article/13_1351_0_2329676.html","https://osta.mohrss.gov.cn/","https://shanghai.chinatax.gov.cn/tax/xxgk/rsxx/202610/t481763.html","https://www.yantai.gov.cn/art/2025/11/5/art_51398_3295116.html","https://www.ndcpa.gov.cn/jbkzzx/c100003/common/list.html","https://www.chinacdc.cn/tzgg/202603/t20260306_315301.html","https://wjw.gz.gov.cn/attachment/7/7972/7972473/10685408.pdf#page=3","https://www.hnredcross.gov.cn/news/202607/17244470.html","https://dghb.dg.gov.cn/ztpd/gkzp/nprygs/content/post_4550834.html"]);
proofNames.push('中国营养学会评价制度','2026 年度报名通知（省营养学会转发）','技能人才评价工作网','2027 年度国考公告','地方报考指南示例','国家疾控局机构职责','中国疾控中心招聘示例','地方疾控中心单位性质示例','中华人民共和国慈善法','卫健局机关录用公示示例');
const cdc='疾控中心·事业单位',off='公务员·卫生相关',general='公务员·综合及其他',ngo='非政府组织与公益',nut='营养与健康管理',phys='公卫医师',clin='基层与妇幼公卫医师';
const examNote='仅指列入当年国考或省考职位表的机关公务员职位。按职位代码核对专业目录、学历学位、应届身份、经历及备注，不能凭工作内容判断报考资格。';
Object.assign(rules,{
局:['机关招录',examNote+'疾控局是这里的招录机关方向，疾控中心是事业单位，招聘渠道不同。',33,35,36],
政:['机关招录',examNote+'下属事业单位招聘、参公职位和编外岗位分别核查。',33,34,39],
关:['机关招录',examNote+'查直属海关及隶属海关职位，另核对工作地点、轮班与体检要求。所属技术中心招聘另查。',33],
综:['机关招录','仅在职位表明确专业不限，或你的专业被列入时考虑。工作与公卫无关不代表不限专业。仍要看学历学位、户籍或生源、应届身份、服务年限、政治面貌及其他要求。',33,34],
限:['机关招录','此类综合管理或专业职位可能限定其他专业。逐项核对招考简章，不要把会做这项工作等同于符合报考专业。读研前确认招录机关按哪个学历层次审查。',33,34],
社组:['机构招聘','查看公益机构的项目经历、语言及出差要求，核对项目期限和合同主体。社工类岗位另看是否要求社会工作者职业资格。涉及医疗执业仍须核对相应资格。',38,4],
公益:['机构招聘','核对项目管理、财务或传播经验和机构资质。公开募捐资格属于慈善组织，不能用个人培训证替代。',38],
注营:['学会水平评价','注册营养师（RD）是中国营养学会的水平评价路径。对照当年简章查学历、专业、课程、实践或工作经历、考试与备案注册要求。与公共营养师技能等级、医师执业注册分开核对。',30,31],
注技:['学会水平评价','注册营养技师（DTR）有独立的申报条件。核对相应学历、课程、实践或工作经历和备案注册要求。医院营养技师岗位另看卫生专业技术资格及招聘条件。',30,31],
健服:['按岗位核对','先核对服务内容、专业和实践经验。可按单位需要了解公共营养师或健康管理师技能等级评价，核验评价机构备案。涉及诊疗的岗位另查执业准入。',32,12],
事:['事业单位招聘','按疾控中心招聘公告和岗位表核对专业代码、学历、岗位等级及资格取得时间。确认是否纳入编制及聘用形式。涉及医师执业或检验技术的，另核对对应资格。',36,37,7]});
rules.营=['职业技能等级','核对公共营养师相应技能等级的申报条件、评价机构备案及证书查询渠道。注册营养师另走学会评价路径。技能证书不授予医疗诊疗权限。',9,32,30];
rules.健=['职业技能等级','按岗位要求查看健康管理师职业技能等级认定，核查评价机构备案及证书。健康管理师不等同于公共卫生医师，不能凭此证开展医疗诊疗。',32,11,12];
function moveRole(i,cat,name,rule){
 const row=careers[i];row[5]=cat;if(name)row[0]=name;if(rule)row[3]=rule;
}
moveRole(0,cdc);moveRole(1,clin,'基层公共卫生医师（社区卫生服务中心／乡镇卫生院）');
for(let i of [2,3,4,5,8,10,11])moveRole(i,cdc,(i===8?'疾控中心卫生应急技术岗':careers[i][0]),[10,11].includes(i)?'检':i===2?'数':'事');
moveRole(6,off,'卫生监督行政执法岗（机关职位）','政');
moveRole(7,off,'海关·口岸卫生检疫岗','关');
moveRole(9,off,'卫健委／卫健局·卫生政策研究岗','政');
for(let i of [19,20,49,50])moveRole(i,nut);
function put(cat,name,rule,ids,task,ug,grad,pro,focus,skills,exercise,words=''){
 extraPath.set(careers.length,{cat,focus,skills,exercise,words});
 careers.push([name,ug,ids,rule,task,cat,grad,pro])
}
const ph='公共卫生与预防医学',pm='公共管理学',mph='公共卫生',mpa='公共管理';
function doc(cat,name,ids,task,focus,skills,exercise){
 put(cat,name,'医',ids,task,phUg,ph,mph,focus,skills,exercise,'公卫医师 公共卫生医师')
}
doc(cdc,'疾控中心·职业卫生公卫医师',[7,8,114],'参与职业人群监测和工作场所健康风险评价','劳动卫生与环境卫生学','职业史整理、暴露评价','用模拟问卷比较不同班次的疲劳报告率。');
doc(cdc,'疾控中心·学校卫生公卫医师',[18,55,120],'分析学生健康监测结果并向学校反馈','儿少卫生与妇幼保健学','抽样、学校干预评价','制作一份分年级的视力监测简报。');
doc(cdc,'疾控中心·环境卫生公卫医师',[6,10,116],'评估饮水、空气与人群健康的关系','环境卫生学、环境流行病学','空间分析、环境监测','用公开空气质量数据绘制地区差异图。');
doc(clin,'妇幼保健院·群体保健公卫医师',[56,16,17],'评估辖区妇幼保健覆盖，协调基层随访','妇幼保健学、卫生服务研究','指标解释、项目督导','用模拟资料比较城乡产后访视率。');
const fields=[
['食品卫生与营养学、预防医学、食品科学与工程',ph+'、食品科学与工程','食品与营养、公共卫生'],
['健康服务与管理、预防医学、护理学',ph+'、公共管理学','公共卫生、公共管理'],
['社会工作、社会学、公共事业管理','社会学、公共管理学','社会工作、公共管理'],
['预防医学、全球健康学、公共事业管理',ph+'、公共管理学','公共卫生、公共管理'],
['统计学、生物统计学、预防医学','统计学、公共卫生与预防医学','应用统计、公共卫生'],
['新闻传播学、公共事业管理、预防医学','新闻传播学、公共管理学','新闻与传播、公共管理'],
['法学、卫生监督、公共事业管理','法学、公共管理学','法律、公共管理'],
['食品质量与安全、卫生检验与检疫、预防医学','食品科学与工程、公共卫生与预防医学','食品与营养、公共卫生'],
['专业不限时可跨专业考虑，先查职位表','公共管理学','公共管理'],
['按公告核对统计学、计算机等专业','统计学、计算机科学与技术','应用统计、电子信息'],
['劳动与社会保障、医疗保险、公共事业管理','公共管理学、应用经济学','公共管理、保险'],
['财务管理、会计学、公共事业管理','工商管理学、公共管理学','会计、公共管理']
];
function loadPaths(cat,rows){
 for(const l of rows.trim().split('\n')){
 let [name,rule,f,ids,task,skills,exercise]=l.split('|');
 const nums=ids==='-'?[]:ids.split(',').map(Number);
 const focus=nums.length?nums.map(i=>DIRECTIONS[i].name).join('、'):name.split('·').pop();
 const words=cat===ngo?'NGO NPO 非政府组织 公益 基金会 社会组织':cat===off?'国考 省考 考公 机关 公务员 卫生系统':cat===general?'国考 省考 考公 公务员 跨专业 '+(rule==='综'?'专业不限 不限专业':'限专业'):'';
 put(cat,name,rule,nums,task,...fields[f],focus,skills,exercise,words)
 }
}
loadPaths(nut,`
注册营养师（RD）|注营|0|11,12,13|评估膳食需求，开展营养咨询、教育和服务评价|膳食调查、证据解读、沟通|用模拟膳食调查表练习评估食物多样性。
注册营养技师（DTR）|注技|0|12,54|协助收集膳食资料，支持配餐与营养服务|食物成分分析、配餐、记录质控|核对一周菜单中的食物类别与份量记录。
医院营养技师|检|0|13,118|按医院岗位分工参与膳食管理、营养资料整理与随访|营养记录、膳食管理、科室协作|对比医院营养技师、营养医师两份招聘公告。
学校营养与配餐专员|健服|0|12,55,119|评估学生供餐质量并设计食育活动|菜单评价、成本核算|比较两套校园午餐的食物多样性和预算。
运动营养服务专员|健服|0|72,11|记录运动人群的膳食与训练负荷|运动生理、饮食记录分析|设计一份训练日膳食记录表。
母婴营养教育专员|健服|0|16,17,12|组织孕产期和婴幼儿喂养教育|沟通、课程设计、效果评价|拟一份家长喂养知识需求问卷。
养老机构营养专员|健服|0|118,69|评估长者进餐困难和膳食服务体验|进餐观察、照护协同|拟定一份养老机构餐食满意度调查。
团餐与机构膳食管理岗|食|7|54,119|管理食堂供餐流程与食品安全记录|过程审核、采购管理|绘制食材采购到供餐的追溯流程。
营养食品产品研发岗|普|0|15,14|评估产品配方与目标消费人群需求|食品科学、感官评价|对比同类产品的营养成分表。
体检中心健康管理专员|健服|1|135,85|协调体检后复查提醒和健康教育|随访管理、服务评价|计算不同提醒方式的随访完成率。
企业员工健康管理专员|健服|1|86,114|规划员工健康项目并评估覆盖率|职业健康、匿名调查|拟一份轮班员工健康需求清单。
慢病健康管理专员|健服|1|48,32|协调社区慢病随访和自我管理支持|行为改变、项目跟踪|分析模拟随访中的失访原因。
保险公司健康管理专员|健服|1|105,85|设计保险客户健康服务并评价使用体验|服务运营、保险基础|比较两类健康权益的使用率。
互联网健康管理运营岗|健服|1|52,135|设计线上健康计划和用户服务流程|用户研究、留存分析|画出健康应用从注册到复访的流程。
`);
loadPaths(ngo,`
公益基金会·健康项目官员|社组|3|38,32|推进健康项目立项、执行和结项|项目设计、预算、协调|编制一页项目逻辑框架。
公益项目监测与评估官员（M&E）|社组|4|38,33|评估公益干预的覆盖、成效与公平性|指标设计、定量与质性分析|为助老项目设置过程和结局指标。
国际 NGO·全球健康项目协调员|社组|3|39,66|协调跨地区卫生项目与合作伙伴|英文报告、跨文化沟通|拟一份双语季度进度报告。
人道救援与灾后卫生项目专员|社组|3|129,27|整理受灾社区需求并协调援助资源|需求评估、物流协调|用模拟资料制作救助需求地图。
清洁饮水与环境卫生项目专员（WASH）|社组|3|10,129|评估饮水与卫生设施覆盖|现场调查、项目评价|制作学校洗手设施可及性清单。
儿童发展与保护项目专员|社组|2|17,97|组织家庭支持和儿童发展服务|儿童保护、项目沟通|规划一次家长参与式活动。
营养改善公益项目专员|社组|0|12,15|评估欠发达地区学生营养项目|膳食调查、项目预算|设计供餐项目覆盖率报表。
艾滋病防治社会组织项目专员|社组|3|34,30|协调健康教育、反歧视和转介服务|隐私保护、同伴教育|审核一页去污名化健康材料。
患者组织服务专员|社组|2|83,64|收集患者需求并协调互助资源|访谈、资源链接|设计一张患者服务资源地图。
老年友好社区项目官员|社组|2|91,123|组织老年居民参与社区改善|参与式研究、活动组织|规划一次无障碍社区走访。
残障融合与社区康复专员|社组|2|93,103|推进公共服务无障碍与社会参与|无障碍调研、跨部门协作|评估社区设施的通行障碍。
公益筹款与捐赠人关系专员|公益|5|34,58|维护捐赠人关系并配合项目披露|传播、合规、财务沟通|制作一份模拟项目资金使用报告。
志愿者管理专员|社组|2|84,123|组织志愿者培训、排班与督导|团队协调、服务评估|编排社区陪诊志愿服务方案。
公益研究与政策倡导专员|社组|3|30,36|撰写健康公平政策简报|文献综述、政策沟通|为流动人口健康项目撰写政策摘要。
基金会资助管理专员|公益|11|38,64|审核资助申请与项目预算使用|尽职调查、财务核查|比较两份模拟项目申请书。
`);
loadPaths(off,`
卫健委／卫健局·基层卫生管理|政|3|32,37|协调基层卫生服务和家庭医生项目|公文写作、服务评价|比较两区基层卫生服务覆盖率。
卫健委／卫健局·医政管理|政|3|37,62|分析医疗资源布局与质量指标|政策解读、数据汇报|撰写一份医疗服务质量简报。
卫健委／卫健局·妇幼健康管理|政|3|56,16|统筹妇幼健康项目与服务考核|妇幼统计、政策分析|拟定妇幼服务评价指标。
卫健委／卫健局·老龄健康管理|政|10|92,69|协调医养结合和老年健康服务|政策评估、跨部门协作|比较两个地区医养结合实施方案。
疾控局机关·传染病防控政策|局|3|0,107|研究防控政策并协调监测工作|流行病学、政策分析|依据公开年报撰写监测工作摘要。
疾控局机关·监测预警与应急统筹|局|4|107,57|协调预警体系建设与应急预案评估|指标设计、应急协调|比较两个地区公开预案的职责分工。
疾控局机关·公共卫生监督管理|局|6|78,77|统筹公共卫生监督任务并评估落实情况|卫生法规、公文写作|梳理一项卫生监督法规的责任主体。
海关·进出口食品安全监管|关|7|14,119|分析食品风险信息并审核相关材料|食品法规、风险分析|比较两份进口食品标准。
海关·动植物检疫监管|关|7|81,65|评估动植物产品检疫合规资料|检疫法规、风险评估|按公开标准整理一份合规核查表。
市场监管局·食品安全监管|政|7|54,119|监督食品生产经营与召回管理|行政执法、食品标准|分析公开食品抽检通报。
药监局·药品监管|政|6|138,99|跟踪药品监管政策和风险通报|法规检索、证据评价|整理一项药品监管政策的更新点。
医保局·待遇保障与医药价格|政|10|63,127|分析医保待遇和医药价格政策|卫生经济、政策模拟|比较不同门诊保障方案。
医保局·基金监管|政|10|128,106|汇总基金运行指标和审核情况|统计分析、政策核查|用模拟结算数据整理审核清单。
民政局·养老服务管理|政|10|92,91|研究养老机构与社区服务供给|人口分析、资源配置|绘制养老服务供需表。
应急管理局·综合应急协调|政|3|27,57|协调综合应急准备和演练评价|预案管理、跨部门协作|编制一次公共服务演练评估表。
生态环境局·环境治理与风险管理|政|3|116,6|整理环境质量资料并评估政策效果|环境统计、政策分析|绘制辖区空气质量年际变化图。
`);
loadPaths(general,`
乡镇机关·综合管理|综|8|-|办理基层事务、协调村镇项目|群众沟通、公文写作|根据模拟群众诉求拟定处理流程。
街道机关·基层治理|综|8|-|协调社区治理和公共服务事务|议事协调、材料整理|拟一份居民议事会议程。
区县机关·办公室综合文秘|综|8|-|起草文稿并督办会议事项|公文、会议组织|把长篇材料压缩成一页会议纪要。
政务服务部门·行政审批与窗口服务|综|8|-|整理办事流程并回应政策咨询|政策解释、流程改进|改写一份群众办事指南。
信访部门·群众工作|综|8|-|整理群众诉求并跟进办理情况|沟通、协调与归纳|将模拟诉求按职责分流。
税务机关·税收征管|限|11|-|开展税费政策服务和征管分析|财税基础、政策解读|对照职位表查找接受的专业名称。
统计部门·经济调查与统计分析|限|9|-|跟踪社会经济指标与调查数据质量|统计学、数据核查|根据公开年鉴制作经济简报。
审计机关·数据审计|限|11|-|整理审计资料并核查支出记录|会计、数据分析|用模拟账目做收支核对。
司法行政机关·法治宣传|限|6|-|组织普法项目并评估宣传效果|法律检索、文字表达|将一条法规整理成群众问答。
机关信息中心相关处室·数字政务|限|9|-|协调政务系统建设与数据质量管理|数据库、需求分析|整理一份系统需求清单。
`);
careers.find(j=>j[0].includes('动植物检疫'))[1]='动物医学、植物保护等，具体以海关职位表为准';
Object.assign(careers.find(j=>j[0].includes('动植物检疫')),{6:'兽医学、植物保护',7:'兽医、农业'});
for(const [word,ug,grad,pro] of [['药监局','药学、法学等','药学、法学','药学、法律'],['生态环境局','环境科学、环境工程等','环境科学与工程','资源与环境'],['统计部门','统计学、经济学等','统计学、应用经济学','应用统计'],['应急管理局','应急管理、安全工程等','公共管理学、安全科学与工程','公共管理']]){
 const row=careers.find(j=>j[0].startsWith(word));row[1]=ug;row[6]=grad;row[7]=pro
}
proofLinks.push('https://www.moe.gov.cn/jyb_sjzl/sjzl_zcfg/zcfg_jyfl/202204/t20220421_620064.html','https://www.moe.gov.cn/jyb_xxgk/xxgk/zhengce/guizhang/202112/t20211206_585050.html','https://jy.sg.gov.cn/gkmlpt/content/2/2885/post_2885717.html');
proofNames.push('职业教育法','普通高等学校辅导员队伍建设规定','中职教师资格认定地方公告示例');
const edu='学校与教育', schools=['公办本科','民办本科','公办高职专科','民办高职专科','公办中职中专','民办中职中专'];
const schoolMap=new Map();
Object.assign(rules,{
中教:['中职教师资格','查中等职业学校教师资格（专业课）。一般要求本科毕业及以上学历，核对任教学科、专业、普通话和属地认定条件。中专属于中职，不按高校教师资格办理。',6,40,42],
实训:['中职实习指导教师资格','中职实习指导教师资格与中职专业课教师资格分列。一般要求中职毕业及以上学历，另核对初级及以上专业技术职务或中级以上工人技术等级等要求，实际招聘可有更高条件。',6,42],
辅导:['高校学生工作','查辅导员岗位的学历、学生工作经历与值班要求，逐项核对学校公告。按学校规定核对教师资格办理安排。',41,6],
校管:['学校招聘','先区分专任教师、实验技术、科研和行政管理岗位。核对专业匹配、实践经验与岗位考核。涉及授课时另核对教师资格。',6,40]});
moveRole(62,edu,'公办本科·公共卫生专任教师');
schoolMap.set(62,[schools[0]]);
for(const [idx,role,rule,ids,f,task,skills,exercise] of [
[1,'公共卫生专任教师','教',[2,44,123],3,'讲授流行病学和预防医学课程，指导毕业设计并参与专业建设','试讲、课程设计、科研与学生指导','备一节队列研究课，附课堂练习与评分标准。'],
[2,'预防医学与健康管理专业教师','教',[85,32,98],1,'承担专业课程、实习指导和校院合作项目','实践教学、课程开发、行业合作','将社区随访流程改成一节实训课。'],
[3,'健康管理与营养专业教师','教',[12,85,98],0,'组织实训教学、技能展示与企业实践','任务教学、企业实践、学生评价','制定一份健康管理实训评分表。'],
[4,'卫生学校专业课教师','中教',[32,12,98],3,'讲授卫生保健与健康教育基础，组织课堂实践','中职教学设计、学生管理','试讲一节中职学生听得懂的健康教育课。'],
[5,'卫生学校专业课教师','中教',[12,85,98],1,'开展健康服务与膳食课程教学，指导学生职业实践','案例教学、技能训练','设计一次校园食育项目。'],
[45,'中职实习指导教师','实训',[85,98],1,'带领学生练习健康服务技能，记录实习表现','技能示范、实操考核','制作一张实习操作评价单。'],
[23,'高职实训基地指导教师','教',[43,98],7,'指导卫生检验或食品检测实践，协调实训基地','实训安全、质量管理、教学评价','编写一份模拟检验报告质控练习。'],
[123,'高校专职辅导员','辅导',[95,98],2,'组织学生发展、就业指导和日常管理','谈心沟通、活动设计、危机转介','设计一场新生专业认知活动。'],
[123,'高校实验技术岗','校管',[41,43],7,'管理教学设备、实验教学准备与质量记录','设备管理、实验安全、数据质控','整理一份教学设备维护计划。'],
[1e3,'学校教务与教学质量管理','校管',[98,59],2,'组织排课、实习协调与教学反馈','教学管理、问卷分析','制作匿名课程反馈报告。']
]){
 const levels=idx===1000?schools.slice():idx===123?schools.slice(0,4):idx===45?schools.slice(4):idx===23?schools.slice(2,4):[schools[idx]];
 const name=(idx<6?schools[idx]+'·':'')+role;
 schoolMap.set(careers.length,levels);
 put(edu,name,rule,ids,task,...fields[f],role,skills,exercise,'高校 教师 学校 '+levels.join(' '));
}
for(const [id,values] of [[62,[ph+'、统计学',mph+'、应用统计']],[careers.length-1,['教育学、公共管理学','教育、公共管理']],[careers.length-3,['教育学、马克思主义理论、心理学','教育、应用心理']]]){
 careers[id][6]=values[0];careers[id][7]=values[1]
}
proofLinks.push(...["https://xibu.youth.cn/wxqk/qwd/202603/t20260319_16564507.htm","https://xibu.youth.cn/","https://rlsbj.cq.gov.cn/zwxx_182/tzgg/202604/t20260413_15606310.html","https://chrm.mohrss.gov.cn/announcement/2026%E5%B9%B4%E9%80%89%E6%8B%94%E6%8B%9B%E5%8B%9F%E6%99%AE%E9%80%9A%E9%AB%98%E6%A0%A1%E6%AF%95%E4%B8%9A%E7%94%9F%E5%88%B0%E5%9F%BA%E5%B1%82-%E4%BB%8E%E4%BA%8B%E4%B8%89%E6%94%AF%E4%B8%80/","https://tw.ysu.edu.cn/info/1071/11277.htm","https://www.moe.gov.cn/jyb_xwfb/gzdt_gzdt/s5987/202605/t20260521_1437208.html","https://www.jxdy.gov.cn/dyxxxgk/c131877/202510/fca03d9fcd414282a22fcfd1f1b75940/files/2ad96e38a4e5464eb4cad5a97eb99871.pdf#page=2","https://www.gfbzb.gov.cn/yzbm/","https://www.gfbzb.gov.cn/sgzz/","https://81rc.81.cn/sy/gzsd/16484162.html","https://81rc.81.cn/sy/gzdt_210283/16419336_2.html","https://www.mod.gov.cn/gfbw/fgwx/15943603.html","https://81rc.81.cn/"]);
proofNames.push('西部计划官方政策问答（2026）','西部计划官网','重庆三支一扶招募简章示例','三支一扶地方实施方案示例','研支团校内选拔示例','教育部特岗计划通知（2026）','驻村选派地方办法示例','全国征兵网·义务兵','全国征兵网·直招军士','直接选拔招录军官公告示例','军队文职公开招考公告示例','兵役法','军队人才网');
const svcMap=new Map(),baseSvc='基层服务与驻村',defSvc='参军与军队文职';
const svcCats=['西部计划','三支一扶','支教与特岗','驻村选派','参军入伍','军队文职'];
const westReq='面向普通高校应届毕业生或在读研究生。核对到岗学历材料、体检及当地岗位条件，联系学校团委项目办。';
const ruralReq='先查服务地区省级人社部门的招募简章和岗位表，逐项核对毕业年份、学历、专业、资格及户籍等条件。';
const assignReq='一般从机关、企事业单位等符合条件的人员中组织选派。应届生可先了解三支一扶和西部计划的乡村服务岗位。';
Object.assign(rules,{
西部:['志愿服务招募',westReq,43,44],
西健:['志愿服务招募',westReq+'公共卫生服务和临床诊疗的资格要求不同，涉及医师、护士执业须另核实相应注册。',43,44,12,2],
西教:['志愿服务招募',westReq+'另查学校或服务地的学科、试讲及教师资格要求。研支团属于乡村教育专项，校内选拔另列。',43,44,6],
医支:['基层项目招募',ruralReq+'预防医学学生可先搜“公共卫生”“预防保健”。若只招临床医学、护理等指定专业，不应按相近专业推定可报。核对执业资格类别和取证期限。',45,46,12,2],
教支:['基层项目招募',ruralReq+'查学段、学科、教师资格证及取得时间。',45,46,6],
农支:['基层项目招募',ruralReq,45,46],
研团:['高校专项选拔','先确认本校是否组建研支团。按学校要求核对推免资格、综合排名、志愿经历、试讲或在读研究生条件。不能凭参加其他支教项目直接取得推免资格。',47,43],
特岗:['教师招聘','核对设岗县、任教学科与学历专业。2026 年通知要求办理聘用手续前取得教师资格证书，后续以当年公告为准。',48,6],
村队:['单位选派',assignReq+'核实派出单位、选派对象、驻村管理及期满安排。',49],
村书:['单位选派',assignReq+'另查党员身份、党龄、工作经历及组织推荐要求，不作为普通毕业生直接报名岗位。',49],
兵役:['义务兵征集','按征集批次、性别、学历和年龄核对应征条件，完成规定的兵役登记、报名、体检与政治考核等程序。公卫学历不保证安排卫生岗位。',50,54],
军士:['专业对口招收','按应征地当年公布的专业范围核对毕业专业、年龄、技能资格等条件。是否有公卫相关名额需单独查询。',51],
军官:['军官选拔','核对招录范围、学校及学科、毕业时间、学历学位、岗位专业、体检、政治考核与专业考评要求。是否招收公卫专业以当批岗位表为准。',52,55],
文职:['军队文职招考','军队文职属于非服兵役人员。查岗位表的专业、学历、学位、职称或职业资格及考核条件。医疗卫生岗位还要核对执业要求。',53,55,12]});
function svc(group,name,key,period,channel,task,background,skills,example,ids,words=''){
 const cat=svcCats[group];
 svcMap.set(careers.length,{period,channel,unit:group<4?baseSvc:defSvc});
 put(cat,name,key,ids,task,background,'按项目条件核对','按项目条件核对',cat,skills,example,words)
}
const west='西部计划官网报名，联系高校项目办参加选拔',rural='服务省份人社部门公告及指定报名系统',ruralTime='通常 2 年，按当地公告执行';
function westRole(name,key,task,skills,example,ids,words=''){
 svc(0,'西部计划·'+name,key,'1 至 3 年，协议一年一签',west,task,'按专项和服务地岗位查专业条件',skills,example,ids,words)
}
westRole('健康乡村', '西健','在乡镇卫生院、村卫生室等参与卫生防疫、健康教育或健康管理','居民沟通、健康素养评估','为乡村老年人设计一份易读的健康服务指南。',[32,59,85],'支医 基层卫生 预防医学');
westRole('乡村教育（支教）','西教','到乡镇及以下学校参与基础教育与课外服务','教学设计、课堂沟通','准备一节面向小学生的健康素养课。',[18,98]);
westRole('服务乡村建设','西部','协助村镇开展饮水安全、公共设施或乡村发展项目','走访、需求评估','设计村级饮水设施使用调查。',[10,123],'驻村服务 乡村振兴 支农');
westRole('基层社会治理','西部','参与村、社区或乡镇公共服务和社会治理','社区动员、资源协调','绘制社区助老服务资源图。',[84,123],'社区治理');
westRole('卫国戍边（志愿服务）','西部','参与边境地区基层教育、卫生或公共服务，属于志愿项目，不计作现役服役','跨文化沟通、基层服务','整理目标服务地的公共服务机构清单。',[66,32]);
westRole('基层青年工作','西部','在基层团组织等参与青少年服务、就业支持或志愿活动','青年需求调查、活动策划','拟定一份青年志愿服务招募方案。',[120,84]);
westRole('服务新疆','西部','按服务岗位参与新疆和兵团的基层卫生、教育或乡村建设','跨地区沟通、项目协作','比较两个服务县的岗位要求和保障安排。',[32,37],'援疆志愿服务');
westRole('服务西藏','西部','按服务岗位参与西藏基层卫生、教育或社会治理','基层调研、项目记录','查阅服务地信息，列出生活与服务保障问题。',[32,26],'援藏志愿服务');
svc(1,'三支一扶·支医','医支',ruralTime,rural,'到基层医疗卫生机构承担岗位规定的卫生服务','预防医学等能否报名须逐岗核对','卫生统计、健康宣教、随访协调','对照两份支医岗位表，标出预防医学可以报考的条件。',[32,85]);
svc(1,'三支一扶·支教','教支',ruralTime,rural,'在基层学校承担指定学科教学与学生服务','按招募学段和学科核对','试讲、班级管理','设计一个学生健康主题的课堂活动。',[18,98]);
svc(1,'三支一扶·支农','农支',ruralTime,rural,'按岗位参与乡村农业技术推广或基层公共服务','查农业、兽医、水利等岗位专业目录','技术传播、农村调研','整理服务县农业技术服务需求。',[65,10]);
svc(1,'三支一扶·帮扶乡村振兴','农支',ruralTime,rural,'协助乡镇开展入户调查、项目跟踪和民生服务','查当地岗位表的专业范围','调查设计、数据汇总','拟定农村居民卫生服务需求访谈提纲。',[30,123],'驻村服务 帮扶 扶贫');
svc(2,'研究生支教团（研支团）','研团','通常 1 个学年','本校团委、推免或研究生管理部门','作为西部计划乡村教育专项的一条校内选拔路径，到服务地学校支教','学校面向符合条件的应届本科生或在读研究生选拔','课程设计、试讲、志愿服务','查本校最近一次遴选办法和时间表。',[18,98],'支教 推免 西部计划');
svc(2,'农村义务教育特岗教师','特岗','2026 年计划服务期 3 年','省级教育部门和设岗地区招聘公告','在设岗学校受聘任教，期满安排按考核与政策执行','核对相应学段、学科和专业要求','教学设计、学科教学','查找目标县公开招聘的任教学科与教师资格条件。',[98,18],'支教 特岗计划');
svc(3,'驻村工作队员','村队','按当地选派文件','所在单位及组织部门','参与入户走访、民生资源协调和乡村发展项目','以在职身份和选派条件为主','群众沟通、项目跟踪','模拟编制一份村级公共服务需求清单。',[123,84],'乡村振兴 帮扶');
svc(3,'驻村第一书记','村书','按当地选派文件','组织部门与派出单位推荐选派','协助建强村党组织、推进乡村发展和基层治理','核对党龄、任职经历等要求','组织协调、基层治理','阅读一份驻村选派办法，核对人选条件。',[123,84],'乡村振兴 帮扶');
svc(4,'参军·义务兵','兵役','现役 2 年','全国征兵网及应征地征兵办公室','按征集程序入伍，具体岗位由部队安排','核对当年征集对象与学历要求','材料核对、时间规划','按个人学籍状态查当批应征条件。',[],'大学生征兵 入伍 当兵');
svc(4,'参军·直接招收军士','军士','依军士服役规定和协议','全国征兵网直招军士入口','按专业需求选拔入伍，承担相应专业技术工作','限当批招收专业','专业匹配、资格核对','查本省当年度直招军士专业目录。',[],'直招军士 士官 入伍');
svc(4,'参军·直接选拔招录军官','军官','按军官服役规定','军队人才网及招录单位公告','符合条件的高校毕业生按具体岗位参加选拔','核对当批院校、学科及学位要求','专业准备、材料整理','逐条对照招录岗位与本专业培养方案。',[],'直招军官 入伍');
svc(5,'军队文职·医疗卫生与科研','文职','按聘用或任用规定','军队人才网文职招考公告','按岗位从事卫生管理、科研或专业技术工作，不属于现役入伍','按岗位核对预防医学、公共卫生等专业','科研方法、卫生统计','按学历、专业、资格条件筛选文职岗位表。',[2,37],'非现役 军队医院');

const partySource=proofLinks.push('https://www.gzjjjc.gov.cn/ljgzw/djfg/content/post_215476.html')-1;
proofNames.push('驻村第一书记和工作队选派意见');
rules.村队=['单位选派','党员优先。中央选派意见提出，工作队员应优先选派中共党员。'+assignReq+'具体选派条件看当地文件。',partySource,49];
rules.村书=['单位选派','要求党员。按中央选派意见，驻村第一书记须是中共正式党员，具有 1 年以上党龄和 2 年以上工作经历。'+assignReq,partySource,49];
const partyCases=new Map(),partyUnits=new Map();
function caseRef(name,url){proofNames.push(name);return proofLinks.push(url)-1}
function markCase(id,label,scope,example,ref){
 const row=careers[id],key='case'+id, [kind,note,...links]=rules[row[3]];
 partyCases.set(key,{label,scope});
 rules[key]=[kind,example+' 仅举该次公告为例，具体看目标单位当年公告。'+note,ref,...links];
 row[3]=key
}
const needMember='要求党员',preferMember='党员优先';
const countyRef=caseRef('宣城公务员职位表 · 130037、130038','https://file.xuancheng.gov.cn/4/202401/202401038f2b4a0d6bf94c0e85f3cc4f47053f4b.pdf#page=5');
markCase(142,needMember,'部分职位','郎溪县委办公室 2023 年综合文字岗（130037）不限专业，但要求中共党员。',countyRef);
markCase(149,needMember,'部分职位','郎溪县委办公室 2023 年信息技术岗（130038）要求中共党员，且限电子信息类、计算机类。',countyRef);
markCase(157,needMember,'部分高校','蚌埠医科大学 2026 年医学门类辅导员岗要求中共党员（含预备党员），另有硕士学位和住校要求。',caseRef('蚌埠医科大学 · 专职辅导员','https://rsc.bbmu.edu.cn/info/1077/4799.htm'));
markCase(159,preferMember,'部分高校','华东师范大学 2026 年秋季本科生院教学管理岗列明中共党员优先，另要求硕士及以上和至少两年工作经历。',caseRef('华东师范大学 · 教学管理岗','https://jobs.ecnu.edu.cn/product/recruit/website/RecruitPostViewNew.jsp?FM_SYS_ID=hdsfdx_hr&postId=D4C846AF50054D50902EAAC97C660326&postTypeCode=3'));
const westRef=caseRef('贵州师范学院 · 西部计划校选','https://tuanwei.gznc.edu.cn/info/1172/7844.htm');
careers.forEach((r,i)=>{if(r[5]==='西部计划')markCase(i,preferMember,'部分高校校选','贵州师范学院 2023 年西部计划校内选拔将党员列为优先对象。这是学校推荐环节的做法，未单列本专项，不能据此判断全国招募条件。',westRef)});
markCase(172,preferMember,'部分高校校选','中央财经大学第 29 届研支团同等条件下优先考虑中共党员（含预备党员）。',caseRef('中央财经大学 · 研支团选拔','https://youth.cufe.edu.cn/info/1002/5204.htm'));
function addCase(name,category,unitName,kind,label,scope,ref,example,ids,task,ug,grad,pro,focus,skills,exercise){
 const id=careers.length;
 partyUnits.set(id,unitName);
 rules['entry'+id]=[kind,'报名前核对学历、专业目录、工作经历及聘用方式。'];
 put(category,name,'entry'+id,ids,task,ug,grad,pro,focus,skills,exercise);
 markCase(id,label,scope,example,ref)
}
const grassroots='社区治理与党务',adminJobs='医院行政与党务';
addCase('社区专职工作者',grassroots,'社区','社区招聘',preferMember,'部分地区',caseRef('南京建邺区 · 社区工作者岗位表','https://www.njjy.gov.cn/cszwgk/zdgk/202412/P020241207438778076437.pdf#page=1'),'南京市建邺区 2024 年社区工作者岗位将中共党员列为同等条件优先对象之一。',[84,123],'走访居民、登记服务需求并协调社区资源','社会工作、公共事业管理、预防医学等可关注不限专业岗位','社会学、公共管理学','社会工作、公共管理','社区参与与健康服务可及性','入户沟通、需求评估、服务转介','画一张独居老人助餐和就医资源地图。');
addCase('社区党务工作人员',grassroots,'社区','社区招聘',needMember,'部分地区（仅正式党员）',caseRef('北京大兴区 · 社区党务岗','https://www.bjdx.gov.cn/bjsdxqrmzf/zwfw/rsxx/klzp/2252503/index.html'),'北京大兴区 2025 年社区党务人员岗须为中共正式党员，预备党员不符合该项条件。',[123,32],'组织支部活动、维护党务资料并协调志愿服务','公共事业管理、社会工作等，核对属地要求',pm,mpa,'社区动员与居民参与','会议记录、活动组织、材料归档','为社区健康志愿服务拟一份分工表。');
addCase('医院团委行政人员',adminJobs,'事业单位','医院招聘',preferMember,'部分医院',caseRef('吉林大学白求恩第一医院 · 团委招聘','https://jdjyw.jlu.edu.cn/portal/recruit/details?id=3c9cf64c7b8a4709b0c7b6ea950280eb'),'吉林大学白求恩第一医院团委行政岗中共党员优先，属编外合同岗，另有硕士及专业限制。',[34,123],'组织青年职工活动、志愿服务和公益科普','管理学、医学等，须查具体专业','公共管理学、社会学','公共管理、社会工作','医院志愿服务与健康传播','活动策划、志愿者培训','为门诊导诊志愿者设计岗前培训。');
addCase('医学实验室运营管理', '科研管理与支持','事业单位','科研平台招聘',preferMember,'部分平台',caseRef('湖北时珍实验室 · 管理岗','https://hbsz.hbucm.edu.cn/info/1081/26586.htm'),'湖北时珍实验室 2025 年管理岗中共党员优先，另要求硕士及以上和三年及以上相关经历。该条件只对应管理岗。',[62,43],'协调科研平台建设、预算、采购及综合事务','卫生检验与检疫、公共事业管理等相关背景',pm,mpa,'科研组织管理与资源配置','预算编制、项目进度管理','制作一份共享仪器预约和成本统计表。');
const hospitalRef=caseRef('复旦大学附属儿科医院 · 中层竞聘岗位表','https://ch.shmu.edu.cn/upload/20190313/20190313193729_524.pdf#page=9');
for(const [dept,task,focus,exercise,topic] of [
 ['党委办公室','统筹党委会议、文稿与决议跟进','医院治理与政策执行','根据公开医院年报拟一页议题简报。',36],
 ['组织部','协调干部培养、组织建设与人才考核','卫生人力规划','设计一份科室后备人才培养需求问卷。',62],
 ['纪检监察办公室','开展廉洁教育、风险排查和监督协调','医院内部监督与合规','用模拟采购流程梳理利益冲突申报节点。',78],
 ['宣传办公室','统筹医院新闻、公众沟通与健康科普','健康传播效果评价','将一篇研究摘要改写成患者看得懂的科普稿。',34],
 ['人力资源部','统筹岗位配置、员工培训与绩效评价','卫生人力与员工健康','用虚拟数据分析不同科室人员流动情况。',86]
])addCase('医院'+dept+'（中层竞聘）',adminJobs,'事业单位','在职发展路径',needMember,'部分医院中层',hospitalRef,'复旦大学附属儿科医院 2019 年'+dept+'中层竞聘要求中共党员、中级及以上职称。此例供了解在职发展路径，不适用于普通科员或应届生招聘。',[topic,37],task,'公共事业管理、预防医学等可了解，先积累医院工作经历','公共管理学、公共卫生与预防医学','公共管理、公共卫生',focus,'政策解读、跨科室协作、专题报告',exercise);
const draftHistory=caseRef('湖北省征兵办 · 2019 年女兵定兵原则（历史示例）','https://www.gfbzb.gov.cn/ssts/querybyid.action?artid=1817535268&item=GZDT');
rules.兵役[1]+=' 历史示例中，湖北省 2019 年女兵定兵在优先征集对象、条件兵和体检情况等因素之后，按党员、团员、群众排序。仅对应当年当地女兵，不能套用到其他批次。';
rules.兵役.push(draftHistory);
function memberGuide(u){
 if(u==='公务员')return '请查招考职位表的政治面貌和备注栏。写明“要求党员”属于报考条件，只有公告明确“党员优先”时才按优先条件理解。';
 if(u==='事业单位')return '请查招聘岗位表的其他条件。具体岗位是否要求党员、是否同等条件下党员优先，以招聘单位本次公告为准。';
 if(u===defSvc)return '政治考核与党员优先是两回事。应征看当地当批征集办法，军士、军官和文职分别查对应招录公告及岗位表。';
 return ''
}
function experienceScope(units){
 if(units.includes('公务员')||units.includes(defSvc))return '经验判断';
 if(units.includes('事业单位'))return units.length===1?'经验判断':'事业单位岗经验判断';
 return ''
}
function experienceFor(j){
 if(politicalLabel(j.rule))return '';
 if(unit&& !['公务员','事业单位',defSvc,'学校',...schools.filter(s=>s.startsWith('公办'))].includes(unit))return '';
 return experienceScope(j.units)
}
function guideFor(j){
 const tip=memberGuide(j.units.find(u=>['公务员','事业单位',defSvc].includes(u)));
 return tip&&experienceFor(j)?'<p class="caption">“党员优先”为作者对体制内择业的经验判断，不代表该岗位有加分或优先录用政策。'+tip+'</p>':''
}
function politicalLabel(rule){return partyCases.get(rule)?.label||(rule==='村队'?preferMember:rule==='村书'?needMember:'')}
function politicalTag(j){
 const experience=experienceFor(j);
 if(experience)return '<span class="partyflag pref" style="border-style:dashed">'+experience+' · 党员优先</span>';
 const label=politicalLabel(j.rule),scope=partyCases.get(j.rule)?.scope;
 return label?'<span class="partyflag '+(label===preferMember?'pref':'must')+'">'+(scope?scope+' · ':'')+label+'</span>':''
}
function serviceInfo(j){
 const sv=svcMap.get(j.id);
 if(!sv)return '';
 return '<dl><dt>渠道</dt><dd>'+sv.channel+'</dd><dt>期限</dt><dd>'+sv.period+'</dd><dt>报名对象</dt><dd>'+j.ug+'</dd></dl>'
}
function serviceDetail(j){
 const [label,note,...refs]=rules[j.rule],x=extraPath.get(j.id);
 return '<section class="panel jobinfo" id="jobinfo"><button class="headerlink" id="toJobs">← 返回职业列表</button><p class="caption">'+j.cat+' · '+label+'</p><h2>'+j.name+'</h2>'+politicalTag(j)+'<p>'+j.task+'。</p>'+serviceInfo(j)+'<aside class="note"><b>先核对这些条件</b><p>'+note+'</p>'+guideFor(j)+'<div class="refs">'+refs.map(i=>'<a target="_blank" rel="noopener" href="'+proofLinks[i]+'">'+proofNames[i]+' ↗</a>').join('')+'</div></aside><p class="caption">所列公告供核对项目规则，不代表现正开放报名。服务期满政策、补贴和具体安排按当批文件或协议执行。</p>'+toggleChip(j)+'<div id="tray">'+tray()+'</div><h3>如何准备</h3><p>'+x.skills+'。'+x.exercise+'</p>'+(j.topics.length?'<h3>可继续探索的研究主题</h3><p>'+j.topics.map(t=>t.name).join('、')+'。这些主题不用于判断报名资格。</p>':'')+'<div class="toolrow"><button class="btn" id="againJobs">继续选方向</button>'+(jobReturn?'<button id="backOrigin" class="btn secondary">'+(jobReturn==='result'?'返回测评报告':'返回本科路径')+'</button>':'')+'<button class="btn secondary" id="jobQuiz">做兴趣测评</button></div></section>'
}
const unitGroups=['公务员','事业单位','社区','民营企业','外企','国企','社会组织／NGO','学校','民营医院'];
let unit='';
function classify(id,r){
 if(workUnits.has(id))return workUnits.get(id);
 if(partyUnits.has(id))return [partyUnits.get(id)];
 if(svcMap.has(id))return [svcMap.get(id).unit];
 const cat=r[5],name=r[0],u=[];
 if(r[3]==='心研')return ['事业单位','学校','公办本科','民办本科'];
 if(r[3]==='心师')return ['中小学','学校','事业单位'];
 if(r[3]==='幼师')return ['学校','公办幼儿园','民办幼儿园','事业单位'];
 if(cat===off||cat===general)return ['公务员'];
 if(cat===cdc)return ['事业单位'];
 if(cat===ngo)return ['社会组织／NGO'];
 if(name.includes('注册营养')||id===19||id===49)return ['社区','民营企业','外企','事业单位','民营医院'];
 if(name.includes('学校营养'))return ['中小学','事业单位','民营企业'];
 if(name.includes('体检中心'))return ['事业单位','民营医院','民营企业'];
 if(name.includes('运动营养')||name.includes('母婴营养'))return ['民营企业','外企','社区'];
 if(name.includes('养老机构'))return ['事业单位','民营企业','社会组织／NGO','社区'];
 if(name.includes('慢病健康'))return ['社区','事业单位','民营企业'];
 if(cat===edu){const levels=schoolMap.get(id);return ['学校',...levels,...(levels.some(l=>l.startsWith('公办'))?['事业单位']:[])]}
 if(cat===hospCat||[12,20,21,22,23,24,25,30,43,64,78].includes(id)||name==='医院营养技师')return ['事业单位','民营医院'];
 if(cat===clin)return id===1?['社区','事业单位']:['事业单位'];
 if([44,45,46,47,48,51,52,53,54,55,56,57,60,61,63,65,66,68,71,72,73,74,75,76,77].includes(id))u.push('事业单位');
 if([19,49,50,51,52,53,54,55,61,76].includes(id)||/慢病健康|养老机构/.test(name))u.push('社区');
 if([47,48,53,54,55,61,65,76].includes(id))u.push('社会组织／NGO');
 if([26,27,28,29,31,32,33,34,35,36,37,38,40,41,42,58,59,69,79,84,85,86,87,88,90,13,14,15,16,18].includes(id)||/营养食品|保险公司|企业员工|互联网健康|团餐/.test(name))u.push('外企');
 if([13,14,15,16,17,18,31,32,33,34,35,38,39,40,41,42,49,56,58,59,68,69,70,79,84,85,86,87,88,90].includes(id)||/食品|团餐|保险公司|企业员工/.test(name))u.push('国企');
 if(![44,45,57,60,65,66,72,73,74,89].includes(id))u.push('民营企业');
 if(id===89)u.push('律师事务所');
 if(id===45)u.push('中小学');
 return [...new Set(u)]
}
schools.push('公办幼儿园','民办幼儿园');
const unitList=[...unitGroups,'律师事务所','中小学',baseSvc,defSvc];
const isPhys=j=>j.rule==='医'||j.cat===hospCat;
function unitHint(j){
 if(j.rule==='心师'||j.rule==='幼师')return '区分公办与民办、在编与合同聘用，逐项查看学段和任教资格。';
 if(partyUnits.has(j.id))return j.cat===grassroots?'社区招录需核对属地、户籍和合同条件。社区工作者与机构社工岗位分开招聘。':'单位性质与个人编制分开核对。先分清公开招聘、合同聘用和中层竞聘。';
 if(svcMap.has(j.id))return rules[j.rule][0];
 if(j.cat===cdc)return '疾控中心属于事业单位。查事业单位招聘公告和岗位表，区分编制内、合同聘用和项目用工。';
 if(j.cat===off)return '查国考或省考机关职位表。以下为工作方向示例，具体部门、招录专业和职位名称按当年公告核对。';
 if(j.cat===general)return '工作内容和公卫关联较小。是否不限专业需看当次职位表，不能由部门名称推断。';
 if(j.cat===edu)return (j.units.some(u=>u.startsWith('公办'))?'公办学校核对编制、员额、合同聘用和考核期限。':'')+(j.units.some(u=>u.startsWith('民办'))?'民办学校核对合同主体、课时、坐班与招生任务。':'')+(j.units.includes('公办本科')||j.units.includes('民办本科')?'本科院校还要核对博士学位、科研成果及聘期考核。':'')+(j.units.some(u=>u.includes('高职'))?'高职专科留意行业实践年限与双师素质要求。':'');
 if(j.cat===ngo)return '岗位面向基金会、社会服务机构、社会团体等。境外非政府组织在华项目另查登记、项目合规和实际雇主。';
 if(j.units.includes('社区'))return '社区是工作场景。核对签约方是社区卫生服务机构、街道、社会组织还是企业。';
 return '所列为可能的就业场景。请核对实际用人单位、合同及招聘公告。'
}

function unitPicker(){
 return '<section class="units"><b>单位类型、工作场景与服务项目</b><div class="tabs">'+['',...unitList].map(u=>unitBtn(u)).join('')+'</div>'+(unit==='学校'||schools.includes(unit)?'<b>学校层次与办学性质</b><div class="tabs">'+schools.map(unitBtn).join('')+'</div>':'')+'<div class="caption"  id="unitsInfo">'+unitText()+(memberGuide(unit)?'<p>虚线标识为作者的择业经验判断，不代表招录政策。'+memberGuide(unit)+'</p>':'')+'</div></section>'
}
function unitText(){
 if(unit===baseSvc)return '西部计划、三支一扶、研支团和特岗教师的渠道不同。驻村工作队与第一书记通常由单位选派。';
 if(unit===defSvc)return '义务兵、直招军士、直接选拔招录军官为入伍路径。军队文职单独招考，不属于现役。';
 if(unit==='公务员')return '按当年职位表核对。卫生相关机关与其他综合岗位分列，疾控中心请到事业单位查看。';
 if(unit==='事业单位')return '含疾控中心、公立医院、公办学校等。是否有编制及聘用方式以具体招聘公告为准。';
 if(unit==='社区')return '社区是服务场景，可对应基层卫生机构、社会组织或企业等不同雇主。';
 if(schools.includes(unit)||unit==='学校')return '可按本科、高职专科、中职中专和幼儿园筛选。中小学另有独立入口。请看岗位职责和教师资格类别。';
 return '切换单位会重置其他筛选，保留对比清单。单位标签仅为就业场景举例。';
}
function unitBtn(u){return '<button data-unit="'+u+'" aria-pressed="'+(unit===u)+'" class="'+(unit===u?'active':'')+'">'+(u||'所有单位')+'</button>'}
function careerExtra(j){
 const x=extraPath.get(j.id);if(!x)return '';
 return '<section class="bridge"><h3>'+(x.cat===hospCat?'科室方向与能力准备':x.cat===switchCat?'转行怎么准备':'岗位方向与能力准备')+'</h3><p><b>方向</b>　'+x.focus+'</p><p><b>技能</b>　'+x.skills+'</p><p><b>先做一次</b>　'+x.exercise+'</p></section>'
}
rules.营技=['医院岗位条件','医院营养技师岗须查岗位表对学历、营养专业、卫生专业技术资格及聘用等级的要求。注册营养技师（DTR）属于学会水平评价，不能直接替代医院招聘要求。',7,30];
careers.find(r=>r[0]==='医院营养技师')[3]='营技';
const preschoolRef=caseRef('教育部 · 中华人民共和国学前教育法','https://www.moe.gov.cn/jyb_sjzl/sjzl_zcfg/zcfg_jyfl/202411/t20241108_1161363.html');
const schoolPsychRef=caseRef('中山市 · 心理健康教育教师招聘示例','https://www.zs.gov.cn/zsfsz/gkmlpt/content/2/2366/post_2366419.html');
Object.assign(rules,{
 心研:['研究岗位要求','核对课题组要求的学历、统计软件、研究伦理培训和项目期限。该岗位以研究为主，不涉及独立临床诊断或治疗。'],
 心师:['教师资格','按招聘公告核对学段、教师资格证任教学科、专业目录与取得证书的期限。学校心理健康教育与医疗机构诊疗岗位分别核对。下方为单个学校的招聘示例。',schoolPsychRef],
 幼师:['幼儿园教师资格','核对幼儿园教师资格、学历、普通话和当地招聘条件。托育机构的保育岗位与幼儿园教师岗位需分别查阅公告。',preschoolRef],
 家教:['项目招聘','核对儿童保护培训、家长工作经验和项目评估能力。如岗位兼任学校教学工作，另查相应教师资格要求。']
});
put('心理与儿童发展','心理学研究助理','心研',[96,120,60],'整理匿名问卷、检验量表信度并协助随访','心理学、应用心理学、统计学等','心理学、公共卫生与预防医学','应用心理、公共卫生','心理测量、行为与健康','量表评价、数据清理、纵向分析','用模拟数据比较不同年龄组的问卷缺失情况。','心理统计 发展心理学');
put(edu,'中小学心理健康教育教师','心师',[120,31,18],'设计心理健康课程，组织班级活动并协调家校支持','心理学、应用心理学等，按学段和岗位目录核对','心理学、教育学','教育、应用心理','学校联结、心理健康教育','课堂设计、家校沟通、转介协作','设计一节帮助新生适应校园生活的班会课。','心理老师 心理教师');
put(edu,'幼儿园教师','幼师',[97,17,98],'组织游戏活动，观察幼儿发展并与家长沟通','学前教育等，按招聘公告核对','教育学、心理学','教育、应用心理','游戏与社会性发展、家园共育','儿童观察、活动设计、家园沟通','根据虚构的游戏场景写一份不带评价的观察记录。','幼师 幼教');
put(ngo,'家庭教育项目专员','家教',[97,98,95],'组织亲子活动和家长工作坊，评估家庭参与情况','学前教育、心理学、应用心理学、社会工作等','教育学、心理学、社会学','教育、应用心理、社会工作','家庭养育、亲子互动','家长访谈、活动组织、项目评价','拟一份亲子阅读活动计划，列出两项评价指标。','亲职教育 家庭支持');
const psychWork='心理测评与行为研究',earlyWork='学前教育与教研';
Object.assign(rules,{
 心评:['测评岗位要求','核对量表使用授权、测量学训练和数据保护要求。测评工具开发不等于临床诊断。'],
 用研:['研究与作品集','查看招聘说明中的访谈、定量分析及作品集要求。涉及患者或未成年人时需另核对研究伦理与数据保护要求。'],
 员援:['项目协调要求','核对企业项目经验、保密流程和服务边界。这里指项目组织与转介协调，专业咨询与诊疗岗位需另查资格。'],
 课程:['课程开发要求','核对是否需要园所实践、课程作品或教师资格。兼任幼儿园教师时另查任教条件。'],
 教研:['教研岗位招聘','核对招聘对象、教学年限、教师资格、职称与教研成果。部分岗位面向在职教师，先确认是否接收应届生。']
});
const workUnits=new Map();
function role65(units,...row){workUnits.set(careers.length,units);put(...row)}
const psychUG='心理学、应用心理学等',earlyUG='学前教育、教育学等';
role65(['事业单位','民营企业','外企'],psychWork,'心理测量与测评研发专员','心评',[96,95,120],'编制题项，分析信效度并检验不同群体间的测量等值性',psychUG,'心理学（心理测量方向）、统计学','应用心理、应用统计','心理测量、项目反应理论','问卷设计、R、验证性因子分析','用模拟问卷数据比较两个年级的题项表现。','量表 人才测评');
role65(['民营企业','外企','国企'],psychWork,'数字健康用户研究员（UX）','用研',[95,96,31],'访谈用户并测试健康应用的操作流程，找出使用障碍','心理学、应用心理学、设计学等','心理学（认知与人因方向）','应用心理','人机交互、健康行为','访谈、可用性测试、实验设计','画出老年用户在模拟挂号页面上的操作路径。','用户体验 人因工程');
role65(['民营企业','外企','国企'],psychWork,'员工心理援助项目专员（EAP）','员援',[31,95,98],'组织员工支持活动，协调转介并用汇总数据评估项目',psychUG,'心理学（组织心理方向）','应用心理、社会工作','职业压力、组织心理','需求调查、项目管理、隐私保护','设计一份匿名的员工支持服务反馈表。','职场心理 企业心理健康');
role65(['民营企业','民办幼儿园','学校'],earlyWork,'幼儿课程研发专员','课程',[97,17,98],'开发游戏活动与教师手册，根据试教反馈修改课程',earlyUG,'教育学（学前教育学、课程与教学论）','教育（学前教育）','游戏课程、活动设计','课程设计、儿童观察、教师访谈','写一份适合中班的合作游戏方案和观察表。','幼教产品 课程设计');
role65(['事业单位','学校','公办幼儿园','民办幼儿园'],earlyWork,'学前教育教研员','教研',[98,97,17],'组织园本教研、观察课堂并反馈保教质量',earlyUG,'教育学（学前教育学、课程与教学论）','教育（学前教育）','师幼互动、教育质量评价','课堂观察、教研组织、评价工具','根据虚构的集体活动记录拟定教师反馈建议。','幼儿园教研 保教质量');
for(const [name,ug,grad,pro,ids,task,focus,exercise] of [
 ['高校学前教育专业教师',earlyUG,'教育学（学前教育学）','教育（学前教育）',[97,98,17],'讲授儿童发展与游戏课程，指导教育实习并开展园所研究','早期儿童发展、教师教育','设计一节幼儿同伴互动观察课。'],
 ['高校心理学专业教师',psychUG,'心理学（基础心理学、发展与教育心理学、应用心理学）','应用心理',[96,95,120],'讲授心理学与研究方法，指导学生实验并开展实证研究','心理测量、认知发展与健康行为','用模拟数据设计一节心理统计实验课。']
])role65(['学校','公办本科','民办本科','事业单位'],edu,name,'教',ids,task,ug,grad,pro,focus,'授课、科研设计、论文写作',exercise,'高校专任教师 大学教师');
const appliedRoles=new Set(['疾控数据分析师','统计编程师（SAS／R）','真实世界研究分析师（RWE）','生物统计师','卫生经济与结局研究员（HEOR）','商业健康险精算分析师','公益项目监测与评估官员（M&E）','统计部门·经济调查与统计分析','互联网与商业数据分析师（转码）']);
const byCareer=careers.map((r,id)=>{
 const [name,ug,ids,rule,task,cat]=r,topics=ids.map(i=>DIRECTIONS[i]);
 const [grad,pro]=r.slice(6);
 const units=classify(id,r);
 const x=extraPath.get(id);const keywords=[appliedRoles.has(name)?'应用统计学 applied statistics 応用統計学':'',politicalLabel(rule),...(svcMap.has(id)?[]:units),...(svcMap.has(id)?[]:units).map(u=>u.replace('民办','私立').replace('高职专科','专科').replace('中职中专','中专')),units.includes('民营企业')?'私企 私立公司 民企':'',units.includes('外企')?'外资 跨国公司':'',units.includes('社会组织／NGO')?'非政府组织 NPO':'',cat===cdc?'疾控中心 事业单位 CDC':'',cat===off?'机关 公务员 国考 省考 考公':'',name,ug,cat,task,grad,pro,x?.words||"",x?.focus||"",x?.skills||"",rules[rule][0],({医:"公共卫生执业医师",护:"护士执业证",社:"社会工作师 社工",研:"GCP",健:"健康管理师",检:"检验技师",公:"招录",师:"执业药师",算:"精算师"})[rule]||"",...topics.flatMap(d=>[d.name,d.en,groupMap[d.group].name,d.skills])].join(' ').toLowerCase();
 return {units,id,name,ug,rule,task,cat,topics,grad,pro,keywords}
});
let jobReturn='',jobMode=false,jobFilter='',jobText='',jobId=-1;
const trayKey='ph-compare-1';
let chosen=[], certFilter='', related=false;
try{let ids=JSON.parse(localStorage.getItem(trayKey));if(Array.isArray(ids))chosen=[...new Set(ids.filter(n=>Number.isInteger(n)&&byCareer[n]))].slice(0,3)}catch{}
const aliases=['预防医学','卫生检验与检疫','食品卫生与营养学','妇幼保健医学','卫生事业管理|公共事业管理','健康管理|健康服务与管理','卫生监督','全球健康学','运动与公共健康','医疗保险','劳动与社会保障','大数据管理与应用','统计学|生物统计','应用统计学','医学信息','食品质量与安全','护理学','临床医学','社会工作','动物医学','心理学','应用心理学|心理学','学前教育|幼儿教育'];
function relation(j){
 if(!aliases[major])return '';
 if(pathwayMap.get(j.id)?.some(r=>r.name===majors[major][0]))return '工作类型相关，另核对资格';
 if(majors[major][0]==='应用统计学'&&appliedRoles.has(j.name))return '统计方法相关，另核对专业要求';
 if(svcMap.has(j.id))return '项目路径，另核对条件';
 if(j.cat===general)return '其他机关职位，核对专业限制';if(j.cat===off)return '查职位表专业代码';if(j.rule==='医'&&![0,3].includes(major))return '';if(j.cat===switchCat)return '跨专业转行参考';
 if(aliases[major].split('|').some(w=>j.ug.includes(w)))return '列有相关本科背景';
 if(j.cat===hospCat)return '';
 if(['医','临','护','诊','师'].includes(j.rule))return '';
 if(workExamples[majors[major][0]]?.includes(j.id))return '所学内容相关，另核对条件';
 return j.topics.some(t=>selectedFields().includes(t.group))?'研究主题相近':''
}
const certType=j=>svcMap.has(j.id)?(j.cat==='驻村选派'?'单位选派':j.cat==='参军入伍'?'应征与选拔':j.cat==='军队文职'?'文职招考':'基层项目报名'):[off,general].includes(j.cat)?'公务员招录':j.rule==='事'?'事业单位招聘':['注技','注营'].includes(j.rule)?'学会水平评价':['中教','实训','幼师','心师'].includes(j.rule)?'执业或任教资格':j.rule==='代表'?'资质与备案':j.cat===hospCat||['律师','医','临','护','师','诊','教'].includes(j.rule)?'执业或任教资格':['数','社','营','健','算','检','营技'].includes(j.rule)?'职称与能力评价':['研','码','食','职'].includes(j.rule)?'培训与考核':'按岗位核对';
const extraWords={'私立高职专科':'民办高职专科','私立中职中专':'民办中职中专','大专':'高职专科','疾控局机关':'疾控局','卫健局机关':'卫健局','公办专科':'公办高职专科','民办专科':'民办高职专科','民办中专':'民办中职中专','公办中专':'公办中职中专','外资企业':'外企','私立企业':'民营企业','私立':'民办','卫健局':'卫健委','疾病预防控制局':'疾控局','疾控中心':'疾控中心','事业编':'事业单位','营养技师':'营养技师','ngo':'非政府组织','医院公共卫生医师':'医院公卫医师','公卫科公卫医师':'医院公卫科公卫医师','公共卫生科公卫医师':'医院公卫科公卫医师','公卫医师':'公共卫生医师','儿保':'儿童保健','转行':'转行与跨行业','社工':'社会工作','公卫':'公共卫生','营养科':'临床营养','卫检':'卫生检验','预防兽医':'兽医','流调':'现场流行病学','药企':'药品','长护险':'长期护理保险','院感':'医院感染','生统':'生物统计','养老院':'养老','卫生事业管理':'卫生事业管理','ai':'人工智能'};
function rankJob(j){
 const rel=relation(j);
 if((unit&&!j.units.includes(unit))||(related&&!rel)||(jobFilter&&(jobFilter===phys?!isPhys(j):j.cat!==jobFilter))||(certFilter&&certType(j)!==certFilter))return -1;
 let score=related&&rel==='工作类型相关，另核对资格'?20:related&&rel==='统计方法相关，另核对专业要求'?12:related&&rel==='列有相关本科背景'?10:0;
 for(let word of jobText.trim().toLowerCase().split(/\s+/).filter(Boolean)){
 if(experienceFor(j)&&['党员优先','党员','经验判断'].includes(word)){score++;continue}
 const choices=[word,word.replace('公共卫生医师','公卫医师').replace('儿童保健科','儿保科').replace('公共卫生科','公卫科').replace('医院感染管理科','院感科')];if(Object.prototype.hasOwnProperty.call(extraWords,word))choices.push(extraWords[word]);
 const rank=Math.max(...choices.map(t=>j.name.toLowerCase().includes(t)?8:j.ug.includes(t)?5:j.task.toLowerCase().includes(t)?3:j.keywords.includes(t)?1:0));
 if(!rank)return -1;score+=rank
 }return score+(!jobText.trim()&&isPhys(j)?100:0)
}
function toggleChip(j){
 const on=chosen.includes(j.id);
 return '<button type="button" class="pickjob" data-pick="'+j.id+'" aria-label="'+(on?'移出对比':'加入对比')+' '+j.name+'" aria-pressed="'+on+'" '+(!on&&chosen.length===3?'disabled':'')+'>'+(on?'✓ 已加入对比':'＋ 加入对比')+'</button>'
}
function tray(){
 const pairs=chosen.map(i=>'<button data-pick="'+i+'" class="token" aria-label="移除 '+byCareer[i].name+'">'+byCareer[i].name+' ×</button>').join('');
 return '<div class="rack"><div class="racktop"><b>职业对比 · '+chosen.length+'/3</b><button class="btn" data-compare '+(chosen.length<2?'disabled':'')+'>查看对比</button></div><div class="tokens">'+pairs+'</div><small>'+(chosen.length===3?'已选满，点岗位名可移除。':chosen.length?'可切换筛选继续添加，选择保存在本机。':'选 2 至 3 个岗位，比较专业、日常工作和证书。')+'</small></div>'
}
function storePicks(ids){
 chosen=ids.slice(0,3);
 try{localStorage.setItem(trayKey,JSON.stringify(chosen))}catch{}
}
function changePick(n){
 if(chosen.includes(n))chosen=chosen.filter(i=>i!==n);else if(chosen.length<3)chosen.push(n);
 storePicks(chosen);
 byId('tray').innerHTML=tray();if(jobId<0)byId('floatCompare').innerHTML=quickTray();
 document.querySelectorAll('.pickjob').forEach(b=>{
 const j=byCareer[+b.dataset.pick],on=chosen.includes(j.id);
 b.setAttribute('aria-pressed',String(on));b.setAttribute('aria-label',(on?'移出对比 ':'加入对比 ')+j.name);
 b.disabled=!on&&chosen.length===3;b.textContent=on?'✓ 已加入对比':'＋ 加入对比'
 })
}
function compareView(){
 if(chosen.length<2)return;
 view='compare';
 const jobs=chosen.map(n=>byCareer[n]);
 const rows=[...(jobs.some(j=>svcMap.has(j.id))?[['报名渠道',j=>svcMap.get(j.id)?.channel||'按单位招聘公告'],['服务或服役期限',j=>svcMap.get(j.id)?.period||'按岗位约定']]:[]),['单位与场景',j=>j.units.join('、')+'。'+unitHint(j)],['工作内容',j=>j.task],['证书与准入',j=>'<strong>'+rules[j.rule][0]+'</strong><p>'+rules[j.rule][1]+'</p>'+rules[j.rule].slice(2).map(i=>'<a href="'+proofLinks[i]+'" target="_blank" rel="noopener">'+proofNames[i]+' ↗</a>').join('<br>')],['专业或报名对象',j=>j.ug],['学术硕士',j=>j.grad],['专业硕士',j=>j.pro],['博士研究',j=>svcMap.has(j.id)?'不作为统一前提':j.grad+'等学科'+(j.grad.includes('公共卫生与预防医学')?'，也可查公共卫生专业博士':'')],['研究或转行方向',j=>extraPath.get(j.id)?.focus||j.topics.map(t=>t.name).join('、')],['准备技能',j=>extraPath.get(j.id)?.skills||j.topics[0].skills],['先试一试',j=>extraPath.get(j.id)?.exercise||'用公开文献或模拟资料拟一页方案，尝试'+j.topics[0].items[0]+'。']];
 el.innerHTML='<section id="compare"><div class="toolrow"><button class="btn secondary" id="backCompare">← 返回修改选择</button><button id="printCompare" class="btn">打印 / 存为 PDF</button></div><h1>职业对比</h1><p>按岗位内容梳理的学习建议。具体学历、证书和取证期限以招聘公告为准，硕博路径供进阶参考。</p><div class="matrix" style="--slots:'+jobs.length+'"><div class="band heads">'+jobs.map(j=>'<strong>'+j.name+politicalTag(j)+'</strong>').join('')+'</div>'+rows.map(([label,fn])=>'<section><h3>'+label+'</h3><div class="band">'+jobs.map(j=>'<div><b class="mobilejob">'+j.name+politicalTag(j)+'</b>'+fn(j)+'</div>').join('')+'</div></section>').join('')+'</div><div class="toolrow"><button class="btn" id="editCompare">返回职业列表</button></div></section>';
 byId('printCompare').onclick=()=>window.print();
 byId('backCompare').onclick=()=>{careerHome();byId('tray').scrollIntoView()};
 byId('editCompare').onclick=()=>{jobId=-1;jobReturn='';careerHome();byId('jobHub').scrollIntoView()};
 scrollTop()
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-pick],[data-compare],[data-related]');
 if(!b)return;
 if(b.hasAttribute('data-pick'))changePick(+b.dataset.pick);
 else if(b.hasAttribute('data-compare'))compareView();
 else{jobReturn='';jobId=-1;related=true;unit=jobFilter=jobText=certFilter='';careerHome();byId('jobHub').scrollIntoView()}
});

function gateways(){
return '<div class="gate"><button id="viaMajor" aria-pressed="'+!jobMode+'">从本科专业出发</button><button id="viaJob" aria-pressed="'+jobMode+'">从目标职业倒推</button></div>'
}
function linkGate(){
 byId('viaMajor').onclick=()=>{expanded=true;jobMode=false;home();scrollTop()};
 byId('viaJob').onclick=()=>{jobReturn='';jobId=-1;careerHome();scrollTop()}
}
function jobDetail(j){
 if(svcMap.has(j.id))return serviceDetail(j);
 const [label,note,...refs]=rules[j.rule];
 return '<section class="panel jobinfo" id="jobinfo"><button class="headerlink" id="toJobs">← 返回职业列表</button><p class="caption">'+j.cat+'</p><h2>'+j.name+'</h2>'+politicalTag(j)+'<p>'+j.task+'。</p><div class="unitdesc"><b>'+j.units.join(' · ')+'</b><p>'+unitHint(j)+'</p></div>'+toggleChip(j)+'<div id="tray">'+tray()+'</div><aside class="note"><strong>需要什么证？　'+label+'</strong><p>'+note+'</p>'+guideFor(j)+'<div class="refs">'+refs.map(i=>'<a target="_blank" rel="noopener" href="'+proofLinks[i]+'">'+proofNames[i]+' ↗</a>').join('')+'</div></aside>'+careerExtra(j)+pathsForRole(j)+'<h3>可以读什么专业？</h3><p class="caption">按工作内容选出的学习路径。先看目标岗位要求的学历层次与专业代码，硕博栏目供继续深造时参考，涉及执业准入时先核对上方条件。公共管理硕士等项目需另查工作年限，临床、护理等项目需核对前置专业。</p><dl><dt>本科基础</dt><dd>'+j.ug+'</dd><dt>硕士</dt><dd>学硕可查'+j.grad+'。'+(j.pro?'专硕可查'+j.pro+'。':'')+'</dd><dt>博士</dt><dd>有研究或教学计划时，可在'+j.grad+'等学科查找研究团队。'+(j.grad.includes('公共卫生与预防医学')?'也可查开设公共卫生专业博士的院校。':'')+'</dd></dl><h3>'+(j.cat===general?'报考前先做什么？':j.cat===switchCat?'可衔接的公卫课题':'适合深入的研究方向')+'</h3>'+(j.cat===general?'<p>在职位表中先筛学历、学位和专业，保留允许报考的职位，再逐一查备注、基层工作经历和服务年限。上述硕博建议仅供了解工作内容。</p>':'')+j.topics.map((t,i)=>'<details class="group" '+(i?'':'open')+'><summary><b>'+t.name+'</b><small>'+t.en+'</small></summary><p>常用方法 · '+t.methods+'</p><p>能力准备 · '+t.skills+'</p><p>课题示例 · '+t.example+'</p></details>').join('')+([general,off].includes(j.cat)?'<p class="note"><b>查职位表时</b>　先查国家公务员局或省级公务员主管部门发布的当年公告、招考简章和职位表，按招录机关、职位代码核对资格。以上为工作方向示例，不代表当年有对应空缺。</p>':'<p class="note"><b>查招聘公告时</b>　搜索“目标城市＋'+j.name.split('（')[0]+'＋招聘”，核对本科和最高学历限制、学位、工作年限、证书类别与取得期限。读相关方向不会自动获得报考或执业资格。</p>')+'<div class="toolrow"><button class="btn" id="againJobs">继续选职业</button>'+(jobReturn?'<button id="backOrigin" class="btn secondary">'+(jobReturn==='result'?'返回测评报告':'返回本科路径')+'</button>':'')+'<button class="btn secondary" id="jobQuiz">做兴趣测评</button></div></section>'
}
function quickTray(){return chosen.length?'<button data-up>已选 '+chosen.length+' / 3 · 修改</button><button data-compare '+(chosen.length<2?'disabled':'')+'>查看对比 →</button>':''}
document.addEventListener('click',e=>{if(e.target.closest('[data-up]'))byId('tray').scrollIntoView()});
function jobCards(){
 const list=byCareer.map(j=>[j,rankJob(j)]).filter(x=>x[1]>=0).sort((a,b)=>b[1]-a[1]).map(x=>x[0]);
 const shortcut=byId('jumpJobs');
 shortcut.textContent=list.length?'查看 '+list.length+' 个匹配方向 ↓':'暂无匹配 · 清除筛选';
 shortcut.onclick=()=>{if(!list.length)return byId('clearJob').click();const target=byId('jobCount');target.tabIndex=-1;target.focus({preventScroll:true});target.parentElement.scrollIntoView({block:'start'})};
 byId('jobCount').textContent=list.length?(svcCats.includes(jobFilter)?jobFilter+' · ':'')+'找到 '+list.length+' 个方向':'当前组合没有匹配项。换一个方向，或点“清除筛选”重新选择。';
 byId('jobList').innerHTML=list.map(j=>'<article class="jobtile"><button class="choice career" data-career="'+j.id+'"><small>'+j.cat+' · '+rules[j.rule][0]+'</small><strong>'+j.name+' ↗</strong>'+politicalTag(j)+'<small>'+j.task+'</small><span class="unitline">'+j.units.filter(u=>u!=='学校').slice(0,3).join(' · ')+(j.units.length>3?' 等':'')+'</span>'+(related?'<span class="levelhint">'+relation(j)+'</span>':'')+'</button>'+toggleChip(j)+'</article>').join('');
 document.querySelectorAll('[data-career]').forEach(b=>b.onclick=()=>{jobId=Number(b.dataset.career);careerHome();byId('jobinfo').scrollIntoView()})
}
function categories(){
 const all=[phys,cdc,hospCat,clin,nut,off,general,ngo,edu,switchCat,...svcCats,...byCareer.map(j=>j.cat)];
 return ['',...new Set(all.filter(c=>!unit||byCareer.some(j=>j.units.includes(unit)&&(c===phys?isPhys(j):j.cat===c))))];
}
function careerHome(){
 jobMode=true;view='jobs';
 el.innerHTML='<section class="hero"><div><div class="eyebrow">公卫探索手册　/　职业篇</div><h1>进入公共卫生学院之后</h1>'+gateways()+quizLinks()+'<p>先看单位，再选方向。这里有 '+careers.length+' 个职业与服务方向，可以并排比较。</p></div><div class="compass">'+art(2)+'</div></section>'+(jobId>=0?jobDetail(byCareer[jobId]):'<section id="jobHub"><h2>你想从事什么职业？</h2><div id="tray" aria-live="polite">'+tray()+'</div><input type="search" id="jobFind" aria-label="搜索职业或专业" placeholder="搜职业、专业、要求党员或党员优先…" value="'+esc(jobText)+'"><button id="jumpJobs"></button>'+unitPicker()+'<div class="toolsjob"><select id="certfilter" aria-label="按证书要求筛选">'+['',...new Set(byCareer.map(certType))].map(c=>'<option value="'+c+'" '+(certFilter===c?'selected':'')+'>'+(c||'全部证书要求')+'</option>').join('')+'</select>'+(aliases[major]?'<label><input type="checkbox" id="matching" '+(related?'checked':'')+'> 查看'+majors[major][0]+'相关岗位及转行选择</label>':'')+'</div><div class="caption" id="matchnote" '+(related?'':'hidden')+'>按本科名称和共同研究主题筛选，另保留跨专业转行选项。相关性仅供探索，请单独核对专业代码和岗位准入条件。</div><b class="joblabel">工作方向</b><div class="tabs" id="cats">'+categories().map(c=>'<button data-cat="'+c+'" class="'+(jobFilter===c?'active':'')+'">'+(c||'全部方向')+'</button>').join('')+'</div><div class="jobbar"><span id="jobCount" aria-live="polite"></span><button id="backFilters" class="headerlink">返回筛选 ↑</button><button id="clearJob" class="headerlink">清除筛选</button></div><div class="groups" id="jobList"></div><div id="floatCompare">'+quickTray()+'</div></section>');
 linkGate();
 if(jobId>=0){
 if(jobReturn==='diary'){
 const origin=diaryOrigin;diaryOrigin=null;
 byId('toJobs').textContent=byId('backOrigin').textContent='← 返回研究方向';
 byId('toJobs').onclick=byId('backOrigin').onclick=()=>{jobId=-1;jobReturn='';major=-1;diaryOrigin=origin;home()}
 }else if(jobReturn==='careerReport'){
 const id=jobId;
 byId('toJobs').textContent=byId('backOrigin').textContent='← 返回职业测评结果';
 byId('toJobs').onclick=byId('backOrigin').onclick=()=>{jobId=-1;jobReturn='';cqReturn(id)}
 }else if(jobReturn==='work'){
 const id=jobId;
 byId('toJobs').textContent='← 返回'+majors[major][0]+'的就业方向';
 byId('toJobs').onclick=byId('backOrigin').onclick=()=>{jobId=-1;jobReturn='';home();returnToWork(id)}
 }else if(jobReturn)byId('backOrigin').onclick=()=>{jobReturn==='result'?result():home();scrollTop()};
 byId('againJobs').onclick=()=>{const last=jobId;jobReturn="";jobId=-1;careerHome();const card=document.querySelector('[data-career="'+last+'"]');if(card)card.focus();else byId('jobHub').scrollIntoView()};
 if(!['work','careerReport','diary'].includes(jobReturn))byId('toJobs').onclick=byId('againJobs').onclick;
 byId('jobQuiz').textContent='职业测评';byId('jobQuiz').onclick=cqRender;byId('jobQuiz').insertAdjacentHTML('afterend','<button class="btn secondary" data-interest>兴趣测评</button>');return}
 byId('certfilter').onchange=e=>{certFilter=e.target.value;jobCards()};
 if(aliases[major])byId('matching').onchange=e=>{related=e.target.checked;byId('matchnote').hidden=!related;jobCards()};
 byId('jobFind').oninput=e=>{jobText=e.target.value;jobCards()};
 byId('jobFind').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();e.target.blur();byId('jobCount').parentElement.scrollIntoView()}};
 byId('backFilters').onclick=()=>{byId('jobFind').focus({preventScroll:true});byId('jobFind').scrollIntoView({block:'center'})};
 document.querySelectorAll('[data-unit]').forEach(b=>b.onclick=()=>{
 unit=b.dataset.unit;jobFilter=jobText=certFilter='';related=false;
 const top=b.getBoundingClientRect().top;careerHome();
 const next=Array.from(document.querySelectorAll('[data-unit]')).find(x=>x.dataset.unit===unit);
 if(next){next.focus({preventScroll:true});window.scrollBy(0,next.getBoundingClientRect().top-top)}
 });
 document.querySelectorAll('[data-cat]').forEach(b=>b.onclick=()=>{jobFilter=b.dataset.cat;document.querySelectorAll('[data-cat]').forEach(x=>x.classList.toggle('active',x===b));jobCards()});
 byId('clearJob').onclick=()=>{related=false;unit=jobFilter=jobText=certFilter='';careerHome();byId('jobFind').focus()};jobCards()
}

// Editorial examples by undergraduate background, independent of quiz scores.
const workExamples = {
 "预防医学":[0,80,4,1,81,2,14,7,63],
 "卫生检验与检疫":[10,11,13,7,17,18,131,71,16],
 "食品卫生与营养学":[19,98,17,95,97,100,103,115,102],
 "妇幼保健医学":[94,43,83,46,44,126,77,114,100],
 "公共事业管理（卫生事业管理方向）":[22,24,124,25,9,30,57,109,125],
 "健康服务与管理（健康管理）":[104,106,105,49,108,107,70,52,118],
 "卫生监督":[6,14,15,130,133,7,16,131,13],
 "全球健康学":[65,111,110,109,112,113,116,122,115],
 "运动与公共健康":[50,105,99,106,75,44,61,49,48],
 "医疗保险":[24,59,57,135,136,56,107,38,37],
 "劳动与社会保障":[56,137,105,57,60,52,118,59,135],
 "大数据管理与应用":[41,87,88,42,2,29,40,108,22],
 "生物统计学":[31,32,29,33,2,37,63,64,40],
 "应用统计学":[2,32,146,31,33,37,58,87,110],
 "医学信息工程":[41,42,40,88,85,86,29,23,69],
 "食品质量与安全":[18,13,17,131,133,103,10,102,71],
 "护理学":[51,21,26,52,53,56,76,106,25],
 "临床医学":[26,27,34,20,45,36,64,78,25],
 "社会工作":[54,55,53,114,117,118,119,121,109],
 "动物医学":[67,66,132,17,11,131,71,18,13]
};
// Each route connects graduate search terms to three existing career records.
function linkedPaths(name=majors[major]?.[0]){
 const t=sheetText;
 const routes={
 心理学:[
 [t('心理测量与高校科研','Measurement and academic research','心理測定・大学研究'),t('心理学 0402（基础心理学、心理测量）或应用心理 0454','Psychology 0402 or Applied Psychology 0454','心理学 0402・応用心理 0454'),t('心理学 0402，检索认知心理、测量等值性与心理统计','Psychology 0402 · cognition and psychometrics','心理学 0402・認知心理と心理測定'),[189,193,199]],
 [t('儿童发展与学校支持','Child development and school support','子どもの発達・学校支援'),t('发展与教育心理学或教育硕士·心理健康教育 045116','Developmental psychology or Mental Health Education 045116','発達・教育心理学、心理健康教育 045116'),t('心理学或教育学，检索同伴关系、校园联结和入学适应','Psychology or Education · peer relations and school adjustment','心理学・教育学、仲間関係と学校適応'),[46,47,190]],
 [t('睡眠、行为与人群健康','Sleep and population health','睡眠・行動と集団の健康'),t('心理学或公共卫生 1053，关注睡眠和健康行为','Psychology or Public Health 1053','心理学・公衆衛生 1053'),t('公共卫生与预防医学 1004 或心理学，检索精神流行病学、睡眠与情绪','Public Health and Preventive Medicine 1004 or Psychology · sleep and mood','公衆衛生・予防医学 1004 または心理学、睡眠と感情'),[75,63,60]]],
 应用心理学:[
 [t('学校心理与家庭支持','School and family support','学校・家庭支援'),t('教育硕士·心理健康教育 045116 或应用心理 0454','Mental Health Education 045116 or Applied Psychology 0454','心理健康教育 045116・応用心理 0454'),t('心理学（发展与教育心理学）或教育博士·学生发展与教育 045172','Developmental psychology or EdD in Student Development 045172','発達・教育心理学、教育博士 045172（学生の発達と教育）'),[190,47,192]],
 [t('企业心理与用户研究','Workplace and user research','産業心理・ユーザー研究'),t('应用心理 0454 或心理学 0402，关注组织心理与人因','Applied Psychology 0454 or Psychology 0402 · organisations and human factors','応用心理 0454・心理学 0402、組織心理と人間工学'),t('心理学或应用心理专业博士，检索组织行为、人机交互与测评','Psychology or a professional doctorate in Applied Psychology · organisational behaviour and HCI','心理学・応用心理専門博士、組織行動と人間工学'),[195,194,193]],
 [t('社区心理与项目评价','Community programmes and evaluation','地域支援・事業評価'),t('应用心理 0454、社会工作 0352 或公共卫生 1053','Applied Psychology 0454, Social Work 0352 or Public Health 1053','応用心理 0454・社会工作 0352・公衆衛生 1053'),t('心理学或公共卫生与预防医学，检索照护者压力与社区干预评价','Psychology or Public Health · caregiver stress and intervention evaluation','心理学・公衆衛生、介護者の負担と介入評価'),[53,117,110]]],
 学前教育:[
 [t('幼儿园教学与课程研发','Preschool teaching and curriculum','幼児教育・カリキュラム開発'),t('教育硕士·学前教育 045118 或教育学·学前教育学','Early Childhood Education 045118 or academic Education','幼児教育 045118・教育学（幼児教育学）'),t('教育学 0401（学前教育学、课程与教学论）或教育博士·学校课程与教学 045171','Education 0401 or EdD in Curriculum and Instruction 045171','教育学 0401・教育博士 045171（学校教育課程と授業）'),[191,196,197]],
 [t('儿童发展与高校科研','Child development and higher education','子どもの発達・大学教育'),t('学前教育学、发展与教育心理学，关注游戏和师幼互动','Early childhood or developmental psychology · play and teacher–child interaction','幼児教育学・発達心理学、遊びと保育者の関わり'),t('教育学（学前教育学）或心理学，检索早期发展、纵向追踪与教师教育','Education or Psychology · longitudinal child development and teacher education','教育学・心理学、発達の縦断研究と教員養成'),[46,198,189]],
 [t('托育、家庭与儿童健康','Childcare, families and child health','保育・家庭と子どもの健康'),t('学前教育 045118 或公共卫生 1053，关注托育质量与家庭养育','Early Childhood Education 045118 or Public Health 1053','幼児教育 045118・公衆衛生 1053'),t('教育学或公共卫生与预防医学，检索儿童少年卫生、家庭环境与健康公平','Education or Public Health · child health and family environments','教育学・公衆衛生、子どもの健康と家庭環境'),[77,192,114]]]
 };
 return routes[name]||[]
}
const pathwayMap=new Map();
for(const name of ['心理学','应用心理学','学前教育']){
 for(const [kind,masters,doctorate,ids] of linkedPaths(name)){
  for(const id of ids){
   if(!pathwayMap.has(id))pathwayMap.set(id,[]);
   pathwayMap.get(id).push({name,kind,masters,doctorate});
   byCareer[id].keywords+=' '+[name,kind,masters,doctorate].join(' ');
  }
 }
}
function pathsForRole(j){
 const routes=pathwayMap.get(j.id);
 if(!routes)return '';
 return '<h3>从本科专业看深造路径</h3><p class="caption">下列研究方向与工作内容相关，不代表岗位最低学历或报考资格。专业博士还要核对工作经历和招生对象。</p>'+routes.map(r=>'<details class="group" '+(r.name===majors[major]?.[0]||(!routes.some(x=>x.name===majors[major]?.[0])&&r===routes[0])?'open':'')+'><summary>'+r.name+' · '+r.kind+'</summary><p>硕士　'+r.masters+'</p><p>博士　'+r.doctorate+'</p></details>').join('')
}
function degreeCards(stage){
 const rows=linkedPaths();
 if(!rows.length)return '';
 return '<div class="degreeRows">'+rows.map(r=>'<div><b>'+r[0]+'</b><p>'+r[stage+1]+'</p><small>工作举例 · '+r[3].map(id=>byCareer[id].name).join('、')+'</small></div>').join('')+'</div>'
}
function exampleJobs(){
 const paths=linkedPaths();if(paths.length)return paths.flatMap(r=>r[3].map(i=>byCareer[i]));
 return (workExamples[majors[major]?.[0]]||[]).map(i=>byCareer[i])
}
function workPanel(local){
 const rows=exampleJobs();
 if(!rows.length)return '';
 const t=sheetText;
 const item=j=>{
  const title=local?local.title(j):j.name;
  const place=local?local.place(j):j.units.slice(0,2).join(' · ');
  const desc=local?local.desc(j):j.task;
  return '<button type="button" class="workItem" data-jump="'+j.id+'"><small>'+esc(place)+'</small><strong>'+esc(title)+'</strong><span>'+esc(desc)+'</span><b>'+(local?local.link:esc(rules[j.rule][0])+' · 查看岗位要求')+' →</b></button>'
 };
 const routes=linkedPaths();
 if(routes.length){
 const refs=[
 ['教育部 · 研究生教育学科专业目录','https://fx.xwapp.moe.gov.cn/article/202209/63214de5f858056a22552341.html'],
 ['北京师范大学 · 教育学硕士目录','https://yz.bnu.edu.cn/content/zyml/2026/ssxx_yxsm-004.html'],
 ['教育与心理学院 · 硕士招生示例','https://ste.usx.edu.cn/info/1191/10295.htm'],
 ['浙江大学 · 应用心理博士','https://psymap.zju.edu.cn/2025/1015/c63987a3092099/page.htm'],
 ['喀什大学 · 教育博士','https://www.ksu.edu.cn/info/1031/33175.htm'],
 ['上海师范大学 · 学前教育学博士目录','https://gr.shnu.edu.cn/zsgl/zsmlgl/zsmlbzcx_bs_wz1.aspx?id=130040105']];
 return '<section id="majorJobs" aria-labelledby="workHeading"><h2 id="workHeading">'+t('想做哪类工作？硕博可以怎么选？','Explore work and graduate study','仕事から修士・博士の専攻を探す')+'</h2><p>'+t('按工作类型查看硕博专业和岗位。深造路径供选题参考，并非所有岗位都需要读博。','Open a work area to explore degrees and roles. A doctorate is optional for many roles.','仕事の種類ごとに進学先と職種を確認できます。博士号が必須とは限りません。')+'</p>'+
 routes.map(([name,m,d,ids],i)=>'<details class="careerPath" '+(i?'':'open')+'><summary>'+name+'</summary><dl><dt>'+t('硕士','Master’s','修士')+'</dt><dd>'+m+'</dd><dt>'+t('博士','Doctorate','博士')+'</dt><dd>'+d+'</dd></dl><div class="workGrid">'+ids.map(id=>item(byCareer[id])).join('')+'</div></details>').join('')+
 '<p class="pathNote">'+t('四位代码指一级学科或专业学位类别，六位代码为院校招生检索示例。研究主题不一定单独招生。跨考请查前置专业，专业博士另查工作经历及招生对象，任教和执业另核对资格。','Codes refer to mainland Chinese disciplines or programme examples. Verify prior degrees, experience, professional doctorate eligibility and licensing with each institution.','コードは中国本土の分野と募集例です。出願資格、実務経験、専門博士の募集対象、免許要件は各機関で確認してください。')+'</p><details class="studyRefs"><summary>'+t('查看学科目录和院校招生示例','Sources in Chinese','中国の専攻一覧・募集要項')+'</summary>'+refs.map(([label,url])=>'<a href="'+url+'" target="_blank" rel="noopener noreferrer">'+label+' ↗</a>').join('')+'</details>'+(local?'':'<button class="btn secondary" data-related>筛选和对比相关职业 →</button>')+'</section>'
 }
 return '<section id="majorJobs" aria-labelledby="workHeading"><h2 id="workHeading">'+t('读这个专业，能做哪些工作？','Where could this major take you?','この専攻から目指せる仕事は？')+'</h2><p>'+t('以下岗位与'+majors[major][0]+'的所学内容有关。部分岗位还需深造、考证或参加招录，请逐项核对学历、专业代码和执业要求。','These examples draw on your major. Check degree, licensing and recruitment requirements for each post.','専攻を生かせる仕事の例です。学歴・専攻・資格などの応募条件は募集要項で確認してください。')+'</p><div class="workGrid">'+rows.slice(0,3).map(item).join('')+'</div><details id="moreWork"><summary>'+t('再看 6 个岗位','6 more roles','ほかの6職種を見る')+'</summary><div class="workGrid">'+rows.slice(3).map(item).join('')+'</div></details>'+(local?'':'<button class="btn secondary" data-related>筛选和对比相关职业 →</button>')+'</section>'
}
function returnToWork(id){
 const card=document.querySelector('#majorJobs [data-jump="'+id+'"]');
 if(!card)return scrollTop();
 const more=card.closest('details');if(more)more.open=true;
 card.focus({preventScroll:true});card.scrollIntoView({block:'center'})
}
function jobRefs(g){
 const links=byCareer.filter(j=>j.topics.some(t=>t.group===g.id)).sort((a,b)=>Number(isPhys(b))-Number(isPhys(a)));
 return '<div class="tabs joblinks">'+links.map(j=>'<button data-jump="'+j.id+'">'+j.name+' ↗</button>').join('')+'</div>'
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-jump]');if(!b)return;
 jobReturn=b.closest('#diaryDialog')?'diary':b.closest('#majorJobs')?'work':view;related=false;unit=jobFilter=jobText=certFilter='';jobId=+b.dataset.jump;careerHome();byId('jobinfo').scrollIntoView()
});
function picker(){
return '<label for="major">01　选择你的本科专业</label><select id="major"><option value="-1" disabled '+(major<0?'selected':'')+'>请选择本科专业</option>'+majors.map(([name],i)=>'<option value="'+i+'" '+(major===i?'selected':'')+'>'+name+'</option>').join('')+'</select><button class="btn light" id="goDegree">'+(major<0?'不选专业，浏览全部方向 ↓':'查看升学路径 ↓')+'</button>'
}
function stagePane(){
 let m=majors[major],ids=selectedFields();
 return '<section id="stages"><h2>02　'+m[0]+'</h2><div class="tabs">'+['硕士方向','博士方向'].map((s,i)=>'<button data-stage="'+i+'" aria-pressed="'+(level===i)+'" class="'+(i===level?'active':'')+'">'+s+'</button>').join('')+'</div>'+degreeCards(level)+'<p>课题示例 · '+m[level+2]+'。</p><p class="caption">'+(level?'博士阶段可从研究问题出发，查找招生学科、导师及其近期论文。这里只列部分博士路径。':'先比较学术学位与专业学位的课程和实践安排。公共管理硕士（MPA）等项目另有工作年限要求。')+' 以下按研究内容列出可检索的学科和专业学位类别，卡片标题是研究领域。各校开设情况与报考限制不同。</p><div class="groups" style="align-items:start">'+ids.map(id=>{let g=groupMap[id];return '<details class="group"><summary><b>'+g.name+'</b><small>'+degreeNames(g,level)+'</small></summary>'+route(g,true,true)+'</details>'}).join('')+'</div></section>'
}
function home(){
jobMode=false;related=false;view='home';
const pool=scopeFor(),counts={quick:pool.topics.length+pool.styles.length,full:2*(pool.topics.length+pool.styles.length)};
el.innerHTML=(major<0?cnCover():'<div class="hero"><div><div class="eyebrow">公卫探索手册　/　升学篇</div><h1>进入公共卫生学院之后</h1>'+gateways()+picker()+'</div><div class="compass">'+art(majorScenes[major])+'</div></div>')+(major<0?fieldDiary():(''+quizLinks()+'<div class="toolrow">'+(aliases[major]?'<button class="btn secondary" id="showWork">毕业能做什么？</button>':'')+'<button id="browse" class="btn secondary">查看全部 '+GROUPS.length+' 个领域</button></div>'+workPanel()+warning+'<div id="degreePanel">'+stagePane()+'</div><h2 class="section-title" id="choose">03　选择测评方式</h2>'+metrics(pool)+'<div class="modes">'+[['intro','本科入门',pool.groups.length+' 题 · 每个领域一项工作','按兴趣分组查看升学与就业路径'],['quick','研究方向初探',counts.quick+' 题 · 每个方向一道题','比较研究兴趣与工作方式'],['full','深入探索',counts.full+' 题 · 每个方向两道题','适合已有研究经历、想仔细比较的人']].map(([m,t,n,desc])=>'<button class="choice '+(mode===m?'active':'')+'" data-mode="'+m+'"><strong>'+t+'</strong><small>'+n+'</small><small>'+desc+'</small></button>').join('')+'</div><div class="toolrow"><button class="btn" id="start">开始测评</button>'+(saved&&Object.keys(saved.answers||{}).length?'<button class="btn secondary" id="resume">继续上次测评 · '+scopeFor(saved.major??major,saved.allFields!==false).title+'</button>':'')+'</div>'+catalog()+'<div class="note">不考专业知识，没有标准答案。请选择你真实感兴趣或愿意投入的活动。结果仅反映自报兴趣与工作偏好；本科专业只影响默认选题范围，不参与分数计算。答题数据只保存在当前浏览器，不上传服务器。</div>'));
linkGate();if(major<0)bindDiary();const pick=byId('major');
if(major<0&&saved&&Object.keys(saved.answers||{}).length){
 const pane=byId('pickBox');if(pane&&pane.insertAdjacentHTML){pane.insertAdjacentHTML('afterend','<button class="headerlink" id="resumeCover">继续上次测评 →</button>');byId('resumeCover').onclick=()=>start(true)}
}
if(major<0)byId('viaMajor').onclick=()=>{expanded=true;byId('pickBox').hidden=false;pick.focus({preventScroll:true});pick.scrollIntoView({block:'nearest'})};
pick.onchange=()=>{major=Number(pick.value);level=0;allFields=false;home();byId('goDegree').focus({preventScroll:true})};
byId('goDegree').onclick=()=>{if(major<0){major=majors.length-1;home();byId('catalog').scrollIntoView();return}byId('stages').scrollIntoView()};
if(major<0)return;
if(aliases[major])byId('showWork').onclick=()=>byId('majorJobs').scrollIntoView();
function bindStage(){document.querySelectorAll('[data-stage]').forEach(b=>b.onclick=()=>{level=Number(b.dataset.stage);byId('degreePanel').innerHTML=stagePane();bindStage();document.querySelector('[data-stage="'+level+'"]').focus({preventScroll:true})})}
document.querySelectorAll('[data-pool]').forEach(b=>b.onclick=()=>{
 allFields=b.dataset.pool==='1';home();byId('choose').scrollIntoView({block:'start'});
 document.querySelector('[data-pool="'+Number(allFields)+'"]').focus({preventScroll:true})
});
bindStage();initGuide();document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{mode=b.dataset.mode;home();byId('choose').scrollIntoView({block:'nearest'})});byId('start').onclick=()=>start(false);if(byId('resume'))byId('resume').onclick=()=>start(true)}
function start(resume){if(!resume&&saved&&Object.keys(saved.answers||{}).length&&!confirm('开始新的测评将覆盖本机上次记录，确定继续吗？'))return;if(resume){if(majors[saved.major])major=saved.major;allFields=saved.allFields!==false;mode=saved.mode;answers=saved.answers||{};idx=Number(saved.idx)||0}else{answers={};idx=0}questions=buildQuestions(mode);idx=Math.max(0,Math.min(idx,questions.length-1));if(resume){const missing=questions.findIndex(q=>answers[q.id]===undefined);if(missing>=0&&missing<idx)idx=missing}saved=snapshot();persist();if(questions.every(q=>answers[q.id]!==undefined)&&resume)result();else quiz()}
function quiz(){view='quiz';let q=questions[idx],done=questions.filter(q=>answers[q.id]!==undefined).length,percent=Math.round(done/questions.length*100);let isStyle=q.kind==='style';el.innerHTML='<div class="quiz"><div class="topbar"><span>'+(mode==='intro'?'本科入门':mode==='full'?'深入探索':'研究方向初探')+' · 第 '+(idx+1)+' / '+questions.length+' 题</span><span id="donePct">已完成 '+percent+'%</span></div><div class="bar" role="progressbar" aria-valuenow="'+percent+'" aria-valuemin="0" aria-valuemax="100"><div class="fill" style="width:'+percent+'%"></div></div><div class="panel task">'+fieldScene(q)+'<div class="question-type">'+(mode==='intro'?'假设有人带你学习，你愿意尝试这项工作吗？':isStyle?'工作与研究方式偏好':'研究活动兴趣')+'</div><h1 class="question">'+esc(q.text)+'</h1><div class="answers" role="group" aria-label="请选择符合程度">'+opts.map((o,i)=>'<button class="answer '+(answers[q.id]===i?'selected':'')+'" aria-pressed="'+(answers[q.id]===i)+'" data-answer="'+i+'"><span class="circle">'+(i+1)+'</span><span>'+o+'</span></button>').join('')+'</div><div class="nav"><button class="btn secondary" id="prev" '+(idx===0?'disabled':'')+'>上一题</button><button class="btn" id="next" '+(answers[q.id]===undefined?'disabled':'')+'>'+(idx===questions.length-1?'查看报告':'下一题')+'</button></div></div><div class="topbar"><span>没有正确答案 · 可按数字键 1–5 选择</span><button class="headerlink" id="pause">保存并退出</button></div></div>';document.querySelectorAll('[data-answer]').forEach(b=>b.onclick=()=>select(Number(b.dataset.answer)));byId('prev').onclick=()=>{if(idx>0){idx--;persist();quiz();scrollTop()}};byId('next').onclick=next;byId('pause').onclick=()=>{persist();saved=snapshot();home();scrollTop()};mountSheet();scrollTop()}
function select(v){
 const fresh=answers[questions[idx].id]===undefined;
 answers[questions[idx].id]=v;persist();
 el.querySelectorAll('.answer').forEach((b,i)=>{
  b.classList.toggle('selected',v===i);b.setAttribute('aria-pressed',String(v===i))
 });
 byId('next').disabled=false;
 if(fresh)updateProgress()
}
function updateProgress(){
 const done=questions.filter(q=>answers[q.id]!==undefined).length;
 const pct=Math.floor(done*100/questions.length);
 const bar=el.querySelector('.quiz>.bar');
 bar.setAttribute('aria-valuenow',pct);bar.querySelector('.fill').style.width=pct+'%';
 const label=byId('donePct');if(label)label.textContent='已完成 '+pct+'%';
 byId('openSheet').textContent=sheetText('答题卡','Questions','回答一覧')+' · '+done+' / '+questions.length;
 const last=idx===questions.length-1;
 byId('next').textContent=done===questions.length?sheetText('查看报告','Results','結果を見る'):last?sheetText('回到未答题','Unanswered','未回答へ'):sheetText('下一题','Next','次へ');
}
function sheetText(c,e,j){return ({en:e,ja:j})[document.documentElement?.lang]||c}
function mountSheet(){
 const t=sheetText;
 const nav=el.querySelector?.('.quiz .nav');
 if(!nav?.insertAdjacentHTML)return;
 nav.insertAdjacentHTML('beforebegin','<button id="openSheet" aria-haspopup="dialog"></button><dialog id="sheet" aria-labelledby="sheetTitle"><div class="sheetHead"><strong id="sheetTitle">'+t('答题卡','Questions','回答一覧')+'</strong><button id="closeSheet" aria-label="'+t('关闭','Close','閉じる')+'">×</button></div><div id="sheetBody"></div></dialog>');
 updateProgress();
 const dialog=byId('sheet');
 byId('closeSheet').onclick=()=>dialog.close();
 byId('openSheet').onclick=()=>{
  const gap=questions.findIndex(q=>answers[q.id]===undefined);
  const answered=t('已答','Answered','回答済み'),blank=t('未答','Unanswered','未回答');
  byId('sheetBody').innerHTML='<p>✓ '+answered+'　○ '+blank+'</p><div class="sheetGrid">'+questions.map((q,i)=>{
   const on=answers[q.id]!==undefined;
   return '<button class="'+(on?'done':'')+'" data-index="'+i+'" aria-label="'+(i+1)+' · '+(on?answered:blank)+'" '+(i===idx?'aria-current="step"':'')+'><small aria-hidden="true">'+(on?'✓':'○')+'</small>'+(i+1)+'</button>'
  }).join('')+'</div><button class="btn" id="jumpGap">'+(gap<0?t('查看报告','Results','結果を見る'):t('第一道未答题','First unanswered','最初の未回答へ')+' · '+(gap+1))+'</button>';
  function jump(i){dialog.close();if(i<0){result();return}idx=i;persist();quiz();const title=el.querySelector('.question');title.tabIndex=-1;title.focus({preventScroll:true})}
  byId('jumpGap').onclick=()=>jump(gap);
  dialog.querySelectorAll('[data-index]').forEach(b=>b.onclick=()=>jump(+b.dataset.index));
  dialog.showModal();dialog.querySelector('[aria-current]').scrollIntoView({block:'nearest'})
 }
}
function next(){if(answers[questions[idx].id]===undefined)return;const gap=questions.findIndex(q=>answers[q.id]===undefined);if(gap<0)return result();idx=idx<questions.length-1?idx+1:gap;persist();quiz()}
document.addEventListener('keydown',e=>{if(view!=='quiz'||byId('sheet')?.open||e.target?.matches?.('select,input,textarea')||e.ctrlKey||e.metaKey||e.altKey)return;if(/^[1-5]$/.test(e.key)){e.preventDefault();select(Number(e.key)-1)}else if(e.key==='Enter'&&e.target===document.body){next()}});
function avg(a){return a.reduce((s,n)=>s+n,0)/a.length}
function calculate(){const pool=scopeFor();let st={};for(const s of pool.styles){let qs=questions.filter(q=>q.kind==='style'&&q.target===s[0]);st[s[0]]=avg(qs.map(q=>answers[q.id]*25))}let topics=pool.topics.map(d=>{let interest=avg(questions.filter(q=>q.kind==='topic'&&q.target===d.id).map(q=>answers[q.id]*25)),work=avg(d.styles.map(s=>st[s]));return {...d,interest,work,score:.75*interest+.25*work}}).sort((a,b)=>b.score-a.score);let groups=pool.groups.map(g=>({...g,score:avg(topics.filter(t=>t.group===g.id).map(t=>t.score)),top:topics.find(t=>t.group===g.id)})).sort((a,b)=>b.score-a.score);return {st,topics,groups}}
function scoreline(label,val){return '<div class="scoreline"><div><div class="label">'+esc(label)+'</div><div class="bar"><div class="fill" style="width:'+val+'%"></div></div></div><div class="value">'+Math.round(val)+'</div></div>'}
function details(t,open=false){return '<details class="detail" '+(open?'open':'')+'><summary><span>'+esc(t.name)+'<br><span class="caption">'+esc(t.en)+'</span></span><span>'+Math.round(t.score)+' / 100</span></summary><div class="detail-body"><span class="tag">'+esc(groupMap[t.group].name)+'</span><span class="tag">兴趣 '+Math.round(t.interest)+'</span><span class="tag">工作偏好 '+Math.round(t.work)+'</span><h4>研究什么</h4><p>'+esc(t.items.join('；'))+'。</p><h4>常用研究方法</h4><p>'+esc(t.methods)+'</p><h4>建议培养的能力</h4><p>'+esc(t.skills)+'</p><h4>典型研究或工作场景</h4><p>'+esc(t.venues)+'</p><h4>可尝试的课题</h4><p>'+esc(t.example)+'</p>'+route(groupMap[t.group],false)+'<h4>相关工作偏好</h4><p>'+t.styles.map(s=>esc(styleMap[s])+' '+Math.round(window.report.st[s])).join(' · ')+'</p></div></details>'}
function result(){view='result';saved=snapshot();persist();if(mode==='intro')return introResult();window.report=calculate();let {st,topics,groups}=window.report;let top=topics[0],ties=topics.filter(t=>Math.abs(top.score-t.score)<1e-8),near=topics.filter(t=>top.score-t.score<=5),uniform=topics.every(t=>Math.abs(t.score-top.score)<1e-8);let topTitle=uniform?'兴趣方向尚未分化':ties.length>1?'多个方向并列':top.name;let styles=Object.entries(st).sort((a,b)=>b[1]-a[1]);let leading=styles.filter(s=>s[1]===styles[0][1]).map(s=>styleMap[s[0]]);let groupLead=groups.filter(g=>Math.abs(g.score-groups[0].score)<1e-8).map(g=>g.name);el.innerHTML='<div class="report-head">'+art(3)+'<span class="tag">'+(mode==='intro'?'本科入门':mode==='full'?'深入探索':'研究方向初探')+' · '+scopeFor().title+' · 测评报告</span><h1>'+esc(topTitle)+'</h1><p>'+esc(uniform?'目前各方向计算分数相同，不宜选出唯一首选。可通过阅读论文、短期实习和尝试研究任务来进一步判断。':ties.length>1?'首位并列：'+ties.map(t=>t.name).join('、')+'。这些方向值得一起探索。':'在本次答题中，你对这一方向的研究任务与相关工作方式的综合偏好最高。')+'</p><p>测评领域最高项：'+esc(groupLead.join('、'))+'。工作偏好最高项：'+esc(leading.join('、'))+'。</p></div>'+warning+'<h2 class="section-title">优先探索的 3 个方向</h2><div class="topcards">'+topics.slice(0,3).map((t,i)=>'<div class="topcard"><span class="tag">'+esc(groupMap[t.group].name)+'</span><strong>'+esc(t.name)+'</strong><div class="sub">'+esc(t.en)+'</div><div class="score">'+Math.round(t.score)+'<small> /100</small></div></div>').join('')+'</div><div class="note">'+(uniform?'分值完全相同，下方展示顺序仅为题库顺序。':near.length>1?'有 '+near.length+' 个方向与最高分差距不超过 5 分（探索提示，而非统计显著性），不要过度解读名次。':'最高分方向相对突出，仍建议通过实际项目验证。')+' 分数不是百分位、录取概率或职业成功率。</div><h2 class="section-title">学科与工作偏好画像</h2><div class="report-grid" style="align-items:start"><div class="panel"><h3>各领域匹配分</h3><div class="sub">各领域内方向综合分的算术平均值</div>'+groups.map(g=>scoreline(g.name,g.score)).join('')+'</div><div class="panel"><h3>八项工作偏好</h3><div class="sub">自报研究活动偏好，非掌握程度</div>'+styles.map(([k,v])=>scoreline(styleMap[k],v)).join('')+'</div></div><div class="panel"><h2>首选方向深度解读</h2><p class="sub">研究任务、常用方法、必备能力、典型机构及可实践选题</p>'+topics.slice(0,3).map(t=>details(t,true)).join('')+'</div><div class="panel"><h2>全部 '+topics.length+' 个研究方向</h2><p class="sub">按综合匹配分排序，选择学科可筛选。展开任一方向查看详情。</p><div class="tabs" id="filters"></div><div id="allTopics"></div></div><div class="panel"><h2>下一步怎么做？</h2><ol><li>阅读首选及相邻方向的近期综述与实证研究，记录你最想亲自完成的研究环节。</li><li>任选一个报告中的小课题，尝试设计研究问题、方法以及可获得的数据或实验条件。</li><li>向相关导师、研究生或从业者了解实际工作内容，并通过实习、助研或课程验证偏好。</li><li>选校、考研与求职时，分别核对学科代码、导师具体方向、培养要求及岗位资格；学科归类和就业路径并非一一对应。</li></ol></div><div class="toolrow"><button class="btn" id="print">保存／打印报告</button><button class="btn secondary" id="copy">复制结果摘要</button><button class="btn secondary" id="restart">返回首页</button></div><p id="copyStatus" class="sub" aria-live="polite"></p><div class="note">本工具为探索性自评，未进行信效度验证、常模建立或预测效度检验，不用于临床、招生筛选或招聘决策。研究方向初探版尤其不宜过度解释。</div>';filter='all';renderFilters();byId('print').onclick=()=>{document.querySelectorAll('details').forEach(d=>d.open=true);window.print()};byId('copy').onclick=async()=>{let s='公卫方向罗盘｜'+scopeFor().title+'｜'+topTitle+'\n'+topics.slice(0,5).map(t=>t.name+' '+Math.round(t.score)+'/100').join('\n')+'\n学科领先：'+groupLead.join('、')+'\n兴趣探索自评，未经信效度验证。';try{await navigator.clipboard.writeText(s);byId('copyStatus').textContent='摘要已复制'}catch(e){byId('copyStatus').textContent=s}};byId('restart').onclick=()=>{home();scrollTop()};scrollTop()}
function renderFilters(){let options=[['all','全部'],...scopeFor().groups.map(g=>[g.id,g.name])];byId('filters').innerHTML=options.map(([id,name])=>'<button class="'+(filter===id?'active':'')+'" data-filter="'+id+'">'+esc(name)+'</button>').join('');document.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>{filter=b.dataset.filter;renderFilters()});byId('allTopics').innerHTML=window.report.topics.filter(t=>filter==='all'||t.group===filter).map(t=>details(t)).join('')}
function methodology(){let prior=view;view='method';el.innerHTML='<div class="panel references"><h1>学科依据与评分说明</h1><h2>职业与证书</h2><p>岗位名用于探索，不代表全国统一的职业分类。按研究主题推荐的学习路径不构成招生、招录或考证承诺。准入资格、职称、技能等级及培训用途不同，须查当年规定和目标单位公告。资料整理于 2026 年 12 月。</p><h2>本科与硕博路径</h2><p>本科入口参考<a href="https://www.moe.gov.cn/srcsite/A08/moe_1034/s3882/202604/t20260427_1434931.html" target="_blank" rel="noopener">本科专业目录（2026年）</a>，包括公卫相关专业及相邻专业，院系设置因校而异。硕博入口参考<a href="https://fx.xwapp.moe.gov.cn/article/202209/63214de5f858056a22552341.html" target="_blank" rel="noopener">研究生教育学科专业目录（2022年）</a>。专业与课题的对应关系由作者按学科内容整理，供查找培养项目和导师使用。选择本科专业只改变展示顺序和示例，不参与评分。</p><h2>分类框架</h2><p>本测评以中国大陆研究生阶段的公共卫生与预防医学（1004）为主框架，参照高校院系设置和国际研究主题整理26个公卫及交叉领域和14个相邻领域。40个测评领域用于兴趣探索，包含专业、研究主题和职业路径，不能视作统一招生目录。相邻学科中，护理学、兽医学、社会学等有各自的培养要求。报考条件以目标学校当年文件为准。以下六位代码为研究生传统二级学科代码，与本科专业代码分开使用。100401 为流行病与卫生统计学，100402 为劳动卫生与环境卫生学，100403 为营养与食品卫生学，100404 为儿少卫生与妇幼保健学，100405 为卫生毒理学，100406 为军事预防医学。相同代码表示共同的传统学科归属。高校拓展领域和交叉领域没有在本测评中指定统一代码。军事预防医学的民用相关方向不代表军队招生或入职资格。实际招生以学校目录为准。</p><p>研究方向采用国际通行的英文研究主题进行跨学科映射，方向不等同于官方二级学科，部分主题可以同时归属多个领域。本工具为便于比较指定一个主要归属。</p><h2>题库和规则</h2><p>专业范围只纳入该专业展示的领域、对应研究方向及其涉及的工作偏好。选择全部领域可使用完整题库。报告只比较本次测评范围内的方向，专业本身不加分。</p><p>本科入门版每领域一项任务，只按回答分组，不推算具体方向得分。以下计分适用于另外两版。深入探索每方向两道兴趣题、每工作偏好两道题；研究方向初探版各使用一道。五级答案转换为0、25、50、75、100分。同一方向的兴趣题取平均；其三个相关工作偏好分取平均。综合分＝75% × 兴趣分＋25% × 工作偏好分。学科分为学科内部各方向综合分的均值。各项权重及方向对应关系为设计者设定，非基于已验证的心理量表或机器学习。排序使用未四舍五入分数，显示整数；差距5分以内仅作探索提示。</p><p>所有选择都在浏览器内处理，进度存储于本地；无账户、无数据上传、无后台收集。清除浏览器站点数据可删除记录，也可点击下方按钮。若用于正式科研，应另行建立题目内容效度、信效度、测量不变性、常模等证据并通过伦理审查。</p><h2>参考依据</h2><ul><li><a href="https://sph.ruc.edu.cn/xygk/zzjg/773d7fc2e3bd4ee39a34db2aed8801f4.htm">中国人民大学人口与健康学院</a></li><li><a href="https://www.glmu.edu.cn/hlxy/info/1165/5879.htm">桂林医科大学护理学院学科简介</a></li><li><a href="https://yzb.jxau.edu.cn/__local/7/B8/E3/CFF7FA83491D81EC65A59E4D46F_122720DA_E9979.pdf?e=.pdf">江西农业大学预防兽医学介绍</a></li><li><a href="https://sph.pku.edu.cn/szdw.htm" target="_blank" rel="noopener">北京大学公共卫生学院院系设置</a></li><li><a href="https://fx.xwapp.moe.gov.cn/article/202403/65f02c856eab5a4329c5d106.html" target="_blank" rel="noopener">教育部：研究生教育学科专业目录（2022年）</a></li><li><a href="https://www.moe.gov.cn/srcsite/A22/yjss_xwgl/moe_818/202405/W020240520385029435154.pdf#page=322" target="_blank" rel="noopener">教育部：公共卫生与预防医学（1004）学位授权点申请基本条件</a></li><li><a href="https://gwxy.suda.edu.cn/173/list.htm" target="_blank" rel="noopener">苏州大学公共卫生学院：学科及导师名录（传统五类代码）</a></li><li><a href="https://www.chinacdc.cn/jypx/yjsy/xwxk/xkjs/202410/t20241024_301963.html" target="_blank" rel="noopener">中国疾病预防控制中心：学科建设与学位要求</a></li><li><a href="https://html.rhhz.net/ZGWSZY/html/2023-3-233.htm" target="_blank" rel="noopener">《中国卫生资源》：基于新版学科专业目录 创新医学人才培养机制（2023）</a></li><li><a href="https://publichealth.jhu.edu/departments" target="_blank" rel="noopener">Johns Hopkins Bloomberg School of Public Health: Departments</a></li><li><a href="https://www.who.int/teams/primary-health-care/health-systems-resilience/essential-public-health-functions" target="_blank" rel="noopener">WHO: Essential public health functions</a></li></ul><p class="caption">这些资料用于构建分类与研究主题，并非本测评题目、评分权重或效度的验证来源。</p><div class="toolrow"><button class="btn" id="backMethod">返回</button><button class="btn secondary" id="clear">删除本机测评与对比记录</button></div></div>';byId('backMethod').onclick=()=>{prior==='interest'?interestMenu():['careerTest','careerReport'].includes(prior)?cqRender():prior==='result'?result():prior==='quiz'?quiz():prior==='jobs'?careerHome():prior==='compare'?compareView():home();scrollTop()};byId('clear').onclick=()=>{if(confirm('删除本浏览器中的测评记录和职业对比清单？')){try{cqReset();localStorage.removeItem(trayKey);chosen=[];localStorage.removeItem(key)}catch(e){}saved=null;answers={};idx=0;home();scrollTop()}};scrollTop()}
byId('brandHome').onclick=()=>{major=-1;expanded=false;home();scrollTop()};
byId('book').onclick=()=>{if(major<0)major=majors.length-1;home();byId('catalog').scrollIntoView()};
byId('methodLink').onclick=()=>{if(view==='method'){home();scrollTop()}else methodology()};home();
