// ------------------------------
// Supabase Setup
// ------------------------------
const supabaseUrl = "https://pkclowakefishvamohbb.supabase.co";
const supabaseKey = "sb_publishable_id-DyNSvOzMDw7duhLrD1g_gtaEk89Q";
const supabase = supabase.createClient(supabaseUrl, supabaseKey);

// ------------------------------
// Form Submission
// ------------------------------
const form = document.getElementById("surveyForm");

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  // ------------------------------
  // Collect Security Features (checkboxes)
  // ------------------------------
  const security_features = Array.from(
    form.querySelectorAll('input[name="security_features"]:checked')
  ).map(el => el.value);

  // ------------------------------
  // Prepare Security Answers JSON
  // ------------------------------
  const security_answers = {
    security_system: form.security_system.value,
    security_type: form.security_type.value || null,
    security_satisfaction: form.security_satisfaction.value ? parseInt(form.security_satisfaction.value) : null,
    security_incidents: form.security_incidents.value,
    security_incident_count: form.security_incident_count.value ? parseInt(form.security_incident_count.value) : null,
    security_concern: form.security_concern.value,
    security_features,
    security_importance: form.security_importance.value,
    payment_willingness: form.payment_willingness.value,
    payment_type: form.payment_type.value,
    buy_within_6months: form.buy_within_6months.value,
    trust_factors: form.trust_factors.value || null,
    additional_comments: form.additional_comments.value || null
  };

  // ------------------------------
  // Insert into Supabase
  // ------------------------------
  const { data, error } = await supabase.from("responses").insert([{
    company_name: form.company.value,
    respondent_name: form.name.value || null,
    position: form.position.value,
    industry: form.industry.value,
    interest: form.interest.value,
    user_type: form.user_type.value,
    feasibility: parseInt(form.feasibility.value),
    security_answers
  }]);

  // ------------------------------
  // Feedback
  // ------------------------------
  if (error) {
    alert("Submission failed: " + error.message);
    console.error(error);
  } else {
    alert("Response recorded successfully!");
    form.reset();
  }
});