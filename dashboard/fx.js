/* 教学管理一体化平台工作台，数据仅用于本地预览。 */
(function (N) {
  'use strict';
  const $ = (s, root=document) => root.querySelector(s);
  const $$ = (s, root=document) => Array.from(root.querySelectorAll(s));
  const ic = N.icon;
  const NAV = [
    { t: '工作台', i: 'layout', open: true, items: [['首页', 0, 1], ['待办审批', 23], ['我的申请'], ['消息通知', 5], ['会议纪要']] },
    { t: '教学运行', i: 'calendar', open: true, items: [['教学任务管理'], ['课时统计'], ['调停课审批', 6], ['授课计划与教案'], ['教学督导检查'], ['教学事故认定']] },
    { t: '教材管理', i: 'book', items: [['教材书目库'], ['教材选用征订'], ['教材选用审查']] },
    { t: '教研与经费', i: 'briefcase', items: [['教改项目管理'], ['项目评审管理']] },
    { t: '竞赛管理', i: 'trophy', items: [['学生竞赛申报'], ['竞赛审批认定']] },
    { t: '技能鉴定', i: 'shield', items: [['鉴定批次管理']] },
    { t: '师资与绩效', i: 'award', items: [['教师画像']] },
    { t: '学业服务', i: 'graduation', items: [['课表与考试']] },
    { t: '系统管理', i: 'settings', items: [['流程配置']] }
  ];
  const KPI = [
    { l: '本学期教学任务', v: 1286, u: '门次', t: '+8.2%', up: 1, s: '较上学期', i: 'calendar', c: 'linear-gradient(135deg,#0ea5e9,#2563eb)', cs: 'rgba(37,99,235,.7)', k: '#0ea5e9', pts: [8, 12, 10, 16, 14, 20, 18, 26] },
    { l: '待我审批', v: 23, u: '项', t: '5 项超时', up: 0, s: '平均等待 1.3 天', i: 'stamp', c: 'linear-gradient(135deg,#fb7185,#e11d48)', cs: 'rgba(225,29,72,.6)', k: '#f43f5e', pts: [14, 10, 18, 12, 20, 16, 24, 22] },
    { l: '授课计划提交率', v: 92.4, d: 1, u: '%', t: '+4.1%', up: 1, s: '较上周', i: 'clip', c: 'linear-gradient(135deg,#2dd4bf,#0d9488)', cs: 'rgba(13,148,136,.6)', k: '#14b8a6', pts: [6, 9, 12, 14, 17, 19, 22, 24] },
    { l: '教学督导检查', v: 148, u: '次', t: '+12', up: 1, s: '本月新增', i: 'eye', c: 'linear-gradient(135deg,#a78bfa,#6366f1)', cs: 'rgba(99,102,241,.7)', k: '#8b5cf6', pts: [10, 14, 11, 15, 19, 16, 21, 25] }
  ];
  const TODOS = [
    { cat: '教学任务', t: '机车学院 2026–2027-1 教学任务导入（V3）', who: '李老师', at: '10 分钟前', i: 'upload', c: '#0ea5e9', file: 0 },
    { cat: '调停课', t: '《电力机车控制》第 17 周调课申请', who: '王老师', at: '42 分钟前', i: 'swap', c: '#f59e0b' },
    { cat: '教学任务', t: '运输学院 授课计划与教案汇总（第 2 批）', who: '赵老师', at: '1 小时前', i: 'clip', c: '#14b8a6' },
    { cat: '督导', t: '第 15 周教学督导检查报告（供电学院）', who: '孙老师', at: '昨天 16:20', i: 'eye', c: '#8b5cf6' },
    { cat: '调停课', t: '《铁道信号基础》停课申请（公差）', who: '刘老师', at: '昨天 11:05', i: 'swap', c: '#f59e0b' }
  ];
  const MODS = [['教学运行', '任务·调停课·督导', 'calendar', '#0ea5e9', 29], ['教材管理', '选用·征订·发放', 'book', '#14b8a6', 4], ['教研与经费', '项目·评审·报销', 'briefcase', '#6366f1', 7], ['竞赛管理', '申报·认定·归档', 'trophy', '#f59e0b', 2], ['技能鉴定', '批次·报名·证书', 'shield', '#10b981', 0], ['师资与绩效', '画像·培训·业绩', 'award', '#8b5cf6', 1], ['学业服务', '课表·考试·成绩', 'graduation', '#f43f5e', 0], ['系统管理', '组织·权限·流程', 'settings', '#64748b', 0]];
  const COLS = [['机车学院', 88, 85, 6120], ['运输学院', 81, 85, 5480], ['供电学院', 76, 80, 4930], ['通信信号学院', 72, 80, 4210], ['机电学院', 64, 75, 3870]];
  const ROWS = [
    ['教学任务导入_机车学院', 'XLSX', '教学任务管理', '机车学院', '审批中', 'V3', '12-21 15:58'],
    ['第17周调课申请单', 'DOCX', '调停课审批', '运输学院', '待审批', 'V1', '12-21 15:26'],
    ['授课计划汇总_第2批', 'XLSX', '授课计划与教案', '运输学院', '已通过', 'V2', '12-21 14:40'],
    ['第15周督导检查报告', 'PDF', '教学督导检查', '供电学院', '已通过', 'V1', '12-20 16:20'],
    ['教学事故认定书_2026-07', 'DOCX', '教学事故认定', '机电学院', '已退回', 'V2', '12-19 09:12']
  ];

  const nav=$('#nav'), search=$('#nav-q');
  const destinations={'首页':'hero','待办审批':'review','教学任务管理':'files','课时统计':'hours'};
  function scrollToPanel(id) {
    $('#'+id).scrollIntoView({block:'start'});
  }
  nav.innerHTML=NAV.map(group=>`
    <div class="nv-nav-group${group.open?' is-open':''}">
      <button class="nv-nav-mod" aria-expanded="${!!group.open}"><span class="nv-nav-ic">${ic(group.i)}</span>${group.t}<i class="nv-nav-chev" data-nv-icon="chevronRight"></i></button>
      <div class="nv-nav-subs"><div>${group.items.map(([name,count,active])=>`
        <button class="nv-nav-item${active?' is-active':''}" data-menu="${name}">${name}${count?`<span class="nv-count" ${name==='待办审批'?'data-pending':''}>${count}</span>`:''}</button>`).join('')}
      </div></div>
    </div>`).join('');
  nav.addEventListener('nv:navigate',e=>{
    const item=e.detail.item, name=item.dataset.menu, group=item.closest('.nv-nav-group');
    $('#crumb-group').textContent=$('.nv-nav-mod',group).textContent.trim();
    $('#crumb-current').textContent=name;
    $('.nv-crumb-ic').innerHTML=$('.nv-nav-ic',group).innerHTML;
    if(destinations[name])scrollToPanel(destinations[name]);
    else N.toast({title:name,desc:'工作台预览仅演示菜单切换',type:'info'});
  });
  nav.addEventListener('click',e=>{
    const mod=e.target.closest('.nv-nav-mod');
    if(mod)mod.setAttribute('aria-expanded',String(!mod.parentElement.classList.contains('is-open')));
  });
  let openBeforeSearch;
  search.oninput=()=>{
    const q=search.value.trim(),groups=$$('.nv-nav-group',nav);
    if(q&&!openBeforeSearch)openBeforeSearch=groups.map(g=>g.classList.contains('is-open'));
    groups.forEach((group,i)=>{
      const mod=$('.nv-nav-mod',group);
      const matchesGroup=mod.textContent.includes(q);
      $$('.nv-nav-item',group).forEach(item=>item.hidden=!matchesGroup&&!item.dataset.menu.includes(q));
      group.hidden=!$('.nv-nav-item:not([hidden])',group);
      if(q||openBeforeSearch){
        const expand=q?!group.hidden:openBeforeSearch[i]||!!$('.is-active',group);
        group.classList.toggle('is-open',expand);
        mod.setAttribute('aria-expanded',String(expand));
      }
    });
    if(!q)openBeforeSearch=null;
    $('#nav-empty').hidden=groups.some(g=>!g.hidden);
    nav.scrollTop=0;
    N.refresh();
  };
  nav.addEventListener('transitionend',e=>{if(e.propertyName==='grid-template-rows')N.refresh();});
  $('#main').onscroll=()=>$('#topbar').classList.toggle('is-scrolled',$('#main').scrollTop>8);
  $$('[data-scroll]').forEach(btn=>btn.onclick=()=>scrollToPanel(btn.dataset.scroll));

  $('#kpis').innerHTML=KPI.map((k,i)=>`
    <div class="nv-card nv-kpi nv-tilt nv-spot nv-reveal" style="--c:${k.c};--cs:${k.cs};--d:${i*.07}s">
      <div class="nv-kpi-top"><div><div class="nv-kpi-label">${k.l}</div>
        <div class="nv-kpi-value"><span data-nv-count="${k.v}" data-dec="${k.d||0}" ${i===1?'data-pending':''}>0</span><small>${k.u}</small></div></div>
        <span class="nv-kpi-icon">${ic(k.i)}</span></div>
      <div class="nv-kpi-foot"><span class="nv-trend ${k.up?'is-up':'is-down'}">${k.up?'↑ ':'● '}${k.t}</span>${k.s}</div>
      <div class="nv-spark" data-nv-spark="${k.pts.join(',')}" data-color="${k.k}"></div>
    </div>`).join('');
  N.moduleTiles($('#tiles'),{
    items:MODS.map(([name,desc,icon,color,count])=>({name,desc,icon,color,count})),
    onSelect(item){
      search.value='';search.oninput();
      const group=$$('.nv-nav-group',nav)[NAV.findIndex(g=>g.t===item.name)];
      if(!group.classList.contains('is-open'))$('.nv-nav-mod',group).click();
      $('.nv-nav-item',group).focus({preventScroll:true});
      group.scrollIntoView({block:'nearest'});
      N.toast({title:item.name,desc:item.desc,type:'info'});
    }
  });
  $('#bars').innerHTML=COLS.map(([name,pct,target])=>`<div class="bar-row">
    <span>${name}</span><div class="nv-progress ${pct>=target?'is-success':'is-running'}" role="progressbar" tabindex="0" aria-label="${name}课时完成率" aria-valuenow="${pct}" aria-valuetext="${pct}%，目标 ${target}%" style="--p:${pct}%;--t:${target}%"><i></i><em data-target="${target}%"></em></div><b>${pct}%</b></div>`).join('');
  function renderFlow(){
    const state=ROWS[0][4], approved=state==='已通过', rejected=state==='已退回';
    const nodes=[
      ['学院提交','李老师 · 已提交','send','is-done'],
      ['教务科审核','周老师 · 已通过','check','is-done'],
      ['教务处长审批',state,'stamp',approved?'is-done':rejected?'is-reject':'is-current'],
      ['归档生效',approved?'已归档':'待开始','archive',approved?'is-done':'']
    ];
    $('#flow-nodes').innerHTML=nodes.map(([name,desc,icon,cls])=>`
      <div class="nv-flow-node ${cls}"><div class="nv-disc"><span>${ic(icon)}</span></div><b>${name}</b><small>${desc}</small></div>`).join('');
    if(approved||rejected)$('#flow-state').innerHTML=`审批结果<b>${state}</b>`;
  }
  $('#replay-flow').onclick=()=>N.flowPlay($('.nv-flow'));
  const tones={'审批中':'primary','待审批':'warning','已通过':'success','已退回':'danger'};
  const status=state=>`<span class="nv-status nv-${tones[state]}">${state}</span>`;
  const badge=ext=>`<i class="nv-fext" data-ext="${ext}">${ext}</i>`;
  const fileName=r=>r[0]+'.'+r[1].toLowerCase();
  function renderRows(){
    const q=$('#file-query').value.trim().toLowerCase(), filter=$('#file-state').value;
    $('#rows').innerHTML=ROWS.map((r,i)=>{
      if((filter&&filter!==r[4])||!(fileName(r)+' '+r[3]).toLowerCase().includes(q))return '';
      return `<tr>
        <td><div class="nv-file">${badge(r[1])}<div class="nv-file-meta"><b>${fileName(r)}</b><small>${120+i*37} KB</small></div></div></td>
        <td>${r[2]}</td><td>${r[3]}</td><td>${status(r[4])}</td>
        <td><span class="nv-tag nv-neutral">${r[5]}</span></td><td class="nv-muted">${r[6]}</td>
        <td class="nv-col-act"><button class="nv-btn nv-btn-text nv-btn-sm" data-action="view" data-open="r${i}">查看详情</button></td></tr>`;
    }).join('')||'<tr><td colspan="7" class="na-empty">没有匹配的结果文件</td></tr>';
  }
  $('#file-query').oninput=renderRows;
  $('#file-state').onchange=renderRows;
  let category='全部';
  function renderTodos(){
    $('#todos').innerHTML=TODOS.map((task,i)=>{
      if(task.done||(category!=='全部'&&task.cat!==category))return '';
      return `<div class="todo" style="--tone:${task.c}">
        <span class="todo-icon">${ic(task.i)}</span>
        <div class="todo-text"><b title="${task.t}">${task.t}</b>
          <small><span class="nv-tag">${task.cat}</span>${task.who} · ${task.at}</small></div>
        <div class="todo-actions">
          <button class="nv-btn nv-btn-sm" data-open="${i}">查看</button>
          <button class="nv-btn nv-btn-sm nv-btn-primary" data-approve="${i}">通过</button>
        </div></div>`;
    }).join('')||'<div class="na-empty">暂无待办</div>';
  }
  $('#seg').addEventListener('nv:change',e=>{category=e.detail.value;renderTodos();});
  function decide(task,row,decision,comment){
    const state=decision==='同意'?'已通过':'已退回';
    if(task){
      task.done=true;
      renderTodos();
      const pending=KPI[1].v-TODOS.filter(t=>t.done).length;
      $$('[data-pending]').forEach(el=>{
        if(el.hasAttribute('data-nv-count')){
          // 首屏计数动画可能还未结束，替换数字避免被动画写回。
          const value=document.createElement('span');
          value.dataset.pending='';value.textContent=pending;el.replaceWith(value);
        }else el.textContent=pending;
      });
    }
    if(row){
      row[4]=state;
      row.comment=comment;
      renderRows();
      if(row===ROWS[0]){renderFlow();N.flowPlay($('.nv-flow'));}
    }
    N.toast({title:state,desc:'本地演示 · '+(task?.t||row[0]),type:decision==='同意'?'success':'info'});
  }


  const dialog=$('#overlay'),body=$('#m-body'),footer=$('.nv-modal-foot',dialog);
  function openModal(key){
    const isFile=key.startsWith('r');
    const task=isFile?TODOS.find(t=>t.file===Number(key.slice(1))):TODOS[Number(key)];
    const row=isFile?ROWS[Number(key.slice(1))]:ROWS[task.file];
    const title=isFile?row[0]:task.t;
    const state=row?.[4]||'待审批',pending=state==='待审批'||state==='审批中';
    const ext=row?.[1]||'XLSX';
    dialog.classList.remove('na-import-dialog');
    $('#m-title').innerHTML=ic('file')+title;
    body.innerHTML=`<h4 class="nv-section-title">基本信息</h4>
      <div class="nv-desc">
        <div>功能<b>${row?.[2]||task.cat}</b></div><div>提交学院<b>${row?.[3]||'—'}</b></div>
        <div>版本<b>${row?.[5]||'—'}</b></div><div>提交人<b>${task?.who||'—'}</b></div>
        <div>提交时间<b>${row?.[6]||task.at}</b></div><div>状态<b>${status(state)}</b></div>
      </div>
      <h4 class="nv-section-title">结果文件</h4>
      <div class="attachment">${badge(ext)}<b>${row?fileName(row):title+'.xlsx'}</b>
        <button class="nv-btn nv-btn-sm" data-nv-toast="文件预览|示例记录未附原始文件|info">${ic('eye')}预览</button>
        <button class="nv-btn nv-btn-sm" data-nv-toast="文件下载|示例记录未附原始文件|info">${ic('download')}下载</button>
      </div>
      <h4 class="nv-section-title">审批记录</h4>
      <ol class="nv-timeline">
        <li class="nv-tl is-done"><b>${task?.who||row[3]}</b> 提交结果文件</li>
        ${row===ROWS[0]?'<li class="nv-tl is-done"><b>周老师</b> 教务科审核通过 · 数据与排课结果一致</li>':''}
        <li class="nv-tl ${pending?'is-current':state==='已退回'?'is-reject':'is-done'}"><b>${row===ROWS[0]?'教务处长 ':''}${state}</b></li>
      </ol>`;
    footer.innerHTML='<button class="nv-btn" data-nv-close>关闭</button>';
    if(row?.comment){
      const note=document.createElement('p');
      note.className='nv-tl-note';note.textContent=row.comment;
      $('.nv-tl:last-child',body).append(note);
    }
    if(pending){
      const approval=document.createElement('div');
      approval.className='na-approval';body.append(approval);
      N.academic.approval(approval,{footer,onSubmit:result=>{
        N.close(dialog,true);decide(task,row,result.decision,result.comment);
      }});
    }
    N.open(dialog);
  }
  $('#main').addEventListener('click',e=>{
    const open=e.target.closest('[data-open]'),approve=e.target.closest('[data-approve]');
    if(open)openModal(open.dataset.open);
    if(approve){
      const task=TODOS[Number(approve.dataset.approve)];
      decide(task,ROWS[task.file],'同意');
    }
  });
  $('#task-import').onclick=()=>{
    dialog.classList.add('na-import-dialog');
    $('#m-title').innerHTML=ic('upload')+'导入教学任务 · 课程清单示例';
    body.innerHTML='<div class="na-import" data-example></div>';
    footer.replaceChildren();
    N.academic.importer($('.na-import',body));
    N.open(dialog);
    $('.na-import-drop',body).focus({preventScroll:true});
  };

  renderTodos();renderFlow();renderRows();
  window.__fx={openModal,toast:N.toast};
})(window.Nova);
