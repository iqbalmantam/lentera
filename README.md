# Penjaga Lentera

Game RPG petualangan 3D di peramban (three.js). Rebut tiga Bara, nyalakan kembali Lentera Agung, dan hadapi Raja Gerhana.

## Menjalankan

Game memuat aset lewat `fetch`, jadi harus dibuka lewat server, bukan langsung dari berkas:

```bash
python3 -m http.server 8000
# buka http://localhost:8000
```

Bisa juga lewat GitHub Pages: Settings → Pages → Deploy from a branch → `main` / `/ (root)`.

Simpanan game tersimpan di peramban (localStorage).

## Kendali

| Perangkat | Kendali |
| --- | --- |
| HP | stik kiri untuk berjalan, tombol kanan untuk bertarung |
| Komputer | WASD berjalan, J atau klik kiri serang (tahan untuk terus), K dan L atau klik kanan jurus, Spasi berguling, R jurus pamungkas, E bicara, Q ramuan, I tas, M peta |

## Kelas pahlawan

Ksatria, Barbar, Penyihir, dan Pemanah. Dipilih saat memulai game baru, dan bisa diganti lewat tas saat berada di desa.

## Senjata dan perisai

Didapat dari peti dan bos, terlihat di tubuh pahlawan, dan bisa diganti lewat tas → Perlengkapan.

## Pendamping, desa, dan ruang bawah tanah

- Tiga hewan pendamping: Kunang Lentera, Lendir Jinak, dan Anak Serigala (lewat tas → Pendamping).
- Empat bangunan desa yang dibeli dengan koin, masing-masing memberi bonus tetap.
- Ruang bawah tanah dengan denah acak; musuh makin kuat tiap lantai.

## Pasang di layar utama

Di versi situs (GitHub Pages) tekan **Pasang di layar utama** pada halaman judul. Setelah dibuka sekali, game bisa dimainkan tanpa internet.

## Struktur

| Berkas | Isi |
| --- | --- |
| `src/page.html` | tampilan dan HUD |
| `src/world.js` | medan, bangunan, cahaya, tabrakan |
| `src/models.js`, `src/chars.js` | aset 3D dan animasi |
| `src/actors.js` | makhluk, suara, musik |
| `src/beasts.js` | model dan gerak monster |
| `src/heroes.js` | kelas pahlawan dan layar pilih |
| `src/gear.js` | senjata, perisai, dan efeknya |
| `src/pet.js`, `src/village.js`, `src/dungeon.js` | pendamping, bangunan desa, ruang bawah tanah |
| `src/sw.js` | templat penyimpanan luring (menjadi `sw.js`) |
| `manifest.webmanifest`, `icons/` | pemasangan di layar utama |
| `src/game.js` | misi, pertarungan, kendali |
| `src/ui.js` | potret tokoh, spanduk misi, peta dunia |
| `build.py` | menyatukan `src/` menjadi `index.html` |
| `tools/pack.mjs` | alat pemadat aset KayKit |

Setelah mengubah `src/`, jalankan `python3 build.py`.

## Kredit

Model 3D dan animasi: [KayKit](https://github.com/KayKit-Game-Assets) oleh Kay Lousberg, lisensi CC0 (`assets/LICENSE-KayKit.txt`).
