'use strict';'require baseclass';'require fs';'require rpc';var callSystemInfo=rpc.declare({object:'system',method:'info'});var ZW_CSS=['#view .zw-section {','  padding: var(--field-gap) var(--section-inset);','}','#view .zw-section > .cbi-title { margin: 0 0 .75rem 0; padding: 0; }','#view .zw-section > .cbi-title > h3 {','  font-size: .8rem; font-weight: 600; letter-spacing: .5px;','  text-transform: uppercase; color: var(--muted-text);','  margin: 0; padding: 0; border: 0;','}','#view .cbi-section:has(> div > .zw-kpis) {','  background: transparent; border: 0; box-shadow: none; padding: 0;','}','#view .cbi-section:has(> div > .zw-kpis) > .cbi-title { display: none; }','#view .zw-section .table { margin: 0; border: 0; }','#view .zw-section .table .tr > .td {','  border-bottom: 1px solid var(--border-color);','  padding: .55rem .5rem;','}','#view .zw-section .table .tr:last-child > .td { border-bottom: 0; }','.zw-kpis {','  display: grid;','  grid-template-columns: repeat(4, minmax(0, 1fr));','  gap: var(--section-gap);','}','@media (max-width: 1100px) { .zw-kpis { grid-template-columns: repeat(2, minmax(0, 1fr)); } }','@media (max-width: 620px)  { .zw-kpis { grid-template-columns: minmax(0, 1fr); } }','.zw-kpi {','  background: var(--surface-color);','  border: 1px solid var(--border-color);','  border-radius: var(--radius-card);','  padding: .9rem 1rem;','  min-width: 0;','}','.zw-kpi-head {','  display: flex; justify-content: space-between; align-items: baseline;','  gap: .5rem; color: var(--muted-text); font-size: .78rem;','  margin-bottom: .5rem;','}','.zw-kpi-head .sub {','  font-family: ui-monospace, Consolas, monospace;','  font-size: .72rem; opacity: .85; white-space: nowrap;','}','.zw-kpi-body { position: relative; display: grid; place-items: center; min-height: 6.75rem; }','.zw-donut-wrap { position: relative; width: 6.75rem; height: 6.75rem; }','.zw-donut { position: absolute; inset: 0; border-radius: 50%; }','.zw-donut-hole { position: absolute; inset: .7rem; border-radius: 50%; background: var(--surface-color); }','.zw-donut-center { position: absolute; inset: 0; display: grid; place-items: center; text-align: center; line-height: 1.15; }','.zw-donut-center b { display: block; font-size: 1.3rem; font-weight: 650; color: var(--text-strong); }','.zw-donut-center b.sm { font-size: .95rem; }','.zw-donut-center span { font-size: .7rem; color: var(--muted-text); }','.zw-big { font-size: 1.85rem; font-weight: 650; line-height: 1.15; letter-spacing: -.5px; color: var(--text-strong); }','.zw-unit { font-size: .8rem; color: var(--muted-text); font-weight: 500; margin-left: .2rem; }','.zw-legend { display: flex; flex-wrap: wrap; gap: .4rem .8rem; margin-top: .6rem; font-size: .72rem; color: var(--muted-text); }','.zw-legend > div { display: flex; align-items: center; gap: .35rem; white-space: nowrap; }','.zw-dot { width: .5rem; height: .5rem; border-radius: 3px; display: inline-block; flex: none; }','.zw-bar { height: .42rem; border-radius: 999px; background: var(--surface-contrast); overflow: hidden; margin-top: .75rem; }','.zw-bar > i { display: block; height: 100%; border-radius: 999px; }','.zw-tip { color: var(--muted-text); font-size: .72rem; margin-top: .45rem; display: flex; justify-content: space-between; }','.zw-meter { height: .48rem; border-radius: 999px; background: var(--surface-contrast); overflow: hidden; min-width: 5rem; }','.zw-meter > i { display: block; height: 100%; border-radius: 999px; }','.zw-grid2 {','  display: grid;','  grid-auto-flow: column;','  grid-auto-columns: minmax(0, 1fr);','  gap: var(--section-gap);','}','@media (max-width: 1000px) {','  .zw-grid2 {','    grid-auto-flow: row;','    grid-auto-columns: auto;','    grid-template-columns: minmax(0, 1fr);','  }','}','.zw-grid2 > .cbi-section { margin: 0; min-width: 0; }','.zw-kv { display: grid; grid-template-columns: 5.5rem minmax(0, 1fr); gap: .55rem .8rem; margin: 0; font-size: .82rem; }','.zw-kv dt { color: var(--muted-text); }','.zw-kv dd { margin: 0; color: var(--text-strong); overflow-wrap: anywhere; }','.zw-tip-center { justify-content: center; }','.zw-store + .zw-store { margin-top: .95rem; }','.zw-store .zw-bar { margin-top: 0; }','.zw-store-head { display: flex; justify-content: space-between; align-items: baseline; gap: .6rem; font-size: .8rem; margin-bottom: .4rem; }','.zw-store-head > span:last-child { color: var(--text-strong); font-variant-numeric: tabular-nums; white-space: nowrap; }','.zw-note {','  margin-top: .7rem; padding-top: .65rem;','  border-top: 1px solid var(--border-color);','  font-size: .72rem; color: var(--muted-text); line-height: 1.6;','}','.zw-mono { font-family: ui-monospace, Consolas, monospace; font-size: .76rem; }','.zw-dim { color: var(--muted-text); }','.zw-ok { color: var(--success); }','.zw-warn { color: var(--warning); }','.zw-crit { color: var(--danger); }'].join('\n');function injectStyle(){if(document.querySelector('style[data-zerowrt-overview]'))
return;var style=document.createElement('style');style.type='text/css';style.setAttribute('data-zerowrt-overview','1');style.appendChild(document.createTextNode(ZW_CSS));document.head.appendChild(style);}

