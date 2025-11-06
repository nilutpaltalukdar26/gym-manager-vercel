// ---------- Storage helpers ----------
const store = {
  get(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
  },
  set(key, value) { localStorage.setItem(key, JSON.stringify(value)); }
};

// ---------- Seed exercise library ----------
const EXERCISES = [
  { name:"Push-Up", part:"chest" },
  { name:"Bench Press", part:"chest" },
  { name:"Incline DB Press", part:"chest" },
  { name:"Pull-Up", part:"back" },
  { name:"Barbell Row", part:"back" },
  { name:"Lat Pulldown", part:"back" },
  { name:"Back Squat", part:"legs" },
  { name:"Romanian Deadlift", part:"legs" },
  { name:"Walking Lunge", part:"legs" },
  { name:"Overhead Press", part:"shoulders" },
  { name:"Lateral Raise", part:"shoulders" },
  { name:"Face Pull", part:"shoulders" },
  { name:"Barbell Curl", part:"arms" },
  { name:"Triceps Pushdown", part:"arms" },
  { name:"Hammer Curl", part:"arms" },
  { name:"Plank", part:"core" },
  { name:"Dead Bug", part:"core" },
  { name:"Hollow Hold", part:"core" },
  { name:"Treadmill Intervals", part:"cardio" },
  { name:"Bike Sprints", part:"cardio" },
];

const USERS_KEY = "ft_users";
const SESSION_KEY = "ft_session";
const PLAN_KEY = "ft_plan"; // { [email]: { Monday:[{name,sets,reps,part}], ... } }

// ---------- DOM ----------
const authView = document.getElementById("authView");
const appView  = document.getElementById("appView");
const navAuth  = document.getElementById("nav-auth");
const logoutBtn= document.getElementById("logoutBtn");

// Tabs
document.querySelectorAll(".tab").forEach(btn=>{
  btn.addEventListener("click", ()=>{
    document.querySelectorAll(".tab").forEach(b=>b.classList.remove("active"));
    document.querySelectorAll(".tab-pane").forEach(p=>p.classList.remove("active"));
    btn.classList.add("active");
    document.getElementById(btn.dataset.tab).classList.add("active");
  });
});

// ---------- Auth ----------
function getUsers() { return store.get(USERS_KEY, []); }
function saveUsers(users){ store.set(USERS_KEY, users); }
function setSession(email){ store.set(SESSION_KEY, { email }); }
function getSession(){ return store.get(SESSION_KEY, null); }
function clearSession(){ localStorage.removeItem(SESSION_KEY); }

document.getElementById("signupForm").addEventListener("submit", e=>{
  e.preventDefault();
  const name = document.getElementById("signupName").value.trim();
  const email= document.getElementById("signupEmail").value.trim().toLowerCase();
  const pass = document.getElementById("signupPassword").value;

  const users = getUsers();
  if (users.find(u=>u.email===email)) { alert("Email already registered."); return; }
  users.push({ name, email, pass });
  saveUsers(users);
  setSession(email);
  initApp();
});

document.getElementById("loginForm").addEventListener("submit", e=>{
  e.preventDefault();
  const email= document.getElementById("loginEmail").value.trim().toLowerCase();
  const pass = document.getElementById("loginPassword").value;

  const user = getUsers().find(u=>u.email===email && u.pass===pass);
  if(!user){ alert("Invalid credentials."); return; }
  setSession(email);
  initApp();
});

logoutBtn.addEventListener("click", ()=>{ clearSession(); showAuth(); });

// ---------- Planner ----------
const daySelect = document.getElementById("daySelect");
const exerciseSelect = document.getElementById("exerciseSelect");
const setsInput = document.getElementById("sets");
const repsInput = document.getElementById("reps");
const addWorkoutBtn = document.getElementById("addWorkoutBtn");
const planList = document.getElementById("planList");
const bodyFilter = document.getElementById("bodyFilter");

function currentEmail(){ return getSession()?.email; }

function getPlan(){
  const all = store.get(PLAN_KEY, {});
  const email = currentEmail();
  if(!all[email]){
    all[email] = { Monday:[], Tuesday:[], Wednesday:[], Thursday:[], Friday:[], Saturday:[], Sunday:[] };
    store.set(PLAN_KEY, all);
  }
  return all[email];
}

function savePlan(plan){
  const all = store.get(PLAN_KEY, {});
  all[currentEmail()] = plan;
  store.set(PLAN_KEY, all);
}

