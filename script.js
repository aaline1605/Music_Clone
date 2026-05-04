// Songs Data
const songsData = [
    {
        id: 1,
        title: 'Pavazha Malli',
        artist: 'Tamil',
        url: 'https://res.cloudinary.com/dceyd9gmo/video/upload/v1777867631/Pavazha_Malli_fmtgej.mp3',
        artwork: null
    },
    {
        id: 2,
        title: 'Yen Minukki',
        artist: 'MassTamilan',
        url: 'https://res.cloudinary.com/dceyd9gmo/video/upload/v1777867629/Yen-Minukki-MassTamilan.org_r3vi9v.mp3',
        artwork: null
    },
    {
        id: 3,
        title: 'Adi Poonguyile',
        artist: 'Tamil',
        url: 'https://res.cloudinary.com/dceyd9gmo/video/upload/v1777867628/Adi_Poonguyile_unh9em.mp3',
        artwork: null
    },
    {
        id: 4,
        title: 'Mutta Kalakki',
        artist: 'Tamil',
        url: 'https://res.cloudinary.com/dceyd9gmo/video/upload/v1777867621/Mutta_Kalakki_vtu2ey.mp3',
        artwork: null
    },
    {
        id: 5,
        title: 'Raavana Mavandaa',
        artist: 'MassTamilan',
        url: 'https://res.cloudinary.com/dceyd9gmo/video/upload/v1777867619/Raavana-Mavandaa-MassTamilan.dev_phpgoc.mp3',
        artwork: null
    },
    {
        id: 6,
        title: 'Enakenna Yaarum Illaye',
        artist: 'Tamil',
        url: 'https://res.cloudinary.com/dceyd9gmo/video/upload/v1777867618/Enakenna_Yaarum_Illaye_qvzb4e.mp3',
        artwork: null
    },
    {
        id: 7,
        title: 'Dharala Prabhu',
        artist: 'MassTamilan',
        url: 'https://res.cloudinary.com/dceyd9gmo/video/upload/v1777867616/Dharala-Prabhu-Title-Track-MassTamilan.io_fxgcek.mp3',
        artwork: null
    },
    {
        id: 8,
        title: 'Raasave Unnai Vida',
        artist: 'Tamil',
        url: 'https://res.cloudinary.com/dceyd9gmo/video/upload/v1777867616/Raasave_Unnai_Vida_xpstxv.mp3',
        artwork: null
    },
    {
        id: 9,
        title: 'Private Party',
        artist: 'MassTamilan',
        url: 'https://res.cloudinary.com/dceyd9gmo/video/upload/v1777867614/Private-Party-MassTamilan.dev_xc46zp.mp3',
        artwork: null
    },
    {
        id: 10,
        title: 'Polladha Boomi',
        artist: 'MassTamilan',
        url: 'https://res.cloudinary.com/dceyd9gmo/video/upload/v1777867611/Polladha-Boomi-MassTamilan.org_lpwhch.mp3',
        artwork: null
    }
];

// Fetch album art from iTunes Search API
async function fetchAlbumArtwork() {
    for (let song of songsData) {
        try {
            const query = `${song.title} ${song.artist}`.replace(/\s+/g, '+');
            const response = await fetch(`https://itunes.apple.com/search?term=${query}&limit=1&media=music`);
            const data = await response.json();
            
            if (data.results && data.results.length > 0) {
                song.artwork = data.results[0].artworkUrl600 || data.results[0].artworkUrl100;
            } else {
                song.artwork = generatePlaceholderImage(song.title, song.artist);
            }
        } catch (error) {
            console.log('Error fetching artwork for', song.title, error);
            song.artwork = generatePlaceholderImage(song.title, song.artist);
        }
    }
}

// State
let playlists = JSON.parse(localStorage.getItem('playlists')) || [];
let likedSongs = JSON.parse(localStorage.getItem('likedSongs')) || [];
let currentSongIndex = -1;
let isPlaying = false;
let currentView = 'home';
let currentPlaylistId = null;
let filteredSongs = [...songsData];

