import json
from pathlib import Path
from datetime import datetime
from reportlab.lib.pagesizes import letter
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, HRFlowable
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib import colors
from app.models.analysis import AnalysisSession

class PDFReportGenerator:
    @staticmethod
    def generate(session: AnalysisSession, output_path: str):
        """
        Generates an executive PDF report summarizing the traffic session analysis.
        """
        doc = SimpleDocTemplate(
            output_path,
            pagesize=letter,
            rightMargin=40,
            leftMargin=40,
            topMargin=40,
            bottomMargin=40
        )

        styles = getSampleStyleSheet()
        
        # Custom styles
        title_style = ParagraphStyle(
            "DocTitle",
            parent=styles["Heading1"],
            fontName="Helvetica-Bold",
            fontSize=22,
            leading=26,
            textColor=colors.HexColor("#0B111B")
        )
        subtitle_style = ParagraphStyle(
            "DocSubtitle",
            parent=styles["Normal"],
            fontName="Helvetica",
            fontSize=10,
            leading=14,
            textColor=colors.HexColor("#6366F1")
        )
        heading_style = ParagraphStyle(
            "SectionHeading",
            parent=styles["Heading2"],
            fontName="Helvetica-Bold",
            fontSize=13,
            leading=17,
            textColor=colors.HexColor("#101925"),
            spaceBefore=14,
            spaceAfter=6
        )
        body_style = ParagraphStyle(
            "Body",
            parent=styles["Normal"],
            fontName="Helvetica",
            fontSize=9,
            leading=13,
            textColor=colors.HexColor("#334155")
        )
        note_style = ParagraphStyle(
            "Note",
            parent=styles["Italic"],
            fontName="Helvetica-Oblique",
            fontSize=8,
            leading=11,
            textColor=colors.HexColor("#64748B")
        )

        story = []

        # 1. Header
        story.append(Paragraph("VISIONFLOW AI", title_style))
        story.append(Paragraph("AI-Powered Intelligent Traffic Monitoring System & Analytics Report", subtitle_style))
        story.append(Spacer(1, 10))
        story.append(HRFlowable(width="100%", thickness=2, color=colors.HexColor("#00E5FF"), spaceBefore=2, spaceAfter=14))

        # 2. Executive Metadata Box
        try:
            class_counts = json.loads(session.class_counts_json or "{}")
        except Exception:
            class_counts = {}

        try:
            dir_counts = json.loads(session.direction_counts_json or "{}")
        except Exception:
            dir_counts = {}

        overview_data = [
            [
                Paragraph("<b>Session ID:</b>", body_style),
                Paragraph(session.id, body_style),
                Paragraph("<b>Analyst / Institution:</b>", body_style),
                Paragraph("Chandhru M / SKCT Coimbatore", body_style)
            ],
            [
                Paragraph("<b>Source File:</b>", body_style),
                Paragraph(session.filename, body_style),
                Paragraph("<b>Date Generated:</b>", body_style),
                Paragraph(datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S UTC"), body_style)
            ],
            [
                Paragraph("<b>Total Vehicles:</b>", body_style),
                Paragraph(str(session.total_vehicle_count), body_style),
                Paragraph("<b>Flow Rate:</b>", body_style),
                Paragraph(f"{session.flow_rate_vpm:.1f} vehicles/min", body_style)
            ],
            [
                Paragraph("<b>Congestion Level:</b>", body_style),
                Paragraph(f"<b>{session.congestion_level}</b>", body_style),
                Paragraph("<b>Peak Interval:</b>", body_style),
                Paragraph(session.peak_interval or "N/A", body_style)
            ],
            [
                Paragraph("<b>Model Architecture:</b>", body_style),
                Paragraph(f"Ultralytics YOLO ({session.model_version})", body_style),
                Paragraph("<b>Confidence Threshold:</b>", body_style),
                Paragraph(f"{int(session.confidence_threshold * 100)}%", body_style)
            ]
        ]

        overview_table = Table(overview_data, colWidths=[100, 160, 110, 160])
        overview_table.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, -1), colors.HexColor("#F8FAFC")),
            ("BOX", (0, 0), (-1, -1), 1, colors.HexColor("#E2E8F0")),
            ("INNERGRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#E2E8F0")),
            ("TOPPADDING", (0, 0), (-1, -1), 6),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
        ]))
        story.append(overview_table)
        story.append(Spacer(1, 15))

        # 3. Vehicle Classification Breakdown
        story.append(Paragraph("Vehicle Classification Distribution", heading_style))
        class_table_data = [["Vehicle Category", "Count", "Share (%)"]]
        total_v = max(1, session.total_vehicle_count)
        for cat in ["car", "motorcycle", "bus", "truck", "bicycle"]:
            c = class_counts.get(cat, 0)
            share = (c / total_v) * 100.0
            class_table_data.append([cat.capitalize(), str(c), f"{share:.1f}%"])

        class_table = Table(class_table_data, colWidths=[200, 150, 180])
        class_table.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#101925")),
            ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
            ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
            ("FONTSIZE", (0, 0), (-1, 0), 9),
            ("ALIGN", (1, 0), (-1, -1), "CENTER"),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
            ("TOPPADDING", (0, 0), (-1, -1), 5),
            ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#F1F5F9")]),
            ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#CBD5E1")),
        ]))
        story.append(class_table)
        story.append(Spacer(1, 15))

        # 4. Directional Traffic Split
        story.append(Paragraph("Directional Traffic Flow", heading_style))
        dir_table_data = [["Traffic Movement Direction", "Observed Count", "Directional Share (%)"]]
        for d_name, d_cnt in dir_counts.items():
            d_share = (d_cnt / total_v) * 100.0 if total_v > 0 else 0.0
            dir_table_data.append([d_name, str(d_cnt), f"{d_share:.1f}%"])

        if len(dir_table_data) == 1:
            dir_table_data.append(["Standard Monitored Corridor", str(session.total_vehicle_count), "100.0%"])

        dir_table = Table(dir_table_data, colWidths=[220, 150, 160])
        dir_table.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#6366F1")),
            ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
            ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
            ("FONTSIZE", (0, 0), (-1, 0), 9),
            ("ALIGN", (1, 0), (-1, -1), "CENTER"),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
            ("TOPPADDING", (0, 0), (-1, -1), 5),
            ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#F8FAFC")]),
            ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#CBD5E1")),
        ]))
        story.append(dir_table)
        story.append(Spacer(1, 20))

        # 5. Technical Limitations & Notice
        story.append(Paragraph("Methodology & System Limitations Notice", heading_style))
        notice_text = (
            "VisionFlow AI calculates traffic metrics through computer vision inference (YOLO) and multi-object centroid tracking. "
            "Congestion estimates are rule-based assessments derived from monitored spatial occupancy and visible vehicle density within the camera field of view. "
            "Speed is not estimated without geometric camera calibration and surveyed real-world distance reference points. "
            "Counts may be subject to minor variance under extreme occlusion, heavy precipitation, or non-optimal camera angles. "
            "This report is generated for intelligent traffic management decision-support."
        )
        story.append(Paragraph(notice_text, note_style))
        story.append(Spacer(1, 10))
        story.append(HRFlowable(width="100%", thickness=0.5, color=colors.HexColor("#CBD5E1"), spaceBefore=4, spaceAfter=8))
        story.append(Paragraph("VisionFlow AI • Developed by Chandhru M, Sri Krishna College of Technology • All Rights Reserved", note_style))

        doc.build(story)
        return output_path
