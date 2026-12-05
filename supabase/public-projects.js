(function () {
  const client = window.ayhubsSupabase;
  const projectMap = new Map();
  const projectGrid = document.getElementById("projects-grid");

  function toProject(row) {
    return {
      id: row.id,
      slug: row.slug,
      title: row.title,
      category: row.category,
      status: row.status,
      image: row.cover_image_url || "",
      overview: row.overview || row.short_description || "",
      problem: row.problem || "",
      objectives: row.objectives || "",
      features: row.features || [],
      contribution: row.contribution || "",
      process: row.process || "",
      challenges: row.challenges || "",
      tech: row.tech_stack || [],
      github: row.github_url || "",
      demo: row.demo_url || "",
      shortDescription: row.short_description || row.overview || "",
      isFeatured: row.is_featured
    };
  }

  function setText(root, selector, text) {
    const element = root.querySelector(selector);
    if (element) element.textContent = text || "";
  }

  function updateCard(card, project) {
    card.dataset.projectId = project.slug;
    card.dataset.category = project.category;
    card.dataset.search = [
      project.title,
      project.category,
      project.shortDescription,
      project.tech.join(" ")
    ].join(" ").toLowerCase();

    const image = card.querySelector("img");
    if (image) {
      if (project.image) image.src = project.image;
      else image.removeAttribute("src");
      image.alt = project.title + " cover";
    }

    const labels = card.querySelectorAll(".font-label");
    if (labels.length) labels[0].textContent = project.category.toUpperCase();
    const status = card.querySelector('[role="status"] span');
    if (status) status.textContent = project.status;

    const heading = card.querySelector("h3");
    if (heading) {
      const titleSpan = heading.querySelector("span:not(.material-symbols-outlined)");
      if (titleSpan) titleSpan.textContent = project.title;
      else heading.textContent = project.title;
    }
    setText(card, "p", project.shortDescription);

    const techList = card.querySelector("div.border-t");
    if (techList) {
      const spanClass = techList.querySelector("span")
        ? techList.querySelector("span").className
        : "px-2.5 py-1 rounded-sm bg-surface-container text-on-surface-variant font-label text-label-md";
      techList.replaceChildren();
      project.tech.forEach(function (technology) {
        const chip = document.createElement("span");
        chip.className = spanClass;
        chip.textContent = technology;
        techList.appendChild(chip);
      });
    }
  }

  function createCard(template, project) {
    const card = template.cloneNode(true);
    updateCard(card, project);
    return card;
  }

  function renderProjectGrid(data) {
    if (!projectGrid || !data.length) return;
    const template = projectGrid.querySelector(".project-card");
    if (!template) return;
    projectGrid.replaceChildren();
    data.forEach(function (project) {
      projectGrid.appendChild(createCard(template, project));
    });
  }

  function renderHomepageProjects(data) {
    const section = document.getElementById("projects");
    if (!section) return;
    const template = section.querySelector(".project-trigger");
    if (!template) return;
    const container = template.parentElement;
    const featuredCount = section.querySelector(".tabular-nums");
    if (!data.length) {
      container.replaceChildren();
      if (featuredCount) featuredCount.textContent = "0 FEATURED BUILDS";
      const empty = document.createElement("p");
      empty.className = "font-body text-body-md text-on-surface-variant";
      empty.textContent = "No projects have been published yet.";
      container.appendChild(empty);
      return;
    }
    const featured = data.filter(function (project) { return project.isFeatured; });
    const selected = (featured.length ? featured : data).slice(0, 2);
    if (featuredCount) featuredCount.textContent = selected.length + " FEATURED BUILDS";
    container.replaceChildren();
    selected.forEach(function (project) {
      container.appendChild(createCard(template, project));
    });
  }

  function updateProjectCounters(projects) {
    const publishedCount = projects.length;
    const featuredCount = projects.filter(function (project) { return project.isFeatured; }).length;
    document.querySelectorAll(".font-label").forEach(function (label) {
      const count = label.previousElementSibling;
      if (!count) return;
      if (label.textContent.trim() === "PUBLISHED") count.textContent = String(publishedCount);
      if (label.textContent.trim() === "FEATURED") count.textContent = String(featuredCount);
    });
  }

  function renderProjectDetails(project) {
    const modal = document.getElementById("project-detail-modal");
    if (!modal) return;

    setText(modal, "#modal-project-title", project.title);
    setText(modal, "#modal-project-category", project.category);
    setText(modal, "#modal-project-status", project.status);
    setText(modal, "#modal-project-overview", project.overview);
    setText(modal, "#modal-project-problem", project.problem);
    setText(modal, "#modal-project-objectives", project.objectives);
    setText(modal, "#modal-project-contribution", project.contribution);
    setText(modal, "#modal-project-process", project.process);
    setText(modal, "#modal-project-challenges", project.challenges);

    const image = modal.querySelector("#modal-project-image");
    if (image) {
      if (project.image) image.src = project.image;
      else image.removeAttribute("src");
      image.alt = project.title + " preview";
    }

    const featureList = modal.querySelector("#modal-project-features");
    if (featureList) {
      featureList.replaceChildren();
      project.features.forEach(function (feature) {
        const item = document.createElement("li");
        item.textContent = feature;
        featureList.appendChild(item);
      });
    }

    const techList = modal.querySelector("#modal-project-tech");
    if (techList) {
      techList.replaceChildren();
      project.tech.forEach(function (technology) {
        const chip = document.createElement("span");
        chip.className = "px-2.5 py-1 rounded-sm bg-surface-container text-on-surface font-label text-label-md";
        chip.textContent = technology;
        techList.appendChild(chip);
      });
    }

    [["#modal-project-github", project.github], ["#modal-project-demo", project.demo]].forEach(function (entry) {
      const link = modal.querySelector(entry[0]);
      if (!link) return;
      if (entry[1]) {
        link.href = entry[1];
        link.classList.remove("hidden");
      } else {
        link.removeAttribute("href");
        link.classList.add("hidden");
      }
    });

    if (!modal.open) modal.showModal();
  }

  function showLoadError(error) {
    console.error("Could not load portfolio projects:", error.message);
    const anchor = projectGrid || document.getElementById("projects");
    if (!anchor) return;
    const message = document.createElement("p");
    message.className = "font-body text-body-sm text-error mb-gutter-md";
    message.setAttribute("role", "status");
    message.textContent = "Portfolio projects could not be loaded. Please try again later.";
    anchor.parentElement.insertBefore(message, anchor);
  }

  async function loadProjects() {
    const { data, error } = await client
      .from("portfolio_projects")
      .select("*")
      .eq("is_published", true)
      .order("display_order", { ascending: true })
      .order("published_at", { ascending: false });

    if (error) {
      showLoadError(error);
      return;
    }

    const projects = data.map(toProject);
    projects.forEach(function (project) { projectMap.set(project.slug, project); });
    updateProjectCounters(projects);

    if (projectGrid) {
      if (projects.length) {
        renderProjectGrid(projects);
      } else {
        projectGrid.replaceChildren();
        const emptyHeading = document.querySelector("#projects-empty h3");
        const emptyCopy = document.querySelector("#projects-empty p");
        if (emptyHeading) emptyHeading.textContent = "No published projects yet";
        if (emptyCopy) emptyCopy.textContent = "Projects will appear here when they are published.";
        const clearButton = document.getElementById("clear-filters-btn");
        if (clearButton) clearButton.classList.add("hidden");
      }
      document.querySelectorAll(".project-trigger").forEach(function (card) {
        if (projectGrid.contains(card)) return;
        const project = projectMap.get(card.dataset.projectId);
        if (project) updateCard(card, project);
        else card.classList.add("hidden");
      });
      window.dispatchEvent(new CustomEvent("portfolio:updated"));
    } else {
      renderHomepageProjects(projects);
    }
  }

  document.addEventListener("click", function (event) {
    const card = event.target.closest(".project-trigger");
    if (!card) return;
    const project = projectMap.get(card.dataset.projectId);
    if (project) renderProjectDetails(project);
  });

  loadProjects().catch(showLoadError);
})();