// Generate placeholder image using canvas
function generatePlaceholderImage(title, artist) {
    const canvas = document.createElement('canvas');
    canvas.width = 600;
    canvas.height = 600;
    const ctx = canvas.getContext('2d');
    
    // Generate color from title
    const hash = (title + artist).split('').reduce((acc, char) => {
        return ((acc << 5) - acc) + char.charCodeAt(0);
    }, 0);
    
    const colors = ['#1DB954', '#667eea', '#764ba2', '#f093fb', '#4facfe', '#00f2fe', '#43e97b', '#fa709a', '#ff6b6b', '#4ecdc4'];
    const color1 = colors[Math.abs(hash) % colors.length];
    const color2 = colors[Math.abs(hash + 1) % colors.length];
    
    // Create gradient
    const gradient = ctx.createLinearGradient(0, 0, 600, 600);
    gradient.addColorStop(0, color1);
    gradient.addColorStop(1, color2);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 600, 600);
    
    // Add text
    ctx.fillStyle = 'white';
    ctx.font = 'bold 48px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    
    // Get first letters
    const initials = (title.charAt(0) + (artist ? artist.charAt(0) : '')).toUpperCase();
    ctx.fillText(initials, 300, 300);
    
    return canvas.toDataURL();
}

// DOM Elements
const audioPlayer = document.getElementById('audioPlayer');
const playBtn = document.getElementById('playBtn');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const playerTitle = document.getElementById('playerTitle');
const playerArtist = document.getElementById('playerArtist');
const playerImg = document.getElementById('playerImg');
const currentTimeEl = document.getElementById('currentTime');
const durationEl = document.getElementById('duration');
const progress = document.getElementById('progress');
const progressBar = document.querySelector('.progress-bar');
const volumeControl = document.getElementById('volumeControl');
const searchInput = document.getElementById('searchInput');
const songsList = document.getElementById('songsList');
const playlistsList = document.getElementById('playlistsList');
const createPlaylistBtn = document.getElementById('createPlaylistBtn');
const playlistModal = document.getElementById('playlistModal');
const addToPlaylistModal = document.getElementById('addToPlaylistModal');
const playlistNameInput = document.getElementById('playlistNameInput');
const createPlaylistConfirm = document.getElementById('createPlaylistConfirm');
const navItems = document.querySelectorAll('.nav-item');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    fetchAlbumArtwork().then(() => {
        renderSongs(songsData);
        setupEventListeners();
    }).catch(() => {
        renderSongs(songsData);
        setupEventListeners();
    });
});

// Event Listeners
function setupEventListeners() {
    playBtn.addEventListener('click', togglePlay);
    prevBtn.addEventListener('click', previousSong);
    nextBtn.addEventListener('click', nextSong);
    audioPlayer.addEventListener('timeupdate', updateProgress);
    audioPlayer.addEventListener('ended', nextSong);
    progressBar.addEventListener('click', seek);
    volumeControl.addEventListener('change', changeVolume);
    searchInput.addEventListener('input', handleSearch);
    createPlaylistBtn.addEventListener('click', openPlaylistModal);

    // Modal close buttons
    document.querySelectorAll('.close').forEach(closeBtn => {
        closeBtn.addEventListener('click', (e) => {
            e.target.closest('.modal').classList.remove('show');
        });
    });

    // Modal outside click
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.classList.remove('show');
            }
        });
    });

    // Create Playlist
    createPlaylistConfirm.addEventListener('click', createPlaylist);

    // Create new playlist from modal
    const createNewPlaylistFromModal = document.getElementById('createNewPlaylistFromModal');
    createNewPlaylistFromModal.addEventListener('click', () => {
        addToPlaylistModal.classList.remove('show');
        playlistModal.classList.add('show');
    });

    // Navigation
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            navItems.forEach(nav => nav.classList.remove('active'));
            item.classList.add('active');
            switchView(item.dataset.view);
        });
    });

    // Back button
    document.querySelector('.btn-back')?.addEventListener('click', () => {
        currentPlaylistId = null;
        switchView('playlists');
    });

    // Delete playlist
    document.getElementById('deletePlaylistBtn')?.addEventListener('click', deleteCurrentPlaylist);
}

// Player Functions
function togglePlay() {
    if (currentSongIndex === -1) {
        playSong(0);
        return;
    }

    if (isPlaying) {
        audioPlayer.pause();
        isPlaying = false;
        playBtn.innerHTML = '<i class="fas fa-play"></i>';
    } else {
        audioPlayer.play();
        isPlaying = true;
        playBtn.innerHTML = '<i class="fas fa-pause"></i>';
    }
}

