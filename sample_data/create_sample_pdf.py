from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from pathlib import Path

pdf_path = Path(r"C:\Users\hp\.gemini\antigravity\scratch\crisiscompiler\sample_data\urban_flood_emergency_plan.pdf")
doc = SimpleDocTemplate(str(pdf_path), pagesize=letter)
styles = getSampleStyleSheet()

story = [
    Paragraph("CITY OF METROPOLIS — MUNICIPAL EMERGENCY MANAGEMENT AGENCY", styles['Heading1']),
    Paragraph("OFFICIAL EMERGENCY RESPONSE PLAN: NORTH DISTRICT FLOOD EVACUATION PROTOCOL", styles['Heading2']),
    Spacer(1, 12),
    Paragraph("1. OPERATIONAL SCOPE & JURISDICTION", styles['Heading3']),
    Paragraph("This document establishes the mandated evacuation and emergency medical protocols for the North Residential Sector during severe seasonal flooding of the North River basin. Projected civilian population at risk: 1,000 citizens.", styles['Normal']),
    Spacer(1, 10),
    Paragraph("2. DESIGNATED PRIMARY EVACUATION CORRIDOR", styles['Heading3']),
    Paragraph("All resident evacuation flows from the North Residential Sector MUST proceed across North Bridge (rated civilian vehicular throughput: 500 vehicles/hour) directly onto Route 9 North Highway. Traffic control units will shepherd evacuees directly toward East Community Shelter (capacity: 500 persons). South Bridge is noted as a secondary access point.", styles['Normal']),
    Spacer(1, 10),
    Paragraph("3. CASUALTY TRIAGE & EMERGENCY MEDICAL DIRECTIVE", styles['Heading3']),
    Paragraph("Metro Ambulance Station has assigned a fleet of 50 paramedic emergency ambulances to stage near the sector boundary. All acute trauma casualties (estimated 140 patients) are designated for direct transit to Central Hospital (200 bed capacity, Level-1 Trauma Center). Secondary facility Mercy General Hospital (150 beds) remains on standby.", styles['Normal']),
    Spacer(1, 10),
    Paragraph("4. TELECOMMUNICATIONS & PUBLIC WARNING", styles['Heading3']),
    Paragraph("Public evacuation alerts, emergency sirens, and mandatory departure orders will be broadcast primarily through cellular emergency broadcast and SMS notifications via Cellular Tower Sector 4. Grid power is supplied via North Grid Power Substation.", styles['Normal']),
    Spacer(1, 14),
    Paragraph("INFRASTRUCTURE ASSET REGISTER", styles['Heading3']),
    Table([
        ['Asset Identifier', 'Facility Type', 'Operational Capacity', 'Designation'],
        ['North Bridge', 'Bridge', '500 veh/hr', 'Primary Evacuation Bridge'],
        ['South Bridge', 'Bridge', '350 veh/hr', 'Secondary Transit Bridge'],
        ['Central Hospital', 'Hospital', '200 Beds', 'Primary Trauma Intake'],
        ['Mercy General Hospital', 'Hospital', '150 Beds', 'Secondary Standby Hospital'],
        ['East Community Shelter', 'Shelter', '500 Persons', 'Primary Evacuation Shelter'],
        ['West Civic Shelter', 'Shelter', '400 Persons', 'Secondary Gymnasium Shelter'],
        ['Cellular Tower Sector 4', 'Telecom', '2,000 Users', 'Public SMS / Mobile Alert']
    ], style=[
        ('BACKGROUND', (0,0), (-1,0), colors.HexColor('#153E75')),
        ('TEXTCOLOR', (0,0), (-1,0), colors.white),
        ('GRID', (0,0), (-1,-1), 0.5, colors.grey)
    ])
]

doc.build(story)
print(f"Sample PDF created at {pdf_path}")
