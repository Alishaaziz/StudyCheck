const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const STORAGE_KEY = "studymate_v1";
const today = new Date();
const dateString = (date) => date ? new Date(date + "T00:00:00").toLocaleDateString("en-US",{month:"short",day:"numeric"}) : "No due date";
const starter = {
  tasks: [
    {id:1,title:"Complete React assignment",subject:"Web Development",description:"Finish the components and test the app.",due:"",priority:"High",done:false},
    {id:2,title:"Revise database concepts",subject:"Database Systems",description:"Review normalization and SQL queries.",due:"",priority:"Medium",done:false},
    {id:3,title:"Practice JavaScript",subject:"Programming",description:"Work on arrays, functions and DOM.",due:"",priority:"Low",done:true}
  ],
  notes:[
    {id:11,title:"JavaScript basics",subject:"Programming",content:"Variables store data. Functions help us reuse code. Arrays keep multiple values together."},
    {id:12,title:"Exam revision tips",subject:"Study Tips",content:"1. Revise a little every day.\\n2. Practice questions.\\n3. Take short breaks."},
    {id:13,title:"Project ideas",subject:"Web Development",content:"Build small projects to improve HTML, CSS and JavaScript skills."}
  ],
  sessions:[
    {id:21,day:"Monday",time:"09:00",subject:"Mathematics"},
    {id:22,day:"Tuesday",time:"11:00",subject:"Web Development"},
    {id:23,day:"Wednesday",time:"15:00",subject:"Database Systems"}
  ],
  name:"Student", goal:3
};
let data;
try { data = JSON.parse(localStorage.getItem(STORAGE_KEY)) || structuredClone(starter); }
catch { data = JSON.parse(JSON.stringify(starter)); }
function save(){ localStorage.setItem(STORAGE_KEY,JSON.stringify(data)); renderAll(); }
function escapeHTML(value=""){return String(value).replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));}
function toast(message){const el=$("#toast");el.textContent=message;el.classList.add("show");clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove("show"),2400);}
function openModal(id){$("#"+id).classList.add("show");}
function closeModals(){$$(".modal-backdrop").forEach(el=>el.classList.remove("show"));}
function goTo(page){$$(".page").forEach(p=>p.classList.remove("active-page"));$("#"+page+"Page").classList.add("active-page");$$(".nav-link").forEach(b=>b.classList.toggle("active",b.dataset.page===page));$("#sidebar").classList.remove("open");}
$$(".nav-link").forEach(button=>button.addEventListener("click",()=>goTo(button.dataset.page)));
$$("[data-go]").forEach(button=>button.addEventListener("click",()=>goTo(button.dataset.go)));
$("#menuToggle").addEventListener("click",()=>$("#sidebar").classList.toggle("open"));
$("#themeToggle").addEventListener("click",()=>{document.body.classList.toggle("dark");localStorage.setItem("studymate_dark",document.body.classList.contains("dark")?"1":"0");});
if(localStorage.getItem("studymate_dark")==="1")document.body.classList.add("dark");
$("#todayDate").textContent=today.toLocaleDateString("en-US",{weekday:"short",month:"short",day:"numeric",year:"numeric"});
$("#welcomeName").textContent=data.name || "Student";
$$("[data-open-task]").forEach(b=>b.addEventListener("click",()=>{ $("#taskForm").reset();$("#taskId").value="";$("#taskModalTitle").textContent="Add a new task";openModal("taskModal");}));
$("#addNoteBtn").addEventListener("click",()=>{ $("#noteForm").reset();openModal("noteModal");});
$("#addSessionBtn").addEventListener("click",()=>{ $("#sessionForm").reset();openModal("sessionModal");});
$$("[data-close-modal]").forEach(b=>b.addEventListener("click",closeModals));
$$(".modal-backdrop").forEach(backdrop=>backdrop.addEventListener("click",e=>{if(e.target===backdrop)closeModals();}));

