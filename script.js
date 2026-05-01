const canvas = document.getElementById('galaxyCanvas');
const ctx = canvas.getContext('2d');

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

// Variabel Kontrol
let stars = [];
let planets = [];
const numStars = 2500; // Nambah biar lebih padat
const numPlanets = 8;  // Jumlah planet di sistem ini
let speed = 0.4;
let warpSpeed = 0;
let isWarping = false;

// Posisi mouse untuk paralaks
let mouseX = canvas.width / 2;
let mouseY = canvas.height / 2;

// Warna bintang
const starColors = ['#ffffff', '#c8e8ff', '#e0c8ff', '#8fb8ff'];

// Definisi Tipe Planet (Warna Dasar & Ukuran)
const planetTypes = [
    { name: 'Vulcan',  colors: ['#ff6f00', '#ffc107', '#ffeb3b'], sizeBase: 50 }, // Planet api
    { name: 'Terra',   colors: ['#4caf50', '#8bc34a', '#aed581'], sizeBase: 45 }, // Planet hijau
    { name: 'Aquaria', colors: ['#0277bd', '#03a9f4', '#4fc3f7'], sizeBase: 48 }, // Planet air
    { name: 'Cygnus',  colors: ['#e0f7fa', '#80deea', '#26c6da'], sizeBase: 55 }, // Planet es
    { name: 'Gorgon',  colors: ['#8d6e63', '#a1887f', '#d7ccc8'], sizeBase: 65 }, // Planet batu
    { name: 'Nebula',  colors: ['#7e57c2', '#9575cd', '#b39ddb'], sizeBase: 70 }, // Planet gas
    { name: 'Crimson', colors: ['#d32f2f', '#ef5350', '#e57373'], sizeBase: 40 }, // Planet merah
    { name: 'Onyx',    colors: ['#212121', '#424242', '#616161'], sizeBase: 35 }  // Planet gelap
];

// Kelas Bintang
class Star {
    constructor() { this.reset(); this.z = Math.random() * canvas.width; }
    reset() {
        this.x = (Math.random() - 0.5) * canvas.width * 2.5;
        this.y = (Math.random() - 0.5) * canvas.height * 2.5;
        this.z = canvas.width;
        this.color = starColors[Math.floor(Math.random() * starColors.length)];
        this.size = Math.random() * 1.8;
    }
    update() {
        this.z -= (speed + warpSpeed);
        if (this.z <= 0) this.reset();
    }
    draw() {
        let px = (this.x / this.z) * canvas.width + mouseX;
        let py = (this.y / this.z) * canvas.width + mouseY;
        let sz = this.size * (canvas.width / this.z);
        if (px < 0 || px > canvas.width || py < 0 || py > canvas.height) return;
        ctx.beginPath();
        ctx.arc(px, py, sz, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        if (isWarping) { ctx.shadowBlur = 12; ctx.shadowColor = this.color; } else ctx.shadowBlur = 0;
        ctx.fill();
    }
}

// Kelas Planet (Lebih kompleks biar realistis)
class Planet {
    constructor() {
        this.type = planetTypes[planets.length]; // Ambil tipe sesuai urutan
        this.reset();
        // Sebar planet di kedalaman yang berbeda-beda
        this.z = Math.random() * canvas.width * 2 + canvas.width * 0.5;
        this.rotation = Math.random() * Math.PI * 2; // Buat shading
    }

    reset() {
        this.x = (Math.random() - 0.5) * canvas.width * 3;
        this.y = (Math.random() - 0.5) * canvas.height * 3;
        this.z = canvas.width * 2.5; // Balik ke belakang jauh
        this.size = this.type.sizeBase * (1 + Math.random() * 0.5); // Variasi ukuran
        this.rotationSpeed = 0.005 + Math.random() * 0.01;
    }

    update() {
        // Planet bergerak lebih lambat dari bintang
        this.z -= (speed + warpSpeed * 0.5); 
        this.rotation += this.rotationSpeed;
        if (this.z <= 0) this.reset();
    }

    draw() {
        // Proyeksi sama kayak bintang
        let px = (this.x / this.z) * canvas.width + mouseX;
        let py = (this.y / this.z) * canvas.width + mouseY;
        
        // Ukuran planet sangat dipengaruhi jarak (Z)
        let sz = this.size * (canvas.width / this.z);

        // Jangan gambar kalau di luar layar atau terlalu jauh/dekat
        if (px < -sz || px > canvas.width + sz || py < -sz || py > canvas.height + sz || this.z < 50) return;

        ctx.save(); // Simpan state canvas biar shading planet ga ngerusak bintang

        // 1. Gambar Inti Planet (Gradasi Radial untuk simulasi bola 3D)
        let gradient = ctx.createRadialGradient(
            px - sz * 0.3, py - sz * 0.3, sz * 0.1, // Titik cahaya terang (matahari hipotetis)
            px, py, sz // Ukuran gradasi keseluruhan
        );
        gradient.addColorStop(0, this.type.colors[2]); // Warna terang
        gradient.addColorStop(0.5, this.type.colors[1]); // Warna sedang
        gradient.addColorStop(1, this.type.colors[0]); // Warna gelap (sisi bayangan)
        
        ctx.beginPath();
        ctx.arc(px, py, sz, 0, Math.PI * 2);
        ctx.fillStyle = gradient;
        ctx.fill();

        // 2. Tambah Atmosfer (Glow tipis di pinggir)
        ctx.shadowBlur = sz * 0.2;
        ctx.shadowColor = this.type.colors[1];
        ctx.strokeStyle = `rgba(255, 255, 255, 0.2)`;
        ctx.lineWidth = sz * 0.02;
        ctx.stroke();

        ctx.restore(); // Kembalikan state canvas
    }
}

// Inisialisasi
for (let i = 0; i < numStars; i++) stars.push(new Star());
for (let i = 0; i < numPlanets; i++) planets.push(new Planet());

// Animasi Loop
function animate() {
    let alpha = isWarping ? 0.08 : 0.4;
    ctx.fillStyle = `rgba(5, 5, 12, ${alpha})`;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (isWarping) { warpSpeed += 0.3; if (warpSpeed > 35) warpSpeed = 35; } 
    else { warpSpeed -= 0.8; if (warpSpeed < 0) warpSpeed = 0; }

    // Gambar bintang duluan biar di belakang
    stars.forEach(star => { star.update(); star.draw(); });

    // Gambar planet di atas bintang
    planets.forEach(planet => { planet.update(); planet.draw(); });

    requestAnimationFrame(animate);
}

// Event Listeners
window.addEventListener('resize', () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
});

window.addEventListener('mousemove', (e) => {
    mouseX = canvas.width / 2 + (canvas.width / 2 - e.clientX) * 0.15;
    mouseY = canvas.height / 2 + (canvas.height / 2 - e.clientY) * 0.15;
});

window.addEventListener('mousedown', () => isWarping = true);
window.addEventListener('mouseup', () => isWarping = false);

// Jalankan
animate();