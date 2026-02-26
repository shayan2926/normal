const faqData = [
  {
    category: "Deadlines",
    question: "When is the application deadline for Fall 2026?",
    answer: "Priority deadline is March 30, 2026. Final deadline is May 15, 2026."
  },
  {
    category: "Documents",
    question: "Which documents are mandatory at first submission?",
    answer: "Academic transcripts, valid ID/passport, statement of purpose, and one recommendation."
  },
  {
    category: "Scholarships",
    question: "Can I apply for scholarships after admission?",
    answer: "Merit scholarship consideration is automatic, but need-based aid forms are accepted until July 10, 2026."
  },
  {
    category: "International",
    question: "What English proficiency score is accepted?",
    answer: "IELTS 6.5+, TOEFL iBT 88+, or equivalent test accepted by the university."
  },
  {
    category: "Documents",
    question: "Do I need notarized transcripts during online application?",
    answer: "No, scanned copies are enough initially. Notarized copies are needed only after acceptance."
  },
  {
    category: "Deadlines",
    question: "How long does the decision process take?",
    answer: "Most applications receive a decision in 3 to 5 weeks after all documents are complete."
  }
];

const statusData = {
  UA2026001: {
    name: "Aisha Rahman",
    email: "aisha.rahman@email.com",
    program: "BSc Computer Science",
    status: "Under Review",
    submittedOn: "2026-01-18",
    updatedOn: "2026-02-20",
    stepsComplete: 2
  },
  UA2026002: {
    name: "Daniel Cruz",
    email: "daniel.cruz@email.com",
    program: "MSc Data Science",
    status: "Interview Scheduled",
    submittedOn: "2026-01-12",
    updatedOn: "2026-02-22",
    stepsComplete: 3
  },
  UA2026003: {
    name: "Nora Patel",
    email: "nora.patel@email.com",
    program: "MBA Global Management",
    status: "Offer Released",
    submittedOn: "2025-12-28",
    updatedOn: "2026-02-10",
    stepsComplete: 4
  }
};

const journeySteps = [
  "Application Received",
  "Document Verification",
  "Academic Review",
  "Interview / Decision",
  "Offer & Enrollment"
];

const ticketStorageKey = "northbridge-admission-tickets";
const seedTickets = [
  {
    id: "Q-2026-3412",
    name: "Maria Khan",
    email: "maria.khan@email.com",
    type: "Scholarship",
    program: "BBA Business Analytics",
    message: "Can I submit SAT score after application?",
    status: "Open",
    createdOn: "2026-02-18"
  },
  {
    id: "Q-2026-3568",
    name: "Liam Chen",
    email: "liam.chen@email.com",
    type: "Documents",
    program: "MSc Data Science",
    message: "Should recommendation letters be uploaded directly by referees?",
    status: "In Progress",
    createdOn: "2026-02-22"
  }
];

function formatDateLabel(dateString) {
  return new Date(dateString).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric"
  });
}

function getStatusPillClass(status) {
  if (status.toLowerCase().includes("offer")) {
    return "ok";
  }
  if (status.toLowerCase().includes("under") || status.toLowerCase().includes("progress")) {
    return "wait";
  }
  return "alert";
}

function getTickets() {
  const stored = localStorage.getItem(ticketStorageKey);
  if (!stored) {
    localStorage.setItem(ticketStorageKey, JSON.stringify(seedTickets));
    return [...seedTickets];
  }
  try {
    return JSON.parse(stored);
  } catch (_error) {
    localStorage.setItem(ticketStorageKey, JSON.stringify(seedTickets));
    return [...seedTickets];
  }
}

function saveTickets(tickets) {
  localStorage.setItem(ticketStorageKey, JSON.stringify(tickets));
}

function initHome() {
  const dateLabel = document.getElementById("todayLabel");
  const statPrograms = document.getElementById("statPrograms");
  const statFaqs = document.getElementById("statFaqs");
  const faqSearch = document.getElementById("faqSearch");
  const faqList = document.getElementById("faqList");
  const chips = Array.from(document.querySelectorAll(".chip"));

  if (!dateLabel || !statPrograms || !statFaqs || !faqSearch || !faqList || !chips.length) {
    return;
  }

  let activeCategory = "All";

  dateLabel.textContent = `Updated: ${new Date().toLocaleString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric"
  })}`;
  statPrograms.textContent = "42";
  statFaqs.textContent = String(faqData.length);

  function renderFaqs() {
    const query = faqSearch.value.trim().toLowerCase();
    const filtered = faqData.filter((item) => {
      const inCategory = activeCategory === "All" || item.category === activeCategory;
      const inText = !query ||
        item.question.toLowerCase().includes(query) ||
        item.answer.toLowerCase().includes(query);
      return inCategory && inText;
    });

    if (!filtered.length) {
      faqList.innerHTML = `<div class="empty-state">No FAQ matched your search.</div>`;
      return;
    }

    faqList.innerHTML = filtered
      .map((item) => {
        return `
          <article class="faq-item">
            <p class="faq-meta">${item.category}</p>
            <h3>${item.question}</h3>
            <p>${item.answer}</p>
          </article>
        `;
      })
      .join("");
  }

  chips.forEach((chip) => {
    chip.addEventListener("click", () => {
      chips.forEach((entry) => entry.classList.remove("active"));
      chip.classList.add("active");
      activeCategory = chip.dataset.category || "All";
      renderFaqs();
    });
  });

  faqSearch.addEventListener("input", renderFaqs);
  renderFaqs();
}

