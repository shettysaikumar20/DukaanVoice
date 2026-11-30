import os
from reportlab.lib.pagesizes import letter, landscape
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak, KeepTogether, HRFlowable
)
from reportlab.pdfgen import canvas

class NumberedCanvas(canvas.Canvas):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self._saved_page_states = []

    def showPage(self):
        self._saved_page_states.append(dict(self.__dict__))
        self._startPage()

    def save(self):
        num_pages = len(self._saved_page_states)
        for state in self._saved_page_states:
            self.__dict__.update(state)
            self.draw_page_decorations(num_pages)
            super().showPage()
        super().save()

    def draw_page_decorations(self, page_count):
        self.saveState()
        self.setFont("Helvetica", 9)
        self.setFillColor(colors.HexColor("#7F8C8D"))
        
        # Don't draw header/footer on title slide (page 1)
        if self._pageNumber > 1:
            # Header
            self.drawString(54, 575, "DukaanVoice — Pitch Deck")
            self.drawRightString(738, 575, "Confidential — For Review Only")
            self.setStrokeColor(colors.HexColor("#E5E7EB"))
            self.setLineWidth(0.75)
            self.line(54, 568, 738, 568)

            # Footer
            self.line(54, 45, 738, 45)
            self.drawString(54, 32, "DukaanVoice: AI-Powered Voice Bookkeeping for India's Retail Stores")
            page_text = f"Slide {self._pageNumber} of {page_count}"
            self.drawRightString(738, 32, page_text)

        self.restoreState()

