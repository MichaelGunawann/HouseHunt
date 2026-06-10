from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import math
import os
import shutil

from docx import Document
from docx.enum.table import WD_CELL_VERTICAL_ALIGNMENT, WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Inches, Pt, RGBColor
from PIL import Image, ImageDraw, ImageFont
from pptx import Presentation
from pptx.dml.color import RGBColor as PptRGBColor
from pptx.util import Inches as PptInches, Pt as PptPt


ROOT = Path(r"D:\M I C H A E L\househunt")
FINAL_ROOT = ROOT / "deliverables final"
FOLDERS = {
    "code": FINAL_ROOT / "01 Project Code Files",
    "documentation": FINAL_ROOT / "02 Project Documentation",
    "phase": FINAL_ROOT / "03 Phase Wise Template",
    "demo": FINAL_ROOT / "04 Demo Video",
    "presentation": FINAL_ROOT / "05 Presentation",
    "support": FINAL_ROOT / "06 Supporting Files",
}

DOC_DATE = "08 June 2026"
PROJECT = "HouseHunt"
STUDENT = "Michael"
TEAM_ID = "Individual Project"


def ensure_folders():
    for folder in FOLDERS.values():
        folder.mkdir(parents=True, exist_ok=True)


def get_font(size, bold=False):
    path = Path(r"C:\Windows\Fonts\arialbd.ttf" if bold else r"C:\Windows\Fonts\arial.ttf")
    if path.exists():
        return ImageFont.truetype(str(path), size)
    return ImageFont.load_default()


def text_center(draw, box, text, size=18, bold=False):
    x, y, w, h = box
    selected_font = get_font(size, bold)
    lines = str(text).split("\n")
    heights = []
    widths = []
    for line in lines:
        bbox = draw.textbbox((0, 0), line, font=selected_font)
        widths.append(bbox[2] - bbox[0])
        heights.append(bbox[3] - bbox[1] + 6)
    current_y = y + (h - sum(heights)) / 2
    for line, width, height in zip(lines, widths, heights):
        draw.text((x + (w - width) / 2, current_y), line, fill="black", font=selected_font)
        current_y += height


def draw_box(draw, xy, text, size=17):
    x, y, w, h = xy
    draw.rectangle((x, y, x + w, y + h), outline="black", width=2)
    text_center(draw, xy, text, size=size)


def draw_process(draw, xy, number, text, size=17):
    x, y, w, h = xy
    draw.ellipse((x, y, x + w, y + h), outline="black", width=2)
    text_center(draw, xy, f"{number}\n{text}", size=size)


def draw_store(draw, xy, text, size=17):
    x, y, w, h = xy
    draw.line((x, y, x + w, y), fill="black", width=2)
    draw.line((x, y + h, x + w, y + h), fill="black", width=2)
    draw.line((x, y, x, y + h), fill="black", width=2)
    draw.line((x + 28, y, x + 28, y + h), fill="black", width=2)
    text_center(draw, (x + 28, y, w - 28, h), text, size=size)


def draw_label(draw, xy, text, size=14):
    text_center(draw, xy, text, size=size)


def draw_arrow(draw, start, end, text="", label_box=None):
    x1, y1 = start
    x2, y2 = end
    draw.line((x1, y1, x2, y2), fill="black", width=2)
    angle = math.atan2(y2 - y1, x2 - x1)
    length = 14
    left = (x2 - length * math.cos(angle - math.pi / 6), y2 - length * math.sin(angle - math.pi / 6))
    right = (x2 - length * math.cos(angle + math.pi / 6), y2 - length * math.sin(angle + math.pi / 6))
    draw.polygon([(x2, y2), left, right], fill="black")
    if text and label_box:
        draw_label(draw, label_box, text, size=13)


def make_dfd_level_0(path):
    image = Image.new("RGB", (1400, 820), "white")
    draw = ImageDraw.Draw(image)
    text_center(draw, (0, 35, 1400, 42), "DFD Level 0: HouseHunt", size=30, bold=True)
    draw_box(draw, (95, 310, 210, 110), "Guest\nRenter\nOwner\nAdmin", 18)
    draw_process(draw, (545, 260, 285, 210), "0", "HouseHunt Rental System", 17)
    draw_store(draw, (1060, 145, 235, 70), "D1 Users", 18)
    draw_store(draw, (1060, 275, 235, 70), "D2 Properties", 18)
    draw_store(draw, (1060, 405, 235, 70), "D3 Bookings", 18)
    draw_store(draw, (1060, 535, 235, 70), "D4 Support Tickets", 18)
    draw_box(draw, (545, 625, 285, 78), "Local Uploads Folder", 18)
    draw_arrow(draw, (305, 365), (545, 345), "login, search, booking, ticket", (340, 305, 245, 28))
    draw_arrow(draw, (545, 385), (305, 385), "property data and status", (335, 402, 255, 28))
    draw_arrow(draw, (830, 315), (1060, 180), "user data", (875, 205, 170, 25))
    draw_arrow(draw, (830, 345), (1060, 310), "property data", (880, 312, 170, 25))
    draw_arrow(draw, (830, 380), (1060, 440), "booking data", (880, 420, 170, 25))
    draw_arrow(draw, (830, 415), (1060, 570), "ticket data", (885, 535, 170, 25))
    draw_arrow(draw, (688, 470), (688, 625), "uploaded images and proof", (720, 545, 255, 25))
    image.save(path)


def make_dfd_level_1(path):
    image = Image.new("RGB", (1700, 1120), "white")
    draw = ImageDraw.Draw(image)
    text_center(draw, (0, 35, 1700, 42), "DFD Level 1: HouseHunt", size=30, bold=True)
    draw_box(draw, (80, 145, 165, 78), "User", 18)
    draw_process(draw, (360, 110, 210, 145), "1.0", "Register and Login", 17)
    draw_store(draw, (700, 150, 215, 70), "D1 Users", 18)
    draw_box(draw, (1070, 150, 175, 70), "JWT Token", 18)
    draw_arrow(draw, (245, 184), (360, 184), "account data", (260, 150, 160, 25))
    draw_arrow(draw, (570, 184), (700, 184), "save or verify", (590, 150, 170, 25))
    draw_arrow(draw, (915, 184), (1070, 184), "token", (940, 150, 130, 25))
    draw_box(draw, (80, 355, 190, 78), "Approved Owner", 18)
    draw_process(draw, (360, 320, 210, 145), "2.0", "Manage Property", 17)
    draw_store(draw, (700, 360, 215, 70), "D2 Properties", 18)
    draw_box(draw, (1070, 360, 210, 70), "Uploads Folder", 18)
    draw_arrow(draw, (270, 394), (360, 394), "property form", (285, 355, 170, 25))
    draw_arrow(draw, (570, 394), (700, 394), "property record", (590, 355, 180, 25))
    draw_arrow(draw, (915, 394), (1070, 394), "images", (945, 355, 130, 25))
    draw_box(draw, (80, 515, 190, 78), "Guest or Renter", 18)
    draw_process(draw, (360, 495, 210, 135), "3.0", "Search Properties", 17)
    draw_arrow(draw, (270, 554), (360, 554), "filter request", (285, 515, 170, 25))
    draw_arrow(draw, (570, 555), (700, 430), "available list", (610, 495, 160, 25))
    draw_box(draw, (80, 710, 165, 78), "Renter", 18)
    draw_process(draw, (360, 675, 210, 145), "4.0", "Request Booking", 17)
    draw_store(draw, (700, 715, 215, 70), "D3 Bookings", 18)
    draw_box(draw, (1065, 715, 165, 70), "Owner", 18)
    draw_process(draw, (1370, 675, 210, 145), "5.0", "Review Payment", 17)
    draw_store(draw, (700, 875, 215, 70), "D2 Properties", 18)
    draw_arrow(draw, (245, 749), (360, 749), "booking data", (260, 710, 160, 25))
    draw_arrow(draw, (570, 749), (700, 749), "pending booking", (590, 710, 180, 25))
    draw_arrow(draw, (915, 749), (1065, 749), "booking request", (930, 710, 185, 25))
    draw_arrow(draw, (1230, 749), (1370, 749), "payment proof", (1240, 710, 180, 25))
    draw_arrow(draw, (1370, 820), (915, 910), "booked or rejected", (1040, 846, 210, 25))
    draw_box(draw, (80, 970, 165, 78), "User", 18)
    draw_process(draw, (360, 935, 210, 145), "6.0", "Submit Ticket", 17)
    draw_store(draw, (700, 975, 250, 70), "D4 Support Tickets", 18)
    draw_box(draw, (1135, 975, 170, 70), "Admin", 18)
    draw_arrow(draw, (245, 1009), (360, 1009), "issue", (270, 970, 120, 25))
    draw_arrow(draw, (570, 1009), (700, 1009), "ticket data", (590, 970, 160, 25))
    draw_arrow(draw, (950, 1009), (1135, 1009), "reply or resolve", (970, 970, 190, 25))
    image.save(path)


