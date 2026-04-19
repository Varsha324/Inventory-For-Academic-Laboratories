import jsPDF from "jspdf";

// ================================================
// generateSlip(loan)
// Call this with a loan object from your API.
// Triggers an instant browser download.
// ================================================

export const generateSlip = (loan) => {

  const doc = new jsPDF({ unit: "mm", format: "a4" });

  const PAGE_W = 210;
  const MARGIN = 20;
  const CONTENT_W = PAGE_W - MARGIN * 2;

  // ── colour palette ──────────────────────────────
  const INDIGO   = [49,  46, 129];   // sidebar colour
  const INDIGO_LT= [238, 237, 254];
  const DARK     = [15,  23,  42];
  const MUTED    = [100, 116, 139];
  const WHITE    = [255, 255, 255];
  const GREEN    = [22, 163, 74];
  const RED      = [220, 38, 38];

  // ── helpers ─────────────────────────────────────
  const setFont = (size, weight = "normal", color = DARK) => {
    doc.setFontSize(size);
    doc.setFont("helvetica", weight);
    doc.setTextColor(...color);
  };

  const line = (y, color = [226, 232, 240]) => {
    doc.setDrawColor(...color);
    doc.setLineWidth(0.3);
    doc.line(MARGIN, y, PAGE_W - MARGIN, y);
  };

  const rect = (x, y, w, h, fillColor, radius = 3) => {
    doc.setFillColor(...fillColor);
    doc.setDrawColor(...fillColor);
    doc.roundedRect(x, y, w, h, radius, radius, "F");
  };

  const labelValue = (label, value, x, y, valueColor = DARK) => {
    setFont(8, "normal", MUTED);
    doc.text(label.toUpperCase(), x, y);
    setFont(10, "bold", valueColor);
    doc.text(String(value || "—"), x, y + 5);
  };

  // ── format date ──────────────────────────────────
  const fmt = (d) => {
    if (!d) return "—";
    return new Date(d).toLocaleDateString("en-IN", {
      day: "2-digit", month: "short", year: "numeric",
    });
  };

  // ── data ─────────────────────────────────────────
  const {
    componentName = "—",
    quantity      = "—",
    category      = "—",
    student       = {},
    borrowDate,
    dueDate,
    allocatedDate,
    allocatedTime,
    status        = "Approved",
    notes,
    _id,
  } = loan;

  const {
    fullName       = "—",
    registerNumber = "—",
    department     = "—",
    year           = "—",
    email          = "—",
  } = student;

  // ════════════════════════════════════════════════
  // HEADER BAND
  // ════════════════════════════════════════════════
  rect(0, 0, PAGE_W, 42, INDIGO, 0);

  // Logo circle
  doc.setFillColor(...WHITE);
  doc.circle(MARGIN + 8, 18, 8, "F");
  setFont(10, "bold", INDIGO);
  doc.text("L", MARGIN + 5.5, 21);

  // Title
  setFont(18, "bold", WHITE);
  doc.text("LabStock", MARGIN + 20, 16);
  setFont(9, "normal", [199, 210, 254]);
  doc.text("Electronics Lab Inventory System", MARGIN + 20, 23);

  // Slip label (right side)
  setFont(9, "normal", [199, 210, 254]);
  doc.text("BORROW SLIP", PAGE_W - MARGIN, 14, { align: "right" });
  setFont(8, "normal", [165, 180, 252]);
  doc.text(`Slip ID: ${String(_id).slice(-8).toUpperCase()}`, PAGE_W - MARGIN, 20, { align: "right" });

  // Status badge
  const statusColor = status === "Returned" ? GREEN : status === "Approved" ? [37, 99, 235] : RED;
  rect(PAGE_W - MARGIN - 28, 25, 28, 10, statusColor, 5);
  setFont(8, "bold", WHITE);
  doc.text(status.toUpperCase(), PAGE_W - MARGIN - 14, 31.5, { align: "center" });

  // Generated date
  setFont(7, "normal", [165, 180, 252]);
  doc.text(`Generated: ${fmt(new Date())}`, MARGIN + 20, 35);

  // ════════════════════════════════════════════════
  // STUDENT SECTION
  // ════════════════════════════════════════════════
  let y = 56;

  setFont(9, "bold", INDIGO);
  doc.text("STUDENT INFORMATION", MARGIN, y);
  line(y + 3, [203, 213, 225]);
  y += 10;

  // Avatar circle
  doc.setFillColor(...INDIGO_LT);
  doc.circle(MARGIN + 8, y + 6, 8, "F");
  setFont(9, "bold", INDIGO);
  const initials = fullName.split(" ").slice(0, 2).map(w => w[0] || "").join("").toUpperCase();
  doc.text(initials, MARGIN + 8, y + 9, { align: "center" });

  // Student details in 2 columns
  const col1 = MARGIN + 22;
  const col2 = MARGIN + 90;

  labelValue("Full Name",        fullName,       col1, y + 3);
  labelValue("Register Number",  registerNumber, col2, y + 3);
  y += 16;
  labelValue("Department",       department,     col1, y);
  labelValue("Year",             year,           col2, y);
  y += 14;
  labelValue("Email",            email,          col1, y);
  y += 14;

  // ════════════════════════════════════════════════
  // COMPONENT SECTION
  // ════════════════════════════════════════════════
  line(y, [203, 213, 225]);
  y += 8;

  setFont(9, "bold", INDIGO);
  doc.text("COMPONENT DETAILS", MARGIN, y);
  line(y + 3, [203, 213, 225]);
  y += 10;

  // Component highlight box
  rect(MARGIN, y, CONTENT_W, 26, INDIGO_LT, 4);

  setFont(13, "bold", INDIGO);
  doc.text(componentName, MARGIN + 8, y + 10);

  setFont(9, "normal", MUTED);
  doc.text(`Category: ${category}`, MARGIN + 8, y + 18);

  // Quantity badge
  rect(PAGE_W - MARGIN - 36, y + 5, 36, 16, INDIGO, 4);
  setFont(7, "normal", [199, 210, 254]);
  doc.text("QUANTITY", PAGE_W - MARGIN - 18, y + 10, { align: "center" });
  setFont(14, "bold", WHITE);
  doc.text(String(quantity), PAGE_W - MARGIN - 18, y + 18, { align: "center" });

  y += 34;

  // ════════════════════════════════════════════════
  // DATES SECTION
  // ════════════════════════════════════════════════
  line(y, [203, 213, 225]);
  y += 8;

  setFont(9, "bold", INDIGO);
  doc.text("DATES & COLLECTION", MARGIN, y);
  line(y + 3, [203, 213, 225]);
  y += 10;

  // 4 date chips
  const chipW = (CONTENT_W - 9) / 4;
  const chips = [
    { label: "Borrow Date",      value: fmt(borrowDate)    },
    { label: "Due Date",         value: fmt(dueDate)       },
    { label: "Collection Date",  value: fmt(allocatedDate) },
    { label: "Collection Time",  value: allocatedTime || "—" },
  ];

  chips.forEach((chip, i) => {
    const cx = MARGIN + i * (chipW + 3);
    rect(cx, y, chipW, 20, [248, 250, 252], 3);
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.3);
    doc.roundedRect(cx, y, chipW, 20, 3, 3, "S");

    setFont(7, "normal", MUTED);
    doc.text(chip.label.toUpperCase(), cx + chipW / 2, y + 7, { align: "center" });
    setFont(9, "bold", DARK);
    doc.text(chip.value, cx + chipW / 2, y + 14, { align: "center" });
  });

  y += 28;

  // ════════════════════════════════════════════════
  // NOTES (if any)
  // ════════════════════════════════════════════════
  if (notes) {
    line(y, [203, 213, 225]);
    y += 8;

    setFont(9, "bold", INDIGO);
    doc.text("NOTES", MARGIN, y);
    y += 6;

    rect(MARGIN, y, CONTENT_W, 14, [255, 251, 235], 3);
    doc.setDrawColor(253, 230, 138);
    doc.setLineWidth(0.3);
    doc.roundedRect(MARGIN, y, CONTENT_W, 14, 3, 3, "S");

    setFont(9, "normal", [146, 64, 14]);
    doc.text(`"${notes}"`, MARGIN + 5, y + 9);

    y += 22;
  }

  // ════════════════════════════════════════════════
  // SIGNATURE SECTION
  // ════════════════════════════════════════════════
  y = Math.max(y, 220);  // push to near bottom if content is short

  line(y, [203, 213, 225]);
  y += 10;

  // Two signature boxes
  const sigW = (CONTENT_W - 10) / 2;

  rect(MARGIN, y, sigW, 28, [248, 250, 252], 3);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(MARGIN, y, sigW, 28, 3, 3, "S");
  setFont(7, "normal", MUTED);
  doc.text("STUDENT SIGNATURE", MARGIN + sigW / 2, y + 22, { align: "center" });
  doc.line(MARGIN + 8, y + 19, MARGIN + sigW - 8, y + 19);

  rect(MARGIN + sigW + 10, y, sigW, 28, [248, 250, 252], 3);
  doc.roundedRect(MARGIN + sigW + 10, y, sigW, 28, 3, 3, "S");
  setFont(7, "normal", MUTED);
  doc.text("LAB IN-CHARGE SIGNATURE", MARGIN + sigW + 10 + sigW / 2, y + 22, { align: "center" });
  doc.line(MARGIN + sigW + 18, y + 19, MARGIN + sigW * 2 + 2, y + 19);

  y += 36;

  // ════════════════════════════════════════════════
  // FOOTER
  // ════════════════════════════════════════════════
  rect(0, 285, PAGE_W, 12, INDIGO, 0);
  setFont(7, "normal", [199, 210, 254]);
  doc.text(
    "This is an auto-generated slip. Please carry this during component collection.",
    PAGE_W / 2, 292,
    { align: "center" }
  );

  // ── save ─────────────────────────────────────────
  const fileName = `BorrowSlip_${registerNumber}_${componentName.replace(/\s+/g, "_")}.pdf`;
  doc.save(fileName);
};
