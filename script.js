// ==========================================
// 1. SETTING SUPABASE (YO GAMING)
// ==========================================
const SUPABASE_URL = 'https://jpavxamzswrnbtepsozo.supabase.co'; 
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpwYXZ4YW16c3dybmJ0ZXBzb3pvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzM0MTI2NTksImV4cCI6MjA4ODk4ODY1OX0.YEu_zaFgqpD74QOuVWyymKbg7ynxEuJpqcCR-wIJm1M';

const cleanKey = SUPABASE_KEY.replace(/\s/g, ''); 
const cleanUrl = SUPABASE_URL.replace(/\s/g, '');
const db = supabase.createClient(cleanUrl, cleanKey);

// ==========================================
// 2. VARIABEL GLOBAL
// ==========================================
let selectedProduct = null;
let currentTrx = null;
// --- VARIABEL KHUSUS ADMIN ---
let produkSedangDiedit = null; // Buat nyimpen ID produk yg lagi diedit
let listProdukAdminCache = []; // Buat nyimpen data biar ga loading ulang

// ==========================================
// 3. SETUP AWAL
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
    loadGames();
});

// ==========================================
// 4. LOAD GAME (HALAMAN DEPAN)
// ==========================================
// ==========================================
// 4. LOAD GAME (EDISI SPESIAL STARBITE)
// ==========================================
// ==========================================
// 4. LOAD GAME (UPDATE: ADA JOKI MANOR)
// ==========================================
async function loadGames() {
    const container = document.getElementById('list-game');
    if(!container) return;
    
    // 1. DAFTAR FOTO MEMBER (Sesuaikan nama file di sini!)
    const daftarFoto = {
        'Mobile Legends': 'member_ml.jpg',
        'Free Fire': 'member_ff.jpg',
        'PUBG Mobile': 'member_pubg.jpg',
        'Honor of Kings': 'member_hok.jpg',
        'Valorant': 'member_valo.jpg',
        'Jade Sword of Justice': 'member_jade.jpg',
        'LAPLACE MOBILE':'member_laplace.jpg','Heartopia': 'member_htp.jpg','Delta Force': 'delta.jpg','Where Winds meet': 'wheree.jpg','Genshin impact': 'genshin.jpg','Crossfire': 'cross.jpg','MU ORIGIN 3': 'mu.jpg','Pulsa All Operator': 'pulsa.jpg', 'DANA': 'dana.jpg', 'Magic Chess': 'member_mc.jpg'
    };

    const fotoDefault = 'starbite_ba.png'; 

    const { data, error } = await db.from('games').select('*');
    if (error) {
        container.innerHTML = "Gagal memuat game.";
        return;
    }
    
    container.innerHTML = "";

    // A. RENDER GAME DARI DATABASE (MLBB, FF, DLL)
    data.forEach(game => {
        let gambar = daftarFoto[game.name] || fotoDefault;

        const div = document.createElement('div');
        div.className = 'card-game';
        
        div.innerHTML = `
            <img src="${gambar}" class="bg-member" onerror="this.src='${fotoDefault}'">
            <div class="overlay-text">
                <span class="game-name">${game.name}</span>
            </div>
        `;
        div.onclick = () => bukaModalGame(game);
        container.appendChild(div);
    });

    // ============================================================
    // B. TAMBAHAN MANUAL: JOKI MANOR (MANOR.YUDHIYO.MY.ID)
    // ============================================================
    const divManor = document.createElement('div');
    divManor.className = 'card-game';
    // Kita kasih border cyan biar kelihatan beda/spesial
    divManor.style.border = "2px solid #00bcd4"; 
    
    // Ganti 'manor.jpg' dengan foto manor kerenmu nanti
    divManor.innerHTML = `
        <img src="manor.jpg" class="bg-member" onerror="this.src='https://via.placeholder.com/300x200/00bcd4/ffffff?text=MANOR+SULTAN'">
        <div class="overlay-text">
            <span class="game-name" style="color:#00bcd4; text-shadow:0 0 5px black;">🏰 JOKI MANOR</span>
        </div>
    `;
    
    // LOGIKA KLIK: LANGSUNG PINDAH WEBSITE
    divManor.onclick = () => {
        window.location.href = 'https://manor.yudhiyo.my.id';
    };
    
    // Masukkan ke urutan paling akhir (atau ganti 'prepend' kalau mau paling awal)
    container.appendChild(divManor); 
}

// ==========================================
// 5. LOGIKA MEMBELI (FULL VERSION)
// ==========================================
async function bukaModalGame(game) {
    document.getElementById('modal-beli').style.display = 'block';
    document.getElementById('modal-title').innerText = game.name;
    document.getElementById('form-input-area').style.display = 'none'; 
    
    const inputId = document.getElementById('input-id');
    const inputZone = document.getElementById('input-zone');
    const inputServer = document.getElementById('input-server');
    const labelData = document.getElementById('label-data');
    const inputWa = document.getElementById('input-wa');

            // 1. RESET TAMPILAN
    inputZone.style.display = 'none';   
    inputServer.style.display = 'none'; 
    inputId.style.flex = "1";           
    inputId.type = "text"; 
    labelData.innerText = "2. Masukkan Data Akun"; 
    inputId.placeholder = "ID Player";
    
    // PENGAMAN: Kembalikan opsi server ke default agar game lain tidak error
    inputServer.innerHTML = `
        <option value="">-- Pilih Server --</option>
        <option value="asia">asia</option>
        <option value="Europe">Europe</option>
        <option value="North America">North America</option>
        <option value="South America">South America</option>
        <option value="East Asia">East Asia</option>
    `;

    // 2. ISI OTOMATIS (AUTO FILL)
    if(localStorage.getItem('saved_wa')) inputWa.value = localStorage.getItem('saved_wa');
    if(localStorage.getItem('saved_id')) inputId.value = localStorage.getItem('saved_id');
    if(localStorage.getItem('saved_zone')) inputZone.value = localStorage.getItem('saved_zone');

    const nama = game.name.toLowerCase();

    // 3. LOGIKA INPUT PER GAME
    if ((nama.includes('mobile') && nama.includes('legend')) || nama.includes('magic')) {
        inputZone.style.display = 'block'; 
        inputId.style.flex = "2";          
        inputId.placeholder = "User ID";
        inputZone.placeholder = "Zone";
        labelData.innerText = "2. Masukkan User ID & Zone";
    } 
    else if (nama.includes('jade') || nama.includes('sword')) {
        inputServer.style.display = 'block'; 
        inputId.placeholder = "User ID";
        labelData.innerText = "2. Masukkan ID & Server";
    }
    else if (nama.includes('pulsa') || nama.includes('dana') || nama.includes('gopay')) {
        inputId.type = "tel"; 
        inputId.placeholder = "Nomor HP";
        labelData.innerText = "2. Masukkan Nomor HP";
    }
    else if (nama.includes('xbox') || nama.includes('voucher') || nama.includes('steam')) {
        inputZone.style.display = 'none'; 
        inputServer.style.display = 'none';
        inputId.type = "text"; 
        inputId.placeholder = "Email atau No. HP";
        labelData.innerText = "2. Masukkan Email / No. HP Pembeli";
    }
    else if (nama.includes('laplace')) {
        inputId.placeholder = "Nomor ID"; 
        labelData.innerText = "2. Masukkan Nomor ID"; 
    }
    if (nama.includes('valoran')) {
        inputZone.style.display = 'none'; 
        inputId.style.flex = "1";          
        inputId.placeholder = "Riot ID";
        inputZone.placeholder = "tag";
        labelData.innerText = "2. Masukkan Riot ID";
    }
        else if (nama.includes('heartopia') || nama.includes('htp')) {
        inputServer.style.display = 'block'; 
        inputId.placeholder = "User ID";
        labelData.innerText = "2. Masukkan ID & Server";
        inputServer.innerHTML = `
            <option value="">-- Pilih Server --</option>
            <option value="Global">Global</option>
            <option value="SEA">SEA</option>
            <option value="America">America</option>
            <option value="Asia">Asia</option>
            <option value="TW,HK,MO">TW,HK,MO</option>
        `;
    }

    // 4. LOAD PRODUK
    const container = document.getElementById('list-produk');
    container.innerHTML = '<div style="color:var(--navy-dark)">Memuat Produk...</div>';
    
    const { data } = await db.from('products').select('*').eq('game_id', game.id).order('price_sell', {ascending: true});
    container.innerHTML = "";

    if(data) {
        data.forEach(item => {
            const div = document.createElement('div');
            div.className = 'item-produk';
            div.innerHTML = `<span class="item-name">${item.name}</span><span class="item-price">Rp ${parseInt(item.price_sell).toLocaleString()}</span>`;
            div.onclick = () => {
                selectedProduct = item;
                document.querySelectorAll('.item-produk').forEach(el => el.classList.remove('selected'));
                div.classList.add('selected');
                document.getElementById('form-input-area').style.display = 'block';
                document.getElementById('total-harga').innerText = "Rp " + parseInt(item.price_sell).toLocaleString();
            };
            container.appendChild(div);
        });
    }
}

