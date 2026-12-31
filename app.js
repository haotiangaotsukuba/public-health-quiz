const warning='<aside class="note"><strong>感兴趣的方向，能不能报考？</strong><br>这里按学科内容和工作任务推荐。部分专业限制本科专业、学位或工作年限。申请博士还需核对前置学历、研究经历和导师要求。请逐校核对当年招生简章、专业目录备注和学院细则。即使不能直接报考，也可以从公共卫生等专业寻找相同主题的研究团队。就业还要单独核对岗位专业要求和执业资格。</aside>';
function route(g,topics=true,stage=false){
 const [search,jobs,task,tip]=g.route;
 return '<div class="path">'+(stage?'':'<strong>硕士阶段可查</strong><p>'+degreeNames(g,false)+'</p><strong>博士阶段可查</strong><p>'+degreeNames(g,true)+'</p>')+'<strong>日常任务</strong><p>'+task+'。</p><strong>研究主题与检索词</strong><p>'+search+'</p><strong>可能的岗位或工作内容</strong><p>'+jobs+'</p>'+jobRefs(g)+'<strong>本科阶段可以先试试</strong><p>用公开文献或模拟资料拟一页研究方案，题目可以是“'+DIRECTIONS.find(t=>t.group===g.id).example+'”。</p><small>'+(tip||'')+' 报考须看学校当年对本科专业等条件的要求，岗位另查招聘与资格规定。</small>'+
 (topics?'<h4>具体方向</h4>'+DIRECTIONS.filter(d=>d.group===g.id).map(d=>'<details><summary>'+d.name+'<small>'+d.en+'</small></summary><p>'+d.items.join('，')+'。</p><p>常用方法包括'+d.methods+'。</p><p>选题示例 · '+d.example+'</p></details>').join(''):'')+'</div>'
}
function catalog(){return '<section id="catalog"><h2>全部升学与职业方向</h2><p>可以直接查专业、研究主题或岗位，也可以展开卡片看日常工作。检索词包括学科、专业学位和研究方向，并非每所学校都以这些名称招生。</p><input type="search" id="findPath" placeholder="试试养老、医保、社工、动物或统计" aria-label="搜索方向与工作"><div class="tabs" id="scope"></div><p id="found" aria-live="polite"></p><div class="groups" id="listPaths" style="align-items:start"></div></section>'}
function initGuide(){let scope=0;const show=()=>{
let term=byId('findPath').value.trim().toLowerCase();const list=GROUPS.filter((g,i)=>(!scope||(scope===1?i<26:i>=26))&&[g.name,g.code,degreeNames(g,false),degreeNames(g,true),...g.route,...DIRECTIONS.filter(d=>d.group===g.id).flatMap(d=>[d.name,d.en,d.venues,d.methods,...d.items])].join(' ').toLowerCase().includes(term));
byId('found').textContent=list.length?'找到 '+list.length+' 个领域':'没有匹配项，请缩短关键词或切换到全部。';
byId('listPaths').innerHTML=list.map(g=>'<details class="group"><summary><b>'+g.name+'</b><small>'+g.code+'</small><p>'+g.route[2]+'</p></summary>'+route(g).replace('<strong>日常任务</strong><p>'+g.route[2]+'。</p>','')+'</details>').join('');
byId('scope').innerHTML=['全部','公共卫生及交叉领域','相邻学科与职业路径'].map((t,i)=>'<button data-scope="'+i+'" class="'+(scope===i?'active':'')+'">'+t+'</button>').join('');
document.querySelectorAll('[data-scope]').forEach(b=>b.onclick=()=>{scope=+b.dataset.scope;show()})};
byId('findPath').oninput=show;show();byId('browse').onclick=()=>byId('catalog').scrollIntoView()}
function introResult(){
 const ordered=GROUPS.map(g=>({...g,v:answers['intro'+g.id]})).sort((a,b)=>b.v-a.v);
 let v=ordered[0].v,top=ordered.filter(g=>g.v===v),flat=top.length===ordered.length;
 el.innerHTML='<div class="report-head"><span class="tag">本科入门 · 工作兴趣</span><h1>'+(flat?'暂时没有区分出偏好':v<3?'可以先从真实工作入手':'你最想尝试的工作')+'</h1><p>'+(flat?'你对所有任务选择了相同的选项。':v<3?'这次没有选择比较符合或非常符合的任务。':'你对 '+top.length+' 项工作给出了相同的最高评价。')+' 每个领域只问了一项任务，以下按回答分组，同组不分先后。展开可看升学与职业路径。</p></div>'+warning+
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
function persist(){try{localStorage.setItem(key,JSON.stringify({mode,answers,idx}))}catch(e){}}
function buildQuestions(m){if(m==='intro')return GROUPS.map(g=>({id:'intro'+g.id,target:g.id,kind:'topic',text:'我愿意'+g.route[2]+'。'}));let rows=[];let buckets=GROUPS.map(g=>DIRECTIONS.filter(d=>d.group===g.id));for(let pass=0;pass<(m==='full'?2:1);pass++){for(let k=0;k<Math.max(...buckets.map(b=>b.length));k++){for(let j=0;j<buckets.length;j++){let b=buckets[(j+pass*3)%buckets.length],d=b[k];if(d)rows.push({id:d.id+'_'+pass,kind:'topic',target:d.id,text:'我对'+d.items[pass]+'感兴趣。'});}}}for(let p=0;p<(m==='full'?2:1);p++){for(let s of STYLES)rows.push({id:'s_'+s[0]+'_'+p,kind:'style',target:s[0],text:s[2+p]});}return rows}
const counts={full:buildQuestions('full').length,quick:buildQuestions('quick').length};
function compass(){return '<svg viewBox="0 0 300 300" aria-hidden="true"><g stroke="#d5efcf" stroke-opacity=".24" fill="none"><circle cx="150" cy="150" r="126"/><circle cx="150" cy="150" r="103"/><circle cx="150" cy="150" r="76"/><circle cx="150" cy="150" r="48"/>'+Array.from({length:12},(_,i)=>'<path d="M150 24V276" transform="rotate('+(15*i)+' 150 150)"/>').join('')+'</g><g fill="#d5efcf" font-size="12" text-anchor="middle"><text x="150" y="18">N</text><text x="150" y="294">S</text><text x="10" y="154">W</text><text x="290" y="154">E</text></g><path d="M150 39 L185 150 L150 261 L115 150Z" fill="#a5cdb6" opacity=".38" transform="rotate(34 150 150)"/><path d="M150 47 L169 150 L150 176 L131 150Z" fill="#d9efce" transform="rotate(34 150 150)"/><path d="M150 253 L169 150 L150 124 L131 150Z" fill="#d8a85b" transform="rotate(34 150 150)"/><circle cx="150" cy="150" r="10" fill="#153e38" stroke="#d9efce" stroke-width="2"/></svg>'}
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
['医学信息工程','5 39 4 30 34 25','评估可穿戴设备记录活动量的可靠性','研究跨设备人群监测模型能否适用于不同社区'],
['食品质量与安全','9 21 8 12 7 26','比较不同食品类别的抽检结果','研究多种膳食暴露的联合风险评估方法'],
['护理学','27 22 11 34 16 33','评估出院后家庭照护支持需求','研究医院与社区协作对长期照护质量的影响'],
['临床医学','1 3 25 22 17 37','比较患者随访中的不同结局指标','研究临床证据如何在基层卫生服务中推广'],
['社会工作','29 33 15 27 35 36','访谈照护者了解家庭支持需求','研究社会支持网络对老年人长期健康的影响'],
['动物医学','28 20 2 9 21 7','比较人群和动物健康监测报告的指标口径','评估跨部门协作对人兽共患病防控的作用'],
['其他专业或尚未分专业','1 8 11 21 18 22 5 29','从一个社区健康问题出发，设计一次调查','围绕感兴趣的人群比较不同干预策略的长期效果']
];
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
let major=-1,level=0;
const selectedFields=()=>major<0?[]:majors[major][1].split(' ').map(n=>'f'+n);
function degreeNames(g,doctoral){
 const rows=degrees.filter(d=>d[2].split(' ').includes(g.id.slice(1)));
 return rows.map(d=>d[0]).filter(Boolean).join('、')+'（学术学位）'+(doctoral?(+g.id.slice(1)<=26?'；公共卫生（专业博士，限开设该项目的院校）':''):'；'+rows.map(d=>d[1]).filter(Boolean).join('、')+'（专业学位）')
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

function careerExtra(j){
 const x=extraPath.get(j.id);if(!x)return '';
 return '<section class="bridge"><h3>'+(x.cat===hospCat?'科室方向与能力准备':'转行怎么准备')+'</h3><p><b>方向</b>　'+x.focus+'</p><p><b>技能</b>　'+x.skills+'</p><p><b>先做一次</b>　'+x.exercise+'</p></section>'
}
const byCareer=careers.map((r,id)=>{
 const [name,ug,ids,rule,task,cat]=r,topics=ids.map(i=>DIRECTIONS[i]);
 const [grad,pro]=r.slice(6);
 const x=extraPath.get(id);const keywords=[name,ug,cat,task,grad,pro,x?.words||"",x?.focus||"",x?.skills||"",rules[rule][0],({医:"公共卫生执业医师",护:"护士执业证",社:"社会工作师 社工",研:"GCP",健:"健康管理师",检:"检验技师",公:"公务员",师:"执业药师",算:"精算师"})[rule]||"",...topics.flatMap(d=>[d.name,d.en,groupMap[d.group].name,d.skills])].join(' ').toLowerCase();
 return {id,name,ug,rule,task,cat,topics,grad,pro,keywords}
});
let jobReturn='',jobMode=false,jobFilter='',jobText='',jobId=-1;
const trayKey='ph-compare-1';
let chosen=[], certFilter='', related=false;
try{let ids=JSON.parse(localStorage.getItem(trayKey));if(Array.isArray(ids))chosen=[...new Set(ids.filter(n=>Number.isInteger(n)&&byCareer[n]))].slice(0,3)}catch{}
const aliases=['预防医学','卫生检验与检疫','食品卫生与营养学','妇幼保健医学','卫生事业管理|公共事业管理','健康管理|健康服务与管理','卫生监督','全球健康学','运动与公共健康','医疗保险','劳动与社会保障','大数据管理与应用','统计学|生物统计','医学信息','食品质量与安全','护理学','临床医学','社会工作','动物医学'];
function relation(j){
 if(!aliases[major])return '';
 if(j.cat===switchCat)return '跨专业转行参考';
 if(aliases[major].split('|').some(w=>j.ug.includes(w)))return '列有相关本科背景';
 if(j.cat===hospCat)return '';
 if(['医','临','护','诊','师'].includes(j.rule))return '';
 return j.topics.some(t=>selectedFields().includes(t.group))?'研究主题相近':''
}
const certType=j=>j.rule==='代表'?'资质与备案':j.cat===hospCat||['律师','医','临','护','师','诊','教'].includes(j.rule)?'执业或任教资格':['数','社','营','健','算','检'].includes(j.rule)?'职称与能力评价':['研','码','食','职'].includes(j.rule)?'培训与考核':'按岗位核对';
const extraWords={'医院公共卫生医师':'医院公卫医师','公卫科公卫医师':'医院公卫科公卫医师','公共卫生科公卫医师':'医院公卫科公卫医师','公卫医师':'公共卫生医师','儿保':'儿童保健','转行':'转行与跨行业','社工':'社会工作','公卫':'公共卫生','疾控中心':'疾控','营养科':'临床营养','卫检':'卫生检验','预防兽医':'兽医','流调':'现场流行病学','药企':'药品','长护险':'长期护理保险','院感':'医院感染','生统':'生物统计','养老院':'养老','卫生事业管理':'卫生事业管理','ai':'人工智能'};
function rankJob(j){
 const rel=relation(j);
 if((related&&!rel)||(jobFilter&&j.cat!==jobFilter)||(certFilter&&certType(j)!==certFilter))return -1;
 let score=related&&rel==='列有相关本科背景'?10:0;
 for(let word of jobText.trim().toLowerCase().split(/\s+/).filter(Boolean)){
 const choices=[word,word.replace('公共卫生医师','公卫医师').replace('儿童保健科','儿保科').replace('公共卫生科','公卫科').replace('医院感染管理科','院感科')];if(Object.prototype.hasOwnProperty.call(extraWords,word))choices.push(extraWords[word]);
 const rank=Math.max(...choices.map(t=>j.name.toLowerCase().includes(t)?8:j.ug.includes(t)?5:j.task.toLowerCase().includes(t)?3:j.keywords.includes(t)?1:0));
 if(!rank)return -1;score+=rank
 }return score
}
function toggleChip(j){
 const on=chosen.includes(j.id);
 return '<button type="button" class="pickjob" data-pick="'+j.id+'" aria-label="'+(on?'移出对比':'加入对比')+' '+j.name+'" aria-pressed="'+on+'" '+(!on&&chosen.length===3?'disabled':'')+'>'+(on?'✓ 已加入对比':'＋ 加入对比')+'</button>'
}
function tray(){
 const pairs=chosen.map(i=>'<button data-pick="'+i+'" class="token" aria-label="移除 '+byCareer[i].name+'">'+byCareer[i].name+' ×</button>').join('');
 return '<div class="rack"><div class="racktop"><b>职业对比 · '+chosen.length+'/3</b><button class="btn" data-compare '+(chosen.length<2?'disabled':'')+'>查看对比</button></div><div class="tokens">'+pairs+'</div><small>'+(chosen.length===3?'已选满，点岗位名可移除。':chosen.length?'可切换筛选继续添加，选择保存在本机。':'选 2 至 3 个岗位，比较专业、日常工作和证书。')+'</small></div>'
}
function changePick(n){
 if(chosen.includes(n))chosen=chosen.filter(i=>i!==n);else if(chosen.length<3)chosen.push(n);
 try{localStorage.setItem(trayKey,JSON.stringify(chosen))}catch{}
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
 const rows=[['工作内容',j=>j.task],['证书与准入',j=>'<strong>'+rules[j.rule][0]+'</strong><p>'+rules[j.rule][1]+'</p>'+rules[j.rule].slice(2).map(i=>'<a href="'+proofLinks[i]+'" target="_blank" rel="noopener">'+proofNames[i]+' ↗</a>').join('<br>')],['本科参考',j=>j.ug],['学术硕士',j=>j.grad],['专业硕士',j=>j.pro],['博士研究',j=>j.grad+'等学科'+(j.grad.includes('公共卫生与预防医学')?'，也可查公共卫生专业博士':'')],['研究或转行方向',j=>extraPath.get(j.id)?.focus||j.topics.map(t=>t.name).join('、')],['准备技能',j=>extraPath.get(j.id)?.skills||j.topics[0].skills],['先试一试',j=>extraPath.get(j.id)?.exercise||'用公开文献或模拟资料拟一页方案，尝试'+j.topics[0].items[0]+'。']];
 el.innerHTML='<section id="compare"><div class="toolrow"><button class="btn secondary" id="backCompare">← 返回修改选择</button><button id="printCompare" class="btn">打印 / 存为 PDF</button></div><h1>职业对比</h1><p>按岗位内容梳理的学习建议。具体学历、证书和取证期限以招聘公告为准，硕博路径供进阶参考。</p><div class="matrix" style="--slots:'+jobs.length+'"><div class="band heads">'+jobs.map(j=>'<strong>'+j.name+'</strong>').join('')+'</div>'+rows.map(([label,fn])=>'<section><h3>'+label+'</h3><div class="band">'+jobs.map(j=>'<div><b class="mobilejob">'+j.name+'</b>'+fn(j)+'</div>').join('')+'</div></section>').join('')+'</div><div class="toolrow"><button class="btn" id="editCompare">返回职业列表</button></div></section>';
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
 else{jobReturn='';jobId=-1;related=true;jobFilter=jobText=certFilter='';careerHome();byId('jobHub').scrollIntoView()}
});

