const searchBtn = document.getElementById("search-btn");
const queryInput = document.getElementById("query");
const results = document.getElementById("results");
const themeToggle = document.getElementById("theme-toggle");

let tasks = [];
let nextUrl = null;
let currentAudio = null;
let currentCard = null;

// Theme auto selon l'heure
const hour = new Date().getHours();
if(localStorage.getItem("theme")){
    document.body.classList.toggle("dark",localStorage.getItem("theme")==="dark");
    themeToggle.textContent = document.body.classList.contains("dark")?"☀️":"🌙";
}else if(hour>=19 || hour<6){
    document.body.classList.add("dark");
    themeToggle.textContent="☀️";
}

// Toggle manuel
themeToggle.onclick = ()=>{
    document.body.classList.toggle("dark");
    localStorage.setItem("theme",document.body.classList.contains("dark")?"dark":"light");
    themeToggle.textContent=document.body.classList.contains("dark")?"☀️":"🌙";
};

// Recherche
searchBtn.onclick = search;
queryInput.addEventListener("keypress",e=>{
    if(e.key==="Enter") search();
});

function search(){
    const query=queryInput.value.trim();
    if(!query) return;

    results.innerHTML="Chargement...";
    tasks=[];
    nextUrl=null;

fetchDeezer(`https://api.deezer.com/search?q=${encodeURIComponent(query)}&output=jsonp`);
}

// Fonction fetch Deezer avec JSONP
function fetchDeezer(url){
    const script=document.createElement("script");
    script.src=`${url}&callback=displayResults`;
    document.body.appendChild(script);
    script.remove();
}

// Affichage résultats
function displayResults(response){
    if(!response || !response.data) return;
    nextUrl=response.next||null;

response.data.forEach(track=>{
    tasks.push(track);
    const card=document.createElement("div");
    card.className="card";

    const audioEl = document.createElement("audio");
    audioEl.controls = true;
    audioEl.src = track.preview;

    // Lecture unique + highlight
audioEl.addEventListener("play",()=>{
    if(currentAudio && currentAudio !== audioEl){
        currentAudio.pause();
        if(currentCard) currentCard.classList.remove("playing");
    }
    currentAudio = audioEl;
    currentCard = card;
    card.classList.add("playing");
    });

    audioEl.addEventListener("pause",()=>{
    card.classList.remove("playing");
    });

card.innerHTML=`
    <img src="${track.album.cover_medium}" alt="${track.title}">
    <h3>${track.title}</h3>
    <p>${track.artist.name}</p>
    `;

    card.appendChild(audioEl);
    results.appendChild(card);
});
}

// Scroll infini
window.addEventListener("scroll",()=>{
    if(window.innerHeight + window.scrollY >= document.body.offsetHeight - 200){
    if(nextUrl) fetchDeezer(nextUrl);
}
});