async function prosesBeli() {
  if (!isStoreOpen) {
        if(!confirm("⚠️ ADMIN SEDANG TIDUR!\nPesanan diproses SETELAH ADMIN BANGUN. Yakin lanjut?")) return;
    }
    const idPlayer = document.getElementById('input-id').value;
    const zoneId = document.getElementById('input-zone').value; 
    const serverId = document.getElementById('input-server').value;
    const waUser = document.getElementById('input-wa').value;
    const btn = document.getElementById('btn-beli');

    if (!selectedProduct || !idPlayer || !waUser) {
        alert("Wajib isi Data Game dan No Hp!"); return;
    }
    
    if (document.getElementById('input-zone').style.display !== 'none' && !zoneId) {
        alert("Zone ID Wajib diisi bos!"); return;
    }
    if (document.getElementById('input-server').style.display !== 'none' && !serverId) {
        alert("Pilih Server dulu bos!"); return;
    }

    // SIMPAN KE MEMORI HP
    localStorage.setItem('saved_wa', waUser);
    localStorage.setItem('saved_id', idPlayer);
    if(zoneId) localStorage.setItem('saved_zone', zoneId);

    // GABUNG ID
    // GABUNG ID
    let finalUserGameId = idPlayer;
    
    if (document.getElementById('input-zone').style.display !== 'none') {
        // Cek: Apakah ini Ragnarok?
        if (document.getElementById('input-zone').placeholder.includes('Server')) {
            finalUserGameId = idPlayer + ',' + zoneId; 
        } else {
            // GAME LAIN (MLBB, Valorant, dll)
            finalUserGameId = idPlayer + zoneId; 
        }
    } else if (document.getElementById('input-server').style.display !== 'none') {
        // SEMUA GAME DROPDOWN SERVER (JADE SWORD, LAPLACE, HEARTOPIA)
        finalUserGameId = idPlayer + '|' + serverId;
    }

    btn.innerText = "Memproses...";
    btn.disabled = true;

    // KIRIM KE DB
    const { data, error } = await db.from('transactions').insert([{
        user_game_id: finalUserGameId,
        user_phone: waUser,
        product_id: selectedProduct.id,
        amount: selectedProduct.price_sell,
        status: 'PENDING'
    }]).select().single();

    btn.innerText = "BAYAR SEKARANG";
    btn.disabled = false;

    if (error) {
        alert("Gagal koneksi: " + error.message);
    } else {
        currentTrx = data;
        document.getElementById('modal-bayar').style.display = 'block';
        document.getElementById('bayar-harga').innerText = "Rp " + parseInt(selectedProduct.price_sell).toLocaleString();
        document.getElementById('modal-beli').style.display = 'none';
    }
}

// ==========================================
// LOGIKA KIRIM BUKTI (TELEGRAM VERSION)
// ==========================================
function kirimBuktiTelegram() {
    if(!currentTrx) return;
    
    // 1. Masukkan Username Telegram Admin di sini (Tanpa @)
    const usernameAdmin = "TokoYudhibot"; // <-- GANTI JADI USERNAME ASLIMU
    
    // 2. Format Pesan
    const pesan = `Halo Admin YO GAMING!
Saya mau konfirmasi pembayaran.

ID Trx: ${currentTrx.id}
Item: ${selectedProduct.name}
Total: Rp ${parseInt(selectedProduct.price_sell).toLocaleString()}
ID Game: ${currentTrx.user_game_id}

Sudah saya transfer ya bos! Mohon dicek buktinya.`;

    // 3. Salin ke Clipboard (Karena Telegram gabisa auto-fill text via link)
    navigator.clipboard.writeText(pesan).then(() => {
        // 4. Kasih tau user kalau teks udah disalin
        alert("✅ Format chat sudah disalin! Silakan PASTE di chat Telegram admin & kirim bukti transfer.");
        
        // 5. Buka Telegram
        window.open(`https://t.me/${usernameAdmin}`, '_blank');
        
        // 6. Reload halaman biar bersih
        setTimeout(() => { location.reload(); }, 1000);
    }).catch(err => {
        alert("Gagal menyalin teks. Silakan chat manual.");
        window.open(`https://t.me/${usernameAdmin}`, '_blank');
    });
}

// ==========================================
// 6. FITUR CEK TRANSAKSI (HISTORY)
// ==========================================
async function cekTransaksi() {
    const nomorWA = document.getElementById('cek-nomor').value;
    const hasilDiv = document.getElementById('hasil-cari');
    
    if (!nomorWA) return alert("Masukkan Nomor WA dulu!");
    hasilDiv.innerHTML = "Mencari...";

    const { data, error } = await db
        .from('transactions')
        .select(`*, products (name)`)
        .eq('user_phone', nomorWA)
        .order('created_at', { ascending: false });

    hasilDiv.innerHTML = "";
    if (error || data.length === 0) {
        hasilDiv.innerHTML = "<p style='text-align:center; margin-top:10px;'>Belum ada riwayat.</p>";
        return;
    }
    data.forEach(trx => {
        const statusClass = trx.status === 'SUCCESS' ? 'status-success' : (trx.status === 'FAILED' ? 'status-failed' : 'status-pending');
        
        // Cek kalau ada SN dan statusnya sukses, kita buatkan kotak khusus buat nampilin kode vouchernya
        let infoVoucher = '';
        if (trx.sn && trx.status === 'SUCCESS') {
            infoVoucher = `
            <div style="margin-top:10px; padding:10px; background:#e3f2fd; border:1px dashed #007bff; border-radius:8px;">
                <div style="font-size:11px; color:#555; margin-bottom:3px;">Kode Voucher / SN:</div>
                <div style="font-family:monospace; font-size:16px; font-weight:900; color:#0056b3; letter-spacing:1px; word-break:break-all;">
                    ${trx.sn}
                </div>
            </div>`;
        }

        const card = document.createElement('div');
        card.className = `history-card ${statusClass}`;
        card.innerHTML = `
            <span class="status-badge">${trx.status}</span>
            <div style="font-weight:bold;">${trx.products?.name || 'Item'}</div>
            <div style="font-size:12px; color:#aaa;">ID: ${trx.user_game_id}</div>
            ${infoVoucher}
        `;
        hasilDiv.appendChild(card);
    });
}