function initStatus() {
  const form = document.getElementById("statusForm");
  const applicationId = document.getElementById("applicationId");
  const applicantEmail = document.getElementById("applicantEmail");
  const statusResult = document.getElementById("statusResult");

  if (!form || !applicationId || !applicantEmail || !statusResult) {
    return;
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const id = applicationId.value.trim().toUpperCase();
    const email = applicantEmail.value.trim().toLowerCase();
    const entry = statusData[id];

    if (!entry || entry.email.toLowerCase() !== email) {
      statusResult.classList.add("empty");
      statusResult.innerHTML = "No matching application found. Please verify ID and email.";
      return;
    }

    const stepsHtml = journeySteps.map((step, index) => {
      const done = index < entry.stepsComplete;
      return `
        <div class="timeline-step ${done ? "done" : ""}">
          <span>${step}</span>
          <strong>${done ? "Completed" : "Pending"}</strong>
        </div>
      `;
    }).join("");

    statusResult.classList.remove("empty");
    statusResult.innerHTML = `
      <div class="result-title">
        <div>
          <h3>${entry.name}</h3>
          <p class="small">${entry.program}</p>
        </div>
        <span class="pill ${getStatusPillClass(entry.status)}">${entry.status}</span>
      </div>
      <p><strong>Applied:</strong> ${formatDateLabel(entry.submittedOn)}</p>
      <p><strong>Last update:</strong> ${formatDateLabel(entry.updatedOn)}</p>
      <div class="timeline">${stepsHtml}</div>
    `;
  });
}

function initQuery() {
  const form = document.getElementById("queryForm");
  const ticketList = document.getElementById("ticketList");
  const ticketSearch = document.getElementById("ticketSearch");
  const notice = document.getElementById("queryNotice");

  if (!form || !ticketList || !ticketSearch || !notice) {
    return;
  }

  let tickets = getTickets();

  function renderTickets() {
    const query = ticketSearch.value.trim().toLowerCase();
    const filtered = tickets.filter((ticket) => {
      const haystack = `${ticket.id} ${ticket.email} ${ticket.type} ${ticket.program}`.toLowerCase();
      return !query || haystack.includes(query);
    });

    if (!filtered.length) {
      ticketList.innerHTML = `<div class="empty-state">No tickets found for this search.</div>`;
      return;
    }

    ticketList.innerHTML = filtered
      .map((ticket) => {
        return `
          <article class="ticket-item">
            <div class="ticket-head">
              <strong>${ticket.id}</strong>
              <span class="pill ${getStatusPillClass(ticket.status)}">${ticket.status}</span>
            </div>
            <p class="ticket-meta">${ticket.type} | ${ticket.program}</p>
            <p class="ticket-line">${ticket.message}</p>
            <p class="ticket-line">${ticket.name} | ${ticket.email}</p>
            <p class="ticket-line">Created ${formatDateLabel(ticket.createdOn)}</p>
          </article>
        `;
      })
      .join("");
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const name = document.getElementById("queryName").value.trim();
    const email = document.getElementById("queryEmail").value.trim();
    const program = document.getElementById("queryProgram").value.trim();
    const type = document.getElementById("queryType").value.trim();
    const message = document.getElementById("queryMessage").value.trim();

    const newTicket = {
      id: `Q-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
      name,
      email,
      program,
      type,
      message,
      status: "Open",
      createdOn: new Date().toISOString().slice(0, 10)
    };

    tickets = [newTicket, ...tickets];
    saveTickets(tickets);
    form.reset();
    notice.textContent = `Ticket ${newTicket.id} created successfully.`;
    renderTickets();
  });

  ticketSearch.addEventListener("input", renderTickets);
  renderTickets();
}

initHome();
initStatus();
initQuery();
