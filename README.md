# BetaLapor — prototipe web

BetaLapor adalah prototipe responsif untuk membantu warga Kota Ambon mencatat dan memantau laporan tumpukan sampah.

## Menjalankan

Buka `index.html` langsung di browser modern. Tidak diperlukan instalasi paket atau server untuk mencoba tampilan dan alur demo.

## Yang tersedia di demo

- Dasbor ringkasan, daftar laporan, peta ilustratif, dan contoh jadwal angkut.
- Form laporan dengan lokasi manual, pilihan GPS, perkiraan volume, deskripsi, serta pilihan foto.
- Filter dan pencarian laporan; laporan baru disimpan di `localStorage` browser.
- Tata letak responsif untuk desktop dan ponsel.
- Animasi masuk halaman dan kartu, pin peta yang bergerak halus, serta transisi dialog.
- Animasi otomatis dikurangi jika pengaturan perangkat memilih "reduce motion".

Semua laporan dan jadwal bawaan merupakan data simulasi. Peta bukan peta navigasi, foto tidak diunggah, dan lokasi/perubahan status tidak dikirim ke server.

## Belum terintegrasi

Demo ini belum memiliki autentikasi/role admin-petugas, API/backend, database, notifikasi, verifikasi operasional, maupun kalkulasi prioritas SAW. Sebelum digunakan sungguhan, data contoh dan jadwal perlu diganti dengan data resmi serta layanan backend yang aman.