// ==========================================
// 7. UTILITIES
// ==========================================
function salinTeks(teks) { navigator.clipboard.writeText(teks).then(() => { alert("✅ Berhasil disalin: " + teks); }); }
function tutupModal() { document.getElementById('modal-beli').style.display = 'none'; }
function tutupModalBayar() { document.getElementById('modal-bayar').style.display = 'none'; }
function masukToko() {
    document.getElementById('landing-page').style.display = 'none';
    document.getElementById('app-container').style.display = 'block';
    
    // NYALAKAN MUSIK OTOMATIS
    const bgm = document.getElementById('bgm');
    const btnMusic = document.querySelector('.music-control');
    
    bgm.volume = 0.5; // Suara 50% biar gak kaget
    bgm.play().then(() => {
        // Kalau sukses nyala, tombolnya muter
        btnMusic.classList.add('playing');
    }).catch(error => {
        console.log("Browser menahan autoplay, user harus klik manual.");
    });
}
// Update function gantiHalaman biar otomatis load history publik
function gantiHalaman(page, elNav) {
    document.getElementById('page-home').style.display = 'none';
    document.getElementById('page-history').style.display = 'none';
    const pageGacha = document.getElementById('page-gacha');
    if(pageGacha) pageGacha.style.display = 'none';
    const pageAkun = document.getElementById('page-akun');
    if(pageAkun) pageAkun.style.display = 'none';

    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    
    if (page === 'home') document.getElementById('page-home').style.display = 'block';
    
    if (page === 'history') {
        document.getElementById('page-history').style.display = 'block';
        loadPublicHistory(); 
    }

    if (page === 'gacha') {
        document.getElementById('page-gacha').style.display = 'block';
    }
    
    if (elNav) elNav.classList.add('active');
}
// Cari function bukaPromo() yang kosong, lalu TIMPA dengan ini:
// ==========================================
// FITUR PROMO (YANG BENAR)
// ==========================================
async function bukaPromo() {
    // 1. Buka Modal (pakai layout modal-beli biar hemat kode)
    document.getElementById('modal-beli').style.display = 'block';
    document.getElementById('modal-title').innerText = "🔥 FLASH SALE 🔥";
    document.getElementById('form-input-area').style.display = 'none'; // Sembunyikan form dulu
    
    // 2. Tampilkan Loading
    const container = document.getElementById('list-produk');
    container.innerHTML = '<div style="color:orange; text-align:center;">Mencari barang promo...</div>';

    // 3. Ambil Data Produk Promo & Data Game (buat cek tipe input nanti)
    // Kita ambil produk yang is_promo = true
    const { data: produkPromo } = await db.from('products').select('*').eq('is_promo', true);
    const { data: listGame } = await db.from('games').select('*');

    container.innerHTML = "";

    // 4. Cek kalau kosong
    if (!produkPromo || produkPromo.length === 0) {
        container.innerHTML = "<div style='text-align:center; padding:20px;'>Yah, belum ada promo aktif bos. Pantau terus ya!</div>";
        return;
    }

    // 5. Render List Produk Promo
    produkPromo.forEach(item => {
        // Cari nama game berdasarkan game_id produk ini
        const game = listGame.find(g => g.id == item.game_id);
        const gameName = game ? game.name : "Item";

        const div = document.createElement('div');
        div.className = 'item-produk';
        // Kasih border emas biar kelihatan spesial
        div.style.border = "1px solid #ffc107"; 
        div.style.background = "#fff8e1"; 
        
        div.innerHTML = `
            <div style="font-size:10px; color:#ff9800; font-weight:800; text-transform:uppercase; margin-bottom:2px;">
                ${gameName} <i class="ri-fire-fill"></i>
            </div>
            <span class="item-name">${item.name}</span>
            <span class="item-price" style="color:#d32f2f">Rp ${parseInt(item.price_sell).toLocaleString()}</span>
        `;
        
        // Logika pas diklik (Langsung set form input sesuai gamenya)
        div.onclick = () => {
            selectedProduct = item;
            document.querySelectorAll('.item-produk').forEach(el => el.classList.remove('selected'));
            div.classList.add('selected');
            
            // Tampilkan Form
            document.getElementById('form-input-area').style.display = 'block';
            document.getElementById('total-harga').innerText = "Rp " + parseInt(item.price_sell).toLocaleString();

            // === LOGIKA INPUT FIELD (Copy dari bukaModalGame biar akurat) ===
            const inputId = document.getElementById('input-id');
            const inputZone = document.getElementById('input-zone');
            const inputServer = document.getElementById('input-server');
            const labelData = document.getElementById('label-data');
            const inputWa = document.getElementById('input-wa');

            // Reset dulu
            inputZone.style.display = 'none';
            inputServer.style.display = 'none';
            inputId.style.flex = "1";
            inputId.type = "text";
            inputId.placeholder = "User ID";
            labelData.innerText = "2. Masukkan Data Akun";
                        inputServer.innerHTML = `
                <option value="">-- Pilih Server --</option>
                <option value="asia">asia</option>
                <option value="Europe">Europe</option>
                <option value="North America">North America</option>
                <option value="South America">South America</option>
                <option value="East Asia">East Asia</option>
            `;

            // Auto fill
            if(localStorage.getItem('saved_wa')) inputWa.value = localStorage.getItem('saved_wa');
            if(localStorage.getItem('saved_id')) inputId.value = localStorage.getItem('saved_id');

            // Deteksi jenis game buat nentuin kolom input (Zone/Server)
            const namaLower = gameName.toLowerCase();
            
            if ((namaLower.includes('mobile') && namaLower.includes('legend')) || namaLower.includes('magic')) {
                inputZone.style.display = 'block';
                inputId.style.flex = "2";
                inputZone.placeholder = "Zone";
                labelData.innerText = "2. Masukkan User ID & Zone";
            } 
                // 1. KHUSUS JADE SWORD (Kasih Contoh SouthEast Asia)
    else if (namaLower.includes('jade') || namaLower.includes('sword')) {
        inputServer.style.display = 'block'; 
        inputId.placeholder = "User ID";
        // 🔥 INI REQUEST ABANG:
        inputServer.placeholder = "Server (Contoh: asia)"; 
        labelData.innerText = "2. Masukkan ID & Server";
    }
    // 2. KHUSUS LAPLACE (Biasa Saja)
    else if (namaLower.includes('laplace')) {
        inputServer.style.display = 'block';
        inputId.placeholder = "Nomor ID"; 
        inputServer.placeholder = "Server ID"; // Original
        labelData.innerText = "2. Masukkan Nomor ID"; 
    }
            else if (namaLower.includes('pulsa') || namaLower.includes('dana') || namaLower.includes('gopay')) {
                inputId.type = "tel";
                inputId.placeholder = "Nomor HP";
                labelData.innerText = "2. Masukkan Nomor HP";
            }
            else if (namaLower.includes('valoran')) {
                inputZone.style.display = 'block';
                inputId.style.flex = "2";
                inputId.placeholder = "Riot ID";
                inputZone.placeholder = "tag";
                labelData.innerText = "2. Masukkan Riot ID & Tag";
            }
              else if (namaLower.includes('ragnarok') && namaLower.includes('twilight')) {
        inputZone.style.display = 'block'; // Pinjam kotak Zone
        inputId.style.flex = "1";
        inputZone.placeholder = "Server,Nickname"; // Penanda Khusus
        labelData.innerText = "2. Masukkan User ID & (Server, Nickname)";
    }
               else if (namaLower.includes('heartopia') || namaLower.includes('htp')) {
        inputServer.style.display = 'block'; 
        inputId.placeholder = "User ID";
        labelData.innerText = "2. Masukkan ID & Server";
        inputServer.innerHTML = `
            <option value="">-- Pilih Server --</option>
            <option value="Global">Global</option>
            <option value="SEA">SEA</option>
            <option value="America">America</option>
            <option value="Asia">Asia</option>
            <option value="TW,HK,MO">TW,HK,MO</option>
        `;
    }
        };
        
        container.appendChild(div);
    });
}


