HouseHunt Testing Checklist

Backend startup

MongoDB can run locally
Backend can connect to MongoDB
Backend can run on port 5000
Frontend can run on port 5173

Authentication

Renter can register
Owner can register
Admin can login from seeded account
Wrong login shows error message
Logged out users can only view properties

Owner approval

New owner starts as pending
Pending owner cannot add property
Admin can view pending owners
Admin can approve owner
Approved owner can add property

Property

Guest can view available properties
Guest can open property detail
Owner can create property
Owner can edit property
Owner can open edit property page from detail
Owner can delete property
Property price must be at least 100000
Property price must be in multiples of 100000
Property images can be uploaded
Virtual tour images can be uploaded
Images can be opened full size

Search and filter

City filter works
Property type filter works
Min price dropdown works
Max price dropdown works
Price dropdown uses multiples of 500000

Booking

Renter can create booking request
Booking has start date
Booking has end date
Owner can view booking request
Owner can see booking dates
Owner can approve booking
Owner can reject booking
Renter can upload payment proof
Owner can confirm payment
Owner can reject payment proof
Renter can see payment proof rejected
Property status changes through available reserved booked

Support tickets

User can create support ticket
User can view own tickets
Admin can view support tickets
Admin can write reply
Admin can send reply without resolving ticket
Admin can resolve ticket
Resolved ticket disappears from admin ticket list
User can reply to own support ticket

Admin

Admin can view dashboard summary
Admin can approve owner
Admin can reject owner
Admin can manage support tickets
Admin does not need booking page in frontend

Frontend

Sidebar navigation works
Login and register buttons are on top right
Logout button is on top right
Owner menu only appears for owner
Admin menu only appears for admin
Support menu only appears after login
Add Properties menu only appears for owner

Final check

Frontend build passes
Backend syntax check passes
Markdown files are plain and readable
No Docker
No TypeScript
No Redux