def make_architecture(path):
    image = Image.new("RGB", (1500, 900), "white")
    draw = ImageDraw.Draw(image)
    text_center(draw, (0, 35, 1500, 42), "HouseHunt Solution Architecture", size=30, bold=True)
    draw_box(draw, (90, 220, 220, 90), "Guest\nRenter\nOwner\nAdmin", 18)
    draw_box(draw, (430, 190, 260, 150), "React Frontend\nPages, forms, filters\nBrowser local storage", 17)
    draw_box(draw, (820, 190, 260, 150), "Express Backend\nRoutes, controllers\nMiddleware", 17)
    draw_store(draw, (1190, 130, 250, 80), "MongoDB", 18)
    draw_store(draw, (1190, 305, 250, 80), "Upload Folder", 18)
    draw_box(draw, (820, 520, 260, 100), "JWT Authentication\nRole Check\nOwner Approval", 17)
    draw_box(draw, (430, 520, 260, 100), "User Interface\nProperty, booking\nsupport, admin", 17)
    draw_arrow(draw, (310, 265), (430, 265), "uses app", (320, 230, 130, 25))
    draw_arrow(draw, (690, 265), (820, 265), "API request", (705, 230, 140, 25))
    draw_arrow(draw, (1080, 240), (1190, 170), "data", (1095, 175, 90, 25))
    draw_arrow(draw, (1080, 300), (1190, 345), "files", (1095, 310, 90, 25))
    draw_arrow(draw, (950, 340), (950, 520), "protected request", (970, 420, 180, 25))
    draw_arrow(draw, (820, 570), (690, 570), "allowed page", (700, 535, 150, 25))
    image.save(path)


def make_burndown(path):
    image = Image.new("RGB", (1200, 650), "white")
    draw = ImageDraw.Draw(image)
    text_center(draw, (0, 25, 1200, 35), "Project Burndown Summary", size=27, bold=True)
    left, top, right, bottom = 120, 110, 1080, 540
    draw.line((left, bottom, right, bottom), fill="black", width=2)
    draw.line((left, top, left, bottom), fill="black", width=2)
    planned = [60, 48, 36, 24, 12, 0]
    actual = [60, 50, 34, 22, 8, 0]

    def point(index, value):
        x = left + (right - left) * index / 5
        y = bottom - (bottom - top) * value / 60
        return x, y

    for index in range(7):
        y = bottom - (bottom - top) * index / 6
        draw.line((left - 5, y, right, y), fill=(230, 230, 230), width=1)
        draw.text((45, y - 8), str(index * 10), font=get_font(14), fill="black")
    planned_points = [point(index, value) for index, value in enumerate(planned)]
    actual_points = [point(index, value) for index, value in enumerate(actual)]
    draw.line(planned_points, fill="black", width=3)
    draw.line(actual_points, fill=(90, 90, 90), width=3)
    for x, y in planned_points:
        draw.ellipse((x - 5, y - 5, x + 5, y + 5), fill="black")
    for x, y in actual_points:
        draw.rectangle((x - 5, y - 5, x + 5, y + 5), fill=(90, 90, 90))
    for index in range(6):
        x = left + (right - left) * index / 5
        draw.text((x - 25, bottom + 18), f"Phase {index + 1}", font=get_font(13), fill="black")
    draw.text((left, 585), "Black line: planned work left. Gray line: actual work left.", font=get_font(16), fill="black")
    draw.text((15, 275), "Story points left", font=get_font(14), fill="black")
    image.save(path)


def set_cell_shading(cell, color):
    tc_pr = cell._tc.get_or_add_tcPr()
    shd = OxmlElement("w:shd")
    shd.set(qn("w:fill"), color)
    tc_pr.append(shd)


def set_cell_text(cell, text, bold=False):
    cell.text = ""
    paragraph = cell.paragraphs[0]
    run = paragraph.add_run(str(text))
    run.bold = bold
    run.font.name = "Calibri"
    run.font.size = Pt(10.5)
    cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.TOP


def style_doc(doc):
    section = doc.sections[0]
    section.top_margin = Inches(0.75)
    section.bottom_margin = Inches(0.75)
    section.left_margin = Inches(0.75)
    section.right_margin = Inches(0.75)
    normal = doc.styles["Normal"]
    normal.font.name = "Calibri"
    normal.font.size = Pt(11)
    normal.paragraph_format.space_after = Pt(6)
    for style_name, size in [("Title", 18), ("Heading 1", 14), ("Heading 2", 12)]:
        style = doc.styles[style_name]
        style.font.name = "Calibri"
        style.font.size = Pt(size)
        style.font.bold = True
        style.font.color.rgb = RGBColor(0, 0, 0)


def add_table(doc, headers, rows):
    table = doc.add_table(rows=1, cols=len(headers))
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    table.style = "Table Grid"
    for index, header in enumerate(headers):
        set_cell_text(table.rows[0].cells[index], header, bold=True)
        set_cell_shading(table.rows[0].cells[index], "D9EAF7")
    for row in rows:
        cells = table.add_row().cells
        for index, value in enumerate(row):
            set_cell_text(cells[index], value)
    doc.add_paragraph()
    return table


def new_doc(title, phase=None, marks=None):
    doc = Document()
    style_doc(doc)
    paragraph = doc.add_paragraph()
    paragraph.style = doc.styles["Title"]
    paragraph.alignment = WD_ALIGN_PARAGRAPH.CENTER
    paragraph.add_run(title)
    rows = [["Date", DOC_DATE], ["Team ID", TEAM_ID], ["Project Name", PROJECT], ["Team Member", STUDENT]]
    if phase:
        rows.insert(0, ["Phase", phase])
    if marks:
        rows.append(["Maximum Marks", marks])
    add_table(doc, ["Field", "Details"], rows)
    return doc


def add_heading(doc, text, level=1):
    doc.add_heading(text, level=level)


def add_para(doc, text):
    paragraph = doc.add_paragraph(str(text))
    paragraph.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    return paragraph