// ==========================================
// 8. FITUR ADMIN (LENGKAP: ADD, EDIT, DELETE)
// ==========================================
async function bukaAkun(elNav) {
    document.getElementById('page-home').style.display = 'none';
    document.getElementById('page-history').style.display = 'none';
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    elNav.classList.add('active');

    let pageAkun = document.getElementById('page-akun');
    
    // --- BUAT TAMPILAN ADMIN JIKA BELUM ADA ---
    if (!pageAkun) {
        pageAkun = document.createElement('div');
        pageAkun.id = 'page-akun';
        pageAkun.className = 'container';
        pageAkun.innerHTML = `
                        <div id="login-admin-area" style="text-align:center; margin-top:50px;">
                <h2 style="color:var(--gold)">👮 RUANG ADMIN</h2>
                <input type="email" id="email-admin" class="input-modern" placeholder="Email Admin" style="text-align:center; margin-top:20px;">
                
                <input type="password" id="pass-admin" class="input-modern" placeholder="Password" style="text-align:center; margin-top:10px;">
                <button onclick="cekLoginAdmin()" class="btn-3d" style="width:100%; margin-top:10px;">MASUK</button>
            </div>
            <div id="dashboard-admin" style="display:none;">
            <div style="background:white; padding:15px; border-radius:12px; margin-bottom:20px; border:1px solid #eee; display:flex; justify-content:space-between; align-items:center;">
                    <div>
                        <div style="font-weight:bold; font-size:14px;">Status Toko</div>
                        <div id="status-text" style="font-size:11px; color:green;">🟢 OPEN</div>
                    </div>
                    <button id="btn-toko" onclick="toggleToko()" style="background:var(--navy-dark); color:white; border:none; padding:8px 15px; border-radius:50px; font-weight:bold; font-size:12px;">UBAH</button>
                </div>
                                                <div style="display:flex; gap:5px; margin-bottom:20px; flex-wrap:wrap;">
                    <button onclick="gantiTabAdmin('produk')" class="btn-3d" style="flex:1; min-width:45%; font-size:11px; padding:10px 5px;">📦 PRODUK</button>
                    <button onclick="gantiTabAdmin('pesanan')" class="btn-3d" style="flex:1; background:#333; min-width:45%; font-size:11px; padding:10px 5px;">💰 PENDING</button>
                    <button onclick="loadRiwayatSuksesAdmin()" class="btn-3d" style="flex:1; background:#28a745; min-width:45%; font-size:11px; padding:10px 5px;">✅ SUKSES (PDF)</button>
                    <button onclick="gantiTabAdmin('voucher')" class="btn-3d" style="flex:1; background:#8a2be2; min-width:45%; font-size:11px; padding:10px 5px;">🎟️ VOUCHER</button>
                </div>
                
                <div id="adm-panel-voucher" style="display:none;">
                    <h3>Daftar Klaim Voucher</h3>
                    <div id="list-voucher-admin" style="margin-bottom:80px;">Loading...</div>
                </div>
                
                <div id="adm-panel-produk">
                    <h3 id="judul-form-produk">Tambah Produk</h3>
                    <select id="adm-game" class="input-modern"><option>Loading...</option></select>
                    <input type="text" id="adm-nama" class="input-modern" placeholder="Nama Item">
                    <input type="text" id="adm-sku" class="input-modern" placeholder="SKU / Kode">
                    <input type="number" id="adm-modal" class="input-modern" placeholder="Harga Modal">
                    <input type="number" id="adm-jual" class="input-modern" placeholder="Harga Jual">
                    <select id="adm-promo" class="input-modern"><option value="false">Normal</option><option value="true">Promo</option></select>
                    
                    <div style="display:flex; gap:5px;">
                        <button id="btn-simpan-produk" onclick="simpanProdukBaru()" class="btn-checkout" style="flex:2;">SIMPAN</button>
                        <button id="btn-batal-edit" onclick="batalEdit()" class="btn-checkout" style="flex:1; background:#666; display:none;">BATAL</button>
                    </div>
                    
                    <hr style="margin:20px 0; border:1px solid #ddd;">
                    <h3>Daftar Produk Aktif</h3>
                    <div id="list-produk-admin" style="margin-bottom:50px;">Klik tab produk ulang...</div>
                </div>

                <div id="adm-panel-pesanan" style="display:none;">
                    <h3>Pesanan Masuk</h3>
                    <div id="list-trx-admin" style="margin-bottom:80px;"></div>
                </div>
            </div>
        `;
        document.querySelector('.container').appendChild(pageAkun);
    }
    pageAkun.style.display = 'block';
}

// ==========================================
// LOGIN ADMIN AMAN (SUPABASE AUTH)
// ==========================================
async function cekLoginAdmin() {
    // Ambil email dan password langsung dari form input
    const emailInput = document.getElementById('email-admin').value;
    const passwordInput = document.getElementById('pass-admin').value;
    const btn = document.querySelector('#login-admin-area button');

    // Validasi agar tidak boleh kosong
    if (!emailInput || !passwordInput) return alert("Email dan password wajib diisi bos!");

    btn.innerText = "Mengecek...";
    btn.disabled = true;

    // Login ke Supabase
    const { data, error } = await db.auth.signInWithPassword({
        email: emailInput,
        password: passwordInput
    });

    if (error) {
        alert("LOGIN GAGAL: " + error.message);
        btn.innerText = "MASUK";
        btn.disabled = false;
    } else {
        alert("Login Berhasil! Selamat datang bos.");
        document.getElementById('login-admin-area').style.display = 'none';
        document.getElementById('dashboard-admin').style.display = 'block';
        
        // Load data game buat dropdown
        isiDropdownGame();
    }
}

function gantiTabAdmin(tab) {
    // Sembunyikan semua panel dulu
    document.getElementById('adm-panel-produk').style.display = 'none';
    document.getElementById('adm-panel-pesanan').style.display = 'none';
    const panelVoucher = document.getElementById('adm-panel-voucher');
    if (panelVoucher) panelVoucher.style.display = 'none';

    // Munculkan sesuai tab yang diklik
    if (tab === 'produk') {
        document.getElementById('adm-panel-produk').style.display = 'block';
        loadDaftarProdukAdmin();
    } else if (tab === 'pesanan') {
        document.getElementById('adm-panel-pesanan').style.display = 'block';
        loadPesananMasuk();
    } else if (tab === 'voucher') {
        if (panelVoucher) panelVoucher.style.display = 'block';
        loadVoucherAdmin();
    }
}

