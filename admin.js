const records=[
{id:1,name:"Sample customer",service:"Flight ticket",route:"Lisbon → Dhaka",date:"2027-01-12",status:"Pending"},
{id:2,name:"Example traveller",service:"Hotel booking",route:"Lisbon",date:"2027-02-04",status:"Pending"},
{id:3,name:"Demo enquiry",service:"Tour package",route:"Portugal",date:"2027-03-10",status:"Confirmed"}
];
const body=document.getElementById('requests'),filter=document.getElementById('filter');
function render(){const shown=records.filter(r=>filter.value==="All"||r.status===filter.value);body.innerHTML=shown.map(r=>`<tr><td><b>${r.name}</b><small>#AR-${String(r.id).padStart(4,'0')}</small></td><td>${r.service}</td><td>${r.route}</td><td>${r.date}</td><td><span class="status-chip ${r.status.toLowerCase()}">${r.status}</span></td><td><select aria-label="Change status for ${r.name}" data-id="${r.id}"><option ${r.status==="Pending"?"selected":""}>Pending</option><option ${r.status==="Confirmed"?"selected":""}>Confirmed</option><option ${r.status==="Cancelled"?"selected":""}>Cancelled</option></select></td></tr>`).join('')||'<tr><td colspan="6">No requests in this filter.</td></tr>';document.getElementById('total').textContent=records.length;document.getElementById('pending').textContent=records.filter(r=>r.status==="Pending").length;document.getElementById('confirmed').textContent=records.filter(r=>r.status==="Confirmed").length;body.querySelectorAll('select').forEach(s=>s.addEventListener('change',()=>{records.find(r=>r.id===Number(s.dataset.id)).status=s.value;render();}));}
filter.addEventListener('change',render);render();
