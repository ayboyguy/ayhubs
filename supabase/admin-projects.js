(function () {
  const client = window.ayhubsSupabase;
  const table = document.getElementById("admin-projects-tbody");
  const form = document.getElementById("project-editor-form");
  if (!table || !form) return;

  const toast = document.getElementById("admin-toast");
  const toastMessage = document.getElementById("admin-toast-msg");
  const deleteDialog = document.getElementById("delete-confirm-modal");
  const deleteText = document.getElementById("delete-modal-text");
  const projects = new Map();
  let editingId = null;
  let pendingDeleteId = null;

  function showMessage(message, isError) {
    if (toast && toastMessage) {
      toastMessage.textContent = message;
      toast.classList.remove("hidden");
      toast.classList.toggle("border-error", Boolean(isError));
    }
    if (isError) console.error(message);
  }

  function makeCell(tag, className, text) {
    const cell = document.createElement(tag);
    cell.className = className;
    cell.textContent = text;
    return cell;
  }

  function makeButton(className, text, action, id) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = className;
    button.textContent = text;
    button.dataset.action = action;
    button.dataset.projectId = id;
    return button;
  }

  function renderTableMessage(message) {
    const row = document.createElement("tr");
    const cell = makeCell(
      "td",
      "px-5 py-8 text-center font-body text-body-sm text-on-surface-variant",
      message
    );
    cell.colSpan = 7;
    row.appendChild(cell);
    table.replaceChildren(row);
  }

  function updateStats() {
    const all = Array.from(projects.values());
    const values = {
      "stat-total": all.length,
      "stat-published": all.filter(function (project) { return project.is_published; }).length,
      "stat-drafts": all.filter(function (project) { return !project.is_published; }).length,
      "stat-ongoing": all.filter(function (project) { return project.status === "In Progress"; }).length
    };
    Object.keys(values).forEach(function (id) {
      const node = document.getElementById(id);
      if (node) node.textContent = String(values[id]);
    });
  }

  function renderProjects() {
    const ordered = Array.from(projects.values()).sort(function (a, b) {
      return a.display_order - b.display_order || a.title.localeCompare(b.title);
    });
    table.replaceChildren();

    if (!ordered.length) {
      renderTableMessage("No projects yet. Add your first project using the button above.");
      updateStats();
      return;
    }

    ordered.forEach(function (project, index) {
      const row = document.createElement("tr");
      row.className = "hover:bg-surface-container transition-colors";
      row.dataset.projectId = project.id;

      row.appendChild(makeCell("td", "px-5 py-4 font-label text-label-md text-on-surface-variant tabular-nums", String(index + 1).padStart(2, "0")));

      const titleCell = document.createElement("td");
      titleCell.className = "px-5 py-4";
      const titleWrap = document.createElement("div");
      titleWrap.className = "flex flex-col";
      titleWrap.appendChild(makeCell("span", "font-body text-title-md text-on-surface", project.title));
      titleWrap.appendChild(makeCell("span", "font-label text-label-md text-on-surface-variant", "/" + project.slug));
      titleCell.appendChild(titleWrap);
      row.appendChild(titleCell);

      row.appendChild(makeCell("td", "px-5 py-4 font-body text-body-sm text-on-surface-variant", project.category));
      row.appendChild(makeCell("td", "px-5 py-4 font-body text-body-sm text-on-surface-variant", project.status));

      const visibilityCell = document.createElement("td");
      visibilityCell.className = "px-5 py-4";
      visibilityCell.appendChild(makeButton(
        "px-2.5 py-1 rounded-full bg-surface-container-high border border-outline-variant font-label text-label-md " + (project.is_published ? "text-success" : "text-on-surface-variant"),
        project.is_published ? "Published" : "Draft",
        "publish",
        project.id
      ));
      row.appendChild(visibilityCell);

      const featuredCell = document.createElement("td");
      featuredCell.className = "px-5 py-4";
      featuredCell.appendChild(makeButton(
        "font-label text-label-md " + (project.is_featured ? "text-primary" : "text-on-surface-variant"),
        project.is_featured ? "★ Featured" : "☆ Standard",
        "feature",
        project.id
      ));
      row.appendChild(featuredCell);

      const actionsCell = document.createElement("td");
      actionsCell.className = "px-5 py-4 text-right";
      const actions = document.createElement("div");
      actions.className = "inline-flex items-center gap-2";
      actions.appendChild(makeButton(
        "px-3 py-1.5 rounded bg-surface-container border border-outline-variant text-on-surface font-label text-label-md hover:border-brand-violet",
        "Edit",
        "edit",
        project.id
      ));
      actions.appendChild(makeButton(
        "px-3 py-1.5 rounded bg-surface-container border border-outline-variant text-error font-label text-label-md hover:border-error",
        "Delete",
        "delete",
        project.id
      ));
      actionsCell.appendChild(actions);
      row.appendChild(actionsCell);
      table.appendChild(row);
    });

    updateStats();
  }

  function field(id) {
    return document.getElementById(id);
  }

  function readList(value) {
    return value.split(/[,\n]/).map(function (item) { return item.trim(); }).filter(Boolean);
  }

  function resetEditor() {
    editingId = null;
    form.reset();
    document.getElementById("project-form-heading").textContent = "Add / Edit Project";
  }

  function editProject(project) {
    editingId = project.id;
    field("pf-title").value = project.title;
    field("pf-slug").value = project.slug;
    field("pf-category").value = project.category;
    field("pf-status").value = project.status;
    field("pf-short").value = project.short_description || "";
    field("pf-overview").value = project.overview || "";
    field("pf-problem").value = project.problem || "";
    field("pf-objectives").value = project.objectives || "";
    field("pf-features").value = (project.features || []).join("\n");
    field("pf-contribution").value = project.contribution || "";
    field("pf-process").value = project.process || "";
    field("pf-challenges").value = project.challenges || "";
    field("pf-tech").value = (project.tech_stack || []).join(", ");
    field("pf-github").value = project.github_url || "";
    field("pf-demo").value = project.demo_url || "";
    field("pf-cover-image").value = project.cover_image_url || "";
    field("pf-featured").checked = project.is_featured;
    document.getElementById("project-form-heading").textContent = "Editing: " + project.title;
    form.scrollIntoView({ behavior: "smooth" });
  }

  function validOptionalUrl(value, label) {
    if (!value) return null;
    let url;
    try {
      const normalizedValue = /^[a-z][a-z\d+.-]*:\/\//i.test(value)
        ? value
        : "https://" + value;
      url = new URL(normalizedValue);
    } catch (error) {
      throw new Error(label + " must be a valid http or https URL.");
    }
    if (url.protocol !== "http:" && url.protocol !== "https:") {
      throw new Error(label + " must be a valid http or https URL.");
    }
    return url.toString();
  }

  async function saveProject(isPublished) {
    const title = field("pf-title").value.trim();
    const slug = (field("pf-slug").value.trim() || title)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

    if (!title) {
      showMessage("Enter a project title.", true);
      field("pf-title").focus();
      return;
    }
    if (!slug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
      showMessage("Use a URL slug containing lowercase letters, numbers, and single hyphens.", true);
      field("pf-slug").focus();
      return;
    }

    let githubUrl;
    let demoUrl;
    let coverImageUrl;
    try {
      githubUrl = validOptionalUrl(field("pf-github").value.trim(), "GitHub URL");
      demoUrl = validOptionalUrl(field("pf-demo").value.trim(), "Live demo URL");
      coverImageUrl = validOptionalUrl(field("pf-cover-image").value.trim(), "Cover image URL");
    } catch (error) {
      showMessage(error.message, true);
      return;
    }

    if (!demoUrl && coverImageUrl) {
      const coverPath = new URL(coverImageUrl).pathname;
      if (!/\.(?:avif|bmp|gif|jpe?g|png|svg|webp)$/i.test(coverPath)) {
        demoUrl = coverImageUrl;
        coverImageUrl = null;
      }
    }

    const currentProject = editingId ? projects.get(editingId) : null;
    const payload = {
      title: title,
      slug: slug,
      category: field("pf-category").value,
      status: field("pf-status").value,
      short_description: field("pf-short").value.trim(),
      overview: field("pf-overview").value.trim(),
      problem: field("pf-problem").value.trim(),
      objectives: field("pf-objectives").value.trim(),
      features: readList(field("pf-features").value),
      contribution: field("pf-contribution").value.trim(),
      process: field("pf-process").value.trim(),
      challenges: field("pf-challenges").value.trim(),
      tech_stack: readList(field("pf-tech").value),
      github_url: githubUrl,
      demo_url: demoUrl,
      cover_image_url: coverImageUrl,
      is_featured: field("pf-featured").checked,
      is_published: isPublished,
      published_at: isPublished
        ? (currentProject && currentProject.published_at) || new Date().toISOString()
        : null,
      display_order: currentProject
        ? currentProject.display_order
        : projects.size
    };
    if (editingId) payload.id = editingId;

    const { data, error } = await client
      .from("portfolio_projects")
      .upsert(payload)
      .select()
      .single();

    if (error) {
      showMessage("Could not save project: " + error.message, true);
      return;
    }

    projects.set(data.id, data);
    renderProjects();
    resetEditor();
    showMessage(isPublished ? "Project published." : "Project saved as a draft.", false);
  }

  async function updateProject(id, changes, successMessage) {
    const { data, error } = await client
      .from("portfolio_projects")
      .update(changes)
      .eq("id", id)
      .select()
      .single();

    if (error) {
      showMessage("Could not update project: " + error.message, true);
      return;
    }
    projects.set(id, data);
    renderProjects();
    showMessage(successMessage, false);
  }

  async function loadProjects() {
    const { data, error } = await client
      .from("portfolio_projects")
      .select("*")
      .order("display_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (error) {
      renderTableMessage("Projects could not be loaded. See the error notification above.");
      showMessage("Could not load projects: " + error.message, true);
      return;
    }
    projects.clear();
    data.forEach(function (project) { projects.set(project.id, project); });
    renderProjects();
  }

  const addButton = document.getElementById("toggle-project-form-btn");
  if (addButton) {
    addButton.addEventListener("click", function () {
      resetEditor();
      form.scrollIntoView({ behavior: "smooth" });
      field("pf-title").focus();
    });
  }

  ["save-draft-btn", "publish-project-btn"].forEach(function (id) {
    const current = document.getElementById(id);
    if (!current) return;
    const button = current.cloneNode(true);
    current.replaceWith(button);
    button.addEventListener("click", function () {
      saveProject(id === "publish-project-btn");
    });
  });

  table.addEventListener("click", function (event) {
    const button = event.target.closest("button[data-action]");
    if (!button) return;
    const project = projects.get(button.dataset.projectId);
    if (!project) return;

    if (button.dataset.action === "edit") editProject(project);
    if (button.dataset.action === "publish") {
      const isPublished = !project.is_published;
      updateProject(project.id, {
        is_published: isPublished,
        published_at: isPublished ? new Date().toISOString() : null
      }, isPublished ? "Project published." : "Project moved to drafts.");
    }
    if (button.dataset.action === "feature") {
      updateProject(project.id, { is_featured: !project.is_featured }, "Featured setting updated.");
    }
    if (button.dataset.action === "delete") {
      pendingDeleteId = project.id;
      deleteText.textContent = "Permanently delete \"" + project.title + "\"? This action cannot be undone.";
      deleteDialog.showModal();
    }
  });

  ["delete-cancel-btn", "delete-confirm-btn"].forEach(function (id) {
    const current = document.getElementById(id);
    if (!current) return;
    const button = current.cloneNode(true);
    current.replaceWith(button);
    button.addEventListener("click", async function () {
      if (id === "delete-cancel-btn") {
        pendingDeleteId = null;
        deleteDialog.close();
        return;
      }
      if (!pendingDeleteId) return;
      const idToDelete = pendingDeleteId;
      const { error } = await client.from("portfolio_projects").delete().eq("id", idToDelete);
      if (error) {
        showMessage("Could not delete project: " + error.message, true);
        return;
      }
      projects.delete(idToDelete);
      pendingDeleteId = null;
      deleteDialog.close();
      renderProjects();
      showMessage("Project deleted.", false);
    });
  });

  window.ayhubsAdminReady.then(function (user) {
    if (user) loadProjects();
  }).catch(function (error) {
    showMessage("Could not initialize project management: " + error.message, true);
  });
})();