function pct(value,max){if(!(max>0))
return 0;return Math.min(100,Math.max(0,value*100/max));}
function human(bytes){var units=['B','KB','MB','GB','TB'],value=bytes||0,i=0;while(value>=1024&&i<units.length-1){value/=1024;i++;}
return(i?value.toFixed(2):String(Math.round(value)))+' '+units[i];}
function donut(segments,big,sub,bigSm){var stops=[],acc=0;for(var i=0;i<segments.length;i++){var p=segments[i].p;if(!(p>0))
continue;stops.push('%s %.3f%% %.3f%%'.format(segments[i].c,acc,acc+p));acc+=p;}
if(!stops.length)
stops.push('var(--surface-contrast) 0 100%');return E('div',{'class':'zw-donut-wrap'},[E('div',{'class':'zw-donut','style':'background:conic-gradient(%s)'.format(stops.join(', '))}),E('div',{'class':'zw-donut-hole'}),E('div',{'class':'zw-donut-center'},[E('b',{'class':bigSm?'sm':''},[big]),E('span',{},[sub])])]);}
function legend(items){return E('div',{'class':'zw-legend'},items.map(function(item){return E('div',{},[E('i',{'class':'zw-dot','style':'background:%s'.format(item.c)}),'%s %s'.format(item.t,item.v)]);}));}
function card(title,sub,body,foot){return E('div',{'class':'zw-kpi'},[E('div',{'class':'zw-kpi-head'},[E('span',{},[title]),E('span',{'class':'sub'},[sub])]),E('div',{'class':'zw-kpi-body'},[body]),foot]);}
function renderMemoryCard(mem){var total=mem.total||0,free=mem.free||0,cached=(mem.cached||0)+(mem.buffered||0),realUsed=Math.max(0,total-free-cached),avail=(mem.available!=null)?mem.available:free;if(!total)
return card('内存','?',E('div',{'class':'zw-big'},['?']),E([]));return card('内存',human(total),donut([{c:'var(--primary)',p:pct(realUsed,total)},{c:'var(--warning)',p:pct(cached,total)},{c:'var(--surface-contrast)',p:pct(free,total)}],Math.round(pct(avail,total))+'%','可用'),legend([{c:'var(--surface-contrast)',t:'空闲',v:Math.round(pct(free,total))+'%'},{c:'var(--warning)',t:'缓存',v:Math.round(pct(cached,total))+'%'},{c:'var(--primary)',t:'已用',v:Math.round(pct(realUsed,total))+'%'}]));}
function renderDiskCard(root){var total=(root.total||0)*1024,used=(root.used||0)*1024,avail=(root.avail!=null)?root.avail*1024:Math.max(0,total-used),denom=(used+avail)||total;if(!total)
return card('磁盘空间','?',E('div',{'class':'zw-big'},['?']),E([]));return card('磁盘空间',human(total),donut([{c:'var(--primary)',p:pct(used,denom)},{c:'var(--surface-contrast)',p:pct(avail,denom)}],human(avail),'可用',true),legend([{c:'var(--surface-contrast)',t:'空闲',v:human(avail)},{c:'var(--primary)',t:'已用',v:human(used)}]));}

'use strict';
'require baseclass';
'require fs';
'require rpc';

var callSystemInfo = rpc.declare({ object: 'system', method: 'info' });

/* 从多个传感器读温度，全部失败则该位置为 null */
var callSystemInfo = rpc.declare({ object: 'system', method: 'info' });

/* 从多个传感器读温度，全部失败则该位置为 null */
function readOne(path) {
	return L.resolveDefault(fs.read(path), '').then(function (c) {
		var v = parseFloat(String(c).trim());
		if (!isFinite(v) || v <= 0) return null;
		/* 传感器通常返回毫度；极少数驱动返回度 */
		return v > 1000 ? v / 1000 : v;
	});
}

