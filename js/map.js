// 1. Inisialisasi Peta (Koordinat Pusat: Kecamatan Simpang Tiga, Pidie, Aceh)
var map = L.map('map').setView([5.3294, 95.9542], 13);

// 2. Definisi Peta Dasar (Basemaps) - Memenuhi syarat minimal 1 basemap
var osm = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap contributors'
}).addTo(map); // Default basemap yang aktif pertama kali

var googleSatellite = L.tileLayer('https://mt1.google.com/vt/lyrs=s&x={x}&y={y}&z={z}', {
    attribution: '© Google Satellite'
});

var googleTerrain = L.tileLayer('https://mt1.google.com/vt/lyrs=p&x={x}&y={y}&z={z}', {
    attribution: '© Google Terrain'
});

// 3. Inisialisasi Layer Group untuk Menampung 3 Data Spasial
var layerKecamatan = L.layerGroup().addTo(map); // Langsung muncul di awal
var layerJalan = L.layerGroup().addTo(map);     // Langsung muncul di awal
var layerBatasWilayah = L.layerGroup().addTo(map);

// 4. Fungsi Otomatis Pembuat Popup Dinamis dari Atribut GeoJSON (Berbentuk Tabel Rapi)
function onEachFeaturePopup(feature, layer) {
    let popupContent = "<h4>Detail Informasi Objek</h4>";
    popupContent += "<table class='popup-table'>";
    
    if (feature.properties) {
        // Loop untuk mengambil semua kolom data dari tabel atribut SHP asli
        for (let key in feature.properties) {
            let val = feature.properties[key];
            if (val === null || val === undefined || val === "") val = "-";
            popupContent += `<tr><td class='popup-key'>${key}</td><td>: ${val}</td></tr>`;
        }
    } else {
        popupContent += "<tr><td>Tidak ada data atribut.</td></tr>";
    }
    
    popupContent += "</table>";
    layer.bindPopup(popupContent);
}

// 5. Memuat Data 3 Layer GeoJSON (Asynchronous Fetch)

// Layer 1: Kecamatan Simpang Tiga (Warna Isian Utama)
fetch('data/kecamatan_simpang_tiga.geojson')
    .then(response => response.json())
    .then(data => {
        L.geoJSON(data, {
            style: {
                color: "#e67e22",      // Garis tepi oranye
                weight: 2,
                fillColor: "#f39c12",  // Isi warna kuning kunyit
                fillOpacity: 0.4
            },
            onEachFeature: onEachFeaturePopup
        }).addTo(layerKecamatan);
    })
    .catch(err => console.error("Gagal memuat data kecamatan:", err));

// Layer 2: Jalur Jalan (Diakali menjadi outline tebal merah transparan)
fetch('data/jalan.geojson')
    .then(response => response.json())
    .then(data => {
        L.geoJSON(data, {
            style: {
                color: "#e74c3c",      // Warna merah
                weight: 4,             // Garis lebih tebal seolah jalur jalan utama
                fill: false            // Menghilangkan isian warna agar terlihat seperti jaringan line
            },
            onEachFeature: onEachFeaturePopup
        }).addTo(layerJalan);
    })
    .catch(err => console.error("Gagal memuat data jalan:", err));

// Layer 3: Batas Wilayah (Diakali menjadi garis putus-putus hijau)
fetch('data/batas_wilayah.geojson')
    .then(response => response.json())
    .then(data => {
        L.geoJSON(data, {
            style: {
                color: "#2ecc71",      // Warna hijau
                weight: 3,
                dashArray: "10, 10",   // Membuat efek garis putus-putus khas batas wilayah
                fill: false            // Menghilangkan isian warna
            },
            onEachFeature: onEachFeaturePopup
        }).addTo(layerBatasWilayah);
    })
    .catch(err => console.error("Gagal memuat data batas wilayah:", err));

// 6. Pengaturan Layer Kontrol (Tombol Switch Map & Layer)
var baseMaps = {
    "OpenStreetMap": osm,
    "Google Satellite": googleSatellite,
    "Google Terrain": googleTerrain
};

var overlayMaps = {
    "Kecamatan Simpang Tiga": layerKecamatan,
    "Jalur Jalan": layerJalan,
    "Batas Wilayah Kelurahan": layerBatasWilayah
};

// Menampilkan panel kontrol layer secara terbuka (collapsed: false) agar mudah dilihat dosen
L.control.layers(baseMaps, overlayMaps, { collapsed: false }).addTo(map);