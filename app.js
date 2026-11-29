
const pages={
 home:['Home','Infrastructure Overview'],
 administrative:['Administrative','Administrative'],
 servers:['Administrative / Servers','Servers'],
 groups:['Administrative / Server Groups','Server Groups'],
 credentials:['Administrative / Credentials','Credentials'],
 connections:['Administrative / Connections','Connections'],
 tools:['Tools','Tools'],
 discovery:['Tools / Discovery','Discovery'],
 jobs:['Tools / Operations & Jobs','Operations & Jobs'],
 activity:['Tools / Activity Log','Activity Log'],
 exporters:['Exporters','Exporters'],
 installed:['Exporters / Installed Exporters','Installed Exporters'],
 catalog:['Exporters / Catalog','Exporter Catalog'],
 integrations:['Exporters / Monitoring Integrations','Monitoring Integrations'],
 profile:['Profile','Profile'],
 settings:['System / Settings','Control Tower Settings'],
 users:['System / Users & Access','Users & Access']
};
let servers=[
 {name:'PROD-SRV-01',address:'192.168.1.10',os:'Ubuntu 24.04',method:'SSH',status:'Online',last:'Just now'},
 {name:'DB-SRV-02',address:'192.168.1.20',os:'Debian 12',method:'SSH',status:'Online',last:'1 min ago'},
 {name:'APP-SRV-03',address:'192.168.1.30',os:'Rocky Linux 9',method:'SSH',status:'Warning',last:'3 min ago'},
 {name:'MON-SRV-04',address:'192.168.1.40',os:'Ubuntu 22.04',method:'SSH',status:'Online',last:'Just now'},
 {name:'WIN-SRV-05',address:'192.168.1.50',os:'Windows Server 2022',method:'WinRM',status:'Offline',last:'2 hours ago'}
];
let editingIndex=null;
function go(page){
 if(!pages[page])page='home';
 document.querySelectorAll('.page').forEach(p=>p.classList.add('hidden'));
 const target=document.getElementById('page-'+page);if(target)target.classList.remove('hidden');
 document.querySelectorAll('.nav-item').forEach(n=>n.classList.toggle('active',n.dataset.page===page || (['servers','groups','credentials','connections'].includes(page)&&n.dataset.page==='administrative') || (['discovery','jobs','activity'].includes(page)&&n.dataset.page==='tools') || (['installed','catalog','integrations'].includes(page)&&n.dataset.page==='exporters')));
 document.querySelectorAll('.subnav button').forEach(n=>n.classList.toggle('selected',n.dataset.page===page));
 document.getElementById('breadcrumb').textContent=pages[page][0].toUpperCase();
 document.querySelectorAll('.subnav').forEach(s=>s.classList.remove('open'));
 if(['servers','groups','credentials','connections'].includes(page))document.getElementById('sub-administrative').classList.add('open');
 if(['discovery','jobs','activity'].includes(page))document.getElementById('sub-tools').classList.add('open');
 if(['installed','catalog','integrations'].includes(page))document.getElementById('sub-exporters').classList.add('open');
}
document.querySelectorAll('[data-page]').forEach(el=>el.addEventListener('click',()=>{const p=el.dataset.page;if(['administrative','tools','exporters'].includes(p)){const sub=document.getElementById('sub-'+p);sub.classList.toggle('open');go(p==='administrative'?'servers':p==='tools'?'discovery':'installed');}else go(p);}));
function badge(status){const cls=status==='Online'||status==='Success'||status==='Running'?'good':status==='Warning'||status==='Unhealthy'?'warn':status==='Offline'||status==='Failed'?'bad':'neutral';return `<span class="badge ${cls}">${status}</span>`}
function renderServers(){
 const q=(document.getElementById('serverSearch')?.value||'').toLowerCase(),st=document.getElementById('serverStatus')?.value||'all',os=document.getElementById('serverOS')?.value||'all';
 const list=servers.map((s,i)=>({...s,i})).filter(s=>(s.name+' '+s.address+' '+s.os).toLowerCase().includes(q)&&(st==='all'||s.status===st)&&(os==='all'||s.os.includes(os)));
 const body=document.getElementById('serverRows');if(body)body.innerHTML=list.map(s=>`<tr><td><div class="name-main">${esc(s.name)}</div><div class="name-sub">${esc(s.address)}</div></td><td>${esc(s.os)}</td><td>${esc(s.method)}</td><td>${badge(s.status)}</td><td>${esc(s.last)}</td><td><div class="row-actions"><button class="mini-btn" onclick="viewServer(${s.i})">View</button><button class="mini-btn" onclick="editServer(${s.i})">Edit</button><button class="mini-btn" onclick="removeServer(${s.i})">Remove</button></div></td></tr>`).join('')||'<tr><td colspan="6" class="empty">No matching servers found.</td></tr>';
 const count=document.getElementById('serverCount');if(count)count.textContent=`${list.length} of ${servers.length} records`;
 const counts={Online:0,Warning:0,Offline:0};servers.forEach(s=>counts[s.status]=(counts[s.status]||0)+1);
 ['total','online','warning','offline'].forEach(k=>{const el=document.getElementById('s-'+k);if(el)el.textContent=k==='total'?servers.length:counts[k[0].toUpperCase()+k.slice(1)]});
 const home=document.getElementById('homeServerRows');if(home)home.innerHTML=servers.slice(0,4).map(s=>`<tr><td><b>${esc(s.name)}</b></td><td>${esc(s.os)}</td><td>${esc(s.address)}</td><td>${badge(s.status)}</td><td>${esc(s.last)}</td></tr>`).join('');
 const mt=document.getElementById('m-total');if(mt)mt.textContent=servers.length;
}
function esc(v){return String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function openServerModal(index=null){
 editingIndex=index;document.getElementById('serverForm').reset();
 document.getElementById('modalTitle').textContent=index===null?'Register a server':'Edit server';
 if(index!==null){const s=servers[index];fName.value=s.name;fAddress.value=s.address;fOS.value=s.os;fMethod.value=s.method}
 document.getElementById('serverModal').classList.add('open');
}
function closeServerModal(){document.getElementById('serverModal').classList.remove('open')}
document.getElementById('serverForm').addEventListener('submit',e=>{
 e.preventDefault();const item={name:fName.value.trim(),address:fAddress.value.trim(),os:fOS.value,method:fMethod.value,status:'Offline',last:'Not checked'};
 if(editingIndex===null){if(servers.some(s=>s.name.toLowerCase()===item.name.toLowerCase())){notify('A server with this name already exists');return}servers.push(item)}
 else{item.status=servers[editingIndex].status;item.last=servers[editingIndex].last;servers[editingIndex]=item}
 closeServerModal();renderServers();notify(editingIndex===null?'Server added to demo inventory':'Server details updated');
});
function viewServer(i){const s=servers[i];notify(`${s.name} · ${s.address} · ${s.os} · ${s.status}`)}
function editServer(i){openServerModal(i)}
function removeServer(i){if(confirm(`Remove ${servers[i].name} from this demo inventory?`)){servers.splice(i,1);renderServers();notify('Server removed from demo inventory')}}
function notify(msg){const t=document.getElementById('toast');t.textContent=msg;t.classList.add('show');clearTimeout(window.toastTimer);window.toastTimer=setTimeout(()=>t.classList.remove('show'),2800)}
function filterCatalog(q){document.querySelectorAll('#catalogRows tr').forEach(r=>r.style.display=r.innerText.toLowerCase().includes(q.toLowerCase())?'':'none')}
document.getElementById('globalSearch').addEventListener('keydown',e=>{if(e.key==='Enter'){go('servers');document.getElementById('serverSearch').value=e.target.value;renderServers()}});
function clock(){/* intentionally no live clock in the global header */}


// Load each page fragment from pages/ while keeping the shared application shell in index.html.
async function loadPages(){
 const names=['home','servers','groups','credentials','connections','discovery','jobs','activity','installed','catalog','integrations','profile','settings','users'];
 const host=document.getElementById('pageContainer');
 await Promise.all(names.map(async name=>{const response=await fetch(`pages/${name}.html`);if(!response.ok)throw new Error(`Could not load pages/${name}.html`);host.insertAdjacentHTML('beforeend',await response.text());}));
 renderServers();go('home');
}
loadPages().catch(err=>{console.error(err);document.getElementById('pageContainer').innerHTML='<div class="card empty">Could not load page files. Run this project through a local web server (not by opening index.html directly).</div>';});
