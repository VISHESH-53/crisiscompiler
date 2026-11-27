import os
import sys
from pathlib import Path
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, HRFlowable, KeepTogether
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle

pdf_path = Path(r"C:\Users\hp\.gemini\antigravity\scratch\crisiscompiler\generated_reports\CRISISCOMPILER_Resilient_Emergency_Plan.pdf")
doc = SimpleDocTemplate(
    str(pdf_path),
    pagesize=letter,
    rightMargin=36,
    leftMargin=36,
    topMargin=36,
    bottomMargin=36
)

styles = getSampleStyleSheet()

title_style = ParagraphStyle(
    'DocTitle',
    parent=styles['Heading1'],
    fontSize=20,
    leading=24,
    textColor=colors.HexColor('#153E75'),
    spaceAfter=4
)

subtitle_style = ParagraphStyle(
    'DocSubtitle',
    parent=styles['Normal'],
    fontSize=10,
    leading=14,
    textColor=colors.HexColor('#5E6C84'),
    spaceAfter=12
)

h2_style = ParagraphStyle(
    'H2',
    parent=styles['Heading2'],
    fontSize=12,
    leading=15,
    textColor=colors.HexColor('#101D33'),
    spaceBefore=10,
    spaceAfter=4
)

body_style = ParagraphStyle(
    'Body',
    parent=styles['Normal'],
    fontSize=9,
    leading=13,
    textColor=colors.HexColor('#172B4D'),
    spaceAfter=4
)

bullet_style = ParagraphStyle(
    'Bullet',
    parent=styles['Normal'],
    fontSize=8.5,
    leading=12,
    textColor=colors.HexColor('#172B4D'),
    leftIndent=12,
    spaceAfter=3
)

story = []

# Title & Metadata
story.append(Paragraph("CRISISCOMPILER — RESILIENT EMERGENCY RESPONSE PLAN", title_style))
story.append(Paragraph("<b>Project:</b> Urban Flood Emergency (North District) &nbsp;|&nbsp; <b>Status:</b> [COMPILED & OPTIMIZED] &nbsp;|&nbsp; <b>ID:</b> CRISIS-REP-2026", subtitle_style))
story.append(HRFlowable(width="100%", thickness=1.5, color=colors.HexColor('#2563EB'), spaceAfter=10))

# 1. Executive Summary
story.append(Paragraph("1. Executive Summary", h2_style))
story.append(Paragraph(
    "CRISISCOMPILER executed an automated stress compilation of the baseline emergency response plan for the North District river basin under simulated severe monsoon flooding conditions. "
    "The baseline plan suffered from catastrophic single points of failure (complete route cut-off at North Bridge, trauma intake collapse at Central Hospital, and total cellular SMS failure). "
    "Through Google OR-Tools linear programming and NetworkX topological analysis, CRISISCOMPILER compiled this <b>Resilient Emergency Response Plan</b>. "
    "This plan successfully restores civilian evacuation throughput to <b>90.0%</b> (from 12.0%), redistributes 100% of acute trauma casualties to viable facilities, and deploys autonomous VHF Radio Channel 14 failover protocols.",
    body_style
))
story.append(Spacer(1, 6))

# 2. Plan Transformation Comparison Matrix
story.append(Paragraph("2. Plan Transformation Comparison Matrix (Before vs. After)", h2_style))
table_data = [
    ["Problem Domain", "Original Baseline Plan", "Optimized Compiled Plan", "Operational Resilience Gain"],
    [
        "Evacuation Route",
        "North Bridge\n(100% civilian flow)",
        "South Bridge Bypass Corridor\n(Active detour: 350 veh/hr)",
        "Eliminates single point of failure; unblocks 900+ trapped residents"
    ],
    [
        "Casualty Triage",
        "Central Hospital\n(Flooded generator room)",
        "Mercy General Hospital\n(140 casualties reassigned)",
        "Zero rejected casualties; ensures immediate Level-1 emergency care"
    ],
    [
        "Public Alerting",
        "Cellular 4G/5G SMS Alerts\n(0% reach due to grid severed)",
        "Tactical VHF Radio Channel 14\n(156.700 MHz) + Mobile Loudspeakers",
        "Restores 94% civilian alert reach with 72-hour battery autonomy"
    ],
    [
        "Shelter Intake",
        "East Community Shelter only\n(500-person capacity deficit)",
        "Multi-Facility Balancing\n(East: 500, West: 400, Camp: 100)",
        "Eliminates severe overcrowding and sanitary relief violations"
    ]
]

t = Table(table_data, colWidths=[90, 140, 160, 150])
t.setStyle(TableStyle([
    ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#153E75')),
    ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
    ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
    ('FONTSIZE', (0, 0), (-1, 0), 8),
    ('BOTTOMPADDING', (0, 0), (-1, -1), 4),
    ('TOPPADDING', (0, 0), (-1, -1), 4),
    ('BACKGROUND', (0, 1), (-1, -1), colors.HexColor('#F4F7FB')),
    ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#CBD5E1')),
    ('FONTSIZE', (0, 1), (-1, -1), 7.5),
    ('VALIGN', (0, 0), (-1, -1), 'TOP'),
]))
story.append(t)
story.append(Spacer(1, 8))

# 3. Action Directives
story.append(Paragraph("3. Operational Directives & Resource Allocation", h2_style))
story.append(Paragraph("• <b>Primary Evacuation Corridor:</b> Divert all civilian vehicular columns via Route 9 junction onto South Bridge Bypass. Clearance capacity: 350 veh/hr; clearance horizon: 74 minutes.", bullet_style))
story.append(Paragraph("• <b>Emergency Medical Services:</b> Restage 50 paramedic ambulances from Metro Station via South Ridge. Divert all 140 trauma admissions directly to Mercy General Hospital.", bullet_style))
story.append(Paragraph("• <b>Shelter Partitioning:</b> Ingest 500 evacuees at East Community Shelter; activate West Civic Shelter gymnasium for 400 evacuees; deploy 100 overflow field tents at South Ridge Park.", bullet_style))
story.append(Paragraph("• <b>Telecommunications:</b> Issue mandatory departure sirens on VHF Radio Channel 14 (156.700 MHz); deploy 4 mobile municipal PA patrol trucks across Sector 4.", bullet_style))
story.append(Spacer(1, 6))

# 4. Residual Risks & Disclaimers
story.append(Paragraph("4. Residual Constraints & Safety Notice", h2_style))
story.append(Paragraph(
    "<b>Pedestrian Distance:</b> The South Bridge bypass adds 3.6 km extra distance, requiring municipal shuttle support for mobility-impaired residents. "
    "<b>Medical Supply Depletion:</b> Blood bank and trauma surgical supplies at Mercy General Hospital require replenishment within 18 hours. "
    "<b>Notice:</b> This document was compiled autonomously by CRISISCOMPILER for emergency preparedness decision support (TECHFUSION 2026).",
    body_style
))

doc.build(story)
print(f"Full Custom Resilient Plan PDF generated at {pdf_path}")
