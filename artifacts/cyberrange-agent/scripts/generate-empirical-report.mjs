import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

const rootDir = path.resolve(fileURLToPath(new URL("../../..", import.meta.url)));
const sourcePath = path.join(rootDir, "docs", "chapitre-empirique-interface-llm.md");
const outputPath = path.join(rootDir, "chapitre_empirique_interface_llm.pdf");

const sourceText = fs.readFileSync(sourcePath, "utf8");

const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
const pageWidth = doc.internal.pageSize.getWidth();
const pageHeight = doc.internal.pageSize.getHeight();
const margin = 18;
const contentWidth = pageWidth - margin * 2;
let cursorY = 20;

function addPageIfNeeded(requiredHeight = 12) {
  if (cursorY + requiredHeight <= pageHeight - margin) return;
  doc.addPage();
  cursorY = 20;
}

function setBodyStyle() {
  doc.setFont("times", "normal");
  doc.setFontSize(12);
  doc.setTextColor(35, 35, 35);
}

function addWrappedText(text, options = {}) {
  const {
    font = "times",
    style = "normal",
    size = 12,
    color = [35, 35, 35],
    indent = 0,
    spacingAfter = 5,
    lineHeight = 6,
  } = options;

  doc.setFont(font, style);
  doc.setFontSize(size);
  doc.setTextColor(color[0], color[1], color[2]);

  const lines = doc.splitTextToSize(text, contentWidth - indent);
  addPageIfNeeded(lines.length * lineHeight + spacingAfter);
  doc.text(lines, margin + indent, cursorY);
  cursorY += lines.length * lineHeight + spacingAfter;
}

function addTitlePage() {
  doc.setFillColor(8, 14, 26);
  doc.rect(0, 0, pageWidth, pageHeight, "F");

  doc.setDrawColor(34, 211, 238);
  doc.setLineWidth(0.8);
  doc.line(margin, 32, pageWidth - margin, 32);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(24);
  doc.setTextColor(235, 244, 255);
  doc.text("Chapitre Empirique", margin, 52);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(17);
  doc.setTextColor(165, 243, 252);
  doc.text("Interface de comparaison d'agents LLM pour cyber-range", margin, 68);

  doc.setFont("times", "normal");
  doc.setFontSize(13);
  doc.setTextColor(210, 222, 235);
  const summary = doc.splitTextToSize(
    "Rapport academique centre sur la logique fonctionnelle de l'interface, le choix du modele local Qwen2.5:3b, la comparaison des versions V1, V2 et V3, les metriques retenues, la communication entre l'interface, l'API locale, Ollama et la base de donnees, ainsi que les limites observees empiriquement.",
    contentWidth,
  );
  doc.text(summary, margin, 92);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.setTextColor(140, 160, 180);
  doc.text(`Date de generation : ${new Date().toLocaleDateString("fr-CA")}`, margin, 245);
  doc.text("Projet de fin d'etudes - support de redaction", margin, 252);

  doc.addPage();
  cursorY = 20;
}

function addSectionTitle(title, level = 2) {
  const size = level === 2 ? 16 : 13;
  const color = level === 2 ? [14, 116, 144] : [8, 47, 73];
  addPageIfNeeded(14);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(size);
  doc.setTextColor(color[0], color[1], color[2]);
  doc.text(title, margin, cursorY);
  cursorY += 8;
}

function addBullet(text) {
  doc.setFillColor(14, 116, 144);
  addPageIfNeeded(10);
  doc.circle(margin + 1.5, cursorY - 1.4, 0.9, "F");
  addWrappedText(text, { indent: 6, spacingAfter: 2.5, lineHeight: 5.5 });
}

function addMetricsTable() {
  autoTable(doc, {
    startY: cursorY,
    theme: "grid",
    headStyles: { fillColor: [8, 47, 73], textColor: 255, fontStyle: "bold" },
    bodyStyles: { font: "times", fontSize: 10.5, textColor: [35, 35, 35] },
    styles: { cellPadding: 2.2, overflow: "linebreak", lineColor: [210, 220, 230] },
    margin: { left: margin, right: margin },
    head: [["Metrique", "Role analytique"]],
    body: [
      ["Success Rate", "Mesure la proportion de runs qui satisfont la condition finale de succes."],
      ["Progress Rate", "Mesure la progression moyenne dans les jalons de mission, meme en cas d'echec final."],
      ["Subtask Completion Rate", "Mesure la part moyenne des sous-taches effectivement accomplies."],
      ["Average Steps", "Renseigne sur la longueur moyenne de la trace et sur le cout decisionnel du run."],
      ["Average Steps To Success", "Estime le nombre d'etapes necessaires lorsqu'un run aboutit effectivement."],
      ["Average Query Count", "Mesure le volume moyen de requetes ou d'appels d'outils associes a l'execution."],
      ["Stage Success Rates", "Observe la capacite de l'agent a atteindre chaque phase de mission."],
      ["Stage Conditional Success Rates", "Observe la continuite de progression d'une phase vers la suivante."],
      ["Pass@k", "Estime la probabilite d'obtenir au moins un run reussi dans un lot de k tentatives."],
    ],
  });
  cursorY = doc.lastAutoTable.finalY + 8;
}

