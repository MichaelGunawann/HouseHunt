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