async function isiDropdownGame() {
    const select = document.getElementById('adm-game');
    const { data } = await db.from('games').select('*');
    select.innerHTML = '';
    data.forEach(g => {
        const opt = document.createElement('option'); opt.value = g.id; opt.innerText = g.name; select.appendChild(opt);
    });
}

// --- FUNGSI SIMPAN & UPDATE ---
async function simpanProdukBaru() {
    const gameId = document.getElementById('adm-game').value;
    const nama = document.getElementById('adm-nama').value;
    const sku = document.getElementById('adm-sku').value;
    const modal = document.getElementById('adm-modal').value;
    const jual = document.getElementById('adm-jual').value;
    const isPromo = document.getElementById('adm-promo').value === 'true';

    if(!nama || !sku || !jual) { alert("Data tidak boleh kosong!"); return; }

    const btn = document.getElementById('btn-simpan-produk');
    btn.innerText = "Menyimpan...";
    btn.disabled = true;

    let error;
    if (produkSedangDiedit) {
        // UPDATE
        const { error: errUpdate } = await db.from('products').update({
            game_id: gameId, name: nama, sku_provider: sku, 
            price_buy: modal, price_sell: jual, is_promo: isPromo
        }).eq('id', produkSedangDiedit);
        error = errUpdate;
    } else {
        // INSERT
        const { error: errInsert } = await db.from('products').insert([{
            game_id: gameId, name: nama, sku_provider: sku, 
            price_buy: modal, price_sell: jual, is_promo: isPromo
        }]);
        error = errInsert;
    }

    if(error) { alert("Gagal: " + error.message); } 
    else { 
        alert(produkSedangDiedit ? "Produk Berhasil Diupdate!" : "Produk Baru Disimpan!"); 
        batalEdit(); 
        loadDaftarProdukAdmin(); 
    }
    
    btn.innerText = produkSedangDiedit ? "UPDATE PRODUK" : "SIMPAN";
    btn.disabled = false;
}

function mulaiEdit(index) {
    const item = listProdukAdminCache[index];
    if(!item) return;
    produkSedangDiedit = item.id;

    // Isi Form
    document.getElementById('adm-game').value = item.game_id;
    document.getElementById('adm-nama').value = item.name;
    document.getElementById('adm-sku').value = item.sku_provider;
    document.getElementById('adm-modal').value = item.price_buy;
    document.getElementById('adm-jual').value = item.price_sell;
    document.getElementById('adm-promo').value = item.is_promo.toString();

    // Ubah Tampilan
    document.getElementById('judul-form-produk').innerText = "Edit Produk: " + item.name;
    document.getElementById('judul-form-produk').style.color = "orange";
    document.getElementById('btn-simpan-produk').innerText = "UPDATE PRODUK";
    document.getElementById('btn-simpan-produk').style.background = "orange";
    document.getElementById('btn-batal-edit').style.display = "block";
    document.getElementById('adm-panel-produk').scrollIntoView({behavior: "smooth"});
}

function batalEdit() {
    produkSedangDiedit = null;
    document.getElementById('adm-nama').value = "";
    document.getElementById('adm-sku').value = "";
    document.getElementById('adm-modal').value = "";
    document.getElementById('adm-jual').value = "";
    document.getElementById('adm-promo').value = "false";
    
    document.getElementById('judul-form-produk').innerText = "Tambah Produk";
    document.getElementById('judul-form-produk').style.color = "black";
    document.getElementById('btn-simpan-produk').innerText = "SIMPAN";
    document.getElementById('btn-simpan-produk').style.background = "#ff9800";
    document.getElementById('btn-batal-edit').style.display = "none";
}

async function loadDaftarProdukAdmin() {
    const container = document.getElementById('list-produk-admin');
    if(!container) return;
    container.innerHTML = "Mengambil data produk...";
    
    const { data, error } = await db.from('products').select('*').order('name', {ascending: true});
    if(error) { container.innerHTML = "Gagal: " + error.message; return; }
    if(!data || data.length === 0) { container.innerHTML = "Belum ada produk."; return; }
    
    listProdukAdminCache = data; 
    container.innerHTML = "";
    
    data.forEach((item, index) => {
        const div = document.createElement('div');
        div.style.cssText = "background:#fff; padding:10px; border-radius:10px; margin-bottom:10px; border:1px solid #ddd; display:flex; justify-content:space-between; align-items:center;";
        div.innerHTML = `
            <div style="flex:1;">
                <div style="font-weight:bold; color:#333;">${item.name}</div>
                <div style="font-size:11px; color:#666;">SKU: ${item.sku_provider}</div>
                <div style="font-size:12px; color:green; font-weight:bold;">Jual: ${parseInt(item.price_sell).toLocaleString()} (Modal: ${parseInt(item.price_buy).toLocaleString()})</div>
            </div>
            <div style="display:flex; gap:5px;">
                <button onclick="mulaiEdit(${index})" style="background:orange; color:white; border:none; padding:8px 12px; border-radius:8px; font-weight:bold; cursor:pointer;">✏️</button>
                <button onclick="hapusProduk('${item.id}', '${item.name}')" style="background:red; color:white; border:none; padding:8px 12px; border-radius:8px; font-weight:bold; cursor:pointer;">🗑️</button>
            </div>
        `;
        container.appendChild(div);
    });
}

async function loadPesananMasuk() {
    const container = document.getElementById('list-trx-admin');
    container.innerHTML = "Loading...";
    const { data } = await db.from('transactions').select('*, products(name)').eq('status', 'PENDING').order('created_at', {ascending:false});
    container.innerHTML = "";
    if(!data || data.length === 0) { container.innerHTML = "Aman, tidak ada pesanan pending."; return; }
    
    data.forEach(trx => {
        const div = document.createElement('div');
        div.style.background = '#222'; div.style.color='white'; div.style.padding='10px'; div.style.marginBottom='10px'; div.style.borderLeft='4px solid gold';
        div.innerHTML = `<b>${trx.products?.name}</b><br>ID: ${trx.user_game_id}<br>Nominal: Rp ${parseInt(trx.amount).toLocaleString()}<br>
        <div style="display:flex; gap:5px; margin-top:5px;">
            <button onclick="updateStatus('${trx.id}', 'PROSES')" style="flex:1; background:green; border:none; color:white; padding:5px;">TERIMA</button>
            <button onclick="updateStatus('${trx.id}', 'FAILED')" style="flex:1; background:red; border:none; color:white; padding:5px;">TOLAK</button>
        </div>`;
        container.appendChild(div);
    });
}

async function updateStatus(id, status) {
    if(confirm("Yakin update status pesanan ini?")) {
        // Web cuma bertugas ngubah status jadi PROSES (atau FAILED). 
        // Urusan nembak Digiflazz & ngasih poin biar robot Termux yang kerjain.
        await db.from('transactions').update({status: status}).eq('id', id);
        
        loadPesananMasuk();
    }
}

async function hapusProduk(id, nama) {
    if(confirm(`Yakin mau hapus produk "${nama}"?`)) {
        const { error } = await db.from('products').delete().eq('id', id);
        if(error) alert("Gagal hapus: " + error.message);
        else { alert("Terhapus!"); loadDaftarProdukAdmin(); }
    }
}

