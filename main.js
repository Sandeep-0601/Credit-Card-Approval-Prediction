/**
 * Credit Card Approval Prediction System - Frontend Controller
 * Author: UI/UX Designer & Senior ML Engineer
 * Designed for: Skill Wallet AI Internship
 */

document.addEventListener("DOMContentLoaded", function () {
    
    // Initialize tooltips
    const tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
    tooltipTriggerList.map(function (tooltipTriggerEl) {
        return new bootstrap.Tooltip(tooltipTriggerEl);
    });

    // Dark Mode Toggle Logic
    const themeToggle = document.getElementById("themeToggle");
    const themeIcon = document.getElementById("themeIcon");
    const htmlElement = document.documentElement;

    // Load saved theme preference
    const savedTheme = localStorage.getItem("theme") || "light";
    htmlElement.setAttribute("data-bs-theme", savedTheme);
    updateThemeIcon(savedTheme);

    themeToggle.addEventListener("click", function () {
        const currentTheme = htmlElement.getAttribute("data-bs-theme");
        const newTheme = currentTheme === "light" ? "dark" : "light";
        htmlElement.setAttribute("data-bs-theme", newTheme);
        localStorage.setItem("theme", newTheme);
        updateThemeIcon(newTheme);
    });

    function updateThemeIcon(theme) {
        if (theme === "dark") {
            themeIcon.className = "fa-solid fa-sun text-warning";
        } else {
            themeIcon.className = "fa-solid fa-moon";
        }
    }

    // Prediction Form Submission Handler
    const form = document.getElementById("creditPredictForm");
    const submitBtn = document.getElementById("submitBtn");
    const normalState = submitBtn.querySelector(".normal-state");
    const loadingState = submitBtn.querySelector(".loading-state");
    const resultCard = document.getElementById("predictionResultCard");
    const historyList = document.getElementById("historyList");

    // Form Reset Button
    const resetFormBtn = document.getElementById("resetFormBtn");
    if (resetFormBtn) {
        resetFormBtn.addEventListener("click", function() {
            form.reset();
            resultCard.classList.add("d-none");
            form.parentElement.parentElement.classList.remove("d-none");
            window.scrollTo({ top: form.offsetTop - 100, behavior: "smooth" });
        });
    }

    form.addEventListener("submit", async function (e) {
        e.preventDefault();
        
        // Bootstrap Validation
        if (!form.checkValidity()) {
            e.stopPropagation();
            form.classList.add("was-validated");
            return;
        }

        // Show spinner & disable submit
        submitBtn.disabled = true;
        normalState.classList.add("d-none");
        loadingState.classList.remove("d-none");

        // Prepare request payload
        const payload = {
            name: document.getElementById("name").value,
            gender: document.getElementById("gender").value,
            age: parseInt(document.getElementById("age").value),
            marital_status: document.getElementById("marital_status").value,
            family_members: parseInt(document.getElementById("family_members").value),
            children: parseInt(document.getElementById("children").value),
            own_car: document.getElementById("own_car").checked ? "Y" : "N",
            own_house: document.getElementById("own_house").checked ? "Y" : "N",
            income: parseFloat(document.getElementById("income").value),
            income_type: document.getElementById("income_type").value,
            employment_years: parseFloat(document.getElementById("employment_years").value),
            education: document.getElementById("education").value,
            occupation: document.getElementById("occupation").value,
            housing_type: document.getElementById("housing_type").value
        };

        try {
            // Simulated minimal latency to make the prediction animation feel deliberate and heavy-duty
            await new Promise(resolve => setTimeout(resolve, 1200));

            const response = await fetch("/api/predict", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });

            if (!response.ok) {
                throw new Error("Prediction API responded with an error.");
            }

            const data = await response.json();
            
            if (data.status === "success") {
                renderPredictionResult(data.prediction);
                saveToHistory(data.prediction, payload.income, payload.employment_years);
            } else {
                alert("Error evaluating credit assessment: " + data.message);
            }

        } catch (error) {
            console.error(error);
            alert("Network error: Could not connect to Credit Analysis services.");
        } finally {
            // Restore button state
            submitBtn.disabled = false;
            normalState.classList.remove("d-none");
            loadingState.classList.add("d-none");
        }
    });

    function renderPredictionResult(pred) {
        const header = document.getElementById("resultHeader");
        const icon = document.getElementById("resultIcon");
        const status = document.getElementById("resultStatus");
        const prob = document.getElementById("resultProbability");
        const probBar = document.getElementById("probabilityBar");
        const risk = document.getElementById("resultRisk");
        const confidence = document.getElementById("resultConfidence");
        const engine = document.getElementById("resultEngine");
        const insightsList = document.getElementById("resultInsights");

        // Setup Approved vs Rejected Layout Characteristics
        if (pred.approved) {
            header.className = "card-header border-0 bg-success text-white text-center py-4";
            icon.className = "fa-regular fa-circle-check fs-1 mb-2";
            status.innerText = "CREDIT APPLICATION APPROVED";
            probBar.className = "progress-bar bg-success";
        } else {
            header.className = "card-header border-0 bg-danger text-white text-center py-4";
            icon.className = "fa-solid fa-circle-xmark fs-1 mb-2";
            status.innerText = "CREDIT APPLICATION REJECTED";
            probBar.className = "progress-bar bg-danger";
        }

        // Set telemetry figures
        prob.innerText = pred.probability + "%";
        probBar.style.width = pred.probability + "%";
        risk.innerText = pred.risk_score + "%";
        confidence.innerText = pred.confidence_score + "%";
        engine.innerText = pred.model_used || "XGBoost";

        // Append insights bullets
        insightsList.innerHTML = "";
        pred.insights.forEach(function (tip) {
            const li = document.createElement("li");
            li.innerText = tip;
            insightsList.appendChild(li);
        });

        // Hide form and animate result view
        form.parentElement.parentElement.classList.add("d-none");
        resultCard.classList.remove("d-none");
        resultCard.className = "card shadow border-0 rounded-4 overflow-hidden mb-5 animated";
        window.scrollTo({ top: resultCard.offsetTop - 100, behavior: "smooth" });
    }

    // Session History Logic
    let historyData = JSON.parse(sessionStorage.getItem("predictionHistory")) || [];
    renderHistory();

    function saveToHistory(pred, income, employmentYears) {
        const record = {
            name: pred.applicant_name,
            income: income,
            employmentYears: employmentYears,
            riskScore: pred.risk_score,
            approved: pred.approved,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        historyData.unshift(record);
        sessionStorage.setItem("predictionHistory", JSON.stringify(historyData));
        renderHistory();
    }

    function renderHistory() {
        if (historyData.length === 0) {
            historyList.innerHTML = `<tr><td colspan="6" class="text-center py-4 text-muted">No assessment records found in current session.</td></tr>`;
            return;
        }

        historyList.innerHTML = "";
        historyData.forEach(function (rec) {
            const tr = document.createElement("tr");
            tr.innerHTML = `
                <td class="fw-semibold text-body">${escapeHTML(rec.name)}</td>
                <td>$${rec.income.toLocaleString()}</td>
                <td>${rec.employmentYears} yrs</td>
                <td><span class="fw-bold text-dark">${rec.riskScore}%</span></td>
                <td>
                    <span class="badge ${rec.approved ? 'bg-success-subtle text-success' : 'bg-danger-subtle text-danger'} px-2.5 py-1 rounded-pill">
                        ${rec.approved ? 'Approved' : 'Rejected'}
                    </span>
                </td>
                <td class="font-monospace text-muted small">${rec.timestamp}</td>
            `;
            historyList.appendChild(tr);
        });
    }

    // Clear history button
    const clearBtn = document.getElementById("clearHistoryBtn");
    if (clearBtn) {
        clearBtn.addEventListener("click", function () {
            historyData = [];
            sessionStorage.removeItem("predictionHistory");
            renderHistory();
        });
    }

    // Download Report Button (CSV Export)
    const downloadReportBtn = document.getElementById("downloadReportBtn");
    if (downloadReportBtn) {
        downloadReportBtn.addEventListener("click", function () {
            if (historyData.length === 0) {
                alert("No prediction records to export. Evaluate an applicant first.");
                return;
            }
            
            // Format into dynamic downloadable CSV content
            let csvContent = "data:text/csv;charset=utf-8,";
            csvContent += "Applicant Name,Annual Income (USD),Employment Tenure (Years),Risk Score,Approval Verdict,Timestamp\n";
            
            historyData.forEach(function (rec) {
                const verdict = rec.approved ? "APPROVED" : "REJECTED";
                csvContent += `"${rec.name}",${rec.income},${rec.employmentYears},${rec.riskScore}%,${verdict},"${rec.timestamp}"\n`;
            });

            const encodedUri = encodeURI(csvContent);
            const link = document.createElement("a");
            link.setAttribute("href", encodedUri);
            link.setAttribute("download", `Credit_Approval_Report_${new Date().toISOString().slice(0,10)}.csv`);
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        });
    }

    function escapeHTML(str) {
        return str.replace(/[&<>'"]/g, 
            tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag)
        );
    }

    // Load Charts dynamically on Analytics Tab activation
    const tabEl = document.getElementById("dashboard-tab");
    if (tabEl) {
        tabEl.addEventListener("shown.bs.tab", function () {
            loadAnalyticsCharts();
        });
    }

    let chartsInitialized = false;
    async function loadAnalyticsCharts() {
        if (chartsInitialized) return;
        
        try {
            const res = await fetch("/api/dashboard-stats");
            const data = await res.json();
            
            // Render Gender Demographics (Pie Chart)
            const genderCtx = document.getElementById("genderChart").getContext("2d");
            new Chart(genderCtx, {
                type: "pie",
                data: {
                    labels: data.demographics.gender_labels,
                    datasets: [{
                        data: data.demographics.gender_counts,
                        backgroundColor: ["#0d6efd", "#0dcaf0"]
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { position: "bottom" } }
                }
            });

            // Render Education Demographics (Doughnut Chart)
            const eduCtx = document.getElementById("educationChart").getContext("2d");
            new Chart(eduCtx, {
                type: "doughnut",
                data: {
                    labels: data.demographics.education_labels,
                    datasets: [{
                        data: data.demographics.education_counts,
                        backgroundColor: ["#0d6efd", "#6610f2", "#6f42c1", "#d63384", "#fd7e14"]
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { position: "bottom" } }
                }
            });

            // Average Income by Career/Occupation Field
            const incomeCtx = document.getElementById("incomeOccupationChart").getContext("2d");
            new Chart(incomeCtx, {
                type: "bar",
                data: {
                    labels: data.demographics.occupation_labels,
                    datasets: [{
                        label: "Average Income ($)",
                        data: [185000, 240000, 140000, 310000, 115000, 160000],
                        backgroundColor: "rgba(13, 110, 253, 0.85)",
                        borderRadius: 6
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: {
                        y: { beginAtZero: true, ticks: { callback: value => "$" + value.toLocaleString() } }
                    }
                }
            });

            chartsInitialized = true;
        } catch (error) {
            console.error("Could not fetch analytics payload:", error);
        }
    }

});