def create_pitch_deck_pdf(output_path):
    # Landscape Letter format for a modern pitch deck presentation slide feel
    doc = SimpleDocTemplate(
        output_path,
        pagesize=landscape(letter),
        leftMargin=54,
        rightMargin=54,
        topMargin=54,
        bottomMargin=54
    )

    styles = getSampleStyleSheet()

    # Custom palette
    PRIMARY = colors.HexColor("#134E3F")      # Forest Green
    PRIMARY_DARK = colors.HexColor("#0D382D") # Dark Green
    SAFFRON = colors.HexColor("#E67E22")      # Warm Saffron Accent
    TEXT_DARK = colors.HexColor("#1F2937")    # Charcoal
    TEXT_MUTED = colors.HexColor("#4B5563")   # Slate Muted
    BG_CARD = colors.HexColor("#FAF6EE")      # Warm Cream
    BORDER_CARD = colors.HexColor("#EAE1C8")  # Soft Border
    WHITE = colors.HexColor("#FFFFFF")

    # Typography Styles
    style_cover_title = ParagraphStyle(
        'CoverTitle',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=34,
        leading=42,
        textColor=PRIMARY
    )

    style_cover_subtitle = ParagraphStyle(
        'CoverSubtitle',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=16,
        leading=22,
        textColor=TEXT_DARK
    )

    style_cover_tagline = ParagraphStyle(
        'CoverTagline',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=13,
        leading=18,
        textColor=SAFFRON
    )

    style_slide_title = ParagraphStyle(
        'SlideTitle',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=20,
        leading=26,
        textColor=PRIMARY
    )

    style_slide_subtitle = ParagraphStyle(
        'SlideSubtitle',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=11,
        leading=16,
        textColor=TEXT_MUTED
    )

    style_card_title = ParagraphStyle(
        'CardTitle',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=12,
        leading=16,
        textColor=PRIMARY
    )

    style_body = ParagraphStyle(
        'Body',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=9.5,
        leading=14,
        textColor=TEXT_DARK
    )

    style_body_bold = ParagraphStyle(
        'BodyBold',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=9.5,
        leading=14,
        textColor=TEXT_DARK
    )

    style_bullet = ParagraphStyle(
        'Bullet',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=9.2,
        leading=13.5,
        textColor=TEXT_DARK,
        leftIndent=12,
        firstLineIndent=-8
    )

    story = []

    # ==========================================
    # SLIDE 1: COVER & EXECUTIVE SUMMARY
    # ==========================================
    story.append(Spacer(1, 20))
    story.append(Paragraph("DukaanVoice", style_cover_title))
    story.append(Spacer(1, 6))
    story.append(Paragraph("AI-Powered Voice Bookkeeping & Management for India's Retail Stores", style_cover_subtitle))
    story.append(Spacer(1, 4))
    story.append(Paragraph('"Speak Your Business. Manage It Smarter."', style_cover_tagline))
    story.append(Spacer(1, 16))

    # Executive Summary Card Table
    exec_summary_text = (
        "<b>Executive Summary:</b><br/>"
        "Over 13 million small grocery and kirana store owners across India run their daily livelihoods "
        "on paper diaries (Bahi-Khata). They manage high-velocity cash sales, complex customer credit balances (udhaar), "
        "and informal inventory without access to simple digital tools. Existing accounting software fails them because it demands "
        "rigid keyboard typing, English fluency, and complex desktop accounting concepts.<br/><br/>"
        "<b>DukaanVoice</b> bridges this gap with a <b>zero-typing, voice-first digital assistant</b>. "
        "Shopkeepers speak naturally in plain language (English, Hindi, or Telugu) to record transactions, settle customer credit, "
        "track operating expenses, and query their genuine profit margins in seconds."
    )
    
    t_summary = Table(
        [[Paragraph(exec_summary_text, style_body)]],
        colWidths=[684]
    )
    t_summary.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), BG_CARD),
        ('BOX', (0,0), (-1,-1), 1.2, BORDER_CARD),
        ('TOPPADDING', (0,0), (-1,-1), 14),
        ('BOTTOMPADDING', (0,0), (-1,-1), 14),
        ('LEFTPADDING', (0,0), (-1,-1), 16),
        ('RIGHTPADDING', (0,0), (-1,-1), 16),
    ]))
    story.append(t_summary)
    story.append(Spacer(1, 18))

    # Highlights Row (3 columns)
    h_col1 = Paragraph("<b>Target Opportunity</b><br/>13M+ neighborhood retail stores in India; $800B+ retail ecosystem underserved by legacy software.", style_body)
    h_col2 = Paragraph("<b>Product Moat</b><br/>Voice-first dual-engine parser (Gemini AI + offline zero-cloud rules), multilingual, with real-time profit tracking.", style_body)
    h_col3 = Paragraph("<b>Go-To-Market</b><br/>Community seeding via APMC wholesale clusters, WhatsApp referral loops, and distributor distribution channels.", style_body)

    t_highlights = Table(
        [[h_col1, h_col2, h_col3]],
        colWidths=[220, 220, 220]
    )
    t_highlights.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), colors.HexColor("#F3F4F6")),
        ('BOX', (0,0), (-1,-1), 0.8, colors.HexColor("#E5E7EB")),
        ('VALIGN', (0,0), (-1,-1), 'TOP'),
        ('TOPPADDING', (0,0), (-1,-1), 10),
        ('BOTTOMPADDING', (0,0), (-1,-1), 10),
        ('LEFTPADDING', (0,0), (-1,-1), 12),
        ('RIGHTPADDING', (0,0), (-1,-1), 12),
    ]))
    story.append(t_highlights)

    story.append(PageBreak())

    # ==========================================
    # SLIDE 2: PROBLEM AND SOLUTION
    # ==========================================
    story.append(Paragraph("1 · Problem & Solution", style_slide_title))
    story.append(Paragraph("Who has the problem, why current alternatives fail, and how DukaanVoice solves it.", style_slide_subtitle))
    story.append(Spacer(1, 12))

    prob_text = """
    <b>The Core Problem:</b><br/>
    • <b>Daily Friction:</b> Millions of neighborhood shopkeepers work 12-14 hours daily managing hundreds of rapid cash/UPI counter sales and verbal credit requests.
    <br/>
    • <b>The Notebook Trap:</b> Tracking debt in paper notebooks (Bahi-Khata) causes lost pages, forgotten debt, disputes with neighbors, and delayed collections.
    <br/>
    • <b>Illusion of Profit:</b> Shopkeepers confuse gross cash inflow with net profit. Credit repayments are mistakenly treated as fresh income rather than balance sheet settlements, leading to cash crunches.
    <br/>
    • <b>Why Existing Tools Fail:</b> Traditional software (Tally, Zoho, desktop ERPs) requires keyboard typing, English literacy, and complex chart-of-accounts setups that are unviable behind a busy counter.
    """

    sol_text = """
    <b>The DukaanVoice Solution:</b><br/>
    • <b>Voice-First Simplicity:</b> Shopkeepers press a single tactile mic button and speak natural phrases like <i>"Ramesh took 200 rupees on credit"</i> or <i>"Sales of 500 rupees"</i>.
    <br/>
    • <b>Instant Automatic Categorization:</b> The engine extracts amount, party name, item, and transaction type (Sale, Credit, Repayment, Expense, Stock Restock).
    <br/>
    • <b>Editable Review & Speech Feedback:</b> Users see interim live text, can adjust figures with one touch, and hear spoken confirmation for reassurance.
    <br/>
    • <b>Automated WhatsApp Credit Reminders:</b> Generates pre-formatted courteous debt recovery links to clear outstanding balances without awkward confrontations.
    <br/>
    • <b>Genuine Profit Intelligence:</b> Calculates true gross margins minus operating expenses, keeping credit repayments strictly separated.
    """

    t_prob_sol = Table(
        [[
            Paragraph("<font color='#B91C1C'><b>THE PROBLEM (Pain Points)</b></font>", style_card_title),
            Paragraph("<font color='#134E3F'><b>THE DUKAANVOICE SOLUTION</b></font>", style_card_title)
        ], [
            Paragraph(prob_text, style_body),
            Paragraph(sol_text, style_body)
        ]],
        colWidths=[336, 336]
    )
    t_prob_sol.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (0,1), colors.HexColor("#FEF2F2")),
        ('BACKGROUND', (1,0), (1,1), colors.HexColor("#F0FDF4")),
        ('BOX', (0,0), (0,1), 1, colors.HexColor("#FECACA")),
        ('BOX', (1,0), (1,1), 1, colors.HexColor("#BBF7D0")),
        ('VALIGN', (0,0), (-1,-1), 'TOP'),
        ('TOPPADDING', (0,0), (-1,-1), 10),
        ('BOTTOMPADDING', (0,0), (-1,-1), 10),
        ('LEFTPADDING', (0,0), (-1,-1), 12),
        ('RIGHTPADDING', (0,0), (-1,-1), 12),
    ]))
    story.append(t_prob_sol)

    story.append(PageBreak())

    # ==========================================
    # SLIDE 3: WHO IT IS FOR & MARKET SIZING
    # ==========================================
    story.append(Paragraph("2 · Target Market & Sizing (Who It Is For)", style_slide_title))
    story.append(Paragraph("Customer personas, daily workflow dynamics, and addressable market opportunity.", style_slide_subtitle))
    story.append(Spacer(1, 12))

    persona_text = """
    <b>Primary User Personas:</b><br/>
    • <b>Kirana & Provision Store Owners:</b> Sole proprietors and family-run corner grocery shops stocking 300-1,500 SKUs. High counter volume, heavy customer credit.
    <br/>
    • <b>Fresh Produce & Dairy Merchants:</b> Fast-moving perishable inventory (milk crates, vegetables) where hands are often wet or busy, making phone typing impossible.
    <br/>
    • <b>Paan, Beverage & Snack Kiosks:</b> High transaction velocity, small ticket sizes (₹10 - ₹100), requiring sub-3-second voice entry.
    <br/>
    • <b>Neighborhood Chemists & Hardware Stalls:</b> Frequent customer trade credit and delayed monthly settlements.
    <br/><br/>
    <b>Behavioral Profile:</b><br/>
    • Uses WhatsApp & YouTube daily on entry-level Android smartphones.<br/>
    • Highly proficient in regional spoken language; prefers not to type in English.<br/>
    • Needs eye contact with customers to prevent counter theft during rush hours.
    """

    sizing_text = """
    <b>Market Sizing & Metrics:</b><br/><br/>
    • <b>Total Addressable Market (TAM):</b><br/>
      <b>13+ Million</b> neighborhood retail and Kirana stores across India representing over <b>$800 Billion</b> in annual merchandise value.<br/><br/>
    • <b>Serviceable Addressable Market (SAM):</b><br/>
      <b>6.5 Million</b> smartphone-enabled merchants already actively accepting QR code payments (UPI, PhonePe, Paytm, Google Pay) but still tracking credit and accounting on physical paper.<br/><br/>
    • <b>Serviceable Obtainable Market (SOM - Initial 24 Months):</b><br/>
      <b>150,000</b> active kirana stores across 12 high-density urban and semi-urban tier-2/3 trading hubs across North and South India.
    """

    t_market = Table(
        [[
            Paragraph("<b>USER PERSONA & WORKFLOW</b>", style_card_title),
            Paragraph("<b>MARKET SIZING (TAM / SAM / SOM)</b>", style_card_title)
        ], [
            Paragraph(persona_text, style_body),
            Paragraph(sizing_text, style_body)
        ]],
        colWidths=[336, 336]
    )
    t_market.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), BG_CARD),
        ('BOX', (0,0), (-1,-1), 1, BORDER_CARD),
        ('VALIGN', (0,0), (-1,-1), 'TOP'),
        ('TOPPADDING', (0,0), (-1,-1), 10),
        ('BOTTOMPADDING', (0,0), (-1,-1), 10),
        ('LEFTPADDING', (0,0), (-1,-1), 12),
        ('RIGHTPADDING', (0,0), (-1,-1), 12),
    ]))
    story.append(t_market)

    story.append(PageBreak())

    # ==========================================
    # SLIDE 4: DEPENDENCIES & CONTINGENCY PLAN
    # ==========================================
    story.append(Paragraph("3 · Technology Dependencies & Resilience Strategy", style_slide_title))
    story.append(Paragraph("Services used, cost/availability risks, and built-in contingency failovers.", style_slide_subtitle))
    story.append(Spacer(1, 10))

    dep_table_data = [
        [
            Paragraph("<b>Component / Service</b>", style_body_bold),
            Paragraph("<b>Underlying Tool</b>", style_body_bold),
            Paragraph("<b>Failure / Cost Risk</b>", style_body_bold),
            Paragraph("<b>Built-In Contingency & Fallback</b>", style_body_bold)
        ],
        [
            Paragraph("<b>Speech-to-Text (Voice Capture)</b>", style_body_bold),
            Paragraph("Browser Web Speech API + Audio Stream Analyser", style_body),
            Paragraph("Browser permission block, device mic disconnect, or lack of online speech service.", style_body),
            Paragraph("<b>1.</b> Native `getUserMedia` permission prompt.<br/><b>2.</b> Live visual audio volume meter.<br/><b>3.</b> MediaRecorder server upload fallback.<br/><b>4.</b> Instant manual text-input bar.", style_body)
        ],
        [
            Paragraph("<b>AI Natural Language Understanding</b>", style_body_bold),
            Paragraph("Google Gemini 1.5/2.0 Flash API", style_body),
            Paragraph("API rate limits, token costs, regional latency, or cloud outage.", style_body),
            Paragraph("<b>Embedded Zero-Cloud Local NLP Engine:</b> Built-in deterministic regex & entity extractor that parses Hindi, Telugu, and English transactions 100% locally with zero cloud API costs.", style_body)
        ],
        [
            Paragraph("<b>Data Storage & Persistence</b>", style_body_bold),
            Paragraph("Native Node SQLite Database (`node:sqlite`)", style_body),
            Paragraph("Cloud database subscription fees or network connectivity dropouts.", style_body),
            Paragraph("<b>Zero-Dependency Local Architecture:</b> Runs on lightweight server storage with ACID compliance, instant zero-latency query execution, and zero per-query cloud database bills.", style_body)
        ],
        [
            Paragraph("<b>Voice Audio Feedback</b>", style_body_bold),
            Paragraph("Web Speech Synthesis API (TTS)", style_body),
            Paragraph("Device speaker muted or lack of localized speech voice synthesizer.", style_body),
            Paragraph("Visual toast banners, celebratory UI confetti, and colored badge indicators provide full visual confirmation even if audio is muted.", style_body)
        ]
    ]

    t_dep = Table(dep_table_data, colWidths=[130, 150, 160, 244])
    t_dep.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), colors.HexColor("#E5E7EB")),
        ('BOX', (0,0), (-1,-1), 1, colors.HexColor("#D1D5DB")),
        ('INNERGRID', (0,0), (-1,-1), 0.5, colors.HexColor("#E5E7EB")),
        ('VALIGN', (0,0), (-1,-1), 'TOP'),
        ('TOPPADDING', (0,0), (-1,-1), 7),
        ('BOTTOMPADDING', (0,0), (-1,-1), 7),
        ('LEFTPADDING', (0,0), (-1,-1), 8),
        ('RIGHTPADDING', (0,0), (-1,-1), 8),
    ]))
    story.append(t_dep)

    story.append(PageBreak())

    # ==========================================
    # SLIDE 5: LAUNCH PLAN & GROWTH STRATEGY
    # ==========================================
    story.append(Paragraph("4 · Go-to-Market & Launch Plan", style_slide_title))
    story.append(Paragraph("Phased rollout, merchant acquisition tactics, viral referral loops, and scaling roadmap.", style_slide_subtitle))
    story.append(Spacer(1, 10))

    phase1 = """
    <b>Phase 1: Grassroots Seeding (Months 1 - 3)</b><br/>
    • <b>Target:</b> First 1,000 active merchants.<br/>
    • <b>Wholesale Mandi Foot-on-Street:</b> Direct merchant onboarding at wholesale agricultural & FMCG supply markets (e.g. Azadpur Mandi, APMC markets) where shopkeepers gather daily at 5 AM.<br/>
    • <b>Zero-Friction Adoption:</b> Web-based URL with zero initial app-store download hurdle or credit-card requirements.<br/>
    • <b>Hyper-Local WhatsApp Demos:</b> 30-second localized video demonstrations showing real counter voice booking.
    """

    phase2 = """
    <b>Phase 2: Channel Alliances & Viral Loops (Months 4 - 8)</b><br/>
    • <b>Target:</b> 25,000 active merchants.<br/>
    • <b>Distributor Tie-ups:</b> Partnering with regional FMCG distributors (who supply 200-500 stores each) by offering them aggregated store stock re-order feeds.<br/>
    • <b>Viral Debt Reminder Engine:</b> When a merchant sends a polite WhatsApp credit payment reminder, the bottom includes: <i>'Generated with DukaanVoice'</i>, turning every debtor into an organic viral impression.<br/>
    • <b>Merchant-to-Merchant Referral:</b> Free unlocked inventory features for referring 3 neighboring stores.
    """

    phase3 = """
    <b>Phase 3: Scale & Monetization (Months 9 - 18)</b><br/>
    • <b>Target:</b> 150,000+ stores across 12 state clusters.<br/>
    • <b>Freemium SaaS Model:</b> Free core voice transaction recording & udhaar ledger; premium tiers (₹199 - ₹499/mo) for automated supplier ordering, predictive restock alerts, and multi-device staff sync.<br/>
    • <b>Embedded Financial Services:</b> Leveraging verified cash-flow bookkeeping records to connect merchants with formal micro-lending partners for working-capital loans.
    """

    t_launch = Table(
        [[
            Paragraph("<b>PHASE 1: SEEDING (1,000 STORES)</b>", style_card_title),
            Paragraph("<b>PHASE 2: VIRAL EXPANSION (25,000 STORES)</b>", style_card_title),
            Paragraph("<b>PHASE 3: SCALE & REVENUE (150K+ STORES)</b>", style_card_title)
        ], [
            Paragraph(phase1, style_body),
            Paragraph(phase2, style_body),
            Paragraph(phase3, style_body)
        ]],
        colWidths=[224, 224, 224]
    )
    t_launch.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), BG_CARD),
        ('BOX', (0,0), (-1,-1), 1, BORDER_CARD),
        ('VALIGN', (0,0), (-1,-1), 'TOP'),
        ('TOPPADDING', (0,0), (-1,-1), 10),
        ('BOTTOMPADDING', (0,0), (-1,-1), 10),
        ('LEFTPADDING', (0,0), (-1,-1), 10),
        ('RIGHTPADDING', (0,0), (-1,-1), 10),
    ]))
    story.append(t_launch)

    story.append(Spacer(1, 14))

    # Bottom summary quote bar
    quote_text = (
        "<b>Summary & Vision:</b> By turning the natural human voice into structured accounting data, "
        "DukaanVoice transforms digital bookkeeping from a chore into a seamless 2-second reflex for India's 13 million retail entrepreneurs."
    )
    t_quote = Table([[Paragraph(quote_text, style_body)]], colWidths=[684])
    t_quote.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), colors.HexColor("#E8F5F1")),
        ('BOX', (0,0), (-1,-1), 1, colors.HexColor("#A7F3D0")),
        ('TOPPADDING', (0,0), (-1,-1), 8),
        ('BOTTOMPADDING', (0,0), (-1,-1), 8),
        ('LEFTPADDING', (0,0), (-1,-1), 12),
        ('RIGHTPADDING', (0,0), (-1,-1), 12),
    ]))
    story.append(t_quote)

    doc.build(story, canvasmaker=NumberedCanvas)
    print(f"Successfully generated pitch deck PDF at: {output_path}")

if __name__ == '__main__':
    out_dir = r"e:\30-11-2026"
    pdf_file = os.path.join(out_dir, "DukaanVoice_Pitch_Deck.pdf")
    create_pitch_deck_pdf(pdf_file)