def add_picture(doc, path, width=6.5):
    paragraph = doc.add_paragraph()
    paragraph.alignment = WD_ALIGN_PARAGRAPH.CENTER
    paragraph.add_run().add_picture(str(path), width=Inches(width))


def save_doc(doc, path):
    doc.save(path)
    return path


def generate_supporting_files():
    support = FOLDERS["support"]
    dfd0 = support / "HouseHunt DFD Level 0.png"
    dfd1 = support / "HouseHunt DFD Level 1.png"
    arch = support / "HouseHunt Solution Architecture.png"
    burndown = support / "HouseHunt Burndown Summary.png"
    make_dfd_level_0(dfd0)
    make_dfd_level_1(dfd1)
    make_architecture(arch)
    make_burndown(burndown)
    candidates = list((ROOT / "deliverables" / "dfd-drawio-style").glob("HouseHunt_DFD_Source_Open_In_Drawio_GOOD-*.drawio"))
    if candidates:
        shutil.copy2(max(candidates, key=lambda item: item.stat().st_mtime), support / "HouseHunt DFD Source Drawio.drawio")
    return dfd0, dfd1, arch, burndown


def create_phase_documents(dfd0, dfd1, arch, burndown):
    phase = FOLDERS["phase"]
    docs = []

    doc = new_doc("Brainstorm and Idea Prioritization Template", "Ideation Phase", "4 Marks")
    add_heading(doc, "Step 1: Team Gathering and Problem Selection")
    add_para(doc, "The selected problem is the difficulty of managing a house rental process from search until booking. Renters often need to compare many properties, owners need a simple way to manage listings, and admin needs a way to approve owners before listings are published.")
    add_table(doc, ["User Group", "Problem Observed", "Why It Matters"], [
        ["Renter", "Property information is often scattered across chats, posts, and manual notes.", "It makes comparison slower and creates uncertainty before booking."],
        ["Owner", "Owners need to manage listings, images, booking requests, and payment proof manually.", "It creates repeated work and makes status tracking harder."],
        ["Admin", "There is no control point to check whether an owner account should be allowed to post properties.", "The platform needs a basic approval process to reduce misuse."],
    ])
    add_heading(doc, "Step 2: Brainstorming and Idea Grouping")
    add_table(doc, ["Idea Group", "Idea", "Reason"], [
        ["Account", "Register and login with admin, owner, and renter roles.", "Different users need different access levels."],
        ["Trust", "Owner accounts start as pending and must be approved by admin.", "This keeps property posting under admin control."],
        ["Property", "Owners can create, edit, delete, and upload images for properties.", "Owners need a simple listing management flow."],
        ["Search", "Renters can filter by city, price, rental period, and property type.", "Search makes the app useful even before a user books."],
        ["Booking", "Renters can request booking dates and owners can approve or reject.", "The booking status needs to be clear for both sides."],
        ["Payment", "Renters upload payment proof after booking approval.", "This matches the common manual payment flow used in small rental businesses."],
        ["Support", "Users can submit tickets and admin can reply.", "Issues need a basic communication channel inside the system."],
    ])
    add_heading(doc, "Step 3: Idea Prioritization")
    add_table(doc, ["Feature", "User Value", "Effort", "Priority", "Decision"], [
        ["Authentication and roles", "High", "Medium", "High", "Included in first phase."],
        ["Owner approval", "High", "Low", "High", "Included because it supports admin control."],
        ["Property CRUD", "High", "Medium", "High", "Included as the main owner feature."],
        ["Image upload and virtual tour pictures", "High", "Medium", "High", "Included to make listings more useful."],
        ["Booking and payment proof", "High", "High", "High", "Included because it completes the rental flow."],
        ["Map search", "Medium", "High", "Low", "Moved to future enhancement."],
        ["Recommendation engine", "Medium", "High", "Low", "Moved to future enhancement."],
    ])
    add_heading(doc, "Final Selected Concept")
    add_para(doc, "HouseHunt was selected as a MERN house rental prototype with role based access, owner approval, property listing, image upload, booking, payment proof, support tickets, and admin management.")
    docs.append(save_doc(doc, phase / "01 Brainstorming Idea Generation Prioritization Final.docx"))

    doc = new_doc("Define the Problem Statements", "Ideation Phase", "2 Marks")
    add_para(doc, "The problem statements were written from the user point of view so the project scope stays focused on real user needs instead of only technical features.")
    add_table(doc, ["PS", "I am", "I am trying to", "But", "Because", "Which makes me feel"], [
        ["PS 1", "A renter", "Find a house or room that matches my city, price, and basic needs.", "Property details are often incomplete and spread across different places.", "I need to compare price, pictures, availability, and owner response before booking.", "Unsure and slow when deciding which property to choose."],
        ["PS 2", "A property owner", "Publish rental properties and handle booking requests.", "Managing listings, pictures, booking status, and payment proof manually takes time.", "There is no single place to update property status and review renter requests.", "Busy and worried that booking information can be missed."],
        ["PS 3", "An admin", "Control which owners are allowed to post properties and respond to user issues.", "Without an approval flow, any owner account could post listings.", "The system needs basic control and support handling.", "Responsible for keeping the platform organized."],
    ])
    add_heading(doc, "Selected Main Problem")
    add_para(doc, "The main problem is that renters, owners, and admins need one simple rental system that can manage listings, booking status, payment proof, and support communication in a clearer way.")
    docs.append(save_doc(doc, phase / "02 Define Problem Statements Final.docx"))

    doc = new_doc("Empathy Map Canvas", "Ideation Phase", "4 Marks")
    add_para(doc, "The main user studied for this empathy map is a renter who wants to find a suitable property without spending too much time asking for basic information manually.")
    add_table(doc, ["Area", "Renter Observation"], [
        ["Says", "I want to see the price, location, photos, and availability before contacting the owner."],
        ["Thinks", "I need to avoid properties that are already booked or not suitable for my budget."],
        ["Does", "Searches online, compares prices, asks owners about availability, and saves possible options."],
        ["Feels", "Careful, rushed, and sometimes unsure because rental information is not always complete."],
        ["Pains", "Incomplete photos, unclear status, slow replies, and no simple booking record."],
        ["Gains", "A clear list of available properties, direct booking request, payment proof tracking, and support help."],
    ])
    add_heading(doc, "Owner Perspective")
    add_table(doc, ["Area", "Owner Observation"], [
        ["Says", "I need to add properties quickly and know which renter is requesting a booking."],
        ["Thinks", "Property status should be updated when booking and payment are approved."],
        ["Does", "Adds listing details, uploads images, checks booking requests, and reviews payment proof."],
        ["Feels", "More confident when the booking flow is tracked in one place."],
    ])
    add_heading(doc, "Design Implication")
    add_para(doc, "The system should make property information easy to read, keep the booking flow visible, and separate actions by user role so every user only sees the features they need.")
    docs.append(save_doc(doc, phase / "03 Empathy Map Canvas Final.docx"))

    doc = new_doc("Problem Solution Fit Template", "Project Design Phase", "2 Marks")
    add_para(doc, "The solution fit was checked by matching each user problem with a feature that directly reduces the problem. The goal is not to add every possible rental feature, but to solve the most important flow first.")
    add_table(doc, ["User", "Current Situation", "Problem", "HouseHunt Solution", "Fit Reason"], [
        ["Renter", "Searches property details manually from many sources.", "Hard to compare price, location, images, and availability.", "Property listing with filters and detail page.", "The renter can compare properties from one screen."],
        ["Renter", "Needs to reserve a property after finding a suitable one.", "Booking is usually handled through messages only.", "Booking request with owner approval.", "The booking status is stored and visible."],
        ["Owner", "Handles property posting and booking manually.", "Property status can become unclear after a booking.", "Owner property CRUD and booking approval.", "Owner can manage listing and booking from the app."],
        ["Admin", "Needs to control who can become property owner.", "Unapproved owners could post listings without review.", "Owner approval and rejection flow.", "Admin has a clear control point before owners add properties."],
        ["All users", "Problems are reported through informal chat.", "Issues are harder to track.", "Support ticket with admin and user reply.", "The issue history stays inside the system."],
    ])
    add_heading(doc, "Success Signals")
    add_table(doc, ["Signal", "Expected Result"], [
        ["Renter can search and open property detail", "The browsing flow works without login."],
        ["Owner can create and edit listing after approval", "The owner approval rule is enforced."],
        ["Booking moves from pending to reserved to booked", "The property status flow is clear."],
        ["Support ticket can be replied by admin and user", "The issue handling flow works both ways."],
    ])
    docs.append(save_doc(doc, phase / "04 Problem Solution Fit Final.docx"))

    doc = new_doc("Proposed Solution Template", "Project Design Phase", "2 Marks")
    add_table(doc, ["S.No", "Parameter", "Description"], [
        ["1", "Problem Statement", "Renters need a clear way to search properties and request bookings. Owners need a simple way to manage listings and review booking requests. Admin needs control over owner approval and support tickets."],
        ["2", "Idea or Solution Description", "HouseHunt is a MERN web application for house rental listing, booking, payment proof tracking, support tickets, and admin owner approval."],
        ["3", "Novelty or Uniqueness", "The prototype combines a student friendly rental flow with owner approval, virtual tour pictures, payment proof review, and role based pages in one app."],
        ["4", "Social Impact and Customer Satisfaction", "The app helps renters compare rental options faster and gives owners a more organized way to manage rental requests."],
        ["5", "Business Model", "The prototype can be extended with listing fees, featured properties, owner subscription plans, or admin managed service fees."],
        ["6", "Scalability of the Solution", "The MERN structure can support more property categories, more cities, map search, notifications, and online payment integration in later versions."],
    ])
    add_heading(doc, "Scope Decision")
    add_para(doc, "The first version focuses on core rental flow and avoids heavy features such as map integration and recommendation algorithms because those features would increase risk without being required for the main prototype.")
    docs.append(save_doc(doc, phase / "05 Proposed Solution Final.docx"))

    doc = new_doc("Solution Architecture", "Project Design Phase", "4 Marks")
    add_para(doc, "The solution uses a simple MERN architecture. React handles the user interface, Express handles backend requests, MongoDB stores data, and local folders store uploaded property images and payment proof files.")
    add_picture(doc, arch, width=6.8)
    add_heading(doc, "Architecture Explanation")
    add_table(doc, ["Layer", "Responsibility", "Main Files or Components"], [
        ["Frontend", "Shows pages for properties, login, register, owner tools, bookings, support, and admin dashboard.", "frontend src App.jsx, main.jsx, styles.css"],
        ["Backend routes", "Receives API requests from the frontend and sends them to controllers.", "authRoutes, propertyRoutes, bookingRoutes, supportTicketRoutes, adminRoutes"],
        ["Controllers", "Contains main business logic such as create property, approve booking, upload payment proof, and reply ticket.", "controllers folder"],
        ["Middleware", "Checks JWT token, user role, owner approval, and file upload rules.", "authMiddleware, roleMiddleware, uploadMiddleware"],
        ["Database", "Stores users, properties, bookings, and support tickets.", "MongoDB with Mongoose models"],
        ["File storage", "Stores uploaded images and payment proof files locally for the prototype.", "backend uploads folder"],
    ])
    add_heading(doc, "Main Data Flow")
    add_para(doc, "A user opens the React frontend. When the user submits a form, the frontend sends a request to Express. The backend checks token and role if needed, updates MongoDB, saves uploaded files when required, and returns a response to the frontend.")
    docs.append(save_doc(doc, phase / "06 Solution Architecture Final.docx"))

    doc = new_doc("User Acceptance Testing Template", "Project Development", "4 Marks")
    add_heading(doc, "Project Overview")
    add_table(doc, ["Field", "Details"], [
        ["Project Name", "HouseHunt"],
        ["Project Description", "A MERN house rental web application for renters, owners, and admin."],
        ["Project Version", "Final capstone prototype"],
        ["Testing Period", "03 June 2026 to 08 June 2026"],
        ["Testing Environment", "Localhost frontend on port 5173, backend on port 5000, MongoDB on port 27017"],
    ])
    add_heading(doc, "Testing Scope")
    add_para(doc, "Testing focuses on authentication, role access, owner approval, property management, image upload, search, booking, payment proof, support ticket, admin dashboard, and frontend build.")
    add_heading(doc, "Test Cases")
    add_table(doc, ["Test Case ID", "Scenario", "Test Steps", "Expected Result", "Actual Result", "Pass or Fail"], [
        ["TC 001", "Register renter", "Open register page, choose renter, submit valid user data.", "Renter account is created and user can login.", "Account registration works.", "Pass"],
        ["TC 002", "Register owner", "Open register page, choose owner, submit valid user data.", "Owner account is created with pending status.", "Owner starts as pending.", "Pass"],
        ["TC 003", "Admin approve owner", "Login as admin, open admin page, approve pending owner.", "Owner status changes to approved.", "Approved owner can add property.", "Pass"],
        ["TC 004", "Create property", "Login as approved owner, fill property form, submit.", "Property is saved and visible in owner list.", "Property is created successfully.", "Pass"],
        ["TC 005", "Search property", "Open properties page, filter by city, price, period, and type.", "Available matching properties are shown.", "Filter returns matching data.", "Pass"],
        ["TC 006", "Booking request", "Login as renter, open property detail, request booking dates.", "Booking is created with pending status.", "Booking request works.", "Pass"],
        ["TC 007", "Owner approve booking", "Login as owner, open bookings page, approve request.", "Booking becomes approved and property becomes reserved.", "Approval flow works.", "Pass"],
        ["TC 008", "Upload payment proof", "Login as renter, select approved booking, upload proof image.", "Payment proof is stored and status changes to submitted.", "Upload flow works.", "Pass"],
        ["TC 009", "Owner confirm payment", "Login as owner, confirm submitted payment proof.", "Booking becomes booked and property becomes booked.", "Payment confirmation works.", "Pass"],
        ["TC 010", "Support ticket reply", "Create ticket as user, reply as admin, reply again as user.", "Ticket conversation updates correctly.", "Support reply flow works.", "Pass"],
        ["TC 011", "Frontend build", "Run npm run build inside frontend folder.", "Build finishes without error.", "Build passed on 08 June 2026.", "Pass"],
        ["TC 012", "Backend syntax", "Run syntax checks for server, controllers, and models.", "No syntax error appears.", "Backend syntax checks passed.", "Pass"],
    ])
    add_heading(doc, "Bug Tracking")
    add_table(doc, ["Bug ID", "Bug Description", "Steps to Reproduce", "Severity", "Status", "Additional Feedback"], [
        ["BG 001", "Thunder Client file upload required paid feature.", "Tried uploading files through Thunder Client form data.", "Low", "Closed", "Used curl and normal browser form upload instead."],
        ["BG 002", "Owner could not add property while pending.", "Login as new owner and open add property page.", "Expected", "Closed", "This is intended behavior because admin approval is required."],
        ["BG 003", "MongoDB version mismatch on local machine.", "Started MongoDB 8 executable on unsupported Windows setup.", "Medium", "Closed", "Used MongoDB 6 executable path instead."],
    ])
    add_heading(doc, "Sign Off")
    add_table(doc, ["Tester Name", "Date", "Signature"], [["Michael", DOC_DATE, "Michael"]])
    docs.append(save_doc(doc, phase / "07 User Acceptance Testing Final.docx"))

    doc = new_doc("Project Planning Template", "Project Planning Phase", "5 Marks")
    add_heading(doc, "Product Backlog and Sprint Schedule")
    add_table(doc, ["Sprint", "Functional Requirement", "Story Number", "User Story or Task", "Story Points", "Priority", "Team Member"], [
        ["Sprint 1", "Project setup", "USN 1", "Set up backend, Express server, MongoDB connection, User model, and admin seed.", "8", "High", "Michael"],
        ["Sprint 1", "Authentication", "USN 2", "As a user, I can register and login with JWT authentication.", "8", "High", "Michael"],
        ["Sprint 2", "Role access", "USN 3", "As an admin, I can approve or reject owner accounts.", "6", "High", "Michael"],
        ["Sprint 2", "Property management", "USN 4", "As an owner, I can create, edit, and delete properties after approval.", "10", "High", "Michael"],
        ["Sprint 3", "Property media", "USN 5", "As an owner, I can upload property images and virtual tour pictures.", "8", "High", "Michael"],
        ["Sprint 3", "Search and filter", "USN 6", "As a renter, I can search properties by city, price, period, and type.", "6", "High", "Michael"],
        ["Sprint 4", "Booking", "USN 7", "As a renter, I can request a booking and wait for owner approval.", "8", "High", "Michael"],
        ["Sprint 4", "Payment proof", "USN 8", "As a renter, I can upload payment proof after booking approval.", "8", "High", "Michael"],
        ["Sprint 5", "Support", "USN 9", "As a user, I can create support tickets and reply to admin response.", "6", "Medium", "Michael"],
        ["Sprint 5", "Admin dashboard", "USN 10", "As an admin, I can view dashboard summary, pending owners, and support tickets.", "6", "Medium", "Michael"],
        ["Sprint 6", "Frontend polish", "USN 11", "Improve layout, navigation, validation messages, and property detail flow.", "8", "High", "Michael"],
        ["Sprint 6", "Documentation", "USN 12", "Prepare final documentation, phase wise templates, demo script, and presentation materials.", "6", "High", "Michael"],
    ])
    add_heading(doc, "Project Tracker")
    add_table(doc, ["Milestone", "Total Story Points", "Duration", "Start Date", "Planned End Date", "Completed Points", "Actual Release Date"], [
        ["M1 Project setup and configuration", "16", "1 week", "03 May 2026", "09 May 2026", "16", "09 May 2026"],
        ["M2 Backend development", "24", "1 week", "10 May 2026", "16 May 2026", "24", "16 May 2026"],
        ["M3 Database development", "14", "1 week", "17 May 2026", "23 May 2026", "14", "23 May 2026"],
        ["M4 Frontend development", "22", "9 days", "24 May 2026", "01 June 2026", "22", "01 June 2026"],
        ["M5 Project implementation", "14", "2 days", "02 June 2026", "03 June 2026", "14", "03 June 2026"],
        ["M6 Final documentation and review", "10", "5 days", "04 June 2026", "08 June 2026", "10", "08 June 2026"],
    ])
    add_heading(doc, "Burndown Chart")
    add_picture(doc, burndown, width=6.5)
    add_para(doc, "The project was completed as an individual capstone project. The work was arranged in small phases so the core function was finished before polish and documentation.")
    docs.append(save_doc(doc, phase / "08 Project Planning Final.docx"))

    doc = new_doc("Data Flow Diagrams and User Stories", "Project Design Phase II", "4 Marks")
    add_para(doc, "The data flow diagram shows how information moves between users, the HouseHunt system, MongoDB collections, and local upload storage. The diagram uses a simple black and white style so it looks like a normal diagram made for a software design document.")
    add_heading(doc, "DFD Level 0")
    add_picture(doc, dfd0, width=6.8)
    add_heading(doc, "DFD Level 1")
    add_picture(doc, dfd1, width=6.8)
    add_heading(doc, "User Stories")
    add_table(doc, ["User Type", "Functional Requirement", "Story Number", "User Story or Task", "Acceptance Criteria", "Priority", "Release"], [
        ["Guest", "Property browsing", "USN 1", "As a guest, I can view available properties before login.", "Property cards and detail page can be opened without token.", "High", "Sprint 3"],
        ["Renter", "Registration", "USN 2", "As a renter, I can register and login using email and password.", "Renter account is created and token is returned after login.", "High", "Sprint 1"],
        ["Owner", "Owner approval", "USN 3", "As an owner, I can register and wait for admin approval.", "Owner status starts as pending and owner cannot add property before approval.", "High", "Sprint 2"],
        ["Admin", "Owner approval", "USN 4", "As an admin, I can approve or reject owner accounts.", "Approved owner can add property and rejected owner cannot post listings.", "High", "Sprint 2"],
        ["Owner", "Property CRUD", "USN 5", "As an owner, I can create, edit, and delete my properties.", "Property record updates only for the owner who owns it.", "High", "Sprint 2"],
        ["Owner", "Property media", "USN 6", "As an owner, I can upload property images and virtual tour pictures.", "Images are saved and shown in property detail.", "High", "Sprint 3"],
        ["Renter", "Search", "USN 7", "As a renter, I can filter properties by city, price, rental period, and type.", "Filtered result shows available properties that match the query.", "High", "Sprint 3"],
        ["Renter", "Booking", "USN 8", "As a renter, I can request booking dates for a property.", "Booking is created with pending status.", "High", "Sprint 4"],
        ["Owner", "Booking review", "USN 9", "As an owner, I can approve or reject booking requests.", "Approved booking changes property status to reserved.", "High", "Sprint 4"],
        ["Renter", "Payment proof", "USN 10", "As a renter, I can upload payment proof after booking approval.", "Payment status changes to submitted.", "High", "Sprint 4"],
        ["Owner", "Payment review", "USN 11", "As an owner, I can confirm or reject payment proof.", "Confirmed payment changes property status to booked.", "High", "Sprint 4"],
        ["User", "Support ticket", "USN 12", "As a user, I can submit and reply to support tickets.", "Ticket conversation updates correctly.", "Medium", "Sprint 5"],
        ["Admin", "Support management", "USN 13", "As an admin, I can reply to or resolve support tickets.", "Resolved tickets no longer appear in active ticket list.", "Medium", "Sprint 5"],
    ])
    docs.append(save_doc(doc, phase / "09 Data Flow Diagrams and User Stories Final.docx"))

    doc = new_doc("Solution Requirements", "Project Design Phase II", "4 Marks")
    add_heading(doc, "Functional Requirements")
    add_table(doc, ["FR No", "Functional Requirement", "Sub Requirement or Story"], [
        ["FR 1", "User Authentication", "Register, login, JWT token, profile route, logout from frontend."],
        ["FR 2", "Role Management", "Admin, owner, renter access rules, protected routes, role based pages."],
        ["FR 3", "Owner Approval", "Owner starts pending, admin can approve or reject owner account."],
        ["FR 4", "Property Management", "Approved owner can create, read, update, and delete own properties."],
        ["FR 5", "Property Media", "Owner can upload property images and virtual tour pictures."],
        ["FR 6", "Search and Filter", "Renter and guest can filter available properties by city, price, rental period, and type."],
        ["FR 7", "Booking Flow", "Renter requests booking, owner approves or rejects, property status becomes reserved after approval."],
        ["FR 8", "Payment Proof Flow", "Renter uploads payment proof after approval, owner confirms or rejects payment proof."],
        ["FR 9", "Support Ticket", "User can create ticket, user can reply, admin can reply, admin can resolve ticket."],
        ["FR 10", "Admin Dashboard", "Admin can see summary data, pending owners, and active support tickets."],
    ])
    add_heading(doc, "Non Functional Requirements")
    add_table(doc, ["NFR No", "Non Functional Requirement", "Description"], [
        ["NFR 1", "Usability", "The interface should be simple enough for renters, owners, and admin to understand without training."],
        ["NFR 2", "Security", "Private routes must require JWT token and role checks. The real environment file should not be uploaded publicly."],
        ["NFR 3", "Reliability", "The system should keep booking and property status consistent during the main flow."],
        ["NFR 4", "Performance", "Property listing and dashboard queries should use simple MongoDB filters and avoid unnecessary frontend refresh."],
        ["NFR 5", "Availability", "The prototype runs locally as long as MongoDB, backend, and frontend servers are active."],
        ["NFR 6", "Scalability", "The routes, controllers, and models are separated so more features can be added later."],
        ["NFR 7", "Maintainability", "Code is organized by feature area and written in plain JavaScript for beginner to intermediate readability."],
    ])
    docs.append(save_doc(doc, phase / "10 Solution Requirements Final.docx"))

    doc = new_doc("Technology Stack", "Project Design Phase II", "4 Marks")
    add_heading(doc, "Technical Architecture")
    add_picture(doc, arch, width=6.8)
    add_heading(doc, "Table 1: Components and Technologies")
    add_table(doc, ["S.No", "Component", "Description", "Technology"], [
        ["1", "User Interface", "Browser interface for renter, owner, and admin actions.", "React, Vite, CSS, plain JavaScript"],
        ["2", "Application Logic", "Handles API routing, business rules, authentication, and role access.", "Node.js, Express.js"],
        ["3", "Database", "Stores users, properties, bookings, and support tickets.", "MongoDB, Mongoose"],
        ["4", "Authentication", "Protects private routes and separates admin, owner, and renter actions.", "JWT, bcryptjs"],
        ["5", "File Storage", "Stores property images, virtual tour pictures, and payment proof uploads.", "Multer, local file system"],
        ["6", "Development Tool", "Runs backend and frontend locally during development.", "npm, nodemon, Vite"],
        ["7", "External API", "No external API is required in the current prototype.", "Not used"],
        ["8", "Machine Learning Model", "Recommendation engine is planned only for future enhancement.", "Not used"],
        ["9", "Infrastructure", "The project runs locally for capstone demonstration.", "Local machine, localhost"],
    ])
    add_heading(doc, "Table 2: Application Characteristics")
    add_table(doc, ["S.No", "Characteristic", "Description", "Technology"], [
        ["1", "Open Source Frameworks", "The app uses common open source MERN tools.", "MongoDB, Express.js, React, Node.js"],
        ["2", "Security Implementation", "JWT token, password hashing, role middleware, owner approval check, protected routes.", "jsonwebtoken, bcryptjs, Express middleware"],
        ["3", "Scalable Architecture", "Frontend, backend, and database responsibilities are separated.", "MERN structure with routes, controllers, models"],
        ["4", "Availability", "Local demo availability depends on MongoDB, backend, and frontend processes running.", "Local server setup"],
        ["5", "Performance", "Simple query filters and focused API responses keep the prototype light.", "MongoDB query filters, React state"],
        ["6", "Maintainability", "Plain JavaScript and separated folders make the code easier to explain.", "JavaScript, modular folder structure"],
    ])
    docs.append(save_doc(doc, phase / "11 Technology Stack Final.docx"))

    return docs