function readAllTemps() {
	return L.resolveDefault(fs.list('/sys/class/thermal'), []).then(function (zones) {
		var cpu = null;
		var jobs = [];
		(zones || []).forEach(function (z) {
			/* sysfs 下 thermal_zoneN 通常是 symlink，type 也可能是 'directory' */
			if (z.type === 'file' || !/^thermal_zone\d+$/.test(z.name)) return;
			var base = '/sys/class/thermal/' + z.name;
			jobs.push(L.resolveDefault(fs.read(base + '/type'), '').then(function (t) {
				t = String(t).trim();
				return readOne(base + '/temp').then(function (v) {
					return { type: t, temp: v };
				});
			}));
		});
		/* hwmon 下的 Wi-Fi PHY */
		jobs.push(L.resolveDefault(fs.list('/sys/class/hwmon'), []).then(function (hws) {
			var inner = [];
			(hws || []).forEach(function (h) {
				if (h.type === 'file') return;
				if (!/^hwmon\d+$/.test(h.name)) return;
				var base = '/sys/class/hwmon/' + h.name;
				inner.push(L.resolveDefault(fs.read(base + '/name'), '').then(function (n) {
					n = String(n).trim();
					if (!/^mt7915_phy/.test(n)) return null;
					return readOne(base + '/temp1_input').then(function (v) {
						return { type: n, temp: v };
					});
				}));
			});
			return Promise.all(inner);
		}));
		return Promise.all(jobs).then(function (rs) {
			var flat = [];
			rs.forEach(function (r) {
				if (Array.isArray(r)) flat = flat.concat(r);
				else if (r) flat.push(r);
			});
			var soc = null, wifi = [];
			flat.forEach(function (r) {
				if (!r || r.temp == null) return;
				if (r.type === 'cpu-thermal' || /cpu|soc|lvts/i.test(r.type)) {
					if (!soc) soc = r;
				} else if (/^mt7915_phy/.test(r.type)) {
					wifi.push(r);
				}
			});
			return { soc: soc, wifi: wifi };
		});
	});
}

function renderTempCardV2(t) {
	if (!t || !t.soc) {
		return card('温度', '?', E('div', { 'class': 'zw-big' }, ['?']), E([]));
	}
	var soc = Math.round(t.soc.temp);
	var cls = soc >= 85 ? 'zw-crit' : (soc >= 70 ? 'zw-warn' : 'zw-ok');
	var note = soc >= 85 ? '温度偏高' : (soc >= 70 ? '略高' : '正常范围');
	var width = Math.min(100, Math.max(0, soc));
	var wifiSub = t.wifi.length
		? 'Wi-Fi ' + t.wifi.map(function (w) { return Math.round(w.temp) + '°C'; }).join(' / ')
		: '';
	var body = E('div', {}, [
		E('div', { 'class': 'zw-big ' + cls }, [String(soc), E('span', { 'class': 'zw-unit' }, ['°C'])]),
		E('div', { 'class': 'zw-tip zw-tip-center' }, [note + (wifiSub ? ' · ' + wifiSub : '')])
	]);
	var foot = E([
		E('div', { 'class': 'zw-bar' }, [E('i', { 'style': 'width:' + width + '%;background:linear-gradient(90deg,var(--success),var(--warning),var(--danger))' })]),
		E('div', { 'class': 'zw-tip' }, [E('span', {}, ['SoC 热点']), E('span', {}, ['0°C / 100°C'])])
	]);
	return card('CPU 温度', 'Tj 最大 115°C', body, foot);
}

function durationParts(seconds,withSeconds){var sec=Math.max(0,Math.floor(seconds||0)),days=Math.floor(sec/86400),hours=Math.floor((sec%86400)/3600),mins=Math.floor((sec%3600)/60),parts=[];function unit(text){return E('span',{'class':'zw-unit'},[text]);}
if(days>0)
parts.push(String(days),unit('天'),' ');parts.push(String(hours),unit('小时'),' ',String(mins),unit('分'));if(withSeconds)
parts.push(' ',String(sec%60),unit('秒'));return parts;}
function renderUptimeCard(systeminfo){var uptime=systeminfo.uptime||0,load=Array.isArray(systeminfo.load)?systeminfo.load:[0,0,0],one=load[0]/65535.0,loadStr='%.2f \u00b7 %.2f \u00b7 %.2f'.format(one,load[1]/65535.0,load[2]/65535.0);return card('已运行时间','负载 %.2f'.format(one),E('div',{},[E('div',{'class':'zw-big'},durationParts(uptime)),E('div',{'class':'zw-tip zw-tip-center'},['平均负载 '+loadStr])]),E('div',{'class':'zw-legend'},[E('div',{},[E('i',{'class':'zw-dot','style':'background:var(--success)'}),'持续运行中']),E('div',{},[E('i',{'class':'zw-dot','style':'background:var(--surface-contrast)'}),E('span',{},durationParts(uptime,true))])]));}
return baseclass.extend({title:'概览',load:function(){injectStyle();return Promise.all([L.resolveDefault(callSystemInfo(),{}),readAllTemps()]);},render:function(data){var systeminfo=L.isObject(data[0])?data[0]:{},temp=data[1],mem=L.isObject(systeminfo.memory)?systeminfo.memory:{},root=L.isObject(systeminfo.root)?systeminfo.root:{};return E('div',{'class':'zw-kpis'},[renderMemoryCard(mem),renderDiskCard(root),renderTempCardV2(temp),renderUptimeCard(systeminfo)]);}});