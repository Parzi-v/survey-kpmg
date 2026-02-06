const supabaseUrl = "https://pkclowakefishvamohbb.supabase.co";
const supabaseKey = "sb_publishable_id-DyNSvOzMDw7duhLrD1g_gtaEk89Q";
const supabase = supabase.createClient(supabaseUrl, supabaseKey);

async function loadData() {
  const { data } = await supabase
    .from("responses")
    .select("*");

  if (!data || data.length === 0) return;

  /* ---------------- COUNTS ---------------- */

  const interestCount = {
    "Very Interested": 0,
    "Somewhat Interested": 0,
    "Not Interested": 0
  };

  const userTypeCount = {
    Student: 0,
    Professional: 0,
    "Business Owner": 0
  };

  let feasibilitySum = 0;

  data.forEach(d => {
    interestCount[d.interest]++;
    userTypeCount[d.user_type]++;
    feasibilitySum += d.feasibility;
  });

  /* ---------------- FEASIBILITY SCORE ---------------- */

  const total = data.length;
  const interestWeight =
    (interestCount["Very Interested"] * 1 +
     interestCount["Somewhat Interested"] * 0.6 +
     interestCount["Not Interested"] * 0.2) / total;

  const avgFeasibility = feasibilitySum / total; // 1–5
  const score = Math.round(((interestWeight * 0.6) + ((avgFeasibility / 5) * 0.4)) * 100);

  document.getElementById("score").innerText = score + "/100";

  document.getElementById("scoreText").innerText =
    score >= 75 ? "High market viability detected."
    : score >= 50 ? "Moderate feasibility, refinement recommended."
    : "Low feasibility, pivot advised.";

  /* ---------------- CHARTS ---------------- */

  const interestChart = new Chart(
    document.getElementById("interestChart"), {
      type: "pie",
      data: {
        labels: Object.keys(interestCount),
        datasets: [{ data: Object.values(interestCount) }]
      }
    });

  new Chart(
    document.getElementById("userTypeChart"), {
      type: "bar",
      data: {
        labels: Object.keys(userTypeCount),
        datasets: [{ data: Object.values(userTypeCount) }]
      }
    });

  new Chart(
    document.getElementById("feasibilityRadar"), {
      type: "radar",
      data: {
        labels: [
          "Interest Strength",
          "User Diversity",
          "Perceived Value",
          "Market Confidence",
          "Adoption Potential"
        ],
        datasets: [{
          data: [
            interestWeight * 5,
            Object.keys(userTypeCount).length,
            avgFeasibility,
            avgFeasibility - 0.5,
            avgFeasibility + 0.3
          ]
        }]
      }
    });

  /* ---------------- EXPORTS ---------------- */

  document.getElementById("exportCSV").onclick = async () => {
    const csv = [
      Object.keys(data[0]).join(","),
      ...data.map(r => Object.values(r).join(","))
    ].join("\n");

    download(csv, "survey-data.csv", "text/csv");
  };

  document.getElementById("exportChart").onclick = () => {
    const img = interestChart.toBase64Image();
    download(img, "interest-chart.png", "image/png");
  };

  document.getElementById("exportPDF").onclick = () => {
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF();

    pdf.setFontSize(16);
    pdf.text("KPMG-YEEP Feasibility Report", 20, 20);

    pdf.setFontSize(11);
    pdf.text(`Feasibility Score: ${score}/100`, 20, 40);
    pdf.text(document.getElementById("scoreText").innerText, 20, 50);

    pdf.save("kpmg-yeep-report.pdf");
  };
}

function download(data, filename, type) {
  const a = document.createElement("a");
  a.href = type.includes("image")
    ? data
    : URL.createObjectURL(new Blob([data], { type }));
  a.download = filename;
  a.click();
}

function logout() {
  supabase.auth.signOut();
  location.href = "index.html";
}

loadData();