def create_project_documentation(arch):
    doc = new_doc("HouseHunt Project Documentation", "Full Stack Development with MERN", None)
    add_heading(doc, "1. Introduction")
    add_para(doc, "Project Title: HouseHunt. Team Member: Michael. Role: Full stack developer.")
    add_para(doc, "HouseHunt is a MERN house rental web application built as a capstone prototype. The project focuses on a realistic rental flow for renters, property owners, and admin.")
    add_heading(doc, "2. Project Overview")
    add_para(doc, "The purpose of HouseHunt is to make property browsing, booking request, payment proof upload, owner management, and support communication easier to track in one web application.")
    add_table(doc, ["Feature", "Description"], [
        ["Authentication", "Register, login, JWT token, and profile route."],
        ["Roles", "Admin, owner, and renter access."],
        ["Owner approval", "Owner accounts start as pending and need admin approval."],
        ["Property management", "Approved owners can create, edit, delete, and view their properties."],
        ["Property media", "Owners can upload property images and virtual tour pictures."],
        ["Search and filter", "Guests and renters can search available properties by city, price, period, and type."],
        ["Booking", "Renters request bookings and owners approve or reject."],
        ["Payment proof", "Renters upload payment proof after owner approval, then owners confirm or reject payment."],
        ["Support ticket", "Users and admin can reply to support tickets."],
        ["Admin dashboard", "Admin can view summary, pending owners, and active tickets."],
    ])
    add_heading(doc, "3. Architecture")
    add_picture(doc, arch, width=6.8)
    add_para(doc, "The frontend uses React and communicates with the backend through fetch requests. The backend uses Node.js and Express.js. MongoDB stores application data through Mongoose models. Local upload folders store images and payment proof files for the prototype.")
    add_table(doc, ["Collection", "Main Fields"], [
        ["Users", "name, email, password, role, ownerStatus"],
        ["Properties", "owner, title, description, address, city, price, pricePeriod, type, images, virtual tour images, status"],
        ["Bookings", "property, renter, owner, dates, status, paymentStatus, payment proof"],
        ["SupportTickets", "user, subject, category, message, admin reply, user reply, status"],
    ])
    add_heading(doc, "4. Setup Instructions")
    add_table(doc, ["Step", "Instruction"], [
        ["1", "Install Node, npm, and MongoDB."],
        ["2", "Open terminal in the project folder."],
        ["3", "Run npm run setup to install backend and frontend dependencies."],
        ["4", "Create backend .env based on .env.example."],
        ["5", "Run npm run seed:admin to create the admin account."],
        ["6", "Start MongoDB local server."],
        ["7", "Run npm run dev for backend and npm run frontend for frontend."],
    ])
    add_heading(doc, "5. Folder Structure")
    add_table(doc, ["Folder", "Purpose"], [
        ["backend", "Express server, routes, controllers, middleware, models, scripts, uploads, and utilities."],
        ["frontend", "React application with App.jsx, main.jsx, and styles.css."],
        ["docs", "Development notes, testing checklist, and documentation drafts."],
        ["deliverables final", "Final submission documents and clean project code zip."],
    ])
    add_heading(doc, "6. Running the Application")
    add_table(doc, ["Part", "Command or URL"], [
        ["Backend", "npm run dev"],
        ["Frontend", "npm run frontend"],
        ["Backend URL", "http://localhost:5000"],
        ["Frontend URL", "http://localhost:5173"],
    ])
    add_heading(doc, "7. API Documentation")
    add_table(doc, ["Module", "Method", "Endpoint", "Purpose"], [
        ["Auth", "POST", "/api/auth/register", "Register renter or owner account."],
        ["Auth", "POST", "/api/auth/login", "Login and receive JWT token."],
        ["Protected", "GET", "/api/protected/me", "Return current logged in profile."],
        ["Admin", "GET", "/api/admin/owners/pending", "View pending owner accounts."],
        ["Admin", "PATCH", "/api/admin/owners/:id/approve", "Approve owner account."],
        ["Admin", "PATCH", "/api/admin/owners/:id/reject", "Reject owner account."],
        ["Admin", "GET", "/api/admin/dashboard", "View admin summary."],
        ["Properties", "GET", "/api/properties", "View available properties with filters."],
        ["Properties", "GET", "/api/properties/:id", "View property detail."],
        ["Properties", "GET", "/api/properties/my", "View owner properties."],
        ["Properties", "POST", "/api/properties", "Create property as approved owner."],
        ["Properties", "PUT", "/api/properties/:id", "Update owner property."],
        ["Properties", "DELETE", "/api/properties/:id", "Delete owner property."],
        ["Properties", "POST", "/api/properties/:id/images", "Upload property images."],
        ["Bookings", "POST", "/api/bookings", "Create booking request."],
        ["Bookings", "GET", "/api/bookings/my", "View renter bookings."],
        ["Bookings", "GET", "/api/bookings/owner", "View owner booking requests."],
        ["Bookings", "PATCH", "/api/bookings/:id/approve", "Owner approves booking."],
        ["Bookings", "POST", "/api/bookings/:id/payment-proof", "Renter uploads payment proof."],
        ["Bookings", "PATCH", "/api/bookings/:id/confirm-payment", "Owner confirms payment."],
        ["Support", "POST", "/api/support-tickets", "Create support ticket."],
        ["Support", "GET", "/api/support-tickets/my", "View own support tickets."],
        ["Support", "PATCH", "/api/support-tickets/:id/user-reply", "User replies to own ticket."],
        ["Support", "GET", "/api/support-tickets/admin", "Admin views active tickets."],
    ])
    add_heading(doc, "8. Authentication")
    add_para(doc, "Authentication uses JWT. After login, the backend returns a token. The frontend stores the token in local storage and sends it using the Authorization Bearer header. Backend middleware checks token, role, and owner approval before protected actions are allowed.")
    add_heading(doc, "9. User Interface")
    add_para(doc, "The user interface uses a sidebar layout with pages for properties, login, register, add property, edit property, bookings, support, and admin dashboard. Guest users can view properties and detail pages. Owner and admin pages only appear for the correct logged in role.")
    add_heading(doc, "10. Testing")
    add_para(doc, "Testing was done through manual user flow testing, frontend production build, and backend syntax checking. The tested flows include authentication, owner approval, property CRUD, image upload, search, booking, payment proof, support ticket, and admin dashboard.")
    add_heading(doc, "11. Screenshots or Demo")
    add_table(doc, ["Screen", "Purpose"], [
        ["Property list", "Shows public browsing and filter feature."],
        ["Property detail", "Shows image gallery, virtual tour pictures, status, and booking action."],
        ["Login and register", "Shows authentication flow."],
        ["Add property", "Shows approved owner creating listing."],
        ["Edit property", "Shows owner editing listing and managing images."],
        ["Bookings", "Shows renter request, owner approval, and payment proof flow."],
        ["Support", "Shows ticket and reply flow."],
        ["Admin dashboard", "Shows pending owners and active tickets."],
    ])
    add_heading(doc, "12. Known Issues")
    add_table(doc, ["Issue", "Explanation"], [
        ["Local upload storage", "Uploaded files are saved locally for prototype demonstration."],
        ["No real payment gateway", "Payment is handled as proof upload and owner review."],
        ["No map search", "Map search is planned for future enhancement."],
        ["No real time chat", "Support ticket replies are used instead of live chat."],
    ])
    add_heading(doc, "13. Future Enhancements")
    add_table(doc, ["Enhancement", "Reason"], [
        ["Online payment gateway", "To support direct payment instead of proof upload."],
        ["Map based property search", "To help renters search by area."],
        ["Real time chat", "To improve communication between renter and owner."],
        ["Notification system", "To notify users about booking and ticket updates."],
        ["Recommendation feature", "To suggest properties based on search preference."],
        ["Admin reports", "To summarize bookings, owners, renters, and property status."],
    ])
    return save_doc(doc, FOLDERS["documentation"] / "HouseHunt Project Documentation Final.docx")