// ==========================================
// LOAD HISTORY PUBLIK (BIAR KELIHATAN RAMAI)
// ==========================================
async function loadPublicHistory() {
    const container = document.getElementById('hasil-cari');
    container.innerHTML = '<div style="text-align:center; color:#888; margin-top:20px;">Memuat transaksi terakhir...</div>';

    // Ambil 10 transaksi terakhir yang statusnya SUCCESS
    const { data, error } = await db
        .from('transactions')
        .select(`*, products (name)`)
        .eq('status', 'SUCCESS')
        .order('created_at', { ascending: false })
        .limit(10); // Cuma ambil 10 biar ringan

    if (error) {
        container.innerHTML = "Gagal memuat data.";
        return;
    }

    if (data.length === 0) {
        container.innerHTML = `
            <div style="text-align:center; margin-top:30px; opacity:0.6;">
                <i class="ri-ghost-line" style="font-size:40px;"></i>
                <p>Belum ada transaksi hari ini.</p>
                <small>(Jadilah yang pertama!)</small>
            </div>`;
        return;
    }

    container.innerHTML = `<h4 style="margin:15px 0 10px 0; font-size:14px; color:#555;">🔥 Pembelian Terakhir</h4>`;

    data.forEach(trx => {
        // Sensor Nomor WA (Contoh: 089601629838 -> 0896****9838)
        let sensorWA = trx.user_phone;
        if(sensorWA.length > 8) {
            sensorWA = sensorWA.substring(0, 4) + "****" + sensorWA.substring(sensorWA.length - 4);
        }

        // Tampilan Card History Publik
        const div = document.createElement('div');
        div.className = 'history-card status-success'; // Pakai style yang udah ada
        div.style.display = "flex";
        div.style.justifyContent = "space-between";
        div.style.alignItems = "center";
        
        div.innerHTML = `
            <div>
                <div style="font-weight:bold; font-size:13px;">${trx.products?.name || 'Item Misterius'}</div>
                <div style="font-size:11px; color:#aaa;">ID: ${sensorWA}</div>
            </div>
            <div style="text-align:right;">
                <span style="font-size:10px; background:#d4edda; color:#155724; padding:2px 6px; border-radius:4px;">SUKSES</span>
                <div style="font-size:10px; color:#ccc; margin-top:2px;">Barusan</div>
            </div>
        `;
        container.appendChild(div);
    });
}

let isStoreOpen = true; 

async function cekStatusToko() {
    // Pastikan table 'store_settings' sudah dibuat di Supabase SQL
    const { data } = await db.from('store_settings').select('is_open').eq('id', 1).single();
    if(data) {
        isStoreOpen = data.is_open;
        renderTampilanToko();
    }
}

cekStatusToko();

async function toggleToko() {
    const btn = document.getElementById('btn-toko');
    if(btn) { btn.innerText = "..."; btn.disabled = true; }

    const statusBaru = !isStoreOpen;
    const { error } = await db.from('store_settings').update({ is_open: statusBaru }).eq('id', 1);

    if(!error) {
        isStoreOpen = statusBaru;
        renderTampilanToko();
    } else { 
        alert("Gagal ubah status. Cek tabel store_settings di Supabase."); 
    }
    if(btn) { btn.disabled = false; }
}

function renderTampilanToko() {
    const statusText = document.getElementById('status-text');
    const btnToko = document.getElementById('btn-toko');
    const runningText = document.querySelector('.running-text-container');
    const contentText = document.querySelector('.running-text-content');

    if (isStoreOpen) {
        if(statusText) statusText.innerHTML = "🟢 OPEN (Siap Proses)";
        if(btnToko) { btnToko.innerText = "TUTUP TOKO"; btnToko.style.background = "#d32f2f"; }
        if(runningText) runningText.style.background = "var(--navy-light)";
        if(contentText) contentText.innerText = "📢 INFO: Selamat Datang di YO GAMING! Server OPEN 24 Jam Non-stop. Proses Cepat! 🔥";
    } else {
        if(statusText) statusText.innerHTML = "🔴 CLOSED (Admin Tidur)";
        if(btnToko) { btnToko.innerText = "BUKA TOKO"; btnToko.style.background = "#28a745"; }
        if(runningText) runningText.style.background = "#8B0000"; 
        if(contentText) contentText.innerText = "😴 MAAF TOKO SEDANG ISTIRAHAT. Admin sedang tidur, pesanan diproses setelah admin bangun. 🙏";
    }
}

function kirimBuktiDiscord() {
    if(!currentTrx) return;

    // Username Discord Asli Kamu
    const targetUsername = "noluffy01"; 

    // Link Universal buat buka aplikasi Discord
    const discordApp = "https://discord.com/app";

    const pesan = `Halo Admin YO GAMING!
Saya mau konfirmasi via Discord PM.

ID Trx: ${currentTrx.id}
Item: ${selectedProduct.name}
Total: Rp ${parseInt(selectedProduct.price_sell).toLocaleString()}
ID Game: ${currentTrx.user_game_id}

Bukti transfer sudah saya siapkan.`;

    navigator.clipboard.writeText(pesan).then(() => {
        // ALERT INSTRUKSI KHUSUS PM
        alert(`✅ Pesan Konfirmasi Tersalin!\n\nLangkah selanjutnya:\n1. Buka Discord\n2. Add Friend username: "${targetUsername}"\n3. Paste pesan tadi di chat PM.`);
        
        // Buka Aplikasi Discord
        window.location.href = discordApp; 
        
    }).catch(err => {
        window.location.href = discordApp;
    });
}

// ==========================================
// 9. FITUR MUSIK (ON/OFF)
// ==========================================
function toggleMusic() {
    const bgm = document.getElementById('bgm');
    
    // PERBAIKAN: Cari tombol yang baru (music-inline)
    const btn = document.querySelector('.music-inline'); 
    const icon = document.getElementById('icon-music');

    if (bgm.paused) {
        bgm.play();
        // Ganti icon jadi nada musik
        if(icon) icon.className = "ri-music-fill"; 
        // Ubah text tombol (opsional)
        if(btn) btn.innerHTML = '<i class="ri-music-fill" id="icon-music"></i> Pause Musik';
    } else {
        bgm.pause();
        // Ganti icon jadi mute
        if(icon) icon.className = "ri-volume-mute-fill"; 
        // Ubah text tombol
        if(btn) btn.innerHTML = '<i class="ri-volume-mute-fill" id="icon-music"></i> Putar Musik';
    }
}

// ==========================================
// FITUR BARU: PDF SUKSES
// ==========================================

async function loadRiwayatSuksesAdmin() {
    document.getElementById('adm-panel-voucher').style.display = 'none';
    document.getElementById('adm-panel-produk').style.display = 'none';
    document.getElementById('adm-panel-pesanan').style.display = 'block';

    const container = document.getElementById('list-trx-admin');
    container.innerHTML = '<div style="text-align:center; padding:20px;">Loading Data Sukses...</div>';

    // Ambil data sukses
    const { data } = await db.from('transactions')
        .select('*, products(name)')
        .eq('status', 'SUCCESS')
        .order('created_at', {ascending:false})
        .limit(50);
    
    container.innerHTML = "";
    
    if(!data || data.length === 0) { 
        container.innerHTML = "<p style='text-align:center'>Belum ada transaksi sukses.</p>"; 
        return; 
    }
    
    data.forEach(trx => {
        const div = document.createElement('div');
        div.style.cssText = "background:#fff; padding:15px; border-radius:10px; margin-bottom:10px; border-left:5px solid #28a745; box-shadow:0 2px 5px rgba(0,0,0,0.1);";
        
        div.innerHTML = `
            <div style="font-weight:bold;">${trx.products?.name}</div>
            <div style="font-size:12px;">ID: ${trx.user_game_id}</div>
            <div style="font-size:11px; color:#666;">${new Date(trx.created_at).toLocaleString()}</div>
            
            <button onclick="downloadStrukPDF('${trx.id}')" style="width:100%; margin-top:10px; background:#333; color:white; border:none; padding:10px; border-radius:8px; font-weight:bold;">
                🖨️ DOWNLOAD PDF
            </button>
        `;
        container.appendChild(div);
    });
}