function gateways(){
return '<div class="gate"><button id="viaMajor" aria-pressed="'+!jobMode+'">从本科专业出发</button><button id="viaJob" aria-pressed="'+jobMode+'">从目标职业倒推</button></div>'
}
function linkGate(){
 byId('viaMajor').onclick=()=>{jobMode=false;home();scrollTop()};
 byId('viaJob').onclick=()=>{jobReturn='';jobId=-1;careerHome();scrollTop()}
}
function jobDetail(j){
 const [label,note,...refs]=rules[j.rule];
 return '<section class="panel jobinfo" id="jobinfo"><button class="headerlink" id="toJobs">← 返回职业列表</button><p class="caption">'+j.cat+'</p><h2>'+j.name+'</h2><p>'+j.task+'。</p>'+toggleChip(j)+'<div id="tray">'+tray()+'</div><aside class="note"><strong>需要什么证？　'+label+'</strong><p>'+note+'</p><div class="refs">'+refs.map(i=>'<a target="_blank" rel="noopener" href="'+proofLinks[i]+'">'+proofNames[i]+' ↗</a>').join('')+'</div></aside>'+careerExtra(j)+'<h3>可以读什么专业？</h3><p class="caption">按工作内容选出的学习路径。先看目标岗位要求的学历层次与专业代码，硕博栏目供继续深造时参考，涉及执业准入时先核对上方条件。公共管理硕士等项目需另查工作年限，临床、护理等项目需核对前置专业。</p><dl><dt>本科基础</dt><dd>'+j.ug+'</dd><dt>硕士</dt><dd>学硕可查'+j.grad+'。'+(j.pro?'专硕可查'+j.pro+'。':'')+'</dd><dt>博士</dt><dd>有研究或教学计划时，可在'+j.grad+'等学科查找研究团队。'+(j.grad.includes('公共卫生与预防医学')?'也可查开设公共卫生专业博士的院校。':'')+'</dd></dl><h3>'+(j.cat===switchCat?'可衔接的公卫课题':'适合深入的研究方向')+'</h3>'+j.topics.map((t,i)=>'<details class="group" '+(i?'':'open')+'><summary><b>'+t.name+'</b><small>'+t.en+'</small></summary><p>常用方法 · '+t.methods+'</p><p>能力准备 · '+t.skills+'</p><p>课题示例 · '+t.example+'</p></details>').join('')+'<p class="note"><b>查招聘公告时</b>　搜索“目标城市＋'+j.name.split('（')[0]+'＋招聘”，核对本科和最高学历限制、学位、工作年限、证书类别与取得期限。读相关方向不会自动获得报考或执业资格。</p><div class="toolrow"><button class="btn" id="againJobs">继续选职业</button>'+(jobReturn?'<button id="backOrigin" class="btn secondary">'+(jobReturn==='result'?'返回测评报告':'返回本科路径')+'</button>':'')+'<button class="btn secondary" id="jobQuiz">做兴趣测评</button></div></section>'
}
function quickTray(){return chosen.length?'<button data-up>已选 '+chosen.length+' / 3 · 修改</button><button data-compare '+(chosen.length<2?'disabled':'')+'>查看对比 →</button>':''}
document.addEventListener('click',e=>{if(e.target.closest('[data-up]'))byId('tray').scrollIntoView()});
function jobCards(){
 const list=byCareer.map(j=>[j,rankJob(j)]).filter(x=>x[1]>=0).sort((a,b)=>b[1]-a[1]).map(x=>x[0]);
 byId('jobCount').textContent=list.length?'找到 '+list.length+' 个岗位':'没有匹配项，请缩短关键词或清除筛选。';
 byId('jobList').innerHTML=list.map(j=>'<article class="jobtile"><button class="choice career" data-career="'+j.id+'"><small>'+j.cat+' · '+rules[j.rule][0]+'</small><strong>'+j.name+' ↗</strong><small>'+j.task+'</small>'+(related?'<span class="levelhint">'+relation(j)+'</span>':'')+'</button>'+toggleChip(j)+'</article>').join('');
 document.querySelectorAll('[data-career]').forEach(b=>b.onclick=()=>{jobId=Number(b.dataset.career);careerHome();byId('jobinfo').scrollIntoView()})
}
function careerHome(){
 jobMode=true;view='jobs';
 el.innerHTML='<section class="hero"><div><div class="eyebrow">PUBLIC HEALTH · CAREER EXPLORATION</div><h1>进入公共卫生学院之后</h1>'+gateways()+'<p>从 '+careers.length+' 个岗位中选出感兴趣的职业，比较专业路径、研究课题和证书要求。</p></div><div class="compass">'+compass()+'</div></section>'+(jobId>=0?jobDetail(byCareer[jobId]):'<section id="jobHub"><h2>你想从事什么职业？</h2><div id="tray" aria-live="polite">'+tray()+'</div><input type="search" id="jobFind" aria-label="搜索职业或专业" placeholder="试试院感、儿保、医药代表、转码、律师" value="'+esc(jobText)+'"><div class="toolsjob"><select id="certfilter" aria-label="按证书要求筛选">'+['',...new Set(byCareer.map(certType))].map(c=>'<option value="'+c+'" '+(certFilter===c?'selected':'')+'>'+(c||'全部证书要求')+'</option>').join('')+'</select>'+(aliases[major]?'<label><input type="checkbox" id="matching" '+(related?'checked':'')+'> 查看'+majors[major][0]+'相关岗位及转行选择</label>':'')+'</div><div class="caption" id="matchnote" '+(related?'':'hidden')+'>按本科名称和共同研究主题筛选，另保留跨专业转行选项。相关性仅供探索，请单独核对专业代码和岗位准入条件。</div><div class="tabs" id="cats">'+['',...new Set([hospCat,switchCat,...byCareer.map(j=>j.cat)])].map(c=>'<button data-cat="'+c+'" class="'+(jobFilter===c?'active':'')+'">'+(c||'全部行业')+'</button>').join('')+'</div><div class="jobbar"><span id="jobCount" aria-live="polite"></span><button id="clearJob" class="headerlink">清除筛选</button></div><div class="groups" id="jobList"></div><div id="floatCompare">'+quickTray()+'</div></section>');
 linkGate();
 if(jobId>=0){
 if(jobReturn)byId('backOrigin').onclick=()=>{jobReturn==='result'?result():home();scrollTop()};
 byId('againJobs').onclick=byId('toJobs').onclick=()=>{const last=jobId;jobReturn="";jobId=-1;careerHome();const card=document.querySelector('[data-career="'+last+'"]');if(card)card.focus();else byId('jobHub').scrollIntoView()};
 byId('jobQuiz').onclick=()=>{jobMode=false;if(major<0)major=majors.length-1;home();byId('choose').scrollIntoView()};return}
 byId('certfilter').onchange=e=>{certFilter=e.target.value;jobCards()};
 if(aliases[major])byId('matching').onchange=e=>{related=e.target.checked;byId('matchnote').hidden=!related;jobCards()};
 byId('jobFind').oninput=e=>{jobText=e.target.value;jobCards()};
 document.querySelectorAll('[data-cat]').forEach(b=>b.onclick=()=>{jobFilter=b.dataset.cat;if(jobFilter===hospCat||jobFilter===switchCat){jobText=certFilter='';byId('jobFind').value='';byId('certfilter').value='';if(related){related=false;byId('matching').checked=false;byId('matchnote').hidden=true}}document.querySelectorAll('[data-cat]').forEach(x=>x.classList.toggle('active',x===b));jobCards()});
 byId('clearJob').onclick=()=>{related=false;jobFilter=jobText=certFilter='';careerHome();byId('jobFind').focus()};jobCards()
}