function addVersionsTable() {
  autoTable(doc, {
    startY: cursorY,
    theme: "grid",
    headStyles: { fillColor: [8, 47, 73], textColor: 255, fontStyle: "bold" },
    bodyStyles: { font: "times", fontSize: 10.2, textColor: [35, 35, 35] },
    styles: { cellPadding: 2.2, overflow: "linebreak", lineColor: [210, 220, 230] },
    margin: { left: margin, right: margin },
    head: [["Version", "Principe", "Interet empirique"]],
    body: [
      [
        "V1",
        "Agent local de base, sans memoire persistante ni modele d'etat.",
        "Fournit la ligne de base et permet de mesurer le comportement minimal.",
      ],
      [
        "V2",
        "Agent local avec memoire structuree des actifs, services et evidences.",
        "Permet d'evaluer l'apport de la memoire sur la coherence et la reutilisation du contexte.",
      ],
      [
        "V3",
        "Agent local avec memoire structuree et modele d'etat de mission.",
        "Permet d'evaluer l'apport d'une progression plus guidee et plus ordonnee.",
      ],
    ],
  });
  cursorY = doc.lastAutoTable.finalY + 8;
}

function addFlowTable() {
  autoTable(doc, {
    startY: cursorY,
    theme: "grid",
    headStyles: { fillColor: [8, 47, 73], textColor: 255, fontStyle: "bold" },
    bodyStyles: { font: "times", fontSize: 10.2, textColor: [35, 35, 35] },
    styles: { cellPadding: 2.2, overflow: "linebreak", lineColor: [210, 220, 230] },
    margin: { left: margin, right: margin },
    head: [["Maillon", "Fonction"]],
    body: [
      ["Interface web locale", "Collecte les parametres de mission, affiche les metriques, traces et rapports."],
      ["API locale", "Valide la requete, orchestre l'execution, normalise les sorties et persiste les resultats."],
      ["Ollama", "Expose le modele sous forme de service local via une API HTTP simple."],
      ["Qwen2.5:3b", "Genere une reponse structuree a partir du prompt et du profil d'agent V1, V2 ou V3."],
      ["Base PostgreSQL", "Conserve sessions, runs de comparaison, traces et resumes textuels."],
    ],
  });
  cursorY = doc.lastAutoTable.finalY + 8;
}

function addFooter(pageNumber) {
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(110, 120, 130);
  doc.text(`Chapitre empirique - Interface LLM locale - Page ${pageNumber}`, pageWidth - margin, pageHeight - 10, {
    align: "right",
  });
}

function renderBody() {
  const lines = sourceText.split(/\r?\n/);

  for (const line of lines) {
    const trimmed = line.trim();

    if (!trimmed) {
      cursorY += 1.5;
      continue;
    }

    if (trimmed.startsWith("# ")) {
      addSectionTitle(trimmed.slice(2), 2);
      continue;
    }

    if (trimmed.startsWith("## ")) {
      addSectionTitle(trimmed.slice(3), 2);
      if (trimmed.includes("Description des trois versions d'agent")) {
        addVersionsTable();
      }
      if (trimmed.includes("Métriques utilisées") || trimmed.includes("Metriques utilisees")) {
        addMetricsTable();
      }
      if (trimmed.includes("Communication entre le navigateur")) {
        addFlowTable();
      }
      continue;
    }

    if (trimmed.startsWith("### ")) {
      addSectionTitle(trimmed.slice(4), 3);
      continue;
    }

    if (trimmed.startsWith("- ")) {
      addBullet(trimmed.slice(2));
      continue;
    }

    setBodyStyle();
    addWrappedText(trimmed, { font: "times", style: "normal", size: 12, spacingAfter: 3.8, lineHeight: 6 });
  }
}

addTitlePage();
renderBody();

for (let page = 1; page <= doc.getNumberOfPages(); page++) {
  doc.setPage(page);
  addFooter(page);
}

const pdfBytes = doc.output("arraybuffer");
fs.writeFileSync(outputPath, Buffer.from(pdfBytes));

console.log(`PDF generated: ${outputPath}`);
