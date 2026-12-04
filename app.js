/* 昭昭智学 · AI 游戏化学习旅程｜本地 MVP：所有题目均为非正式演示样例 */
const STORAGE_KEY = 'zhaozhao-learning-mvp-v1';
// 用于 PPT/对外演示：带 ?demo=welcome 的链接始终从小昭欢迎页开始，
// 但不会删除观众在普通链接中积累的本地学习记录。
const FORCE_WELCOME = new URLSearchParams(window.location.search).get('demo') === 'welcome';
const EXAM = '临床执业医师';
const accounts = [
  { id: 'demo-free', name: '体验学员', state: 'none', enrollments: [] },
  { id: 'demo-course', name: '已购课学员', state: 'ready', enrollments: [{ id:'c-001', name:'临床执医精品班', exam:EXAM, valid:true }] },
  { id: 'demo-multi', name: '多班型学员', state: 'ready', enrollments: [{ id:'c-002', name:'临床执医冲刺班', exam:EXAM, valid:true }, { id:'c-003', name:'医学英语基础班', exam:'其他考试类别', valid:true }] },
  { id: 'demo-failed', name: '课程读取异常', state: 'failed', enrollments: [] }
];
const stages = ['还没有正式开始备考','已经开始系统学习','学完一轮，正在刷题巩固','临近考试，正在冲刺复习'];
const selfLevels = ['需要从基础知识开始','了解一部分，但掌握不牢固','已有一定基础','不太确定，希望通过测试了解'];
const levels = [
  {id:'resp-basics', title:'呼吸基础营地', subtitle:'基础知识 · 5 题', icon:'⛰️'},
  {id:'airway', title:'气道巩固坡', subtitle:'哮喘与 COPD · 5 题', icon:'🌲'},
  {id:'copd', title:'慢阻肺观景台', subtitle:'综合应用 · 5 题', icon:'🫁'},
  {id:'review', title:'重点复习小径', subtitle:'错题回顾 · 5 题', icon:'🔭'}
];
const bank = [
 {id:'q1',point:'COPD',text:'用于支持 COPD 气流受限诊断的关键肺功能指标是？',options:['吸入支气管舒张剂后 FEV₁/FVC ＜ 0.70','静息心率 ＞ 100 次/分','血氧饱和度 ＞ 95%','体温 ≥ 38℃'],answer:0,explanation:'演示样例：COPD 的气流受限评估通常参考支气管舒张剂后 FEV₁/FVC ＜ 0.70；实际诊疗请遵循最新版指南。'},
 {id:'q2',point:'哮喘',text:'哮喘长期控制治疗中，常用的抗炎基础药物类别是？',options:['吸入性糖皮质激素','抗生素','利尿剂','抗凝药'],answer:0,explanation:'演示样例：吸入性糖皮质激素是常见长期控制药物类别之一，具体方案应由临床医生制定。'},
 {id:'q3',point:'呼吸生理',text:'安静状态下，健康成人常见的呼吸频率范围是？',options:['1–4 次/分','12–20 次/分','30–45 次/分','60–80 次/分'],answer:1,explanation:'演示样例：常用参考范围为每分钟 12–20 次；个体和临床场景会影响判断。'},
 {id:'q4',point:'戒烟干预',text:'对于吸烟相关呼吸系统风险，最直接且重要的长期干预之一是？',options:['自行加大药量','规律戒烟支持','只进行高强度运动','避免复诊'],answer:1,explanation:'演示样例：戒烟是降低吸烟相关风险的重要措施，必要时可寻求专业戒烟支持。'},
 {id:'q5',point:'呼吸症状',text:'出现持续或进行性呼吸困难时，较稳妥的做法是？',options:['忽略症状','根据严重程度及时寻求专业评估','仅依赖网络答题结果','连续熬夜观察'],answer:1,explanation:'演示样例：持续或加重的呼吸困难需要专业判断；本产品不提供诊断或治疗建议。'},
 {id:'q6',point:'哮喘',text:'哮喘的一个典型特点是？',options:['气流受限完全不可变','症状与气流受限存在可变性','只在白天发生','与环境无关'],answer:1,explanation:'演示样例：哮喘常体现为症状和呼气气流受限的可变性。'},
 {id:'q7',point:'COPD',text:'COPD 的常见危险因素中，证据最明确的一项是？',options:['吸烟暴露','每天喝白水','规律作息','阅读医学教材'],answer:0,explanation:'演示样例：吸烟是 COPD 的重要危险因素之一。'},
 {id:'q8',point:'吸入治疗',text:'使用吸入装置时，哪项更有助于保证治疗效果？',options:['不看说明书直接使用','由专业人员指导并定期核对吸入技术','与他人共用处方药','症状好转后任意停药'],answer:1,explanation:'演示样例：正确的吸入技术会影响药物递送，具体请遵医嘱。'},
 {id:'q9',point:'急性风险',text:'呼吸困难突然明显加重并伴胸痛时，更合适的处理是？',options:['继续刷题','尽快寻求急诊或专业医疗帮助','自行叠加多种药物','等待一周'],answer:1,explanation:'演示样例：急性、严重或进行性症状需要及时线下医疗评估。'},
 {id:'q10',point:'复习策略',text:'错题复习更有效的一种做法是？',options:['只记住选项字母','记录错误知识点并在间隔时间后再次练习','立即删除错题','只做最熟悉的题'],answer:1,explanation:'演示样例：按知识点归类并间隔复习，有助于形成可追踪的复习计划。'},
 {id:'q11',point:'肺功能',text:'肺功能检查在呼吸系统疾病评估中的主要价值之一是？',options:['代替所有临床判断','帮助评估通气功能并辅助诊断和随访','只用于运动员','无需专业解读'],answer:1,explanation:'演示样例：肺功能结果需结合症状、病史及其他检查由专业人员综合解读。'},
 {id:'q12',point:'健康教育',text:'对慢性呼吸系统疾病患者的健康教育，较合适的是？',options:['只在症状最重时学习','了解危险信号与规范复诊安排','用排名衡量病情','忽略用药技术'],answer:1,explanation:'演示样例：了解危险信号、规范复诊和正确使用治疗方案都很重要。'},
 {id:'q13',point:'氧疗安全',text:'家庭氧疗方案应当如何确定？',options:['自行根据感觉调整','由医生评估并明确处方与随访','参照社交媒体经验','永远不需要复查'],answer:1,explanation:'演示样例：氧疗有明确适应证与安全要求，应遵医嘱执行。'},
 {id:'q14',point:'感染预防',text:'呼吸系统疾病管理中，接种相关疫苗的决定应？',options:['完全不考虑个体情况','结合个人情况和当地专业建议','只看朋友是否接种','由答题分数决定'],answer:1,explanation:'演示样例：疫苗接种应结合年龄、疾病与当地指南，由专业人员建议。'},
 {id:'q15',point:'学习策略',text:'当某个知识点连续答错时，下一步更合理的是？',options:['直接锁定全部学习内容','回到该知识点的基础复习后再挑战','把错题当作能力结论','停止所有学习'],answer:1,explanation:'演示样例：先针对性复习再提取练习，能让反馈服务于学习。'}
];
const app = document.querySelector('#app');
let currentAccountId = 'demo-free';
let transient = { screen: null, assessmentStep:0, enrollmentLoading:true, selectedEnrollment:null, quiz:null, challenge:null, modal:false };