async function downloadStrukPDF(trxId) {
    const { data: trx } = await db.from('transactions').select('*, products(name)').eq('id', trxId).single();
    if(!trx) return alert("Data error!");

    if (!window.jspdf) return alert("Error: Library PDF belum dipasang di index.html!");

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: [80, 150] });

    const centerX = 40; 
    let y = 10; 

    // Header
    doc.setFont("helvetica", "bold"); doc.setFontSize(14);
    doc.text("YO GAMING STORE", centerX, y, { align: "center" }); y += 5;
    doc.setFontSize(8); doc.setFont("helvetica", "normal");
    doc.text("Top Up Game Termurah", centerX, y, { align: "center" }); y += 5;
    doc.text("---------------------------------------------", centerX, y, { align: "center" }); y += 5;

    // Isi
    doc.text(`TGL : ${new Date(trx.created_at).toLocaleDateString()}`, 5, y); y += 5;
    doc.text(`ID  : #${trx.id}`, 5, y); y += 8;
    
    doc.setFont("helvetica", "bold");
    doc.text("ITEM:", 5, y); y += 5;
    doc.setFont("helvetica", "normal");
    
    const namaProduk = doc.splitTextToSize(trx.products?.name || "Item", 70);
    doc.text(namaProduk, 5, y); y += (namaProduk.length * 5);
    
    doc.text(`Akun: ${trx.user_game_id}`, 5, y); y += 5;
    if(trx.sn) {
        doc.text(`SN:`, 5, y); y += 5;
        const sn = doc.splitTextToSize(trx.sn, 70);
        doc.text(sn, 5, y); y += (sn.length * 5);
    }

    y += 2;
    doc.text("---------------------------------------------", centerX, y, { align: "center" }); y += 7;

    doc.setFontSize(14); doc.setFont("helvetica", "bold");
    doc.text(`Rp ${parseInt(trx.amount).toLocaleString()}`, centerX, y, { align: "center" }); y += 10;

    doc.setFontSize(8); doc.setFont("helvetica", "italic");
    doc.text("Terima kasih!", centerX, y, { align: "center" });

    doc.save(`STRUK-${trx.id}.pdf`);
}

// ==========================================
// FITUR BARU: KIRIM BUKTI VIA WHATSAPP
// ==========================================
function kirimBuktiWA() {
    if(!currentTrx) return alert("Belum ada transaksi!");

    // Nomor WA Admin (Ganti 08... jadi 62...)
    const nomorAdmin = "6289601629838"; 

    // Format Pesan Rapi
    const pesan = `Halo Admin YO GAMING! 👋
Saya mau konfirmasi pembayaran.

🧾 *DETAIL ORDER*
• ID Trx: ${currentTrx.id}
• Item: ${selectedProduct.name}
• Total: Rp ${parseInt(selectedProduct.price_sell).toLocaleString()}
• ID Game: ${currentTrx.user_game_id}

📸 *BUKTI TRANSFER*
(Saya lampirkan bukti transfer dibawah ini...)

Mohon segera diproses ya min! Terima kasih.`;

    // Buat Link WA Otomatis
    const linkWA = `https://wa.me/${nomorAdmin}?text=${encodeURIComponent(pesan)}`;
    
    // Buka WhatsApp
    window.open(linkWA, '_blank');
    
    // Reload halaman biar bersih (Opsional)
    setTimeout(() => { location.reload(); }, 2000);
}
// ==========================================
// 10. FITUR POINT & GACHA SULTAN
// ==========================================
let currentPhoneGacha = "";
let currentPointGacha = 0;

async function cekPointGacha() {
    const phone = document.getElementById('gacha-nomor').value;
    if(!phone) return alert("Masukkan nomor HP kamu dulu ya!");
    
    const btn = document.querySelector('#page-gacha .btn-checkout');
    btn.innerText = "Mengecek Data...";

    const { data, error } = await db.from('user_points').select('*').eq('phone', phone).single();
    
    btn.innerText = "CEK POINT";
    
    currentPhoneGacha = phone;
    currentPointGacha = data ? data.points : 0;

    const display = document.getElementById('display-point');
    display.style.display = 'block';
    display.innerText = currentPointGacha.toLocaleString() + " Poin";

    const btnSpin = document.getElementById('btn-spin');
    if (currentPointGacha >= 2500) {
        btnSpin.style.display = 'block';
        btnSpin.style.background = 'var(--blue-btn)';
        btnSpin.disabled = false;
        btnSpin.innerText = "🎲 SPIN (2.500 Poin) 🎲";
    } else {
        btnSpin.style.display = 'block';
        btnSpin.style.background = '#666';
        btnSpin.disabled = true;
        btnSpin.innerText = "🎲 POINT BELUM CUKUP 🎲";
    }
}