$("#taskForm").addEventListener("submit",e=>{
  e.preventDefault();
  const id=$("#taskId").value;
  const item={id:id?Number(id):Date.now(),title:$("#taskTitle").value.trim(),subject:$("#taskSubject").value.trim()||"General",due:$("#taskDue").value,priority:$("#taskPriority").value,description:$("#taskDescription").value.trim(),done:false};
  if(id){const old=data.tasks.find(t=>t.id===Number(id));item.done=old?.done||false;data.tasks=data.tasks.map(t=>t.id===Number(id)?item:t);toast("Task updated successfully!");}
  else{data.tasks.unshift(item);toast("New task added!");}
  closeModals();save();
});
$("#noteForm").addEventListener("submit",e=>{
  e.preventDefault();data.notes.unshift({id:Date.now(),title:$("#noteTitle").value.trim(),subject:$("#noteSubject").value.trim()||"General",content:$("#noteContent").value.trim()});closeModals();save();toast("Your note has been saved!");
});
$("#sessionForm").addEventListener("submit",e=>{
  e.preventDefault();data.sessions.push({id:Date.now(),subject:$("#sessionSubject").value.trim(),day:$("#sessionDay").value,time:$("#sessionTime").value});closeModals();save();toast("Study session added!");
});
function renderStats(){
  const total=data.tasks.length,done=data.tasks.filter(t=>t.done).length,pct=total?Math.round(done/total*100):0;
  $("#totalTasks").textContent=total;$("#completedTasks").textContent=done;$("#pendingTasks").textContent=total-done;$("#progressPercent").textContent=pct+"%";
  $("#progressRing").style.background=`conic-gradient(#45c49b ${pct*3.6}deg,#eee8f6 0deg)`;
  $("#studyHours").textContent=data.goal+"h";
}
function taskMarkup(t,compact=false){
  if(compact)return `<label class="compact-task ${t.done?"done":""}"><input type="checkbox" data-complete="${t.id}" ${t.done?"checked":""}><span>${escapeHTML(t.title)}</span></label>`;
  return `<article class="task-card ${t.done?"completed-card":""}"><div class="task-card-top"><span class="priority ${t.priority.toLowerCase()}">${escapeHTML(t.priority)} priority</span><span class="eyebrow">${escapeHTML(t.subject)}</span></div><h3>${escapeHTML(t.title)}</h3><p>${escapeHTML(t.description||"No description added.")}</p><div class="task-meta"><span>Due: ${dateString(t.due)}</span><span>${t.done?"Completed":"In progress"}</span></div><div class="task-actions"><button class="small-action" data-complete="${t.id}">${t.done?"Undo":"✓ Complete"}</button><button class="small-action" data-edit="${t.id}">Edit</button><button class="small-action delete" data-delete-task="${t.id}">Delete</button></div></article>`;
}
function renderTasks(){
  const query=($("#taskSearch")?.value||"").toLowerCase(),status=$("#taskFilter")?.value||"all",priority=$("#priorityFilter")?.value||"all";
  const filtered=data.tasks.filter(t=>(t.title+" "+t.subject+" "+t.description).toLowerCase().includes(query)&&(status==="all"||(status==="completed"?t.done:!t.done))&&(priority==="all"||t.priority===priority));
  $("#tasksList").innerHTML=filtered.length?filtered.map(t=>taskMarkup(t)).join(""):`<div class="empty-state"><strong>No tasks found 🌷</strong>Add a task or change your search filters.</div>`;
  $("#dashboardTasks").innerHTML=data.tasks.slice(0,4).map(t=>taskMarkup(t,true)).join("")||`<div class="empty-state">No tasks yet. Add your first task!</div>`;
  const upcoming=data.tasks.filter(t=>!t.done).slice(0,3);
  $("#upcomingTasks").innerHTML=upcoming.length?upcoming.map(t=>`<div class="upcoming-item"><div class="upcoming-date">${t.due?dateString(t.due).toUpperCase():"TASK"}</div><div><strong>${escapeHTML(t.title)}</strong><small>${escapeHTML(t.subject)} · ${escapeHTML(t.priority)} priority</small></div></div>`).join(""):`<div class="empty-state">All caught up! ✨</div>`;
}
function renderNotes(){
  const q=($("#noteSearch")?.value||"").toLowerCase();
  const notes=data.notes.filter(n=>(n.title+" "+n.subject+" "+n.content).toLowerCase().includes(q));
  $("#notesList").innerHTML=notes.length?notes.map(n=>`<article class="note-card"><span class="eyebrow">${escapeHTML(n.subject)}</span><h3>${escapeHTML(n.title)}</h3><p>${escapeHTML(n.content)}</p><div class="task-actions"><button class="small-action delete" data-delete-note="${n.id}">Delete note</button></div></article>`).join(""):`<div class="empty-state"><strong>No notes found 📝</strong>Create a note to save what you learn.</div>`;
}
function renderTimetable(){
  const days=["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"];
  const sessions=[...data.sessions].sort((a,b)=>days.indexOf(a.day)-days.indexOf(b.day)||a.time.localeCompare(b.time));
  $("#timetableList").innerHTML=sessions.length?sessions.map(s=>`<div class="session-row"><span class="day-pill">${s.day.slice(0,3).toUpperCase()}</span><div><strong>${escapeHTML(s.subject)}</strong><small>${s.day} · ${new Date("2000-01-01T"+s.time).toLocaleTimeString("en-US",{hour:"numeric",minute:"2-digit"})}</small></div><button class="small-action delete" data-delete-session="${s.id}">Remove</button></div>`).join(""):`<div class="empty-state">No study sessions yet. Add your weekly plan.</div>`;
  const todayName=today.toLocaleDateString("en-US",{weekday:"long"});
  const todaySessions=sessions.filter(s=>s.day===todayName);
  $("#dashboardSchedule").innerHTML=todaySessions.length?todaySessions.map(s=>`<div class="schedule-item"><span class="subject-dot"></span><div><strong>${escapeHTML(s.subject)}</strong><small>${s.day}</small></div><span class="schedule-time">${new Date("2000-01-01T"+s.time).toLocaleTimeString("en-US",{hour:"numeric",minute:"2-digit"})}</span></div>`).join(""):`<div class="empty-state">No sessions planned for today.</div>`;
}
function renderAll(){renderStats();renderTasks();renderNotes();renderTimetable();$("#welcomeName").textContent=data.name||"Student";}
document.addEventListener("click",e=>{
  const complete=e.target.closest("[data-complete]");
  if(complete){const task=data.tasks.find(t=>t.id===Number(complete.dataset.complete));if(task){task.done=!task.done;save();toast(task.done?"Task completed! Well done!":"Task moved back to pending.");}}
  const delTask=e.target.closest("[data-delete-task]");
  if(delTask&&confirm("Delete this task?")){data.tasks=data.tasks.filter(t=>t.id!==Number(delTask.dataset.deleteTask));save();toast("Task deleted.");}
  const edit=e.target.closest("[data-edit]");
  if(edit){const t=data.tasks.find(t=>t.id===Number(edit.dataset.edit));if(t){$("#taskId").value=t.id;$("#taskTitle").value=t.title;$("#taskSubject").value=t.subject;$("#taskDue").value=t.due;$("#taskPriority").value=t.priority;$("#taskDescription").value=t.description;$("#taskModalTitle").textContent="Edit task";openModal("taskModal");}}
  const delNote=e.target.closest("[data-delete-note]");
  if(delNote&&confirm("Delete this note?")){data.notes=data.notes.filter(n=>n.id!==Number(delNote.dataset.deleteNote));save();toast("Note deleted.");}
  const delSession=e.target.closest("[data-delete-session]");
  if(delSession&&confirm("Remove this study session?")){data.sessions=data.sessions.filter(s=>s.id!==Number(delSession.dataset.deleteSession));save();toast("Session removed.");}
});
["taskSearch","taskFilter","priorityFilter"].forEach(id=>$("#"+id).addEventListener("input",renderTasks));
$("#noteSearch").addEventListener("input",renderNotes);
$("#globalSearch").addEventListener("input",e=>{
  const q=e.target.value.trim();if(!q)return;
  goTo("tasks");$("#taskSearch").value=q;renderTasks();
});
let timerSeconds=25*60,timerInterval=null;
function updateTimer(){$("#timerDisplay").textContent=String(Math.floor(timerSeconds/60)).padStart(2,"0")+":"+String(timerSeconds%60).padStart(2,"0");}
$$(".mode-button").forEach(btn=>btn.addEventListener("click",()=>{clearInterval(timerInterval);timerInterval=null;$("#timerStart").textContent="Start focus";timerSeconds=Number(btn.dataset.minutes)*60;$$(".mode-button").forEach(b=>b.classList.remove("active"));btn.classList.add("active");updateTimer();}));
$("#timerStart").addEventListener("click",()=>{
  if(timerInterval){clearInterval(timerInterval);timerInterval=null;$("#timerStart").textContent="Resume";return;}
  $("#timerStart").textContent="Pause";
  timerInterval=setInterval(()=>{timerSeconds--;updateTimer();if(timerSeconds<=0){clearInterval(timerInterval);timerInterval=null;$("#timerStart").textContent="Start focus";toast("Session complete! Take a little break. 🎉");}},1000);
});
$("#timerReset").addEventListener("click",()=>{clearInterval(timerInterval);timerInterval=null;timerSeconds=Number($(".mode-button.active").dataset.minutes)*60;$("#timerStart").textContent="Start focus";updateTimer();});
renderAll();updateTimer();
