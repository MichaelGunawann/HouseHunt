HouseHunt

HouseHunt adalah project capstone MERN untuk aplikasi sewa rumah.



Progress

Day 1

Setup backend Express
Koneksi MongoDB
Register dan login
JWT auth
Role admin, owner, renter
Owner baru masih pending
Admin bisa approve atau reject owner

Day 2

Model Property
Owner bisa tambah property
Owner bisa lihat property miliknya sendiri
Owner bisa edit dan hapus property miliknya
Public bisa lihat list property yang available
Filter sederhana berdasarkan city, price, dan property type

Day 3

Upload gambar property
Upload gambar virtual tour
File gambar disimpan di folder uploads
URL gambar disimpan ke database property
Gambar bisa dilihat lewat route public uploads

Day 4

Booking request untuk renter
Owner bisa lihat booking untuk property miliknya
Owner bisa approve atau reject booking
Renter bisa upload bukti pembayaran
Owner bisa confirm payment
Property status berubah dari available ke reserved lalu booked

Day 5

Support ticket untuk user
Admin bisa lihat semua support ticket
Admin bisa update status ticket
Admin bisa reply ticket
Admin dashboard summary
Admin booking overview

Day 6

Frontend React sederhana
Login dan register page
Guest hanya bisa lihat property list dan property detail
Tombol login dan register muncul sebelum user login
Sidebar berubah sesuai role user
Tab owner hanya muncul untuk owner
Tab admin hanya muncul untuk admin
Property list dan filter
Property bisa diklik untuk lihat detail
Owner create property
Owner edit dan delete property
Owner edit property di page terpisah
Upload property images dan virtual tour dari frontend
Gambar property bisa dibuka full image
Booking request page
Owner bisa lihat tanggal booking
Owner bisa reject payment proof
Payment proof upload dari frontend
Support ticket page
Admin bisa reply dan resolve ticket
User bisa reply support ticket
Admin dashboard page

Day 7

Project documentation
Testing checklist
Demo video script
Final cleanup

Cara jalanin backend

Dari folder utama jalankan perintah ini

npm run setup
npm run seed:admin
npm run dev

Admin lokal

Email admin@househunt.local
Password Admin12345

Detail route ada di backend README.

Dokumentasi tambahan ada di folder docs.

Cara jalanin frontend

Buka terminal lain lalu jalankan perintah ini

npm run frontend

Frontend jalan di localhost 5173.