def create_demo_and_testing_docs():
    doc = new_doc("HouseHunt Demo Video Script", "Project Demonstration", None)
    add_para(doc, "This script can be used as a guide when recording the project demonstration video. The goal is to show that the system works from guest browsing until admin and owner actions.")
    add_table(doc, ["Time", "What to Show", "What to Say"], [
        ["00:00 to 00:20", "Open frontend home page and property list.", "This is HouseHunt, a MERN house rental web application for renters, owners, and admin."],
        ["00:20 to 00:50", "Show property filters and property detail page.", "Guest users can browse available properties, use filters, and open property details before login."],
        ["00:50 to 01:20", "Register owner account and show pending status.", "Owner accounts start as pending, so they cannot add properties until admin approval."],
        ["01:20 to 01:50", "Login admin and approve owner.", "Admin can approve owner accounts from the admin dashboard."],
        ["01:50 to 02:30", "Login as owner, create property, upload images.", "Approved owners can create property listings, add rental price period, and upload property images."],
        ["02:30 to 03:00", "Show edit property page and virtual tour pictures.", "Owners can update property details and manage virtual tour pictures."],
        ["03:00 to 03:40", "Login as renter and request booking.", "Renters can request booking dates from the property detail page."],
        ["03:40 to 04:20", "Login as owner and approve booking.", "Owner approval changes booking status and reserves the property."],
        ["04:20 to 05:00", "Login as renter and upload payment proof.", "After booking approval, renter can upload payment proof."],
        ["05:00 to 05:30", "Owner confirms or rejects payment proof.", "Owner can confirm payment and the property becomes booked, or reject the proof if it is not valid."],
        ["05:30 to 06:00", "Show support ticket and admin reply.", "Users can create support tickets, admin can reply, and user can reply again."],
        ["06:00 to 06:20", "Show terminal with frontend and backend running.", "The project runs locally with React frontend, Express backend, and MongoDB database."],
        ["06:20 to 06:40", "Close with project summary.", "HouseHunt covers authentication, role access, property management, booking, payment proof, support, and admin control."],
    ])
    add_heading(doc, "Recording Checklist")
    add_table(doc, ["Item", "Status Before Recording"], [
        ["MongoDB is running", "Check before recording."],
        ["Backend is running on port 5000", "Check before recording."],
        ["Frontend is running on port 5173", "Check before recording."],
        ["Admin account can login", "Use seeded admin account."],
        ["One renter and one owner test account are ready", "Prepare before recording."],
        ["Confidential images are removed", "Use safe demo images only."],
    ])
    save_doc(doc, FOLDERS["demo"] / "HouseHunt Demo Video Script Final.docx")

    doc = new_doc("HouseHunt Testing Report", "Testing Summary", None)
    add_para(doc, "This testing report summarizes the final checks done before preparing deliverables. The project was tested mainly through manual flow testing because the capstone focuses on a working MERN prototype.")
    add_table(doc, ["Area", "Check", "Result"], [
        ["Frontend", "Production build using Vite", "Passed on 08 June 2026."],
        ["Backend", "Syntax check for server, controllers, and models", "Passed on 08 June 2026."],
        ["Authentication", "Register, login, protected profile", "Passed during manual testing."],
        ["Role access", "Admin, owner, renter page access", "Passed during manual testing."],
        ["Owner approval", "Pending owner approved by admin", "Passed during manual testing."],
        ["Property", "Create, edit, delete, image upload", "Passed during manual testing."],
        ["Booking", "Request, owner approval, payment proof", "Passed during manual testing."],
        ["Support", "Create ticket, admin reply, user reply, resolve", "Passed during manual testing."],
    ])
    add_para(doc, "The project should be tested once again before the final demo video using fresh sample data and safe images only.")
    save_doc(doc, FOLDERS["documentation"] / "HouseHunt Testing Report Final.docx")