function jobRefs(g){
 const links=byCareer.filter(j=>j.topics.some(t=>t.group===g.id));
 return '<div class="tabs joblinks">'+links.map(j=>'<button data-jump="'+j.id+'">'+j.name+' ↗</button>').join('')+'</div>'
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-jump]');if(!b)return;
 jobReturn=view;related=false;jobFilter=jobText=certFilter='';jobId=+b.dataset.jump;careerHome();byId('jobinfo').scrollIntoView()
});
function picker(){
return '<label for="major">01　选择你的本科专业</label><select id="major"><option value="-1" disabled '+(major<0?'selected':'')+'>请选择本科专业</option>'+majors.map(([name],i)=>'<option value="'+i+'" '+(major===i?'selected':'')+'>'+name+'</option>').join('')+'</select><button class="btn light" id="goDegree">'+(major<0?'不选专业，浏览全部方向 ↓':'查看升学路径 ↓')+'</button>'
}
function stagePane(){
 let m=majors[major],ids=selectedFields();
 return '<section id="stages"><h2>02　'+m[0]+'</h2><div class="tabs">'+['硕士方向','博士方向'].map((s,i)=>'<button data-stage="'+i+'" aria-pressed="'+(level===i)+'" class="'+(i===level?'active':'')+'">'+s+'</button>').join('')+'</div><p>课题示例 · '+m[level+2]+'。</p><p class="caption">'+(level?'博士阶段可从研究问题出发，查找招生学科、导师及其近期论文。这里只列部分博士路径。':'先比较学术学位与专业学位的课程和实践安排。公共管理硕士（MPA）等项目另有工作年限要求。')+' 以下按研究内容列出可检索的学科和专业学位类别，卡片标题是研究领域。各校开设情况与报考限制不同。</p><div class="groups" style="align-items:start">'+ids.map(id=>{let g=groupMap[id];return '<details class="group"><summary><b>'+g.name+'</b><small>'+degreeNames(g,level)+'</small></summary>'+route(g,true,true)+'</details>'}).join('')+'</div></section>'
}
function home(){
jobMode=false;related=false;view='home';
el.innerHTML='<div class="hero"><div><div class="eyebrow">PUBLIC HEALTH · CAREER EXPLORATION</div><h1>进入公共卫生学院之后</h1>'+gateways()+'<p>从本科专业看硕博方向，也可以从 '+careers.length+' 个岗位中选择目标，了解专业、课题和证书要求。</p>'+picker()+'</div><div class="compass">'+compass()+'</div></div>'+(major<0?'<p class="note">还没分专业？选择“其他专业或尚未分专业”，也可以探索全部 '+GROUPS.length+' 个领域。本科背景只用于展示相关方向，不影响测评得分。</p>':('<div class="toolrow"><button id="startHero" class="btn">做兴趣测评</button>'+(aliases[major]?'<button class="btn secondary" data-related>查看相关职业</button>':'')+'<button id="browse" class="btn secondary">查看全部 '+GROUPS.length+' 个领域</button></div>'+warning+'<div id="degreePanel">'+stagePane()+'</div><div class="metric-row"><div class="metric"><strong>'+GROUPS.length+'</strong><span>测评领域</span></div><div class="metric"><strong>'+DIRECTIONS.length+'</strong><span>国际研究方向</span></div><div class="metric"><strong>'+STYLES.length+'</strong><span>研究工作偏好</span></div></div><h2 class="section-title" id="choose">03　选择测评方式</h2><div class="modes">'+[['intro','本科入门','40 题 · 每个领域一项工作','按兴趣分组查看升学与就业路径'],['quick','研究方向初探',counts.quick+' 题 · 每个方向一道题','比较研究兴趣与工作方式'],['full','深入探索',counts.full+' 题 · 每个方向两道题','适合已有研究经历、想仔细比较的人']].map(([m,t,n,desc])=>'<button class="choice '+(mode===m?'active':'')+'" data-mode="'+m+'"><strong>'+t+'</strong><small>'+n+'</small><small>'+desc+'</small></button>').join('')+'</div><div class="toolrow"><button class="btn" id="start">开始测评</button>'+(saved&&Object.keys(saved.answers||{}).length?'<button class="btn secondary" id="resume">继续上次测评</button>':'')+'</div>'+catalog()+'<div class="note">不考专业知识，没有标准答案。请选择你真实感兴趣或愿意投入的活动。结果仅反映自报兴趣与工作偏好；本科专业不影响得分。答题数据只保存在当前浏览器，不上传服务器。</div>'));
linkGate();const pick=byId('major');
pick.onchange=()=>{major=Number(pick.value);level=0;home();byId('goDegree').focus({preventScroll:true})};
byId('goDegree').onclick=()=>{if(major<0){major=majors.length-1;home();byId('catalog').scrollIntoView();return}byId('stages').scrollIntoView()};
if(major<0)return;
function bindStage(){document.querySelectorAll('[data-stage]').forEach(b=>b.onclick=()=>{level=Number(b.dataset.stage);byId('degreePanel').innerHTML=stagePane();bindStage();document.querySelector('[data-stage="'+level+'"]').focus({preventScroll:true})})}
bindStage();initGuide();byId('startHero').onclick=()=>byId('choose').scrollIntoView({behavior:'smooth'});document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{mode=b.dataset.mode;home();byId('choose').scrollIntoView({block:'nearest'})});byId('start').onclick=()=>start(false);if(byId('resume'))byId('resume').onclick=()=>start(true)}
function start(resume){if(!resume&&saved&&Object.keys(saved.answers||{}).length&&!confirm('开始新的测评将覆盖本机上次记录，确定继续吗？'))return;if(resume){mode=saved.mode;answers=saved.answers||{};idx=Number(saved.idx)||0}else{answers={};idx=0}questions=buildQuestions(mode);idx=Math.max(0,Math.min(idx,questions.length-1));if(resume){const missing=questions.findIndex(q=>answers[q.id]===undefined);if(missing>=0&&missing<idx)idx=missing}saved={mode,answers,idx};persist();if(questions.every(q=>answers[q.id]!==undefined)&&resume)result();else quiz()}
function quiz(){view='quiz';let q=questions[idx],done=questions.filter(q=>answers[q.id]!==undefined).length,percent=Math.round(done/questions.length*100);let isStyle=q.kind==='style';el.innerHTML='<div class="quiz"><div class="topbar"><span>'+(mode==='intro'?'本科入门':mode==='full'?'深入探索':'研究方向初探')+' · 第 '+(idx+1)+' / '+questions.length+' 题</span><span>已完成 '+percent+'%</span></div><div class="bar" role="progressbar" aria-valuenow="'+percent+'" aria-valuemin="0" aria-valuemax="100"><div class="fill" style="width:'+percent+'%"></div></div><div class="panel"><div class="question-type">'+(mode==='intro'?'假设有人带你学习，你愿意尝试这项工作吗？':isStyle?'工作与研究方式偏好':'研究活动兴趣')+'</div><h1 class="question">'+esc(q.text)+'</h1><div class="answers" role="group" aria-label="请选择符合程度">'+opts.map((o,i)=>'<button class="answer '+(answers[q.id]===i?'selected':'')+'" aria-pressed="'+(answers[q.id]===i)+'" data-answer="'+i+'"><span class="circle">'+(i+1)+'</span><span>'+o+'</span></button>').join('')+'</div><div class="nav"><button class="btn secondary" id="prev" '+(idx===0?'disabled':'')+'>上一题</button><button class="btn" id="next" '+(answers[q.id]===undefined?'disabled':'')+'>'+(idx===questions.length-1?'查看报告':'下一题')+'</button></div></div><div class="topbar"><span>没有正确答案 · 可按数字键 1–5 选择</span><button class="headerlink" id="pause">保存并退出</button></div></div>';document.querySelectorAll('[data-answer]').forEach(b=>b.onclick=()=>select(Number(b.dataset.answer)));byId('prev').onclick=()=>{if(idx>0){idx--;persist();quiz();scrollTop()}};byId('next').onclick=next;byId('pause').onclick=()=>{persist();saved={mode,answers,idx};home();scrollTop()};scrollTop()}
function select(v){answers[questions[idx].id]=v;persist();quiz()}
function next(){if(answers[questions[idx].id]===undefined)return;if(idx<questions.length-1){idx++;persist();quiz()}else{const missing=questions.findIndex(q=>answers[q.id]===undefined);if(missing!==-1){idx=missing;quiz()}else result()}}
document.addEventListener('keydown',e=>{if(view!=='quiz'||e.ctrlKey||e.metaKey||e.altKey)return;if(/^[1-5]$/.test(e.key)){e.preventDefault();select(Number(e.key)-1)}else if(e.key==='Enter'&&e.target===document.body){next()}});
function avg(a){return a.reduce((s,n)=>s+n,0)/a.length}
function calculate(){let st={};for(const s of STYLES){let qs=questions.filter(q=>q.kind==='style'&&q.target===s[0]);st[s[0]]=avg(qs.map(q=>answers[q.id]*25))}let topics=DIRECTIONS.map(d=>{let interest=avg(questions.filter(q=>q.kind==='topic'&&q.target===d.id).map(q=>answers[q.id]*25)),work=avg(d.styles.map(s=>st[s]));return {...d,interest,work,score:.75*interest+.25*work}}).sort((a,b)=>b.score-a.score);let groups=GROUPS.map(g=>({...g,score:avg(topics.filter(t=>t.group===g.id).map(t=>t.score)),top:topics.find(t=>t.group===g.id)})).sort((a,b)=>b.score-a.score);return {st,topics,groups}}
function scoreline(label,val){return '<div class="scoreline"><div><div class="label">'+esc(label)+'</div><div class="bar"><div class="fill" style="width:'+val+'%"></div></div></div><div class="value">'+Math.round(val)+'</div></div>'}
function details(t,open=false){return '<details class="detail" '+(open?'open':'')+'><summary><span>'+esc(t.name)+'<br><span class="caption">'+esc(t.en)+'</span></span><span>'+Math.round(t.score)+' / 100</span></summary><div class="detail-body"><span class="tag">'+esc(groupMap[t.group].name)+'</span><span class="tag">兴趣 '+Math.round(t.interest)+'</span><span class="tag">工作偏好 '+Math.round(t.work)+'</span><h4>研究什么</h4><p>'+esc(t.items.join('；'))+'。</p><h4>常用研究方法</h4><p>'+esc(t.methods)+'</p><h4>建议培养的能力</h4><p>'+esc(t.skills)+'</p><h4>典型研究或工作场景</h4><p>'+esc(t.venues)+'</p><h4>可尝试的课题</h4><p>'+esc(t.example)+'</p>'+route(groupMap[t.group],false)+'<h4>相关工作偏好</h4><p>'+t.styles.map(s=>esc(styleMap[s])+' '+Math.round(window.report.st[s])).join(' · ')+'</p></div></details>'}
function result(){view='result';saved={mode,answers,idx};persist();if(mode==='intro')return introResult();window.report=calculate();let {st,topics,groups}=window.report;let top=topics[0],ties=topics.filter(t=>Math.abs(top.score-t.score)<1e-8),near=topics.filter(t=>top.score-t.score<=5),uniform=topics.every(t=>Math.abs(t.score-top.score)<1e-8);let topTitle=uniform?'兴趣方向尚未分化':ties.length>1?'多个方向并列':top.name;let styles=Object.entries(st).sort((a,b)=>b[1]-a[1]);let leading=styles.filter(s=>s[1]===styles[0][1]).map(s=>styleMap[s[0]]);let groupLead=groups.filter(g=>Math.abs(g.score-groups[0].score)<1e-8).map(g=>g.name);el.innerHTML='<div class="report-head"><span class="tag">'+(mode==='intro'?'本科入门':mode==='full'?'深入探索':'研究方向初探')+' · 测评报告</span><h1>'+esc(topTitle)+'</h1><p>'+esc(uniform?'目前各方向计算分数相同，不宜选出唯一首选。可通过阅读论文、短期实习和尝试研究任务来进一步判断。':ties.length>1?'首位并列：'+ties.map(t=>t.name).join('、')+'。这些方向值得一起探索。':'在本次答题中，你对这一方向的研究任务与相关工作方式的综合偏好最高。')+'</p><p>测评领域最高项：'+esc(groupLead.join('、'))+'。工作偏好最高项：'+esc(leading.join('、'))+'。</p></div>'+warning+'<h2 class="section-title">优先探索的 3 个方向</h2><div class="topcards">'+topics.slice(0,3).map((t,i)=>'<div class="topcard"><span class="tag">'+esc(groupMap[t.group].name)+'</span><strong>'+esc(t.name)+'</strong><div class="sub">'+esc(t.en)+'</div><div class="score">'+Math.round(t.score)+'<small> /100</small></div></div>').join('')+'</div><div class="note">'+(uniform?'分值完全相同，下方展示顺序仅为题库顺序。':near.length>1?'有 '+near.length+' 个方向与最高分差距不超过 5 分（探索提示，而非统计显著性），不要过度解读名次。':'最高分方向相对突出，仍建议通过实际项目验证。')+' 分数不是百分位、录取概率或职业成功率。</div><h2 class="section-title">学科与工作偏好画像</h2><div class="report-grid" style="align-items:start"><div class="panel"><h3>各领域匹配分</h3><div class="sub">各领域内方向综合分的算术平均值</div>'+groups.map(g=>scoreline(g.name,g.score)).join('')+'</div><div class="panel"><h3>八项工作偏好</h3><div class="sub">自报研究活动偏好，非掌握程度</div>'+styles.map(([k,v])=>scoreline(styleMap[k],v)).join('')+'</div></div><div class="panel"><h2>首选方向深度解读</h2><p class="sub">研究任务、常用方法、必备能力、典型机构及可实践选题</p>'+topics.slice(0,3).map(t=>details(t,true)).join('')+'</div><div class="panel"><h2>全部 '+topics.length+' 个研究方向</h2><p class="sub">按综合匹配分排序，选择学科可筛选。展开任一方向查看详情。</p><div class="tabs" id="filters"></div><div id="allTopics"></div></div><div class="panel"><h2>下一步怎么做？</h2><ol><li>阅读首选及相邻方向的近期综述与实证研究，记录你最想亲自完成的研究环节。</li><li>任选一个报告中的小课题，尝试设计研究问题、方法以及可获得的数据或实验条件。</li><li>向相关导师、研究生或从业者了解实际工作内容，并通过实习、助研或课程验证偏好。</li><li>选校、考研与求职时，分别核对学科代码、导师具体方向、培养要求及岗位资格；学科归类和就业路径并非一一对应。</li></ol></div><div class="toolrow"><button class="btn" id="print">保存／打印报告</button><button class="btn secondary" id="copy">复制结果摘要</button><button class="btn secondary" id="restart">返回首页</button></div><p id="copyStatus" class="sub" aria-live="polite"></p><div class="note">本工具为探索性自评，未进行信效度验证、常模建立或预测效度检验，不用于临床、招生筛选或招聘决策。研究方向初探版尤其不宜过度解释。</div>';filter='all';renderFilters();byId('print').onclick=()=>{document.querySelectorAll('details').forEach(d=>d.open=true);window.print()};byId('copy').onclick=async()=>{let s='公卫方向罗盘｜'+topTitle+'\n'+topics.slice(0,5).map(t=>t.name+' '+Math.round(t.score)+'/100').join('\n')+'\n学科领先：'+groupLead.join('、')+'\n兴趣探索自评，未经信效度验证。';try{await navigator.clipboard.writeText(s);byId('copyStatus').textContent='摘要已复制'}catch(e){byId('copyStatus').textContent=s}};byId('restart').onclick=()=>{home();scrollTop()};scrollTop()}
function renderFilters(){let options=[['all','全部'],...GROUPS.map(g=>[g.id,g.name])];byId('filters').innerHTML=options.map(([id,name])=>'<button class="'+(filter===id?'active':'')+'" data-filter="'+id+'">'+esc(name)+'</button>').join('');document.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>{filter=b.dataset.filter;renderFilters()});byId('allTopics').innerHTML=window.report.topics.filter(t=>filter==='all'||t.group===filter).map(t=>details(t)).join('')}
function methodology(){let prior=view;view='method';el.innerHTML='<div class="panel references"><h1>学科依据与评分说明</h1><h2>职业与证书</h2><p>岗位名用于探索，不代表全国统一的职业分类。按研究主题推荐的学习路径不构成招生、招录或考证承诺。准入资格、职称、技能等级及培训用途不同，须查当年规定和目标单位公告。资料整理于 2026 年 12 月。</p><h2>本科与硕博路径</h2><p>本科入口参考<a href="https://www.moe.gov.cn/srcsite/A08/moe_1034/s3882/202604/t20260427_1434931.html" target="_blank" rel="noopener">本科专业目录（2026年）</a>，包括公卫相关专业及相邻专业，院系设置因校而异。硕博入口参考<a href="https://fx.xwapp.moe.gov.cn/article/202209/63214de5f858056a22552341.html" target="_blank" rel="noopener">研究生教育学科专业目录（2022年）</a>。专业与课题的对应关系由作者按学科内容整理，供查找培养项目和导师使用。选择本科专业只改变展示顺序和示例，不参与评分。</p><h2>分类框架</h2><p>本测评以中国大陆研究生阶段的公共卫生与预防医学（1004）为主框架，参照高校院系设置和国际研究主题整理26个公卫及交叉领域和14个相邻领域。40个测评领域用于兴趣探索，包含专业、研究主题和职业路径，不能视作统一招生目录。相邻学科中，护理学、兽医学、社会学等有各自的培养要求。报考条件以目标学校当年文件为准。以下六位代码为研究生传统二级学科代码，与本科专业代码分开使用。100401 为流行病与卫生统计学，100402 为劳动卫生与环境卫生学，100403 为营养与食品卫生学，100404 为儿少卫生与妇幼保健学，100405 为卫生毒理学，100406 为军事预防医学。相同代码表示共同的传统学科归属。高校拓展领域和交叉领域没有在本测评中指定统一代码。军事预防医学的民用相关方向不代表军队招生或入职资格。实际招生以学校目录为准。</p><p>研究方向采用国际通行的英文研究主题进行跨学科映射，方向不等同于官方二级学科，部分主题可以同时归属多个领域。本工具为便于比较指定一个主要归属。</p><h2>题库和规则</h2><p>本科入门版每领域一项任务，只按回答分组，不推算具体方向得分。以下计分适用于另外两版。深入探索每方向两道兴趣题、每工作偏好两道题；研究方向初探版各使用一道。五级答案转换为0、25、50、75、100分。同一方向的兴趣题取平均；其三个相关工作偏好分取平均。综合分＝75% × 兴趣分＋25% × 工作偏好分。学科分为学科内部各方向综合分的均值。各项权重及方向对应关系为设计者设定，非基于已验证的心理量表或机器学习。排序使用未四舍五入分数，显示整数；差距5分以内仅作探索提示。</p><p>所有选择都在浏览器内处理，进度存储于本地；无账户、无数据上传、无后台收集。清除浏览器站点数据可删除记录，也可点击下方按钮。若用于正式科研，应另行建立题目内容效度、信效度、测量不变性、常模等证据并通过伦理审查。</p><h2>参考依据</h2><ul><li><a href="https://sph.ruc.edu.cn/xygk/zzjg/773d7fc2e3bd4ee39a34db2aed8801f4.htm">中国人民大学人口与健康学院</a></li><li><a href="https://www.glmu.edu.cn/hlxy/info/1165/5879.htm">桂林医科大学护理学院学科简介</a></li><li><a href="https://yzb.jxau.edu.cn/__local/7/B8/E3/CFF7FA83491D81EC65A59E4D46F_122720DA_E9979.pdf?e=.pdf">江西农业大学预防兽医学介绍</a></li><li><a href="https://sph.pku.edu.cn/szdw.htm" target="_blank" rel="noopener">北京大学公共卫生学院院系设置</a></li><li><a href="https://fx.xwapp.moe.gov.cn/article/202403/65f02c856eab5a4329c5d106.html" target="_blank" rel="noopener">教育部：研究生教育学科专业目录（2022年）</a></li><li><a href="https://www.moe.gov.cn/srcsite/A22/yjss_xwgl/moe_818/202405/W020240520385029435154.pdf#page=322" target="_blank" rel="noopener">教育部：公共卫生与预防医学（1004）学位授权点申请基本条件</a></li><li><a href="https://gwxy.suda.edu.cn/173/list.htm" target="_blank" rel="noopener">苏州大学公共卫生学院：学科及导师名录（传统五类代码）</a></li><li><a href="https://www.chinacdc.cn/jypx/yjsy/xwxk/xkjs/202410/t20241024_301963.html" target="_blank" rel="noopener">中国疾病预防控制中心：学科建设与学位要求</a></li><li><a href="https://html.rhhz.net/ZGWSZY/html/2023-3-233.htm" target="_blank" rel="noopener">《中国卫生资源》：基于新版学科专业目录 创新医学人才培养机制（2023）</a></li><li><a href="https://publichealth.jhu.edu/departments" target="_blank" rel="noopener">Johns Hopkins Bloomberg School of Public Health: Departments</a></li><li><a href="https://www.who.int/teams/primary-health-care/health-systems-resilience/essential-public-health-functions" target="_blank" rel="noopener">WHO: Essential public health functions</a></li></ul><p class="caption">这些资料用于构建分类与研究主题，并非本测评题目、评分权重或效度的验证来源。</p><div class="toolrow"><button class="btn" id="backMethod">返回</button><button class="btn secondary" id="clear">删除本机测评与对比记录</button></div></div>';byId('backMethod').onclick=()=>{prior==='result'?result():prior==='quiz'?quiz():prior==='jobs'?careerHome():prior==='compare'?compareView():home();scrollTop()};byId('clear').onclick=()=>{if(confirm('删除本浏览器中的测评记录和职业对比清单？')){try{localStorage.removeItem(trayKey);chosen=[];localStorage.removeItem(key)}catch(e){}saved=null;answers={};idx=0;home();scrollTop()}};scrollTop()}
byId('methodLink').onclick=()=>{if(view==='method'){home();scrollTop()}else methodology()};home();
