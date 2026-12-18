import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const url=window.AR_TRAVELS_SUPABASE_URL;
const anon=window.AR_TRAVELS_SUPABASE_ANON_KEY;
const configured=url && anon && !url.includes('YOUR_') && !anon.includes('YOUR_');
const loginPanel=document.getElementById('loginPanel');
const dashboardPanel=document.getElementById('dashboardPanel');
const loginMessage=document.getElementById('loginMessage');
let supabase=null, currentProfile=null, requests=[];

if(!configured){
  loginMessage.textContent='Setup required: add your Supabase project URL and anon/publishable key in supabase-config.js, then apply supabase/schema.sql.';
  document.querySelector('#loginForm button').disabled=true;
}else{
  supabase=createClient(url,anon);
  supabase.auth.onAuthStateChange((_event,session)=>{ if(session) setTimeout(loadDashboard,0); else showLogin(); });
  const {data:{session}}=await supabase.auth.getSession();
  if(session) await loadDashboard();
}

function showLogin(){loginPanel.hidden=false;dashboardPanel.hidden=true;currentProfile=null;}
async function loadDashboard(){
  const {data:{user}}=await supabase.auth.getUser();
  if(!user){showLogin();return;}
  const {data:profile,error:profileError}=await supabase.from('profiles').select('id,email,role,active').eq('id',user.id).single();
  if(profileError||!profile||!profile.active){loginMessage.textContent='Your account is not active. Please contact the AR Travels owner.';await supabase.auth.signOut();showLogin();return;}
  currentProfile=profile;
  loginPanel.hidden=true;dashboardPanel.hidden=false;
  document.getElementById('signedInAs').textContent=`Signed in: ${profile.email} · ${profile.role==='owner'?'Owner':'Employee'}`;
  document.getElementById('ownerPanel').hidden=profile.role!=='owner';
  await loadRequests();
}
async function loadRequests(){
  const {data,error}=await supabase.from('booking_requests').select('id,customer_name,email,phone,service,origin,destination,travel_date,people,details,status,created_at').order('created_at',{ascending:false}).limit(200);
  const tbody=document.getElementById('requests');
  if(error){tbody.innerHTML=`<tr><td colspan="6">${escapeHtml(error.message)}</td></tr>`;return;}
  requests=data||[];
  renderRequests();
}
function renderRequests(){
  const filter=document.getElementById('filter').value;
  const rows=requests.filter(r=>filter==='All'||r.status===filter);
  document.getElementById('total').textContent=requests.length;
  document.getElementById('pending').textContent=requests.filter(r=>r.status==='Pending').length;
  document.getElementById('confirmed').textContent=requests.filter(r=>r.status==='Confirmed').length;
  const tbody=document.getElementById('requests');
  if(!rows.length){tbody.innerHTML='<tr><td colspan="6">No booking requests found.</td></tr>';return;}
  tbody.innerHTML=rows.map(r=>`<tr>
    <td><b>${escapeHtml(r.customer_name)}</b><small>${escapeHtml(r.email)}${r.phone?' · '+escapeHtml(r.phone):''}</small></td>
    <td>${escapeHtml(r.service)}</td><td>${escapeHtml([r.origin,r.destination].filter(Boolean).join(' → ')||'—')}</td>
    <td>${escapeHtml(r.travel_date||'—')}</td><td><span class="status-chip ${r.status.toLowerCase()}">${escapeHtml(r.status)}</span></td>
    <td><select data-request-id="${r.id}" aria-label="Update status"><option ${r.status==='Pending'?'selected':''}>Pending</option><option ${r.status==='Confirmed'?'selected':''}>Confirmed</option><option ${r.status==='Cancelled'?'selected':''}>Cancelled</option></select></td>
  </tr>`).join('');
  tbody.querySelectorAll('select').forEach(select=>select.addEventListener('change',async()=>{
    select.disabled=true;
    const {error}=await supabase.from('booking_requests').update({status:select.value}).eq('id',select.dataset.requestId);
    if(error){alert('Could not update status: '+error.message);select.disabled=false;return;}
    await loadRequests();
  }));
}
function escapeHtml(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}

document.getElementById('loginForm').addEventListener('submit',async e=>{
  e.preventDefault();if(!supabase)return;
  const f=new FormData(e.currentTarget);loginMessage.textContent='Signing in…';
  const {error}=await supabase.auth.signInWithPassword({email:f.get('email'),password:f.get('password')});
  if(error)loginMessage.textContent='Sign-in failed. Check your email and password or contact the owner.';
});
document.getElementById('signOut').addEventListener('click',()=>supabase.auth.signOut());
document.getElementById('filter').addEventListener('change',renderRequests);
document.getElementById('inviteForm').addEventListener('submit',async e=>{
  e.preventDefault();if(currentProfile?.role!=='owner')return;
  const email=new FormData(e.currentTarget).get('email');
  const message=document.getElementById('inviteMessage');message.textContent='Sending invitation…';
  const {data:{session}}=await supabase.auth.getSession();
  const {data,error}=await supabase.functions.invoke('invite-staff',{body:{email},headers:{Authorization:`Bearer ${session.access_token}`}});
  message.textContent=error?`Invitation failed: ${error.message}`:(data?.message||'Invitation sent.');
  if(!error)e.currentTarget.reset();
});