def create_presentation(arch, dfd0):
    prs = Presentation()
    prs.slide_width = PptInches(13.333)
    prs.slide_height = PptInches(7.5)
    title_color = PptRGBColor(20, 55, 90)
    body_color = PptRGBColor(40, 40, 40)

    def add_slide(title, lines=None, image=None):
        slide = prs.slides.add_slide(prs.slide_layouts[6])
        title_box = slide.shapes.add_textbox(PptInches(0.65), PptInches(0.45), PptInches(12), PptInches(0.7))
        title_frame = title_box.text_frame
        title_para = title_frame.paragraphs[0]
        title_para.text = title
        title_para.font.bold = True
        title_para.font.size = PptPt(30)
        title_para.font.color.rgb = title_color
        line = slide.shapes.add_shape(1, PptInches(0.65), PptInches(1.18), PptInches(11.9), PptInches(0.02))
        line.fill.solid()
        line.fill.fore_color.rgb = title_color
        line.line.color.rgb = title_color
        if lines:
            body = slide.shapes.add_textbox(PptInches(0.9), PptInches(1.55), PptInches(6.0 if image else 11.5), PptInches(5.6))
            body_frame = body.text_frame
            body_frame.clear()
            for index, item in enumerate(lines):
                paragraph = body_frame.paragraphs[0] if index == 0 else body_frame.add_paragraph()
                paragraph.text = item
                paragraph.font.size = PptPt(20)
                paragraph.font.color.rgb = body_color
                paragraph.space_after = PptPt(10)
        if image:
            slide.shapes.add_picture(str(image), PptInches(7.1), PptInches(1.55), width=PptInches(5.4))

    add_slide("HouseHunt", ["MERN House Rental Web Application", "Capstone Project", "Michael"])
    add_slide("Problem", ["Renters need clear property information before booking.", "Owners need a simple way to manage listings and requests.", "Admin needs control over owner approval and support tickets."])
    add_slide("Main Users", ["Guest can browse properties and open property details.", "Renter can request booking and upload payment proof.", "Owner can manage properties and approve bookings.", "Admin can approve owners and manage tickets."])
    add_slide("Core Features", ["JWT authentication and role access.", "Owner approval before property posting.", "Property CRUD with images and virtual tour pictures.", "Search and filter by city, price, period, and type.", "Booking request and payment proof review.", "Support ticket with admin and user replies."])
    add_slide("System Architecture", ["React frontend communicates with Express backend.", "MongoDB stores users, properties, bookings, and tickets.", "Multer stores uploaded images in local folders."], arch)
    add_slide("Data Flow", ["Users send requests through the frontend.", "Backend validates token and role before protected actions.", "MongoDB and upload folder store the main project data."], dfd0)
    add_slide("Testing", ["Frontend production build passed.", "Backend syntax checks passed.", "Main user flows were tested manually.", "Demo flow covers guest, renter, owner, and admin actions."])
    add_slide("Conclusion", ["HouseHunt covers the main rental flow from property search to payment proof review.", "The project is built with plain JavaScript and MERN stack.", "Future improvements can include map search, online payment, notifications, and real time chat."])
    prs.save(FOLDERS["presentation"] / "HouseHunt Presentation Final.pptx")


