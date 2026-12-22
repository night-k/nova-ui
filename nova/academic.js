/* Nova UI · 教务扩展。组件以挂载容器为边界，示例数据可替换。 */
(function (N) {
  'use strict';
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const options = items => items.map(x=>`<option>${esc(x)}</option>`).join('');
  const button = (text,action,kind='',ic='') => `<button type="button" class="nv-btn ${kind}" data-action="${action}">${ic?N.icon(ic):''}${text}</button>`;
  const emit = (root, value) => root.dispatchEvent(new CustomEvent('nv:change',{bubbles:true,detail:{value}}));
  const demoPeople = ['王老师','李老师','赵老师','孙老师','陈老师','周老师'];
  const org = {'机电工程学院':{'机械制造专业':['机械 1 班','机械 2 班']},'轨道交通学院':{'轨道交通信号专业':['信号 1 班','信号 2 班']},'电气工程学院':{'电气自动化专业':['电气 1 班']}};
  function layer(title,body,ok,submit,drawer=false) {
    const el = document.createElement('div');
    el.className='nv-overlay'+(drawer?' is-drawer':'');
    el.innerHTML=`<div class="${drawer?'nv-drawer':'nv-modal'}">
      <div class="nv-modal-head"><h3>${esc(title)}</h3><button class="nv-btn nv-btn-icon nv-btn-text" data-nv-close>${N.icon('x')}</button></div>
      <div class="nv-modal-body">${body}</div>
      <div class="nv-modal-foot"><button class="nv-btn" data-nv-close>${ok?'取消':'关闭'}</button>${ok?button(ok,'commit','nv-btn-primary'):''}</div></div>`;
    document.body.append(el);
    el.addEventListener('nv:close',()=>el.remove(),{once:true});
    if (ok) el.querySelector('[data-action=commit]').onclick=async function(){
      if (!N.validate(el)) return;
      this.disabled=true;
      try { if (await submit(el)!==false) N.close(el,true); }
      catch(e) { N.toast({title:'未能完成',desc:e.message,type:'danger'}); }
      finally {this.disabled=false;}
    };
    N.open(el);
    return el;
  }
  function guard(el) {
    const read=()=>JSON.stringify([...el.querySelectorAll('input,textarea,select')].map(x=>x.value));
    const snapshot=read();
    el.addEventListener('nv:beforeclose',async e=>{
      if (e.detail.result || read()===snapshot) return;
      e.preventDefault();
      if (await N.confirm({title:'放弃未保存的修改？',okText:'放弃修改',cancelText:'继续编辑'})) N.close(el,'discard');
    });
  }
  function dateRange(root) {
    const field=(label,type)=>`<div class="nv-field"><label class="nv-label">${label}</label><input class="nv-input" type="${type}"></div>`;
    root.classList.add('na-dates');
    root.innerHTML=`<div class="na-period">
      <div class="na-period-bar"><b>${N.icon('calendar')}时间范围</b><output aria-live="polite"></output>
        <div class="na-shortcuts">${['今天','明天','本周'].map((t,i)=>`<button type="button" data-period="${i}">${t}</button>`).join('')}</div></div>
      <div class="na-period-fields">${field('开始时间','datetime-local')}<span aria-hidden="true">至</span>${field('结束时间','datetime-local')}</div>
      </div><div class="nv-form">${field('教学日期','date')+field('上课时间','time')}</div>`;
    const [a,b,date,time]=root.querySelectorAll('input');
    const out=root.querySelector('output');
    const periods=root.querySelectorAll('[data-period]');
    a.__nvPeer=b;b.__nvPeer=a;
    b.dataset.error='结束时间不能早于开始时间';
    function limits(key){
      const start=new Date(),end=new Date(start);
      if(key==='1'){start.setDate(start.getDate()+1);end.setTime(start.getTime());}
      if(key==='2'){start.setDate(start.getDate()-(start.getDay()+6)%7);end.setTime(start.getTime());end.setDate(start.getDate()+6);}
      return [N.dateKey(start)+'T00:00',N.dateKey(end)+'T23:59'];
    }
    function update(){
      b.min=a.value;
      periods.forEach(btn=>{
        const [lo,hi]=limits(btn.dataset.period);
        btn.setAttribute('aria-pressed',String(a.value===lo&&b.value===hi));
      });
      out.textContent='';
      if(!N.validate(root))return;
      if(a.value&&b.value){
        const minutes=(b.valueAsNumber-a.valueAsNumber)/60000;
        const days=Math.floor(minutes/1440), hours=Math.floor(minutes%1440/60), mins=minutes%60;
        out.textContent=a.value.endsWith('T00:00')&&b.value.endsWith('T23:59') ? `共 ${days+1} 天` : `${days?days+' 天 ':''}${hours?hours+' 小时 ':''}${mins||!minutes?mins+' 分钟':''}`;
      }
      emit(root,{start:a.value,end:b.value,date:date.value,time:time.value});
    }
    root.onchange=update;
    periods.forEach(btn=>btn.onclick=()=>{
      [a.value,b.value]=limits(btn.dataset.period);
      [a,b].forEach(i=>i.dispatchEvent(new Event('input',{bubbles:true})));
      update();
    });
  }
  function checklist(root,{items=demoPeople,selected=[]}={}) {
    const chosen=new Set(selected);
    root.innerHTML=`<input class="nv-input" placeholder="输入姓名搜索" type="search" aria-label="搜索候选人"><div class="na-options"></div><output></output>`;
    const [input,list,out]=root.children;
    function render(){
      list.replaceChildren();
      items.forEach((name,i)=>{
        if(name.includes(input.value.trim())) list.insertAdjacentHTML('beforeend',`<label class="nv-check"><input type="checkbox" value="${i}" ${chosen.has(name)?'checked':''}><span></span>${esc(name)}</label>`);
      });
      if(!list.children.length) list.textContent='没有匹配人员';
      summary();
    }
    function summary(){out.textContent=chosen.size?'已选 '+chosen.size+' 人 · '+[...chosen].join('、'):'尚未选择';}
    input.oninput=render;
    list.onchange=e=>{
      const name=items[e.target.value];
      if(e.target.checked) chosen.add(name); else chosen.delete(name);
      summary(); emit(root,[...chosen]);
    };
    render(); return ()=>[...chosen];
  }
  function multi(root,opts={}) {
    root.innerHTML='<details class="na-multi"><summary class="nv-input"></summary><div class="na-picker"></div></details>';
    const panel=root.firstChild, title=panel.firstChild;
    const read=checklist(panel.lastChild,opts);
    function update(){title.textContent=read().join('、') || '选择教师';}
    update();
    root.addEventListener('nv:change',update);
    panel.ontoggle=()=>{if(panel.open)panel.querySelector('input').focus();};
    panel.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();panel.open=false;title.focus();}};
    panel.onfocusout=e=>{if(e.relatedTarget&&!panel.contains(e.relatedTarget))panel.open=false;};
    document.addEventListener('pointerdown',e=>{if(panel.open&&!panel.contains(e.target))panel.open=false;});
    return read;
  }
  function people(root,{items=demoPeople,selected=[],departments}={}) {
    const names=[...new Set(items)],ids=new Map(names.map((name,i)=>[name,i]));
    const units=departments ?? (items===demoPeople ? Object.fromEntries(samples().slice(0,6).map(r=>[r.teacher,r.college])) : {});
    const unit=name=>Object.hasOwn(units,name)?units[name]:'';
    let chosen=names.filter(name=>selected.includes(name));
    const avatar=name=>`<i class="na-initial" aria-hidden="true">${esc(Array.from(name)[0])}</i>`;
    const remove=name=>`<button type="button" class="na-dismiss" data-remove="${ids.get(name)}" aria-label="移除${esc(name)}">${N.icon('x')}</button>`;
    root.innerHTML=`<div class="na-contacts"><output></output>${button('选择人员','pick','nv-btn-soft','users')}</div>`;
    const output=root.querySelector('output'),pick=root.querySelector('[data-action=pick]');
    pick.setAttribute('aria-haspopup','dialog');
    function render(){
      output.innerHTML=chosen.length ? chosen.map(name=>`<span>${avatar(name)}<b>${esc(name)}</b>${remove(name)}</span>`).join('') : `${N.icon('user')}尚未选择人员`;
    }
    render();
    output.onclick=e=>{
      const btn=e.target.closest('[data-remove]');if(!btn)return;
      const name=names[btn.dataset.remove],index=chosen.indexOf(name);
      chosen=chosen.filter(n=>n!==name);render();
      (output.querySelectorAll('button')[Math.min(index,chosen.length-1)]||pick).focus();
      emit(root,chosen.slice());
    };
    pick.onclick=()=>{
      const draft=new Set(chosen);
      const hint=names.some(unit)?'搜索姓名或学院':'搜索姓名';
      const el=layer('选择人员',`<div class="na-directory">
        <div class="na-candidates">
          <div class="nv-input-wrap">${N.icon('search')}<input type="search" class="nv-input" placeholder="${hint}" aria-label="${hint}"></div>
          <div class="na-directory-bar"><strong>候选人员</strong><small></small><label class="nv-check"><input type="checkbox"><span></span>全选当前</label></div>
          <div class="na-roster"></div>
        </div>
        <div class="na-selected">
          <div class="na-directory-bar"><strong>已选人员</strong><small aria-live="polite"></small><button type="button" data-clear>清空</button></div>
          <div class="na-roster"></div>
        </div>
      </div>`,'确认选择',()=>{
        chosen=[...draft]; render(); emit(root,chosen.slice());
      });
      el.classList.add('na-directory-modal');
      const q=s=>el.querySelector(s);
      q('h3').insertAdjacentHTML('afterbegin',N.icon('users'));
      const search=q('[type=search]'),all=q('.na-directory-bar input'),clear=q('[data-clear]');
      const list=q('.na-candidates .na-roster'),result=q('.na-selected .na-roster');
      let visible=[];
      function sync(){
        const total=visible.filter(n=>draft.has(n)).length;
        all.disabled=!visible.length;
        all.checked=!!total&&total===visible.length; all.indeterminate=!!total&&!all.checked;
        list.querySelectorAll('input').forEach(input=>input.checked=draft.has(names[input.value]));
        q('.na-selected small').textContent=draft.size+' 人';
        clear.disabled=!draft.size;
        result.querySelector('.na-empty')?.remove();
        for(const row of [...result.children])if(!draft.has(names[row.dataset.id]))row.remove();
        if(!draft.size){
          result.innerHTML=`<div class="na-empty"><i>${N.icon('users')}</i><b>尚未选择人员</b>从左侧勾选后在此核对</div>`;
        }else{
          const existed=new Set([...result.children].map(row=>names[row.dataset.id]));
          for(const name of draft)if(!existed.has(name)){
            result.insertAdjacentHTML('beforeend',`<div data-id="${ids.get(name)}">${avatar(name)}<b>${esc(name)}</b>${remove(name)}</div>`);
          }
          if(draft.size>existed.size)result.scrollTop=result.scrollHeight;
        }
      }
      function filter(){
        const keyword=search.value.trim().toLowerCase();
        visible=names.filter(n=>(n+' '+unit(n)).toLowerCase().includes(keyword));
        q('.na-candidates small').textContent=visible.length+' 人';
        list.innerHTML=visible.map(name=>`<label class="nv-check"><input type="checkbox" value="${ids.get(name)}"><span></span>${avatar(name)}<b>${esc(name)}</b><small>${esc(unit(name))}</small></label>`).join('')||
          `<div class="na-empty">${N.icon('search')}${keyword?'未找到匹配人员':'暂无候选人员'}${keyword?'<button type="button" data-reset>清除搜索</button>':''}</div>`;
        list.scrollTop=0;sync();
      }
      search.oninput=filter;
      list.onchange=e=>{
        const name=names[e.target.value];
        if(e.target.checked)draft.add(name);else draft.delete(name);
        sync();
      };
      list.onclick=e=>{if(e.target.closest('[data-reset]')){search.value='';filter();search.focus();}};
      all.onchange=()=>{visible.forEach(name=>all.checked?draft.add(name):draft.delete(name));sync();};
      clear.onclick=()=>{draft.clear();sync();search.focus();};
      result.onclick=e=>{
        const btn=e.target.closest('[data-remove]');if(!btn)return;
        const next=btn.parentNode.nextElementSibling||btn.parentNode.previousElementSibling;
        draft.delete(names[btn.dataset.remove]);sync();
        (next?.querySelector('button')||search).focus();
      };
      filter();
    };
  }

  function tree(root,{data=org,dropdown=root.dataset.variant==='dropdown'}={}) {
    const paths=[];
    function branch(obj,path=[]){
      if(Array.isArray(obj))return obj.map(name=>{
        const id=paths.push([...path,String(name)])-1;
        return `<button type="button" class="na-tree-leaf" data-leaf="${id}" aria-pressed="false">
          ${N.icon('users')}<span>${esc(name)}</span>${N.icon('check',2.6)}</button>`;
      }).join('');
      return Object.entries(obj).map(([name,value],i)=>{
        const start=paths.length, children=branch(value,[...path,name]);
        return `<details ${i===0?'open':''}><summary>${N.icon('chevronRight')}
          ${N.icon(path.length?'book':'graduation')}<span>${esc(name)}</span><small>${paths.length-start}</small>
          </summary><div class="na-tree-children">${children}</div></details>`;
      }).join('');
    }
    const nodes=branch(data);
    let selected=null;
    root.classList.add('na-tree-select');
    const result=`<output aria-live="polite">请选择班级</output>
      <button type="button" data-clear hidden aria-label="清空班级">${N.icon('x')}</button>`;
    root.innerHTML=dropdown?`<div class="na-tree-field">${N.icon('graduation')}${result}
      <button type="button" class="na-tree-trigger" aria-label="选择班级">${N.icon('chevronDown')}</button></div>`:
      `<div class="na-tree-panel"></div><div class="na-tree-value">${N.icon('users')}${result}</div>`;
    const output=root.querySelector('output'),clear=root.querySelector('[data-clear]'),trigger=root.querySelector('.na-tree-trigger');
    function select(id){
      selected=id;
      const path=paths[id]||[];
      output.textContent=path.length?path.join(' / '):'请选择班级';
      output.title=path.join(' / ');
      clear.hidden=!path.length;
      trigger?.setAttribute('aria-label',path.length?'选择班级，'+output.title:'选择班级');
      root.classList.toggle('has-choice',!!path.length);
      root.querySelectorAll('[data-leaf]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.leaf===selected)));
      emit(root,[...path]);
    }
    clear.onclick=()=>{select(null);(trigger||root.querySelector('input')).focus({preventScroll:true});};
    function draw(panel,dismiss){
      panel.classList.add('na-tree-panel');
      if(trigger)panel.style.width=trigger.offsetWidth+'px';
      panel.innerHTML=`<div class="na-tree-search">
        <label class="nv-input-wrap">${N.icon('search')}<input data-start-focus class="nv-input" type="search" aria-label="搜索学院、专业或班级" placeholder="搜索学院、专业或班级"></label>
        <button type="button" data-expand></button></div>
        <div class="na-tree">${nodes}<p role="status" hidden>未找到匹配的班级</p></div>`;
      const tree=panel.querySelector('.na-tree'),search=panel.querySelector('input'),expand=panel.querySelector('[data-expand]');
      const groups=[...tree.querySelectorAll('details')],leaves=[...tree.querySelectorAll('[data-leaf]')];
      const active=leaves[selected];
      if(active){
        active.setAttribute('aria-pressed','true');
        groups.forEach(g=>{g.open=g.contains(active);});
        requestAnimationFrame(()=>{
          // 累加每层的布局坐标，避开下拉面板入场时的透视缩放。
          let top=0;
          for(let el=active;el&&el!==tree;el=el.offsetParent)top+=el.offsetTop;
          tree.scrollTop=top-(tree.clientHeight-active.offsetHeight)/2;
        });
      }
      function sync(){
        const visible=groups.filter(g=>!g.hidden);
        expand.disabled=!visible.length;
        expand.textContent=visible.some(g=>!g.open)?'全部展开':'全部收起';
      }
      groups.forEach(g=>g.ontoggle=sync);
      expand.onclick=()=>{
        const open=groups.some(g=>!g.hidden&&!g.open);
        groups.forEach(g=>{if(!g.hidden)g.open=open;});
        sync();
      };
      let previous;
      const normalize=s=>s.replace(/\s+/g,'').toLowerCase();
      search.oninput=()=>{
        const query=normalize(search.value);
        if(query&&!previous)previous=groups.map(g=>g.open);
        leaves.forEach((b,i)=>{b.hidden=!normalize(paths[i].join('')).includes(query);});
        groups.forEach((g,i)=>{
          const count=g.querySelectorAll('[data-leaf]:not([hidden])').length;
          g.hidden=!count;
          g.querySelector('small').textContent=count;
          if(query)g.open=!!count;
          else if(previous)g.open=previous[i]||!!g.querySelector('[aria-pressed=true]');
        });
        if(!query)previous=null;
        tree.querySelector('p').hidden=leaves.some(b=>!b.hidden);
        tree.scrollTop=0;
        if(!query&&leaves[selected]){
          const item=leaves[selected];
          tree.scrollTop=item.getBoundingClientRect().top-tree.getBoundingClientRect().top-(tree.clientHeight-item.offsetHeight)/2;
        }
        sync();
      };
      search.oninput();
      tree.onclick=e=>{
        const b=e.target.closest('[data-leaf]');if(!b)return;
        select(+b.dataset.leaf);dismiss?.();
      };
      panel.onkeydown=e=>{
        if(e.isComposing)return;
        const list=[...tree.querySelectorAll('summary,[data-leaf]')].filter(el=>el.getClientRects().length);
        const index=list.indexOf(e.target);
        if(e.target===search && e.key==='Enter'){
          e.preventDefault();list.find(el=>el.hasAttribute('data-leaf'))?.click();return;
        }
        if(index<0&&e.target!==search)return;
        if(e.key==='ArrowDown'||e.key==='ArrowUp'){
          e.preventDefault();
          (list[index+(e.key==='ArrowDown'?1:-1)] || (index===0?search:null))?.focus();
        }else if(index>=0 && e.key==='ArrowLeft'){
          e.preventDefault();
          if(e.target.matches('summary')&&e.target.parentElement.open)e.target.parentElement.open=false;
          else e.target.parentElement.closest('.na-tree-children')?.parentElement.querySelector('summary').focus();
        }else if(index>=0 && e.key==='ArrowRight'&&e.target.matches('summary')){
          e.preventDefault();
          if(!e.target.parentElement.open)e.target.parentElement.open=true;
          else list[index+1]?.focus();
        }
      };
    }
    if(dropdown) N.picker(trigger,'选择班级',draw);
    else draw(root.querySelector('.na-tree-panel'));
  }
  function transfer(root,{items=demoPeople,selected=root.hasAttribute('data-example')?items.slice(0,2):[items[0]],departments}={}) {
    const names=[...new Set(items)], picked=new Set(selected.filter(name=>names.includes(name)));
    const units=departments ?? (items===demoPeople ? Object.fromEntries(samples().slice(0,6).map(r=>[r.teacher,r.college])) : {});
    const unit=name=>Object.hasOwn(units,name)?units[name]:'';
    const matches=(name,search)=>[name,unit(name)].some(v=>String(v).toLowerCase().includes(search.value.trim().toLowerCase()));
    const pane=(title,side)=>`<fieldset aria-label="${title}">
      <div class="na-pool-head"><i>${N.icon(side?'checkCircle':'users')}</i>${title}<b></b></div>
      <label class="nv-input-wrap">${N.icon('search')}<input type="search" class="nv-input" placeholder="${departments||items===demoPeople?'搜索姓名或学院':'搜索姓名'}" aria-label="搜索${title}人员"></label>
      <div class="na-pool-bar"><label class="nv-check">
        <input type="checkbox" aria-label="全选${title}的搜索结果"><span></span>全选
      </label><small aria-live="polite"></small>
        <button type="button" class="na-uncheck" hidden>清空勾选</button></div>
      <div class="na-pool-list"></div>
      <div class="na-pool-empty" hidden>${N.icon(side?'users':'checkCircle')}<span></span>
        <button type="button" class="nv-btn nv-btn-text nv-btn-sm">清除搜索</button></div>
    </fieldset>`;
    root.innerHTML=`<div class="na-transfer">${pane('待分配',0)}
      <div class="na-moves">
        <button type="button" class="nv-btn nv-btn-primary" data-action="add">加入${N.icon('chevronRight')}</button>
        <button type="button" class="nv-btn" data-action="remove">${N.icon('chevronLeft')}移除</button>
      </div>${pane('已分配',1)}
      <div class="na-pool-foot"><span>已分配 <b></b> / ${names.length} 人</span><i></i>
        <small role="status"></small>${button('撤销','undo','nv-btn-text nv-btn-sm','refresh')}</div></div>`;
    const foot=root.querySelector('.na-pool-foot'),undo=foot.querySelector('button');
    let last;
    function update(message){
      foot.querySelector('b').textContent=picked.size;
      foot.querySelector('i').style.setProperty('--progress',(100*picked.size/(names.length||1))+'%');
      foot.querySelector('small').textContent=message;
      undo.disabled=!last;
      if(message)emit(root,[...picked]);
    }
    const sides=[...root.querySelectorAll('fieldset')].map((el,i)=>{
      const all=el.querySelector('input[type=checkbox]'),search=el.querySelector('input[type=search]');
      const list=el.querySelector('.na-pool-list'),empty=el.querySelector('.na-pool-empty');
      const move=root.querySelector(i?'[data-action=remove]':'[data-action=add]');
      const clear=el.querySelector('.na-uncheck'),checked=new Set();
      let visible=[];
      function sync(){
        const count=visible.filter(name=>checked.has(name)).length;
        all.checked=visible.length>0 && count===visible.length;
        all.indeterminate=count>0 && count<visible.length;
        all.disabled=!visible.length;
        move.disabled=!checked.size;
        clear.hidden=!checked.size;
        el.querySelector('small').textContent=checked.size?`已勾选 ${checked.size} 人`+(checked.size>count?`（含筛选外 ${checked.size-count} 人）`:''):search.value.trim()?'找到 '+visible.length+' 人':'';
      }
      function draw(moved){
        const members=names.filter(name=>picked.has(name)===Boolean(i));
        if(moved&&[...moved].some(name=>!matches(name,search)))search.value='';
        visible=members.filter(name=>matches(name,search));
        el.querySelector('b').textContent=members.length;
        list.innerHTML=visible.map((name,index)=>`<div class="na-pool-row${moved?.has(name)?' is-new':''}">
          <label class="nv-check na-person"><input type="checkbox" value="${index}" ${checked.has(name)?'checked':''}><span></span>
          <i aria-hidden="true">${esc(Array.from(String(name))[0])}</i><em title="${esc(name)}">${esc(name)}</em>
          <small title="${esc(unit(name))}">${esc(unit(name))}</small></label>
          <button type="button" data-index="${index}" aria-label="${i?'移除':'加入'}${esc(name)}" title="${i?'移除':'加入'}${esc(name)}">${N.icon(i?'minus':'plus')}</button></div>`).join('');
        empty.hidden=!!visible.length;list.hidden=!visible.length;
        empty.querySelector('button').hidden=!search.value.trim();
        empty.querySelector('span').textContent=search.value.trim()?'没有匹配的人员':i?'尚未分配人员':names.length?'人员已全部分配':'暂无人员';
        sync();
        const first=list.querySelector('.is-new');
        if(first)list.scrollTop=first.offsetTop;
      }
      search.oninput=()=>{draw();list.scrollTop=0;};
      empty.querySelector('button').onclick=()=>{search.value='';draw();search.focus({preventScroll:true});};
      clear.onclick=()=>{checked.clear();draw();search.focus({preventScroll:true});};
      all.onchange=()=>{
        visible.forEach(name=>all.checked?checked.add(name):checked.delete(name));
        list.querySelectorAll('input').forEach(input=>input.checked=all.checked);
        sync();
      };
      list.onchange=e=>{
        const name=visible[+e.target.value];
        if(e.target.checked)checked.add(name);else checked.delete(name);
        sync();
      };
      function send(moved){
        last={before:[...picked],moved,source:i};
        moved.forEach(name=>{checked.delete(name);if(i)picked.delete(name);else picked.add(name);});
        draw();sides[1-i].draw(moved);
        update((i?'已移除 ':'已加入 ')+(moved.size===1?[...moved][0]:moved.size+' 人'));
      }
      move.onclick=()=>send(new Set(checked));
      list.onclick=e=>{
        const target=e.target.closest('button');
        if(!target)return;
        const index=+target.dataset.index;
        send(new Set([visible[index]]));
        if(!e.detail)(list.querySelectorAll('button')[Math.min(index,visible.length-1)]||search).focus();
      };
      draw();
      return {draw,checked};
    });
    undo.onclick=()=>{
      if(!last)return;
      picked.clear();last.before.forEach(name=>picked.add(name));
      sides.forEach(({draw,checked},i)=>{
        if(i!==last.source)last.moved.forEach(name=>checked.delete(name));
        draw(i===last.source?last.moved:null);
      });
      last=null;update('已撤销上次移动');
    };
    update('');
  }
  const lessonTimes=['08:00–09:35','10:00–11:35','14:00–15:35','16:00–17:35','19:00–20:35'];
  function demoLessons(weeks){
    const plan=[
      [1,1,'机械制图与 CAD','实训楼 201','王老师'],[3,2,'电工电子技术','教学楼 302','赵老师'],
      [5,3,'大学英语（一）','教学楼 105','孙老师'],[2,1,'轨道交通信号基础','实训楼 105','李老师'],
      [2,3,'数控加工技术','实训楼 303','陈老师'],[4,2,'机械制图与 CAD','实训楼 201','王老师'],
      [1,4,'城市轨道交通运营组织','教学楼 201','周老师'],[4,4,'大学英语（一）','教学楼 105','孙老师'],
      [5,1,'电工电子技术','教学楼 302','赵老师'],[3,3,'轨道交通信号基础','实训楼 105','李老师']
    ];
    return Array.from({length:weeks},(_,i)=>plan.flatMap(([day,slot,name,room,teacher],k)=>
      (k===3&&!(i%2))||(k>=6&&(k+i)%3===0)?[]:[{week:i+1,day,slot,name,room,teacher}]
    )).flat();
  }
  function schedule(root,{weeks=18,lessons=demoLessons(weeks),startDate='2026-09-07',times=lessonTimes}={}) {
    const first=new Date(startDate+'T12:00:00');
    const days=[...'一二三四五六日'];
    const palette=[...new Set(lessons.map(item=>item.name))];
    const dateAt=(w,d)=>{const t=new Date(first);t.setDate(t.getDate()+7*(w-1)+d-1);return N.dateKey(t);};
    const short=d=>d.slice(5).replace('-','/');
    const range=w=>short(dateAt(w,1))+' – '+short(dateAt(w,7));
    const slotName=s=>s*2-1+'–'+s*2+' 节';
    let week=1;
    root.classList.add('na-schedule');
    root.innerHTML=`<div class="na-week-bar">
      <div class="na-week-jump"><button type="button" aria-label="上周" data-action="prev">${N.icon('chevronLeft')}</button>
      <button class="na-week-pick" type="button" aria-label="选择教学周">${N.icon('calendar')}<b></b>${N.icon('chevronDown')}</button>
      <button type="button" aria-label="下周" data-action="next">${N.icon('chevronRight')}</button></div>
      <b class="na-week-span"></b><span class="nv-toolbar-spacer"></span><output aria-live="polite"></output>
      </div><div class="na-week-wrap"></div>`;
    const q=s=>root.querySelector(s),pick=q('.na-week-pick'),wrap=q('.na-week-wrap');
    N.picker(pick,'选择教学周',(panel,dismiss)=>{
      panel.classList.add('na-week-menu');
      panel.innerHTML=`<header>选择教学周<small>共 ${weeks} 周</small></header><div>${Array.from({length:weeks},(_,i)=>
        `<button type="button" data-week="${i+1}" aria-pressed="${i+1===week}" ${i+1===week?'data-start-focus':''}>第 ${i+1} 周<small>${range(i+1)}</small></button>`).join('')}</div>`;
      panel.onclick=e=>{const b=e.target.closest('[data-week]');if(b){dismiss();show(+b.dataset.week);}};
    });
    function show(w){
      if(w<1||w>weeks)return;
      const direction=w<week?-1:1;
      week=w;
      const current=lessons.filter(x=>x.week===w);
      q('[data-action=prev]').disabled=w===1;
      q('[data-action=next]').disabled=w===weeks;
      q('.na-week-pick b').textContent='第 '+w+' 周';
      pick.setAttribute('aria-label','教学周，第 '+w+' 周');
      const begin=dateAt(w,1), end=dateAt(w,7);
      q('.na-week-span').textContent=begin.slice(0,4)===end.slice(0,4)?begin.slice(0,4)+' 年  '+range(w):begin+' – '+end;
      q('output').textContent=current.length?'本周 '+current.length+' 次课':'本周暂无课程';
      const cells=[];
      const rows=times.map((time,i)=>`<tr><th scope="row">${slotName(i+1)}<small>${esc(time)}</small></th>${days.map((letter,d)=>{
        const items=current.filter(x=>x.day===d+1&&x.slot===i+1);
        return '<td>'+(items.length?items:[null]).map(item=>{
          const id=cells.push({item,d,i})-1;
          const label='周'+letter+' '+slotName(i+1)+' '+(item?item.name:'空闲');
          return `<button type="button" data-slot="${id}" aria-label="${esc(label)}" class="${item?'na-lesson tone-'+palette.indexOf(item.name)%6:'na-free'}">
            ${item?`<b>${esc(item.name)}</b><small>${esc(item.room)}</small>`:'<span>空闲</span>'}</button>`;
        }).join('')+'</td>';
      }).join('')}</tr>`);
      wrap.style.setProperty('--week-shift',(direction*18)+'px');
      wrap.innerHTML=`<table class="na-week" aria-label="第 ${w} 周课表"><thead><tr><th scope="col">节次</th>${days.map((letter,d)=>{
        const date=dateAt(w,d+1);
        return `<th scope="col" ${date===N.dateKey(new Date())?'aria-current="date"':''}>周${letter}<small>${short(date)}</small></th>`;
      }).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table>`;
      wrap.querySelectorAll('[data-slot]').forEach(btn=>{
        const {item,d,i}=cells[btn.dataset.slot];
        N.picker(btn,'课表详情',(panel,dismiss)=>{
          panel.classList.add('na-lesson-detail');
          panel.innerHTML=`<header>第 ${week} 周 · 周${days[d]}<button type="button" aria-label="关闭" data-start-focus>${N.icon('x')}</button></header>
            <strong>${esc(item?.name||'该时段暂无课程')}</strong>
            <p>${N.icon('calendar')}${dateAt(week,d+1)}　${slotName(i+1)}</p><p>${N.icon('clock')}${esc(times[i])}</p>
            ${item?.room?'<p>'+N.icon('home')+esc(item.room)+'</p>':''}${item?.teacher?'<p>'+N.icon('user')+esc(item.teacher)+'</p>':''}`;
          panel.querySelector('button').onclick=dismiss;
        });
      });
      emit(root,w);
    }
    q('[data-action=prev]').onclick=()=>show(week-1);
    q('[data-action=next]').onclick=()=>show(week+1);
    show(1);
    return {show};
  }
  function history(root,{records=[
    ['12-18 09:20','王老师','提交课程标准','submit'],
    ['12-18 11:15','李老师','驳回','reject','请补充实践学时'],
    ['12-19 08:35','王老师','调整学时','edit',[['学时',32,48]]],
    ['12-19 08:40','王老师','重新提交','submit']
  ]}={}) {
    // 记录按写入顺序追加。展示时只反转副本，保留同一分钟内的先后顺序。
    const kinds=new Map([['submit','send'],['reject','xCircle'],['done','checkCircle'],['edit','edit'],['create','file']]);
    let latest=true;
    root.classList.add('na-history');
    root.innerHTML=`<div class="na-log-head">${N.icon('clock')}<b>操作记录</b><small>${records.length} 条</small>
      <button type="button" class="na-order" ${records.length<2?'hidden':''}></button></div>
      <div class="na-log-body"></div>`;
    const order=root.querySelector('.na-order'),body=root.querySelector('.na-log-body');
    function details(detail){
      if(!detail)return '';
      if(!Array.isArray(detail))return `<p class="na-log-note">${esc(detail)}</p>`;
      return `<dl class="na-changes">${detail.map(([field,before,after])=>`<div>
        <dt>${esc(field)}</dt><dd><del>${esc(before)}</del><span>→</span><ins>${esc(after)}</ins></dd>
        </div>`).join('')}</dl>`;
    }
    function draw(){
      order.innerHTML=N.icon('swap')+(latest?'最新在前':'最早在前');
      order.setAttribute('aria-label',latest?'切换为最早在前':'切换为最新在前');
      if(!records.length){body.innerHTML='<div class="na-empty">暂无操作记录</div>';return;}
      const entries=latest?[...records].reverse():records;
      let previousDay;
      body.innerHTML=entries.map(([stamp,who,what,state,detail])=>{
        const parts=String(stamp).match(/^(.+?)[T ](\d{1,2}:\d{2}(?::\d{2})?)$/);
        const day=parts?.[1]||'', time=parts?.[2]||stamp;
        const dateLabel=day.replace(/^(?:(\d{4})-)?(\d{2})-(\d{2})$/,(_,year,m,d)=>(year?year+' 年 ':'')+(+m)+' 月 '+(+d)+' 日');
        const dateHeader=day&&day!==previousDay?`<div class="na-log-day">${esc(dateLabel)}</div>`:'';
        previousDay=day;
        const kind=kinds.has(state)?state:'event';
        return `${dateHeader}<article class="na-log-entry" data-kind="${kind}">
          <div class="na-log-icon">${N.icon(kinds.get(kind)||'file')}</div>
          <div class="na-log-info"><div class="na-log-line"><b>${esc(what)}</b>
            <span>${esc(who)}</span><time>${esc(time)}</time></div>${details(detail)}</div>
        </article>`;
      }).join('');
      body.scrollTop=0;
    }
    order.onclick=()=>{latest=!latest;draw();};
    draw();
  }
  function approval(root,{onSubmit,footer}={}) {
    root.innerHTML=`<div class="nv-field"><label class="nv-label is-required">审批意见</label><textarea class="nv-input" required placeholder="填写处理意见"></textarea></div>
      <div class="nv-toolbar na-decisions">${footer?'':'<output></output>'}${button('驳回','reject','nv-btn-danger')+button('同意','pass','nv-btn-primary')}</div>`;
    const tools=root.querySelector('.nv-toolbar');
    if(footer){
      footer.querySelector('[data-nv-close]').textContent='取消';
      footer.append(tools);
    }
    tools.onclick=e=>{
      const b=e.target.closest('button'); if(!b||!N.validate(root))return;
      const result={decision:b.textContent,comment:root.querySelector('textarea').value.trim()};
      if(!footer)tools.querySelector('output').textContent='本地演示 · '+result.decision+' · '+result.comment;
      emit(root,result);onSubmit?.(result);
    };
  }
  function editable(root,{rows=[['机械制图与 CAD',64],['电工电子技术',72]],onSave}={}) {
    root.classList.add('na-editable');
    let saved=rows.map(row=>row.slice());
    function draw(){
      root.innerHTML=`<div class="nv-table-wrap"><table class="nv-table" data-density="standard"><thead><tr><th>课程名称</th><th>学时</th><th>操作</th></tr></thead><tbody></tbody></table></div><div class="nv-toolbar">${button('添加行','add','','plus')+button('还原','reset')+button('保存','save','nv-btn-primary')}</div>`;
      saved.forEach(add);
    }
    function add([name,hours]=['','']){
      const tr=root.querySelector('tbody').insertRow();
      tr.innerHTML=`<td class="nv-field"><input aria-label="课程名称" class="nv-input" required value="${esc(name)}"></td><td class="nv-field"><input class="nv-input" aria-label="学时" type="number" min="1" required value="${esc(hours)}"></td><td>${button('移除','remove','nv-btn-text nv-btn-sm nv-danger','trash')}</td>`;
      tr.querySelectorAll('input').forEach(x=>{x.oninput=()=>x.setCustomValidity('');});
      return tr;
    }
    root.onclick=e=>{
      const b=e.target.closest('button');if(!b)return;
      switch(b.dataset.action){
        case 'add':add().querySelector('input').focus();break;
        case 'remove':b.closest('tr').remove();break;
        case 'reset':draw();break;
        case 'save':
          for (const input of root.querySelectorAll('input')) {
            if(!input.value.trim())input.setCustomValidity('请填写此项');
            if(!input.reportValidity())return;
          }
          saved=[...root.querySelectorAll('tbody tr')].map(tr=>[tr.children[0].firstChild.value.trim(),+tr.children[1].firstChild.value]);
          emit(root,saved); onSave?.(saved);N.toast('已保存到当前示例');break;
      }
    };draw();
  }


  // 教务模板只读普通 XLSX 首张工作表，按单元格地址还原空列。限制解压后的大小。
  async function workbook(file,previewOnly=false) {
    const bytes=new Uint8Array(await file.arrayBuffer()), reader=new DataView(bytes.buffer), utf=new TextDecoder();
    const u16=p=>reader.getUint16(p,true),u32=p=>reader.getUint32(p,true);
    let tail=bytes.length-22;
    while(tail>=0 && tail>bytes.length-65558 && u32(tail)!==0x06054b50)tail--;
    if(tail<0||u32(tail)!==0x06054b50)throw Error('请使用标准 XLSX 工作簿');
    const parts=new Map();
    let p=u32(tail+16);
    for(let i=0;i<u16(tail+10);i++){
      if(u32(p)!==0x02014b50)throw Error('工作簿目录损坏');
      const name=utf.decode(bytes.subarray(p+46,p+46+u16(p+28)));
      parts.set(name,{method:u16(p+10),size:u32(p+20),at:u32(p+42)});
      p+=46+u16(p+28)+u16(p+30)+u16(p+32);
    }
    async function xml(path){
      const item=parts.get(path);
      if(!item)throw Error('缺少工作表或文件已加密');
      const {method,size,at}=item,start=at+30+u16(at+26)+u16(at+28);
      let stream=new Blob([bytes.subarray(start,start+size)]).stream();
      if(method===8)stream=stream.pipeThrough(new DecompressionStream('deflate-raw'));
      else if(method!==0)throw Error('不支持这种压缩格式');
      const chunks=[]; let len=0;
      const r=stream.getReader();
      while(true){
        const {value,done}=await r.read();if(done)break;
        if((len+=value.length)>8388608){await r.cancel();throw Error('工作表过大，请分批导入');}
        chunks.push(value);
      }
      const doc=new DOMParser().parseFromString(await new Blob(chunks).text(),'application/xml');
      if(doc.querySelector('parsererror'))throw Error('工作表无法解析');
      return doc;
    }
    const book=await xml('xl/workbook.xml'), rels=await xml('xl/_rels/workbook.xml.rels');
    const id=book.querySelector('sheet')?.getAttribute('r:id');
    const target=[...rels.querySelectorAll('Relationship')].find(x=>x.getAttribute('Id')===id)?.getAttribute('Target');
    if(!target)throw Error('没有工作表');
    const sheet=await xml(target.startsWith('/')?target.slice(1):'xl/'+target);
    const dict=parts.has('xl/sharedStrings.xml')?[...(await xml('xl/sharedStrings.xml')).querySelectorAll('si')].map(s=>s.textContent):[];
    const rows=[];
    for(const row of sheet.querySelectorAll('sheetData row')){
      const index=Number(row.getAttribute('r'))-1;
      // 预览只读取前 100 行，保留额外一行用于标识截断。导入仍按模板校验。
      if(previewOnly&&index>=100){rows.length=101;break;}
      const cells=[];
      for(const cell of row.querySelectorAll('c')){
        const col=cell.getAttribute('r').replace(/\d/g,'');
        if(!/^[A-Z]{1,3}$/.test(col)||(!previewOnly&&col.length!==1))continue;
        const column=[...col].reduce((v,c)=>v*26+c.charCodeAt(0)-64,0)-1;
        const t=cell.getAttribute('t'), v=cell.querySelector('v')?.textContent || '';
        cells[column]=t==='s'?dict[Number(v)]:t==='inlineStr'?cell.querySelector('is')?.textContent:v;
      }
      rows[index]=cells;
      if(rows.length>2001)throw Error('单次最多 2000 行数据');
    }
    return rows;
  }
  function csv(text,limit=Infinity){
    let rows=[],row=[],val='',quoted=false;
    for(let i=0;i<text.length;i++){
      const c=text[i];
      if(c==='"'){
        if(quoted&&text[i+1]==='"'){val+='"';i++;}else quoted=!quoted;
      }else if(!quoted && (c===','||c==='\n'||c==='\r')){
        row.push(val);val='';
        if(c!==','){rows.push(row);if(rows.length>=limit)return rows;row=[];if(c==='\r'&&text[i+1]==='\n')i++;}
      }else val+=c;
    }
    if(quoted)throw Error('CSV 引号不完整');
    rows.push(row.concat(val));return rows;
  }
  function download(name,rows){
    const text=rows.map(row=>row.map(v=>{
      let s=String(v??'');if(/^\s*[=+\-@]/.test(s))s="'"+s;
      return '"'+s.replace(/"/g,'""')+'"';
    }).join(',')).join('\r\n');
    const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob(['\ufeff',text],{type:'text/csv;charset=utf-8'}));
    a.download=name+'.csv'; a.click(); setTimeout(()=>URL.revokeObjectURL(a.href),2000);
  }
  const header=['课程代码','课程名称','学时','负责教师'];
  function importer(root,{existing=[],onImport,onFinish,showExample=root.hasAttribute('data-example')}={}){
    const taken=new Set(existing);
    const illustration=`<svg class="na-sheet-art" viewBox="0 0 108 82" aria-hidden="true" fill="none">
      <g transform="rotate(-12 48 43)"><rect x="21" y="10" width="51" height="62" rx="8" fill="var(--nv-primary)" opacity=".25"/>
      <path d="M29 23h25M29 33h27M29 43h26" stroke="white" stroke-width="3" stroke-linecap="round"/></g>
      <g transform="rotate(7 60 40)"><path d="M36 12q0-7 7-7h29l15 15v44q0 8-8 8H43q-7 0-7-8Z" fill="white" stroke="var(--nv-primary-line)" stroke-width="1.5"/>
      <path d="M72 5v10q0 5 5 5h10" fill="var(--nv-primary-soft)" stroke="var(--nv-primary-line)"/>
      <rect x="45" y="26" width="33" height="27" rx="3" fill="var(--nv-primary-soft)" stroke="var(--nv-primary-line)"/>
      <path d="M45 33h33m-33 10h33M56 33v20m11-20v20" stroke="var(--nv-primary-line)"/><path d="M45 33v-4q0-3 3-3h27q3 0 3 3v4Z" fill="var(--nv-primary)"/></g>
      <g class="na-up-arrow"><circle cx="32" cy="58" r="17" fill="var(--nv-primary-2)" stroke="white" stroke-width="2.5"/>
      <path d="M32 66V50m-7 7 7-7 7 7" stroke="white" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g></svg>`;
    root.innerHTML=`<div class="na-import-box">
      <div class="na-import-head"><ol aria-label="导入进度">${['选择文件','核对数据','导入完成'].map((name,i)=>`<li><i>${i+1}</i>${name}</li>`).join('')}</ol>
        ${button('下载模板','template','nv-btn-text nv-btn-sm','download')}</div>
      <input type="file" hidden accept=".xlsx,.csv" aria-label="选择课程文件">
      <div class="na-import-start">
        <button type="button" class="na-import-drop" data-action="choose">${illustration}
          <strong>拖入课程文件，或<span>点击选择</span></strong><small>XLSX 或 UTF-8 CSV · 最大 5 MB · 最多 2,000 行</small></button>
        <div class="na-import-guide"><strong>${N.icon('table')}模板字段</strong><p>第一行按以下顺序填写表头。Excel 仅读取第一张工作表。</p>
          <div>${header.map((h,i)=>`<span><i>${String.fromCharCode(65+i)}</i>${h}</span>`).join('')}</div>
          ${showExample?button('试用含错误的示例','example','nv-btn-soft nv-btn-sm','file'):''}
        </div>
      </div>
      <div class="na-import-current" hidden><i class="na-format" data-kind="table"></i><div><b></b><small></small></div>
        ${button('更换文件','choose','nv-btn-text nv-btn-sm','swap')}
        <button type="button" data-action="clear" class="na-dismiss" aria-label="移除文件">${N.icon('x')}</button></div>
      <div class="na-import-notice" role="status" hidden></div>
      <div class="na-import-result" hidden>
        <div class="na-import-filters" role="group" aria-label="按校验结果筛选">
          ${['全部','有效','错误'].map((label,i)=>`<button type="button" data-result="${i}">${label}<b></b></button>`).join('')}
        </div>
        <div class="nv-table-wrap" tabindex="0" aria-label="课程校验结果"></div>
        <div class="na-import-actions"><small></small>${button('导出错误','errors','','download')+button('导入有效行','import','nv-btn-primary','upload')+button(onFinish?'返回列表':'继续导入','finish','nv-btn-primary')}</div>
      </div>
    </div>`;
    const q=s=>root.querySelector(s),box=q('.na-import-box'),input=q('input'),start=q('.na-import-start');
    const current=q('.na-import-current'),report=q('[role=status]'),result=q('.na-import-result'),preview=q('.nv-table-wrap');
    const commit=q('[data-action=import]'),errors=q('[data-action=errors]'),hint=q('.na-import-actions small');
    const finish=q('[data-action=finish]'),filters=[...result.querySelectorAll('[data-result]')];
    let good=[],bad=[],records=[],version=0;
    function step(index){
      box.querySelectorAll('li').forEach((node,i)=>{
        node.setAttribute('aria-current',i===index?'step':'false');
        node.classList.toggle('is-done',i<index);
        node.querySelector('i').innerHTML=i<index?N.icon('check',3):String(i+1);
      });
    }
    function notice(kind,text){
      report.hidden=!text;report.dataset.kind=kind;
      report.innerHTML=text?N.icon(kind==='error'?'alert':kind==='success'?'checkCircle':'info')+'<span>'+esc(text)+'</span>':'';
    }
    function reset(){
      version++;good=[];bad=[];records=[];input.value='';preview.replaceChildren();
      errors.disabled=commit.disabled=true;commit.hidden=errors.hidden=false;finish.hidden=true;
      current.hidden=result.hidden=true;start.hidden=false;
      notice('','');step(0);
    }
    function filter(index){
      const totals=[records.length,good.length,bad.length];
      filters.forEach((b,i)=>{
        b.setAttribute('aria-pressed',String(i===index));
        b.querySelector('b').textContent=totals[i];b.disabled=!totals[i];
      });
      for(const tr of preview.querySelectorAll('tbody tr'))tr.hidden=!!index&&Number(tr.dataset.result)!==index;
      preview.scrollTop=0;
    }
    function showRows(){
      const rows=records.map(({line,data,issues,message})=>`<tr data-result="${message?2:1}"><td>${line}</td>
        ${data.map((value,i)=>`<td title="${esc(value)}">${issues.has(i)?`<mark>${esc(value)||'缺失'}</mark>`:esc(value)}</td>`).join('')}
        <td><span>${N.icon(message?'xCircle':'checkCircle')}${esc(message)||'有效'}</span></td></tr>`);
      preview.innerHTML=`<table class="nv-table" data-density="compact"><thead><tr><th>行号</th>${header.map(h=>'<th>'+h+'</th>').join('')}<th>检查结果</th></tr></thead><tbody>${rows.join('')}</tbody></table>`;
      preview.style.setProperty('--row-count',Math.min(records.length,8));
      result.hidden=false;step(1);filter(0);
      notice(!good.length?'error':bad.length?'info':'success',`有效 ${good.length} 行，错误 ${bad.length} 行${bad.length?'。请核对标出的单元格。':'，可以全部导入。'}`);
      hint.textContent=!good.length?'请修正错误后重新选择文件':bad.length?`将导入 ${good.length} 行，跳过 ${bad.length} 行`:'所有课程均已通过校验';
      commit.disabled=!good.length;errors.disabled=!bad.length;
    }
    async function load(file){
      if(!file)return;
      reset();const id=version;
      start.hidden=true;current.hidden=false;
      const suffix=file.name.split('.').pop().toLowerCase();
      q('.na-format').textContent=['csv','xlsx'].includes(suffix)?suffix.toUpperCase():'FILE';
      q('.na-import-current b').textContent=file.name;
      q('.na-import-current small').textContent=(file.size<1024?file.size+' B':(file.size/1024).toFixed(1)+' KB')+' · 本地文件';
      notice('info','正在检查文件…');
      try{
        if(!/\.(xlsx|csv)$/i.test(file.name))throw Error('不支持此格式，请选择 XLSX 或 UTF-8 CSV 文件');
        if(file.size>5242880)throw Error('文件超过 5 MB，请拆分后重新选择');
        if(!file.size)throw Error('文件内容为空，请检查后重新选择');
        const rows=suffix==='xlsx'?await workbook(file):csv(await file.text(),2003);
        if(version!==id)return;
        if(!header.every((x,i)=>rows[0]?.[i]?.trim()===x))throw Error('表头不匹配，请按模板填写 '+header.join('、'));
        if(rows.length>2002)throw Error('单次最多 2,000 行，请分批导入');
        const seen=new Map();
        rows.forEach((row,i)=>{
          if(!i||!row.some(x=>x?.trim()))return;
          if(i>2000)throw Error('单次最多 2,000 行，请分批导入');
          const data=header.map((_,j)=>String(row[j]??'').trim());
          const [code,,hours]=data,issues=new Map();
          data.forEach((v,j)=>{if(!v)issues.set(j,header[j]+'缺失');});
          if(code&&taken.has(code))issues.set(0,'课程代码已存在');
          else if(code&&seen.has(code))issues.set(0,`课程代码与第 ${seen.get(code)} 行重复`);
          if(hours&&(!Number.isSafeInteger(+hours)||+hours<=0))issues.set(2,'学时应为正整数');
          const message=[...issues.values()].join('、');
          if(message)bad.push([i+1,...data,message]);else{good.push(data);seen.set(code,i+1);}
          records.push({line:i+1,data,issues,message});
        });
        if(!records.length)throw Error('没有可导入的课程，请在表头下方填写数据');
        showRows();
      }catch(e){if(id===version)notice('error','未导入 · '+e.message);}
    }
    box.querySelectorAll('[data-action=choose]').forEach(btn=>btn.onclick=()=>input.click());
    const restart=()=>{reset();q('[data-action=choose]').focus({preventScroll:true});};
    q('[data-action=clear]').onclick=restart;
    finish.onclick=()=>onFinish?onFinish():restart();
    q('[data-action=template]').onclick=()=>download('课程导入模板',[header,['JS1001','计算机应用',48,'周老师']]);
    if(showExample)q('[data-action=example]').onclick=()=>{
      const rows=[header,['JS1001','计算机应用','48','周老师'],['JD1002','机械制图与 CAD','64','王老师'],
        ['JS1001','程序设计基础','32','李老师'],['DQ1004','电工电子技术','-8','赵老师'],['GG1005','大学英语（一）','32','孙老师']];
      load(new File([rows.map(r=>r.join(',')).join('\n')],'课程清单示例.csv',{type:'text/csv'}));
    };
    filters.forEach((b,i)=>b.onclick=()=>filter(i));
    input.onchange=()=>load(input.files[0]);
    box.ondragover=e=>{e.preventDefault();box.classList.add('is-over');};
    box.ondragleave=e=>{if(!box.contains(e.relatedTarget))box.classList.remove('is-over');};
    box.ondrop=e=>{
      e.preventDefault();box.classList.remove('is-over');
      const files=e.dataTransfer.files;
      if(files.length>1){reset();notice('error','一次请选择一个课程文件');return;}
      load(files[0]);
    };
    errors.onclick=()=>download('课程导入错误',[['行号',...header,'错误原因'],...bad]);
    commit.onclick=()=>{
      if(commit.disabled||!good.length)return;
      const batch=good.slice();commit.disabled=true;
      try{onImport?.(batch);}
      catch(e){notice('error','导入失败 · '+e.message);commit.disabled=false;return;}
      if(onImport||!showExample)batch.forEach(row=>taken.add(row[0]));
      step(2);commit.hidden=true;finish.hidden=false;errors.hidden=!bad.length;
      notice('success',`${showExample&&!onImport?'模拟导入':'本地已导入'} ${batch.length} 行，跳过 ${bad.length} 行${bad.length?'。可导出错误明细后修正。':''}`);
      hint.textContent=showExample&&!onImport?'演示完成，课程列表保持不变':onFinish?'有效课程已加入草稿':'本次导入完成';
      filter(bad.length?2:0);
      finish.focus({preventScroll:true});
      emit(root,batch);
    };
    reset();
  }

  function preview(root,{showSamples=root.hasAttribute('data-samples')}={}){
    const examples=showSamples?[
      new File([[header,...samples().slice(0,6).map(r=>[r.code,r.name,r.hours,r.teacher])].map(row=>row.join(',')).join('\r\n')],'学期课程清单.csv',{type:'text/csv'}),
      new File(['课程资料核对说明\n\n一、课程信息\n请对照课程清单，核对课程代码、课程名称和学时。\n\n二、负责教师\n若任课安排有调整，请在课程清单中同步更新负责教师。'],'课程核对说明.txt',{type:'text/plain'})
    ]:[];
    const files=examples.slice();
    const ext=f=>f.name.split('.').pop().toLowerCase();
    const size=f=>f.size<1024?f.size+' B':f.size<1048576?(f.size/1024).toFixed(1)+' KB':(f.size/1048576).toFixed(1)+' MB';
    const kind=f=>({xlsx:'table',csv:'table',jpg:'image',jpeg:'image',png:'image',pdf:'pdf',txt:'text'})[ext(f)];
    const badge=f=>`<i class="na-format" data-kind="${kind(f)}">${esc(ext(f).toUpperCase())}</i>`;
    const expandIcon=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/></svg>`;
    root.classList.add('na-files');
    root.innerHTML=`<div class="na-file-rail">
      <input hidden type="file" multiple aria-label="选择预览文件" accept=".pdf,.png,.jpg,.jpeg,.txt,.csv,.xlsx">
      <button type="button" class="na-file-drop"><i>${N.icon('upload')}</i><b>选择文件<span> 或拖到这里</span></b>
        <small>PDF、PNG、JPG、TXT、CSV、XLSX<br>每个文件不超过 20 MB</small></button>
      <div class="na-file-count">文件列表 <small></small></div><div class="na-file-list"></div>
    </div>
    <div class="na-view">
      <div class="na-view-head"><div role="status"><h3></h3><small></small></div>
        <div class="na-zoom" hidden><button type="button" aria-label="缩小">${N.icon('minus')}</button><button type="button" title="适应窗口">适应</button><button type="button" aria-label="放大">${N.icon('plus')}</button></div>
        <button type="button" class="nv-tool" title="放大预览" aria-label="放大预览">${expandIcon}</button>
      </div>
      <div class="na-preview"></div>
    </div>`;
    const q=s=>root.querySelector(s);
    const input=q('input'),drop=q('.na-file-drop'),list=q('.na-file-list'),viewer=q('.na-view'),view=q('.na-preview');
    const title=q('h3'),info=q('[role=status] small'),zoom=q('.na-zoom'),expand=q('.nv-tool');
    let current,url,revision=0,overlay;
    function renderList(){
      q('.na-file-count small').textContent=files.length;
      list.innerHTML=files.map((f,i)=>`<div class="na-file-item">
        <button type="button" data-file="${i}" aria-pressed="${f===current}" title="${esc(f.name)}">${badge(f)}
          <span><b>${esc(f.name)}</b><small>${examples.includes(f)?'示例 · ':''}${size(f)}</small></span></button>
        <button type="button" class="na-dismiss" data-remove="${i}" aria-label="移除${esc(f.name)}">${N.icon('x')}</button>
      </div>`).join('')||'<small>暂无文件</small>';
    }
    function empty(icon,message){
      view.innerHTML=`<div class="na-empty">${N.icon(icon)}${esc(message)}</div>`;
    }
    function showTable(rows){
      if(rows.length<=100&&rows.at(-1)?.length===1&&rows.at(-1)[0]==='')rows.pop();
      if(!rows.length){empty('table','表格没有数据');return;}
      const data=Array.from(rows.slice(0,100),row=>row||[]);
      const width=Math.max(...data.map(row=>row.length),1),cols=Math.min(width,256);
      info.textContent+=` · ${width>cols?'仅显示前 ':''}${cols} 列 · ${rows.length>100?'仅显示前 100 行':rows.length+' 行'}`;
      const line=(row,i,tag)=>`<tr><th scope="row">${i+1}</th>${Array.from({length:cols},(_,j)=>`<${tag}>${esc(row[j])}</${tag}>`).join('')}</tr>`;
      view.innerHTML=`<table><thead>${line(data[0],0,'th')}</thead><tbody>${data.slice(1).map((row,i)=>line(row,i+1,'td')).join('')}</tbody></table>`;
    }
    function showImage(img){
      const [less,reset,more]=zoom.children;
      let scale=1;
      function resize(next){
        scale=next;
        // 等比缩放当前适配尺寸，横向、纵向滚动均保留视野中心。
        const x=(view.scrollLeft+view.clientWidth/2)/view.scrollWidth;
        const y=(view.scrollTop+view.clientHeight/2)/view.scrollHeight;
        img.style.width=`calc(min(100cqw, ${img.naturalWidth/img.naturalHeight*100}cqh, ${img.naturalWidth}px) * ${scale})`;
        view.scrollTo(view.scrollWidth*x-view.clientWidth/2,view.scrollHeight*y-view.clientHeight/2);
        less.disabled=scale===1;more.disabled=scale===4;
        reset.textContent=scale===1?'适应':scale*100+'%';
      }
      less.onclick=()=>resize(scale-.5); more.onclick=()=>resize(scale+.5);reset.onclick=()=>resize(1);
      zoom.hidden=false;view.replaceChildren(img);resize(1);
    }
    async function select(file,notify=true){
      const id=++revision;
      current=file;renderList();
      zoom.hidden=true;expand.disabled=!file;
      view.replaceChildren();view.scrollTo(0,0);
      if(url){URL.revokeObjectURL(url);url=null;}
      title.textContent=file?.name||'文件预览';
      title.title=title.textContent;
      info.textContent=file?size(file):'仅在本机读取';
      if(notify)emit(root,file||null);
      if(!file){empty('file','选择文件后在这里预览');return;}
      try{
        if(file.size>20971520)throw Error('文件超过 20 MB，请选择较小的文件');
        if(!file.size)throw Error('文件内容为空');
        const type=kind(file);
        if(type==='table'||type==='text'){
          empty('clock','正在读取…');
          if(type==='table'){
            const rows=ext(file)==='xlsx'?await workbook(file,true):csv(await file.text(),101);
            if(id===revision)showTable(rows);
          }else{
            const text=await file.text();if(id!==revision)return;
            const page=document.createElement('pre');page.textContent=text;
            view.replaceChildren(page);
          }
        }else if((type==='image'&&['image/png','image/jpeg'].includes(file.type))||(type==='pdf'&&file.type==='application/pdf')){
          const el=document.createElement(type==='pdf'?'iframe':'img');
          el.title=file.name;el.src=url=URL.createObjectURL(file);
          if(type==='image'){
            el.alt=file.name;
            el.onload=()=>{if(id===revision)showImage(el);};
            el.onerror=()=>{if(id===revision){zoom.hidden=true;empty('alert','图片无法读取，请检查文件内容');}};
            empty('clock','正在读取…');
          }else{
            const link=document.createElement('a');
            link.href=url;link.target='_blank';link.rel='noopener';link.textContent='在新窗口打开';
            info.append(' · ',link);view.append(el);
          }
        }else throw Error('不支持该文件格式，请选择左侧列出的格式');
      }catch(e){if(id===revision)empty('alert',e.message);}
    }
    function add(batch){
      if(!batch.length)return;
      files.unshift(...batch);list.scrollTop=0;select(files[0]);
    }
    drop.onclick=()=>input.click();
    input.onchange=()=>{add([...input.files]);input.value='';};
    root.ondragover=e=>{e.preventDefault();drop.classList.add('is-over');};
    root.ondragleave=e=>{if(!root.contains(e.relatedTarget))drop.classList.remove('is-over');};
    root.ondrop=e=>{e.preventDefault();drop.classList.remove('is-over');add([...e.dataTransfer.files]);};
    list.onclick=e=>{
      const btn=e.target.closest('button');if(!btn)return;
      let index=Number(btn.dataset.file??btn.dataset.remove);
      if(btn.hasAttribute('data-remove')){
        const [removed]=files.splice(index,1);
        index=Math.min(files.length-1,index);
        if(removed===current)select(files[index]);else renderList();
      }else if(files[index]!==current)select(files[index]);
      (list.querySelector(`[data-file="${index}"]`)||drop).focus();
    };
    // 支持 moveBefore 的浏览器可以保留 PDF 阅读器当前页。
    function moveViewer(container){
      if(container.moveBefore)container.moveBefore(viewer,null);
      else container.append(viewer);
    }
    expand.onclick=()=>{
      if(overlay){N.close(overlay);return;}
      overlay=document.createElement('div');overlay.className='nv-overlay na-expanded';
      overlay.innerHTML='<div class="nv-modal"></div>';document.body.append(overlay);
      moveViewer(overlay.firstChild);
      expand.title='关闭放大预览';expand.setAttribute('aria-label','关闭放大预览');expand.innerHTML=N.icon('x');
      overlay.addEventListener('nv:close',()=>{
        moveViewer(root);overlay.remove();overlay=null;
        expand.title='放大预览';expand.setAttribute('aria-label',expand.title);expand.innerHTML=expandIcon;
        expand.focus({preventScroll:true});
      },{once:true});
      N.open(overlay);expand.focus({preventScroll:true});
    };
    select(files[0],false);
  }

  // 课程示例共享一份表格逻辑，筛选、排序、分页先作用于数据，再渲染当前页。
  const majors=Object.keys(org).concat('公共教学部');
  const states=['待审核','已通过','审核中','已驳回','草稿'];
  const tones=['warning','success','primary','danger','neutral'];
  const term=['2026-2027-1','2025-2026-2'];
  const fields=['代码','课程名称','学院','负责教师','学时','学期','状态'];
  function samples(){
    const names=['机械制图与 CAD','轨道交通信号基础','电工电子技术','大学英语（一）','数控加工工艺','城市轨道交通运营组织','电气控制与 PLC 技术','高等数学','机械设计基础','列车运行控制系统','自动化生产线安装与调试','大学语文'];
    return Array.from({length:36},(_,i)=>({
      code:['JD','GD','DQ','GG'][i%4]+(1024+i),name:names[i%12]+(i<12?'':i<24?' · 实训':' · 拓展'),
      college:majors[i%4],teacher:demoPeople[i%6],hours:[64,48,72,32,56][i%5],term:term[i<24?0:1],state:states[i%5],
      records:[['12-18 09:20',demoPeople[i%6],'录入课程','create']]
    }));
  }
  const courseStatus=r=>`<span class="nv-status nv-${tones[states.indexOf(r.state)]||'neutral'}">${esc(r.state)}</span>`;
  function courseLayer(icon,...args){
    const origin=document.activeElement?.getBoundingClientRect();
    const el=layer(...args);
    el.classList.add('na-course-layer');
    if(origin){
      el.style.setProperty('--from-x',(origin.x+origin.width/2-innerWidth/2)*.08+'px');
      el.style.setProperty('--from-y',(origin.y+origin.height/2-innerHeight/2)*.12+'px');
    }
    el.querySelector('h3').insertAdjacentHTML('afterbegin',N.icon(icon));
    return el;
  }
  // 基础表、课程管理的单条和批量审核共用摘要、意见框和页脚。
  function reviewCourses(batch,onDecision){
    const summary=batch.map(r=>`<li><div><b>${esc(r.name)}</b><small>${[r.code,r.college,r.teacher].filter(Boolean).map(esc).join(' · ')}</small></div>${courseStatus(r)}</li>`).join('');
    const el=courseLayer('stamp',batch.length===1?'课程审核':'批量审核 · '+batch.length+' 项',
      `<ul class="na-review-list">${summary}</ul><div class="na-approval"></div>`);
    el.classList.add('na-review-dialog');
    const host=el.querySelector('.na-approval');
    approval(host,{footer:el.querySelector('.nv-modal-foot'),onSubmit:result=>{
      N.close(el,true);
      onDecision(result);
    }});
    N.init(host);guard(el);host.querySelector('textarea').focus();
  }
  function courses(root,{rows=samples()}={}){
    const now=()=>{const d=new Date();return N.dateKey(d)+' '+d.toTimeString().slice(0,8);};
    const field=(label,control,required=false)=>`<div class="nv-field"><label class="nv-label${required?' is-required':''}">${label}</label>${control}</div>`;
    const select=(items)=>`<select class="nv-input">${options(items)}</select>`;
    const input=(value='',attr='')=>`<input class="nv-input" value="${esc(value)}" ${attr}>`;
    root.classList.add('na-courses');
    root.innerHTML=`<div class="nv-filter is-collapsed">
      ${field('课程',input('','type="search" placeholder="课程名称或代码"'))+field('开课学院',select(['全部',...majors]))+field('审核状态',select(['全部',...states]))+field('学年学期',select(['全部',...term]))+field('负责教师',input('','placeholder="输入姓名"'))}
      <div class="nv-filter-actions"><button class="nv-btn nv-btn-text nv-filter-toggle"><span>展开</span>${N.icon('chevronDown')}</button><button class="nv-btn" data-nv-reset>重置</button><button class="nv-btn nv-btn-primary" data-nv-query>${N.icon('search')}查询</button></div>
    </div>
    <div class="nv-toolbar na-tools">
      <div class="na-picked nv-selection" hidden><b aria-live="polite"></b>${button('批量审核','review','nv-btn-sm','stamp')+button('取消选择','clear','nv-btn-sm nv-btn-text')}</div>
      ${button('新建课程','new','nv-btn-soft','plus')+button('导入','import','','upload')+button('<span>导出</span>','export','','download')}
      <span class="nv-toolbar-spacer"></span>
      <div class="nv-table-tools" role="group" aria-label="表格工具">
        <select class="nv-input" data-nv-tool="density" aria-label="表格密度"><option value="compact">紧凑</option><option value="standard" selected>标准</option><option value="comfort">舒适</option></select>
        <button type="button" class="nv-tool" data-action="columns" data-nv-tip="列设置">${N.icon('settings')}</button>
        <button type="button" class="nv-tool" data-action="refresh" data-nv-tip="刷新">${N.icon('refresh')}</button>
      </div>
    </div>
    <div class="nv-table-wrap nv-list-frame" tabindex="0" aria-label="课程表格"></div>
    <div class="nv-pager"><span class="nv-pager-total">共 <b>0</b> 条</span><select class="nv-input" style="width:110px;height:32px"><option>10 条/页</option><option>20 条/页</option><option>50 条/页</option></select></div>`;
    const q=s=>root.querySelector(s), wrap=q('.nv-table-wrap'), pager=q('.nv-pager');
    const keys=['code','name','college','teacher','hours','term','state'];
    const widths=[96,194,145,100,74,125,98], hidden=new Set([5]), selected=new Set();
    let filters=[], sort=-1, direction=1, density='standard',filtered=[],visible=[];
    function mark(){
      q('.na-picked').hidden=!selected.size;
      q('.na-picked b').textContent='已选 '+selected.size+' 项';
      q('[data-action=export] span').textContent=selected.size?'导出所选':'导出';
      const all=q('thead input');
      if(!all)return;
      const count=visible.filter(r=>selected.has(r)).length;
      all.checked=!!visible.length && count===visible.length;all.indeterminate=count>0&&count<visible.length;
      all.disabled=!visible.length;
      root.querySelectorAll('tbody input').forEach(x=>{
        x.checked=selected.has(visible[x.value]);x.closest('tr').classList.toggle('is-selected',x.checked);
      });
    }
    const actions=`<div class="nv-row-acts na-row-actions">
      <button class="nv-tool" type="button" data-action="view" aria-label="查看" title="查看课程">${N.icon('eye')}</button>
      <button class="nv-tool" type="button" data-action="edit" aria-label="编辑" title="编辑课程">${N.icon('edit')}</button>
      <i aria-hidden="true"></i>${button('审核','review','nv-btn-text nv-btn-sm')}</div>`;
    // 只将宽屏余量分给数据列，复选框和操作列保持固定宽度。
    function sizeTable(){
      const table=q('.na-list');
      const cols=[...table.querySelectorAll('[data-width]')];
      const total=cols.reduce((sum,col)=>sum+widths[col.dataset.width],44+150);
      table.style.width=total+'px';
      table.style.setProperty('--na-extra',`max(0px, (100cqw - ${total+2}px) / ${cols.length})`);
    }
    function render(page,keep=false){
      const y=wrap.scrollTop,x=wrap.scrollLeft;
      const [keyword,col,st,semester,teacher]=filters;
      filtered=rows.filter(r=>(!keyword||(r.name+r.code).toLowerCase().includes(keyword.toLowerCase())) &&
        (!col||col==='全部'||r.college===col)&&(!st||st==='全部'||r.state===st)&&(!semester||semester==='全部'||r.term===semester)&&(!teacher||r.teacher.includes(teacher)));
      if(sort>=0)filtered.sort((a,b)=>String(a[keys[sort]]).localeCompare(String(b[keys[sort]]),'zh-CN',{numeric:true})*direction);
      const pg=N.pager(pager,{total:filtered.length,page:page||pager.nvPage?.page||1});
      visible=filtered.slice((pg.page-1)*pg.size,pg.page*pg.size);
      const enabled=keys.map((_,i)=>i).filter(i=>!hidden.has(i));
      const check=(i,label)=>`<label class="nv-check"><input type="checkbox" aria-label="${esc(label)}" value="${i}"><span></span></label>`;
      const th=enabled.map(i=>`<th ${sort===i?'aria-sort="'+(direction>0?'ascending':'descending')+'"':''} class="${i===4?'nv-col-num':''}">
        <button data-sort="${i}">${fields[i]}${N.sortIcon}</button>
        <input type="range" min="${i===4?72:96}" max="400" value="${widths[i]}" aria-label="调整${fields[i]}列宽" data-col="${i}"></th>`).join('');
      wrap.innerHTML=`<table class="nv-table nv-list na-list" data-density="${density}">
        <colgroup><col style="width:44px">${enabled.map(i=>`<col data-width="${i}" style="width:calc(${widths[i]}px + var(--na-extra))">`).join('')}<col style="width:150px"></colgroup>
        <thead><tr><th>${check(-1,'选择本页')}</th>${th}<th class="nv-col-act">操作</th></tr></thead>
        <tbody>${visible.map((r,j)=>`<tr data-row="${j}" style="--nv-d:${Math.min(j,8)*36}ms"><td>${check(j,'选择'+r.name)}</td>${enabled.map(i=>`<td title="${esc(r[keys[i]])}" class="${i===4?'nv-col-num':''}">${i===6?courseStatus(r):i===1?'<b>'+esc(r.name)+'</b>':esc(r[keys[i]])}</td>`).join('')}
          <td class="nv-col-act">${actions}</td></tr>`).join('')}</tbody></table>`;
      if(visible.length)sizeTable();
      else wrap.innerHTML='<div class="na-empty">没有匹配的课程 '+button('清空筛选','reset','nv-btn-text')+'</div>';
      wrap.scrollTop=keep?y:0;wrap.scrollLeft=x;mark();
      emit(root,{page:pg.page,total:pg.total,size:pg.size});
    }
    function edit(row){
      const r=row||{code:'',name:'',college:majors[0],teacher:'',hours:48,term:term[0],state:'草稿',records:[]};
      const controls=[input(r.code),input(r.name),select(majors.includes(r.college)?majors:[r.college,...majors]),input(r.teacher),input(r.hours,'type="number" min="1"'),select(term.includes(r.term)?term:[r.term,...term])];
      const grouped=controls.map((c,i)=>field(fields[i],c,true));
      const body='<div class="nv-section-title">基本信息</div><div class="nv-form">'+grouped.slice(0,2).join('')+'</div>'+
        '<div class="nv-section-title">教学安排</div><div class="nv-form">'+grouped.slice(2).join('')+'</div>';
      const el=courseLayer(row?'edit':'plus',row?'编辑课程':'新建课程',body,'保存',()=>{
        const data=[...el.querySelectorAll('input,select')].map(x=>x.value.trim());
        if(rows.some(other=>other!==r&&other.code===data[0])){
          const code=el.querySelector('input');code.setCustomValidity('代码重复');code.dataset.error='此课程代码已存在';
          code.oninput=()=>code.setCustomValidity(''); N.validate(el);return false;
        }
        const changes=controls.flatMap((_,i)=>String(r[keys[i]])!==data[i]?[[fields[i],r[keys[i]],data[i]]]:[]);
        data[4]=+data[4];data.forEach((v,i)=>r[keys[i]]=v);
        if(!row)rows.unshift(r);
        r.records.push(row
          ?[now(),'评审人',changes.length?'修改课程':'保存课程','edit',changes.length?changes:null]
          :[now(),'评审人','新建课程','create']);
        render(row?undefined:1,!!row);N.toast('课程已保存到本地演示');
      });
      el.querySelectorAll('select').forEach((sel,i)=>{sel.value=i?r.term:r.college;sel.dispatchEvent(new Event('change'));});
      guard(el);
    }
    function view(r){
      const el=courseLayer('book',r.name,`<div class="nv-desc" style="--nv-cols:2">${keys.map((k,i)=>`<div>${fields[i]}<b>${esc(r[k])}</b></div>`).join('')}</div><div class="na-history"></div>`,null,null,true);
      history(el.querySelector('.na-history'),r);
    }
    function review(batch){
      reviewCourses(batch,({decision,comment})=>{
        batch.forEach(r=>{
          r.state=decision==='同意'?'已通过':'已驳回';
          r.records.push([now(),'评审人',decision,decision==='驳回'?'reject':'done',comment]);
        });
        selected.clear();render(undefined,true);
        wrap.focus({preventScroll:true});N.toast('已更新本地演示记录');
      });
    }
    function columns(){
      courseLayer('settings','列设置',fields.map((x,i)=>`<div class="na-column"><label class="nv-check"><input type="checkbox" ${hidden.has(i)?'':'checked'} ${i===1?'disabled':''}><span></span>${x}</label><input aria-label="${x}宽度" class="nv-input" type="number" required min="${i===4?72:96}" max="400" value="${widths[i]}"> px</div>`).join(''),'应用',el=>{
        const list=[...el.querySelectorAll('.na-column')];
        if(!list.every(x=>x.lastElementChild.reportValidity())) return false;
        list.forEach((x,i)=>{widths[i]=+x.lastElementChild.value;x.querySelector('input').checked?hidden.delete(i):hidden.add(i);});
        render(undefined,true);
      });
    }
    function reload(){
      const refresh=q('.nv-tool[data-action=refresh]');
      if (refresh.getAttribute('aria-busy')==='true') return;
      refresh.setAttribute('aria-busy','true');
      const offset=wrap.scrollTop;
      wrap.innerHTML='<div class="na-empty" role="status">正在读取课程…</div>';
      setTimeout(()=>{refresh.removeAttribute('aria-busy');render();wrap.scrollTop=offset;},280);
    }
    root.addEventListener('nv:query',e=>{filters=e.detail.values.map(s=>s.trim());selected.clear();render(1);});
    root.addEventListener('nv:page',e=>render(e.detail.page));
    root.addEventListener('nv:size',()=>render(1));
    q('[data-nv-tool=density]').addEventListener('change',e=>{density=e.target.value;render(undefined,true);});
    root.onkeydown=e=>{if(e.key==='Enter' && e.target.matches('.nv-filter input'))q('[data-nv-query]').click();};
    wrap.onchange=e=>{
      if(e.target.type!=='checkbox')return;
      const list=e.target.value==='-1'?visible:[visible[+e.target.value]];
      list.forEach(r=>e.target.checked?selected.add(r):selected.delete(r));mark();
    };
    wrap.addEventListener('pointerdown',e=>{
      const slider=e.target;
      if (!slider.matches('input[data-col]')) return;
      e.preventDefault();
      slider.setPointerCapture(e.pointerId);
      const start=e.clientX, width=+slider.value;
      slider.onpointermove=move=>{
        slider.value=width+move.clientX-start;
        slider.dispatchEvent(new Event('input',{bubbles:true}));
      };
      slider.onlostpointercapture=()=>{slider.onpointermove=null;};
    });
    wrap.oninput=e=>{
      const i=e.target.dataset.col;if(i==null)return;
      widths[i]=+e.target.value;
      q('col[data-width="'+i+'"]').style.width=`calc(${widths[i]}px + var(--na-extra))`;
      sizeTable();
    };
    root.addEventListener('click',e=>{
      const b=e.target.closest('button');if(!b)return;
      const row=visible[b.closest('tr')?.dataset.row];
      if(b.dataset.sort!=null){
        const i=+b.dataset.sort;direction=i===sort?-direction:1;sort=i;render(1);q('[data-sort="'+i+'"]').focus();return;
      }
      switch(b.dataset.action){
        case 'columns':columns();break;
        case 'edit':case 'new':edit(row);break;
        case 'view':view(row);break;
        case 'review':review(row?[row]:[...selected]);break;
        case 'clear':selected.clear();mark();q('thead input')?.focus({preventScroll:true});break;
        case 'reset':q('[data-nv-reset]').click();break;
        case 'refresh':reload();break;
        case 'export':{
          const list=selected.size?[...selected]:filtered;
          if(!list.length)return N.toast('没有可导出的课程||info');
          download('课程列表',[header,...list.map(r=>[r.code,r.name,r.hours,r.teacher])]);break;
        }
        case 'import':{
          const el=courseLayer('upload','导入课程','<div class="na-import"></div>');
          el.classList.add('na-import-dialog');
          importer(el.querySelector('.na-import'),{existing:rows.map(r=>r.code),onFinish:()=>N.close(el,true),onImport:batch=>{
            rows.unshift(...batch.map(([code,name,hours,teacher])=>({code,name,hours:+hours,teacher,term:'未指定',college:'未指定',state:'草稿',records:[[now(),'评审人','导入课程','create']]})));
            q('[data-nv-reset]').click();
          }});break;
        }
      }
    });
    N.init(root);render(1);
    return {refresh:reload,fail:()=>{
      wrap.innerHTML='<div class="na-empty" role="alert">示例加载失败 '+button('重试','refresh','nv-btn-text')+'</div>';
    }};
  }
  // 基础表示例保留双行单元格，操作只修改当前示例。
  function bindTable(table){
    const demo=table.closest('.doc-demo')||table.parentElement.parentElement;
    const toolbar=demo.querySelector('[data-nv-bulk="#'+table.id+'"]');
    demo.addEventListener('click',async e=>{
      const b=e.target.closest('.nv-row-acts button,.nv-bulk button:not([data-nv-bulk-clear]),.nv-list-tools [data-action=export]');
      if(!b||(!table.contains(b)&&!toolbar?.parentElement.contains(b)))return;
      const tr=b.closest('tr');
      const rows=tr?[tr]:[...table.querySelectorAll('tr.is-selected')];
      if(!rows.length)return;
      const names=rows.map(r=>r.querySelector('b').textContent);
      const action=b.dataset.action;
      if(action==='export'){
        download('已选课程',[header,...rows.map((r,i)=>[r.querySelector('small').textContent.split(' ')[0],names[i],r.cells[4].textContent,r.cells[3].textContent])]);
      }else if(action==='view'){
        courseLayer('book',names[0],'<div class="nv-desc">'+[2,3,4,5].map(i=>'<div>'+esc(table.rows[0].cells[i].textContent)+'<b>'+esc(tr.cells[i].textContent)+'</b></div>').join('')+'</div>',null,null,true);
      }else if(action==='edit'){
        const el=courseLayer('edit','修改课程','<div class="nv-form"><div class="nv-field"><label class="nv-label is-required">课程名称</label><input class="nv-input" value="'+esc(names[0])+'"></div><div class="nv-field"><label class="nv-label is-required">学时</label><input type="number" min="1" class="nv-input" value="'+esc(tr.cells[4].textContent)+'"></div></div>','保存',panel=>{
          const [name,hours]=panel.querySelectorAll('input');
          tr.querySelector('b').textContent=name.value.trim();
          tr.querySelector('input').setAttribute('aria-label','选择'+name.value.trim());
          tr.cells[4].textContent=hours.value;
        });
        guard(el);
      }else if(action==='delete'){
        if(await N.confirm({title:'从示例移除这门课程？',desc:names[0],type:'danger',okText:'移除'})){
          tr.remove(); table.querySelector('tbody input')?.dispatchEvent(new Event('change',{bubbles:true}));
        }
      }else if(action==='review'){
        const batch=rows.map((r,i)=>({
          name:names[i], code:r.querySelector('small').textContent.split(' · ')[0],
          college:r.cells[2].textContent, teacher:r.cells[3].textContent, state:r.querySelector('.nv-status').textContent
        }));
        reviewCourses(batch,({decision})=>{
          rows.forEach(r=>{
            const status=r.querySelector('.nv-status'),pass=decision==='同意';
            status.textContent=pass?'已通过':'已驳回'; status.className='nv-status '+(pass?'nv-success':'nv-danger');
          });
          toolbar?.querySelector('[data-nv-bulk-clear]')?.click();
          if(!tr)table.querySelector('thead input')?.focus({preventScroll:true});
        });
      }
    });
  }
  // 两个演示入口共用单键动效切换，链接带上当前模式。
  function motionSwitch(control){
    const modes=[
      ['off','2D','静态','M9 6h22a5 5 0 0 1 5 5v18a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V11a5 5 0 0 1 5-5Z'],
      ['standard','标','标准','M12 6h18a5 5 0 0 1 5 5v16a5 5 0 0 1-5 5H12a5 5 0 0 1-5-5V11a5 5 0 0 1 5-5ZM4 14v15a6 6 0 0 0 6 6h15'],
      ['enhanced','3D','增强','M4 11h25v24H4zM4 11l7-6h25v24l-7 6m0-24 7-6']
    ];
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    const defaultMode=control.dataset.motionDefault==='enhanced'?'enhanced':'standard';
    const requested=new URLSearchParams(location.search).get('motion')||defaultMode;
    const links=document.querySelectorAll('a[href^="courses.html"],.na-head a[href^="index.html"]');
    function sync(){
      const i=modes.findIndex(m=>m[0]===N.motionMode);
      const [mode,text,name,path]=modes[i];
      control.disabled=reduced.matches;
      control.dataset.mode=mode;
      const tip=reduced.matches?'已跟随系统减少动态效果':name+'动效 · 切换到'+modes[(i+1)%3][2];
      control.dataset.nvTip=tip;control.setAttribute('aria-label',tip);
      control.innerHTML=`<svg aria-hidden="true" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="${path}"/></svg><span>${text}</span>`;
      links.forEach(a=>{
        const url=new URL(a.href);
        if(mode==='standard')url.searchParams.delete('motion');else url.searchParams.set('motion',mode);
        a.href=url.pathname.split('/').pop()+url.search+url.hash;
      });
    }
    if(modes.some(([mode])=>mode===requested))N.setMotion(requested);
    sync();
    document.addEventListener('nv:motion',sync);
    control.onclick=()=>{
      const index=modes.findIndex(m=>m[0]===N.motionMode);
      N.setMotion(modes[(index+1)%3][0]);
      const url=new URL(location.href);
      if(N.motionMode===defaultMode)url.searchParams.delete('motion');else url.searchParams.set('motion',N.motionMode);
      window.history.replaceState(window.history.state,'',url);
    };
  }
  const motionControl=document.querySelector('[data-motion-cycle]');
  if(motionControl)motionSwitch(motionControl);

  N.academic={bindTable,dateRange,multi,tree,people,courses,importer,preview,editable,schedule,approval,transfer,history,guard};
  N.mountAcademic=function(parent=document){
    parent.querySelectorAll('[data-academic]').forEach(el=>{
      if(el.academicReady)return;
      const fn=N.academic[el.dataset.academic]; if(!fn)return;
      el.academicReady=true; el.api=fn(el); N.init(el);
    });
  };
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>N.mountAcademic());
  else N.mountAcademic();
})(window.Nova);