function playSong(index) {
    const songs = currentView === 'playlistDetail' ? playlists.find(p => p.id === currentPlaylistId).songs : 
                  currentView === 'liked' ? songsData.filter(s => likedSongs.includes(s.id)) :
                  filteredSongs;
    
    if (index < 0 || index >= songs.length) return;

    currentSongIndex = index;
    const song = currentView === 'playlistDetail' ? 
                 songsData.find(s => s.id === songs[index]) :
                 currentView === 'liked' ? 
                 songs[index] :
                 songs[index];
    
    audioPlayer.src = song.url;
    playerTitle.textContent = song.title;
    playerArtist.textContent = song.artist;
    
    // Display artwork or fallback to color gradient
    if (song.artwork) {
        playerImg.style.background = 'none';
        playerImg.style.backgroundImage = `url('${song.artwork}')`;
        playerImg.style.backgroundSize = 'cover';
        playerImg.style.backgroundPosition = 'center';
    } else {
        playerImg.style.backgroundImage = 'none';
        playerImg.style.background = `linear-gradient(135deg, ${getRandomColor()}, ${getRandomColor()})`;
    }
    
    audioPlayer.play();
    isPlaying = true;
    playBtn.innerHTML = '<i class="fas fa-pause"></i>';
    
    updatePlayerUI();
}

function nextSong() {
    playSong(currentSongIndex + 1);
}

function previousSong() {
    playSong(currentSongIndex - 1);
}

function updateProgress() {
    if (audioPlayer.duration) {
        const percent = (audioPlayer.currentTime / audioPlayer.duration) * 100;
        progress.style.width = percent + '%';
        
        currentTimeEl.textContent = formatTime(audioPlayer.currentTime);
        durationEl.textContent = formatTime(audioPlayer.duration);
    }
}

function seek(e) {
    const rect = progressBar.getBoundingClientRect();
    const percent = (e.clientX - rect.left) / rect.width;
    audioPlayer.currentTime = percent * audioPlayer.duration;
}

function changeVolume() {
    audioPlayer.volume = volumeControl.value / 100;
}