function db(){ try { const data=JSON.parse(localStorage.getItem(STORAGE_KEY)); return data && data.v===1 ? data : {v:1, profiles:{}}; } catch { return {v:1,profiles:{}}; } }
function save(data){ localStorage.setItem(STORAGE_KEY,JSON.stringify(data)); }
function account(){ return accounts.find(a=>a.id===currentAccountId); }
function profile(){ const data=db(); return data.profiles[currentAccountId] || null; }
function freshProfile(){ return {userId:currentAccountId,onboarded:false,exam:EXAM,stage:null,selfLevel:null,courseLinked:null,diagnostic:null,progress:{},attempts:[],xp:0,lastLevel:'resp-basics'}; }
function updateProfile(mutator){ const data=db(); const p=data.profiles[currentAccountId] || freshProfile(); mutator(p); data.profiles[currentAccountId]=p; save(data); return p; }
function esc(v){ return String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function fox(size=''){ return `<img class="fox ${size}" src="assets/zhaozhao-fox.png" alt="小昭，小熊猫学习伙伴" />`; }
function shell(content, cls=''){ return `<section class="shell"><header class="topbar"><div class="brand">昭昭智学 <small>AI Gamified Learning Journey</small></div><button class="dev-switch" data-action="open-demo">演示身份 · ${esc(account().name)}</button><img class="company-logo" style="width:84px;height:30px;max-width:84px;max-height:30px;object-fit:contain;flex:0 0 84px" src="assets/zhaozhao-brand-cutout.png" alt="昭昭医考" /></header><div class="${cls}">${content}</div>${transient.modal ? modal() : ''}</section>`; }
function modal(){ return `<div class="modal-backdrop" data-action="close-demo"><section class="modal" role="dialog" aria-modal="true" aria-label="切换演示身份" onclick="event.stopPropagation()"><h3>演示身份</h3><p class="sub">仅用于测试不同购课状态；每个身份的学习记录独立保存。</p><div class="demo-list">${accounts.map(a=>`<button class="demo ${a.id===currentAccountId?'active':''}" data-action="switch-account" data-id="${a.id}"><b>${a.name}</b><span>${a.state==='failed'?'课程信息读取失败':a.enrollments.length?`检测到 ${a.enrollments.length} 个有效班型`:'无有效班型'}</span></button>`).join('')}</div><button class="ghost wide" data-action="reset">重置当前身份的演示数据</button></section></div>`; }
function welcome(){ return shell(`<main class="screen hero"><p class="eyebrow">小昭陪你，轻松开启医考学习</p><h1>准备好开始你的医考冒险了吗？</h1><p class="lead">先让小昭了解一下你的学习情况，一起找到适合你的起点吧！</p><div class="fox-wrap">${fox()}</div><div class="bottom-action"><button class="primary wide" data-action="start">开始我的学习旅程</button><p class="meta" style="text-align:center">本地演示数据 · 非正式医学题库</p></div></main>`,''); }
function assessment(){ const p=profile()||freshProfile(); const steps=[
  {title:'你正在准备哪一类考试呢？',sub:'目前仅完整开放临床执业医师路径，其余为开发规划。',key:'exam',options:[EXAM,'临床执业助理医师','中医执业医师','其他考试类别']},
  {title:'你现在准备到哪一步啦？',sub:'这只是帮助小昭理解你的主观阶段。',key:'stage',options:stages},
  {title:'你觉得自己目前的基础怎么样？',sub:'自评只作参考，后面的小测试会一起校准建议。',key:'selfLevel',options:selfLevels}
 ]; const step=steps[transient.assessmentStep]; const selected=p[step.key];
 return shell(`<main class="screen"><div class="progress-dots">${steps.map((_,i)=>`<i class="${i<=transient.assessmentStep?'active':''}"></i>`).join('')}</div><div class="fox-bubble"><span class="mini-fox">🐼</span><span>别担心，没有标准答案。我们会根据你的后续练习慢慢调整建议。</span></div><p class="step-label">第 ${transient.assessmentStep+1} 步 / 3</p><h2>${step.title}</h2><p class="sub">${step.sub}</p><div class="option-grid">${step.options.map((x,i)=>`<button class="choice ${selected===x?'selected':''} ${step.key==='exam'&&i>0?'disabled':''}" data-action="choose-assessment" data-key="${step.key}" data-value="${esc(x)}" ${step.key==='exam'&&i>0?'aria-disabled="true"':''}>${esc(x)}${step.key==='exam'&&i>0?'<small>演示版本待开放</small>':''}</button>`).join('')}</div><div class="inline-actions"><button class="secondary" data-action="back-assessment" ${transient.assessmentStep===0?'disabled':''}>上一步</button><button class="primary" data-action="next-assessment" ${!selected?'disabled':''}>继续</button></div></main>`); }
function enrollment(){ const a=account(), p=profile()||freshProfile(); if(transient.enrollmentLoading){ return shell(`<main class="screen"><div class="fox-bubble"><span class="mini-fox">🐼</span><span>小昭正在为你读取课程信息…</span></div><div class="loading"><div class="spinner"></div>正在确认已有班型</div></main>`); }
 if(a.state==='failed') return shell(`<main class="screen"><h2>课程信息暂时不可用</h2><div class="notice warn">暂时无法读取课程信息，你可以先继续体验。此状态不会被当成“没有购买课程”。</div><div class="card"><b>学习旅程仍可继续</b><p class="sub" style="margin:8px 0 0">本次不会关联课程；之后可在正式版本重试读取。</p></div><div class="bottom-action"><button class="primary wide" data-action="diagnostic-intro">继续体验</button></div></main>`);
 if(!a.enrollments.length) return shell(`<main class="screen"><h2>还没有关联课程</h2><p class="sub">当前身份未检测到有效班型。你仍可以完成免费学习地图和三分钟挑战。</p><div class="card"><div class="account-row"><div class="course-icon">🌱</div><div><strong>尚未报班</strong><span>不影响开始基础测试</span></div></div></div><div class="bottom-action"><button class="primary wide" data-action="diagnostic-intro">继续基础测试</button></div></main>`);
 const selectedId=transient.selectedEnrollment || a.enrollments[0].id; const selected=a.enrollments.find(x=>x.id===selectedId);
 return shell(`<main class="screen"><div class="fox-bubble"><span class="mini-fox">🦊</span><span>检测到你的有效班型。是否用它制定本次学习计划？</span></div><h2>选择关联班型</h2><p class="sub">关联只影响本次学习旅程，不会修改真实购买记录。</p><div class="card">${a.enrollments.map(e=>`<button class="account-row choice ${e.id===selectedId?'selected':''}" data-action="select-enrollment" data-id="${e.id}"><div class="course-icon">📚</div><div><strong>${esc(e.name)}</strong><span>${esc(e.exam)} · 有效</span></div></button>`).join('')}</div><div class="notice info">本次将以「${esc(selected.name)}」作为关联课程；之后仍可修改学习目标。</div><div class="inline-actions"><button class="secondary" data-action="link-course" data-link="no">否，不关联</button><button class="primary" data-action="link-course" data-link="yes">是，关联班型</button></div></main>`); }
function diagnosticIntro(){ return shell(`<main class="screen hero"><p class="eyebrow">初步学习建议</p><h1 style="font-size:1.9rem">从 5 道小题，找到起点</h1><p class="lead">小昭已经了解你的情况啦！接下来通过几道小题，看看我们从哪里开始冒险吧！</p><div class="fox-wrap" style="height:280px">${fox()}</div><div class="notice info">题目为经过标注的非正式演示样例，仅用于展示答题和推荐逻辑，不构成医学考试或医疗建议。</div><div class="bottom-action"><button class="primary wide" data-action="begin-diagnostic">开始基础测试</button></div></main>`); }
function questionSetFor(levelId){ if(levelId==='resp-basics') return bank.slice(0,5); if(levelId==='airway') return bank.slice(5,10); if(levelId==='copd') return bank.slice(10,15); return [bank[2],bank[4],bank[6],bank[9],bank[14]]; }
function quizView(kind){ const qz=kind==='diagnostic'?transient.quiz:transient.challenge; const q=qz.questions[qz.index]; const answer=qz.answers[q.id]; const isChallenge=kind==='challenge'; const time= isChallenge ? formatTime(qz.left) : `第 ${qz.index+1} 题`;
 return shell(`<main class="screen"><div class="quiz-head"><span class="quiz-count">${isChallenge?'三分钟挑战':'基础能力测试'}</span><span class="timer ${isChallenge&&qz.left<=30?'urgent':''}">${isChallenge?'⏱ ':''}${time}</span></div><div class="quiz-progress"><b style="width:${((qz.index+1)/qz.questions.length)*100}%"></b></div><span class="question-tag">${esc(q.point)} · 非正式演示题</span><h2 class="question">${esc(q.text)}</h2><div class="answers">${q.options.map((x,i)=>`<button class="answer ${answer===i?'selected':''}" data-action="answer" data-kind="${kind}" data-index="${i}"><span class="letter">${'ABCD'[i]}</span>${esc(x)}</button>`).join('')}</div>${answer!==undefined?answerFeedback(q,answer):''}<div class="quiz-nav"><button class="secondary" data-action="quiz-prev" data-kind="${kind}" ${qz.index===0?'disabled':''}>上一题</button>${qz.index===qz.questions.length-1?`<button class="primary" data-action="finish-quiz" data-kind="${kind}" ${answer===undefined?'disabled':''}>${isChallenge?'提交挑战':'完成测试'}</button>`:`<button class="primary" data-action="quiz-next" data-kind="${kind}" ${answer===undefined?'disabled':''}>下一题</button>`}</div>${isChallenge?'<button class="ghost wide" data-action="quit-challenge">退出本轮挑战</button>':''}</main>`); }
function answerFeedback(q,a){ const right=a===q.answer; return `<div class="feedback ${right?'right':'wrong'}"><b>${right?'答对啦！继续前进！':'正确答案：'+('ABCD'[q.answer])}</b><br>${esc(q.explanation)}</div>`; }
function formatTime(n){ return `${String(Math.floor(n/60)).padStart(2,'0')}:${String(Math.max(0,n%60)).padStart(2,'0')}`; }
function diagnosticResult(){ const d=profile().diagnostic; const text=d.correct<=2?'你的基础可能还有可以巩固的地方，我们先从几个重点知识点开始吧！':d.correct<=4?'你的基础不错，先在巩固关卡中把关键知识点练得更稳。':'这次表现很稳！可以从进阶挑战开始，同时保留自主复习空间。'; return shell(`<main class="screen"><div class="result-hero"><div class="result-mark">🧭</div><p class="eyebrow">初步学习建议</p><h2>找到你的冒险起点</h2><p class="score">${d.correct}<span> / 5</span></p><p class="sub">基础测试正确数 · 不是完整能力测评</p></div><div class="card"><b>${text}</b><p class="sub" style="margin:9px 0 0">推荐：${levelById(d.recommended).title}。后续将根据练习表现继续调整。</p></div><div class="reason"><span class="tag">规则推荐</span><p class="sub">依据：自评、备考阶段、5 道演示题结果和错题知识点。未接入真实 AI 模型。</p></div><div class="bottom-action"><button class="primary wide" data-action="enter-map">进入登山地图</button></div></main>`); }
function levelById(id){ return levels.find(l=>l.id===id); }
function statusFor(p,l,index){ const progress=p.progress[l.id]; if(progress){ if(progress.status==='mastered')return 'completed'; return progress.status; } const d=p.diagnostic; if(!d) return index===0?'available':'locked'; if(index===0)return 'available'; if(index===1 && d.correct>=3)return 'available'; if(index===2 && d.correct>=4)return 'available'; if(index===3 && p.attempts.some(a=>a.correct<3))return 'review'; return 'locked'; }
function statusName(status){ return ({available:'可挑战',completed:'已完成',review:'建议复习',locked:'未解锁'})[status]; }
function map(){ const p=profile(); const linked=p.courseLinked; const current=Math.max(0,levels.findIndex(l=>l.id===p.lastLevel)); return shell(`<main class="map-screen"><section class="map-head"><div class="map-head-row"><div><h2>呼吸系统山峰</h2><div class="meta">${esc(p.stage||'你的学习路径')} · 当前推荐：${esc(levelById(p.diagnostic?.recommended||'resp-basics').title)}</div></div><span class="xp">✨ ${p.xp} XP</span></div></section>${linked?`<div class="course-strip"><div class="course-icon">📚</div><div><b>已关联：${esc(linked.name)}</b><div class="meta">已购课程 · 课程入口为演示状态</div></div></div>`:`<div class="course-strip"><div class="course-icon">🌱</div><div><b>免费学习路径</b><div class="meta">基础关卡与挑战可用</div></div></div>`}<section class="map"><p class="mountain-title">沿着山路，完成你的下一次有效练习</p><div class="trail"></div><div class="fox-on-map" style="top:${78+current*87}px">${fox('')}</div>${levels.map((l,i)=>{const s=statusFor(p,l,i);return `<article class="level"><div class="node ${s}" data-action="open-level" data-id="${l.id}" aria-label="${l.title}，${statusName(s)}">${s==='locked'?'🔒':s==='completed'?'✓':s==='review'?'↻':l.icon}</div><div class="level-copy"><b>${esc(l.title)}</b><small>${esc(l.subtitle)} · ${statusName(s)}</small></div></article>`}).join('')}</section></main><nav class="bottom-nav" aria-label="主导航"><button class="active" data-action="map">🗺️<span>学习地图</span></button><button data-action="today">⚡<span>今日挑战</span></button><button data-action="growth">🌱<span>学习成长</span></button><button data-action="settings">⚙️<span>设置</span></button></nav>`); }
function challengeResult(){ const a=transient.lastResult; const weak=[...new Set(a.questions.filter(q=>a.answers[q.id]!==q.answer).map(q=>q.point))]; const next=nextLevel(a.levelId); return shell(`<main class="screen"><div class="result-hero"><div class="result-mark">${a.correct>=4?'🎉':'🌱'}</div><p class="eyebrow">挑战结算</p><h2>${a.timedOut?'时间到，已为你结算':'完成一段有效练习！'}</h2><p class="score">${a.correct}<span> / 5</span></p><p class="sub">本次正确率 ${a.accuracy}% · ${a.timedOut?'按已提交答案计算':`耗时 ${formatTime(a.used)}`}</p></div><div class="result-grid"><div class="stat"><b>+${a.xp}</b><small>获得经验</small></div><div class="stat"><b>${a.accuracy}%</b><small>本次正确率</small></div><div class="stat"><b>${a.used}s</b><small>完成耗时</small></div></div><div class="card"><b>${weak.length?'建议复习：'+weak.join('、'):'全部答对，继续保持！'}</b><p class="sub" style="margin:8px 0 0">${a.correct>=3?`下一步可以挑战「${levelById(next).title}」。`:'先回顾建议复习的知识点，再来一次也很好。'}</p></div><div class="bottom-action"><button class="primary wide" data-action="enter-map">返回登山地图</button></div></main>`); }
function infoPage(type){ const p=profile(); let title,body; if(type==='growth'){title='学习成长';body=`<div class="card"><b>已完成挑战 ${p.attempts.length} 次</b><p class="sub">累计 ${p.xp} XP。数据保存在当前浏览器与当前演示身份下。</p></div><div class="notice info">更完整的学习曲线、间隔复习和社交挑战属于后续开发规划，未在此 MVP 中伪装为已实现功能。</div>`}else if(type==='settings'){title='个人设置';body=`<div class="card"><b>${esc(account().name)}</b><p class="sub">考试目标：${esc(p.exam||'尚未设置')}<br>关联班型：${p.courseLinked?esc(p.courseLinked.name):'未关联'}</p></div><button class="secondary wide" style="margin-top:14px" data-action="open-demo">切换演示身份</button>`}else {title='今日挑战';body=`<div class="card"><b>建议完成一轮 5 题挑战</b><p class="sub">真实倒计时为 3 分钟。答题后将更新地图与本地学习记录。</p><button class="primary wide" data-action="start-recommended">开始推荐关卡</button></div>`} return shell(`<main class="screen"><h2>${title}</h2><p class="sub">${type==='growth'?'用真实的本地记录展示，不展示虚构的预测成绩。':'轻量学习任务，随时可以返回地图。'}</p>${body}<div class="bottom-action"><button class="ghost wide" data-action="enter-map">返回学习地图</button></div></main>`); }
function nextLevel(id){ const i=levels.findIndex(l=>l.id===id); return levels[Math.min(i+1,levels.length-1)].id; }
function render(){ const p=profile(); const view=transient.screen || (FORCE_WELCOME?'welcome':(p?.onboarded?'map':'welcome')); let html; if(view==='welcome')html=welcome(); else if(view==='assessment')html=assessment(); else if(view==='enrollment')html=enrollment(); else if(view==='diagnostic-intro')html=diagnosticIntro(); else if(view==='diagnostic')html=quizView('diagnostic'); else if(view==='diagnostic-result')html=diagnosticResult(); else if(view==='challenge')html=quizView('challenge'); else if(view==='challenge-result')html=challengeResult(); else if(view==='team')html=teamPage(); else if(view==='growth'||view==='today'||view==='settings')html=infoPage(view); else html=map(); app.innerHTML=html; }
function startQuiz(kind,levelId){ const questions=kind==='diagnostic'?questionSetFor('resp-basics'):questionSetFor(levelId); const q={questions,index:0,answers:{},startedAt:Date.now(),left:180,levelId}; if(kind==='diagnostic')transient.quiz=q;else{transient.challenge=q; startTimer();} transient.screen=kind; render(); }
let timerHandle=null;
function startTimer(){ clearInterval(timerHandle); timerHandle=setInterval(()=>{if(!transient.challenge||transient.screen!=='challenge')return; transient.challenge.left--; if(transient.challenge.left<=0){finishChallenge(true);return;} render();},1000); }
function finishDiagnostic(){ const q=transient.quiz; const correct=q.questions.filter(x=>q.answers[x.id]===x.answer).length; const wrong=q.questions.filter(x=>q.answers[x.id]!==x.answer).map(x=>x.point); const recommended=correct<=2?'resp-basics':correct<=4?'airway':'copd'; updateProfile(p=>{p.diagnostic={answers:q.answers,correct,wrongPoints:wrong,completedAt:new Date().toISOString(),recommended};p.onboarded=true;p.lastLevel=recommended;}); transient.screen='diagnostic-result';render(); }
function finishChallenge(timedOut=false){ clearInterval(timerHandle); const q=transient.challenge;if(!q)return; const correct=q.questions.filter(x=>q.answers[x.id]===x.answer).length; const used=Math.min(180,Math.max(1,Math.round((Date.now()-q.startedAt)/1000))); const accuracy=Math.round(correct/q.questions.length*100); const xp=correct*10+(timedOut?0:5); const status=correct===5?'mastered':correct>=3?'completed':'review'; const attempt={levelId:q.levelId,questions:q.questions,answers:q.answers,correct,accuracy,used,timedOut,completedAt:new Date().toISOString(),xp}; updateProfile(p=>{p.attempts.push({levelId:q.levelId,correct,accuracy,used,timedOut,completedAt:attempt.completedAt});p.progress[q.levelId]={status,best:Math.max(p.progress[q.levelId]?.best||0,correct),history:(p.progress[q.levelId]?.history||[]).length+1,lastPracticed:attempt.completedAt};p.xp+=xp;p.lastLevel=correct>=3?nextLevel(q.levelId):q.levelId;}); transient.lastResult={...attempt,xp};transient.challenge=null;transient.screen='challenge-result';render(); }
function openLevel(id){ const p=profile(), i=levels.findIndex(l=>l.id===id), status=statusFor(p,levels[i],i); if(status==='locked'){ alert('先完成前置学习任务，或在基础测试中获得更高的初始建议后即可解锁。');return; } startQuiz('challenge',id); }
document.addEventListener('click',e=>{const el=e.target.closest('[data-action]');if(!el)return;const a=el.dataset.action; if(a==='open-demo'){transient.modal=true;render()} else if(a==='close-demo'){transient.modal=false;render()} else if(a==='switch-account'){currentAccountId=el.dataset.id;transient={screen:null,assessmentStep:0,enrollmentLoading:true,selectedEnrollment:null,quiz:null,challenge:null,modal:false};clearInterval(timerHandle);render()} else if(a==='reset'){if(confirm('只重置当前演示身份的本地学习记录吗？')){const d=db();delete d.profiles[currentAccountId];save(d);transient={screen:null,assessmentStep:0,enrollmentLoading:true,selectedEnrollment:null,quiz:null,challenge:null,modal:false};render()}} else if(a==='start'){transient.screen='assessment';render()} else if(a==='choose-assessment'){if(el.getAttribute('aria-disabled')==='true')return;updateProfile(p=>p[el.dataset.key]=el.dataset.value);render()} else if(a==='next-assessment'){if(transient.assessmentStep<2){transient.assessmentStep++;render()}else{transient.screen='enrollment';transient.enrollmentLoading=true;render();setTimeout(()=>{transient.enrollmentLoading=false;render()},650)}} else if(a==='back-assessment'){transient.assessmentStep=Math.max(0,transient.assessmentStep-1);render()} else if(a==='select-enrollment'){transient.selectedEnrollment=el.dataset.id;render()} else if(a==='link-course'){const link=el.dataset.link==='yes', item=account().enrollments.find(x=>x.id===(transient.selectedEnrollment||account().enrollments[0].id));updateProfile(p=>{p.courseLinked=link?item:null;if(link&&item.exam===EXAM)p.exam=item.exam});transient.screen='diagnostic-intro';render()} else if(a==='diagnostic-intro'){transient.screen='diagnostic-intro';render()} else if(a==='begin-diagnostic'){startQuiz('diagnostic')} else if(a==='answer'){const qz=el.dataset.kind==='diagnostic'?transient.quiz:transient.challenge;qz.answers[qz.questions[qz.index].id]=Number(el.dataset.index);render()} else if(a==='quiz-prev'){const qz=el.dataset.kind==='diagnostic'?transient.quiz:transient.challenge;qz.index=Math.max(0,qz.index-1);render()} else if(a==='quiz-next'){const qz=el.dataset.kind==='diagnostic'?transient.quiz:transient.challenge;qz.index=Math.min(qz.questions.length-1,qz.index+1);render()} else if(a==='finish-quiz'){el.dataset.kind==='diagnostic'?finishDiagnostic():finishChallenge(false)} else if(a==='quit-challenge'){if(confirm('退出后本轮不会计入关卡完成或学习记录。确定退出吗？')){clearInterval(timerHandle);transient.challenge=null;transient.screen='map';render()}} else if(a==='enter-map'||a==='map'){clearInterval(timerHandle);transient.screen='map';render()} else if(a==='open-level'){openLevel(el.dataset.id)} else if(a==='today'||a==='growth'||a==='settings'){transient.screen=a;render()} else if(a==='start-recommended'){const p=profile();openLevel(p.diagnostic?.recommended||'resp-basics')} });
render();

// 每道答对的题目都会给出即时、友好的正向反馈；题号决定文案，重绘页面时不会闪烁变化。
function answerFeedback(question, answer){
  const right=answer===question.answer;
  const encouragements=['太棒了！','答得很稳！','做得好，继续保持！','这一题拿下啦！','很好，你正在向上攀登！'];
  const seed=[...question.id].reduce((total,char)=>total+char.charCodeAt(0),0);
  const encouragement=encouragements[seed%encouragements.length];
  return `<div class="feedback ${right?'right':'wrong'}"><b>${right?`✨ ${encouragement}`:`正确答案：${'ABCD'[question.answer]}. ${esc(question.options[question.answer])}`}</b><br>${esc(question.explanation)}</div>`;
}

function crouchingFox(){ return `<img class="crouching-fox" src="assets/xiaozhao-crouching-cutout.png" alt="小昭在当前关卡旁为你加油" />`; }
// 地图节点保留视觉卡片形式，同时补充键盘可访问性。
function makeMapNodesAccessible(){
  app.querySelectorAll('.node[data-action]').forEach(node=>{
    node.setAttribute('role','button');
    node.setAttribute('tabindex','0');
  });
  // 模态层阻止冒泡以免点击空白关闭；这里给身份按钮直接绑定操作。
  app.querySelectorAll('.modal [data-action="switch-account"]').forEach(node=>{
    if(node.dataset.wired) return;
    node.dataset.wired='true';
    node.addEventListener('click',()=>{
      currentAccountId=node.dataset.id;
      transient={screen:null,assessmentStep:0,enrollmentLoading:true,selectedEnrollment:null,quiz:null,challenge:null,modal:false};
      clearInterval(timerHandle); render();
    });
  });
  app.querySelectorAll('.modal [data-action="reset"]').forEach(node=>{
    if(node.dataset.wired) return;
    node.dataset.wired='true';
    node.addEventListener('click',()=>{
      if(!confirm('只重置当前演示身份的本地学习记录吗？')) return;
      const data=db(); delete data.profiles[currentAccountId]; save(data);
      transient={screen:null,assessmentStep:0,enrollmentLoading:true,selectedEnrollment:null,quiz:null,challenge:null,modal:false};
      clearInterval(timerHandle); render();
    });
  });
}
new MutationObserver(makeMapNodesAccessible).observe(app,{childList:true,subtree:true});
document.addEventListener('keydown',event=>{
  if((event.key==='Enter'||event.key===' ') && event.target.matches('.node[data-action]')){
    event.preventDefault(); event.target.click();
  }
});
makeMapNodesAccessible();

// 小昭透明抠图版本自然叠在渐变学习场景上。
function fox(size=''){ return `<img class="fox ${size}" src="assets/zhaozhao-fox-cutout.png" alt="小昭，小熊猫学习伙伴" />`; }
render();

// 错题记录与结算：不假设题目数量固定为 5，始终从本轮题集计算分母。
function wrongQuestionRecords(questions, answers){
  return questions.filter(question=>answers[question.id]!==question.answer).map(question=>{
    const selectedIndex=answers[question.id];
    return {
      questionId:question.id,
      knowledgePoint:question.point,
      question:question.text,
      selectedAnswer:selectedIndex===undefined?'未作答':`${'ABCD'[selectedIndex]}. ${question.options[selectedIndex]}`,
      correctAnswer:`${'ABCD'[question.answer]}. ${question.options[question.answer]}`,
      explanation:question.explanation
    };
  });
}
function answerFeedback(question, answer){
  const right=answer===question.answer;
  const encouragements=['太棒了！','答得很稳！','做得好，继续保持！','这一题拿下啦！','很好，你正在向上攀登！'];
  const seed=[...question.id].reduce((total,char)=>total+char.charCodeAt(0),0);
  const encouragement=encouragements[seed%encouragements.length];
  const message=right?`✨ ${encouragement}`:`正确答案：${'ABCD'[question.answer]}. ${esc(question.options[question.answer])}`;
  return `<div class="feedback ${right?'right':'wrong'}"><b>${message}</b><br>${esc(question.explanation)}</div>`;
}
function reviewCards(records){
  if(!records.length) return '';
  return `<section class="reason"><p class="step-label">本次错题记录</p>${records.map(record=>`<div class="card" style="margin:10px 0"><b>${esc(record.knowledgePoint)} · ${esc(record.question)}</b><p class="sub" style="margin:8px 0 4px">你的答案：${esc(record.selectedAnswer)}</p><p class="sub" style="margin:0 0 4px">正确答案：${esc(record.correctAnswer)}</p><p class="meta" style="margin:0">${esc(record.explanation)}</p></div>`).join('')}</section>`;
}
function diagnosticResult(){
  const diagnostic=profile().diagnostic;
  const text=diagnostic.correct/diagnostic.total<=.4?'你的基础可能还有可以巩固的地方，我们先从几个重点知识点开始吧！':diagnostic.correct/diagnostic.total<1?'你的基础不错，先在巩固关卡中把关键知识点练得更稳。':'这次表现很稳！可以从进阶挑战开始，同时保留自主复习空间。';
  return shell(`<main class="screen"><div class="result-hero"><div class="result-mark">🧭</div><p class="eyebrow">初步学习建议</p><h2>找到你的冒险起点</h2><p class="score">${diagnostic.correct}<span> / ${diagnostic.total}</span></p><p class="sub">答对 ${diagnostic.correct} 题 / 共 ${diagnostic.total} 题 · 正确率 ${diagnostic.accuracy}%</p></div><div class="card"><b>${text}</b><p class="sub" style="margin:9px 0 0">推荐：${levelById(diagnostic.recommended).title}。后续将根据练习表现继续调整。</p></div>${reviewCards(diagnostic.wrongQuestions)}<div class="reason"><span class="tag">规则推荐</span><p class="sub">依据：自评、备考阶段、本轮实际答对题数和错题知识点。未接入真实 AI 模型。</p></div><div class="bottom-action"><button class="primary wide" data-action="enter-map">进入登山地图</button></div></main>`);
}
function challengeResult(){
  const attempt=transient.lastResult;
  const weak=[...new Set(attempt.wrongQuestions.map(item=>item.knowledgePoint))];
  const next=nextLevel(attempt.levelId);
  return shell(`<main class="screen"><div class="result-hero"><div class="result-mark">${attempt.correct/attempt.total>=.8?'🎉':'🌱'}</div><p class="eyebrow">挑战结算</p><h2>${attempt.timedOut?'时间到，已为你结算':'完成一段有效练习！'}</h2><p class="score">${attempt.correct}<span> / ${attempt.total}</span></p><p class="sub">答对 ${attempt.correct} 题 / 共 ${attempt.total} 题 · 正确率 ${attempt.accuracy}% · ${attempt.timedOut?'按已提交答案计算':`耗时 ${formatTime(attempt.used)}`}</p></div><div class="result-grid"><div class="stat"><b>+${attempt.xp}</b><small>获得经验</small></div><div class="stat"><b>${attempt.accuracy}%</b><small>本次正确率</small></div><div class="stat"><b>${attempt.used}s</b><small>完成耗时</small></div></div><div class="card"><b>${weak.length?'建议复习：'+esc(weak.join('、')):'全部答对，继续保持！'}</b><p class="sub" style="margin:8px 0 0">${attempt.correct/attempt.total>=.6?`下一步可以挑战「${levelById(next).title}」。`:'先回顾错题中的正确答案，再来一次也很好。'}</p></div>${reviewCards(attempt.wrongQuestions)}<div class="bottom-action"><button class="primary wide" data-action="enter-map">返回登山地图</button></div></main>`);
}
function finishDiagnostic(){
  const quiz=transient.quiz;
  const total=quiz.questions.length;
  const correct=quiz.questions.filter(question=>quiz.answers[question.id]===question.answer).length;
  const wrongQuestions=wrongQuestionRecords(quiz.questions,quiz.answers);
  const rate=correct/total;
  const recommended=rate<=.4?'resp-basics':rate<1?'airway':'copd';
  updateProfile(profile=>{profile.diagnostic={answers:quiz.answers,total,correct,accuracy:Math.round(rate*100),wrongPoints:wrongQuestions.map(item=>item.knowledgePoint),wrongQuestions,completedAt:new Date().toISOString(),recommended};profile.onboarded=true;profile.lastLevel=recommended;});
  transient.screen='diagnostic-result'; render();
}
function finishChallenge(timedOut=false){
  clearInterval(timerHandle);
  const quiz=transient.challenge;if(!quiz)return;
  const total=quiz.questions.length;
  const correct=quiz.questions.filter(question=>quiz.answers[question.id]===question.answer).length;
  const wrongQuestions=wrongQuestionRecords(quiz.questions,quiz.answers);
  const used=Math.min(180,Math.max(1,Math.round((Date.now()-quiz.startedAt)/1000)));
  const accuracy=Math.round(correct/total*100);
  const xp=correct*10+(timedOut?0:5);
  const status=correct===total?'mastered':correct/total>=.6?'completed':'review';
  const attempt={levelId:quiz.levelId,questions:quiz.questions,answers:quiz.answers,total,correct,accuracy,wrongQuestions,used,timedOut,completedAt:new Date().toISOString(),xp};
  updateProfile(profile=>{profile.attempts.push({levelId:quiz.levelId,total,correct,accuracy,wrongQuestions,used,timedOut,completedAt:attempt.completedAt});profile.progress[quiz.levelId]={status,best:Math.max(profile.progress[quiz.levelId]?.best||0,correct),history:(profile.progress[quiz.levelId]?.history||[]).length+1,lastPracticed:attempt.completedAt};profile.xp+=xp;profile.lastLevel=correct/total>=.6?nextLevel(quiz.levelId):quiz.levelId;});
  transient.lastResult=attempt;transient.challenge=null;transient.screen='challenge-result';render();
}

// 普通学员地图：从底部营地向上攀登；课程身份只在后续版本改变路线内容，不改变这一基础入口。
var LEVEL_REWARDS = Object.freeze({
  'resp-basics': 20,
  airway: 25,
  copd: 30,
  review: 20
});

function map(){
  const profileData=profile();
  const recommended=profileData.diagnostic?.recommended || 'resp-basics';
  const currentId=profileData.lastLevel || recommended;
  const completedCount=levels.filter((level,index)=>{
    const status=statusFor(profileData,level,index);
    return status==='completed';
  }).length;
  const route=levels.map((level,index)=>({level,index,status:statusFor(profileData,level,index)})).reverse();
  return shell(`<main class="map-screen summit-screen">
    <section class="summit-hero">
      <div class="summit-topline"><span class="summit-kicker">小昭陪你向上走</span><span class="points-pill">🏔 ${profileData.xp} 登峰积分</span></div>
      <h2>呼吸系统 · 攀登路线</h2>
      <p>完成一段练习，就离山顶更近一点。</p>
      <div class="summit-progress" aria-label="已完成 ${completedCount} 个关卡"><span style="width:${Math.max(8, completedCount / levels.length * 100)}%"></span></div>
      <div class="reward-rule"><span>答对 1 题 +10</span><i></i><span>完成挑战 +5</span><i></i><span>首次通关额外 +20</span></div>
    </section>
    <section class="summit-route" aria-label="从基础营地向上攀登的学习地图">
      <div class="summit-peak"><span>⛰️</span><b>呼吸系统山顶</b><small>完成所有路线后到达</small></div>
      <div class="summit-trail" aria-hidden="true"></div>
      ${route.map(({level,index,status},routeIndex)=>{
        const isCurrent=level.id===currentId && status!=='locked';
        const stateIcon=status==='locked'?'🔒':status==='completed'?'✓':status==='review'?'↻':level.icon;
        const stateText=isCurrent?'当前可练':statusName(status);
        return `<article class="summit-stage stage-${routeIndex+1} ${status} ${isCurrent?'is-current':''}">
          <div class="stage-copy"><span class="stage-number">第 ${index+1} 站</span><b>${esc(level.title)}</b><small>${esc(level.subtitle)}</small><em>首次通关 +${LEVEL_REWARDS?.[level.id]||20} 积分</em></div>
          <button class="summit-node ${status}" data-action="open-level" data-id="${level.id}" aria-label="${level.title}，${stateText}">
            <span class="node-state">${stateIcon}</span><span class="node-label">${stateText}</span>
          </button>
          ${isCurrent?`<div class="climber-fox">${crouchingFox()}</div>`:''}
        </article>`;
      }).join('')}
      <div class="summit-base"><span>🏕️</span><b>基础营地</b><small>从这里开始你的第一轮练习</small></div>
    </section>
    <section class="public-route-note"><span>🌱</span><div><b>所有学员可见的基础路线</b><p>先完成公开关卡；课程关联、专属路线等权益将在后续身份版本中补充。</p><button class="social-entry" data-action="team">👥 看看学习伙伴模式</button></div></section>
  </main><nav class="bottom-nav" aria-label="主导航"><button class="active" data-action="map">🗺️<span>学习地图</span></button><button data-action="today">⚡<span>今日挑战</span></button><button data-action="growth">🌱<span>学习成长</span></button><button data-action="settings">⚙️<span>设置</span></button></nav>`);
}

function teamPage(){
  return shell(`<main class="screen social-screen"><p class="eyebrow">学习伙伴 · 开发规划中</p><h2>和朋友一起，坚持得更轻松</h2><p class="sub">这里先展示未来的组队和加好友方式；当前不会发送邀请、创建真实小队，或展示虚假的在线数据。</p><section class="social-hero-card"><span class="social-hero-icon">👥</span><div><b>同一座山，结伴向上</b><p>你们完成各自的练习，共同点亮小队的登山旗帜。</p></div></section><section class="social-card"><span class="social-icon">🤝</span><div><span class="tag">好友挑战</span><h3>添加好友后，一起完成同一题组</h3><p>正式版会使用好友学习码与双方确认机制。只比较完成情况与个人进步，不公开羞辱性排名。</p><button class="secondary social-button" data-action="social-demo" data-mode="friend">体验添加好友流程</button></div></section><section class="social-card"><span class="social-icon">⛺</span><div><span class="tag">学习小队</span><h3>2–5 人共建一段登山目标</h3><p>每位成员完成有效练习，就为小队贡献一面登山旗；可设置共同周目标与温和提醒。</p><button class="secondary social-button" data-action="social-demo" data-mode="team">查看组队机制</button></div></section><div class="notice info">当前为本地 MVP 说明页：还没有账号关系、邀请消息、实时同步或排行榜服务。</div><div class="bottom-action"><button class="primary wide" data-action="enter-map">返回登山地图</button></div></main>`);
}

document.addEventListener('click',event=>{
  const target=event.target.closest('[data-action]');
  if(!target)return;
  if(target.dataset.action==='team'){transient.screen='team';render();}
  if(target.dataset.action==='social-demo'){
    const mode=target.dataset.mode==='friend'?'添加好友':'学习小队';
    alert(`${mode}将在接入账号、好友关系与邀请确认后开放。当前页面仅展示交互方案，不会创建真实社交关系。`);
  }
});

function finishChallenge(timedOut=false){
  clearInterval(timerHandle);
  const quiz=transient.challenge;if(!quiz)return;
  const total=quiz.questions.length;
  const correct=quiz.questions.filter(question=>quiz.answers[question.id]===question.answer).length;
  const wrongQuestions=wrongQuestionRecords(quiz.questions,quiz.answers);
  const used=Math.min(180,Math.max(1,Math.round((Date.now()-quiz.startedAt)/1000)));
  const accuracy=Math.round(correct/total*100);
  const passed=correct/total>=.6;
  const status=correct===total?'mastered':passed?'completed':'review';
  let firstClearBonus=0;
  updateProfile(profileData=>{
    const previous=profileData.progress[quiz.levelId];
    firstClearBonus=passed&&!previous?.rewardClaimed ? LEVEL_REWARDS[quiz.levelId]||20 : 0;
    const basePoints=correct*10+(timedOut?0:5);
    const earnedPoints=basePoints+firstClearBonus;
    const attempt={levelId:quiz.levelId,questions:quiz.questions,answers:quiz.answers,total,correct,accuracy,wrongQuestions,used,timedOut,completedAt:new Date().toISOString(),basePoints,firstClearBonus,earnedPoints};
    profileData.attempts.push({levelId:quiz.levelId,total,correct,accuracy,wrongQuestions,used,timedOut,completedAt:attempt.completedAt,earnedPoints});
    profileData.progress[quiz.levelId]={status,best:Math.max(previous?.best||0,correct),history:(previous?.history||[]).length+1,lastPracticed:attempt.completedAt,rewardClaimed:previous?.rewardClaimed||passed};
    profileData.xp+=earnedPoints;
    profileData.lastLevel=passed?nextLevel(quiz.levelId):quiz.levelId;
    transient.lastResult=attempt;
  });
  transient.challenge=null;transient.screen='challenge-result';render();
}

function challengeResult(){
  const attempt=transient.lastResult;
  const weak=[...new Set(attempt.wrongQuestions.map(item=>item.knowledgePoint))];
  const next=nextLevel(attempt.levelId);
  const rewardNote=attempt.firstClearBonus?`含首次通关奖励 +${attempt.firstClearBonus}`:'答题积分已计入登峰积分';
  return shell(`<main class="screen"><div class="result-hero"><div class="result-mark">${attempt.correct/attempt.total>=.8?'🎉':'🌱'}</div><p class="eyebrow">挑战结算</p><h2>${attempt.timedOut?'时间到，已为你结算':'完成一段有效练习！'}</h2><p class="score">${attempt.correct}<span> / ${attempt.total}</span></p><p class="sub">答对 ${attempt.correct} 题 / 共 ${attempt.total} 题 · 正确率 ${attempt.accuracy}% · ${attempt.timedOut?'按已提交答案计算':`耗时 ${formatTime(attempt.used)}`}</p></div><div class="result-grid"><div class="stat"><b>+${attempt.earnedPoints}</b><small>登峰积分</small></div><div class="stat"><b>${attempt.accuracy}%</b><small>本次正确率</small></div><div class="stat"><b>${attempt.used}s</b><small>完成耗时</small></div></div><div class="notice success">${rewardNote}</div><div class="card"><b>${weak.length?'建议复习：'+esc(weak.join('、')):'全部答对，继续保持！'}</b><p class="sub" style="margin:8px 0 0">${attempt.correct/attempt.total>=.6?`下一步可以挑战「${levelById(next).title}」。`:'先回顾错题中的正确答案，再来一次也很好。'}</p></div>${reviewCards(attempt.wrongQuestions)}<div class="bottom-action"><button class="primary wide" data-action="enter-map">返回登山地图</button></div></main>`);
}

render();
