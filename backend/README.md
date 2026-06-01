HouseHunt Backend

Backend ini berisi API awal untuk project HouseHunt.

Yang sudah ada

Day 1

Auth register dan login
JWT token
Role admin, owner, renter
Owner baru otomatis pending
Admin bisa approve atau reject owner

Day 2

Property model
Owner property CRUD
Public property list
Public property detail
Filter property sederhana

Day 3

Upload gambar property
Upload gambar virtual tour
Gambar property memakai field images
Gambar virtual tour memakai field tourImages
File gambar disimpan di backend uploads
URL gambar ikut muncul di data property

Day 4

Booking request untuk renter
Owner booking list
Owner approve booking
Owner reject booking
Payment proof upload
Owner confirm payment
Property status flow

Day 5

Support ticket
Admin support ticket list
Admin update support ticket status
Admin reply support ticket
Admin dashboard summary
Admin booking overview

Cara jalanin dari folder utama

npm run setup
npm run seed:admin
npm run dev

Kalau backend sudah jalan, API ada di

http://localhost:5000

Auth

Register

POST /api/auth/register

Contoh body register owner

name Owner One
email owner@example.com
password secret123
role owner

Login

POST /api/auth/login

Contoh body login

email owner@example.com
password secret123

Token dari login dipakai di bagian Authorization dengan tipe Bearer Token.

Admin

Route ini hanya untuk admin.

GET /api/admin/owners/pending
PATCH /api/admin/owners/id owner/approve
PATCH /api/admin/owners/id owner/reject

Property

Public route

GET /api/properties
GET /api/properties/id property

Contoh filter

GET /api/properties?city=Jakarta&minPrice=1000000&maxPrice=3000000&propertyType=house

Owner yang sudah approved

GET /api/properties/my
POST /api/properties
PUT /api/properties/id property
DELETE /api/properties/id property
POST /api/properties/id property/images
POST /api/properties/id property/virtual-tour

Contoh body create property

title Rumah dekat kampus
description Rumah sederhana dengan akses transportasi dekat
address Jl. Melati No. 10
city Jakarta
price 2500000
propertyType house
bedrooms 2
bathrooms 1
amenities wifi, parking

Upload gambar property

Method POST
Route /api/properties/id property/images
Auth pakai owner token
Body pakai form data
Field name images
Tipe field file
Bisa upload maksimal 5 gambar

Upload virtual tour

Method POST
Route /api/properties/id property/virtual-tour
Auth pakai owner token
Body pakai form data
Field name tourImages
Tipe field file
Bisa upload maksimal 10 gambar

Booking

Renter membuat booking request

POST /api/bookings

Contoh body

propertyId id property
startDate 2026-06-01
endDate 2026-06-10
message Saya ingin booking rumah ini

Renter melihat booking miliknya

GET /api/bookings/my

Owner melihat booking untuk property miliknya

GET /api/bookings/owner

Owner approve booking

PATCH /api/bookings/id booking/approve

Owner reject booking

PATCH /api/bookings/id booking/reject

Renter upload bukti pembayaran

POST /api/bookings/id booking/payment-proof
Body pakai form data
Field name paymentProof
Tipe field file
Bisa upload gambar atau PDF

Owner confirm payment

PATCH /api/bookings/id booking/confirm-payment

Status flow

Property awalnya available
Setelah owner approve booking property jadi reserved
Setelah owner confirm payment property jadi booked

Support ticket

User membuat support ticket

POST /api/support-tickets

Contoh body

subject Masalah booking
message Saya ingin bertanya tentang booking saya
category booking

User melihat ticket miliknya

GET /api/support-tickets/my

Admin melihat semua ticket

GET /api/support-tickets/admin

Admin filter ticket

GET /api/support-tickets/admin?status=open
GET /api/support-tickets/admin?category=payment

Admin update status ticket

PATCH /api/support-tickets/id ticket/status

Contoh body

status in_progress

Admin reply ticket

PATCH /api/support-tickets/id ticket/reply

Contoh body

adminReply Terima kasih, ticket sedang kami cek
status resolved

Admin dashboard

GET /api/admin/dashboard

Admin booking overview

GET /api/admin/bookings
GET /api/admin/bookings?status=pending
