from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas
from reportlab.lib.units import mm
from reportlab.lib import colors
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.utils import ImageReader

from num2words import num2words
from decimal import Decimal, ROUND_HALF_UP
import os


# =====================================
# BASE DIRECTORY
# =====================================

BASE_DIR = os.path.abspath(
    os.path.join(os.path.dirname(__file__), "..", "..")
)


# =====================================
# TAMIL FONT
# =====================================

FONT_PATH = os.path.join(
    BASE_DIR,
    "fonts",
    "NotoSansTamil-Regular.ttf"
)

if not os.path.exists(FONT_PATH):
    raise FileNotFoundError(
        f"Tamil font not found: {FONT_PATH}"
    )

if "TamilFont" not in pdfmetrics.getRegisteredFontNames():
    pdfmetrics.registerFont(
        TTFont("TamilFont", FONT_PATH)
    )


# =====================================
# KARUPPASAMY PHOTO
# =====================================

IMAGE_PATH = os.path.join(
    BASE_DIR,
    "images",
    "karuppasamy.jpg"
)


# =====================================
# AMOUNT IN WORDS
# =====================================

def amount_in_words(amount):

    amount = Decimal(str(amount)).quantize(
        Decimal("0.01"),
        rounding=ROUND_HALF_UP
    )

    rupees = int(amount)

    paise = int(
        (amount - Decimal(rupees)) * 100
    )

    words = num2words(
        rupees,
        lang="en_IN"
    ).title()

    if paise > 0:

        paise_words = num2words(
            paise,
            lang="en_IN"
        ).title()

        return (
            f"{words} Rupees and "
            f"{paise_words} Paise Only"
        )

    return f"{words} Rupees Only"


# =====================================
# GENERATE DONATION RECEIPT
# =====================================

def generate_donation_receipt(donation):

    RECEIPT_DIR = os.path.join(
        BASE_DIR,
        "receipts"
    )

    os.makedirs(
        RECEIPT_DIR,
        exist_ok=True
    )

    filename = (
        f"receipt_{donation.receipt_number}.pdf"
    )

    file_path = os.path.join(
        RECEIPT_DIR,
        filename
    )

    pdf = canvas.Canvas(
        file_path,
        pagesize=A4
    )

    width, height = A4


    # =================================
    # BORDER
    # =================================

    pdf.setStrokeColor(colors.darkgreen)
    pdf.setLineWidth(2)

    pdf.rect(
        15 * mm,
        15 * mm,
        width - 30 * mm,
        height - 30 * mm
    )


    # =================================
    # KARUPPASAMY PHOTO
    # =================================

    if os.path.exists(IMAGE_PATH):

        pdf.drawImage(
            ImageReader(IMAGE_PATH),
            width / 2 - 14 * mm,
            height - 48 * mm,
            width=28 * mm,
            height=32 * mm,
            preserveAspectRatio=True,
            anchor="c",
            mask="auto"
        )

    else:
        print("WARNING: Karuppasamy photo not found!")


    # =================================
    # TAMIL TEMPLE NAME
    # =================================

    pdf.setFont("TamilFont", 18)

    pdf.drawCentredString(
        width / 2,
        height - 57 * mm,
        "கோட்டைவாசல் கருப்பசாமி திருக்கோவில்",
        shaping=True
    )


    # =================================
    # ENGLISH TEMPLE NAME
    # =================================

    pdf.setFont("Helvetica-Bold", 15)

    pdf.drawCentredString(
        width / 2,
        height - 66 * mm,
        "KOTTAIVASAL KARUPPASAMY TEMPLE"
    )

    pdf.setFont("Helvetica", 11)

    pdf.drawCentredString(
        width / 2,
        height - 73 * mm,
        "Idaikal, Tenkasi, Tamil Nadu"
    )


    # =================================
    # DIVIDER
    # =================================

    pdf.setStrokeColor(colors.grey)

    pdf.line(
        25 * mm,
        height - 79 * mm,
        width - 25 * mm,
        height - 79 * mm
    )


    # =================================
    # TAMIL RECEIPT TITLE
    # =================================

    pdf.setFont("TamilFont", 16)

    pdf.drawCentredString(
        width / 2,
        height - 88 * mm,
        "நன்கொடை ரசீது",
        shaping=True
    )


    # =================================
    # ENGLISH RECEIPT TITLE
    # =================================

    pdf.setFont("Helvetica-Bold", 16)

    pdf.drawCentredString(
        width / 2,
        height - 96 * mm,
        "DONATION RECEIPT"
    )


    # =================================
    # DONATION DETAILS
    # =================================

    details = [

        ("Receipt Number", donation.receipt_number),

        (
            "Date",
            donation.created_at.strftime("%d-%m-%Y")
            if donation.created_at else ""
        ),

        ("Donor Name", donation.donor_name),

        ("Mobile Number", donation.mobile_number),

        ("Donation Category", donation.donation_category),

        ("Payment Mode", donation.payment_mode),

        ("Amount", f"Rs. {donation.amount}"),

        ("Amount in Words", amount_in_words(donation.amount))

    ]

    y = height - 113 * mm

    for label, value in details:

        pdf.setFont(
            "Helvetica-Bold",
            11
        )

        pdf.drawString(
            30 * mm,
            y,
            label
        )

        pdf.setFont(
            "Helvetica",
            10
        )

        pdf.drawString(
            85 * mm,
            y,
            str(value)
        )

        y -= 13 * mm


    # =================================
    # TAMIL THANK YOU
    # =================================

    pdf.setFont("TamilFont", 12)

    pdf.drawCentredString(
        width / 2,
        58 * mm,
        "உங்கள் நன்கொடைக்கு நன்றி!",
        shaping=True
    )


    # =================================
    # SIGNATURE
    # =================================

    pdf.setFont("Helvetica-Bold", 11)

    pdf.drawString(
        30 * mm,
        45 * mm,
        "Authorized Signature"
    )

    pdf.line(
        30 * mm,
        40 * mm,
        80 * mm,
        40 * mm
    )


    # =================================
    # FOOTER
    # =================================

    pdf.setFont("Helvetica-Oblique", 10)

    pdf.drawCentredString(
        width / 2,
        25 * mm,
        "Thank you for your generous contribution!"
    )


    # =================================
    # SAVE PDF
    # =================================

    pdf.save()

    return file_path