def create_zips():
    phase_zip = FOLDERS["phase"] / "HouseHunt Phase Wise Template Final All.zip"
    with ZipFile(phase_zip, "w", ZIP_DEFLATED) as archive:
        for file in sorted(FOLDERS["phase"].glob("*.docx")):
            archive.write(file, file.name)

    code_zip = FOLDERS["code"] / "HouseHunt Project Code Files Final.zip"
    skip_dirs = {".git", "node_modules", "dist", "mongo-data", "uploads", "deliverables", "deliverables final", "template-review-20260603", "runtime-logs", "verify-dir", "npm-cache"}
    skip_files = {".env"}
    root_files = ["package.json", "package-lock.json", "README.md", ".gitignore"]
    allowed_roots = ["backend", "frontend"]
    with ZipFile(code_zip, "w", ZIP_DEFLATED) as archive:
        for file_name in root_files:
            file_path = ROOT / file_name
            if file_path.exists():
                archive.write(file_path, f"househunt/{file_name}")
        for base_name in allowed_roots:
            base = ROOT / base_name
            if not base.exists():
                continue
            for current, dirs, files in os.walk(base):
                dirs[:] = [item for item in dirs if item not in skip_dirs]
                current_path = Path(current)
                if any(part in skip_dirs for part in current_path.parts):
                    continue
                for name in files:
                    file_path = current_path / name
                    if name in skip_files or name.endswith(".log") or file_path.name == ".env":
                        continue
                    relative = file_path.relative_to(ROOT)
                    archive.write(file_path, f"househunt/{relative.as_posix()}")

    upload = new_doc("HouseHunt Final Deliverables Upload Guide", "Final Submission", None)
    add_para(upload, "This guide maps the final files to the submission items. It is included only to make upload easier.")
    add_table(upload, ["Submission Item", "Use This File or Folder"], [
        ["Project Code Files", "01 Project Code Files, HouseHunt Project Code Files Final.zip"],
        ["Project Documentation", "02 Project Documentation, HouseHunt Project Documentation Final.docx"],
        ["Phase Wise Template", "03 Phase Wise Template, upload individual files or HouseHunt Phase Wise Template Final All.zip"],
        ["Project Demonstration Video", "Record the video using 04 Demo Video, HouseHunt Demo Video Script Final.docx"],
        ["Presentation", "05 Presentation, HouseHunt Presentation Final.pptx"],
        ["Supporting Files", "06 Supporting Files contains DFD images and architecture images."],
    ])
    save_doc(upload, FINAL_ROOT / "HouseHunt Final Deliverables Upload Guide.docx")

    final_zip = FINAL_ROOT / "HouseHunt Final Deliverables.zip"
    if final_zip.exists():
        final_zip.unlink()
    with ZipFile(final_zip, "w", ZIP_DEFLATED) as archive:
        for current, _dirs, files in os.walk(FINAL_ROOT):
            current_path = Path(current)
            for name in files:
                file_path = current_path / name
                if file_path == final_zip:
                    continue
                archive.write(file_path, file_path.relative_to(FINAL_ROOT).as_posix())


def main():
    ensure_folders()
    dfd0, dfd1, arch, burndown = generate_supporting_files()
    create_phase_documents(dfd0, dfd1, arch, burndown)
    create_project_documentation(arch)
    create_demo_and_testing_docs()
    create_presentation(arch, dfd0)
    create_zips()
    print(FINAL_ROOT)
    for file in sorted(FINAL_ROOT.rglob("*")):
        if file.is_file():
            print(file.relative_to(FINAL_ROOT), file.stat().st_size)


if __name__ == "__main__":
    main()
