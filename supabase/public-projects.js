(function () {
  const client = window.ayhubsSupabase;
  const projectMap = new Map();
  const projectGrid = document.getElementById("projects-grid");
  const featuredSection = document.getElementById("featured-projects-section");
  const featuredGrid = document.getElementById("featured-projects-grid");
  const featuredTemplate = featuredGrid && featuredGrid.querySelector(".project-trigger");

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

  function showPreviewFallback(container, project, message) {
    const fallback = document.createElement("div");
    fallback.className = "flex h-full w-full flex-col items-center justify-center gap-2 bg-surface-container px-4 text-center";
    const icon = document.createElement("span");
    icon.className = "material-symbols-outlined text-3xl text-primary";
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = "web_asset";
    const title = document.createElement("span");
    title.className = "font-headline text-title-md text-on-surface";
    title.textContent = project.title;
    const status = document.createElement("span");
    status.className = "font-label text-label-md text-on-surface-variant";
    status.textContent = message;
    fallback.append(icon, title, status);
    container.replaceChildren(fallback);
  }

  function safeHttpUrl(value) {
    if (!value) return "";
    try {
      const url = new URL(value);
      return url.protocol === "http:" || url.protocol === "https:" ? url.href : "";
    } catch (error) {
      console.error("Ignoring invalid project URL:", error);
      return "";
    }
  }

  function getPreviewSandbox(url) {
    const permissions = ["allow-forms", "allow-scripts", "allow-popups"];
    // Keep same-origin previews opaque so their scripts cannot escape the sandbox.
    if (new URL(url).origin !== window.location.origin) {
      permissions.push("allow-same-origin");
    }
    return permissions.join(" ");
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

    const preview = card.firstElementChild;
    const demoUrl = safeHttpUrl(project.demo);
    if (preview) {
      preview.replaceChildren();
      if (demoUrl) {
        const frame = document.createElement("iframe");
        frame.title = project.title + " live website preview";
        frame.loading = "lazy";
        frame.referrerPolicy = "no-referrer";
        frame.setAttribute("sandbox", getPreviewSandbox(demoUrl));
        frame.tabIndex = -1;
        frame.src = demoUrl;
        frame.className = "pointer-events-none absolute inset-0 h-full w-full border-0 bg-surface-container";
        frame.setAttribute("aria-hidden", "true");
        preview.appendChild(frame);

        const websiteLink = document.createElement("a");
        websiteLink.href = demoUrl;
        websiteLink.target = "_blank";
        websiteLink.rel = "noopener noreferrer";
        websiteLink.className = "absolute inset-0 z-10 flex items-end justify-center p-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary";
        websiteLink.setAttribute("aria-label", "Open " + project.title + " website in a new tab");
        const linkLabel = document.createElement("span");
        linkLabel.className = "inline-flex items-center gap-2 rounded-full border border-outline-variant bg-surface-container-lowest/90 px-4 py-2 font-label text-label-md text-on-surface shadow-lg";
        linkLabel.textContent = "Open live website";
        websiteLink.appendChild(linkLabel);
        preview.appendChild(websiteLink);
      } else if (project.image) {
        const image = document.createElement("img");
        image.src = project.image;
        image.alt = project.title + " cover";
        image.loading = "lazy";
        image.className = "h-full w-full object-cover";
        image.addEventListener("error", function () {
          showPreviewFallback(preview, project, "Cover image unavailable");
        }, { once: true });
        preview.appendChild(image);
      } else {
        showPreviewFallback(preview, project, "No live website URL yet");
      }
    }

    const categoryLabel = card.querySelector(".flex.items-center.justify-between .font-label");
    if (categoryLabel) categoryLabel.textContent = project.category.toUpperCase();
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

    let actionRow = card.querySelector("[data-project-actions]");
    if (!actionRow) {
      actionRow = document.createElement("div");
      actionRow.dataset.projectActions = "";
      actionRow.className = "mt-auto flex items-center justify-end border-t border-outline-variant p-4";
      const detailsButton = document.createElement("button");
      detailsButton.type = "button";
      detailsButton.dataset.projectDetails = "";
      detailsButton.className = "inline-flex items-center gap-2 rounded bg-primary px-4 py-2.5 font-body text-label-lg text-on-primary transition-colors hover:bg-brand-violet focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";
      detailsButton.textContent = "Check more about it";
      actionRow.appendChild(detailsButton);
      card.appendChild(actionRow);
    }
  }

  function createCard(template, project) {
    const card = document.createElement("article");
    Array.from(template.attributes).forEach(function (attribute) {
      if (attribute.name !== "type") card.setAttribute(attribute.name, attribute.value);
    });
    card.classList.remove("text-left");
    Array.from(template.childNodes).forEach(function (child) {
      card.appendChild(child.cloneNode(true));
    });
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
    projectGrid.classList.remove("hidden");
  }

  function renderFeaturedProjects(data) {
    if (!featuredGrid || !featuredTemplate) return;
    const featured = data.filter(function (project) { return project.isFeatured; }).slice(0, 2);
    featuredGrid.replaceChildren();
    if (!featured.length) {
      if (featuredSection) featuredSection.classList.add("hidden");
      return;
    }

    featured.forEach(function (project) {
      featuredGrid.appendChild(createCard(featuredTemplate, project));
    });
    if (featuredSection) featuredSection.classList.remove("hidden");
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
      container.classList.remove("hidden");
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
    container.classList.remove("hidden");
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

    const previewFrame = modal.querySelector("#modal-project-preview");
    const previewImage = modal.querySelector("#modal-project-image");
    const previewEmpty = modal.querySelector("#modal-project-preview-empty");
    const previewAddress = modal.querySelector("#modal-project-preview-address");
    const demoUrl = safeHttpUrl(project.demo);
    if (previewFrame) {
      previewFrame.removeAttribute("src");
      previewFrame.classList.add("hidden");
      if (demoUrl) {
        previewFrame.title = project.title + " live website preview";
        previewFrame.setAttribute("sandbox", getPreviewSandbox(demoUrl));
        previewFrame.src = demoUrl;
        previewFrame.classList.remove("hidden");
      }
    }
    if (previewImage) {
      previewImage.removeAttribute("src");
      previewImage.classList.add("hidden");
      previewImage.alt = project.title + " cover preview";
      if (!demoUrl && project.image) {
        previewImage.src = project.image;
        previewImage.classList.remove("hidden");
      }
    }
    if (previewEmpty) previewEmpty.classList.toggle("hidden", Boolean(demoUrl || project.image));
    if (previewAddress) {
      previewAddress.textContent = demoUrl
        ? new URL(demoUrl).host
        : (project.image ? "Cover image preview" : "Project preview unavailable");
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

    [["#modal-project-github", project.github], ["#modal-project-demo", demoUrl]].forEach(function (entry) {
      const link = modal.querySelector(entry[0]);
      if (!link) return;
      const url = safeHttpUrl(entry[1]);
      if (url) {
        link.href = url;
        link.classList.remove("hidden");
      } else {
        link.removeAttribute("href");
        link.classList.add("hidden");
      }
    });

    if (!modal.open) modal.showModal();
  }

  function showLoadError(error) {
    console.error("Could not load portfolio projects:", error && error.message ? error.message : error);
    const message = document.createElement("p");
    message.className = "font-body text-body-sm text-error mb-gutter-md";
    message.setAttribute("role", "status");
    message.textContent = "Portfolio projects could not be loaded. Please try again later.";

    if (projectGrid) {
      projectGrid.replaceChildren();
      projectGrid.classList.add("hidden");
      if (featuredGrid) featuredGrid.replaceChildren();
      if (featuredSection) featuredSection.classList.add("hidden");
      const emptyState = document.getElementById("projects-empty");
      const emptyHeading = emptyState && emptyState.querySelector("h3");
      const emptyCopy = emptyState && emptyState.querySelector("p");
      const clearButton = document.getElementById("clear-filters-btn");
      if (emptyHeading) emptyHeading.textContent = "Projects unavailable";
      if (emptyCopy) emptyCopy.textContent = message.textContent;
      if (clearButton) clearButton.classList.add("hidden");
      if (emptyState) emptyState.classList.remove("hidden");
      return;
    }

    const section = document.getElementById("projects");
    const template = section && section.querySelector(".project-trigger");
    const container = template && template.parentElement;
    if (container) {
      container.replaceChildren(message);
      container.classList.remove("hidden");
    }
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
      renderFeaturedProjects(projects);
      if (projects.length) {
        renderProjectGrid(projects);
        const emptyState = document.getElementById("projects-empty");
        if (emptyState) emptyState.classList.add("hidden");
      } else {
        projectGrid.replaceChildren();
        projectGrid.classList.add("hidden");
        const emptyHeading = document.querySelector("#projects-empty h3");
        const emptyCopy = document.querySelector("#projects-empty p");
        if (emptyHeading) emptyHeading.textContent = "No published projects yet";
        if (emptyCopy) emptyCopy.textContent = "Projects will appear here when they are published.";
        const emptyState = document.getElementById("projects-empty");
        if (emptyState) emptyState.classList.remove("hidden");
        const clearButton = document.getElementById("clear-filters-btn");
        if (clearButton) clearButton.classList.add("hidden");
      }
      window.dispatchEvent(new CustomEvent("portfolio:updated"));
    } else {
      renderHomepageProjects(projects);
    }
  }

  document.addEventListener("click", function (event) {
    const detailsButton = event.target.closest("[data-project-details]");
    if (!detailsButton) return;
    const card = detailsButton.closest(".project-trigger");
    if (!card) return;
    const project = projectMap.get(card.dataset.projectId);
    if (project) renderProjectDetails(project);
  });

  const projectModal = document.getElementById("project-detail-modal");
  if (projectModal) {
    projectModal.addEventListener("close", function () {
      const previewFrame = projectModal.querySelector("#modal-project-preview");
      if (previewFrame) previewFrame.removeAttribute("src");
    });
  }

  loadProjects().catch(showLoadError);
})();
