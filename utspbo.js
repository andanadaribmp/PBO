const readline = require("readline");

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function input(q) {
  return new Promise(res => rl.question(q, ans => res(ans)));
}

//USER
class User {
  #nama;
  #nim;

  constructor(nama, nim) {
    this.#nama = nama;
    this.#nim = nim;
  }

  getNama() { return this.#nama; }
  getNim() { return this.#nim; }
}

//ANGGOTA
class Anggota extends User {
  #jurusan;
  #angkatan;
  #pinjaman = [];

  constructor(nama, nim, jurusan, angkatan) {
    super(nama, nim);
    this.#jurusan = jurusan;
    this.#angkatan = angkatan;
  }

  getInfo(index) {
    return `${index}. ${this.getNama()} - ${this.getNim()} (${this.#jurusan}, ${this.#angkatan})`;
  }

  pinjamBuku(judul) {
    if (this.#pinjaman.length >= 2) {
      console.log("Maksimal 2 buku!");
      return false;
    }
    this.#pinjaman.push(judul);
    return true;
  }

  kembalikanBuku(judul) {
    let index = this.#pinjaman.indexOf(judul);
    if (index !== -1) {
      this.#pinjaman.splice(index, 1);
      return true;
    }
    return false;
  }

  lihatPinjaman() {
    return this.#pinjaman;
  }
}

//BUKU
class Buku {
  #judul;
  #penulis;
  #stok;
  #tahun;
  #halaman;

  constructor(j, p, s, t, h) {
    this.#judul = j;
    this.#penulis = p;
    this.#stok = s;
    this.#tahun = t;
    this.#halaman = h;
  }

  getJudul() { return this.#judul; }
  getTahun() { return this.#tahun; }

  pinjam() {
    if (this.#stok > 0) {
      this.#stok--;
      return true;
    }
    return false;
  }

  kembalikan() {
    this.#stok++;
  }

  info(index) {
    return `${index}. ${this.#judul} (${this.#tahun}) - ${this.#halaman} hlm | stok: ${this.#stok}`;
  }
}

//PERPUSTAKAAN
class Perpustakaan {
  #anggota = [];
  #buku = [];
  #aktif = null;

  //ANGGOTA
  tambahAnggota(nama, nim, jurusan, angkatan) {
    let duplikat = this.#anggota.find(a =>
      a.getNama() === nama && a.getNim() === nim
    );

    if (duplikat) {
      console.log("Sudah terdaftar!");
      return;
    }

    this.#anggota.push(new Anggota(nama, nim, jurusan, angkatan));
    console.log("Berhasil daftar!");
  }

  tampilAnggota() {
    this.#anggota.forEach((a, i) => {
      console.log(a.getInfo(i + 1));
    });
  }

  login(index) {
    if (!this.#anggota[index]) {
      console.log("Anggota tidak valid!");
      return;
    }
    this.#aktif = this.#anggota[index];
    console.log(`Login sebagai ${this.#aktif.getNama()}`);
  }

  getAktif() {
    return this.#aktif;
  }

  //BUKU
  tambahBuku(j, p, s, t, h) {
    this.#buku.push(new Buku(j, p, s, t, h));
  }

  tampilBuku() {
    this.#buku.forEach((b, i) => {
      console.log(b.info(i + 1));
    });
  }

  ambilBuku(i) {
    return this.#buku[i];
  }

  cariBukuByJudul(judul) {
    return this.#buku.find(b => b.getJudul() === judul);
  }

  //OVERLOADING
  cariBuku(keyword, mode = "judul") {
    let hasil;

    if (mode === "judul") {
      hasil = this.#buku.filter(b =>
        b.getJudul().toLowerCase().includes(keyword.toLowerCase())
      );
    } else if (mode === "tahun") {
      hasil = this.#buku.filter(b =>
        b.getTahun().toString() === keyword
      );
    }

    if (!hasil || hasil.length === 0) {
      console.log("Buku tidak ditemukan!");
    } else {
      console.log("\nHasil pencarian:");
      hasil.forEach((b, i) => console.log(b.info(i + 1)));
    }
  }
}

//MAIN
const perpus = new Perpustakaan();

// data awal
perpus.tambahBuku("Laskar Pelangi", "Andrea Hirata", 3, 2005, 529);
perpus.tambahBuku("Bumi", "Tere Liye", 2, 2014, 440);

async function mainMenu() {
  while (true) {
    console.log("\nPILIHAN MENU");
    console.log("1. Daftar Anggota");
    console.log("2. Login Anggota");
    console.log("3. Tambah Buku");
    console.log("4. Pinjam Buku");
    console.log("5. Kembalikan Buku");
    console.log("6. Search Buku");
    console.log("7. Exit");

    let pilih = await input("Pilih: ");

    switch (pilih) {

      case "1":
        let n = await input("Nama: ");
        let nim = await input("NIM: ");
        let j = await input("Jurusan: ");
        let a = await input("Angkatan: ");
        perpus.tambahAnggota(n, nim, j, a);
        break;

      case "2":
        perpus.tampilAnggota();
        let idxLogin = parseInt(await input("Pilih anggota: ")) - 1;
        perpus.login(idxLogin);
        break;

      case "3":
        let jb = await input("Judul: ");
        let pb = await input("Penulis: ");
        let sb = parseInt(await input("Stok: "));
        let tb = await input("Tahun: ");
        let hb = await input("Halaman: ");
        perpus.tambahBuku(jb, pb, sb, tb, hb);
        console.log("Buku berhasil ditambahkan!");
        perpus.tampilBuku();
        break;

      case "4":
        let user = perpus.getAktif();
        if (!user) {
          console.log("Login dulu!");
          break;
        }

        perpus.tampilBuku();
        let idx = parseInt(await input("Pilih buku: ")) - 1;

        let buku = perpus.ambilBuku(idx);
        if (buku && buku.pinjam()) {
          if (user.pinjamBuku(buku.getJudul())) {
            console.log("Berhasil pinjam!");
          } else {
            buku.kembalikan(); // rollback kalau gagal
          }
        } else {
          console.log("Buku habis!");
        }

        console.log("Pinjaman:", user.lihatPinjaman());
        break;

      case "5":
        let userKembali = perpus.getAktif();

        if (!userKembali) {
          console.log("Login dulu!");
          break;
        }

        console.log("Pinjaman:", userKembali.lihatPinjaman());
        let judulKembali = await input("Masukkan judul buku: ");

        if (userKembali.kembalikanBuku(judulKembali)) {
          let buku = perpus.cariBukuByJudul(judulKembali);
          if (buku) buku.kembalikan();

          console.log("Buku berhasil dikembalikan!");
        } else {
          console.log("Buku tidak ada di pinjaman!");
        }
        break;

      case "6":
        console.log("Cari berdasarkan:");
        console.log("1. Judul");
        console.log("2. Tahun");

        let mode = await input("Pilih: ");
        let keyword = await input("Keyword: ");

        if (mode === "1") {
          perpus.cariBuku(keyword, "judul");
        } else if (mode === "2") {
          perpus.cariBuku(keyword, "tahun");
        }
        break;

      case "7":
        rl.close();
        return;

      default:
        console.log("Input salah!");
    }
  }
}

mainMenu();