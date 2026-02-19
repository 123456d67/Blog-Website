let posts = [];
let filtered = [];

document.addEventListener('DOMContentLoaded', () => {
    loadPosts();
    setupEvents();
    handleRoute();
});

async function loadPosts() {
    const res = await fetch('posts.json');
    posts = await res.json();
    posts.sort((a, b) => new Date(b.date) - new Date(a.date));
    filtered = [...posts];
    populateCategories();
    displayPosts();
}

function populateCategories() {
    const cats = [...new Set(posts.map(p => p.category).filter(Boolean))];
    const sel = document.getElementById('category');
    cats.forEach(c => {
        const opt = document.createElement('option');
        opt.value = c;
        opt.textContent = c;
        sel.appendChild(opt);
    });
}

function displayPosts() {
    const container = document.getElementById('posts');
    container.innerHTML = filtered.map(p => `
        <div class="post-card" onclick="goToPost(${p.id})">
            ${p.image ? `<img src="${p.image}" alt="${p.title}">` : ''}
            ${p.category ? `<span class="category">${p.category}</span>` : ''}
            <h2>${p.title}</h2>
            <div class="post-meta">By ${p.author} • ${new Date(p.date).toLocaleDateString()}</div>
            <p class="post-summary">${p.summary}</p>
        </div>
    `).join('');
}

function displayPost(id) {
    const p = posts.find(post => post.id === parseInt(id));
    if (!p) return;
    
    document.getElementById('post').innerHTML = `
        <div class="post-full">
            ${p.image ? `<img src="${p.image}" alt="${p.title}">` : ''}
            ${p.category ? `<span class="category">${p.category}</span>` : ''}
            <h1>${p.title}</h1>
            <div class="post-full-meta">By ${p.author} • ${new Date(p.date).toLocaleDateString()}</div>
            <div class="post-content">${p.content.split('\n\n').map(para => `<p>${para}</p>`).join('')}</div>
        </div>
    `;
}

function setupEvents() {
    document.getElementById('search').addEventListener('input', filter);
    document.getElementById('category').addEventListener('change', filter);
    document.getElementById('back').addEventListener('click', () => {
        history.pushState({}, '', '/');
        handleRoute();
    });
    window.addEventListener('popstate', handleRoute);
}

function filter() {
    const search = document.getElementById('search').value.toLowerCase();
    const cat = document.getElementById('category').value;
    
    filtered = posts.filter(p => {
        const matchSearch = p.title.toLowerCase().includes(search) || 
                          p.content.toLowerCase().includes(search);
        const matchCat = !cat || p.category === cat;
        return matchSearch && matchCat;
    });
    
    displayPosts();
}

function handleRoute() {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('post');
    
    if (id) {
        document.getElementById('homePage').style.display = 'none';
        document.getElementById('postPage').style.display = 'block';
        displayPost(id);
        window.scrollTo(0, 0);
    } else {
        document.getElementById('homePage').style.display = 'block';
        document.getElementById('postPage').style.display = 'none';
    }
}

function goToPost(id) {
    history.pushState({}, '', `?post=${id}`);
    handleRoute();
}
