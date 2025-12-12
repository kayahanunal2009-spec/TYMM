/* eduTYMF data.js - global localStorage helpers */
const USERS_KEY = "edu_users";
const SESSION_KEY = "edu_session";
const PROJECTS_KEY = "edu_projects";
const COMPETITIONS_KEY = "edu_competitions";

function readUsers() { return JSON.parse(localStorage.getItem(USERS_KEY) || "[]"); }
function writeUsers(users) { localStorage.setItem(USERS_KEY, JSON.stringify(users)); }

function readSession() { return JSON.parse(localStorage.getItem(SESSION_KEY) || "null"); }
function writeSession(session) { localStorage.setItem(SESSION_KEY, JSON.stringify(session)); }
function clearSession() { localStorage.removeItem(SESSION_KEY); }

function readProjects() { return JSON.parse(localStorage.getItem(PROJECTS_KEY) || "[]"); }
function writeProjects(projects) { localStorage.setItem(PROJECTS_KEY, JSON.stringify(projects)); }
function addProject(project) { const list = readProjects(); list.push(project); writeProjects(list); }

function readCompetitions() { return JSON.parse(localStorage.getItem(COMPETITIONS_KEY) || "[]"); }
function writeCompetitions(comps) { localStorage.setItem(COMPETITIONS_KEY, JSON.stringify(comps)); }
function addCompetition(c) { const list = readCompetitions(); list.push(c); writeCompetitions(list); }

function uid(prefix='id'){ return prefix + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2,8); }

window.addEventListener("storage", ()=>{ console.log("Storage changed."); });