function formatTime(seconds) {
    if (!seconds) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function getRandomColor() {
    const colors = ['#1DB954', '#667eea', '#764ba2', '#f093fb', '#4facfe', '#00f2fe', '#43e97b', '#fa709a'];
    return colors[Math.floor(Math.random() * colors.length)];
}

// UI Rendering Functions
function renderSongs(songs) {
    songsList.innerHTML = '';
    
    songs.forEach((song, index) => {
        const isLiked = likedSongs.includes(song.id);
        const songCard = document.createElement('div');
        songCard.className = 'song-card';
        
        const backgroundStyle = song.artwork 
            ? `background-image: url('${song.artwork}'); background-size: cover; background-position: center;`
            : `background: linear-gradient(135deg, #1DB954 0%, #1aa34a 100%);`;
        
        songCard.innerHTML = `
            <div class="song-image" style="${backgroundStyle}">
                ${!song.artwork ? '<i class="fas fa-music"></i>' : ''}
                <div class="play-overlay">
                    <button onclick="playSong(${index})">
                        <i class="fas fa-play"></i>
                    </button>
                </div>
            </div>
            <div class="song-title">${song.title}</div>
            <div class="song-artist">${song.artist}</div>
            <div class="song-actions">
                <button class="btn-like ${isLiked ? 'liked' : ''}" onclick="toggleLike(${song.id})">
                    <i class="fas fa-heart"></i>
                </button>
                <button class="btn-add-to-playlist" onclick="openAddToPlaylistModal(${song.id})">
                    <i class="fas fa-plus"></i>
                </button>
            </div>
        `;
        songsList.appendChild(songCard);
    });
}

function renderPlaylistsInSidebar() {
    playlistsList.innerHTML = '';
    
    playlists.forEach(playlist => {
        const playlistItem = document.createElement('div');
        playlistItem.className = `playlist-item ${currentPlaylistId === playlist.id ? 'active' : ''}`;
        playlistItem.textContent = playlist.name;
        playlistItem.onclick = () => {
            currentPlaylistId = playlist.id;
            currentView = 'playlistDetail';
            switchView('playlistDetail');
        };
        playlistsList.appendChild(playlistItem);
    });
}

function renderPlaylistsGrid() {
    const playlistsGrid = document.getElementById('playlistsGrid');
    playlistsGrid.innerHTML = '';
    
    if (playlists.length === 0) {
        playlistsGrid.innerHTML = '<p style="color: var(--text-secondary);">No playlists yet. Create one!</p>';
        return;
    }
    
    playlists.forEach(playlist => {
        const playlistCard = document.createElement('div');
        playlistCard.className = 'playlist-card';
        playlistCard.onclick = () => {
            currentPlaylistId = playlist.id;
            switchView('playlistDetail');
        };
        playlistCard.innerHTML = `
            <div class="playlist-cover">
                <i class="fas fa-list"></i>
            </div>
            <div class="playlist-name">${playlist.name}</div>
            <div class="playlist-count">${playlist.songs.length} songs</div>
        `;
        playlistsGrid.appendChild(playlistCard);
    });
}

function renderPlaylistDetail() {
    const playlist = playlists.find(p => p.id === currentPlaylistId);
    if (!playlist) return;
    
    document.getElementById('playlistTitle').textContent = playlist.name;
    const playlistSongs = document.getElementById('playlistSongs');
    playlistSongs.innerHTML = '';
    
    if (playlist.songs.length === 0) {
        playlistSongs.innerHTML = '<p style="color: var(--text-secondary);">No songs in this playlist yet.</p>';
        return;
    }
    
    playlist.songs.forEach((songId, index) => {
        const song = songsData.find(s => s.id === songId);
        if (!song) return;
        
        const isLiked = likedSongs.includes(song.id);
        const songCard = document.createElement('div');
        songCard.className = 'song-card';
        
        const backgroundStyle = song.artwork 
            ? `background-image: url('${song.artwork}'); background-size: cover; background-position: center;`
            : `background: linear-gradient(135deg, #1DB954 0%, #1aa34a 100%);`;
        
        songCard.innerHTML = `
            <div class="song-image" style="${backgroundStyle}">
                ${!song.artwork ? '<i class="fas fa-music"></i>' : ''}
                <div class="play-overlay">
                    <button onclick="playPlaylistSong(${index})">
                        <i class="fas fa-play"></i>
                    </button>
                </div>
            </div>
            <div class="song-title">${song.title}</div>
            <div class="song-artist">${song.artist}</div>
            <div class="song-actions">
                <button class="btn-like ${isLiked ? 'liked' : ''}" onclick="toggleLike(${song.id})">
                    <i class="fas fa-heart"></i>
                </button>
                <button class="btn-add-to-playlist" onclick="removeSongFromPlaylist(${song.id})">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;
        playlistSongs.appendChild(songCard);
    });
}

function renderLikedSongs() {
    const likedSongsContainer = document.getElementById('likedSongs');
    const liked = songsData.filter(s => likedSongs.includes(s.id));
    
    likedSongsContainer.innerHTML = '';
    
    if (liked.length === 0) {
        likedSongsContainer.innerHTML = '<p style="color: var(--text-secondary);">No liked songs yet.</p>';
        return;
    }
    
    liked.forEach((song, index) => {
        const songCard = document.createElement('div');
        songCard.className = 'song-card';
        
        const backgroundStyle = song.artwork 
            ? `background-image: url('${song.artwork}'); background-size: cover; background-position: center;`
            : `background: linear-gradient(135deg, #1DB954 0%, #1aa34a 100%);`;
        
        songCard.innerHTML = `
            <div class="song-image" style="${backgroundStyle}">
                ${!song.artwork ? '<i class="fas fa-music"></i>' : ''}
                <div class="play-overlay">
                    <button onclick="playSong(${songsData.indexOf(song)})">
                        <i class="fas fa-play"></i>
                    </button>
                </div>
            </div>
            <div class="song-title">${song.title}</div>
            <div class="song-artist">${song.artist}</div>
            <div class="song-actions">
                <button class="btn-like liked" onclick="toggleLike(${song.id})">
                    <i class="fas fa-heart"></i>
                </button>
                <button class="btn-add-to-playlist" onclick="openAddToPlaylistModal(${song.id})">
                    <i class="fas fa-plus"></i>
                </button>
            </div>
        `;
        likedSongsContainer.appendChild(songCard);
    });
}

// View Switching
function switchView(view) {
    currentView = view;
    
    // Hide all views
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
    
    // Show selected view
    switch(view) {
        case 'home':
            document.getElementById('homeView').classList.add('active');
            renderSongs(filteredSongs);
            break;
        case 'playlists':
            document.getElementById('playlistsView').classList.add('active');
            renderPlaylistsGrid();
            break;
        case 'playlistDetail':
            document.getElementById('playlistDetailView').classList.add('active');
            renderPlaylistDetail();
            break;
        case 'liked':
            document.getElementById('likedView').classList.add('active');
            renderLikedSongs();
            break;
    }
}

// Playlist Functions
function openPlaylistModal() {
    playlistNameInput.value = '';
    playlistModal.classList.add('show');
    playlistNameInput.focus();
}

function createPlaylist() {
    const name = playlistNameInput.value.trim();
    if (!name) {
        alert('Please enter a playlist name');
        return;
    }
    
    const playlist = {
        id: Date.now(),
        name: name,
        songs: []
    };
    
    playlists.push(playlist);
    savePlaylistsToLocalStorage();
    playlistModal.classList.remove('show');
    renderPlaylistsInSidebar();
    renderPlaylistsGrid();
}

function deleteCurrentPlaylist() {
    if (confirm('Are you sure you want to delete this playlist?')) {
        playlists = playlists.filter(p => p.id !== currentPlaylistId);
        savePlaylistsToLocalStorage();
        currentPlaylistId = null;
        switchView('playlists');
        renderPlaylistsInSidebar();
    }
}

function openAddToPlaylistModal(songId) {
    const container = document.getElementById('playlistsForAdding');
    container.innerHTML = '';
    
    if (playlists.length === 0) {
        container.innerHTML = '<p style="color: var(--text-secondary); padding: 10px;">No playlists yet. Create one first!</p>';
    } else {
        playlists.forEach(playlist => {
            const option = document.createElement('div');
            option.className = 'playlist-option';
            option.textContent = playlist.name;
            option.onclick = () => addSongToPlaylist(songId, playlist.id);
            container.appendChild(option);
        });
    }
    
    addToPlaylistModal.classList.add('show');
}

function addSongToPlaylist(songId, playlistId) {
    const playlist = playlists.find(p => p.id === playlistId);
    if (playlist && !playlist.songs.includes(songId)) {
        playlist.songs.push(songId);
        savePlaylistsToLocalStorage();
        addToPlaylistModal.classList.remove('show');
        alert('Song added to playlist!');
    } else if (playlist?.songs.includes(songId)) {
        alert('Song already in this playlist!');
    }
}

function removeSongFromPlaylist(songId) {
    const playlist = playlists.find(p => p.id === currentPlaylistId);
    if (playlist) {
        playlist.songs = playlist.songs.filter(id => id !== songId);
        savePlaylistsToLocalStorage();
        renderPlaylistDetail();
    }
}

function playPlaylistSong(index) {
    playSong(index);
}

// Like/Unlike Songs
function toggleLike(songId) {
    if (likedSongs.includes(songId)) {
        likedSongs = likedSongs.filter(id => id !== songId);
    } else {
        likedSongs.push(songId);
    }
    
    saveToLocalStorage();
    
    // Re-render current view
    if (currentView === 'home') {
        renderSongs(filteredSongs);
    } else if (currentView === 'liked') {
        renderLikedSongs();
    } else if (currentView === 'playlistDetail') {
        renderPlaylistDetail();
    }
}

// Search
function handleSearch(e) {
    const query = e.target.value.toLowerCase();
    
    if (query === '') {
        filteredSongs = [...songsData];
    } else {
        filteredSongs = songsData.filter(song => 
            song.title.toLowerCase().includes(query) || 
            song.artist.toLowerCase().includes(query)
        );
    }
    
    renderSongs(filteredSongs);
}

// Update Player UI
function updatePlayerUI() {
    const likeBtn = document.querySelector('.btn-like');
    if (likeBtn && currentSongIndex !== -1) {
        const currentSong = filteredSongs[currentSongIndex];
        if (likedSongs.includes(currentSong.id)) {
            likeBtn.classList.add('liked');
        } else {
            likeBtn.classList.remove('liked');
        }
    }
}

// Local Storage
function savePlaylistsToLocalStorage() {
    localStorage.setItem('playlists', JSON.stringify(playlists));
}

function saveToLocalStorage() {
    localStorage.setItem('likedSongs', JSON.stringify(likedSongs));
}

function loadPlaylists() {
    renderPlaylistsInSidebar();
}

// Initial render
loadPlaylists();
volumeControl.value = 70;
audioPlayer.volume = 0.7;