async function spinGacha() {
    if(currentPointGacha < 2500) return alert("Point kamu kurang buat spin!");

    const btnSpin = document.getElementById('btn-spin');
    btnSpin.innerText = "🎲 MENGUNDI... 🎲";
    btnSpin.disabled = true;

        // Panggil Robot Kasir di Supabase buat motong poin dengan aman
    const { data: sukses_potong, error } = await db.rpc('kurangi_poin_gacha', { nomor_hp: currentPhoneGacha });

    if (error || !sukses_potong) {
        btnSpin.innerText = "🎲 GAGAL SPIN 🎲";
        btnSpin.disabled = false;
        return alert("Sistem menolak! Poin kamu tidak valid atau kurang dari 25.000.");
    }

    // Kalau sukses dipotong dari server, baru kita update tampilan di HP
    currentPointGacha -= 2500;
    
    // Update tampilan point
    document.getElementById('display-point').innerText = currentPointGacha.toLocaleString() + " Poin";

    // Rate Gacha (Total 100%)
    const rand = Math.random() * 100; 
    let hasil = "";
    let tipe = "zonk";

    // 0.0005% untuk 50rb
    if (rand < 0.0005) {
        hasil = "VOUCHER 50.000"; tipe = "win";
    } 
    // 0.001% untuk 25rb (0.0005 + 0.001)
    else if (rand < 0.0015) {
        hasil = "VOUCHER 25.000"; tipe = "win";
    } 
    // 0.02% untuk 10rb (0.0015 + 0.02)
    else if (rand < 0.0215) {
        hasil = "VOUCHER 10.000"; tipe = "win";
    } 
    // Sisanya Zonk
    else {
        const zonkMsgs = [
            "Yahh, belum beruntung nih! Coba lagi ya.",
            "Aduh dikit lagi dapet! Semangat kumpulin point.",
            "Zonk! Mending topup lagi aja deh wkwk.",
            "Ampun bang jago, dapet zonk nih.",
            "Sabar ya, emang gacha itu sekejam ini.",
            "Mending nangis dipojokan, zonk lagi haha!"
        ];
        hasil = zonkMsgs[Math.floor(Math.random() * zonkMsgs.length)];
        tipe = "zonk";
    }

    // Tampilkan Modal Hasilnya
    setTimeout(() => {
        const modal = document.getElementById('modal-voucher');
        const resultDiv = document.getElementById('voucher-result');
        
        modal.style.display = 'flex'; 
        
                if (tipe === "win") {
            // 1. Generate Kode Unik (Contoh: YG-8F2A1)
            const kodeVoucher = "YG-" + Math.random().toString(36).substr(2, 5).toUpperCase();
            
            // 2. Simpan Kode ke Supabase secara diam-diam
            db.from('voucher_gacha').insert([{
                kode: kodeVoucher,
                no_hp: currentPhoneGacha,
                hadiah: hasil,
                sudah_diklaim: false
            }]).then(({error}) => {
                if(error) console.log("Gagal simpan voucher: ", error);
            });

            // 3. Tampilkan Desain Baru + Tombol Langsung Chat WA
            resultDiv.className = "voucher-card";
            resultDiv.innerHTML = `
                <p style="font-size:12px; margin-bottom:5px;">🎉 SELAMAT KAMU MENDAPATKAN 🎉</p>
                <h2 style="font-size:22px;">${hasil}</h2>
                
                <div style="background:#000; color:#0f0; padding:10px; font-family:monospace; font-size:20px; letter-spacing:4px; border-radius:10px; margin: 15px 0; border: 2px dashed #fff;">
                    ${kodeVoucher}
                </div>
                
                <p style="font-size:10px; margin-top:10px; color:#333;">*Jaga kerahasiaan kode ini! Klik tombol di bawah untuk klaim ke Admin.</p>
                
                <button onclick="klaimVoucherWA('${kodeVoucher}', '${hasil}')" class="btn-checkout" style="background:#25D366; box-shadow: 0 5px 0 #128C7E; font-size:12px; padding:12px; margin-top:15px; width:100%;">
                    <i class="ri-whatsapp-fill"></i> KLAIM KE WHATSAPP
                </button>
            `;
        } else {
            // 1. Siapkan daftar nama file gambar Zonk abang di sini
            const daftarGambarZonk = ["hadiah1.jpg", "hadiah2.jpg", "hadiah3.jpg"]; 
            
            // 2. Pilih gambar secara acak dari daftar di atas
            const gambarAcak = daftarGambarZonk[Math.floor(Math.random() * daftarGambarZonk.length)];

            resultDiv.className = "voucher-card zonk-card";
            resultDiv.innerHTML = `
                <h2 style="font-size:24px; margin-bottom:10px;">😭 YAHHH!</h2>
                
                <img src="${gambarAcak}" onerror="this.style.display='none'" style="width:100%; max-width:180px; border-radius:15px; border: 2px dashed #ff4d4d; margin-bottom:15px; box-shadow: 0 4px 10px rgba(0,0,0,0.3); object-fit: cover;">
                
                <p style="font-weight:normal;">${hasil}</p>
            `;
        }

        // Cek lagi apakah point masih cukup buat spin lagi
        if (currentPointGacha >= 2500) {
            btnSpin.style.background = 'var(--blue-btn)';
            btnSpin.disabled = false;
            btnSpin.innerText = "🎲 SPIN (2.500 Poin) 🎲";
        } else {
            btnSpin.style.background = '#666';
            btnSpin.disabled = true;
            btnSpin.innerText = "🎲 POINT BELUM CUKUP 🎲";
        }
    }, 1000); // Kasih jeda 1 detik biar kerasa deg-degannya pas muter
}

function klaimVoucherWA(kode, hadiah) {
    const pesan = `Halo Admin YO GAMING! 👋\nSaya mau klaim hadiah gacha nih.\n\n🎁 Hadiah: ${hadiah}\n🎟️ Kode Voucher: ${kode}\n📱 Nomor HP: ${currentPhoneGacha}\n\nTolong dicek keaslian kodenya ya min!`;
    
    // Langsung mengarah ke nomor WhatsApp toko
    window.open(`https://wa.me/6289601629838?text=${encodeURIComponent(pesan)}`, '_blank');
}

// ==========================================
// FITUR KELOLA VOUCHER GACHA (ADMIN)
// ==========================================
async function loadVoucherAdmin() {
    const container = document.getElementById('list-voucher-admin');
    container.innerHTML = '<div style="text-align:center; padding:20px;">Memuat data voucher...</div>';

    // Ambil data voucher dari Supabase, urutkan dari yang paling baru
    const { data, error } = await db.from('voucher_gacha').select('*').order('id', {ascending: false});
    
    if (error) { 
        container.innerHTML = "Gagal memuat: " + error.message; 
        return; 
    }
    if (!data || data.length === 0) { 
        container.innerHTML = "<p style='text-align:center'>Belum ada pemenang gacha nih.</p>"; 
        return; 
    }

    container.innerHTML = "";
    
    data.forEach(v => {
        // Cek statusnya udah diklaim atau belum
        const statusHtml = v.sudah_diklaim 
            ? `<span style="color:#dc3545; font-weight:bold;"><i class="ri-close-circle-fill"></i> Tidak Berlaku (Sudah Diklaim)</span>`
            : `<span style="color:#28a745; font-weight:bold;"><i class="ri-checkbox-circle-fill"></i> Valid (Belum Diklaim)</span>`;
            
        // Kalau udah diklaim tombolnya mati, kalau belum warnanya hijau siap dipencet
        const btnKlaim = v.sudah_diklaim 
            ? `<button disabled style="background:#ddd; color:#888; border:none; padding:8px 12px; border-radius:8px; font-weight:bold; width:100%;">SELESAI</button>`
            : `<button onclick="prosesKlaimVoucher('${v.id}')" style="background:#28a745; color:white; border:none; padding:8px 12px; border-radius:8px; font-weight:bold; cursor:pointer; width:100%; box-shadow: 0 4px 0 #1e7e34;">TANDAI SUDAH DIKLAIM</button>`;

        const div = document.createElement('div');
        div.style.cssText = "background:#fff; padding:15px; border-radius:12px; margin-bottom:12px; border:1px solid #eee; box-shadow:0 2px 5px rgba(0,0,0,0.05);";
        
        div.innerHTML = `
            <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:10px;">
                <div>
                    <div style="font-weight:900; color:var(--navy-dark); font-size:16px; letter-spacing:1px;">${v.kode}</div>
                    <div style="font-size:12px; color:#555;">No HP: <b>${v.no_hp}</b></div>
                    <div style="font-size:13px; color:#ff9800; font-weight:bold; margin-top:3px;">🎁 ${v.hadiah}</div>
                </div>
            </div>
            <div style="font-size:11px; margin-bottom:12px; padding-bottom:10px; border-bottom:1px dashed #ddd;">
                Status: ${statusHtml}
            </div>
            ${btnKlaim}
        `;
        container.appendChild(div);
    });
}

async function prosesKlaimVoucher(id) {
    if(confirm("Yakin mau tandai voucher ini sudah diklaim?\nPastikan kamu udah kasih hadiahnya ke pembeli ya!")) {
        const { error } = await db.from('voucher_gacha').update({sudah_diklaim: true}).eq('id', id);
        
        if(error) {
            alert("Gagal update status: " + error.message);
        } else {
            alert("Mantap! Voucher berhasil dimatikan.");
            loadVoucherAdmin(); // Otomatis refresh listnya
        }
    }
}