function renderExerciseOptions(){
  const part = bodyFilter.value;
  exerciseSelect.innerHTML = "";
  EXERCISES.filter(ex => part==="all" ? true : ex.part===part)
    .forEach(ex=>{
      const opt = document.createElement("option");
      opt.value = ex.name;
      opt.textContent = `${ex.name} (${ex.part})`;
      exerciseSelect.appendChild(opt);
    });
}

function renderPlan(){
  const plan = getPlan();
  const day = daySelect.value;
  const list = plan[day];
  planList.innerHTML = "";
  list.forEach((it, idx)=>{
    const div = document.createElement("div");
    div.className = "item";
    div.innerHTML = `
      <div>
        <strong>${it.name}</strong> <span class="badge">${it.part}</span>
        <div class="muted">${it.sets} x ${it.reps}</div>
      </div>
      <div>
        <button class="btn-ghost small" data-edit="${idx}">Edit</button>
        <button class="btn-ghost small" data-del="${idx}">Delete</button>
      </div>`;
    planList.appendChild(div);
  });

  // actions
  planList.querySelectorAll("[data-del]").forEach(btn=>{
    btn.addEventListener("click", ()=>{
      const i = Number(btn.dataset.del);
      const p = getPlan();
      p[day].splice(i,1);
      savePlan(p);
      renderPlan();
    });
  });
  planList.querySelectorAll("[data-edit]").forEach(btn=>{
    btn.addEventListener("click", ()=>{
      const i = Number(btn.dataset.edit);
      const p = getPlan();
      const item = p[day][i];
      const s = prompt("Sets", item.sets);
      const r = prompt("Reps", item.reps);
      if(s && r){
        item.sets = Number(s); item.reps = Number(r);
        savePlan(p); renderPlan();
      }
    });
  });
}

addWorkoutBtn.addEventListener("click", ()=>{
  const name = exerciseSelect.value;
  if(!name){ alert("Select an exercise"); return; }
  const ex = EXERCISES.find(e=>e.name===name);
  const item = { name: ex.name, part: ex.part, sets:Number(setsInput.value), reps:Number(repsInput.value) };
  const plan = getPlan();
  plan[daySelect.value].push(item);
  savePlan(plan);
  renderPlan();
});

bodyFilter.addEventListener("change", ()=>{ renderExerciseOptions(); });
daySelect.addEventListener("change", renderPlan);

// ---------- Library ----------
const lib = document.getElementById("exerciseLibrary");
function renderLibrary(){
  lib.innerHTML = "";
  EXERCISES.forEach(ex=>{
    const t = document.createElement("div");
    t.className = "tile";
    t.innerHTML = `<strong>${ex.name}</strong><div class="badge">${ex.part}</div>`;
    lib.appendChild(t);
  });
}

// ---------- Calculators ----------
document.getElementById("bmiCalcBtn").addEventListener("click", ()=>{
  const h = Number(document.getElementById("bmiHeight").value);
  const w = Number(document.getElementById("bmiWeight").value);
  if(!h || !w){ alert("Enter height and weight"); return; }
  const bmi = w / ((h/100) ** 2);
  let cat = "Underweight";
  if(bmi>=18.5 && bmi<25) cat="Normal";
  else if(bmi>=25 && bmi<30) cat="Overweight";
  else if(bmi>=30) cat="Obese";
  document.getElementById("bmiResult").textContent = `BMI: ${bmi.toFixed(1)} (${cat})`;
});

document.getElementById("calorieCalcBtn").addEventListener("click", ()=>{
  const g = document.getElementById("calGender").value;
  const age = Number(document.getElementById("calAge").value);
  const h = Number(document.getElementById("calHeight").value);
  const w = Number(document.getElementById("calWeight").value);
  const act = Number(document.getElementById("calActivity").value);
  if(!age || !h || !w){ alert("Enter age, height, weight"); return; }
  // Mifflin-St Jeor
  const bmr = g==="Male"
    ? 10*w + 6.25*h - 5*age + 5
    : 10*w + 6.25*h - 5*age - 161;
  const tdee = bmr * act;
  document.getElementById("calorieResult").textContent = `Estimated maintenance: ${Math.round(tdee)} kcal/day`;
});

// ---------- Boot ----------
function showAuth(){
  authView.classList.remove("hidden");
  appView.classList.add("hidden");
  navAuth.classList.add("hidden");
}
function showApp(){
  authView.classList.add("hidden");
  appView.classList.remove("hidden");
  navAuth.classList.remove("hidden");
}

function initApp(){
  const session = getSession();
  if(!session){ showAuth(); return; }
  renderLibrary();
  renderExerciseOptions();
  renderPlan();
  showApp();
}

initApp();
